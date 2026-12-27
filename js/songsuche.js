// Der Nutzer schreibt den Namen eines Songs, der Bot sucht ihn. Zwei Wege zugleich:
// 1. Wikimedia Commons hat freie Musik mit geprüfter Lizenz. Was dort gefunden wird, darf der Bot direkt laden und einbauen.
// 2. Die normale Internetsuche sagt, von wem der Song ist und wie schnell er ist. Geschützte Songs lädt der Bot nie selbst herunter.
import { suche } from './suche.js';
import { norm } from './musik.js';

// CC BY-SA („Weitergabe unter gleichen Bedingungen“) bleibt draußen: Dann müsste auch das fertige Video unter dieser Lizenz stehen.
const FREI = /^(cc0|cc by \d|public domain|pd\b|cc-by-\d)/i, ohneTags = t => String(t || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;|&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
export function lesFreie(name, antwort) {
  const worte = norm(name, ' ').split(' ').filter(w => w.length > 1), da = new Set();
  return Object.values(antwort?.query?.pages || {}).sort((a, b) => a.index - b.index).map(s => {
    const i = s.imageinfo?.[0] || {}, m = i.extmetadata || {}, liz = ohneTags(m.LicenseShortName?.value), von = ohneTags(m.Artist?.value).slice(0, 60), link = m.LicenseUrl?.value || '';
    let titel = s.title.replace(/^[^:]+:/, '').replace(/\.\w{2,5}$/, '').replace(/\((isrc|cc)[^)]*\)|\((filmmusic|audio|free)[^)]*\)/gi, '').trim(); const teile = titel.split(/\s+[-–~]\s+/); if (teile.length > 1 && von && norm(teile[0]).includes(norm(von))) titel = teile.slice(1).join(' - '); if (von) titel = titel.replace(new RegExp(`\\s+by\\s+${von.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}.*$`, 'i'), '');
    const wo = norm(`${titel} ${von}`, ' '), by = /^cc.by/i.test(liz);
    return { titel: titel.trim().slice(0, 80), von, url: i.url || '', seite: i.descriptionurl || '', dauer: +i.duration || 0, groesse: i.size || 0, lizenz: liz, genau: worte.every(w => wo.includes(w)), passt: worte.some(w => w.length > 3 && wo.includes(w)),
      nennung: by ? `Music: "${titel.trim()}" by ${von || 'unknown'}, licensed under ${liz}${link ? ` (${link})` : ''}, shortened.` : '', kurz: by ? `♪ ${titel.trim()} – ${von}, ${liz}`.slice(0, 90) : '' };
  }).filter(x => FREI.test(x.lizenz) && x.url.includes('/commons/') && x.dauer >= 25 && x.dauer <= 600 && x.groesse < 3e7 && (x.genau || x.passt) && !da.has(norm(x.titel)) && da.add(norm(x.titel))).sort((a, b) => b.genau - a.genau).slice(0, 5);
}
async function sucheFrei(name) {
  const r = await fetch(`https://en.wikipedia.org/w/api.php?${new URLSearchParams({ action: 'query', format: 'json', origin: '*', generator: 'search', gsrsearch: `${name} filetype:audio`, gsrnamespace: 6, gsrlimit: 40, prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiextmetadatafilter: 'LicenseShortName|Artist|LicenseUrl' })}`, { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(r.status === 429 ? 'Die freie Musiksuche ist gerade überlastet. Versuch es in einer Minute noch einmal.' : `Die freie Musiksuche antwortet nicht (${r.status}).`); return lesFreie(name, await r.json());
}

// Liest aus Suchtreffern, welche Versionen es gibt. Fremde Schnitte („slowed“, „sped up“) zählen nur, wenn der Nutzer danach gefragt hat.
const SCHNITT = /\b(slow(ed)?|reverb|sped|speed|nightcore|ultra|fatal|tiktok (edit|version)|edit|amv|tutorial|cover|karaoke|loop|1 ?hour|8d|bass ?boost\w*|mashup)\b/i;
export function lesTreffer(name, treffer, wer = '') {
  const n = norm(name), versionen = new Map(), tempo = new Map(), will = SCHNITT.test(name);
  const sauber = s => s.replace(/^(stream|play|listen to|watch)\s+/i, '').replace(/\b(on|auf) (spotify|amazon music|apple music|youtube|soundcloud|deezer|audiomack|tidal|shazam)\b.*$/i, '').replace(/[:|].*$/, '').replace(/["“”„]/g, '').trim();
  for (const { titel = '', beschreibung = '', url = '' } of treffer) {
    if (!norm(`${titel} ${beschreibung}`).includes(n)) continue; if (!will && SCHNITT.test(titel)) { continue; }
    let von = '', stueck = '', m;
    if ((m = /^(.*?)\s*[-–]?\s*(?:song and lyrics|single|ep|album)?\s+by\s+(.+?)(?:\s*[|:·].*|\s+(?:on|auf)\s+\S+.*)?$/i.exec(titel))) { stueck = m[1]; von = m[2]; }
    else if ((m = /^(.+?)\s+[-–]\s+(.+)$/.exec(titel))) [von, stueck] = norm(m[1]).includes(n) ? [m[2], m[1]] : [m[1], m[2]];
    // „STAKILLAZ - Titel by peak“: Hier hat ein Fan hochgeladen, der Künstler steht vor dem Strich
    if ((m = /^(.+?)\s*[-–]\s+(.+)$/.exec(stueck)) && !/remix|version|mix\b/i.test(m[2])) [von, stueck] = norm(m[1]).includes(n) ? [m[2], m[1]] : [m[1], m[2]];
    von = sauber(von).replace(/\s*[-–]\s*topic$/i, '').replace(/\s+(#.*|songbpm.*)$/i, ''); stueck = sauber(stueck).replace(/\s*[([](official|lyric|audio|video|hd|4k|visuali|free|prod)[^)\]]*[)\]]/gi, '').replace(/^(bpm (and|&) key (for|of)|tempo (for|of)|lyrics (for|of|to))\s+/i, '').replace(/\s+(lyrics|bpm|official (video|audio))$/i, '').replace(/\s*[-–]\s*youtube$/i, '').trim();
    if (von && stueck && norm(stueck).includes(n) && !norm(von).includes(n) && von.length < 50 && !/^(youtube|tiktok|soundcloud|spotify|shazam|genius|wikipedia|lyrics|official|topic|songbpm|tunebat)\b/i.test(von) && !/song lyrics|music videos/i.test(von)) { const k = norm(von + stueck.replace(/[-–()[\]]/g, ' ')), v = versionen.get(k) || { titel: stueck.slice(0, 80), von, n: 0, seite: url }; v.n++; versionen.set(k, v); }
    for (const x of `${titel} ${beschreibung}`.matchAll(/\b(\d{2,3})(?:[.,]\d+)?\s*(?:bpm|beats per minute)\b|\b(?:bpm|tempo)\b\D{0,12}(\d{2,3})\b/gi)) { const b = +(x[1] || x[2]); if (b >= 60 && b <= 210) tempo.set(b, (tempo.get(b) || 0) + 1); }
  }
  // Wer genau so heißt wie gesucht, steht vor Remixen
  const liste = [...versionen.values()].sort((a, b) => (wer ? norm(b.von).includes(norm(wer)) - norm(a.von).includes(norm(wer)) : 0) || (norm(b.titel) === n) - (norm(a.titel) === n) || b.n - a.n).slice(0, 4), bpm = [...tempo].sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  return { versionen: liste, bpm };
}

// Gibt { frei, versionen, bpm, hinweise } zurück. Fällt ein Weg aus, bringt der andere trotzdem etwas.
export async function sucheSong(eingabe, einstellungen) {
  const [, name = eingabe, wer = ''] = /^(.+?)\s+(?:von|by)\s+(.+)$/i.exec(eingabe.replace(/[„“”"]/g, '').trim()) || []; // „Mockingbird von Eminem“
  const hinweise = [], s = einstellungen.schluessel;
  const [frei, netz] = await Promise.all([
    sucheFrei(`${name} ${wer}`.trim()).catch(e => { hinweise.push(/fetch|timeout|abort/i.test(`${e.name} ${e.message}`) ? 'Die freie Musiksuche ist gerade nicht erreichbar.' : e.message); return []; }),
    s.firecrawl || s.jina ? suche(einstellungen, `"${name}" ${wer} song artist bpm`, { mitInhalt: false, max: 10, land: 'US' }).then(t => lesTreffer(name, t, wer)).catch(e => { hinweise.push(e.message); return null; }) : (hinweise.push('Ohne Such-Schlüssel (Firecrawl) finde ich nur freie Songs, nicht den Künstler und das Tempo.'), null)]);
  return { frei, versionen: netz?.versionen || [], bpm: netz?.bpm || null, hinweise };
}
export async function ladeFrei(x) {
  let r; try { r = await fetch(x.url, { signal: AbortSignal.timeout(60000) }); } catch { r = null; }
  if (!r?.ok) throw Object.assign(new Error('Die Seite erlaubt das direkte Laden nicht. Öffne die Seite des Songs, lade ihn dort herunter und wähle die Datei hier aus.'), { seite: x.seite });
  const b = await r.blob(); if (b.size > 3e7) throw new Error('Der Song ist zu groß (höchstens 30 MB).'); return b;
}

// Das Feld, in dem man die Musik selbst aussucht. Es steht unter dem fertigen Video und in den Einstellungen.
import { MUSIK, STIMMUNGEN, hauptStimmung } from './musikliste.js';
import { stueckAdresse, ladeSongs, songZu, merkeSong, loescheSong, songDatei, vollerName } from './musik.js';
import { sucheSong, ladeFrei } from './songsuche.js';
import { ladeEinstellungen } from './speicher.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const knopf = (cls, text, tun) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', tun); return b; };
let probe = null, probeKnopf = null;
export function stoppeProbe() { probe?.pause(); probe = null; if (probeKnopf) { probeKnopf.textContent = '▶'; probeKnopf.setAttribute('aria-label', probeKnopf.dataset.an); } probeKnopf = null; }
function hoeren(adresse, titel, b) {
  const lief = probeKnopf === b; stoppeProbe(); if (lief) return;
  probe = new Audio(adresse); probe.volume = 0.8; probeKnopf = b; b.textContent = '■'; b.setAttribute('aria-label', `${titel} anhalten`); probe.addEventListener('ended', stoppeProbe); probe.play().catch(() => stoppeProbe());
}

// Songs des Nutzers: gemerkte antippen oder einen neuen Namen schreiben, suchen lassen und auf Wunsch die Datei dazugeben.
const zeile = (titel, unter, beiHoeren, beiWahl, gewaehlt) => {
  const z = el('div', 'stueck'), text = knopf('stueckname', '', () => beiWahl(text)); text.setAttribute('role', 'radio'); text.setAttribute('aria-checked', String(gewaehlt)); text.append(el('b', null, titel), el('span', null, unter));
  if (beiHoeren) { const h = knopf('klein', '▶', () => beiHoeren(h)); h.dataset.an = `${titel} anhören`; h.setAttribute('aria-label', h.dataset.an); z.append(h); } z.append(text); return z;
};
const artText = s => (!s.datei ? `nur der Name${s.bpm ? `, ${s.bpm} Schläge pro Minute` : ''}: kommt in TikTok dazu` : s.einbauen ? 'mit Datei: wird fest eingebaut' : 'mit Datei: nur der Takt, Song kommt in TikTok dazu');
export function songFeld(wert = '', start = '', suchen = true) {
  const feld = el('div'), gemerkt = el('div'), neu = el('div'), name = el('input'), ln = el('label', null, 'Neuer Song: Name, am besten mit Künstler'), funde = el('div'), datei = el('input'), ld = el('label', 'datei'), art = el('select'), la = el('label', null, 'Was soll der Bot mit der Datei machen?'), erkl = el('p', 'klein-text abstand');
  let gewaehlt = songZu(wert)?.id || '', wahl = {}, frei = null, lauf = 0; // wahl = { von, bpm, seite } aus der Suche, frei = Fund, der eingebaut werden darf
  name.type = 'text'; name.maxLength = 80; name.placeholder = 'z. B. SON6FORMYD34TH'; name.value = start; ln.append(name); datei.type = 'file'; datei.accept = 'audio/*,.mp3,.wav,.m4a,.ogg'; ld.append('Datei des Songs (MP3), nur einmal nötig', datei);
  art.append(new Option('Bitte wählen', ''), new Option('Fest ins Video einbauen (ich darf diesen Song benutzen)', 'song'), new Option('Nur den Takt nehmen, Song kommt in TikTok dazu', 'takt')); la.append(art);
  const erklaere = () => {
    la.classList.toggle('versteckt', !datei.files[0]); ld.classList.toggle('versteckt', !!frei);
    erkl.textContent = frei ? 'Dieser Song ist frei. Der Bot lädt ihn und baut ihn fest ein.' : datei.files[0] ? (!art.value ? 'Fest einbauen heißt: Der Song ist im fertigen Video. Nur Takt heißt: Die Schnitte passen, aber den Song fügst du in TikTok hinzu.' : art.value === 'song' ? 'Du bist dafür verantwortlich, dass du den Song benutzen darfst. Erkennt TikTok ihn als geschützt, kann es das Video stummschalten.' : 'Der Bot schneidet genau auf den Takt. Das gespeicherte Video hat keine Musik, du fügst den Song beim Posten in TikTok hinzu.')
      : 'Bekannte Songs darf der Bot nicht selbst aus dem Internet laden. Gib ihm die Datei einmal, dann reicht ab jetzt der Name. Ohne Datei baut er das Video ohne Musik, und du fügst den Song beim Posten in TikTok hinzu.';
  };
  const maleGemerkt = () => { const l = start ? [] : ladeSongs(); gemerkt.replaceChildren(); if (!l.length) return; const ul = el('div', 'musikliste'); ul.setAttribute('role', 'radiogroup'); ul.setAttribute('aria-label', 'Deine Songs');
    for (const s of l) { const z = zeile(vollerName(s), artText(s), s.datei && (async h => { const d = await songDatei(s.id); if (d) hoeren(URL.createObjectURL(d), s.name, h); }), () => { gewaehlt = s.id; name.value = ''; leere(); maleGemerkt(); }, gewaehlt === s.id); const weg = knopf('klein', '✕', async () => { stoppeProbe(); await loescheSong(s.id); if (gewaehlt === s.id) gewaehlt = ''; maleGemerkt(); }); weg.setAttribute('aria-label', `${s.name} löschen`); z.append(weg); ul.append(z); }
    gemerkt.append(el('p', 'klein-text abstand', 'Deine Songs:'), ul); };
  const leere = () => { lauf++; wahl = {}; frei = null; funde.replaceChildren(); erklaere(); };
  const markiere = (box, t) => { for (const x of box.querySelectorAll('.stueckname')) x.setAttribute('aria-checked', String(x === t)); };
  const finde = async () => {
    const n = name.value.trim(); if (!n) { funde.replaceChildren(el('p', 'hinweis', 'Schreib zuerst den Namen hinein.')); return; } leere(); const nr = lauf; gewaehlt = ''; maleGemerkt(); funde.replaceChildren(el('p', 'hinweis', `Suche „${n}“ …`));
    const e = await sucheSong(n, ladeEinstellungen()); if (nr !== lauf) return; const box = el('div'); wahl = { bpm: e.bpm }; box.setAttribute('role', 'radiogroup'); box.setAttribute('aria-label', 'Gefundene Songs');
    const nimmEcht = (v, t) => { frei = null; wahl = { von: v.von, titel: v.titel, bpm: e.bpm, seite: v.seite }; markiere(box, t); erklaere(); };
    if (e.versionen.length) { const ul = el('div', 'musikliste'); e.versionen.forEach((v, i) => ul.append(zeile(v.titel, `${v.von} · keine freie Lizenz bekannt`, null, t => nimmEcht(v, t), !i))); box.append(el('p', 'klein-text abstand', e.versionen.length > 1 ? 'Diese Versionen gibt es. Tippe deine an:' : 'Gefunden:'), ul); wahl = { von: e.versionen[0].von, titel: e.versionen[0].titel, bpm: e.bpm, seite: e.versionen[0].seite }; }
    if (e.bpm) box.append(el('p', 'klein-text abstand', `Tempo laut Internet: ${e.bpm} Schläge pro Minute.`));
    if (e.frei.length) { const ul = el('div', 'musikliste'); for (const f of e.frei) ul.append(zeile(f.titel, `${f.von} · frei (${f.lizenz})${f.dauer ? ` · ${Math.floor(f.dauer / 60)}:${String(Math.round(f.dauer % 60)).padStart(2, '0')}` : ''}`, h => hoeren(f.url, f.titel, h), t => { frei = f; markiere(box, t); erklaere(); }, false)); box.append(el('p', 'klein-text abstand', e.frei.some(f => f.genau) ? 'Freie Songs mit diesem Namen, die darf der Bot direkt einbauen:' : 'Freie Songs, die ähnlich heißen oder so klingen. Die darf der Bot direkt einbauen:'), ul); }
    if (!e.versionen.length && !e.frei.length) box.append(el('p', 'hinweis', 'Dazu habe ich nichts gefunden. Du kannst den Namen trotzdem nehmen.')); for (const h of e.hinweise) box.append(el('p', 'klein-text abstand', h));
    funde.replaceChildren(box); erklaere();
  };
  name.addEventListener('input', () => { leere(); if (gewaehlt) { gewaehlt = ''; maleGemerkt(); } }); name.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); finde(); } });
  datei.addEventListener('change', () => { if (datei.files[0] && !name.value.trim()) { gewaehlt = ''; name.value = datei.files[0].name.replace(/\.[^.]+$/, '').slice(0, 80); maleGemerkt(); } erklaere(); }); art.addEventListener('change', erklaere);
  neu.append(ln, knopf('gross zweit', 'Song im Internet suchen', finde), funde, ld, la, erkl); feld.append(gemerkt, neu); maleGemerkt(); erklaere(); if (start && suchen) finde();
  return { feld, async sichere() {
    stoppeProbe(); const f = datei.files[0]; if (!name.value.trim()) { if (gewaehlt) return `song:${gewaehlt}`; throw new Error('Schreib zuerst den Namen des Songs hinein.'); }
    if (f?.size > 3e7) throw new Error('Die Datei ist zu groß (höchstens 30 MB).'); if (!frei && f && !art.value) throw new Error('Wähl noch aus, was der Bot mit der Datei machen soll.');
    const los = frei ? { name: frei.titel, von: frei.von, datei: await ladeFrei(frei), einbauen: true, nennung: frei.nennung, kurz: frei.kurz, seite: frei.seite } : { name: wahl.titel || name.value, von: wahl.von, bpm: wahl.bpm, seite: wahl.seite, datei: f || null, einbauen: art.value === 'song' };
    try { return `song:${await merkeSong(los)}`; } catch { throw new Error('Auf dem Gerät ist nicht genug Platz für den Song.'); }
  } };
}

// wert = 'auto', 'aus', 'art:hart', ein Stück oder 'song'. Gibt { feld, wert(), sichere() } zurück; sichere() prüft und merkt sich den eigenen Song.
export function musikFeld(wert = 'auto', beiWahl = () => {}) {
  const feld = el('div'), wahl = el('select'), l = el('label', null, 'Musik'), unten = el('div'); let jetzt = wert, stueck = MUSIK[wert] ? wert : '', songs = null;
  wahl.append(new Option('Der Bot wählt passend zum Video (empfohlen)', 'auto'), new Option('Ein Stück selbst aussuchen', 'stueck'), new Option('Einen eigenen Song nehmen (Namen schreiben)', 'song'), new Option('Keine Musik', 'aus'));
  const gruppe = el('optgroup'); gruppe.label = 'Der Bot wählt, aber nur aus:'; for (const [s, name] of Object.entries(STIMMUNGEN)) if (s !== 'fest') gruppe.append(new Option(name, `art:${s}`)); wahl.append(gruppe);
  l.append(wahl); feld.append(l, unten);

  function liste() {
    const filter = el('select'), lf = el('label', null, 'Stimmung'), ul = el('div', 'musikliste'); for (const [s, n] of Object.entries(STIMMUNGEN)) filter.append(new Option(n, s)); filter.value = stueck ? hauptStimmung(stueck) : 'witzig'; lf.append(filter); ul.setAttribute('role', 'radiogroup'); ul.setAttribute('aria-label', 'Musikstücke');
    const male = () => {
      stoppeProbe(); ul.replaceChildren(...Object.entries(MUSIK).filter(([, m]) => m.s[filter.value] >= 0.5).sort((a, b) => b[1].s[filter.value] + b[1].ruhm * 0.2 - a[1].s[filter.value] - a[1].ruhm * 0.2).map(([id, m]) => {
        const z = el('div', 'stueck'), hoer = knopf('klein', '▶', () => hoeren(stueckAdresse(id), m.titel, hoer)), text = knopf('stueckname', '', () => { stueck = jetzt = id; for (const x of ul.querySelectorAll('.stueckname')) x.setAttribute('aria-checked', String(x === text)); beiWahl(id); });
        hoer.dataset.an = `${m.titel} anhören`; hoer.setAttribute('aria-label', hoer.dataset.an); text.setAttribute('role', 'radio'); text.setAttribute('aria-checked', String(stueck === id));
        text.append(el('b', null, m.titel), el('span', null, `${m.komponist || m.von || 'eigener Beat vom Bot'}${m.ruhm === 3 ? ' · sehr bekannt' : ''}`)); z.append(hoer, text); return z;
      }));
    };
    filter.addEventListener('change', male); male(); unten.replaceChildren(lf, ul);
  }
  const zeige = () => { stoppeProbe(); if (wahl.value === 'stueck') { jetzt = stueck; liste(); } else { jetzt = wahl.value; songs = jetzt === 'song' ? songFeld(wert) : null; unten.replaceChildren(...(songs ? [songs.feld] : [])); } };
  wahl.value = MUSIK[wert] ? 'stueck' : wert.startsWith('song') ? 'song' : wert; if (!wahl.value) wahl.value = jetzt = 'auto'; zeige(); wahl.addEventListener('change', () => { zeige(); beiWahl(jetzt); });
  return { feld, wert: () => jetzt, async sichere() {
    stoppeProbe(); if (wahl.value === 'stueck' && !stueck) throw new Error('Tippe zuerst ein Stück an.'); if (jetzt !== 'song') return jetzt;
    return songs.sichere();
  } };
}

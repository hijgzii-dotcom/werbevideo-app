// Die Seite hinter „Video machen": Drehbuch schreiben, Video bauen, ansehen, teilen, Texte ändern.
import { schreibeSkript } from './skript.js';
import { baueVideo, sprechtext } from './video.js';
import { reihenfolge, DIENSTE } from './hauptstimmen.js';
import * as S from './speicher.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const knopf = (cls, text, tun) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', tun); return b; };
const box = document.querySelector('#videoseite'), inhalt = document.querySelector('#videoInhalt');
const SPEICHER = 'wva-video-1', ADRESSE = './letztes-video.mp4', TON = './letzter-ton';
let lauf = null, url = null, nachFertig = () => {};

// Das letzte Video bleibt auf dem Gerät, falls das Handy die App beim Wechsel zu TikTok schließt.
const merkeVideo = async blob => { try { await (await caches.open(SPEICHER)).put(ADRESSE, new Response(blob, { headers: { 'content-type': 'video/mp4' } })); } catch { /* kein Platz: dann nur bis zum Schließen */ } };
const holeVideo = async () => { try { return await (await (await caches.open(SPEICHER)).match(ADRESSE))?.blob(); } catch { return null; } };
const loescheVideo = async () => { try { await (await caches.open(SPEICHER)).delete(ADRESSE); } catch { /* egal */ } };

// Die Aufnahme aus einer anderen App bleibt auch da, damit „Andere Farben" ohne neues Hochladen geht.
let tonDatei = null;
const merkeTon = async datei => { tonDatei = datei; try { await (await caches.open(SPEICHER)).put(TON, new Response(datei)); } catch { /* dann nur bis zum Schließen */ } };
const holeTon = async () => { if (tonDatei) return tonDatei; try { return (tonDatei = await (await (await caches.open(SPEICHER)).match(TON))?.blob()); } catch { return null; } };

function oeffne(titel) {
  document.querySelector('#videoTitel').textContent = titel;
  box.classList.remove('versteckt'); document.body.classList.add('fest'); box.scrollTop = 0;
}
function schliesse() {
  if (lauf && !confirm('Das Video ist noch nicht fertig. Wirklich abbrechen?')) return;
  lauf?.abort(); lauf = null; inhalt.querySelector('video')?.pause();
  box.classList.add('versteckt'); document.body.classList.remove('fest'); nachFertig();
}
document.querySelector('#videoZu').addEventListener('click', schliesse);

const dateiname = thema => `${thema.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'video'}.mp4`;

// ---------- Ablauf
async function arbeite(tun, nochmal) {
  if (lauf) return;
  const steuer = lauf = new AbortController(), schritte = el('ol', 'schritte'), karte = el('div', 'karte');
  karte.append(schritte, el('p', 'klein-text abstand', 'Lass die App offen, bis das Video fertig ist. Beim ersten Mal werden ca. 110 MB geladen, am besten im WLAN.'));
  inhalt.replaceChildren(karte);
  // Prozentangaben überschreiben ihre eigene Zeile, statt die Liste zu füllen.
  let art = '';
  const melde = t => {
    if (steuer.signal.aborted) return;
    const neu = t.replace(/\d+/g, '#');
    if (neu === art) schritte.lastElementChild.textContent = t; else schritte.append(el('li', null, t));
    art = neu;
  };
  try { await tun(melde, steuer.signal); } catch (e) {
    if (steuer.signal.aborted) return;
    melde('Fehler: ' + (/fetch|network/i.test(e.message) ? 'Keine Verbindung. Prüfe dein Internet.' : e.message)); karte.append(knopf('gross', 'Noch einmal versuchen', nochmal));
  } finally { if (lauf === steuer) lauf = null; }
}

const baue = entwurf => arbeite(async (melde, signal) => {
  await loescheVideo();
  const eigen = entwurf.tonText && entwurf.tonText === sprechtext(entwurf.skript) ? await holeTon() : null;
  const v = await baueVideo(entwurf.skript, melde, signal, { hauptstimmen: reihenfolge(entwurf.skript.sprache, entwurf.hauptstimme), google: S.googleZugang(), datei: eigen });
  if (signal.aborted) return;
  await merkeVideo(v.blob); entwurf.stimme = v.stimme; entwurf.hinweis = v.hinweis || ''; entwurf.stimmName = v.stimmName; entwurf.hauptstimme = v.hauptstimme;
  if (!entwurf.imLogbuch) {
    const t = entwurf.thema;
    if (!S.ladeLogbuch().some(l => l.art === 'thema' && l.name === t.thema)) S.zumLogbuch({ art: 'thema', name: t.thema, stil: 'erklaer', idee: t.idee, hook: t.hook, punkte: t.punkte });
    entwurf.imLogbuch = true;
  }
  S.speichereEntwurf(entwurf); zeigeFertig(entwurf, v.blob);
}, () => (entwurf.tonText ? frageNachTon(entwurf) : baue(entwurf)));

// ---------- Stimme aus einer anderen App
function tonFelder(entwurf) {
  const text = el('textarea'), feld = el('input'), status = el('p', 'hinweis'), l1 = el('label', null, 'Text zum Sprechen'), l2 = el('label', null, 'Fertige Tondatei (MP3) auswählen');
  text.rows = 6; text.readOnly = true; text.value = sprechtext(entwurf.skript); l1.append(text);
  const kopieren = knopf('gross zweit', '1. Text kopieren', async () => {
    try { await navigator.clipboard.writeText(text.value); } catch { text.select(); document.execCommand('copy'); }
    kopieren.textContent = 'Kopiert ✓'; setTimeout(() => { kopieren.textContent = '1. Text kopieren'; }, 2000);
  });
  const link = el('a', 'gross zweit', '2. LuvVoice öffnen'); link.href = 'https://luvvoice.com/'; link.target = '_blank'; link.rel = 'noopener noreferrer';
  feld.type = 'file'; feld.accept = 'audio/*,.mp3,.wav,.m4a,.ogg'; l2.append(feld);
  const los = knopf('gross', '3. Video mit dieser Stimme bauen', async () => {
    const datei = feld.files[0]; if (!datei) { status.textContent = 'Wähle zuerst die Tondatei aus.'; return; }
    if (datei.size > 5e7) { status.textContent = 'Die Datei ist zu groß.'; return; }
    los.disabled = true; await merkeTon(datei); entwurf.tonText = text.value; S.speichereEntwurf(entwurf); box.scrollTop = 0; baue(entwurf);
  });
  return [l1, kopieren, link, el('p', 'klein-text abstand', `Dort ${entwurf.skript.sprache === 'en' ? 'Englisch' : 'Deutsch'} und eine Stimme wählen, den Text einfügen, sprechen lassen und als MP3 speichern. Ändere den Text dort nicht, sonst passen die Bilder nicht zum Ton. Dieser Text hat ${text.value.length} Zeichen.`), l2, los, status];
}
function frageNachTon(entwurf) {
  const karte = el('div', 'karte'); karte.append(el('h2', null, 'Jetzt die Stimme'), el('p', null, 'Das Drehbuch ist fertig. Lass den Text sprechen und lade den Ton hier hinein.'), ...tonFelder(entwurf),
    knopf('gross zweit', 'Ohne eigene Datei: Bot spricht selbst', () => { delete entwurf.tonText; S.speichereEntwurf(entwurf); baue(entwurf); }));
  inhalt.replaceChildren(karte); box.scrollTop = 0;
}
const mitDatei = () => S.ladeEinstellungen().stimmQuelle === 'datei';

export function machVideo(thema, fertig) {
  nachFertig = fertig || (() => {}); oeffne(thema.thema);
  const los = () => arbeite(async (melde, signal) => {
    const skript = await schreibeSkript(S.ladeEinstellungen(), thema, melde);
    if (signal.aborted) return;
    const entwurf = { thema: { thema: thema.thema, idee: thema.idee, hook: thema.hook, punkte: thema.punkte }, skript };
    S.speichereEntwurf(entwurf); lauf = null; if (mitDatei()) frageNachTon(entwurf); else await baue(entwurf);
  }, los);
  los();
}

export async function zeigeLetztes(fertig) {
  const entwurf = S.ladeEntwurf(); if (!entwurf) return;
  nachFertig = fertig || (() => {}); oeffne(entwurf.thema.thema);
  const blob = await holeVideo();
  if (blob) zeigeFertig(entwurf, blob); else if (mitDatei() && !entwurf.tonText) frageNachTon(entwurf); else baue(entwurf);
}

// ---------- Fertiges Video
function zeigeFertig(entwurf, blob) {
  const { skript } = entwurf, datei = new File([blob], dateiname(skript.thema), { type: 'video/mp4' });
  if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
  const video = el('video'); video.src = url; video.controls = true; video.playsInline = true; video.preload = 'metadata';
  const status = el('p', 'hinweis'), speichern = el('a', 'gross zweit', 'Auf dem Handy speichern'); speichern.href = url; speichern.download = datei.name;
  const karte = el('div', 'karte'); karte.append(video);

  const wer = entwurf.stimme === 'google' ? 'Google' : DIENSTE[entwurf.stimme] && [entwurf.stimmName, DIENSTE[entwurf.stimme].name].filter(Boolean).join(', ');
  if (wer) karte.append(el('p', 'klein-text abstand', `${entwurf.hinweis ? `${entwurf.hinweis} ` : ''}Gesprochen von ${wer}.`));
  else if (entwurf.stimme === 'datei') karte.append(el('p', 'klein-text abstand', 'Gesprochen mit deiner Tondatei.'));
  else if (entwurf.hinweis) karte.append(el('p', 'achtung', `${entwurf.hinweis} Darum spricht die eingebaute Stimme. Mit „Neu bauen“ versucht die App es noch einmal.`));
  const offen = skript.szenen.flatMap(s => s.warnung || []);
  if (!skript.geprueft) karte.append(el('p', 'achtung', 'Die zweite KI konnte die Fakten nicht prüfen. Hör dir das Video vor dem Posten genau an.'));
  if (offen.length) karte.append(el('p', 'achtung', `Diese Zahlen stehen in keiner Quelle: ${[...new Set(offen)].join(', ')}. Prüfe sie oder ändere den Text unten.`));

  const kannTeilen = (() => { try { return !!navigator.canShare?.({ files: [datei] }); } catch { return false; } })();
  if (kannTeilen) karte.append(knopf('gross', 'Teilen (TikTok wählen)', async () => {
    try { await navigator.share({ files: [datei] }); } catch (e) { if (e.name !== 'AbortError') status.textContent = 'Teilen ging nicht. Speichere das Video und lade es in TikTok hoch.'; }
  }));
  karte.append(speichern, status);

  const text = el('textarea'); text.rows = 4; text.value = `${skript.beschreibung}\n\n${skript.hashtags.join(' ')}`.trim();
  const beschriftung = el('label', null, 'Text für TikTok'); beschriftung.append(text);
  const kopieren = knopf('neu', 'Text kopieren', async () => {
    try { await navigator.clipboard.writeText(text.value); } catch { text.select(); document.execCommand('copy'); }
    kopieren.textContent = 'Kopiert ✓'; setTimeout(() => { kopieren.textContent = 'Text kopieren'; }, 2000);
  });
  const post = el('div', 'karte'); post.append(beschriftung, kopieren, el('p', 'klein-text abstand', 'Schalte beim Posten „KI-generierter Inhalt“ ein, denn Stimme und Text kommen von einer KI. Die Musik hat die App selbst erzeugt.'));

  const aendern = el('details', 'karte'); aendern.append(el('summary', null, 'Texte ändern und neu bauen'));
  const power = skript.stil === 'power', felder = skript.szenen.map((s, i) => {
    const l = el('label', null, `Szene ${i + 1}`), titel = el('input'), t = el('textarea'); titel.type = 'text'; titel.value = s.titel || ''; titel.maxLength = 42; titel.setAttribute('aria-label', `Titel im Bild, Szene ${i + 1}`);
    t.rows = 3; t.value = s.text; t.maxLength = power ? 170 : 260; if (power) t.rows = 2; t.setAttribute('aria-label', `Gesprochener Text, Szene ${i + 1}`); l.append(...(power ? [t] : [titel, t])); aendern.append(l); return { titel, t };
  });
  const uebernimm = variante => {
    const szenen = skript.szenen.map((s, i) => {
      const text = felder[i].t.value.trim(), titel = felder[i].titel.value.trim();
      return { ...s, titel, text, ...(text !== s.text ? { warnung: [] } : {}) }; // selbst geänderter Text gilt als geprüft
    }).filter(s => s.text);
    if (!szenen.length) return;
    entwurf.skript = { ...skript, szenen, variante }; S.speichereEntwurf(entwurf); box.scrollTop = 0;
    if (entwurf.tonText && entwurf.tonText !== sprechtext(entwurf.skript)) frageNachTon(entwurf); else baue(entwurf); // neuer Text braucht eine neue Aufnahme
  };
  aendern.append(el('p', 'klein-text abstand', power ? 'Wörter zwischen Sternchen, zum Beispiel *stark*, werden betont und groß gezeigt. Leere Texte lassen die Szene weg.' : 'Oben steht der Titel im Bild, darunter der gesprochene Text. Leere Texte lassen die Szene weg.'),
    knopf('gross', 'Neu bauen', () => uebernimm(skript.variante || 0)), knopf('gross zweit', 'Andere Farben und Musik', () => uebernimm((skript.variante || 0) + 1)));

  const stimme = el('details', 'karte'); stimme.append(el('summary', null, 'Andere Stimme nehmen (z. B. LuvVoice)'), ...tonFelder(entwurf));
  if (!entwurf.tonText && reihenfolge(skript.sprache).filter(v => !v.reserve).length > 1) aendern.append(knopf('gross zweit', 'Nächste Hauptstimme nehmen', () => { delete entwurf.hauptstimme; uebernimm(skript.variante || 0); }));
  const quellen = el('details', 'karte'), ul = el('ul', 'liste'); quellen.append(el('summary', null, `Quellen (${skript.quellen.length})`), ul);
  for (const q of skript.quellen) { const li = el('li'), a = el('a', null, q.titel || q.url); if (/^https:\/\//.test(q.url)) { a.href = q.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; } li.append(a); ul.append(li); }
  inhalt.replaceChildren(karte, post, aendern, stimme, quellen);
}

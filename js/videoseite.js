// Die Seite hinter „Video machen": Drehbuch schreiben, Video bauen, ansehen, teilen, Texte ändern.
import { schreibeSkript } from './skript.js';
import { baueVideo } from './video.js';
import * as S from './speicher.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const knopf = (cls, text, tun) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', tun); return b; };
const box = document.querySelector('#videoseite'), inhalt = document.querySelector('#videoInhalt');
const SPEICHER = 'wva-video-1', ADRESSE = './letztes-video.mp4';
let lauf = null, url = null, nachFertig = () => {};

// Das letzte Video bleibt auf dem Gerät, falls das Handy die App beim Wechsel zu TikTok schließt.
const merkeVideo = async blob => { try { await (await caches.open(SPEICHER)).put(ADRESSE, new Response(blob, { headers: { 'content-type': 'video/mp4' } })); } catch { /* kein Platz: dann nur bis zum Schließen */ } };
const holeVideo = async () => { try { return await (await (await caches.open(SPEICHER)).match(ADRESSE))?.blob(); } catch { return null; } };
const loescheVideo = async () => { try { await (await caches.open(SPEICHER)).delete(ADRESSE); } catch { /* egal */ } };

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
  const v = await baueVideo(entwurf.skript, melde, signal, S.googleZugang());
  if (signal.aborted) return;
  await merkeVideo(v.blob); entwurf.stimme = v.stimme; entwurf.hinweis = v.hinweis || '';
  if (!entwurf.imLogbuch) {
    const t = entwurf.thema;
    if (!S.ladeLogbuch().some(l => l.art === 'thema' && l.name === t.thema)) S.zumLogbuch({ art: 'thema', name: t.thema, stil: 'erklaer', idee: t.idee, hook: t.hook, punkte: t.punkte });
    entwurf.imLogbuch = true;
  }
  S.speichereEntwurf(entwurf); zeigeFertig(entwurf, v.blob);
}, () => baue(entwurf));

export function machVideo(thema, fertig) {
  nachFertig = fertig || (() => {}); oeffne(thema.thema);
  const los = () => arbeite(async (melde, signal) => {
    const skript = await schreibeSkript(S.ladeEinstellungen(), thema, melde);
    if (signal.aborted) return;
    const entwurf = { thema: { thema: thema.thema, idee: thema.idee, hook: thema.hook, punkte: thema.punkte }, skript };
    S.speichereEntwurf(entwurf); lauf = null; await baue(entwurf);
  }, los);
  los();
}

export async function zeigeLetztes(fertig) {
  const entwurf = S.ladeEntwurf(); if (!entwurf) return;
  nachFertig = fertig || (() => {}); oeffne(entwurf.thema.thema);
  const blob = await holeVideo();
  if (blob) zeigeFertig(entwurf, blob); else baue(entwurf);
}

// ---------- Fertiges Video
function zeigeFertig(entwurf, blob) {
  const { skript } = entwurf, datei = new File([blob], dateiname(skript.thema), { type: 'video/mp4' });
  if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
  const video = el('video'); video.src = url; video.controls = true; video.playsInline = true; video.preload = 'metadata';
  const status = el('p', 'hinweis'), speichern = el('a', 'gross zweit', 'Auf dem Handy speichern'); speichern.href = url; speichern.download = datei.name;
  const karte = el('div', 'karte'); karte.append(video);

  if (entwurf.stimme === 'google') karte.append(el('p', 'klein-text abstand', 'Gesprochen von Google.'));
  else if (entwurf.hinweis) karte.append(el('p', 'achtung', `${entwurf.hinweis} Darum spricht die eingebaute Stimme. Mit „Neu bauen“ versucht die App es noch einmal mit Google.`));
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
    entwurf.skript = { ...skript, szenen, variante }; S.speichereEntwurf(entwurf); box.scrollTop = 0; baue(entwurf);
  };
  aendern.append(el('p', 'klein-text abstand', power ? 'Wörter zwischen Sternchen, zum Beispiel *stark*, werden betont und groß gezeigt. Leere Texte lassen die Szene weg.' : 'Oben steht der Titel im Bild, darunter der gesprochene Text. Leere Texte lassen die Szene weg.'),
    knopf('gross', 'Neu bauen', () => uebernimm(skript.variante || 0)), knopf('gross zweit', 'Andere Farben und Musik', () => uebernimm((skript.variante || 0) + 1)));

  const quellen = el('details', 'karte'), ul = el('ul', 'liste'); quellen.append(el('summary', null, `Quellen (${skript.quellen.length})`), ul);
  for (const q of skript.quellen) { const li = el('li'), a = el('a', null, q.titel || q.url); if (/^https:\/\//.test(q.url)) { a.href = q.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; } li.append(a); ul.append(li); }
  inhalt.replaceChildren(karte, post, aendern, quellen);
}

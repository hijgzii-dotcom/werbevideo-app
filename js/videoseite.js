// Die Seite hinter „Video machen": Drehbuch schreiben, Video bauen, ansehen, teilen, Texte ändern.
import { schreibeSkript, schreibeWerbetext } from './skript.js';
import { autopilot } from './autopilot.js';
import { pruefeVideo } from './videopruefung.js';
import { imTakt, baueVideo, baueLogofilm, baueStudio, sprechtext } from './video.js';
import { reihenfolge, DIENSTE } from './hauptstimmen.js';
import * as S from './speicher.js';
import { ARTEN } from './arten.js';
import { waehleStil, passendeStile, STIL_NAMEN } from './stilwahl.js';
import { merkeEffekte, effektBericht, effektFuer } from './effektwahl.js';
import { GRUENDE, merkeUrteil, urteilZu, merkeAenderungen } from './geschmack.js';
import { merkeLook } from './logofilm.js';
import { langeArbeit, inApp, inGalerie, teile, leseZwischenablage } from './handyapp.js';
import { videoSprache } from './laender.js';
import { auftrag, claudeLink, liesAntwort } from './claude.js';
import { TON } from './tonwahl.js';
import { holeMusik, songDatei, songZu } from './musik.js';
import { waehleMusik, merkeMusik, musikBericht } from './musikwahl.js';
import { musikFeld, stoppeProbe } from './musikauswahl.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const knopf = (cls, text, tun) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', tun); return b; };
const box = document.querySelector('#videoseite'), inhalt = document.querySelector('#videoInhalt');
const SPEICHER = 'wva-video-1', ADRESSE = './letztes-video.mp4', TON_ABLAGE = './letzter-ton';
let lauf = null, url = null, nachFertig = () => {};

// Das letzte Video bleibt auf dem Gerät, falls das Handy die App beim Wechsel zu TikTok schließt.
const merkeVideo = async blob => { try { await (await caches.open(SPEICHER)).put(ADRESSE, new Response(blob, { headers: { 'content-type': 'video/mp4' } })); } catch { /* kein Platz: dann nur bis zum Schließen */ } };
const holeVideo = async () => { try { return await (await (await caches.open(SPEICHER)).match(ADRESSE))?.blob(); } catch { return null; } };
const loescheVideo = async () => { try { await (await caches.open(SPEICHER)).delete(ADRESSE); } catch { /* egal */ } };

// Die Aufnahme aus einer anderen App bleibt auch da, damit „Andere Farben" ohne neues Hochladen geht.
let tonDatei = null;
const merkeTon = async datei => { tonDatei = datei; try { await (await caches.open(SPEICHER)).put(TON_ABLAGE, new Response(datei)); } catch { /* dann nur bis zum Schließen */ } };
const holeTon = async () => { if (tonDatei) return tonDatei; try { return (tonDatei = await (await (await caches.open(SPEICHER)).match(TON_ABLAGE))?.blob()); } catch { return null; } };

function oeffne(titel) {
  document.querySelector('#videoTitel').textContent = titel;
  box.classList.remove('versteckt'); document.body.classList.add('fest'); box.scrollTop = 0;
}
function schliesse() {
  stoppeProbe();
  if (lauf && !confirm('Der Bot ist noch nicht fertig. Wirklich abbrechen?')) return;
  lauf?.abort(); lauf = null; inhalt.querySelector('video')?.pause();
  box.classList.add('versteckt'); document.body.classList.remove('fest'); nachFertig();
}
document.querySelector('#videoZu').addEventListener('click', schliesse);

const dateiname = thema => `${thema.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'video'}.mp4`;

// ---------- Ablauf
async function arbeite(tun, nochmal, nurText = false) {
  if (lauf) return;
  const steuer = lauf = new AbortController(), schritte = el('ol', 'schritte'), karte = el('div', 'karte');
  karte.append(schritte, el('p', 'klein-text abstand', `${inApp ? 'Du kannst die App verlassen oder den Bildschirm ausschalten, sie arbeitet weiter und meldet sich. Wisch sie nur nicht weg.' : `Lass die App offen, bis ${nurText ? 'der Text' : 'das Video'} fertig ist.`}${nurText ? ' Das dauert ungefähr 1 bis 3 Minuten.' : ` Beim ersten Mal werden ${TON.stimme ? 'ca. 110 MB' : 'ein paar Megabyte'} geladen, am besten im WLAN.`}`));
  inhalt.replaceChildren(karte);
  // Prozentangaben überschreiben ihre eigene Zeile, statt die Liste zu füllen.
  let art = '', sagHandy = () => {};
  const melde = t => {
    if (steuer.signal.aborted) return; sagHandy(t);
    const neu = t.replace(/\d+/g, '#');
    if (neu === art) schritte.lastElementChild.textContent = t; else schritte.append(el('li', null, t));
    art = neu;
  };
  try { return await langeArbeit(document.querySelector('#videoTitel').textContent, sag => { sagHandy = sag; return tun(melde, steuer.signal); }); } catch (e) {
    if (steuer.signal.aborted) return;
    melde('Fehler: ' + (/fetch|network/i.test(e.message) ? 'Keine Verbindung. Prüfe dein Internet.' : e.message)); karte.append(knopf('gross', 'Noch einmal versuchen', nochmal)); return `Hat nicht geklappt: ${e.message}`;
  } finally { if (lauf === steuer) lauf = null; }
}

// Ein Wunsch für genau dieses Video geht vor der Einstellung. Beim Neubauen bleibt die Musik gleich, außer der Nutzer will andere Farben und Musik.
const wunschVon = skript => skript.musikWunsch ?? S.ladeEinstellungen().musikWahl;
function musikFuer(entwurf) {
  const { skript } = entwurf, wunsch = wunschVon(skript), fuer = `${wunsch}|${skript.variante || 0}`; if (wunsch.startsWith('song')) { const s = songZu(wunsch); if (s) { delete skript.musik; return { song: s.id }; } }
  if (skript.musik?.fuer === fuer) return skript.musik; const w = waehleMusik(skript, wunsch.startsWith('song') ? 'auto' : wunsch); if (!w) { delete skript.musik; return null; }
  merkeMusik(w.id); skript.musik = { ...w, fuer }; entwurf.pilot?.bericht.push(musikBericht(w)); return skript.musik;
}
const baue = entwurf => arbeite(async (melde, signal) => {
  await loescheVideo();
  const eigen = TON.stimme && entwurf.tonText && entwurf.tonText === sprechtext(entwurf.skript) ? await holeTon() : null;
  const musik = TON.musik && imTakt(entwurf.skript.stil) ? await holeMusik(musikFuer(entwurf), melde) : null;
  const v = await baueVideo(entwurf.skript, melde, signal, { musik, hauptstimmen: reihenfolge(entwurf.skript.sprache, entwurf.hauptstimme), google: S.googleZugang(), datei: eigen });
  if (signal.aborted) return;
  melde('Der Bot schaut sich das fertige Video an …');
  const blick = await pruefeVideo(v.blob, v.dauer); if (signal.aborted) return;
  // Arbeitet der Bot allein, versucht er es bei einem Bildfehler einmal selbst in einem anderen Stil.
  if (blick.fehler.length && entwurf.pilot && !entwurf.pilot.neuGebaut) {
    entwurf.pilot.neuGebaut = true; const alt = entwurf.skript.stil; entwurf.skript.stil = passendeStile(entwurf.skript).find(s => s !== alt && s !== 'farbrausch') || alt;
    entwurf.pilot.bericht.push(`Fehler im Video: ${blick.fehler.join('. ')}. Der Bot hat es im Stil „${STIL_NAMEN[entwurf.skript.stil]}“ neu gebaut.`); melde('Der Bot hat einen Fehler gesehen und baut das Video in einem anderen Stil neu …'); lauf = null; return baue(entwurf);
  }
  entwurf.videofehler = blick.fehler;
  await merkeVideo(v.blob); entwurf.stimme = v.stimme; entwurf.hinweis = v.hinweis || ''; entwurf.stimmName = v.stimmName; entwurf.hauptstimme = v.hauptstimme; entwurf.stil = v.stil; if (v.stil === entwurf.skript.stil && v.effekte.length) { if (entwurf.skript.effekte?.fuer !== effektFuer(entwurf.skript)) { merkeEffekte(v.effekte); const text = effektBericht(v.effekte); if (entwurf.pilot && text) entwurf.pilot.bericht.push(`Effekte: ${text}.`); } entwurf.skript.effekte = { fuer: effektFuer(entwurf.skript), liste: v.effekte }; } entwurf.geraeuscheFehlen = v.geraeuscheFehlen || 0; entwurf.musik = musik && { id: musik.id, songId: musik.songId, suche: musik.suche, nennung: musik.nennung, name: musik.name, einbauen: musik.einbauen };
  if (!entwurf.imLogbuch) {
    const t = entwurf.thema;
    if (!S.ladeLogbuch().some(l => l.art === 'thema' && l.name === t.thema)) S.zumLogbuch({ art: 'thema', name: t.thema, stil: 'erklaer', videoart: t.art, idee: t.idee, hook: t.hook, punkte: t.punkte });
    entwurf.imLogbuch = true;
  }
  S.speichereEntwurf(entwurf); zeigeFertig(entwurf, v.blob); return blick.fehler.length ? 'Dein Video ist fertig, aber der Bot hat einen Fehler gefunden. Schau es dir an.' : 'Dein Video ist fertig. Tippe hier, um es anzusehen.';
}, () => (TON.stimme && entwurf.tonText ? frageNachTon(entwurf) : baue(entwurf)));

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
const mitDatei = () => TON.stimme && S.ladeEinstellungen().stimmQuelle === 'datei';

export function machVideo(thema, fertig) {
  nachFertig = fertig || (() => {}); oeffne(thema.thema || ARTEN[thema.art] || 'Neues Video');
  const los = () => arbeite(async (melde, signal) => {
    const skript = await schreibeSkript(S.ladeEinstellungen(), thema, melde);
    if (signal.aborted) return; if (skript.stil) skript.stil = passendeStile(skript).includes(thema.wunschStil) ? thema.wunschStil : waehleStil(skript); if (thema.wunschMusik) skript.musikWunsch = thema.wunschMusik; if (thema.spec?.ohne?.some(x => /^(?:musik|music)$/i.test(x))) skript.musikWunsch = 'aus';
    const entwurf = { thema: { thema: thema.thema || skript.thema, art: thema.art, idee: thema.idee, hook: thema.hook, punkte: thema.punkte }, skript };
    S.speichereEntwurf(entwurf); lauf = null; if (mitDatei()) { frageNachTon(entwurf); return 'Das Drehbuch ist fertig, jetzt fehlt noch deine Stimme.'; }
    return baue(entwurf);
  }, los);
  los();
}

// ---------- Autopilot: Der Bot entscheidet alles selbst. sucheThemen kommt aus app.js, dort liegt die Themensuche.
export function allesAllein(sucheThemen, fertig) {
  nachFertig = fertig || (() => {}); oeffne('Der Bot arbeitet allein');
  const los = () => arbeite(async (melde, signal) => {
    const einstellungen = S.ladeEinstellungen(), r = await autopilot({ einstellungen, logbuch: S.ladeLogbuch(), sucheThemen, melde, abbruch: () => signal.aborted, schreibe: (vorgabe, sag) => schreibeSkript(einstellungen, vorgabe, sag) });
    if (!r || signal.aborted) return;
    const { skript, thema, note, frei, bericht } = r; if (skript.stil) skript.stil = waehleStil(skript);
    bericht.push(`Stil: ${STIL_NAMEN[skript.stil] || skript.stil}.`);
    const entwurf = { thema: { thema: thema.thema || skript.thema, art: thema.art, idee: thema.idee, hook: thema.hook, punkte: thema.punkte }, skript, pilot: { note, frei, bericht } };
    S.speichereEntwurf(entwurf); document.querySelector('#videoTitel').textContent = skript.thema; lauf = null; if (mitDatei()) { frageNachTon(entwurf); return 'Das Drehbuch ist fertig, jetzt fehlt noch deine Stimme.'; }
    return baue(entwurf);
  }, los);
  los();
}
// Was der Bot entschieden hat und warum. Ohne diese Karte müsste man ihm blind vertrauen.
function pilotKarte({ note, frei, bericht }, videofehler = []) {
  const karte = el('div', 'karte'), gut = frei && !videofehler.length, d = el('details'), ul = el('ul', 'liste');
  karte.append(el('h2', null, gut ? `Vom Bot freigegeben: ${note} von 100` : `Nicht freigegeben: ${note} von 100`), el('p', gut ? 'klein-text abstand' : 'achtung', gut ? 'Der Bot hat Text und Video selbst geprüft. Schau es trotzdem einmal ganz an, bevor du es postest.' : 'Der Bot würde dieses Video so nicht posten. Der Grund steht unten.'));
  for (const b of bericht) ul.append(el('li', null, b)); d.open = !gut; d.append(el('summary', null, 'Was der Bot entschieden hat'), ul); karte.append(d); return karte;
}

// ---------- Claude schreibt den Text (braucht keinen Schlüssel, nur ein Claude-Konto)
export function mitClaude(thema, fertig) {
  nachFertig = fertig || (() => {}); oeffne(thema.thema || 'Text von Claude');
  const sprache = videoSprache(S.ladeEinstellungen()), text = auftrag(thema.thema, sprache), hin = el('div', 'karte'), her = el('div', 'karte'), status = el('p', 'hinweis'), feld = el('textarea'), l = el('label', null, 'Antwort von Claude');
  const auf = link('gross', 'Claude öffnen', claudeLink(text)); auf.style.cssText = 'display:block;text-align:center;text-decoration:none';
  auf.addEventListener('click', () => { navigator.clipboard?.writeText(text).catch(() => {}); });
  hin.append(el('h2', null, '1. Claude schreibt'), el('p', null, thema.thema ? 'Claude bekommt dein Thema und alle Regeln für ein gutes Video.' : 'Du hast kein Thema eingetippt, darum sucht Claude selbst eins aus.'), auf,
    el('p', 'klein-text abstand', 'Schick den Auftrag dort ab. Ist das Feld leer, füge ihn ein, er ist schon kopiert. Warte, bis die Antwort fertig ist, und kopiere den ganzen Kasten.'), kopierKnopf('Auftrag noch einmal kopieren', () => text));
  const nimm = roh => {
    let skript; try { skript = liesAntwort(roh, sprache); } catch (e) { status.textContent = e.message; return; }
    skript.stil = waehleStil(skript);
    const entwurf = { thema: { thema: skript.thema, idee: thema.idee, hook: thema.hook, punkte: thema.punkte }, skript };
    S.speichereEntwurf(entwurf); oeffne(skript.thema); if (mitDatei()) frageNachTon(entwurf); else baue(entwurf);
  };
  feld.rows = 5; feld.placeholder = 'Oder hier von Hand einfügen'; l.append(feld);
  her.append(el('h2', null, '2. Der Bot baut das Video'), knopf('gross', 'Antwort einfügen und Video bauen', async () => {
    let roh = feld.value.trim(); if (!roh) try { roh = await leseZwischenablage(); } catch { status.textContent = 'Die App darf die Zwischenablage nicht lesen. Füge die Antwort unten von Hand ein.'; feld.focus(); return; }
    nimm(roh);
  }), status, l);
  inhalt.replaceChildren(hin, her);
}

// ---------- Werbetext für ein Produkt (noch ohne Video: TikTok Shop verlangt, dass das echte Produkt zu sehen ist)
export function machWerbetext(produkt, fertig, neu = false) {
  nachFertig = fertig || (() => {}); oeffne(produkt.name);
  const da = !neu && S.ladeWerbetext(produkt.name); if (da) { zeigeWerbetext(da, produkt); return; }
  const los = () => arbeite(async (melde, signal) => {
    const text = await schreibeWerbetext(S.ladeEinstellungen(), produkt, melde);
    if (signal.aborted) return;
    S.speichereWerbetext(text); zeigeWerbetext(text, produkt); return 'Dein Werbetext ist fertig. Tippe hier, um ihn zu lesen.';
  }, los, true);
  los();
}
const ohneStern = t => t.replace(/\*/g, '');
function kopierKnopf(text, hole) {
  const b = knopf('gross zweit', text, async () => {
    try { await navigator.clipboard.writeText(hole()); b.textContent = 'Kopiert ✓'; } catch { b.textContent = 'Kopieren ging nicht'; }
    setTimeout(() => { b.textContent = text; }, 2000);
  });
  return b;
}
function zeigeWerbetext(t, produkt) {
  const karte = el('div', 'karte'), offen = [...new Set(t.szenen.flatMap(s => s.warnung || []))];
  karte.append(el('h2', null, 'Dein Werbetext'));
  if (!t.geprueft) karte.append(el('p', 'achtung', 'Die zweite KI konnte den Text nicht prüfen. Vergleiche ihn mit der Produktseite.'));
  if (offen.length) karte.append(el('p', 'achtung', `Diese Zahlen stehen in keiner Quelle: ${offen.join(', ')}. Prüfe oder lösche sie.`));
  const text = el('textarea'), l = el('label', null, 'Gesprochener Text, eine Zeile pro Bild'), stand = el('p', 'klein-text abstand');
  text.value = t.szenen.map(s => ohneStern(s.text)).join('\n'); text.rows = Math.min(20, t.szenen.length + 5); l.append(text);
  const zaehle = () => { const n = text.value.split(/\s+/).filter(Boolean).length; stand.textContent = `${n} Wörter, gesprochen ungefähr ${Math.round(n / 2.6)} Sekunden.`; }; zaehle();
  const merke = () => {
    const zeilen = text.value.split('\n').map(z => z.trim()).filter(Boolean); zaehle();
    // Bild und Betonung bleiben an unveränderten Zeilen, neue Zeilen bekommen ein einfaches Bild.
    t.szenen = zeilen.map(z => t.szenen.find(s => ohneStern(s.text) === z) || { text: z, stimme: 'laut', bild: null, warnung: [] }); S.speichereWerbetext(t);
  };
  text.addEventListener('change', merke);
  karte.append(l, stand, kopierKnopf('Text kopieren', () => text.value));
  const post = el('div', 'karte'), pt = el('textarea'), pl = el('label', null, 'Text für den TikTok-Beitrag'); pt.rows = 4; pt.value = `${t.beschreibung}\n\n${t.hashtags.join(' ')}`.trim(); pl.append(pt);
  post.append(pl, kopierKnopf('Beitragstext kopieren', () => pt.value), el('p', 'klein-text abstand', 'Lass das Wort am Anfang stehen, Werbung muss man erkennen. Schalte beim Posten auch „Werbeinhalt offenlegen“ und „KI-generierter Inhalt“ ein.'));
  const hinweis = el('div', 'karte'); hinweis.append(el('p', null, 'Ein fertiges Werbevideo baut der Bot daraus noch nicht: TikTok Shop verlangt, dass man das echte Produkt sieht. Bis dahin kannst du den Text selbst sprechen oder in einer anderen App benutzen.'),
    knopf('gross zweit', 'Anderen Text schreiben', () => machWerbetext(produkt, nachFertig, true)));
  const quellen = el('details', 'karte'), ul = el('ul', 'liste'); quellen.append(el('summary', null, `Quellen (${t.quellen.length})`), ul);
  for (const q of t.quellen) { const li = el('li'); li.append(/^https:\/\//.test(q.url) ? link('', q.titel || q.url, q.url) : q.titel); ul.append(li); }
  inhalt.replaceChildren(karte, post, hinweis, quellen); box.scrollTop = 0;
}

export async function zeigeLetztes(fertig) {
  const entwurf = S.ladeEntwurf(); if (!entwurf) return;
  nachFertig = fertig || (() => {}); oeffne(entwurf.thema.thema);
  const blob = await holeVideo(); if (entwurf.logofilm) { if (blob) zeigeLogofilm(entwurf.logofilm, blob); else machLogofilm(entwurf.logofilm, fertig); return; } if (entwurf.studio) { if (blob) zeigeLogofilm(entwurf.studio, blob, 'werbung'); else machStudio(entwurf.studio, fertig); return; }
  if (blob) zeigeFertig(entwurf, blob); else if (mitDatei() && !entwurf.tonText) frageNachTon(entwurf); else baue(entwurf);
}

// ---------- Logo-Film: kurzer Vorstellungsfilm für die eigene App oder Marke, das Formular dazu steht im Gespräch
export function machLogofilm(spez, fertig) {
  nachFertig = fertig || (() => {}); const thema = `Logo-Film ${spez.name}`; oeffne(thema);
  const los = () => arbeite(async (melde, signal) => {
    const { blob, dauer, look, hinweise } = await baueLogofilm(spez, melde, signal); if (signal.aborted) return;
    melde('Der Bot schaut sich den fertigen Film an …'); const p = await pruefeVideo(blob, dauer, 5); if (signal.aborted) return; spez = { ...spez, look, hinweise: [...p.fehler.map(x => `${x}.`), ...hinweise] }; merkeLook(look);
    S.speichereEntwurf({ thema: { thema }, logofilm: spez }); await merkeVideo(blob); zeigeLogofilm(spez, blob); return 'Dein Logo-Film ist fertig.';
  }, los);
  los();
}
// ---------- Studio-Werbung: dieselbe Seite, nur mit dem Ablauf einer Vorlage
export function machStudio(spez, fertig) {
  nachFertig = fertig || (() => {}); const thema = `Werbung ${spez.name}`; oeffne(thema);
  const los = () => arbeite(async (melde, signal) => {
    const { blob, dauer, hinweise } = await baueStudio(spez, melde, signal); if (signal.aborted) return;
    melde('Der Bot schaut sich den fertigen Film an …'); const p = await pruefeVideo(blob, dauer, 5); if (signal.aborted) return; spez = { ...spez, hinweise: [...p.fehler.map(x => `${x}.`), ...hinweise] };
    S.speichereEntwurf({ thema: { thema }, studio: spez }); await merkeVideo(blob); zeigeLogofilm(spez, blob, 'werbung'); return 'Deine Werbung ist fertig.';
  }, los);
  los();
}
function zeigeLogofilm(spez, blob, art = 'logo-film') {
  const datei = new File([blob], dateiname(`${art} ${spez.name}`), { type: 'video/mp4' }), karte = el('div', 'karte'), video = el('video'); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
  video.src = `${url}#t=1.6`; video.controls = true; video.playsInline = true; video.preload = 'metadata';
  karte.append(video, ...(spez.hinweise?.length ? [el('p', 'hinweis', `Was mir daran nicht gefällt: ${spez.hinweise.join(' ')}`)] : []), el('p', 'achtung', 'Prüfe vor dem Posten: Kann deine App oder dein Laden wirklich schon alles, was im Video steht? Werbung mit Dingen, die es nicht gibt, ist verboten und kostet Vertrauen.'), ...speicherKnoepfe(datei), el('p', 'klein-text abstand', 'Etwas ändern? Schließ diese Seite und ändere es im Gespräch mit dem Bot.'));
  inhalt.replaceChildren(karte);
}
// Teilen und Speichern, im Browser und in der Android-App
function speicherKnoepfe(datei) {
  const status = el('p', 'hinweis'), speichern = el('a', 'gross zweit', 'Auf dem Handy speichern'), kannTeilen = inApp || (() => { try { return !!navigator.canShare?.({ files: [datei] }); } catch { return false; } })(); speichern.href = url; speichern.download = datei.name;
  if (inApp) speichern.addEventListener('click', async ev => { ev.preventDefault(); status.textContent = 'Wird gespeichert …'; try { await inGalerie(datei); status.textContent = 'Gespeichert ✓ Du findest es in der Galerie im Ordner „Werbevideo“.'; } catch (e) { status.textContent = e.message; } });
  const teilen = knopf('gross', 'Teilen (TikTok wählen)', async () => { try { if (inApp) await teile(datei); else await navigator.share({ files: [datei] }); } catch (e) { if (e.name !== 'AbortError') status.textContent = 'Teilen ging nicht. Speichere das Video und lade es in TikTok hoch.'; } });
  return [...(kannTeilen ? [teilen] : []), speichern, status];
}

// ---------- Virale Musik
const link = (cls, text, ziel) => { const a = el('a', cls, text); a.href = ziel; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
const tiktokSuche = name => `https://www.tiktok.com/search?q=${encodeURIComponent(name)}`;
function musikKarte(entwurf) {
  const { skript, musik } = entwurf, karte = el('details', 'karte'), status = el('p', 'hinweis'), alle = el('input'), la = el('label', 'check'), feld = musikFeld(wunschVon(skript), () => { status.textContent = ''; });
  alle.type = 'checkbox'; la.append(alle, ' Auch für alle neuen Videos');
  const los = knopf('gross', 'Video mit dieser Musik bauen', async () => {
    los.disabled = true; let wert; try { wert = await feld.sichere(); } catch (e) { status.textContent = e.message; los.disabled = false; return; }
    if (alle.checked) { S.speichereEinstellungen({ ...S.ladeEinstellungen(), musikWahl: wert }); document.dispatchEvent(new Event('wva-musik')); }
    skript.musikWunsch = wert; if (wert === 'auto' || wert.startsWith('art:')) delete skript.musik; S.speichereEntwurf(entwurf); box.scrollTop = 0; baue(entwurf);
  });
  const jetzt = musik?.id ? `${musik.name}, ${skript.musik?.grund || 'vom Bot gewählt'}` : musik ? `dein Song „${musik.name}“` : 'keine';
  karte.append(el('summary', null, 'Musik ändern'), el('p', 'klein-text abstand', `Jetzt: ${jetzt}. Nimmst du noch einmal „Der Bot wählt“, sucht er ein anderes Stück aus.`), feld.feld, la, los, status); return karte;
}
// Im Modus „Nur den Takt" läuft der Song in der Vorschau nebenher, damit man hört, wie es in TikTok wirkt.
async function songDazu(video, id) {
  const datei = await songDatei(id); if (!datei) return; const ton = new Audio(URL.createObjectURL(datei)); ton.volume = 0.35;
  const gleich = () => { if (video.currentTime < (ton.duration || Infinity)) ton.currentTime = video.currentTime; };
  video.addEventListener('play', () => { gleich(); ton.play().catch(() => {}); }); video.addEventListener('pause', () => ton.pause()); video.addEventListener('seeked', gleich);
}

// Daumen hoch oder runter. Daraus lernt der Bot für die nächsten Texte, siehe geschmack.js.
function urteilKarte(skript) {
  const karte = el('div', 'karte'), knoepfe = el('div', 'urteil'), chips = el('div', 'urteil'), info = el('p', 'klein-text abstand');
  const chip = (text, tun) => { const b = knopf('neu', text, tun); b.setAttribute('aria-pressed', 'false'); return b; };
  let gewaehlt = urteilZu(skript);
  const male = () => {
    gut.setAttribute('aria-pressed', String(gewaehlt?.gut === true)); schlecht.setAttribute('aria-pressed', String(gewaehlt?.gut === false)); chips.hidden = gewaehlt?.gut !== false;
    for (const b of chips.children) b.setAttribute('aria-pressed', String(!!gewaehlt?.gruende.includes(b.dataset.grund)));
    info.textContent = !gewaehlt ? 'Der Bot merkt sich dein Urteil und schreibt die nächsten Videos danach.' : gewaehlt.gut ? 'Gemerkt. Dieser Text ist ab jetzt ein Vorbild für den Bot.' : gewaehlt.gruende.length ? 'Gemerkt. Beim nächsten Video achtet der Bot darauf.' : 'Was hat gestört? Tippe es an, sonst kann der Bot nichts daraus lernen.';
  };
  const setze = neu => { if (merkeUrteil(skript, neu.gut, neu.gruende)) { gewaehlt = neu; male(); } else info.textContent = 'Der Speicher ist voll, das Urteil wurde nicht gemerkt.'; };
  const gut = chip('👍 Gut', () => setze({ gut: true, gruende: [] })), schlecht = chip('👎 Nicht gut', () => setze({ gut: false, gruende: gewaehlt?.gruende || [] }));
  for (const [id, [text]] of Object.entries(GRUENDE)) { const b = chip(text, () => setze({ gut: false, gruende: gewaehlt.gruende.includes(id) ? gewaehlt.gruende.filter(x => x !== id) : [...gewaehlt.gruende, id] })); b.dataset.grund = id; chips.append(b); }
  knoepfe.append(gut, schlecht); karte.append(el('h2', null, 'Wie ist der Text?'), knoepfe, chips, info); male(); return karte;
}

// ---------- Fertiges Video
function zeigeFertig(entwurf, blob) {
  const { skript } = entwurf, datei = new File([blob], dateiname(skript.thema), { type: 'video/mp4' });
  if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
  const video = el('video'); video.src = `${url}#t=0.6`; video.controls = true; video.playsInline = true; video.preload = 'metadata';
  const status = el('p', 'hinweis'), speichern = el('a', 'gross zweit', 'Auf dem Handy speichern'); speichern.href = url; speichern.download = datei.name;
  if (inApp) speichern.addEventListener('click', async ev => { ev.preventDefault(); status.textContent = 'Wird gespeichert …'; try { await inGalerie(datei); status.textContent = 'Gespeichert ✓ Du findest es in der Galerie im Ordner „Werbevideo“.'; } catch (e) { status.textContent = e.message; } });
  const karte = el('div', 'karte'); karte.append(video); const nurTakt = entwurf.musik && !entwurf.musik.einbauen; if (nurTakt) songDazu(video, entwurf.musik.songId);
  if (nurTakt) karte.append(el('p', 'achtung', `Im gespeicherten Video ist keine Musik. Füge „${entwurf.musik.name}“ beim Posten in TikTok hinzu: oben auf „Sound hinzufügen“ tippen, den Namen suchen, von Anfang an laufen lassen. Stell bei „Lautstärke“ den Originalton auf 100 und den Song auf etwa 40, dann hört man die Geräusche noch.`), kopierKnopf('Songnamen kopieren', () => entwurf.musik.suche), link('gross zweit', 'Song in TikTok ansehen', tiktokSuche(entwurf.musik.suche)));

  const wer = entwurf.stimme === 'google' ? 'Google' : DIENSTE[entwurf.stimme] && [entwurf.stimmName, DIENSTE[entwurf.stimme].name].filter(Boolean).join(', ');
  if (wer) karte.append(el('p', 'klein-text abstand', `${entwurf.hinweis ? `${entwurf.hinweis} ` : ''}Gesprochen von ${wer}.`));
  else if (entwurf.stimme === 'datei') karte.append(el('p', 'klein-text abstand', 'Gesprochen mit deiner Tondatei.'));
  else if (entwurf.hinweis) karte.append(el('p', 'achtung', `${entwurf.hinweis} Darum spricht die eingebaute Stimme. Mit „Neu bauen“ versucht die App es noch einmal.`));
  if (entwurf.stimme === 'aus') karte.append(el('p', 'klein-text abstand', entwurf.musik?.einbauen ? `Musik: ${entwurf.musik.name}, ${entwurf.musik.id ? skript.musik?.grund || 'vom Bot gewählt' : 'dein Song'}. Die Stimme ist gerade ausgeschaltet.` : `Du hörst die Geräusche zu den Bildern. Die Stimme ist gerade ausgeschaltet${entwurf.musik ? '' : ', Musik ist keine dabei'}.`));
  if (entwurf.geraeuscheFehlen) karte.append(el('p', 'achtung', `${entwurf.geraeuscheFehlen} Geräusche konnten nicht geladen werden. Prüfe dein Internet und tippe auf „Neu bauen“.`));
  if (entwurf.videofehler?.length) karte.append(el('p', 'achtung', `Der Bot hat im Video einen Fehler gefunden: ${entwurf.videofehler.join('. ')}. Tippe unten auf „Neu bauen“ oder nimm einen anderen Stil.`));
  const offen = skript.szenen.flatMap(s => s.warnung || []);
  if (skript.vonClaude) karte.append(el('p', skript.quellen.length ? 'klein-text abstand' : 'achtung', skript.quellen.length ? `Der Text ist von Claude. Der Bot hat ihn nicht selbst geprüft, öffne vor dem Posten mindestens eine Quelle unten.${skript.zahlen.length ? ` Achte auf diese Zahlen: ${skript.zahlen.join(', ')}.` : ''}` : 'Claude hat keine Quelle genannt. Prüfe den Text, bevor du ihn postest.'));
  if (skript.erfunden) karte.append(el('p', 'klein-text abstand', 'Diese Geschichte ist erfunden. Das steht auch im Text für den Beitrag, lass es dort stehen.'));
  if (!skript.geprueft) karte.append(el('p', 'achtung', 'Die zweite KI konnte die Fakten nicht prüfen. Hör dir das Video vor dem Posten genau an.'));
  if (skript.ohneGrund) karte.append(el('p', 'achtung', 'In den Quellen steht kein sicherer Grund. Das Video sagt das ehrlich, aber ein anderes Thema wäre stärker.'));
  if (offen.length) karte.append(el('p', 'achtung', `Diese Zahlen stehen in keiner Quelle: ${[...new Set(offen)].join(', ')}. Prüfe sie oder ändere den Text unten.`));

  const kannTeilen = inApp || (() => { try { return !!navigator.canShare?.({ files: [datei] }); } catch { return false; } })();
  if (kannTeilen) karte.append(knopf('gross', 'Teilen (TikTok wählen)', async () => {
    try { if (inApp) await teile(datei); else await navigator.share({ files: [datei] }); } catch (e) { if (e.name !== 'AbortError') status.textContent = 'Teilen ging nicht. Speichere das Video und lade es in TikTok hoch.'; }
  }));
  karte.append(speichern, status);

  const text = el('textarea'); text.rows = 4; text.value = [skript.beschreibung, skript.hashtags.join(' '), entwurf.musik?.nennung].filter(Boolean).join('\n\n');
  const beschriftung = el('label', null, 'Text für TikTok'); beschriftung.append(text);
  const kopieren = knopf('neu', 'Text kopieren', async () => {
    try { await navigator.clipboard.writeText(text.value); } catch { text.select(); document.execCommand('copy'); }
    kopieren.textContent = 'Kopiert ✓'; setTimeout(() => { kopieren.textContent = 'Text kopieren'; }, 2000);
  });
  const post = el('div', 'karte'); post.append(beschriftung, kopieren, el('p', 'klein-text abstand', 'Schalte beim Posten „KI-generierter Inhalt“ ein, denn ' + (entwurf.stimme === 'aus' ? 'der Text kommt von einer KI. Die Geräusche sind frei nutzbar.' : 'Stimme und Text kommen von einer KI.') + (entwurf.musik?.nennung ? ' Lass die Zeile mit „Music:“ stehen: Der Name des Musikers ist die einzige Bedingung dafür, dass die Musik kostenlos ist.' : '')));

  const aendern = el('details', 'karte'); aendern.append(el('summary', null, 'Texte ändern und neu bauen'));
  const power = imTakt(skript.stil), felder = skript.szenen.map((s, i) => {
    const l = el('label', null, `Szene ${i + 1}`), titel = el('input'), t = el('textarea'); titel.type = 'text'; titel.value = s.titel || ''; titel.maxLength = 42; titel.setAttribute('aria-label', `Titel im Bild, Szene ${i + 1}`);
    t.rows = 3; t.value = s.text; t.maxLength = power ? 170 : 260; if (power) t.rows = 2; t.setAttribute('aria-label', `Gesprochener Text, Szene ${i + 1}`); l.append(...(power ? [t] : [titel, t])); aendern.append(l); return { titel, t };
  });
  const uebernimm = (variante, stil = skript.stil) => {
    const szenen = skript.szenen.map((s, i) => {
      const text = felder[i].t.value.trim(), titel = felder[i].titel.value.trim();
      return { ...s, titel, text, ...(text !== s.text ? { warnung: [] } : {}) }; // selbst geänderter Text gilt als geprüft
    }).filter(s => s.text);
    if (!szenen.length) return;
    merkeAenderungen(skript.szenen.map((s, i) => [s.text, felder[i].t.value]), skript.sprache);
    if (szenen.some((s, i) => s.text !== skript.szenen[i]?.text)) delete entwurf.pilot; // die Note galt dem alten Text
    entwurf.skript = { ...skript, szenen, variante, ...(stil ? { stil } : {}) }; S.speichereEntwurf(entwurf); box.scrollTop = 0;
    if (TON.stimme && entwurf.tonText && entwurf.tonText !== sprechtext(entwurf.skript)) frageNachTon(entwurf); else baue(entwurf); // neuer Text braucht eine neue Aufnahme
  };
  aendern.append(el('p', 'klein-text abstand', power ? 'Wörter zwischen Sternchen, zum Beispiel *stark*, werden betont und groß gezeigt. Leere Texte lassen die Szene weg.' : 'Oben steht der Titel im Bild, darunter der gesprochene Text. Leere Texte lassen die Szene weg.'),
    knopf('gross', 'Neu bauen', () => uebernimm(skript.variante || 0)), knopf('gross zweit', TON.musik ? 'Andere Farben und Musik' : 'Andere Farben', () => uebernimm((skript.variante || 0) + 1)));

  const stimme = el('details', 'karte'); stimme.append(el('summary', null, 'Andere Stimme nehmen (z. B. LuvVoice)'), ...tonFelder(entwurf));
  if (TON.stimme && !entwurf.tonText && reihenfolge(skript.sprache).filter(v => !v.reserve).length > 1) aendern.append(knopf('gross zweit', 'Nächste Hauptstimme nehmen', () => { delete entwurf.hauptstimme; uebernimm(skript.variante || 0); }));
  const quellen = el('details', 'karte'), ul = el('ul', 'liste'); quellen.append(el('summary', null, `Quellen (${skript.quellen.length})`), ul);
  for (const q of skript.quellen) { const li = el('li'), a = el('a', null, q.titel || q.url); if (/^https:\/\//.test(q.url)) { a.href = q.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; } li.append(a); ul.append(li); }
  if (power) { // gleicher Text, anderer Unterstil
    const wahl = el('select'), l = el('label', null, `Dieser Stil: ${STIL_NAMEN[entwurf.stil || skript.stil] || 'ein früherer'}. Anderen Stil wählen:`); for (const id of passendeStile(skript)) if (id !== (entwurf.stil || skript.stil)) wahl.append(new Option(STIL_NAMEN[id], id)); l.append(wahl);
    karte.append(l, knopf('gross zweit', 'Dasselbe Video in diesem Stil bauen', () => uebernimm(skript.variante || 0, wahl.value)));
  }
  inhalt.replaceChildren(karte, ...(entwurf.pilot ? [pilotKarte(entwurf.pilot, entwurf.videofehler)] : []), ...(power ? [urteilKarte(skript)] : []), post, ...(power && TON.musik ? [musikKarte(entwurf)] : []), aendern, ...(TON.stimme ? [stimme] : []), quellen);
}

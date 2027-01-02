// Der Reiter „Bot“: mit dem Bot reden, sein Gedächtnis ansehen und die lokale KI laden.
import * as G from './gedaechtnis.js';
import * as S from './speicher.js';
import { antworte } from './kopf.js';
import { auftragKarte } from './auftragkarte.js';
import { logofilmForm } from './logofilmform.js';
import { songFeld } from './musikauswahl.js';
import { findeSong, songZu, vollerName } from './musik.js';
import { STIL_NAMEN } from './stilwahl.js';
import { alle as alleVideos } from './sehen/archiv.js';
import { oeffneFrueheres, videoRein, wunschDazu, holeFrueheres, letztesWeiter, videoOffen, schliesseVideo } from './sehen/karte.js';
import { istWerbewunsch as werbungGemeint } from './studio/werbung.js';
import { vorlagen, szenenZahl } from './studio/ablauf.js';
import { studioWunsch, mitSchlag, SCHLAGVORLAGE, werbungOhneVideo, oeffneVorlage, letzteKarte, weiterMitKarte, studioOffen, schliesseStudio } from './studio/karte.js';
import { istBild, schirmRein, schirmFrage, schirmOffen, schliesseSchirm } from './sehen/schirm/karte.js';
import { kannSehen } from './sehen/denken.js';
import { verbindeOpenRouter } from './einrichtung.js';
import { wolkeDarf, erlaubeWolke, vorwaermen, amAntworten, haltAn, beiAntwort } from './sehen/klug.js';
import { zeigeVideogedaechtnis } from './sehen/uebersicht.js';
import { karte as auftragAus } from './auftrag.js';
import { MODELL, lokal, lokalDa, lokalNeuer, lokalSieht, lokalHindernis, lokalStarten, lokalLoeschen } from './lokal.js';

const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const knopf = (cls, text, tun) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', tun); return b; };
const NUR = 'wva.nurLokal', nurLokal = () => localStorage.getItem(NUR) === '1' && lokalDa();
const VON = { cloud: 'Cloud-KI', lokal: 'Lokale KI, auf deinem Gerät' }, faktText = f => (f.art.startsWith('stil') ? (STIL_NAMEN[f.text] || f.text).replace(/ \(.*/, '') : f.text);
let laeuft = null, aktionen = {}, redet = false, wartet = 0; // redet: ein Gespräch ohne Bild läuft, das lässt sich anhalten
// Der Knopf unten: „Stopp“, solange eine Antwort entsteht. Wer schon weiterschreibt, sieht „Senden“ und unterbricht damit.
function zeigeLos() { const l = $('#gLos'), an = redet || amAntworten(), text = $('#gText').value.trim(); l.textContent = an && !text ? 'Stopp' : 'Senden'; l.disabled = !!laeuft && !an && !text; if (laeuft || an || wartet) l.dataset.laeuft = 1; else delete l.dataset.laeuft; }
const setzeLauf = x => { laeuft = x; zeigeLos(); }, halte = () => { haltAn(); if (redet) laeuft?.abort(); };
// Kommt etwas Neues, während noch eine Antwort entsteht, hört sie auf und das Neue ist dran. Liest der Bot gerade ein Bild oder Video ein, wartet das Neue, bis er fertig ist.
let schlange = Promise.resolve();
function danach(tun) {
  const feld = $('#gText'), alt = 'platz' in feld.dataset ? feld.dataset.platz : feld.dataset.platz = feld.placeholder; halte(); if (laeuft && !redet && !amAntworten()) feld.placeholder = 'Kommt dran, sobald ich fertig bin …'; wartet++; zeigeLos();
  return schlange = schlange.then(async () => { while (laeuft || amAntworten()) { if (amAntworten()) haltAn(); await new Promise(r => setTimeout(r, 80)); } feld.placeholder = alt; await tun(); }).catch(e => console.warn('Warteschlange', e)).then(() => { wartet--; zeigeLos(); });
}

function blase(wer, text) { const b = el('div', `blase ${wer}`), t = el('p', null, text); b.append(t); $('#gVerlauf').append(b); b.scrollIntoView({ block: 'end' }); return { b, t }; }
const STARTER = ['Video ändern', 'Screenshot erklären', 'Werbung aus Vorlage', 'Gib mir Ideen', 'Was weißt du über mich?', 'Was kannst du?'];
function zeigeVorlagen() { // eingebaute Vorlage und alles, was der Bot aus deinen Videos gelernt hat
  if (videoOffen()) schliesseVideo(); const alle = vorlagen(), eine = v => oeffneVorlage(v, umfeld); 
  const { b } = blase('bot', `Welche Vorlage soll ich nehmen?${alle.length ? ' „Studio“ und „Schlag“ sind eingebaut, die anderen habe ich aus deinen Videos gelernt.' : ' Leg ein eigenes Video hinein, dann lerne ich auch dessen Machart.'}`), box = el('div', 'liste'); b.append(box);
  box.append(knopf('neu', 'Studio (ruhig, große Schrift, 22 Sekunden)', () => eine(null)), knopf('neu', 'Schlag (riesige Wörter, schnelle Schnitte)', () => eine(SCHLAGVORLAGE)), ...alle.map(v => knopf('neu', `${v.name} (${szenenZahl(v.ablauf)})`, () => eine(v)))); b.scrollIntoView({ block: 'end' });
}
function zeigeStarter() {
  const l = STARTER.map(s => knopf('neu', s, () => (s === 'Video ändern' || s === 'Screenshot erklären' ? waehleDatei(s === 'Video ändern' ? 'video/*' : 'image/*') : s === 'Werbung aus Vorlage' ? zeigeVorlagen() : sende(s)))); const alt = letzteKarte(); if (alt && !studioOffen()) l.splice(1, 0, knopf('neu', `Weiter mit Werbung „${alt.name || '…'}“`, () => { weiterMitKarte(alt, umfeld); zeigeStarter(); })); $('#gStarter').replaceChildren(...l); if (videoOffen()) return;
  alleVideos().then(([e]) => { if (e && !videoOffen() && Date.now() - e.zeit < 3 * 864e5 && $('#gStarter').firstChild === l[0]) l[0].after(knopf('neu', `Weiter mit „${e.name.replace(/\.[^.]+$/, '').slice(0, 22)}“`, () => { oeffneFrueheres(e, umfeld).then(() => zeigeStarter()); })); });
}

function zeigeAlles() {
  const l = G.ladeGedaechtnis().gespraech; $('#gVerlauf').replaceChildren();
  if (!l.length) blase('bot', `Hallo${G.seinName() ? ` ${G.seinName()}` : ''}! Ich bin dein Video-Bot. Sag mir, welches Video ich machen soll, frag mich etwas, oder erzähl mir, was du magst. Ich merke es mir.`);
  for (const x of l) blase(x.wer, x.text);
}
export function zeigeGedaechtnis() {
  const l = G.ladeGedaechtnis().fakten, ul = $('#gFakten'); ul.replaceChildren();
  if (!l.length) ul.append(el('li', null, 'Noch leer. Schreib zum Beispiel: „Merk dir: am Ende immer eine Frage“.'));
  for (const f of l) { const li = el('li'); li.append(el('b', null, `${G.ARTEN_GEDAECHTNIS[f.art]}: `), faktText(f), ' ', knopf('klein', 'Vergessen', () => { G.vergissFakt(f.id); zeigeGedaechtnis(); })); ul.append(li); }
  $('#gAllesWeg').classList.toggle('versteckt', !l.length && !G.ladeGedaechtnis().gespraech.length); zeigeVideogedaechtnis($('#gVideos'), umfeld, zeigeGedaechtnis);
}

function tuKnopf(tun, box) {
  if (!tun || tun.sofort) return; if (tun.tun === 'logofilm') { logofilmForm(tun.spez, box, spez => aktionen.logofilm?.(spez)); return; }
  const NAME = { video: 'Video machen', themen: 'Themen suchen', allein: 'Bot allein machen lassen', vergessen: 'Ja, alles vergessen' };
  const b = knopf('gross', NAME[tun.tun], () => { b.disabled = true;
    if (tun.tun === 'vergessen') { G.vergissAlles(); zeigeAlles(); zeigeGedaechtnis(); return; }
    aktionen[tun.tun]?.(tun); setTimeout(() => { b.disabled = false; }, 1500); });
  box.append(b);
}
// Einen neuen Song sucht der Bot gleich hier im Gespräch. Für ein einzelnes Video ändert er die Einstellung nicht.
function songKarte(name, box, tun) {
  const f = songFeld('', name, !tun.ohneDatei), status = el('p', 'hinweis'), los = knopf('gross', tun.tun === 'video' ? 'Diesen Song für das Video nehmen' : tun.ohneDatei ? 'Datei speichern' : 'Ab jetzt diesen Song nehmen', async () => {
    los.disabled = true; status.textContent = 'Einen Moment …'; let wahl; try { wahl = await f.sichere(); } catch (e) { status.textContent = e.message; los.disabled = false; if (e.seite) { const a = el('a', null, ' Seite des Songs öffnen'); a.href = e.seite; a.target = '_blank'; a.rel = 'noopener noreferrer'; status.append(a); } return; }
    const s = songZu(wahl); if (tun.tun === 'video') tun.wunschMusik = wahl; else aktionen.musik?.({ wahl });
    f.feld.remove(); los.remove(); status.textContent = `Gemerkt: „${vollerName(s)}“. ${s.einbauen ? 'Ich baue ihn fest ein.' : 'Du fügst ihn beim Posten in TikTok hinzu.'}${tun.tun === 'video' ? ' Tippe jetzt auf „Video machen“.' : ''}`;
  });
  box.append(f.feld, los, status);
}
// Ein Knopf, der das Modell zum Sehen und Hören holt und danach gleich weitermacht
function sehenLaden(danach) {
  const box = el('div', 'sehenladen'), s = el('p', 'klein-text', ''), b = knopf('neu', `Sehen und Hören laden (einmalig ${(MODELL.mb / 1000).toFixed(1).replace('.', ',')} GB, am besten im WLAN)`, async () => {
    const grund = await lokalHindernis(); if (grund) { s.textContent = grund; return; } if (laden) { if (b.dataset.meins) laden.abort(); else s.textContent = 'Wird gerade schon geladen.'; return; } const alt = b.textContent; b.dataset.meins = '1'; b.textContent = 'Laden abbrechen'; const zeige = setInterval(() => { s.textContent = $('#lStatus').textContent; }, 300); await ladeLokal(); clearInterval(zeige); delete b.dataset.meins; s.textContent = $('#lStatus').textContent; if (!lokalSieht()) { b.textContent = alt; return; } b.remove(); s.textContent = 'Fertig geladen. Ab jetzt sehe und höre ich ohne Internet.'; await danach?.(); });
  // Wer keinen Schlüssel hat, kommt mit einem Tipp an ein großes Modell. Das ist schneller und genauer als jedes Modell auf dem Gerät.
  if (!kannSehen()) box.append(knopf('neu', 'Schneller und ohne Laden: kostenlose KI verbinden', () => verbindeOpenRouter().catch(() => { s.textContent = 'Das geht in diesem Browser nicht. Trag den Schlüssel in den Einstellungen selbst ein.'; })), el('p', 'klein-text', 'Dafür meldest du dich einmal bei OpenRouter an, das kostet nichts. Danach gehen deine Bilder für die Antwort ins Internet, und es gibt eine Grenze pro Tag. Leg das Bild nach dem Anmelden noch einmal hinein.'));
  box.append(b, s); return box;
}
// ---------- Ein eigenes Video hineinlegen und ändern
const umfeld = { sehenLaden, studio: spez => aktionen.studio?.(spez), gelernt: () => zeigeGedaechtnis(), lies: datei => nimmVideo(datei, true), blase, merkeRede: G.merkeRede, nachbauen: async (spec, e) => {
  schliesseVideo(); G.merkeAuftrag(spec); const k = await auftragAus(spec), text = `Ich baue den Ablauf von „${e.name}“ mit eigenen Bildern nach: ${spec.zeilen.length} Bilder, etwa ${Math.round(k.v.laenge.dauer)} Sekunden. Schau, ob alles stimmt, und ändere, was du willst. Die Bilder werden meine eigenen, keine Kopie.`, { b } = blase('bot', text); G.merkeRede('bot', text); auftragKarte(k, b, tun => aktionen.video?.(tun)); b.scrollIntoView({ block: 'end' }); } };
const waehleDatei = art => { const i = $('#gVideo'); i.accept = art; vorwaermen(); i.click(); i.accept = 'video/*,image/*'; };
// Ein Bild hineingelegt: erklären und danach Fragen dazu beantworten
const bildumfeld = { sehenLaden, blase, merkeRede: G.merkeRede, frage: t => sende(t), video: thema => aktionen.video?.({ tun: 'video', thema, art: 'erklaerung' }), insights: () => aktionen.insights?.() };
async function nimmBild(datei) { schliesseStudio(); schliesseVideo(); const text = $('#gText').value.trim(); $('#gText').value = ''; setzeLauf(new AbortController()); try { await schirmRein(datei, text, bildumfeld); } catch (e) { blase('bot', `Da ist etwas schiefgegangen: ${e.message}`); } finally { setzeLauf(null); } }
async function nimmVideo(datei, genau = false) { if (!datei) return; if (laeuft || amAntworten()) return danach(() => nimmVideo(datei, genau)); if (istBild(datei)) return nimmBild(datei); schliesseSchirm(); schliesseStudio(); const text = $('#gText').value.trim(); $('#gText').value = ''; setzeLauf(new AbortController()); try { await videoRein(datei, text, umfeld, genau); zeigeGedaechtnis(); zeigeStarter(); } catch (e) { blase('bot', `Da ist etwas schiefgegangen: ${e.message}`); } finally { setzeLauf(null); } }

async function sende(text) {
  const roh = text.trim(); text = text.replace(/\s+/g, ' ').trim(); if (!text) return; if (laeuft || amAntworten()) { $('#gText').value = ''; return danach(() => sende(roh)); }
  if (!studioOffen() && !videoOffen()) { // Fragen zum offenen Bild, „mach daraus ein Video“, „der letzte Screenshot“
    setzeLauf(new AbortController()); const { b } = blase('ich', roh), warte = []; let da = false; $('#gText').value = ''; try { da = await schirmFrage(text, { ...bildumfeld, merkeRede: (w, t) => warte.push([w, t]) }); } catch (e) { da = true; blase('bot', `Da ist etwas schiefgegangen: ${e.message}`); } setzeLauf(null); if (da) { G.merkeRede('ich', roh); for (const x of warte) G.merkeRede(...x); return; } b.remove(); }
  if (studioOffen() || !videoOffen() && (werbungGemeint(text) || mitSchlag(text))) { // Studio-Werbung: offene Karte ändern oder ohne Video mit einer Vorlage anfangen
    setzeLauf(new AbortController()); $('#gText').value = ''; const { b } = blase('ich', roh), warte = [], u = { ...umfeld, merkeRede: (w, t) => warte.push([w, t]) }; let da = false; try { da = await studioWunsch(roh, u) || !videoOffen() && await werbungOhneVideo(roh, u); } catch (e) { da = true; blase('bot', `Da ist etwas schiefgegangen: ${e.message}`); } setzeLauf(null); if (da) { G.merkeRede('ich', roh); for (const x of warte) G.merkeRede(...x); return; } b.remove(); }
  if (videoOffen() || /\b(?:videos?|clips?)\b/i.test(text) || text.length < 90 && /\b(?:doch|lieber|noch|zurück|wieder|rückgängig|bau|weiter|mehr|weniger|größer|kleiner|heller|dunkler|schneller|langsamer|statt|geändert|fassung(?:en)?|version(?:en)?|schrift|untertitel)\b/i.test(text)) { setzeLauf(new AbortController()); $('#gText').value = ''; const { b } = blase('ich', roh); let da = false, warte = []; const u = { ...umfeld, merkeRede: (w, t) => (warte ? warte.push([w, t]) : G.merkeRede(w, t)) }, leere = () => { G.merkeRede('ich', roh); const l = warte; warte = null; for (const x of l) G.merkeRede(...x); }; try { da = await holeFrueheres(roh, u) || await letztesWeiter(roh, u) || videoOffen() && !/^(?:mach|erstell|bau|schreib|dreh)\w*\s+(?:mir\s+)?(?:bitte\s+)?(?:ein|eine|einen)\s+(?:neue\w*\s+|andere\w*\s+)?(?:\p{L}+\s+){0,3}(?:video|film|clip|geschichte)/iu.test(text) && await wunschDazu(roh, u); } catch (e) { da = true; blase('bot', `Da ist etwas schiefgegangen: ${e.message}`); } setzeLauf(null); if (da) { leere(); zeigeStarter(); return; } b.remove(); }
  $('#gText').value = ''; redet = true; setzeLauf(new AbortController()); blase('ich', text);
  const { b, t } = blase('bot', 'Ich denke nach …'); b.classList.add('denkt');
  try {
    const r = await antworte(text, { lokal, nurLokal: nurLokal(), signal: laeuft.signal, beiText: x => { b.classList.remove('denkt'); t.textContent = x; b.scrollIntoView({ block: 'end' }); } });
    b.classList.remove('denkt'); if (!r) { t.textContent = `${b.classList.contains('denkt') || t.textContent === 'Ich denke nach …' ? '' : `${t.textContent} `}(abgebrochen)`; return; }
    t.textContent = r.text;
    for (const i of r.ideen || []) b.append(knopf('neu idee', i.zahl || i.punkte ? `${i.thema} (${i.punkte} Punkte)` : i.thema, () => aktionen.video?.({ tun: 'video', thema: i.thema, art: 'erklaerung' })));
    if (r.tun?.sofort && r.tun.tun === 'stil') { aktionen.stil?.(r.tun.stil); }
    if (r.tun?.sofort && r.tun.tun === 'musik' && r.tun.wahl !== 'neu') { aktionen.musik?.(r.tun); }
    const neu = r.tun?.wahl === 'neu' ? r.tun.name : r.tun?.song && !findeSong(r.tun.song) ? r.tun.song : ''; if (neu) songKarte(neu, b, r.tun); else if (r.tun?.ohneDatei) songKarte(r.tun.ohneDatei, b, r.tun);
    tuKnopf(r.tun, b); if (r.auftrag) schliesseVideo(); if (r.auftrag) auftragKarte(r.auftrag, b, tun => aktionen.video?.(tun), r.los);
    if (r.gemerkt.length) b.append(el('p', 'gemerkt', `Gemerkt: ${r.gemerkt.map(f => `${G.ARTEN_GEDAECHTNIS[f.art]}: ${faktText(f)}`).join(' · ')}`));
    if (VON[r.von]) b.append(el('p', 'von', VON[r.von]));
    if (r.grund) { const d = el('details'); d.append(el('summary', null, 'Warum nicht die Cloud-KI?'), el('p', 'klein-text', r.grund)); b.append(d); }
    zeigeGedaechtnis(); b.scrollIntoView({ block: 'end' });
  } catch (e) { b.classList.remove('denkt'); t.textContent = `Da ist etwas schiefgegangen: ${e.message}`; }
  finally { redet = false; setzeLauf(null); }
}

// ---------- Lokale KI
let laden = null;
async function zeigeLokal() {
  const da = lokalDa(), sieht = lokalSieht(), neuer = lokalNeuer(), grund = await lokalHindernis(), e = S.ladeEinstellungen().schluessel, cloud = !!(e.groq || e.openrouter || e.mistral || S.googleZugang());
  $('#gStand').textContent = `${cloud ? 'Cloud-KI: an' : 'Cloud-KI: kein Schlüssel'} · Lokale KI: ${laden ? 'wird geladen' : sieht ? 'bereit, sieht Bilder' : da ? 'bereit, kann nur lesen' : 'nicht geladen'} · Gedächtnis: an`;
  $('#lLaden').classList.toggle('versteckt', sieht && !neuer); $('#lLaden').disabled = !!grund && !laden; $('#lLaden').textContent = laden ? 'Abbrechen'   : `${da ? 'Genaueres Modell laden' : 'Lokale KI laden'} (${(MODELL.mb / 1000).toFixed(1).replace('.', ',')} GB)`;
  $('#lWeg').classList.toggle('versteckt', !da); $('#lNurBox').classList.toggle('versteckt', !da); $('#lNur').checked = nurLokal();
  $('#wolkeBox').classList.toggle('versteckt', !kannSehen()); $('#wolkeJa').checked = wolkeDarf(); if (!laden) $('#lStatus').textContent = neuer || da && !sieht ? `Du hast noch die alte Fassung. Die neue erkennt Fotos viel genauer und ersetzt die alte.${grund ? ` ${grund}` : ''}` : da ? `Sie ist auf diesem Gerät gespeichert und geht auch ohne Internet.${globalThis.crossOriginIsolated ? '' : ' Lade die App einmal neu, dann antwortet sie schneller.'}` : grund;
}
async function ladeLokal() {
  if (laden) { laden.abort(); return; }
  laden = new AbortController(); zeigeLokal(); $('#lStatus').textContent = 'Lade … 0 %'; let zuletzt = -1;
  try { await lokalStarten(p => { const n = Math.floor(p * 100); if (n !== zuletzt) { zuletzt = n; $('#lStatus').textContent = n < 100 ? `Lade … ${n} % (lass die App so lange offen)` : 'Wird gestartet …'; } }, laden.signal, true); laden = null; }
  catch (e) { laden = null; await zeigeLokal(); $('#lStatus').textContent = e.message === 'Abgebrochen.' ? 'Abgebrochen. Beim nächsten Mal geht es dort weiter, wo du aufgehört hast.' : `Das hat nicht geklappt: ${/quota|space/i.test(e.message) ? 'Der Speicher ist voll.' : /fetch|network/i.test(e.message) ? 'Die Verbindung ist abgebrochen. Tippe noch einmal, dann geht es weiter.' : e.message}`; return; }
  zeigeLokal();
}

// aktionen: { video(tun), logofilm(spez), studio(spez), themen(), allein(), stil(name), musik({ wahl, name }) } aus app.js
export function starteGespraech(a) {
  aktionen = a; zeigeStarter(); zeigeAlles(); zeigeGedaechtnis(); zeigeLokal();
  $('#gForm').addEventListener('submit', e => { e.preventDefault(); const t = $('#gText').value; if (t.trim()) sende(t); else halte(); }); $('#gText').addEventListener('input', zeigeLos); beiAntwort(zeigeLos);
  $('#gText').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sende($('#gText').value); } });
  $('#gVideo').addEventListener('change', e => { const d = e.target.files[0]; e.target.value = ''; nimmVideo(d); }); $('#gVideoAuf').addEventListener('click', () => $('#gVideo').click());
  // Der Verlauf läuft mit, wenn eine Antwort wächst oder Knöpfe dazukommen. Wer hochgescrollt hat, bleibt, wo er ist.
  const v = $('#gVerlauf'); let unten = true; v.addEventListener('scroll', () => { unten = v.scrollHeight - v.scrollTop - v.clientHeight < 90; }, { passive: true }); new MutationObserver(() => { if (unten) v.scrollTop = v.scrollHeight; }).observe(v, { childList: true, subtree: true, characterData: true });
  $('#gFoto').addEventListener('change', e => { const d = e.target.files[0]; e.target.value = ''; nimmVideo(d); }); $('#gFotoAuf').addEventListener('click', () => { vorwaermen(); $('#gFoto').click(); }); // am Handy: gleich die Kamera
  $('#gText').addEventListener('paste', e => { const d = [...(e.clipboardData?.files || [])].find(istBild); if (d) { e.preventDefault(); nimmVideo(d); } }); // am PC: Screenshot mit Strg+V einfügen
  const karte = document.querySelector('.gespraech'); for (const n of ['dragenter', 'dragover']) karte.addEventListener(n, e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); karte.classList.add('ziel'); } }); for (const n of ['dragleave', 'drop']) karte.addEventListener(n, e => { if (n === 'dragleave' && karte.contains(e.relatedTarget)) return; karte.classList.remove('ziel'); }); karte.addEventListener('drop', e => { const d = e.dataTransfer?.files?.[0]; if (d) { e.preventDefault(); nimmVideo(d); } });
  $('#lLaden').addEventListener('click', ladeLokal);
  $('#lWeg').addEventListener('click', async () => { $('#lStatus').textContent = 'Wird gelöscht …'; await lokalLoeschen(); zeigeLokal(); });
  $('#wolkeJa').addEventListener('change', e => erlaubeWolke(e.target.checked));
  $('#lNur').addEventListener('change', e => localStorage.setItem(NUR, e.target.checked ? '1' : '0'));
  $('#gAllesWeg').addEventListener('click', () => { const b = $('#gAllesWeg'); if (b.dataset.sicher) { G.vergissAlles(); delete b.dataset.sicher; b.textContent = 'Alles vergessen'; zeigeAlles(); zeigeGedaechtnis(); } else { b.dataset.sicher = '1'; b.textContent = 'Wirklich alles? Noch einmal tippen'; setTimeout(() => { delete b.dataset.sicher; b.textContent = 'Alles vergessen'; }, 4000); } });
  document.querySelector('nav button[data-tab="bot"]').addEventListener('click', () => { zeigeLokal(); zeigeGedaechtnis(); $('#gVerlauf').lastElementChild?.scrollIntoView({ block: 'end' }); });
}

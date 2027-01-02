// Der Reiter „Bot“: mit dem Bot reden, sein Gedächtnis ansehen und die lokale KI laden.
import * as G from './gedaechtnis.js';
import * as S from './speicher.js';
import * as C from './chats.js';
import { hoerZu, liesVor, schweig, amVorlesen, kannHoeren, kannVorlesen, browserHoert, nurHier, setzeNurHier } from './sprechen.js';
import { chromeStand, chromeBereit, pruefeChrome, ladeChrome } from './chromeki.js';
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
import { istBild, schirmRein, schirmWieder, schirmFrage, schirmOffen, schliesseSchirm } from './sehen/schirm/karte.js';
import { kannSehen } from './sehen/denken.js';
import { kannBrowser, erledige, gueltig } from './browser.js';
import { verbindeOpenRouter } from './einrichtung.js';
import { vonWem, wolkeDarf, wolkeOffen, erlaubeWolke, vorwaermen, amAntworten, haltAn, beiAntwort } from './sehen/klug.js';
import { zeigeVideogedaechtnis } from './sehen/uebersicht.js';
import { karte as auftragAus } from './auftrag.js';
import { MODELL, lokal, lokalDa, lokalNeuer, lokalSieht, lokalHindernis, lokalStarten, lokalLoeschen } from './lokal.js';

const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const knopf = (cls, text, tun) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', tun); return b; };
const NUR = 'wva.nurLokal', nurLokal = () => localStorage.getItem(NUR) === '1' && lokalDa();
const bild = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: 18, height: 18, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.append(p); return s; };
const zeichen = (name, d, tun) => { const b = knopf('cicon', '', tun); b.append(bild(d)); b.setAttribute('aria-label', name); b.title = name; return b; };
const VON = { lokal: 'KI auf deinem Gerät', browser: 'KI in deinem Browser, nichts ging ins Internet' }, faktText = f => (f.art.startsWith('stil') ? (STIL_NAMEN[f.text] || f.text).replace(/ \(.*/, '') : f.text);
let laeuft = null, aktionen = {}, redet = false, wartet = 0; // redet: ein Gespräch ohne Bild läuft, das lässt sich anhalten
// Der Knopf unten: „Stopp“, solange eine Antwort entsteht. Wer schon weiterschreibt, sieht „Senden“ und unterbricht damit.
function zeigeLos() { const l = $('#gLos'), an = redet || amAntworten(), text = $('#gText').value.trim() || anhang, stopp = an && !text; l.querySelector('span').textContent = stopp ? 'Stopp' : 'Senden'; l.setAttribute('aria-label', stopp ? 'Stopp' : 'Senden'); l.disabled = !!laeuft && !an && !text; $('#gForm').classList.toggle('stopp', stopp); $('#gForm').classList.toggle('bereit', !!text || !!laeuft || an || !!wartet); if (laeuft || an || wartet) l.dataset.laeuft = 1; else delete l.dataset.laeuft; passeHoehe(); }
function passeHoehe() { const t = $('#gText'); t.style.height = 'auto'; t.style.height = `${Math.min(t.scrollHeight, 220)}px`; }
const setzeLauf = x => { laeuft = x; zeigeLos(); }, halte = () => { haltAn(); if (redet) laeuft?.abort(); };
// Kommt etwas Neues, während noch eine Antwort entsteht, hört sie auf und das Neue ist dran. Liest der Bot gerade ein Bild oder Video ein, wartet das Neue, bis er fertig ist.
let schlange = Promise.resolve();
function danach(tun) {
  const feld = $('#gText'), alt = 'platz' in feld.dataset ? feld.dataset.platz : feld.dataset.platz = feld.placeholder; halte(); if (laeuft && !redet && !amAntworten()) feld.placeholder = 'Kommt dran, sobald ich fertig bin …'; wartet++; zeigeLos();
  return schlange = schlange.then(async () => { while (laeuft || amAntworten()) { if (amAntworten()) haltAn(); await new Promise(r => setTimeout(r, 80)); } feld.placeholder = alt; await tun(); }).catch(e => console.warn('Warteschlange', e)).then(() => { wartet--; zeigeLos(); });
}

function blase(wer, text) {
  const b = el('div', `blase ${wer}`), t = el('p', null, text); b.append(t); $('#cRaum').classList.remove('leer');
  if (wer === 'bot') { const k = zeichen('Kopieren', 'M9 9h10v11H9zM5 15V4h10', async () => { try { await navigator.clipboard.writeText(t.textContent); k.classList.add('ja'); setTimeout(() => k.classList.remove('ja'), 1200); } catch { /* ohne Erlaubnis */ } }), l = el('div', 'taten'); l.append(k); if (kannVorlesen()) { const v = zeichen('Vorlesen', 'M4 10v4h3l5 4V6L7 10zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11', async () => { if (v.classList.contains('ja')) return schweig(); v.classList.add('ja'); await liesVor(t.textContent); v.classList.remove('ja'); }); l.append(v); } b.append(l); }
  $('#gVerlauf').append(b); b.scrollIntoView({ block: 'end' }); return { b, t };
}
const quellenZeile = l => { const p = el('p', 'quellen'); for (const q of l) { try { const u = new URL(q.url); if (!/^https?:$/.test(u.protocol)) continue; const a = el('a', null, q.titel || u.hostname); a.href = u.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; p.append(a); } catch { /* kaputte Adresse */ } } return p; };
const STARTER = ['Bild erklären', 'Video ändern', 'Werbung aus Vorlage', 'Gib mir Ideen', 'Was kannst du?'];
function zeigeVorlagen() { // eingebaute Vorlage und alles, was der Bot aus deinen Videos gelernt hat
  if (videoOffen()) schliesseVideo(); const alle = vorlagen(), eine = v => oeffneVorlage(v, umfeld); 
  const { b } = blase('bot', `Welche Vorlage soll ich nehmen?${alle.length ? ' „Studio“ und „Schlag“ sind eingebaut, die anderen habe ich aus deinen Videos gelernt.' : ' Leg ein eigenes Video hinein, dann lerne ich auch dessen Machart.'}`), box = el('div', 'liste'); b.append(box);
  box.append(knopf('neu', 'Studio (ruhig, große Schrift, 22 Sekunden)', () => eine(null)), knopf('neu', 'Schlag (riesige Wörter, schnelle Schnitte)', () => eine(SCHLAGVORLAGE)), ...alle.map(v => knopf('neu', `${v.name} (${szenenZahl(v.ablauf)})`, () => eine(v)))); b.scrollIntoView({ block: 'end' });
}
function zeigeStarter() {
  const l = STARTER.map(s => knopf('neu', s, () => (s === 'Video ändern' || s === 'Bild erklären' ? waehleDatei(s === 'Video ändern' ? 'video/*' : 'image/*') : s === 'Werbung aus Vorlage' ? zeigeVorlagen() : sende(s)))); const alt = letzteKarte(); if (alt && !studioOffen()) l.splice(1, 0, knopf('neu', `Weiter mit Werbung „${alt.name || '…'}“`, () => { weiterMitKarte(alt, umfeld); zeigeStarter(); })); $('#gStarter').replaceChildren(...l); if (videoOffen()) return;
  alleVideos().then(([e]) => { if (e && !videoOffen() && Date.now() - e.zeit < 3 * 864e5 && $('#gStarter').firstChild === l[0]) l[0].after(knopf('neu', `Weiter mit „${e.name.replace(/\.[^.]+$/, '').slice(0, 22)}“`, () => { oeffneFrueheres(e, umfeld).then(() => zeigeStarter()); })); });
}

function zeigeAlles() {
  const l = C.reden(), n = G.seinName(), h = new Date().getHours(); $('#gVerlauf').replaceChildren(); $('#cRaum').classList.toggle('leer', !l.length);
  $('#cGruss').textContent = `${h < 5 || h > 21 ? 'Noch wach' : h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend'}${n ? `, ${n}` : ''}${h < 5 || h > 21 ? '?' : ''} Was machen wir?`.replace(/^(Guten Morgen|Hallo|Guten Abend)((?:, [^?]+?)?) Was/, '$1$2. Was');
  for (const x of l) { const { b } = blase(x.wer, x.text); if (x.quellen) b.append(quellenZeile(x.quellen)); if (x.bild) C.holeBild(x.bild).then(d => { if (!d) return; const im = el('img', 'schirmbild'); im.src = URL.createObjectURL(d.blob); im.alt = 'Dein Bild'; im.onload = () => { const v = $('#gVerlauf'); if (v.scrollHeight - v.scrollTop - v.clientHeight < 420) v.scrollTop = v.scrollHeight; }; b.append(im); }); }
  const v = $('#gVerlauf'); v.scrollTop = v.scrollHeight; zeigeStand();
}
// ---------- Die Liste der Chats
const GRUPPE = c => { if (c.fest) return 'Angeheftet'; const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(c.zeit).setHours(0, 0, 0, 0)) / 864e5); return d < 1 ? 'Heute' : d === 1 ? 'Gestern' : d < 8 ? 'Letzte 7 Tage' : d < 31 ? 'Letzte 30 Tage' : 'Älter'; };
function zeigeChats() {
  const wort = $('#cSuche').value, l = C.sucheChats(wort), box = $('#cChats'), jetzt = C.jetztId(); box.replaceChildren(); let g = '';
  if (!l.length) box.append(el('p', 'cleer', wort ? 'Nichts gefunden.' : 'Hier stehen bald deine Chats.'));
  for (const c of l) {
    if (GRUPPE(c) !== g) box.append(el('h3', null, g = GRUPPE(c))); const z = el('div', 'cchat'), b = knopf('ctitel', c.titel, () => wechsle(() => C.oeffneChat(c.id))), m = zeichen(`Mehr zu „${c.titel}“`, 'M6 12h.01M12 12h.01M18 12h.01', ev => { ev.stopPropagation(); chatMenue(c, z); });
    if (c.id === jetzt && C.reden().length) { z.classList.add('an'); b.setAttribute('aria-current', 'true'); } z.append(b, m); box.append(z);
  }
  const c = C.alleChats().find(x => x.id === jetzt); $('#cTitel').textContent = c?.titel || '';
}
function chatMenue(c, z) {
  const alt = z.querySelector('.cmenue'); document.querySelectorAll('.cchat .cmenue').forEach(x => x.remove()); if (alt) return; const m = el('div', 'cmenue'), weg = knopf('', 'Löschen', () => { if (!weg.dataset.sicher) { weg.dataset.sicher = '1'; weg.textContent = 'Wirklich löschen?'; return; } const meiner = c.id === C.jetztId(); const tun = () => C.loesche(c.id); if (meiner) wechsle(tun); else tun(); }); weg.classList.add('rot');
  m.append(knopf('', 'Umbenennen', () => { const i = el('input'); i.type = 'text'; i.value = c.titel; i.maxLength = 80; i.setAttribute('aria-label', 'Neuer Name'); m.remove(); z.firstChild.replaceWith(i); i.focus(); i.select(); let aus = false; const zu = ja => { if (aus) return; aus = true; if (ja && i.value.trim()) C.benenne(c.id, i.value); else zeigeChats(); }; i.addEventListener('keydown', e => { if (e.key === 'Enter') zu(true); if (e.key === 'Escape') zu(false); }); i.addEventListener('blur', () => zu(true)); }), knopf('', c.fest ? 'Nicht mehr anheften' : 'Anheften', () => C.hefte(c.id)), weg); z.append(m);
}
const schublade = auf => { $('.chatseite').classList.toggle('offen', auf); $('#cSchatten').hidden = !auf; };
// Erst hört die laufende Antwort auf und landet im alten Chat, dann wird gewechselt
function wechsle(tun) {
  schublade(false); redenAus(); const los = () => { schliesseVideo(); schliesseStudio(); schliesseSchirm(); legeAn(null); tun(); zeigeAlles(); zeigeStarter(); zeigeChats(); holeBildZurueck(); if (matchMedia('(pointer:fine)').matches) $('#gText').focus(); };
  return laeuft || amAntworten() || wartet ? danach(los) : los();
}
// Ein Chat mit Bild: Der Bot liest es im Hintergrund noch einmal ein, damit Fragen dazu weiter gehen
let bildKommt = null;
function holeBildZurueck() { bildKommt = null; const id = C.reden().slice(-14).findLast(x => x.bild)?.bild, chat = C.jetztId(); if (!id) return; bildKommt = C.holeBild(id).then(d => d && C.jetztId() === chat && !schirmOffen() && schirmWieder(d.blob, d.name, () => C.jetztId() === chat)).catch(e => console.warn('Bild zurückholen', e)); }
export function zeigeGedaechtnis() {
  const l = G.ladeGedaechtnis().fakten, ul = $('#gFakten'); ul.replaceChildren();
  if (!l.length) ul.append(el('li', null, 'Noch leer. Erzähl mir im Chat von dir, oder schreib es oben hin.'));
  for (const f of l) { const li = el('li'); li.append(el('b', null, `${G.ARTEN_GEDAECHTNIS[f.art]}: `), faktText(f), ' ', knopf('klein', 'Vergessen', () => { G.vergissFakt(f.id); zeigeGedaechtnis(); })); ul.append(li); }
  $('#gAllesWeg').classList.toggle('versteckt', !l.length && !C.alleChats().length); zeigeVideogedaechtnis($('#gVideos'), umfeld, zeigeGedaechtnis);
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
  if (!kannSehen()) box.append(knopf('neu', 'Schneller und ohne Laden: kostenlose KI verbinden', () => verbindeOpenRouter(true).catch(() => { s.textContent = 'Das geht in diesem Browser nicht. Trag den Schlüssel in den Einstellungen selbst ein.'; })), el('p', 'klein-text', 'Dafür meldest du dich einmal bei OpenRouter an, das kostet nichts. Danach gehen deine Bilder für die Antwort ins Internet, und es gibt eine Grenze pro Tag. Leg das Bild nach dem Anmelden noch einmal hinein.'));
  box.append(b, s); return box;
}
// ---------- Ein eigenes Video hineinlegen und ändern
const umfeld = { sehenLaden, studio: spez => aktionen.studio?.(spez), gelernt: () => zeigeGedaechtnis(), lies: datei => nimmVideo(datei, true), blase, merkeRede: G.merkeRede, nachbauen: async (spec, e) => {
  schliesseVideo(); G.merkeAuftrag(spec); const k = await auftragAus(spec), text = `Ich baue den Ablauf von „${e.name}“ mit eigenen Bildern nach: ${spec.zeilen.length} Bilder, etwa ${Math.round(k.v.laenge.dauer)} Sekunden. Schau, ob alles stimmt, und ändere, was du willst. Die Bilder werden meine eigenen, keine Kopie.`, { b } = blase('bot', text); G.merkeRede('bot', text); auftragKarte(k, b, tun => aktionen.video?.(tun)); b.scrollIntoView({ block: 'end' }); } };
// ---------- Eine Webseite bedienen, nur in der Android-App und nur nach einem Ja
function browserKarte({ url, aufgabe }, b) {
  const ziel = gueltig(String(url || '')), was = String(aufgabe || '').slice(0, 600); if (!kannBrowser() || !ziel || !was) return; const box = el('div', 'frage'), ja = knopf('gross', 'Ja, Seite öffnen', () => { box.remove(); browserLos(ziel, was); });
  box.append(el('p', null, `Darf ich ${new URL(ziel).hostname.replace(/^www\./, '')} öffnen und das dort machen?`), el('p', 'klein-text', `Aufgabe: ${was}`), el('p', 'klein-text', 'Du siehst jeden Schritt und kannst jederzeit auf „Stopp“ tippen. Vor dem Absenden, Kaufen, Posten und Löschen frage ich dich noch einmal. Passwörter tippst nur du. Der Text der Seite geht dabei an die KI im Internet.'), ja, knopf('neu', 'Nein', () => { box.remove(); G.merkeRede('ich', 'Nein, nicht öffnen.'); blase('bot', 'Gut, dann lasse ich es.'); G.merkeRede('bot', 'Gut, dann lasse ich es.'); })); b.append(box); b.scrollIntoView({ block: 'end' });
}
async function browserLos(ziel, was) {
  const { b, t } = blase('bot', 'Ich öffne die Seite …'); b.classList.add('denkt'); setzeLauf(new AbortController());
  try { const r = await erledige(S.ladeEinstellungen(), was, ziel, { beiStand: x => { t.textContent = x; } }); t.textContent = r.text; G.merkeRede('bot', r.text, r.quelle ? { quellen: [{ titel: new URL(r.quelle).hostname, url: r.quelle }] } : {}); if (r.quelle) b.append(quellenZeile([{ titel: new URL(r.quelle).hostname, url: r.quelle }])); if (r.schritte.length) { const d = el('details'), l = el('ol'); d.append(el('summary', null, `Was ich gemacht habe (${r.schritte.length} Schritte)`), l); for (const x of r.schritte) l.append(el('li', null, x)); b.append(d); } b.append(el('p', 'von', 'Gelesen auf der Seite. Prüfe Wichtiges selbst nach.')); }
  catch (e) { t.textContent = `Das hat nicht geklappt: ${e.message}`; G.merkeRede('bot', t.textContent); } finally { b.classList.remove('denkt'); setzeLauf(null); b.scrollIntoView({ block: 'end' }); }
}
function browserFragen() { // aus dem Plus-Menü
  const { b } = blase('bot', hatWolke() ? 'Welche Seite soll ich öffnen und was soll ich dort machen?' : 'Um eine Webseite zu bedienen, brauche ich die KI im Internet. Verbinde sie zuerst.'); if (!hatWolke()) { b.append(kiKnopf()); return; }
  const f = el('form', 'netzform'), u = el('input'), w = el('textarea'), l = el('button', 'gross', 'Weiter'); u.type = 'text'; u.inputMode = 'url'; u.placeholder = 'zum Beispiel bahn.de'; u.setAttribute('aria-label', 'Adresse der Seite'); w.rows = 3; w.maxLength = 600; w.placeholder = 'Was soll ich dort machen?'; w.setAttribute('aria-label', 'Aufgabe'); l.type = 'submit'; f.append(u, w, l); f.addEventListener('submit', e => { e.preventDefault(); if (!gueltig(u.value.trim())) return u.focus(); if (!w.value.trim()) return w.focus(); const url = u.value.trim(), was = w.value.trim(), text = `Auf ${url}: ${was}`; f.remove(); blase('ich', text); G.merkeRede('ich', text); const { b: k } = blase('bot', 'Dafür brauche ich diese Seite.'); G.merkeRede('bot', 'Dafür brauche ich diese Seite.'); browserKarte({ url, aufgabe: was }, k); }); b.append(f); b.scrollIntoView({ block: 'end' }); u.focus();
}
// Was als Nächstes mitgeschickt wird, steht klein über dem Textfeld
let anhang = null;
function legeAn(datei) { const k = $('#cAnhang'), alt = k.querySelector('img'); if (alt) URL.revokeObjectURL(alt.src); k.replaceChildren(); anhang = datei || null; k.hidden = !anhang; if (anhang) { vorwaermen(); if (istBild(anhang)) { const im = el('img'); im.src = URL.createObjectURL(anhang); im.alt = ''; im.onerror = () => im.remove(); k.append(im); } k.append(el('span', null, anhang.name || 'Bild'), zeichen('Entfernen', 'M6 6l12 12M18 6L6 18', () => legeAn(null))); $('#gText').focus(); } zeigeLos(); }
const waehleDatei = art => { const i = $('#gVideo'); i.accept = art; vorwaermen(); i.click(); i.accept = 'video/*,image/*'; };
// Ein Bild hineingelegt: erklären und danach Fragen dazu beantworten
const behalte = async (flaeche, x) => { const chat = C.jetztId(), f = Math.min(1, 1600 / Math.max(flaeche.width, flaeche.height)), c = document.createElement('canvas'); c.width = flaeche.width * f; c.height = flaeche.height * f; c.getContext('2d').drawImage(flaeche, 0, 0, c.width, c.height); const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.88)); if (blob) C.ergaenze(chat, x.zeit, { bild: await C.merkeBild(blob, x.text.split('\n')[0].replace(/^Bild: /, '')) }); };
const bildumfeld = { sehenLaden, behalte, blase, merkeRede: G.merkeRede, frage: t => sende(t), video: thema => aktionen.video?.({ tun: 'video', thema, art: 'erklaerung' }), insights: () => aktionen.insights?.() };
async function nimmBild(datei) { schliesseStudio(); schliesseVideo(); const text = $('#gText').value.trim(); $('#gText').value = ''; setzeLauf(new AbortController()); try { await schirmRein(datei, text, bildumfeld); } catch (e) { blase('bot', `Da ist etwas schiefgegangen: ${e.message}`); } finally { setzeLauf(null); } }
async function nimmVideo(datei, genau = false) { if (!datei) return; if (laeuft || amAntworten()) return danach(() => nimmVideo(datei, genau)); if (istBild(datei)) return nimmBild(datei); schliesseSchirm(); schliesseStudio(); const text = $('#gText').value.trim(); $('#gText').value = ''; setzeLauf(new AbortController()); try { await videoRein(datei, text, umfeld, genau); zeigeGedaechtnis(); zeigeStarter(); } catch (e) { blase('bot', `Da ist etwas schiefgegangen: ${e.message}`); } finally { setzeLauf(null); } }

function schicke() { const t = $('#gText').value, d = anhang; if (d) { legeAn(null); return nimmVideo(d); } return sende(t); }
async function sende(text) {
  const roh = text.trim(); text = text.replace(/\s+/g, ' ').trim(); if (!text) return; if (laeuft || amAntworten()) { $('#gText').value = ''; return danach(() => sende(roh)); }
  if (bildKommt && !studioOffen() && !videoOffen()) { const k = bildKommt; bildKommt = null; setzeLauf(new AbortController()); await k; setzeLauf(null); }
  if (!studioOffen() && !videoOffen()) { // Fragen zum offenen Bild, „mach daraus ein Video“, „der letzte Screenshot“
    setzeLauf(new AbortController()); const { b } = blase('ich', roh), warte = []; let da = false; $('#gText').value = ''; try { da = await schirmFrage(text, { ...bildumfeld, merkeRede: (w, t) => warte.push([w, t]) }); } catch (e) { da = true; blase('bot', `Da ist etwas schiefgegangen: ${e.message}`); } setzeLauf(null); if (da) { G.merkeRede('ich', roh); for (const x of warte) G.merkeRede(...x); return; } b.remove(); }
  if (studioOffen() || !videoOffen() && (werbungGemeint(text) || mitSchlag(text))) { // Studio-Werbung: offene Karte ändern oder ohne Video mit einer Vorlage anfangen
    setzeLauf(new AbortController()); $('#gText').value = ''; const { b } = blase('ich', roh), warte = [], u = { ...umfeld, merkeRede: (w, t) => warte.push([w, t]) }; let da = false; try { da = await studioWunsch(roh, u) || !videoOffen() && await werbungOhneVideo(roh, u); } catch (e) { da = true; blase('bot', `Da ist etwas schiefgegangen: ${e.message}`); } setzeLauf(null); if (da) { G.merkeRede('ich', roh); for (const x of warte) G.merkeRede(...x); return; } b.remove(); }
  if (videoOffen() || /\b(?:videos?|clips?)\b/i.test(text) || text.length < 90 && /\b(?:doch|lieber|noch|zurück|wieder|rückgängig|bau|weiter|mehr|weniger|größer|kleiner|heller|dunkler|schneller|langsamer|statt|geändert|fassung(?:en)?|version(?:en)?|schrift|untertitel)\b/i.test(text)) { setzeLauf(new AbortController()); $('#gText').value = ''; const { b } = blase('ich', roh); let da = false, warte = []; const u = { ...umfeld, merkeRede: (w, t) => (warte ? warte.push([w, t]) : G.merkeRede(w, t)) }, leere = () => { G.merkeRede('ich', roh); const l = warte; warte = null; for (const x of l) G.merkeRede(...x); }; try { da = await holeFrueheres(roh, u) || await letztesWeiter(roh, u) || videoOffen() && !/^(?:mach|erstell|bau|schreib|dreh)\w*\s+(?:mir\s+)?(?:bitte\s+)?(?:ein|eine|einen)\s+(?:neue\w*\s+|andere\w*\s+)?(?:\p{L}+\s+){0,3}(?:video|film|clip|geschichte)/iu.test(text) && await wunschDazu(roh, u); } catch (e) { da = true; blase('bot', `Da ist etwas schiefgegangen: ${e.message}`); } setzeLauf(null); if (da) { leere(); zeigeStarter(); return; } b.remove(); }
  $('#gText').value = ''; redet = true; setzeLauf(new AbortController()); blase('ich', text);
  const { b, t } = blase('bot', 'Ich denke nach …'); b.classList.add('denkt');
  try {
    const r = await antworte(text, { lokal, nurLokal: nurLokal(), signal: laeuft.signal, beiStand: x => { t.textContent = x; }, beiText: x => { b.classList.remove('denkt'); t.textContent = x; } });
    const dachte = b.classList.contains('denkt'); b.classList.remove('denkt'); if (!r) { t.textContent = `${dachte ? '' : `${t.textContent} `}(angehalten)`; return; }
    t.textContent = r.text; if (r.quellen?.length) b.append(quellenZeile(r.quellen)); for (const c of r.chats || []) if (c.id !== C.jetztId()) b.append(knopf('neu idee', `Chat „${c.titel}“ öffnen`, () => wechsle(() => C.oeffneChat(c.id))));
    if (r.brauchtKI) b.append(kiKnopf());
    if (r.von !== 'kopf') b.querySelector('.taten').append(zeichen('Noch einmal antworten', 'M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4', () => { if (b !== $('#gVerlauf').lastElementChild) return; const f = C.nimmLetzteWeg(); b.previousElementSibling?.remove(); b.remove(); if (f) sende(f); }));
    for (const i of r.ideen || []) b.append(knopf('neu idee', i.zahl || i.punkte ? `${i.thema} (${i.punkte} Punkte)` : i.thema, () => aktionen.video?.({ tun: 'video', thema: i.thema, art: 'erklaerung' })));
    if (r.tun?.sofort && r.tun.tun === 'stil') { aktionen.stil?.(r.tun.stil); }
    if (r.tun?.sofort && r.tun.tun === 'musik' && r.tun.wahl !== 'neu') { aktionen.musik?.(r.tun); }
    const neu = r.tun?.wahl === 'neu' ? r.tun.name : r.tun?.song && !findeSong(r.tun.song) ? r.tun.song : ''; if (neu) songKarte(neu, b, r.tun); else if (r.tun?.ohneDatei) songKarte(r.tun.ohneDatei, b, r.tun);
    if (r.browser?.url) browserKarte(r.browser, b);
    tuKnopf(r.tun, b); if (r.auftrag) schliesseVideo(); if (r.auftrag) auftragKarte(r.auftrag, b, tun => aktionen.video?.(tun), r.los);
    if (r.gemerkt.length) b.append(el('p', 'gemerkt', `Gemerkt: ${r.gemerkt.map(f => `${G.ARTEN_GEDAECHTNIS[f.art]}: ${faktText(f)}`).join(' · ')}`));
    const von = r.modell ? vonWem(/^gem(?:ini|ma)[^/]*$/.test(r.modell) ? 'google' : 'openrouter', r.modell) : VON[r.von]; if (von) b.append(el('p', 'von', von));
    if (r.grund) { const d = el('details'); d.append(el('summary', null, 'Warum nicht die große KI?'), el('p', 'klein-text', r.grund)); b.append(d); }
    zeigeGedaechtnis(); b.scrollIntoView({ block: 'end' });
  } catch (e) { b.classList.remove('denkt'); t.textContent = `Da ist etwas schiefgegangen: ${e.message}`; }
  finally { redet = false; setzeLauf(null); }
}

// ---------- Lokale KI
let laden = null;
const hatWolke = () => { const e = S.ladeEinstellungen().schluessel; return !!(e.groq || e.openrouter || e.mistral || S.googleZugang()); };
const verbinde = () => verbindeOpenRouter(true).catch(() => { $('#kiWolkeStand').textContent = 'Das geht in diesem Browser nicht. Trag den Schlüssel unter „Einstellungen“ selbst ein.'; oeffneKI(); });
const kiKnopf = () => knopf('gross', 'Kostenlose KI verbinden', verbinde);
function zeigeStand() { const w = hatWolke(), c = chromeBereit(), l = lokalDa(); $('#gStand').textContent = w ? 'KI verbunden' : c ? 'KI im Browser' : l ? 'KI auf dem Gerät' : 'Noch ohne KI'; $('#cOhneKI').hidden = w || c || l; }
function oeffneKI() { schublade(false); zeigeLokal(); const d = $('#dKI'); if (!d.open) d.showModal(); }
async function zeigeLokal() {
  const da = lokalDa(), sieht = lokalSieht(), neuer = lokalNeuer(), grund = await lokalHindernis(), e = S.ladeEinstellungen().schluessel, w = hatWolke(), ch = await pruefeChrome();
  $('#kiWolkeStand').textContent = w ? `Verbunden: ${[S.googleZugang() && 'Google', e.openrouter && 'OpenRouter', e.groq && 'Groq', e.mistral && 'Mistral'].filter(Boolean).join(', ')}. Sie antwortet zuerst.` : 'Am schnellsten und am klügsten. Du meldest dich einmal bei OpenRouter an, zum Beispiel mit Google. Den Schlüssel holt sich die App dann selbst. Kostenlos sind etwa 50 Fragen am Tag. Deine Fragen und Bilder gehen dafür ins Internet.';
  $('#kiVerbinde').classList.toggle('versteckt', !!e.openrouter); $('#kiVerbinde').textContent = w ? 'OpenRouter dazu verbinden' : 'Kostenlose KI verbinden';
  $('#kiChrome').classList.toggle('versteckt', ch === 'unavailable'); $('#kiChromeStand').textContent = ch === 'available' ? 'Ist an. Sie antwortet, wenn keine KI im Internet verbunden ist. Nichts verlässt dein Gerät.' : 'Dein Browser hat eine eigene KI, die auch Bilder versteht. Der Browser lädt sie einmal für alle Seiten (einige GB). Danach geht sie ohne Internet und ohne Limit.'; $('#kiChromeLos').classList.toggle('versteckt', ch === 'available');
  $('#lLaden').classList.toggle('versteckt', sieht && !neuer); $('#lLaden').disabled = !!grund && !laden; $('#lLaden').textContent = laden ? 'Abbrechen' : `${da ? 'Genaueres Modell laden' : 'Auf dieses Gerät laden'} (${(MODELL.mb / 1000).toFixed(1).replace('.', ',')} GB)`;
  $('#lWeg').classList.toggle('versteckt', !da); $('#lNurBox').classList.toggle('versteckt', !da); $('#lNur').checked = nurLokal();
  $('#wolkeBox').classList.toggle('versteckt', !kannSehen()); $('#wolkeJa').checked = wolkeDarf(); if (!laden) $('#lStatus').textContent = neuer || da && !sieht ? `Du hast noch die alte Fassung. Die neue erkennt Fotos viel genauer und ersetzt die alte.${grund ? ` ${grund}` : ''}` : da ? `Sie ist auf diesem Gerät gespeichert und geht auch ohne Internet.${globalThis.crossOriginIsolated ? '' : ' Lade die App einmal neu, dann antwortet sie schneller.'}` : grund; zeigeStand();
}
// ---------- Sprechen
const VOR = 'wva.vorlesen', willVor = () => localStorage.getItem(VOR) !== '0'; let ohr = null, gespraechAn = false;
const standSprache = (text, art = '') => { $('#cSprachstand').textContent = text; $('#gForm').dataset.sprache = art; if (!art) delete $('#gForm').dataset.sprache; };
const pegel = p => $('#gForm').style.setProperty('--pegel', p.toFixed(2));
async function diktiere() {
  if (ohr) return ohr.fertig(); schweig(); const feld = $('#gText'), vorher = feld.value.trim(), setze = t => { feld.value = `${vorher}${vorher && t ? ' ' : ''}${t}`; zeigeLos(); };
  standSprache('Einen Moment …', 'diktat'); ohr = hoerZu({ vonAllein: false, beiText: setze, beiPegel: pegel, beiStand: t => standSprache(`${t}${/höre/.test(t) ? ' Tippe auf das Mikrofon, wenn du fertig bist.' : ''}`, 'diktat') }); try { const t = await ohr.text; if (t) setze(t); standSprache(''); } catch (e) { standSprache(e.message); } ohr = null; feld.focus();
}
function redenAus() { if (!gespraechAn && !ohr) return; gespraechAn = false; ohr?.weg(); ohr = null; schweig(); standSprache(''); $('#cReden').setAttribute('aria-label', 'Mit dem Bot sprechen'); }
// Hin und her wie am Telefon: zuhören, antworten, vorlesen, wieder zuhören. Zweimal Stille beendet es.
async function rede() {
  if (gespraechAn) return redenAus(); ohr?.weg(); schweig(); gespraechAn = true; $('#cReden').setAttribute('aria-label', 'Gespräch beenden'); let stille = 0;
  while (gespraechAn) {
    standSprache('Einen Moment …', 'hoert'); let t = ''; const mein = ohr = hoerZu({ beiText: x => { if (gespraechAn) { $('#gText').value = x; passeHoehe(); } }, beiPegel: pegel, beiStand: x => gespraechAn && standSprache(x, 'hoert') });
    try { t = await mein.text; } catch (e) { redenAus(); standSprache(e.message); return; } if (!gespraechAn) break; ohr = null; $('#gText').value = '';
    if (!t) { if (++stille > 1) break; continue; } stille = 0; if (/^(?:stopp?|ende|tschüss|tschüs|gespräch beenden|auflegen)[.!]?$/i.test(t.trim())) break;
    standSprache('Ich denke nach …', 'denkt'); const ab = Date.now(); await sende(t); if (!gespraechAn) break; const a = C.reden().filter(x => x.wer === 'bot' && x.zeit >= ab).map(x => x.text).join(' ');
    if (a && willVor() && kannVorlesen()) { standSprache('Ich spreche. Tippe hier, um mich zu unterbrechen.', 'spricht'); await liesVor(a).catch(e => console.warn('Vorlesen', e)); }
  }
  redenAus();
}
async function ladeLokal() {
  if (laden) { laden.abort(); return; }
  laden = new AbortController(); zeigeLokal(); $('#lStatus').textContent = 'Lade … 0 %'; let zuletzt = -1;
  try { await lokalStarten(p => { const n = Math.floor(p * 100); if (n !== zuletzt) { zuletzt = n; $('#lStatus').textContent = n < 100 ? `Lade … ${n} % (lass die App so lange offen)` : 'Wird gestartet …'; } }, laden.signal, true); laden = null; }
  catch (e) { laden = null; await zeigeLokal(); $('#lStatus').textContent = e.message === 'Abgebrochen.' ? 'Abgebrochen. Beim nächsten Mal geht es dort weiter, wo du aufgehört hast.' : `Das hat nicht geklappt: ${/quota|space/i.test(e.message) ? 'Der Speicher ist voll.' : /fetch|network/i.test(e.message) ? 'Die Verbindung ist abgebrochen. Tippe noch einmal, dann geht es weiter.' : e.message}`; return; }
  zeigeLokal();
}

function zeigeMenue(auf) {
  const m = $('#cMenue'), p = $('#cPlus'); m.hidden = !auf; p.setAttribute('aria-expanded', String(auf)); if (!auf) return; const eintrag = (text, d, tun) => { const b = knopf('', '', () => { zeigeMenue(false); tun(); }); b.append(bild(d), el('span', null, text)); return b; };
  m.replaceChildren(eintrag('Bild oder Screenshot', 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01', () => waehleDatei('image/*')), eintrag('Video', 'M4 6h11v12H4zM15 10l5-3v10l-5-3', () => waehleDatei('video/*')), ...(kannBrowser() ? [eintrag('Webseite bedienen', 'M3.500 12a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0-17 0M3.500 12h17M12 3.500c5 5.500 5 11.500 0 17c-5-5.500-5-11.500 0-17', browserFragen)] : []), el('hr'), eintrag('Werbung aus Vorlage', 'M4 10v4l11 4V6zM15 9.5a3 3 0 0 1 0 5M7 15v4h3', zeigeVorlagen), eintrag('Ideen für Videos', 'M9 18h6M10 21h4M8 14a5.5 5.5 0 1 1 8 0c-.8.8-1 1.500-1 2H9c0-.5-.2-1.200-1-2z', () => sende('Gib mir Ideen')), eintrag('Logo-Film', 'M5 4h14v16H5zM10 9l5 3-5 3z', () => sende('Mach ein Logo-Video für meine App'))); m.firstChild.focus();
}
// aktionen: { video(tun), logofilm(spez), studio(spez), themen(), allein(), stil(name), musik({ wahl, name }) } aus app.js
export function starteGespraech(a) {
  aktionen = a; C.beiChats(zeigeChats); zeigeStarter(); zeigeAlles(); zeigeChats(); zeigeGedaechtnis(); zeigeLokal(); zeigeLos(); let bildGeholt = false;
  $('#gForm').addEventListener('submit', e => { e.preventDefault(); if ($('#gText').value.trim() || anhang) { if (ohr && !gespraechAn) { ohr.weg(); ohr = null; standSprache(''); } schicke(); } else halte(); }); $('#gText').addEventListener('input', zeigeLos); beiAntwort(zeigeLos);
  $('#gText').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); schicke(); } });
  $('#gVideo').addEventListener('change', e => { const d = e.target.files[0]; e.target.value = ''; if (d) legeAn(d); }); $('#cPlus').addEventListener('click', e => { e.stopPropagation(); zeigeMenue($('#cMenue').hidden); });
  document.addEventListener('click', e => { if (!e.target.closest?.('#cMenue')) zeigeMenue(false); if (!e.target.closest?.('.cchat')) document.querySelectorAll('.cchat .cmenue').forEach(x => x.remove()); }); document.addEventListener('keydown', e => { if (e.key === 'Escape') { zeigeMenue(false); schublade(false); } });
  // Der Verlauf läuft mit, wenn eine Antwort wächst oder Knöpfe dazukommen. Wer hochgescrollt hat, bleibt, wo er ist.
  const v = $('#gVerlauf'); let unten = true; v.addEventListener('scroll', () => { unten = v.scrollHeight - v.scrollTop - v.clientHeight < 90; }, { passive: true }); new MutationObserver(() => { if (unten) v.scrollTop = v.scrollHeight; }).observe(v, { childList: true, subtree: true, characterData: true });
  $('#gFoto').addEventListener('change', e => { const d = e.target.files[0]; e.target.value = ''; if (d) legeAn(d); }); $('#gFotoAuf').addEventListener('click', () => { vorwaermen(); $('#gFoto').click(); }); // am Handy: gleich die Kamera
  $('#gText').addEventListener('paste', e => { const d = [...(e.clipboardData?.files || [])][0]; if (d) { e.preventDefault(); legeAn(d); } }); // am PC: Screenshot mit Strg+V einfügen
  const karte = document.querySelector('.gespraech'); for (const n of ['dragenter', 'dragover']) karte.addEventListener(n, e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); karte.classList.add('ziel'); } }); for (const n of ['dragleave', 'drop']) karte.addEventListener(n, e => { if (n === 'dragleave' && karte.contains(e.relatedTarget)) return; karte.classList.remove('ziel'); }); karte.addEventListener('drop', e => { const d = e.dataTransfer?.files?.[0]; if (d) { e.preventDefault(); legeAn(d); } });
  for (const k of ['#cNeu', '#cNeu2']) $(k).addEventListener('click', () => wechsle(() => C.neuerChat())); $('#cAuf').addEventListener('click', () => schublade(!$('.chatseite').classList.contains('offen'))); $('#cSchatten').addEventListener('click', () => schublade(false)); $('#cSuche').addEventListener('input', zeigeChats);
  $('#cKI').addEventListener('click', oeffneKI); $('#gStand').addEventListener('click', oeffneKI); $('#cGed').addEventListener('click', () => { schublade(false); zeigeGedaechtnis(); $('#dGed').showModal(); }); for (const d of document.querySelectorAll('#dKI, #dGed')) d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-zu]') || d.id === 'dGed' && e.target.closest('.videokachel')) d.close(); });
  $('#gMerkForm').addEventListener('submit', e => { e.preventDefault(); const f = $('#gMerk'), t = f.value.trim(); if (!t) return; const l = G.hoereHeraus(t); for (const x of l.length ? l : [{ art: 'person', text: t }]) G.merke(x.art, x.text); f.value = ''; zeigeGedaechtnis(); });
  for (const k of ['#kiVerbinde', '#cVerbinde']) $(k).addEventListener('click', verbinde); document.addEventListener('wva-verbunden', () => { if (wolkeOffen()) erlaubeWolke(true); zeigeLokal(); zeigeStand(); blase('bot', 'Verbunden. Ab jetzt antwortet die große KI. Frag mich etwas oder leg ein Bild hinein.'); });
  $('#kiChromeLos').addEventListener('click', async () => { const b = $('#kiChromeLos'), s = $('#kiChromeStand'); b.disabled = true; s.textContent = 'Der Browser lädt seine KI …'; try { await ladeChrome(t => { s.textContent = `Der Browser lädt seine KI: ${Math.round(t * 100)} %`; }); } catch (e) { b.disabled = false; s.textContent = `Das hat nicht geklappt: ${e.message}`; return; } b.disabled = false; zeigeLokal(); });
  $('#cMikro').addEventListener('click', diktiere); $('#cReden').addEventListener('click', rede); $('#cSprachstand').addEventListener('click', () => { if (amVorlesen()) schweig(); }); if (!kannHoeren()) for (const k of ['#cMikro', '#cReden']) $(k).hidden = true; $('#sVor').checked = willVor(); $('#sVor').addEventListener('change', e => localStorage.setItem(VOR, e.target.checked ? '1' : '0')); $('#sHier').checked = nurHier(); $('#sHier').addEventListener('change', e => setzeNurHier(e.target.checked)); $('#sHierBox').classList.toggle('versteckt', !browserHoert());
  $('#lLaden').addEventListener('click', ladeLokal);
  $('#lWeg').addEventListener('click', async () => { $('#lStatus').textContent = 'Wird gelöscht …'; await lokalLoeschen(); zeigeLokal(); });
  $('#wolkeJa').addEventListener('change', e => erlaubeWolke(e.target.checked));
  $('#lNur').addEventListener('change', e => localStorage.setItem(NUR, e.target.checked ? '1' : '0'));
  $('#gAllesWeg').addEventListener('click', () => { const b = $('#gAllesWeg'); if (b.dataset.sicher) { G.vergissAlles(); delete b.dataset.sicher; b.textContent = 'Alles vergessen'; zeigeAlles(); zeigeGedaechtnis(); } else { b.dataset.sicher = '1'; b.textContent = 'Wirklich alles, auch alle Chats? Noch einmal tippen'; setTimeout(() => { delete b.dataset.sicher; b.textContent = 'Alles vergessen'; }, 4000); } });
  document.querySelector('nav button[data-tab="bot"]').addEventListener('click', () => { zeigeLokal(); zeigeGedaechtnis(); zeigeStarter(); v.scrollTop = v.scrollHeight; if (!bildGeholt) { bildGeholt = true; holeBildZurueck(); } }); document.addEventListener('visibilitychange', () => { if (document.hidden) redenAus(); });
}

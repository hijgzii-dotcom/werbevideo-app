// Der Figurenfilm (Hauptstil 2): eine Geschichte mit denselben Figuren, echten Schauplätzen und wechselnden Kamera-Einstellungen.
// Jede Szene trägt ein Drehbuch-Feld „film": { ort, zeit, blick, leute: [{ wer, pose, gefuehl, … }], ding, … }. Hier wird es zu Bildern.
import { klemm, mische, sanft, aus, feder, streu, flaeche, ton, eck, rund, linie, vieleck, pfad, kurve, stift, rissStift } from './stift.js';
import { LOOKS, HAUT } from './looks.js';
import { filterDa, filtere } from './bildfilter.js';
import { ORTE, WAGEN_ORTE } from './orte.js';
import { stimmung, augenBild } from './stimmung.js';
import { maleFigur, maleKopf, herzPfad } from './figur.js';
import { baum, auto as wagen } from './moebel.js';
import { luftkampf } from './krieg.js';
import { WESEN, wesenMass, maleWesen, schwebt } from './wesen.js';
import { maleAussen } from './aussen.js';
import { groesse, amBodenHoehe } from './groesse.js';
import { datumstafel, quelle, weltkarte, ladeWelt, optik, portraets } from './doku.js';
import { maleDing, dingDa, ladeDingBilder, bildMass } from './dinge.js';
import { erfinde } from './leute.js';
import { gruppenFigur } from './gruppen.js';

const W = 1080, H = 1920, MITTE = 960, FLACH = new Set(['brief', 'zettel', 'zeitung', 'foto', 'karte', 'rechnung', 'kalender', 'ausweis', 'buch', 'heft', 'schluessel', 'geld', 'muenze', 'ring', 'pille', 'tagebuch', 'knochen']); // liegt auf dem Tisch, Kamera schaut von oben
const kopfVon = (plan, wer) => (typeof wer === 'string' ? plan.figuren[wer] : wer); // Foto zeigt eine Figur aus der Geschichte

// ---------- Schriften
const SCHRIFTEN = { WvaRund: ['mplus-rund-800', '800'], WvaFilm: ['inter-anzeige-variabel', '100 900'], WvaKomik: ['bangers-400', '400'], WvaHand: ['patrick-hand-400', '400'], WvaOswald: ['oswald-variabel', '200 700'], WvaZeitung: ['dm-serif-italic', '400'], WvaPixel: ['pixelify-600', '600'] }, geladen = new Map();
const schrift = n => { if (!geladen.has(n)) geladen.set(n, new FontFace(n, `url(${new URL(`../lib/${SCHRIFTEN[n][0]}.woff2`, import.meta.url).href})`, { weight: SCHRIFTEN[n][1] }).load().then(f => document.fonts.add(f)).catch(e => { geladen.delete(n); throw e; })); return geladen.get(n); };
export const ladeSchriftFilm = () => Promise.all(Object.keys(SCHRIFTEN).map(schrift));
export const lookVon = stil => LOOKS[String(stil).replace(/^(film|welt)-?/, '')] || LOOKS.flach;

// ---------- Untertitel: ein bis drei Wörter, höchstens 16 Zeichen
const nackt = w => w.replace(/[“”„"*]/g, '').replace(/[.,;:…]+$/g, '').replace(/^[(]|[)]$/g, '').trim();
export function wortgruppen(woerter, hoechstens = 3) {
  const aus = []; let g = null;
  for (const w of woerter) {
    const text = nackt(w.wort); if (!text) continue; const laenge = g ? g.woerter.reduce((n, x) => n + x.text.length + 1, 0) + text.length : 0;
    if (!g || g.zu || g.woerter.length >= hoechstens || laenge > 16) { g = { woerter: [], start: w.start }; aus.push(g); }
    g.woerter.push({ text, betont: w.betont }); if (/[.,!?…:;]["“”]?$/.test(w.wort)) g.zu = true;
  }
  return aus;
}

// ---------- Aus Szenen werden Einstellungen
const kopfHoch = (f, sitzt) => (-500 + (sitzt ? 74 : 0)) * (f.alter === 'kind' ? 0.64 : f.alter === 'alt' ? 0.95 : f.gross || 1);
function stelleAuf(film, figuren) {
  const ort = ORTE[film.ort] || ORTE.leer, belegt = new Set(film.leute?.map(l => l.platz).filter(p => p != null)); let frei = 0;
  const leute = (film.leute || []).map((l, i) => {
    let p = l.platz; if (p == null) { while (belegt.has(frei)) frei++; p = frei; belegt.add(p); } const [x, y, sitz] = ort.plaetze[p % ort.plaetze.length], sitzt = l.sitzt ?? (sitz && !STEHT.has(l.pose) ? 1 : 0);
    return { pose: 'steht', gefuehl: 'neutral', ...l, platz: p, frei: l.x != null, x: l.x ?? x, y: (l.y ?? y) - (l.reitet ? l.reitet * JE_M - 118 : 0) - (film.reitflug ? 330 : 0), bodenY: (l.y ?? y) - (film.reitflug ? 330 : 0), sitzt: l.reitet ? 1 : sitzt, f: figuren[l.wer], nr: Object.keys(figuren).indexOf(l.wer) };
  }).filter(l => l.f);
  // Wer nichts anderes gesagt bekommt, schaut die nächste Person an
  leute.forEach((l, i) => { const zu = l.schaut ? leute.find(m => m.wer === l.schaut) : leute.filter(m => m !== l).sort((a, b) => Math.abs(a.x - l.x) - Math.abs(b.x - l.x))[0]; if (l.dreh == null) l.dreh = l.schaut === 'kamera' ? 0 : zu ? Math.sign(zu.x - l.x || 1) * 0.62 : l.kommt ? (l.kommt === 'links' ? 0.6 : -0.6) : l.x > 60 ? -0.4 : 0.4; });
  return leute;
}
// Lange Sätze: Wer nur dasteht, wechselt nach gut der Hälfte die Haltung, statt sechs Sekunden zu frieren
const WEITER = { steht: { neutral: 'huefte', froh: 'huefte', stolz: 'huefte', lacht: 'jubelt', traurig: 'steht', misstrauisch: 'verschraenkt', wuetend: 'verschraenkt', boese: 'verschraenkt', verwirrt: 'fragt' }, huefte: { neutral: 'verschraenkt', froh: 'steht', stolz: 'verschraenkt', misstrauisch: 'denkt', verwirrt: 'zuckt' }, verschraenkt: { neutral: 'denkt', misstrauisch: 'schaut', stolz: 'huefte', froh: 'huefte', wuetend: 'huefte', boese: 'huefte' }, denkt: { neutral: 'huefte', verwirrt: 'zuckt' }, erschrickt: { schock: 'gesicht' } };
function bewege(leute, dauer) { if (dauer < 2.3) return; leute.forEach((l, i) => { const p = WEITER[l.pose]?.[l.gefuehl]; if (l.dann || l.ding || l.kommt || l.geht || l.fest || l.ruecken || !p || p === l.pose) return; l.dann = { ab: 0.5 + 0.12 * (i % 2), pose: p, ...(l.sitzt || Math.abs(l.dreh) < 0.1 ? {} : { dreh: l.dreh * 0.45 }) }; }); }
const STEHT = new Set(['geht', 'rennt', 'jubelt', 'faellt', 'kniet', 'tanzt', 'schleicht', 'schiebt', 'umarmt', 'oeffnet', 'klopft', 'salutiert', 'beugt', 'huefte', 'traegt', 'steht!']);

// Tiere und Gruselwesen: kleine vor, große hinter der Hauptperson. Maße in Metern, 345 Punkte je Meter
const JE_M = 345;
function wesenPlan(film, leute, nr) { const h = leute.find(l => l.wer === film.auf) || leute[0]; return (film.wesen || []).flatMap((e, i) => { const n = Math.min(4, e.zahl || 1); return Array.from({ length: n }, (_, j) => { const m = wesenMass(e.art, e.riesig); if (h?.reitet && !film.reitding && !i && !j) return { e, m, gross: true, ritt: 1, seite: 1, x: h.x, y: h.bodenY + 14, links: h.dreh < 0, saat: 0 }; const gross = m.kopf > 1.4 || m.breit > 2.2, seite = e.seite || (h ? (h.x > 60 ? -1 : h.x < -60 ? 1 : (nr + i) % 2 ? 1 : -1) : 1); return { e, m, gross, seite, x: h ? h.x + seite * (150 + m.breit * JE_M * (gross ? 0.5 : 0.42) + j * 190) : (j - (n - 1) / 2) * (m.breit * JE_M * 0.8 + 60) + i * 300, y: h ? h.y + (gross ? -34 : 26 + 22 * (j % 2)) : 60 - 40 * (j % 2), links: h ? seite > 0 : (nr + j) % 2 === 1, saat: j * 1.7 + i }; }); }); }
function maleAlleWesen(s, k, t, gross) { const h = k.leute.find(l => l.wer === k.film.auf) || k.leute[0]; for (const q of k.wesen || []) { if (q.gross !== gross) continue; const u = t - k.s.start, d = k.s.ende - k.s.start, w = WESEN[q.e.art], tut = q.e.tut || 'steht'; let { x, y, links } = q, tat = tut, nah = 1; if (q.ritt) { x += rittX(k, t); y += rittY(k, t); tat = k.film.reitflug ? 'fliegt' : 'laeuft'; } else if (q.e.mit && h && h.dreh != null) { const r = Math.sign(h.dreh || 1); x += (u - d / 2) * 90 * r * (h.pose === 'rennt' ? 2 : 1) + (q.x < h.x ? -15 : 15); links = r < 0; /* gehen in dieselbe Richtung, das Tier trabt nebenher */ } else if (tut === 'laeuft' && k.film.ort === 'gang') { const p = klemm(u / Math.max(1.2, d * 0.95)), r = q.e.weg ? 1 - p : p; nah = 0.2 + 0.8 * r ** 1.6; if (!h) x = 0; x *= nah; y = -470 + (q.y + 470) * nah; if (p === 1) tat = 'steht'; } else if (tut === 'laeuft' || tut === 'fliegt' && w.sp < 2) { const v = (w.h > 0.8 ? 520 : 380) * (tut === 'fliegt' ? 1.5 : 1); if (h) { const rest = q.e.weg ? Math.max(0, u - 0.4) : Math.max(0, Math.min(d * 0.62, 2.6) - u); x += q.seite * rest * v; if (q.e.weg) links = q.seite < 0; else if (!rest && tut === 'laeuft') tat = 'steht'; } else if (q.e.weg) { links = q.seite < 0; x += Math.max(0, u - d * 0.3) * v * (links ? -1 : 1); } else x += (u / d - 0.55) * Math.min(v * 0.7 * d, (0.5 + 0.9 * q.m.breit) * JE_M) * (links ? -1 : 1); /* bleibt im Bild */ } maleWesen(s, q.e.art, x, y - (tut === 'fliegt' && w.fluegel && !q.ritt ? 420 + 40 * Math.sin(t * 5) : 0), { gr: nah * (tut === 'greift' ? 1 + 0.12 * Math.min(1, u / 0.6) : 1), links, farbe: q.e.farbe, riesig: q.e.riesig, t: t + q.saat, u, tut: tat }); } }
function wesenKamera(blick, wesen, leute, film) { const q = wesen[0], K = JE_M, art = WESEN[q.e.art].art; if (blick === 'wesen' || !leute.length && !['totale', 'leer'].includes(blick)) { const liegt = q.e.tut === 'schlaeft', vor = ['vier', 'dino'].includes(art) ? q.m.breit * (q.e.tut === 'sitzt' ? 0.1 : 0.32) * K : art === 'hai' ? q.m.breit * 0.3 * K : 0, br = klemm(0.7 + q.m.kopf * 0.6 + (q.m.breit > 1.2 ? 0.25 : 0) + (schwebt(q.e.art, q.e.tut) ? q.m.breit * 0.9 : 0), 0.95, 3) * K; return { x: q.x + (q.links ? -vor : vor), y: q.y - schwebt(q.e.art, q.e.tut) * K - q.m.kopf * (liegt ? 0.45 : 1) * K * (art === 'zwei' ? 0.94 : art === 'hai' ? 1.15 : 0.86), z: W / br }; }
  const xs = [...wesen.flatMap(z => [z.x - z.m.breit * K * 0.5, z.x + z.m.breit * K * 0.5]), ...leute.flatMap(l => [l.x - 130, l.x + 130])], a = Math.min(...xs), b = Math.max(...xs), hoch = Math.max(leute.length ? 660 : 0, ...wesen.map(z => z.m.kopf * K * 1.15 + (z.e.tut === 'fliegt' && WESEN[z.e.art].fluegel ? 300 : 0))); return { x: (a + b) / 2, y: -hoch * 0.52, z: klemm(W / Math.max(b - a + 120, hoch * 0.86), 0.52, 1.7) }; }

// Kamera: x, y = Punkt in der Welt in der Bildmitte, z = Vergrößerung
function kamera(blick, leute, ort, film) {
  const auf = leute.find(l => l.wer === film.auf) || leute.find(l => l.redet) || leute[0], xs = leute.map(l => l.x), m = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : 0, breite = xs.length ? Math.max(...xs) - Math.min(...xs) : 0;
  if (film.kamera) return { ...(ort.sicht || { x: 0, y: -480, z: 1 }), ...film.kamera }; const total = ort.sicht ? ort.sicht : { x: klemm(m, -150, 150), y: -390, z: klemm(900 / (breite + 420), 0.82, 1.02) };
  if (!auf || blick === 'leer') return blick === 'leer' ? ort.sicht || { x: 0, y: -480, z: 0.86 } : total;
  const ky = auf.y + kopfHoch(auf.f, auf.sitzt);
  if (blick === 'nah') return { x: auf.x + auf.dreh * 26, y: ky + 72, z: auf.f.alter === 'kind' ? 3.1 : 2.65 };
  if (blick === 'ganznah') return { x: auf.x + auf.dreh * 30, y: ky + 26, z: 3.5 };
  if (blick === 'halb') return { x: auf.x + auf.dreh * 60, y: ky + 150, z: 1.55 };
  if (blick === 'zwei') { const y = leute.reduce((n, l) => n + l.y + kopfHoch(l.f, l.sitzt), 0) / leute.length; return { x: m, y: y + 150, z: klemm(880 / (breite + 330), 0.95, 1.62) }; }
  if (blick === 'schulter') return { x: auf.x - Math.sign(auf.dreh || 1) * -70, y: ky + 120, z: 1.62 };
  return total;
}
const NAECHSTER = { wesen: ['totale', 'wesen'], luft: ['totale', 'nah'], totale: ['nah', 'zwei'], zwei: ['nah', 'zwei'], halb: ['nah', 'totale'], nah: ['ganznah', 'halb'], ganznah: ['nah'], schulter: ['nah', 'zwei'], leer: ['totale', 'nah'] }; // so wechselt der Blick innerhalb eines Satzes
const DRINNEN = new Set(['wohnzimmer', 'kueche', 'schlafzimmer', 'bad', 'flur', 'buero', 'schule', 'krankenhaus', 'polizei', 'gericht', 'gefaengnis', 'cafe', 'laden', 'bank', 'zug', 'flugzeug', 'aufzug', 'labor', 'buehne', 'schloss', 'werkstatt', 'museum', 'hotel']); // nachts brennt hier Licht
const FAHRT = { totale: 1.07, leer: 1.09, halb: 1.05, zwei: 1.05, nah: 1.07, ganznah: 1.05, schulter: 1.04 };

// Stellt die Kamera einer Einstellung (neu) auf, auch für die 3D-Welten: dort wird alles Gemerkte vergessen
export function neuerBlick(k, blick, plan) {
  const { film, leute, ort, wesen } = k, a = wesen.length && (blick === 'wesen' || !leute.length || ['totale', 'zwei', 'leer', 'halb'].includes(blick)) && !['detail', 'karte'].includes(blick) ? wesenKamera(blick, wesen, leute, film) : kamera(blick, leute, ort, film), q = FAHRT[blick] || 1.05, raus = (k.nr + plan.saat) % 3 === 1 && blick !== 'nah', b = { ...a, z: a.z * q }, schwenk = blick === 'leer' && !wesen.length ? 60 : 0;
  return Object.assign(k, { blick, von: raus ? b : { ...a, x: a.x - schwenk }, bis: raus ? a : { ...b, x: b.x + schwenk }, kulisse: null, ebenen: null, stand: null, kam: null, teile: null, wesen3: null });
}

export function gestalteFilm(plan) {
  const stil = plan.stil, look = lookVon(stil), figuren = {}, roh = plan.figuren || plan.szenen.find(s => s.film?.figuren)?.film.figuren || {}; const tonvorrat = HAUT[look.haut];
  const namen = [...new Set([...Object.keys(roh), ...plan.szenen.flatMap(s => [...(s.film?.leute || []), ...(s.film?.teile || []).flatMap(t => t.leute || [])].map(l => l.wer))])];
  namen.forEach((n, i) => { const f = roh[n]?.kleid ? { haar: 'kurz', haarfarbe: '#3a2a22', farbe: '#5d7f9c', ...roh[n] } : { ...erfinde(plan.saat + i * 7.3, roh[n]), ...roh[n] }; f.haut = look.haut === 'weiss' ? '#ffffff' : look.haut === 'bunt' ? tonvorrat[(i * 2 + 1 + plan.saat) % tonvorrat.length] : f.hautton || tonvorrat[(i + plan.saat) % tonvorrat.length]; if (look.hellesHaar && f.haarfarbe) f.haarfarbe = ton(f.haarfarbe, 0.3); /* Schwarz wäre hier eine einzige weiße Fläche */ figuren[n] = f; });
  for (const f of Object.values(figuren)) if (figuren[f.hautWie]) f.haut = figuren[f.hautWie].haut; // Familie und „früher und heute" haben dieselbe Haut
  const schuesse = []; let vorher = null;
  plan.szenen.forEach((s, i) => {
    const film = { ort: 'leer', zeit: 'tag', blick: 'totale', ...s.film }, ort = ORTE[film.ort] || ORTE.leer, leute = stelleAuf(film, figuren), d = s.ende - s.start, gruppen = (bewege(leute, d), wortgruppen(s.woerter, look.woerter)), zitat = zitatZeiten(s.woerter);
    const wesen = wesenPlan(film, leute, schuesse.length + plan.saat), lege = (blick, start, ende, mehr = {}) => { const k = { s, film, ort, leute, wesen, start, ende, zitat, nr: schuesse.length, ...mehr }; schuesse.push(neuerBlick(k, blick, plan)); };
    const bl = film.blick, wechsel = vorher && vorher !== film.ort;
    // Lange Sätze bekommen einen zweiten und dritten Blick: erst alle, dann das Gesicht, auf das es ankommt
    const folge = film.blicke || [bl, ...(leute.length || ['karte', 'detail', 'geteilt'].includes(bl) ? NAECHSTER[bl] || [] : [])], anzahl = film.blicke ? folge.length : klemm(Math.round(d / 2.1), 1, folge.length), grenzen = [s.start];
    for (let j = 1; j < anzahl; j++) { const soll = s.start + d * j / anzahl, w = s.woerter.reduce((n, x) => (Math.abs(x.start - soll) < Math.abs(n.start - soll) ? x : n), s.woerter.at(-1)), z = w.start - 0.04; if (z - grenzen.at(-1) > 0.8 && s.ende - z > 0.8) grenzen.push(z); }
    grenzen.forEach((z, j) => lege(folge[j], z, grenzen[j + 1] ?? s.ende, j ? {} : { wischt: wechsel }));
    vorher = film.ort; s.gruppen = gruppen; s.stoesse = s.woerter.filter(w => w.betont).map(w => w.start);
  });
  return { ...plan, look, figuren, schuesse };
}
// Zeiten, in denen eine Figur selbst spricht: Wörter in Anführungszeichen
function zitatZeiten(woerter) { const z = []; let auf = null; for (const w of woerter) { if (/^[(]?[“„"]/.test(w.wort) && auf == null) auf = w.start; if (auf != null && /[”“"][.,!?]?$/.test(w.wort) && w.wort.length > 1) { z.push([auf, w.ende]); auf = null; } } if (auf != null) z.push([auf, woerter.at(-1).ende]); return z; }

const LANG = new Set(['speer', 'sense', 'heugabel', 'ruder', 'besen', 'schaufel', 'angel', 'fahne', 'leiter', 'ski', 'netz', 'gehstock', 'kruecke']), inHand = name => Math.min(LANG.has(name) ? 2.5 : 1.75, groesse(name)[0] < 1 ? 1 : 0.3 + 0.7 * groesse(name)[0]); // eine Gitarre ist größer als ein Schlüssel
export const ladeFilm = async plan => { plan.schuesse.forEach(k => { k.kulisse = null; }); if (plan.schuesse.some(k => k.blick === 'welt')) await ladeWelt(); await ladeDingBilder(plan.schuesse.map(k => [k.film, k.leute])); return {}; };

// ---------- Malen
const stelle = (g, k) => { g.translate(W / 2, MITTE); g.scale(k.z, k.z); g.translate(-k.x, -k.y); };
const oVon = (k, t, plan) => ({ zeit: k.film.zeit || 'tag', t, std: k.film.uhr ?? 10.2, offen: k.film.offen, stock: k.film.stock, tafel: k.film.tafel, farbe: k.film.farbe, gitter: k.film.blick === 'leer', bett: k.film.bett, film: k.film, imBett: bettKopf(k, t, plan) });
function bettKopf(k, t, plan) { const f = plan.figuren[k.film.imBett]; return f && ((x, y, s = k.stift) => { const g = s.g; g.save(); g.translate(x, y - 4); g.rotate(-0.5); g.scale(0.92, 0.92); maleKopf(s, f, { gefuehl: k.film.bettGefuehl || 'schlaeft', dreh: 0.25, t: 0, u: 9 }, 0); g.restore(); }); }

// Die Kulisse wird je Einstellung einmal gemalt, so groß wie der größte Ausschnitt der Kamerafahrt
function kulisse(k, plan) {
  if (k.kulisse) return k.kulisse; for (const x of plan.schuesse) if (x !== k && x.nr < k.nr) x.kulisse = x.ebenen = null; // alte Leinwände freigeben
  const z = Math.max(k.von.z, k.bis.z), rand = c => [c.x - W / 2 / c.z - 26, c.y - MITTE / c.z - 26, c.x + W / 2 / c.z + 26, c.y + (H - MITTE) / c.z + 26], [a, b] = [rand(k.von), rand(k.bis)], r = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
  const c = flaeche((r[2] - r[0]) * z, (r[3] - r[1]) * z), g = c.getContext('2d'); g.scale(z, z); g.translate(-r[0], -r[1]); const s = stift(g, plan.look); k.stift = s; k.ort.hinten(s, oVon(k, k.start, plan)); k.stift = null;
  if (plan.look.entfaerbt) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${plan.look.entfaerbt})`; g.fillRect(0, 0, c.width, c.height); g.restore(); }
  if (plan.look.leer) { // Tafel und Heft: Wände bleiben weiß, nur die Linien und kräftige Farben sind zu sehen
    const q = flaeche(c.width, c.height), h = q.getContext('2d'); h.fillStyle = '#ffffff'; h.fillRect(0, 0, c.width, c.height); h.filter = `saturate(${plan.look.leer}) brightness(2.4)`; h.drawImage(c, 0, 0); return (k.kulisse = { c: q, r }); }
  return (k.kulisse = { c, r });
}

// Wer reitet oder fährt, zieht mit Tier oder Rad zusammen durchs Bild
const rittX = (k, t) => { const l = k.leute.find(q => q.reitet); return l ? ((t - k.s.start) / (k.s.ende - k.s.start) - 0.5) * 300 * (l.dreh < 0 ? -1 : 1) * (['nah', 'ganznah'].includes(k.blick) ? 0.12 : 1) : 0; }, rittY = (k, t) => (k.leute.some(q => q.reitet) ? (k.film.reitflug ? -30 * Math.sin(t * 2.4) : -9 * Math.abs(Math.sin(t * 9))) : 0);
function person(s, k, l, t, plan) {
  const u = t - k.s.start, d = k.s.ende - k.s.start, wechsel = l.dann && t > (l.dann.ab != null ? k.s.start + l.dann.ab * d : k.s.start + d * 0.5), z = wechsel ? { ...l, ...l.dann } : l; let { x, y, pose, dreh } = { ...z }, uu = wechsel ? t - k.s.start - (l.dann.ab ?? 0.5) * d : u;
  const lauf = 0.95; if (l.kommt && u < lauf) { x = l.x + (l.kommt === 'links' ? -1 : 1) * 620 * (1 - u / lauf); pose = l.rennt ? 'rennt' : 'geht'; dreh = l.kommt === 'links' ? 0.8 : -0.8; }
  if (l.geht && u > d * 0.35) { const p = (u - d * 0.35) / 1.2; x = l.x + (l.geht === 'links' ? -1 : 1) * 720 * p; pose = l.rennt ? 'rennt' : 'geht'; dreh = l.geht === 'links' ? -0.8 : 0.8; }
  if (['geht', 'rennt', 'schleicht'].includes(pose) && !l.kommt && !l.geht && !l.fest) x += (u - d / 2) * 90 * Math.sign(dreh || 1) * (pose === 'rennt' ? 2 : 1); // wer geht, kommt auch voran
  if (z.ding === 'regenschirm' && k.film.zeit === 'regen' && !l.sitzt && !DRINNEN.has(k.film.ort)) pose = 'beschirmt'; // im Regen hält man ihn über sich
  if (['geht', 'rennt', 'schleicht'].includes(pose) && ['nah', 'ganznah'].includes(k.blick) && !l.geht) x = l.x + (x - l.x) * 0.15; // im Nahbild bleibt das Gesicht im Bild
  if (l.reitet) { x += rittX(k, t); y += rittY(k, t); }
  if (pose === 'klettert') { const o = s.g; o.save(); s.boden(l.x, l.y, 90); s.schlauch(linie([l.x, l.y - 2200], [l.x + 6 * Math.sin(t * 2), l.y - 20]), 15, '#b98a4e'); o.restore(); }
  const spricht = (l.redet || k.leute.length === 1) && k.zitat.some(([a, b]) => t >= a && t <= b) ? 1 : 0;
  if (k.ruck && !l.sitzt && (l.wer === k.film.auf || k.leute.length === 1)) y -= 16 * k.ruck; // beim betonten Wort hüpft die Figur kurz mit
  const bewegt = ['geht', 'rennt', 'schleicht'].includes(pose), blick = l.blick || (z.schaut === 'kamera' ? [0, 0] : null);
  if (l.hocker && !bewegt) { s.boden(x, y, 150); const innen = DRINNEN.has(k.film.ort); innen ? (s.form(eck(x - 112, y - 150, 224, 150, 10), '#a8743f', 1.2), s.form(eck(x - 88, y - 126, 176, 102, 6), '#8f6034', 0.7)) : s.form(kurve([[x - 138, y], [x - 128, y - 84], [x - 74, y - 148], [x + 30, y - 158], [x + 112, y - 112], [x + 140, y - 30], [x + 128, y + 4], [x, y + 12]], true), '#9a9aa4', 1.2); }
  maleFigur(s, l.f, { pose, gefuehl: z.gefuehl, dreh, blick, redet: spricht, t, u: uu, sitzt: bewegt ? 0 : l.sitzt, ruecken: l.ruecken, ohneBoden: l.sitzt || pose === 'schwimmt' || pose === 'klettert', ding: z.ding ? (st, dx, dy, gr, w) => maleDing(st, z.ding, dx, dy, 0.62 * gr * inHand(z.ding), w, { text: z.dingText, t, kopf: kopfVon(plan, z.dingKopf), kaputt: z.kaputt, klingelt: z.klingelt, farbe: z.dingFarbe, offen: pose === 'beschirmt' }) : null }, x, y, 1, l.nr);
  if (pose === 'schwimmt') { // Wasser vor der Figur: nur Kopf, Schultern und Arme schauen heraus
    const n = ['nacht', 'abend'].includes(k.film.zeit), wy = y - 262, f = n ? '#1d4a78' : '#3f9fd0', welle = (h, v, a) => pfad(p => { p.moveTo(-2600, h); for (let i = 0; i <= 52; i++) p.lineTo(-2600 + i * 100, h + a * Math.sin(i * 1.9 + t * v)); p.lineTo(2600, h + 2600); p.lineTo(-2600, h + 2600); p.closePath(); }); s.form(welle(wy, 2.6, 9), f, 0.9); s.g.save(); s.g.globalAlpha = 0.5; s.g.fillStyle = n ? '#173c64' : '#2f86b8'; s.g.fill(welle(wy + 120, 2, 12)); s.g.fill(welle(wy + 330, 1.7, 14)); s.g.restore(); for (const [q, b2] of [[0, 150], [1, 205]]) { s.g.save(); s.g.globalAlpha = 0.75 - 0.25 * q; s.g.strokeStyle = '#ffffff'; s.g.lineWidth = 9; s.g.beginPath(); s.g.ellipse(x, wy + 16 + 14 * q, b2 + 12 * Math.sin(t * 3 + q), 20 + 9 * q, 0, 0.15, Math.PI - 0.15); s.g.stroke(); s.g.restore(); } }
  l.jetzt = [x, y + kopfHoch(l.f, bewegt ? 0 : l.sitzt)]; if (plan.messe) { const m = s.g.getTransform(), [a, b] = l.jetzt; plan.messe.push({ wer: l.wer, x: m.a * a + m.c * b + m.e, y: m.b * a + m.d * b + m.f, r: 95 * m.a }); }
}

const imDunkeln = new WeakMap(), dunkler = f => { if (!imDunkeln.has(f)) imDunkeln.set(f, { ...f, ...Object.fromEntries(['haut', 'farbe', 'farbe2', 'haarfarbe', 'hose', 'hutfarbe'].filter(k => f[k]).map(k => [k, ton(f[k], -0.45)])) }); return imDunkeln.get(f); }; // wer nah vor der Kamera steht, steht im Schatten
// Zeichen neben dem Kopf und Licht hinter der Figur
export function zeichenAmKopf(s, l, art, u) {
  if (!l?.jetzt) return; const [x, y] = l.jetzt, d = -Math.sign(l.dreh || 1), p = feder(u / 0.3), g = s.g; if (u < 0) return;
  if (art === 'frage' || art === 'ausruf') s.bei(x + d * -150, y - 120, p, () => s.text(art === 'frage' ? '?' : '!', 0, 0, 170, art === 'frage' ? '#ffd83d' : '#ff4a3d', { font: 'WvaKomik', dicke: 400, rand: 22 }), d * -0.16 + 0.05 * Math.sin(u * 5));
  else if (art === 'herz') for (let i = 0; i < 4; i++) { const q = (u * 0.55 + i * 0.25) % 1; g.globalAlpha = Math.min(1, 3 * (1 - q)); s.form(herzPfad(x + (streu(i + 3) - 0.5) * 230 + 14 * Math.sin(u * 4 + i), y - 90 - 210 * q, 20 + 12 * streu(i)), '#ff5470', 0.7); g.globalAlpha = 1; }
  else if (art === 'zorn') s.bei(x + d * -104, y - 92, p * (1 + 0.1 * Math.sin(u * 14)), () => { for (let i = 0; i < 4; i++) { s.g.save(); s.g.rotate(i * Math.PI / 2); s.strich(pfad(q => { q.moveTo(12, 34); q.quadraticCurveTo(12, 12, 34, 12); }), 1.6, '#e5332a'); s.g.restore(); } });
  else if (art === 'zzz') for (let i = 0; i < 3; i++) { const q = (u * 0.4 + i / 3) % 1; g.globalAlpha = Math.sin(q * Math.PI); s.text('z', x + 90 + 90 * q, y - 90 - 170 * q, 60 + 50 * q, '#ffffff', { font: 'WvaKomik', dicke: 400, rand: 12 }); g.globalAlpha = 1; }
  else if (art === 'idee') s.bei(x, y - 230, p, () => { g.fillStyle = 'rgba(255,226,120,.35)'; g.beginPath(); g.arc(0, 0, 96 + 6 * Math.sin(u * 6), 0, 7); g.fill(); s.form(pfad(q => { q.arc(0, 0, 46, 2.2, 0.94); q.lineTo(20, 62); q.lineTo(-20, 62); q.closePath(); }), '#ffe066', 0.9); s.form(eck(-20, 62, 40, 22, 5), '#8f979d', 0.8); });
}
function strahlen(g, x, y, t, farbe = '255,214,110') { g.save(); g.translate(x, y); g.rotate(t * 0.12); const v = g.createRadialGradient(0, 0, 60, 0, 0, 1100); v.addColorStop(0, `rgba(${farbe},.75)`); v.addColorStop(1, `rgba(${farbe},0)`); g.fillStyle = v; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; g.moveTo(0, 0); g.lineTo(Math.cos(a) * 1500, Math.sin(a) * 1500); g.lineTo(Math.cos(a + 0.19) * 1500, Math.sin(a + 0.19) * 1500); } g.fill(); g.restore(); }
export function linienKranz(g, u, farbe = 'rgba(12,8,20,.86)') { const n = Math.floor(u * 12); g.fillStyle = farbe; g.beginPath(); for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283 + streu(i + n * 0.37) * 0.07, r = 760 + 260 * streu(i * 1.3 + n), b = 0.012 + 0.03 * streu(i * 2.1 + n); g.moveTo(540 + Math.cos(a) * r * 0.72, 860 + Math.sin(a) * r); g.lineTo(540 + Math.cos(a - b) * 1700, 860 + Math.sin(a - b) * 1700); g.lineTo(540 + Math.cos(a + b) * 1700, 860 + Math.sin(a + b) * 1700); } g.fill(); }

// ----- Großaufnahme eines Dings: flach auf dem Tisch oder in der Hand vor dem unscharfen Raum
function detail(g, s, k, t, plan) {
  const f = k.film, u = t - k.start, name = f.ding, liegt = f.liegt ?? FLACH.has(name), l = k.leute[0], p = aus(u / 0.35), fahrt = 1 + 0.05 * sanft(u / Math.max(0.1, k.ende - k.start)), dunkel = ['nacht', 'abend'].includes(f.zeit);
  if (plan.look.leer) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); } else if (liegt) {
    const holz = f.tischFarbe || (dunkel ? '#5c4032' : '#a87850'); g.fillStyle = holz; g.fillRect(0, 0, W, H); for (let i = -1; i < 6; i++) { s.strich(linie([-40, i * 380 + 90], [W + 40, i * 380 + 40]), 0.8, ton(holz, -0.35)); for (let j = 0; j < 3; j++) s.strich(pfad(q => { const y = i * 380 + 150 + j * 90, x = 1080 * streu(i * 3 + j); q.moveTo(x - 260, y); q.quadraticCurveTo(x, y - 18, x + 260, y - 8); }), 0.45, ton(holz, -0.18)); }
    const v = g.createRadialGradient(540, 760, 200, 540, 860, 1250); v.addColorStop(0, 'rgba(255,240,205,.32)'); v.addColorStop(0.5, 'rgba(20,10,20,0)'); v.addColorStop(1, 'rgba(20,10,20,.6)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  } else { const c = unscharf(k, plan); g.drawImage(c, 0, 0, c.width, c.height, -40, -40, W + 80, H + 80); }
  g.save(); g.translate(540, 800); g.scale(fahrt, fahrt); g.translate(-540, -800);
  const gr = (f.dingGr || (liegt ? 4.1 : 4)), x = 540 + (1 - p) * 60, y = 800 + (1 - p) * 90, dreh = (f.dingDreh ?? (liegt ? -0.07 : 0)) + (1 - p) * 0.08, wackelt = f.klingelt ? 0.03 * Math.sin(t * 44) : 0, kaputt = f.kaputt === 'dann' ? u > 0.55 : f.kaputt, fall = f.faellt && u < 0.45 ? -900 * (1 - (u / 0.45) ** 2) : 0;
  const male = () => { if (liegt) { g.save(); g.shadowColor = 'rgba(10,4,14,.5)'; g.shadowBlur = 30; g.shadowOffsetY = 18; g.fillStyle = 'rgba(10,4,14,.01)'; g.fillRect(0, 0, 1, 1); g.restore(); } maleDing(plan.look.riss && !f.dingText ? rissStift(s) : s, name, x, y + fall, gr, dreh + wackelt, { text: f.dingText, t, kopf: kopfVon(plan, f.dingKopf), kaputt, klingelt: f.klingelt, farbe: f.dingFarbe }); };
  const armel = plan.look.riss ? '#050303' : l ? l.f.farbe : '#4c5a78', hautf = plan.look.riss ? '#050303' : plan.look.handFarbe || l?.f.haut || '#fff', hand = (x1, y1, x2, y2, b = 120) => { s.schlauch(linie([x1, y1], [mische(x1, x2, 0.9), mische(y1, y2, 0.9)]), b, armel); s.form(rund(x2, y2, b * 0.62, b * 0.55, 0.3), hautf, 1.3); };
  if (f.hand === false || (liegt && !f.hand)) { if (liegt && l && f.finger) { male(); const zx = 640, zy = 900; s.schlauch(linie([1180, 1700], [zx + 130, zy + 190]), 130, armel); s.schlauch(linie([zx + 70, zy + 110], [zx, zy]), 34, hautf); s.form(rund(zx + 110, zy + 160, 78, 70), hautf, 1.3); } else male(); }
  else if (liegt) { male(); hand(1200, 1760, f.dingText ? 850 : 810, (f.dingText ? 1190 : 1030) + 6 * Math.sin(t * 3)); }
  else { const hy = 800 + gr * 78; g.fillStyle = armel; hand(860, 2050, 600, hy + 30, 150); male(); for (let i = 0; i < 3; i++) s.form(rund(540 + gr * 26 + 8, hy - 60 + i * 46, 46, 25, -0.1), hautf, 1.1); }
  g.restore();
}
function unscharf(k, plan) { if (k.weich) return k.weich; const c = flaeche(90, 160), g = c.getContext('2d'); g.scale(90 / W, 160 / H); g.save(); g.translate(540, 900); g.scale(1.9, 1.9); g.translate(60, 560); const s = stift(g, plan.look), o = oVon(k, k.start, plan); k.stift = s; k.ort.hinten(s, o); k.ort.lebt?.(s, o); k.stift = null; g.restore(); g.fillStyle = 'rgba(16,10,26,.28)'; g.fillRect(0, 0, W, H); const d = flaeche(360, 640), h = d.getContext('2d'); h.filter = 'blur(7px)'; h.imageSmoothingQuality = 'high'; h.drawImage(c, -10, -18, 380, 676); return (k.weich = d); }

// ----- Landkarte von oben: ein Weg wächst von A nach B
function landkarte(g, s, k, t, plan) {
  const m = k.film.karte || {}, u = t - k.start, d = k.ende - k.start, saat = plan.saat + k.nr, nacht = ['nacht', 'abend'].includes(k.film.zeit), gras = nacht ? '#3d5048' : '#a9bf86', strasse = nacht ? '#59606e' : '#efe6d0'; g.fillStyle = gras; g.fillRect(0, 0, W, H);
  g.save(); const q = 1.04 + 0.08 * sanft(u / d); g.translate(540, 850); g.scale(q, q); g.rotate(-0.05); g.translate(-540, -850);
  s.form(kurve([[-200, 1500], [140, 1360], [420, 1560], [800, 1390], [1300, 1520], [1300, 1730], [800, 1600], [420, 1770], [140, 1570], [-200, 1720]], true), nacht ? '#2b4a6b' : '#7db8d4', 0.9);
  const H1 = [260, 700, 1130], V1 = [170, 560, 930]; for (const y of H1) { s.strich(linie([-200, y], [1300, y]), 0, strasse); g.lineWidth = 78; g.strokeStyle = plan.look.linienFarbe; g.stroke(linie([-200, y], [1300, y])); } for (const x of V1) { g.lineWidth = 78; g.stroke(linie([x, -200], [x, 1350])); } g.strokeStyle = strasse; g.lineWidth = 66; for (const y of H1) g.stroke(linie([-200, y], [1300, y])); for (const x of V1) g.stroke(linie([x, -200], [x, 1350]));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let n = 0; n < 4; n++) { const a = [-200, ...V1, 1300], b = [-200, ...H1, 1360], bx = a[i] + 60, by = b[j] + 60, bw = (a[i + 1] - a[i] - 110) / 2, bh = (b[j + 1] - b[j] - 110) / 2, z = streu(saat + i * 17 + j * 5 + n), x = bx + (n % 2) * bw, y = by + (n >> 1) * bh; if (z < 0.22) { s.form(rund(x + bw / 2, y + bh / 2, Math.min(bw, bh) * 0.36), nacht ? '#3f6b4f' : '#6f9d57', 0.8); continue; } const f = ['#c96a4f', '#d9b36a', '#8f9dab', '#b98a72', '#e0d2ae'][Math.floor(z * 97) % 5], ff = nacht ? ton(f, -0.4) : f; s.form(eck(x + 8, y + 8, bw - 22, bh - 22, 4), ff, 0.9); s.strich(linie([x + 8, y + bh / 2 - 3], [x + bw - 14, y + bh / 2 - 3]), 0.6); }
  const pk = [[V1[0], 1290], [V1[0], H1[2]], [V1[1], H1[2]], [V1[1], H1[1]], [V1[2], H1[1]], [V1[2], H1[0] + 40]], laengen = pk.slice(1).map((p, i) => Math.hypot(p[0] - pk[i][0], p[1] - pk[i][1])), ganz = laengen.reduce((a, b) => a + b, 0); let rest = ganz * sanft((u - 0.25) / Math.max(0.6, d - 0.9)); const weg = [pk[0]]; for (let i = 0; i < laengen.length && rest > 0; i++) { const p = Math.min(1, rest / laengen[i]); weg.push([mische(pk[i][0], pk[i + 1][0], p), mische(pk[i][1], pk[i + 1][1], p)]); rest -= laengen[i]; }
  g.save(); g.setLineDash([34, 30]); g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 30; g.stroke(linie(...weg)); g.strokeStyle = '#e5332a'; g.lineWidth = 19; g.stroke(linie(...weg)); g.restore();
  const nadel = (x, y, f, txt, p) => p > 0 && s.bei(x, y, feder(p), () => { s.form(pfad(c => { c.moveTo(0, 0); c.quadraticCurveTo(-62, -80, -62, -128); c.arc(0, -128, 62, Math.PI, 0); c.quadraticCurveTo(62, -80, 0, 0); c.closePath(); }), f, 1.1, [-62, -190, 124, 190]); s.form(rund(0, -128, 25), '#fff', 0.8); if (txt) { g.font = '800 46px WvaFilm, sans-serif'; const b = Math.min(480, g.measureText(txt).width + 44); s.form(eck(-b / 2, 18, b, 74, 12), '#fff', 0.9); s.text(txt, 0, 57, 46, '#17141c', { max: b - 24 }); } });
  nadel(...pk[0], '#2f6fd0', m.von, (u - 0.05) / 0.3); nadel(...pk.at(-1), '#e5332a', m.nach, (u - d * 0.5) / 0.3); const l = k.leute[0]; if (l) { const [x, y] = weg.at(-1); s.bei(x, y - 40, 0.62, () => { s.form(rund(0, 0, 136), '#ffffff', 1.4); maleKopf(s, l.f, { gefuehl: l.gefuehl, dreh: 0.2, t, u: 9 }, 0); }); }
  g.restore(); if (m.text) tafel(s, 540, 330, m.text, u);
}
// Weißes Schild mit einer Zeile, zum Beispiel „14 miles"
export function tafel(s, x, y, text, u, farbe = '#ffffff', tinte = '#17141c') { const g = s.g, p = feder((u - 0.2) / 0.3); if (p <= 0) return; s.bei(x, y, p, () => { g.font = '800 84px WvaFilm, sans-serif'; const b = Math.min(960, g.measureText(text).width + 90); s.form(eck(-b / 2, -74, b, 148, 22), farbe, 1.2); s.text(text, 0, 6, 84, tinte, { max: b - 50 }); }, -0.025); }
export function uhrtafel(s, text, u) { const p = aus(u / 0.25), g = s.g; s.bei(540, 330, p, () => { g.font = '700 120px WvaOswald, sans-serif'; const b = g.measureText(text).width + 100; s.form(eck(-b / 2, -92, b, 184, 20), '#15131b', 1.4); s.form(eck(-b / 2 + 14, -78, b - 28, 156, 12), '#23202b', 0.5); s.text(text, 0, 8, 120, '#ff4a3a', { font: 'WvaOswald', dicke: 700 }); }); }
export function regelschild(s, text, u, titel) { const g = s.g, p = feder(u / 0.34), rot = -0.03 + 0.012 * Math.sin(u * 2); s.bei(540, 420, p, () => { g.font = '700 72px WvaOswald, sans-serif'; const w = text.split(' '), z = ['']; for (const x of w) { if (z.at(-1) && g.measureText(`${z.at(-1)} ${x}`).width > 700) z.push(x); else z[z.length - 1] += (z.at(-1) ? ' ' : '') + x; } const h = z.length * 88 + (titel ? 210 : 100); for (const d of [-260, 260]) s.strich(linie([d, -h / 2], [d * 0.9, -700]), 1.2, '#2a211d'); s.form(eck(-430, -h / 2, 860, h, 14), '#f0e3c4', 1.6, [-430, -h / 2, 860, h]); s.strich(eck(-408, -h / 2 + 22, 816, h - 44, 8), 0.6, '#a33327'); if (titel) s.text(titel, 0, -h / 2 + 92, 96, '#b3261c', { font: 'WvaOswald', dicke: 700, max: 760 }); z.forEach((x, i) => s.text(x, 0, -h / 2 + (titel ? 188 : 94) + i * 88, 72, '#241a18', { font: 'WvaOswald', dicke: 700, max: 780 })); }, rot); }

// ----- Geteiltes Bild: jede Figur in ihrem Feld
function geteilt(g, s, k, t, plan) {
  const teile = k.film.teile || k.leute.map(l => ({ leute: [l] })), n = Math.min(3, teile.length), u = t - k.start;
  for (let i = 0; i < n; i++) {
    const p = aus((u - i * 0.16) / 0.3), y0 = i * H / n, y1 = (i + 1) * H / n, k0 = i ? 46 : 0, k1 = i < n - 1 ? 46 : 0, feld = vieleck([0, y0 + k0], [W, y0 - k0], [W, y1 - k1], [0, y1 + k1]); g.save(); g.translate((i % 2 ? 1 : -1) * W * (1 - p), 0); g.save(); g.clip(feld); const te = teile[i], q = { ...k, film: { ...k.film, ...te }, ort: ORTE[te.ort || k.film.ort] || ORTE.leer }; q.leute = te.leute?.[0]?.f ? te.leute : stelleAuf(q.film, plan.figuren);
    const l = q.leute[0], c = l ? { x: l.x, y: l.y + kopfHoch(l.f, l.sitzt) + (te.text ? -30 : 90), z: n === 2 ? 1.75 : 1.5 } : { x: 0, y: -480, z: 0.8 }; g.translate(W / 2, (y0 + y1) / 2); g.scale(c.z * (1 + 0.03 * u), c.z * (1 + 0.03 * u)); g.translate(-c.x, -c.y); const o = oVon(q, t, plan); if (te.farbe) o.farbe = te.farbe; q.stift = s; q.ort.hinten(s, o); q.ort.lebt?.(s, o); for (const l2 of q.leute) person(s, q, l2, t, plan); q.ort.vorn?.(s, o); g.restore(); if (te.text) tafel(s, 540, y0 + (i ? 190 : 250), te.text, u - i * 0.16, i % 2 ? '#d8344a' : '#2f7fd6', '#ffffff'); if (i < n - 1) { g.strokeStyle = '#fff'; g.lineWidth = 16; g.stroke(linie([0, y1 + k1], [W, y1 - k1])); } g.restore();
  }
}

// ---------- Eine Einstellung
function einstellung(g, k, t, plan) {
  const s = stift(g, plan.look), f = k.film, u = t - k.start, d = k.ende - k.start, p = sanft(u / d), blick = k.blick, zeit = f.zeit || 'tag'; k.stift = s;
  if (blick === 'wesen' && f.augen) { augenBild(g, t, t - k.s.start, f.augen); return; }
  if (blick === 'detail' && dingDa(f.ding)) detail(g, s, k, t, plan); else if (blick === 'luft') maleAussen(g, s, k, t, plan); else if (blick === 'karte') landkarte(g, s, k, t, plan); else if (blick === 'geteilt') geteilt(g, s, k, t, plan); else if (blick === 'welt') weltkarte(g, s, k, t, plan); else if (blick === 'portraet') portraets(g, s, k, t, plan);
  else {
    const wort = k.s.woerter.find(w => w.betont && t >= w.start && t < w.start + 0.5 && w.start > k.start + 0.25), ruck = wort ? Math.sin(Math.PI * klemm((t - wort.start) / 0.5, 0, 1)) : 0; k.ruck = ruck; const stoss = 1 + 0.045 * (1 - aus(u / 0.22)) + 0.022 * ruck, c = { x: mische(k.von.x, k.bis.x, p), y: mische(k.von.y, k.bis.y, p), z: mische(k.von.z, k.bis.z, p) * stoss }, wackel = f.wackelt || k.leute.some(l => l.gefuehl === 'schock') && u < 0.5 ? 9 * (f.wackelt ? 1 : 1 - u / 0.5) : 0; const { c: kc, r } = kulisse(k, plan), o = oVon(k, t, plan); k.stift = s;
    g.save(); if (wackel) g.translate(wackel * Math.sin(t * 61), wackel * Math.cos(t * 53)); stelle(g, c); g.drawImage(kc, r[0], r[1], r[2] - r[0], r[3] - r[1]); k.ort.lebt?.(s, o); if (f.flugzeuge || f.flak || f.blaetter) luftkampf(s, f, t - k.s.start, k.s.ende - k.s.start, t, kopfZeichner(k, plan, t)); if (f.fallschirme) schirme(s, k, t, plan); if (f.menge && !['auto', 'aufzug', 'flugzeug', 'zug', 'meer'].includes(f.ort)) menge(s, k, t, plan);
    const haupt = k.leute.find(l => l.wer === f.auf) || k.leute.find(l => l.redet) || k.leute[0]; if (f.effekt === 'strahlen' && haupt) strahlen(g, haupt.x, haupt.y - 420, t);
    const hinten = k.ort.mitte ? k.leute.filter(l => l.x === k.ort.plaetze[0][0] && l.y === k.ort.plaetze[0][1]) : [], vorn = k.leute.filter(l => !hinten.includes(l)).sort((a, b) => a.y - b.y); if (blick === 'schulter' && vorn.length > 1) vorn.splice(0, 9, haupt);
    if (f.sturz) { const v = t - k.s.start, q = klemm((v - 0.15) / 0.62, 0, 1), n = v - 0.77, w = 0.72 * q * q * q - (n > 0 ? 0.07 * Math.exp(-n * 6) * Math.abs(Math.sin(n * 13)) : 0); s.bei(450, -165, 1, () => baum(s, 0, 0, 1.6, '#4f8a46'), -w); if (n > 0) for (let i = 0; i < 14; i++) { const z = streu(i * 1.7), y = Math.min(20, -620 + 660 * n * n * (0.7 + z)); s.bei(-160 + 520 * streu(i + 4) + (z - 0.5) * 260 * n, y, 0.9, () => s.form(rund(0, 0, 17, 9), ['#4f8a46', '#7fae58'][i % 2], 0.5), n * 5 * z + i); } }
    if (f.wagen && WAGEN_ORTE.has(f.ort)) { const q = 1 - aus((t - k.s.start) / 0.9), nachher = k.s.start < k.start - 0.05; wagen(s, ((haupt?.x ?? -1) > 0 ? -190 : 200) + (nachher ? 0 : 900 * q), -52, f.wagen, { k: 1.3, d: -1, t, licht: zeit === 'nacht' || zeit === 'abend' }); }
    const sw = k.wesen?.length && (plan.look.riss ? rissStift(s) : s), amBoden = hinten => { for (const e of f.amBoden || []) { if (!!(e.mitte && sw || e.unter || e.ding === 'klavier' && k.leute.length > 1) !== hinten) continue; if (e.unter) { const gr = amBodenHoehe(e.ding) * 345 / 204 || 0.9; if (!f.reitflug) s.boden(haupt.x + rittX(k, t), haupt.bodenY, 200); s.g.save(); s.g.translate(haupt.x + rittX(k, t), haupt.bodenY + rittY(k, t) + 6 - 102 * gr * bildMass(e.ding)[1]); if ((haupt.dreh < 0) !== !!e.kehrt) s.g.scale(-1, 1); if (e.quer) s.g.translate(0, 60); maleDing(s, e.ding, 0, 0, e.quer ? 1.9 : gr, e.quer ? -1.42 : 0, { t, farbe: e.farbe }); s.g.restore(); continue; } const h = amBodenHoehe(e.ding), gr = h ? h * 345 / 204 : e.gr || 0.72, seite = hinten && e.mitte ? -150 - h * 60 : e.mitte ? 0.01 : e.x || ((haupt?.x ?? 0) > 0 ? -1 : 1) * (h ? 150 + h * 172 * bildMass(e.ding)[0] : 230); maleDing(s, e.ding, (haupt?.x ?? 0) + seite, (haupt?.y ?? 40) - (hinten ? 60 : 0) + (h ? 6 - 102 * gr * bildMass(e.ding)[1] : -62), gr, 0, { t, farbe: e.farbe }); } }; if (f.fern) { const e = f.fern, b = bildMass(e.ding), gr = e.h * 345 / 204 * 0.42, x = haupt && Math.abs(haupt.x) < 400 ? (haupt.x > 0 ? -1 : 1) * 210 : 0; maleDing(s, e.ding, x * (e.oben ? 0.45 : 1) + (e.oben ? (t - k.s.start) * 40 - 60 : 0), (e.oben ? -640 - 12 * Math.sin(t * 1.6) : -150) - 100 * gr * b[1], gr, 0, { t }); } amBoden(true); if (sw) maleAlleWesen(sw, k, t, true); for (const l of hinten) person(s, k, l, t, plan); k.ort.mitte?.(s, o); for (const l of vorn) person(s, k, l, t, plan); if (sw) maleAlleWesen(sw, k, t, false); amBoden(false); const sv = plan.look.riss ? rissStift(s) : s; k.ort.vorn?.(sv, o);
    if (k.ort.tisch) for (const e of [f.aufTisch || []].flat()) { const [tx, ty] = k.ort.tisch; maleDing(sv, e.ding, tx + (e.x || 0), ty - 50 * (e.gr || 0.56) - 6, e.gr || 0.56, 0, { text: e.text, t, kopf: kopfVon(plan, e.kopf), kaputt: e.kaputt, farbe: e.farbe }); }
    if (f.effekt && f.effekt !== 'strahlen') zeichenAmKopf(s, haupt, f.effekt, t - k.s.start - 0.25); for (const l of k.leute) if (l.effekt) zeichenAmKopf(s, l, l.effekt, t - k.s.start - 0.25); g.restore();
    if (blick === 'schulter' && k.leute.length > 1) { const l = k.leute.find(x => x !== haupt), seite = Math.sign(l.x - haupt.x) || 1; g.save(); g.translate(540 + seite * 330, 1990 + 26 * p); maleFigur(s, dunkler(l.f), { pose: 'steht', gefuehl: 'neutral', dreh: 0, t, u: 9, ruecken: true, ohneBoden: true }, 0, 0, 2.15, 3); g.restore(); }
  }
  // Licht: Tageszeit, Erinnerung, Ränder
  if (plan.look.ohneLicht || blick === 'luft') { /* Tafel und Bauplan kennen keine Tageszeit */ } else if (zeit === 'nacht' || zeit === 'abend') { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = zeit === 'nacht' ? (DRINNEN.has(f.ort) || blick === 'detail' ? '#c3c8ea' : '#aab4e6') : '#f6dad2'; g.fillRect(0, 0, W, H); g.restore(); }
  if (f.farbe2 === 'erinnerung' || f.erinnerung) { g.save(); g.globalCompositeOperation = 'color'; g.fillStyle = 'rgba(176,128,74,.86)'; g.fillRect(0, 0, W, H); g.restore(); const v = g.createRadialGradient(540, 860, 520, 540, 860, 1120); v.addColorStop(0, 'rgba(255,240,214,0)'); v.addColorStop(1, 'rgba(255,240,214,.62)'); g.fillStyle = v; g.fillRect(0, 0, W, H); }
  else rand(g, plan.look.vignette * (blick === 'karte' ? 0.4 : 1));
  stimmung(g, f, blick, t, t - k.s.start);
  if (f.optik) optik(g, s, f.optik, t - k.s.start, k.s.ende - k.s.start); if (f.blende) { const a = 1 - sanft((t - k.s.start) / 0.7); if (a > 0.01) { g.fillStyle = `rgba(6,5,10,${a})`; g.fillRect(0, 0, W, H); } }
  if (f.datum) datumstafel(s, f.datum, t - k.s.start); if (f.quelle) quelle(s, f.quelle, t - k.s.start); if (f.effekt === 'schreck') linienKranz(g, u); if (f.zeitText) uhrtafel(s, f.zeitText, t - k.s.start); if (f.schildText) regelschild(s, f.schildText, t - k.s.start - 0.1, f.schildTitel); if (f.tafelText) tafel(s, 540, 330, f.tafelText, t - k.s.start);
}
// Kopf des Piloten unter der Haube, wenn das Flugzeug von der Seite zu sehen ist
const kopfZeichner = (k, plan, t) => Object.fromEntries((k.film.flugzeuge || []).filter(e => e.wer && plan.figuren[e.wer]).map(e => [e.wer, (s, x, y) => { s.g.save(); s.g.translate(x, y); s.g.scale(0.26, 0.26); maleKopf(s, plan.figuren[e.wer], { gefuehl: e.gefuehl || 'neutral', dreh: e.schaut ?? 0.5, t, u: 9 }, 0); s.g.restore(); }]));
// Menschen am Fallschirm, langsam sinkend. film.fallschirme = [{ wer, x, y, gr }]
function schirme(s, k, t, plan) { const u = t - k.s.start; k.film.fallschirme.forEach((e, i) => { const f = plan.figuren[e.wer]; if (!f) return; s.bei((e.x || 0) + 22 * Math.sin(u * 0.9 + i * 2), (e.y || 0) + 46 * u, e.gr || 0.6, () => { for (const x of [-190, -95, 0, 95, 190]) s.strich(linie([x, -930 - (x ? 0 : 6)], [x * 0.18, -395]), 0.55); s.form(pfad(p => { p.moveTo(-250, -900); p.bezierCurveTo(-250, -1210, 250, -1210, 250, -900); for (let j = 0; j < 5; j++) p.quadraticCurveTo(200 - j * 100, -960, 150 - j * 100, -900); p.closePath(); }), '#ece6d4', 1.1, [-250, -1130, 500, 230]); for (const x of [-140, 0, 140]) s.strich(pfad(p => { p.moveTo(x, -925); p.quadraticCurveTo(x * 0.95, -1060, 0, -1132); }), 0.5); maleFigur(s, f, { pose: 'haende', gefuehl: e.gefuehl || 'angst', dreh: i % 2 ? -0.4 : 0.4, t, u: 9, ohneBoden: true }, 0, 0, 1, i); }, 0.05 * Math.sin(u * 0.9 + i * 2)); }); }
let randBild = null, randStark = 0;
function rand(g, a) { if (!randBild || randStark !== a) { randBild = flaeche(135, 240); randStark = a; const h = randBild.getContext('2d'); h.scale(1 / 8, 1 / 8); const v = h.createRadialGradient(540, 860, 480, 540, 900, 1260); v.addColorStop(0, 'rgba(8,4,16,0)'); v.addColorStop(1, `rgba(8,4,16,${a})`); h.fillStyle = v; h.fillRect(0, 0, W, H); } g.drawImage(randBild, 0, 0, W, H); }
// Leute im Hintergrund, etwas blasser
function menge(s, k, t, plan) { const g = s.g, n = k.film.menge === true ? 6 : k.film.menge; k.masse ||= Array.from({ length: n }, (_, i) => { const f = erfinde(plan.saat + 90 + i * 3.7, gruppenFigur(k.film, i)); if (k.film.mengeBeruf === 'soldat' && k.film.mengeFarbe) { f.farbe = f.hutfarbe = k.film.mengeFarbe; f.hose = k.film.mengeFarbe; } f.haut = plan.look.haut === 'weiss' ? '#f3f1ee' : HAUT[plan.look.haut][i % HAUT[plan.look.haut].length]; return f; }); g.save(); g.globalAlpha = 1; k.masse.forEach((f, i) => maleFigur(s, f, { pose: k.film.mengePose || 'steht', gefuehl: k.film.mengeGefuehl || 'neutral', ding: k.film.mengeDing ? (st, dx, dy, gr, w) => maleDing(st, k.film.mengeDing, dx, dy, 0.62 * gr * inHand(k.film.mengeDing), w, { t }) : undefined, dreh: i < n / 2 ? 0.5 : -0.5, t: k.film.mengePose ? t + i * 0.37 : t, u: k.film.mengePose ? Math.max(0, t - k.s.start - 0.05 * i) : 9 }, (n < 5 ? -170 * (n - 1) + (i >= n / 2 ? 110 : -110) : -520) + i * (n < 5 ? 340 : 1040 / (n - 1)), -96 - 26 * (i % 2), 0.84, i)); g.restore(); }

export function untertitel(g, s, sz, t, look) {
  if ('letterSpacing' in g) g.letterSpacing = '0.01px'; // schaltet die verschmolzenen Buchstaben ab: aus „fi“ wurde in der Pixelschrift ein unlesbares Zeichen
  const gr = sz.gruppen, i = gr.findLastIndex(x => t >= x.start - 0.03); if (i < 0) return; const x = gr[i]; if (sz.film?.tafelText && x.woerter.map(y => y.text).join(' ') === sz.film.tafelText) return; const p = feder((t - x.start + 0.05) / 0.16), px = look.gross; g.save(); g.translate(540, sz.film?.textHoehe || (sz.film?.blick === 'geteilt' ? 975 : look.hoehe || 1470)); g.scale(0.82 + 0.18 * p, 0.82 + 0.18 * p); if (look.kursiv) g.transform(1, -0.02, -0.1, 1, 0, 0);
  g.font = `${look.dicke} ${px}px ${look.schrift}, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const w = x.woerter.map(y => ({ ...y, text: look.versal ? y.text.toUpperCase() : look.klein ? y.text.toLowerCase() : y.text })), luecke = px * 0.26, breiten = w.map(y => g.measureText(y.text).width), ganz = breiten.reduce((a, b) => a + b, 0) + luecke * (w.length - 1), k = Math.min(1, 960 / ganz); g.scale(k, k);
  for (const farbe of [0, 1]) { let bx = -ganz / 2; w.forEach((y, j) => { if (!farbe && look.versatz) { g.fillStyle = '#2a2730'; g.fillText(y.text, bx + look.versatz, look.versatz); g.strokeStyle = 'rgba(20,18,26,.55)'; g.lineWidth = 8; g.strokeText(y.text, bx, 0); } else if (!farbe) { g.strokeStyle = '#0d0b12'; g.lineWidth = look.rand; g.strokeText(y.text, bx, 0); g.strokeText(y.text, bx, px * 0.06); } else { g.fillStyle = y.betont ? look.betont : '#fff'; g.fillText(y.text, bx, 0); } bx += breiten[j] + luecke; }); } g.restore();
}

// Die Hand, die das Bild mit Stift oder Kuli auf die Fläche malt
function schreibhand(g, m, art) {
  const y = (m * 1.42 - 0.12) * H, x = 540 + 400 * Math.sin(m * 34), k = 1.5; g.save(); g.translate(x, y); g.scale(k, k); g.rotate(0.12 * Math.sin(m * 40)); g.lineJoin = g.lineCap = 'round'; g.shadowColor = 'rgba(20,20,40,.3)'; g.shadowBlur = 26; g.shadowOffsetX = 14; g.shadowOffsetY = 22; const fuell = (p, f, r) => { g.fillStyle = f; g.fill(p); g.shadowColor = 'transparent'; if (r) { g.strokeStyle = r; g.lineWidth = 3; g.stroke(p); } };
  g.save(); g.rotate(-0.62); fuell(eck(-13, -8, 26, 260, 10), art === 'kuli' ? '#2a58c8' : '#1d1e24'); fuell(eck(-13, 34, 26, 20), art === 'kuli' ? '#f4f4f4' : '#d8dade'); g.fillStyle = '#17171c'; g.beginPath(); g.moveTo(-12, 0); g.lineTo(0, -24); g.lineTo(12, 0); g.fill(); g.restore();
  const haut = '#eab892', rand = '#b77f5a'; fuell(new Path2D('M30 96 Q18 60 44 52 Q70 44 96 78 L190 170 L420 420 L300 520 L118 262 Q60 230 44 168 Z'), haut, rand); for (const [a, b] of [[34, 92], [44, 122], [58, 150]]) fuell(new Path2D(`M${a} ${b} q-26 -4 -20 -24 q6 -16 34 -8 l46 18 q10 26 -14 30 z`), haut, rand); fuell(new Path2D('M262 238 L450 420 L620 640 L420 700 L196 324 Z'), '#3a4d72', '#26324c'); g.restore();
}
let alt = null, altFuer = null;
export function zeichneFilm(g, zeit, plan) {
  const st = plan.look.stufen, t = st ? Math.floor(zeit * st + 0.01) / st : zeit;
  const sch = plan.schuesse; let nr = sch.findIndex(k => t < k.ende); if (nr < 0) nr = sch.length - 1; const k = sch[nr], v = sch[nr - 1], dauer = 0.24, p = (t - k.start) / dauer; g.globalAlpha = 1;
  // Neuer Ort: die Kamera reißt herum, das alte Bild fliegt verwischt hinaus
  if (v && k.wischt && p < 1 && nr % 2) {
    if (altFuer !== v) { alt ||= flaeche(W / 2, H / 2); const h = alt.getContext('2d'); h.setTransform(0.5, 0, 0, 0.5, 0, 0); einstellung(h, v, v.ende - 0.01, plan); altFuer = v; } const q = sanft(p), x = -W * q, tempo = 150 * Math.sin(Math.PI * p); neu ||= flaeche(W / 2, H / 2); const h = neu.getContext('2d'); h.setTransform(0.5, 0, 0, 0.5, 0, 0); einstellung(h, k, t, plan);
    for (let i = 0; i < 6; i++) { g.globalAlpha = 1 / (i + 1); const dx = (i / 5 - 0.5) * tempo; g.drawImage(alt, x + dx, 0, W + 2, H); g.drawImage(neu, x + W + dx, 0, W + 2, H); } g.globalAlpha = 1;
  } else einstellung(g, k, t, plan);
  if (k.hell) { g.save(); g.globalCompositeOperation = 'screen'; for (let h = k.hell; h > 0; h--) { g.globalAlpha = Math.min(1, h); g.drawImage(g.canvas, 0, 0, W, H); } g.restore(); }
  if (plan.look.filter && filterDa(plan.look.filter)) { const m = plan.look.malt && (!v || k.wischt) ? klemm((zeit - k.start) / 0.75) : 1; filtere(g, plan.look.filter, t, m); if (m < 1) schreibhand(g, m, plan.look.malt); }
  if (!plan.ohneText) untertitel(g, stift(g, plan.look), k.s, zeit, plan.look);
}
let neu = null;

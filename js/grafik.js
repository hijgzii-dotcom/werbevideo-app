// Gemeinsames für die Unterstile ohne gezeichnete Personen (3D-Bühne, Leucht, Neon, Schlicht):
// welche Symbole und welche Ansicht passen zu welchem Satz, in welchem Kapitel sind wir, und wie steht der Titel im Bild.
import { W, klemm, aus, feder, mische, flaeche } from './bewegung.js';
import { dinge, dingVerneint } from './bildwoerter.js';
import { satzVon, zeichenAus } from './typo.js';
import { wahlAus } from './comic.js';
import { notbilder } from './notbild.js';
import { wischWort } from './effekte.js';
import { bestesBild } from './sinn.js';
import { verschiedene } from './linienbild.js';

export const INTER = 'WvaInter, Inter, Arial, sans-serif';
const EMOJI_BASIS = 'https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/'; // Fluent Emoji 3D von Microsoft, MIT-Lizenz

// Diese Stile zeigen keine Personen. Damit ein Satz über „dich“ nicht leer bleibt, wird aus der Haltung ein Symbol.
const HALTUNG = { erschrickt: '😱', denkt: '🤔', schmerz: '🤕', springt: '🤸', wundert: '🤨', muede: '🥱', schlaeft: '😴', handy: '📱', tanzt: '🕺', geht: '🚶', rennt: '🏃', isst: '😋', trinkt: '🥤', daumen: '👍', schautauf: '👀', jubelt: '🎉', weint: '😢', lacht: '😂', friert: '🥶', schwitzt: '🥵', wuetend: '😡', versteckt: '🫣', stemmt: '🏋️', liest: '📖', schreibt: '✍️', umarmt: '🤗', verneint: '🙅', zuckt: '🤷' };
const ROLLE = { koenig: '👑', forscher: '🔬', arzt: '🩺', sportler: '🤸', baby: '👶', polizist: '🚓', koch: '🍳', astronaut: '🚀' };

const KEIN = /\b(no|not|never|nobody|nothing|without|cannot)\b|n['’]t\b/i; // Das Netz erkennt den Sinn, aber kein Nein: „No message“ findet die Nachricht. Hat die KI ein Bild gesetzt, gilt das.
// Gibt jeder Szene: satz, zeichen, nein, stoesse (Zeitpunkte der betonten Wörter), wahl (A oder B), ansicht, kapitel
export function ansichten(plan) {
  const sz = plan.szenen, sprache = sz.find(s => s.bild?.sprache)?.bild.sprache === 'de' ? 'de' : 'en', benutzt = new Map(); let altes = '', kapitel = 0, seit = 0;
  sz.forEach((s, i) => {
    const b = s.bild, satz = s.satz = satzVon(s), zitat = s.stimme === 'frage' || s.stimme === 'jammern', n = s.woerter.at(-1).satz + 1; s.nr = i; s.sprache = sprache;
    if (!s.woerter.some(w => w.betont)) [...s.woerter].reverse().reduce((a, w) => (a.wort.replace(/[^\p{L}\d]/gu, '').length >= 4 ? a : w)).betont = true;
    s.stoesse = s.woerter.filter((w, k) => w.betont && !s.woerter[k - 1]?.betont).map(w => w.start);
    s.zeichen = zeichenAus(s, satz, sprache); s.nein = !!b?.nein || (s.zeichen.length > 0 && dingVerneint(satz, s.zeichen[0], sprache));
    if (!s.zeichen.length && !zitat) { const e = ROLLE[b?.rolle] || HALTUNG[b?.pose]; if (e) s.zeichen = [e]; }
    // Passt das Bild zum Sinn des ganzen Satzes? Sonst nimmt der Bot ein besseres. Zahlen, Kurven und Vergleiche hat die KI bewusst gesetzt.
    if (s.sinn && !zitat && !['gegen', 'kurve', 'uhr', 'tafeln', 'liste'].includes(b?.art) && s.zeichen[0] !== '📲' && !/^\W*(send|share|tag)\b/i.test(satz) && !(b?.icon && s.zeichen.length && KEIN.test(satz))) { const alt = s.zeichen[0]; s.zeichen = bestesBild(s.zeichen, s.sinn, { benutzt, gewollt: [b?.icon, ...(b?.icons || [])].filter(Boolean), daneben: i ? sz[i - 1].zeichen.slice(0, 1) : [] }); if (s.zeichen[0] !== alt) { s.nein = dingVerneint(satz, s.zeichen[0], sprache); s.klug = true; } }
    if (s.zeichen.length > 1) s.zeichen = verschiedene(s.zeichen); // Kaktus und Wüste sehen als Linie gleich aus: einmal reicht
    if (s.zeichen[0]) { const k = s.zeichen[0].replace(/\uFE0F/g, ''); benutzt.set(k, (benutzt.get(k) || 0) + 1); }
    s.wahl = i >= sz.length - 3 && !zitat ? wahlAus(satz.replace(/\*/g, '')) : null; s.wahlBild = s.wahl?.map(x => dinge(x, sprache)[0]?.icon);
    s.ansicht = zitat ? 'frage' : s.wahl ? 'wahl' : ['zahl', 'jahr'].includes(b?.art) ? 'zahl' : ['kurve', 'uhr'].includes(b?.art) ? b.art : b?.art === 'gegen' && s.zeichen.length > 1 ? 'gegen'
      : s.zeichen.length > 2 || (['kette', 'tafeln', 'liste'].includes(b?.art) && s.zeichen.length > 1) ? 'kette' : s.zeichen.length && s.zeichen[0] !== altes ? 'ding' : 'wort';
    altes = s.ansicht === 'ding' ? s.zeichen[0] : '';
    if (i && seit >= 3 && (sz[i - 1].ansicht === 'frage' || seit >= 5)) { kapitel++; seit = 0; } seit++; s.kapitel = kapitel; // Ein neues Kapitel beginnt nach einer Zuschauerfrage
    s.teile = n;
  });
  ohneLeereBilder(sz, sprache);
  plan.kapitel = kapitel + 1; return plan;
}
// Nur Text im Bild ist ein Stilmittel, aber höchstens ab und zu. Sagt der Satz etwas, das man zeigen kann, bekommt er ein Bild.
// Steht daneben schon ein Bild mit reinem Text (oder eine Zuschauerfrage), nimmt der Bot zur Not das Hauptding des Videos. Zwei Textbilder nacheinander gibt es nicht.
function ohneLeereBilder(sz, sprache) {
  const zahl = new Map(); for (const s of sz) for (const e of s.zeichen) zahl.set(e, (zahl.get(e) || 0) + 1);
  const haupt = [...zahl].filter(([e]) => !['📲', '💬', '👇'].includes(e)).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  sz.forEach((s, i) => {
    if (s.ansicht !== 'wort') return; const v = sz[i - 1], n = sz[i + 1], daneben = [v, n].flatMap(x => (x?.ansicht === 'frage' ? [] : x?.zeichen?.slice(0, 1) || []));
    const frei = l => l.find(e => !daneben.includes(e) && (zahl.get(e) || 0) < 3), text = x => x && ['wort', 'frage'].includes(x.ansicht);
    const e = frei(notbilder(s.satz, sprache)) || (text(v) || text(n) ? frei(s.zeichen) || haupt.find(x => !daneben.includes(x)) : null); if (!e) return;
    s.zeichen = [e]; s.ansicht = 'ding'; s.nein = false; s.not = true; zahl.set(e, (zahl.get(e) || 0) + 1);
  });
}

// ---------- Titel: ganze Zeilen, jedes Wort klappt auf, sobald es gesprochen wird
const FUELL = new Set('a an the to of in on at it is are was were and or but so as by for with from like that this its be der die das den dem des ein eine einen einem einer und oder aber im in an am auf aus bei mit von zu zum zur für wie als es er sie ist sind war sich so nur'.split(' '));
export const istFuell = w => FUELL.has(w.toLowerCase().replace(/[^\p{L}]/gu, ''));
const messer = () => (messer.g ||= flaeche(8, 8).getContext('2d'));
export const textBreite = (s, dicke = 900) => { const g = messer(); g.font = `${dicke} 100px ${INTER}`; return g.measureText(s).width / 100; };
export function setzeTitel(woerter, bMax = 900, hMax = 400, max = 112, dicke = 900) {
  const br = woerter.map(w => textBreite(w.wort, dicke)), leer = 0.25;
  for (let gr = max; ; gr -= 4) {
    const zeilen = [{ w: [], b: 0 }]; woerter.forEach((w, i) => { let z = zeilen.at(-1); if (z.w.length && z.b + (leer + br[i]) * gr > bMax) zeilen.push(z = { w: [], b: 0 }); if (z.w.length) z.b += leer * gr; z.w.push({ ...w, x: z.b, b: br[i] * gr }); z.b += br[i] * gr; });
    if (gr <= 44 || (zeilen.length * gr * 1.12 <= hMax && zeilen.every(z => z.b <= bMax))) return { zeilen, gr, dicke, hoehe: zeilen.length * gr * 1.12 };
  }
}
// mitte = x der Zeilenmitte, y = Oberkante. farben: { text, laut, fuell }, laut darf auch (g, x, breite) => Verlauf sein.
// art: klapp = Buchstaben klappen auf, kipp = Wort kippt aus der Tiefe, steig = Wort steigt hoch, hell = Satz steht grau da und leuchtet mit der Stimme auf
export function maleTitel(g, titel, y, t, farben, { mitte = W / 2, schatten = '', art = 'klapp' } = {}) {
  g.save(); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `${titel.dicke} ${titel.gr}px ${INTER}`; if (schatten) { g.shadowColor = schatten; g.shadowBlur = 26; }
  titel.zeilen.forEach((z, nr) => { for (const w of z.w) {
    const q = (t - w.start + 0.06) / 0.26, basis = y + titel.gr * (0.86 + nr * 1.12), x0 = mitte - z.b / 2 + w.x, laut = typeof farben.laut === 'function' ? farben.laut(g, x0, w.b) : farben.laut;
    if (w.weg && t >= w.weg) { g.fillStyle = w.betont ? laut : farben.fuell && istFuell(w.wort) && art !== 'hell' ? farben.fuell : farben.text; wischWort(g, w, t, x0, basis); continue; }
    if (art === 'hell') { g.globalAlpha = 1; g.fillStyle = farben.fuell; g.fillText(w.wort, x0, basis); if (q > 0) { g.save(); g.globalAlpha *= klemm(q); g.fillStyle = w.betont ? laut : farben.text; if (w.betont && farben.glut) { g.shadowColor = farben.glut; g.shadowBlur = 34; } g.fillText(w.wort, x0, basis); g.restore(); } continue; }
    if (q <= 0) continue; g.fillStyle = w.betont ? laut : farben.fuell && istFuell(w.wort) ? farben.fuell : farben.text;
    if (art !== 'klapp' && q < 1.6) { const p = aus(q); g.save(); g.globalAlpha *= klemm(q * 1.6); if (art === 'steig') g.fillText(w.wort, x0, basis + titel.gr * 0.5 * (1 - p)); else { g.translate(x0 + w.b / 2, basis); g.transform(1, 0, -0.5 * (1 - p), mische(0.35, 1, p), 0, titel.gr * 0.4 * (1 - p)); g.scale(mische(1.3, 1, p), mische(1.3, 1, p)); if (q < 0.7) { g.globalAlpha *= 0.4; for (const d of [-16, 16]) g.fillText(w.wort, -w.b / 2, d * (1 - p) * 2); g.globalAlpha *= 2; } g.fillText(w.wort, -w.b / 2, 0); } g.restore(); continue; }
    if (q >= 1.6) { g.fillText(w.wort, mitte - z.b / 2 + w.x, basis); continue; }
    let x = mitte - z.b / 2 + w.x; for (const [k, b] of [...w.wort].entries()) { const p = klemm(q * 1.5 - k * 0.09), br = g.measureText(b).width; if (p > 0) { g.save(); g.globalAlpha *= klemm(p * 3); g.translate(x, basis - titel.gr * 0.36); g.scale(1, Math.max(0.02, feder(p))); g.fillText(b, 0, titel.gr * 0.36 + 30 * (1 - aus(p))); g.restore(); } x += br; }
  } });
  g.restore();
}

// ---------- 3D-Symbole (fertig gemalte Bilder mit Glanz)
const dateiname = e => [...e].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).join('-');
async function svgBild(text) { const b = new Image(); b.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text.replace(/<svg[^>]*>/, m => m.replace(/\s(width|height)="[^"]*"/g, '').replace('<svg', '<svg width="512" height="512"')))}`; await b.decode(); return b; }
export async function holeBild(zeichen, basis = EMOJI_BASIS, art = 'webp') {
  const voll = dateiname(zeichen), ohne = dateiname(zeichen.replace(/\uFE0F/g, ''));
  for (const n of new Set([voll, `${ohne}-fe0f`, ohne])) try { const r = await fetch(`${basis}${n}.${art}`); if (r.ok) { if (art === 'svg') return await svgBild(await r.text()); return await createImageBitmap(await r.blob()); } } catch { /* nächster Name */ }
  return null;
}
export async function lade3d(zeichen) {
  const bilder = new Map();
  await Promise.all([...new Set(zeichen)].map(async e => {
    const c = flaeche(512, 512), g = c.getContext('2d', { willReadFrequently: true }), b = await holeBild(e);
    if (b) { const f = Math.min(500 / b.width, 500 / b.height); g.drawImage(b, 256 - b.width * f / 2, 256 - b.height * f / 2, b.width * f, b.height * f); } else { g.font = '390px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 256, 275); }
    bilder.set(e, c);
  }));
  return bilder;
}

// Zählt hoch und schreibt Zahlen so, wie man sie im Land schreibt
export function zahlText(s, p) {
  const b = s.bild, jahr = b.art === 'jahr', wert = jahr ? b.jahr : b.wert, x = jahr ? mische(wert - 40, wert, p) : wert * p;
  const geld = jahr ? '' : /^(\$|dollars?|usd)$/i.test(b.einheit || '') ? '$' : /^(€|euros?|eur)$/i.test(b.einheit || '') ? '€' : /^(£|pounds sterling|gbp)$/i.test(b.einheit || '') ? '£' : ''; // „$200“ sagt sofort: Es geht um Geld
  const zahl = (jahr ? String(Math.round(x)) : new Intl.NumberFormat(s.sprache === 'en' ? 'en-US' : 'de-DE', { maximumFractionDigits: 2 }).format(Number.isInteger(wert) ? Math.round(x) : x)) + (b.einheit === '%' ? '%' : ''); return !geld ? zahl : s.sprache === 'en' ? geld + zahl : `${zahl} ${geld}`;
}
export const zaehlzeit = s => Math.max(0.5, (s.stoesse[0] ?? s.start + 0.9) - s.start);
export const faellt = s => s.bild?.form === 'fallend';
// Welche Szene läuft, und wie weit ist der Wechsel zur nächsten? [alte, neue, 0..1], ohne Wechsel sind beide gleich.
export function wechsel(sz, t, vor, nach) {
  let nr = sz.findIndex(s => t < s.ende); if (nr < 0) nr = sz.length - 1; const s = sz[nr], n = sz[nr + 1], v = sz[nr - 1];
  if (n && t > s.ende - vor) return [s, n, klemm((t - n.start + vor) / (vor + nach))]; if (v && t < s.start + nach) return [v, s, klemm((t - s.start + vor) / (vor + nach))]; return [s, s, 0];
}

// Kurze Schilder: das Wort ohne Satzzeichen und der wichtigste Teil des Satzes
export const rein = w => w.replace(/[.,!?…:;"“”„]+$/g, '').replace(/^["“„]+/, '');

const AMENDE = /^(you|your|my|his|her|their|our|we|they|he|she|i|every|no|when|if|than|until|who|which|du|dein\w*|mein\w*|ihr\w*|wir|ich|wenn|dass|jede\w*|kein\w*)$/i; // damit hört kein Schild auf: „three people you“
// Das Schild: die ein bis vier Wörter, um die es im Satz geht
export function schildVon(woerter, max = 24) {
  const b = woerter.findIndex(w => w.betont); let a = b < 0 ? woerter.length - 1 : b, z = a; const lang = () => woerter.slice(a, z + 1).map(w => rein(w.wort)).join(' ').length;
  while (z + 1 < woerter.length && !/[.,!?…]$/.test(woerter[z].wort) && z - a < 3) { z++; if (lang() > max) { z--; break; } } while (z > a && (istFuell(rein(woerter[z].wort)) || AMENDE.test(rein(woerter[z].wort)) || (/^\d[\d.,]*$/.test(woerter[z].wort) && z + 1 < woerter.length))) z--; // „shorts for 20“ ohne „minutes“ ergibt keinen Sinn
  if (z === a && a > 0 && !/[.,!?…]$/.test(woerter[a - 1].wort) && !istFuell(rein(woerter[a - 1].wort))) { a--; if (lang() > max) a++; }
  return { text: woerter.slice(a, z + 1).map(w => rein(w.wort)).join(' '), start: woerter[a].start };
}

// Zu jedem Zeichen einer Reihe das Wort, das wirklich dazu gehört; gibt es keins, bleibt es ohne Namen
export function namenZu(s, max = 3) {
  const da = new Set(); return s.zeichen.slice(0, max).map(e => { const w = s.woerter.find(x => !da.has(x) && dinge(rein(x.wort), s.sprache)[0]?.icon === e); if (!w) return ''; da.add(w); const t = rein(w.wort); return t[0].toUpperCase() + t.slice(1); });
}

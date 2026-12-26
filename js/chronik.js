// Videostil „Chronik": wie ein altes, vergilbtes Buch, das lebt. Alte Stadt mit Fachwerk und Pflaster, Tinte statt glatter Farbe,
// dazwischen Schautafeln auf Papier und Schattenrisse vor der Abendsonne. Gedacht für wahre Geschichten.
// zeichneChronik(g, t, plan, bilder) hängt nur von der Zeit ab, darum ist jedes Video wiederholbar.
import { W, H, klemm, aus, beide, feder, flaeche, mische, streu } from './bewegung.js';
import { malart, maleMensch, wer, alsRolle } from './leute.js';
import { maleOrt } from './orte.js';
import { fuehreRegie } from './regie.js';
import { BILDER, fussTiefe, ladePower } from './power.js';
import { kamera, waehleShots, allein, wahlAus } from './comic.js';

const TITEL = 'WvaChronik, Georgia, serif', NOTIZ = 'WvaFell, Georgia, serif', LAUT = 'WvaBreit, "Arial Black", sans-serif';
const TINTE = '#2b1a12', ROTE = '#a8332a', BB = 1400, BH = 2060, GRUND = 1190; // Kulisse etwas größer als das Bild, damit die Kamera Platz hat
const LOOK = { grund: '#dcc79c', tinte: '#54382a', akzent: '#a8402f', kasten: TINTE, kastenText: '#f3e6c4' };

// ---------- Kleidung aus alter Zeit
const FRAUEN = new Set(['dutt', 'lang', 'bob', 'zopf', 'tuch']);
const FARBEN = [['#b3362b', '#d09a35'], ['#4f7196', '#a99a72'], ['#3f7348', '#b0713a'], ['#77704a', '#7d3b32'], ['#8a5a8a', '#6e7a52'], ['#b06a35', '#58708a']];
function tracht(p, nr) {
  if (!p || p.rolle && !['freund', 'oma', 'opa', 'kind', 'mutter', 'vater', 'lehrer', 'dieb', 'musiker', 'bauer', 'sportler'].includes(p.rolle)) return p;
  const [kleid, aermel] = FARBEN[nr % FARBEN.length], frau = FRAUEN.has(p.frisur), { brille, ...ohne } = p, rest = p.frisur === 'tuch' ? { ...ohne, haar: '#4a2c1d' } : ohne;
  return frau ? { ...rest, jacke: 'mieder', oben: kleid, oben2: kleid, rock: kleid, aermel, saum: '#efe4cb', hose: '#46586e', schuh: '#5a3a28', hut: 'haube', hutfarbe: ['#a8332a', '#2f4f6e', '#4a2c1c'][nr % 3], frisur: p.frisur === 'tuch' || p.frisur === 'dutt' ? 'lang' : p.frisur }
    : { ...rest, jacke: 'wams', oben: aermel, oben2: TINTE, aermel: kleid, saum: '#efe4cb', hose: '#4a3a2c', schuh: '#3a2a1e', hut: ['barett', 'gugel'][nr % 2], hutfarbe: ['#3d5a3a', '#6b4a2f', '#7d3b32'][nr % 3] };
}

// Jüngere Geschichten: Hemd und Weste in gedeckten Farben, ein Kapuzenpulli passt nicht in ein altes Buch
function schlicht(p, nr) { if (p.rolle && !['freund', 'kind', 'mutter', 'vater'].includes(p.rolle)) return p; const [a, b] = FARBEN[nr % FARBEN.length], { hut, hutfarbe, brille, ...rest } = p; return { ...rest, jacke: 'hemd', oben: nr % 2 ? a : b, oben2: '#4a2c1c', hose: '#4a4038', schuh: '#3a2a1e', haar: p.frisur === 'tuch' ? '#4a2c1d' : p.haar, frisur: p.frisur === 'tuch' ? 'bob' : p.frisur }; }

// ---------- Stift: alles bekommt eine dunkle Tintenlinie
const form = (g, farbe, dick, ...p) => { g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.closePath(); if (farbe) { g.fillStyle = farbe; g.fill(); } if (dick) { g.lineWidth = dick; g.stroke(); } };
const strich = (g, dick, ...p) => { g.lineWidth = dick; g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.stroke(); };

// ---------- Die alte Stadt
const HIMMEL = { tag: ['#9fb0ac', '#d8cba2'], gold: ['#d9b676', '#f0dba6'], abend: ['#8c4a3a', '#dd9a5c'], nacht: ['#3a3a4c', '#77685e'] };
const TON = { tag: null, gold: 'rgba(226,150,60,.12)', abend: 'rgba(150,50,20,.30)', nacht: 'rgba(28,26,52,.56)' };
function haus(g, x, y, z, stock, nr, nacht) {
  const b = 270 * z, h = 158 * z, balken = 15 * z, dach = 236 * z; g.strokeStyle = TINTE; g.lineJoin = g.lineCap = 'round';
  form(g, '#7a4438', 5 * z + 1, [x + b * 0.7, y - stock * h - dach * 0.95], [x + b * 0.7, y - stock * h - dach * 0.42], [x + b * 0.84, y - stock * h - dach * 0.42], [x + b * 0.84, y - stock * h - dach * 0.95]); // Schornstein
  form(g, nr % 3 ? '#e4d3a9' : '#d9c596', 5 * z + 1, [x, y], [x, y - stock * h], [x + b, y - stock * h], [x + b, y]);
  for (let s = 0; s < stock; s++) {
    const o = y - (s + 1) * h, u = y - s * h; g.strokeStyle = '#4b2f22'; strich(g, balken, [x, u], [x + b, u]); strich(g, balken, [x, o], [x + b, o]); for (const q of [0.02, 0.5, 0.98]) strich(g, balken, [x + b * q, o], [x + b * q, u]);
    if (s || nr % 2) { const [a, e] = (s + nr) % 2 ? [0.02, 0.24] : [0.24, 0.02]; strich(g, balken * 0.8, [x + b * a, o], [x + b * e, u]); strich(g, balken * 0.8, [x + b * (1 - a), o], [x + b * (1 - e), u]); }
    g.strokeStyle = TINTE;
    if (!s) { form(g, '#5b3524', 4 * z + 1, [x + b * 0.6, u], [x + b * 0.6, u - h * 0.6], [x + b * 0.72, u - h * 0.78], [x + b * 0.84, u - h * 0.6], [x + b * 0.84, u]); g.fillStyle = '#d9a83a'; g.beginPath(); g.arc(x + b * 0.65, u - h * 0.3, 4 * z, 0, 7); g.fill(); }
    for (const q of s ? [0.26, 0.74] : [0.26]) {
      const fx = x + b * q - 28 * z, fy = o + h * 0.26, fb = 56 * z, fh = 74 * z, an = nacht && streu(nr * 7 + s * 3 + q * 10) > 0.4;
      for (const v of [-1, 1]) form(g, '#6e4a30', 3 * z + 1, [fx + (v < 0 ? -22 * z : fb), fy], [fx + (v < 0 ? 0 : fb + 22 * z), fy], [fx + (v < 0 ? 0 : fb + 22 * z), fy + fh], [fx + (v < 0 ? -22 * z : fb), fy + fh]);
      form(g, an ? '#f4c65a' : '#3b3432', 4 * z + 1, [fx, fy], [fx + fb, fy], [fx + fb, fy + fh], [fx, fy + fh]); strich(g, 3 * z, [fx + fb / 2, fy], [fx + fb / 2, fy + fh]); strich(g, 3 * z, [fx, fy + fh / 2], [fx + fb, fy + fh / 2]);
    }
  }
  const o = y - stock * h; g.strokeStyle = TINTE; form(g, nr % 2 ? '#8e4a3c' : '#7f4236', 6 * z + 1, [x - 30 * z, o + 6 * z], [x + b / 2, o - dach], [x + b + 30 * z, o + 6 * z]);
  g.save(); g.globalAlpha = 0.45; for (let i = 1; i < 8; i++) { const q = i / 8, bw = (b / 2 + 30 * z) * q; strich(g, 2.4 * z + 0.6, [x + b / 2 - bw, o - dach * (1 - q)], [x + b / 2 + bw, o - dach * (1 - q)]); } g.restore();
  form(g, '#3b3432', 4 * z + 1, [x + b / 2 - 20 * z, o - dach * 0.32], [x + b / 2 + 20 * z, o - dach * 0.32], [x + b / 2 + 20 * z, o - dach * 0.32 - 44 * z], [x + b / 2 - 20 * z, o - dach * 0.32 - 44 * z]);
}
function pflaster(g, grund, fuge, von) {
  g.fillStyle = grund; g.fillRect(0, von, BB, BH - von); g.strokeStyle = fuge; let y = von, r = 0;
  while (y < BH) { const q = (y - von) / (BH - von), h = 15 + 78 * q, b = h * 1.72; g.lineWidth = 1.6 + 3.6 * q; for (let x = -b * (r % 2 ? 0.5 : 0.1); x < BB; x += b) { const v = streu(r * 31 + Math.round(x / b)); g.beginPath(); g.roundRect(x + b * 0.04, y + h * 0.06, b * (0.9 + 0.05 * v), h * 0.86, h * 0.36); g.fillStyle = v > 0.72 ? 'rgba(90,60,30,.16)' : v < 0.2 ? 'rgba(255,240,200,.2)' : 'rgba(0,0,0,0)'; g.fill(); g.stroke(); } y += h; r++; }
}
function stadt(licht) {
  const c = flaeche(BB, BH), g = c.getContext('2d'), nacht = licht === 'nacht', [o, u] = HIMMEL[licht], v = g.createLinearGradient(0, 0, 0, GRUND); v.addColorStop(0, o); v.addColorStop(1, u); g.fillStyle = v; g.fillRect(0, 0, BB, BH); g.strokeStyle = TINTE; g.lineJoin = g.lineCap = 'round';
  const sx = 1010, sy = 300; if (nacht) { g.fillStyle = '#ece0bd'; g.beginPath(); g.arc(sx, sy, 74, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); } else { g.fillStyle = '#e8b84e'; g.beginPath(); g.arc(sx, sy, 78, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); for (let i = 0; i < 18; i++) { const w = i / 18 * 2 * Math.PI, a = 92, e = i % 2 ? 124 : 150, d = 0.07; form(g, '#e8b84e', 3, [sx + Math.cos(w - d) * a, sy + Math.sin(w - d) * a], [sx + Math.cos(w) * e, sy + Math.sin(w) * e], [sx + Math.cos(w + d) * a, sy + Math.sin(w + d) * a]); } }
  g.save(); g.globalAlpha = 0.72; // die Kirche steht weit weg: nur zarte Linien
  form(g, u, 4, [560, GRUND], [560, 560], [610, 170], [660, 560], [660, GRUND]); form(g, u, 4, [660, GRUND], [660, 760], [760, 660], [860, 760], [860, GRUND]); form(g, u, 4, [860, GRUND], [860, 600], [950, 600], [950, GRUND]); g.lineWidth = 4; g.beginPath(); g.arc(760, 830, 46, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) strich(g, 2, [760, 830], [760 + Math.cos(i * 0.785) * 46, 830 + Math.sin(i * 0.785) * 46]); for (const y of [560, 640, 760, 900]) strich(g, 3, [560, y], [660, y]); strich(g, 6, [610, 170], [610, 120]); strich(g, 6, [594, 140], [626, 140]); g.restore();
  pflaster(g, nacht ? '#a39478' : '#cdb98c', 'rgba(74,48,30,.62)', GRUND);
  const reihen = [[0.6, 372, 3], [0.84, 226, 3], [1.16, 30, 3], [1.62, -236, 3]]; // von hinten nach vorn: z, Abstand vom linken Rand, Stockwerke
  reihen.forEach(([z, x, st], i) => { const y = GRUND + (z - 0.6) * 230; for (const s of [0, 1]) { const b = 270 * z, px = s ? BB - x - b : x; haus(g, px, y, z, st - ((i + s) % 2), i * 2 + s, nacht); if (i < 2) haus(g, px + (s ? b * 0.98 : -b * 0.98), y - 4, z, st, i * 2 + s + 5, nacht); }
    if (i < 3) { g.save(); g.globalAlpha = [0.36, 0.22, 0.08][i]; g.fillStyle = u; g.fillRect(0, 420, BB, y - 420); g.restore(); } });
  // Brunnen, Fässer, Laterne
  form(g, '#a99a7c', 6, [96, 1430], [110, 1330], [330, 1330], [344, 1430]); g.fillStyle = '#5b4a3a'; g.beginPath(); g.ellipse(220, 1330, 112, 26, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); for (let i = 0; i < 4; i++) strich(g, 3, [110 + i * 62, 1356], [104 + i * 66, 1428]);
  for (const [x, y] of [[1168, 1420], [1262, 1446]]) { g.fillStyle = '#7d5233'; g.beginPath(); g.moveTo(x - 38, y - 116); g.quadraticCurveTo(x - 56, y - 56, x - 38, y); g.lineTo(x + 38, y); g.quadraticCurveTo(x + 56, y - 56, x + 38, y - 116); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = '#5f3c24'; g.beginPath(); g.ellipse(x, y - 116, 38, 12, 0, 0, 7); g.fill(); g.stroke(); for (const q of [-88, -30]) strich(g, 7, [x - 48, y + q], [x + 48, y + q]); }
  strich(g, 16, [1070, 1400], [1070, 1050]); form(g, nacht ? '#ffd873' : '#c9a86a', 6, [1046, 1050], [1036, 976], [1104, 976], [1094, 1050]); form(g, '#4b2f22', 5, [1030, 976], [1070, 936], [1110, 976]);
  if (nacht) { const s = g.createRadialGradient(1070, 1010, 10, 1070, 1010, 330); s.addColorStop(0, 'rgba(255,206,100,.5)'); s.addColorStop(1, 'rgba(255,206,100,0)'); g.fillStyle = s; g.fillRect(740, 680, 660, 660); }
  if (TON[licht]) { g.fillStyle = TON[licht]; g.fillRect(0, 0, BB, BH); } return c;
}
// Andere Orte: Der Ort wird einmal gemalt, dann zieht der Bot die Kanten mit Tinte nach und färbt das Bild wie alten Druck.
function kulisse(ort, licht) {
  const c = flaeche(BB, BH), g = c.getContext('2d', { willReadFrequently: true }), alt = { ...malart }; g.fillStyle = LOOK.grund; g.fillRect(0, 0, BB, BH); malart.rand = false; g.save(); g.translate(BB / 2 - W / 2, 60); maleOrt(g, ort, LOOK, 1.3, 1.4, 1360, 1.2, 0, ''); g.restore(); Object.assign(malart, alt);
  const b = BB / 2, h = BH / 2, k = flaeche(b, h), kg = k.getContext('2d', { willReadFrequently: true }); kg.drawImage(c, 0, 0, b, h); const d = kg.getImageData(0, 0, b, h), q = d.data, hell = new Float32Array(b * h); for (let i = 0; i < hell.length; i++) hell[i] = q[i * 4] * 0.3 + q[i * 4 + 1] * 0.59 + q[i * 4 + 2] * 0.11 + q[i * 4] * 0.25 - q[i * 4 + 2] * 0.25;
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const i = y * b + x, r = x < b - 1 ? hell[i + 1] : hell[i], u = y < h - 1 ? hell[i + b] : hell[i], s = Math.abs(hell[i] - r) + Math.abs(hell[i] - u), a = Math.min(1, Math.max(0, (s - 7) / 14)); q[i * 4] = 43; q[i * 4 + 1] = 26; q[i * 4 + 2] = 18; q[i * 4 + 3] = a * 225; }
  g.save(); g.globalCompositeOperation = 'color'; g.globalAlpha = 0.42; g.fillStyle = '#b98d4e'; g.fillRect(0, 0, BB, BH); g.restore(); kg.putImageData(d, 0, 0); for (const [dx, dy] of [[0, 0], [1.6, 0], [0, 1.6]]) g.drawImage(k, dx, dy, BB, BH);
  if (TON[licht]) { g.fillStyle = TON[licht]; g.fillRect(0, 0, BB, BH); } return c;
}

// ---------- Papier
function papier() {
  const c = flaeche(W, H), g = c.getContext('2d'), v = g.createRadialGradient(W / 2, H * 0.46, 200, W / 2, H * 0.48, 1180); v.addColorStop(0, '#dfcfa4'); v.addColorStop(0.6, '#c9b684'); v.addColorStop(1, '#84714a'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { const x = streu(i) * W, y = streu(i + 70) * H, r = 30 + 150 * streu(i + 140), f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(110,82,40,${0.05 + 0.1 * streu(i + 9)})`); f.addColorStop(1, 'rgba(110,82,40,0)'); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.strokeStyle = 'rgba(90,64,34,.16)'; g.lineWidth = 2; for (let y = 120; y < H - 60; y += 46) { g.beginPath(); g.moveTo(40, y + 5 * Math.sin(y)); g.lineTo(W - 40, y + 7 * Math.sin(y * 1.7)); g.stroke(); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(70,46,20,${0.05 + 0.16 * streu(i + 3)})`; g.fillRect(streu(i * 1.3) * W, streu(i * 2.1 + 8) * H, 1.5 + 2 * streu(i), 1.5 + 2 * streu(i + 1)); } return c;
}
function schleier() { // dunkler Rand, Papierkorn und feine Schraffur liegen über jeder Szene
  const c = flaeche(W, H), g = c.getContext('2d'); g.fillStyle = 'rgba(196,150,82,.11)'; g.fillRect(0, 0, W, H); const v = g.createRadialGradient(W / 2, H * 0.47, 420, W / 2, H * 0.48, 1230); v.addColorStop(0, 'rgba(50,28,10,0)'); v.addColorStop(0.55, 'rgba(50,28,10,.12)'); v.addColorStop(1, 'rgba(40,20,8,.68)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(60,36,16,.07)'; g.lineWidth = 2; for (let x = -H; x < W; x += 15) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + H, H); g.stroke(); } for (let i = 0; i < 1800; i++) { g.fillStyle = streu(i + 5) > 0.5 ? 'rgba(255,238,196,.13)' : 'rgba(50,30,12,.15)'; g.fillRect(streu(i * 1.7) * W, streu(i * 2.3 + 4) * H, 2.4, 2.4); } return c;
}
const lager = new Map(), hole = (k, mach) => { if (!lager.has(k)) { if (lager.size > 16) lager.delete([...lager.keys()].find(x => x.includes(':'))); lager.set(k, mach()); } return lager.get(k); };
const hinten = (ort, licht) => hole(`o:${ort}:${licht}`, () => (ort === 'dorf' ? stadt(licht) : kulisse(ort, licht)));
const klein = (ort, licht) => hole(`k:${ort}:${licht}`, () => { const a = flaeche(280, 412); a.getContext('2d').drawImage(hinten(ort, licht), 0, 0, 280, 412); return a; });

// ---------- Schrift
const messer = () => (messer.g ||= flaeche(8, 8).getContext('2d')), breit = (s, font) => { const g = messer(); g.font = `100px ${font}`; return g.measureText(s).width / 100; };
const SCHLIMM = /^(stop|stopped|never|no|not|died?|dead|death|killed|war|plague|panic\w*|insane|nothing|nobody|kein\w*|nicht|nie\w*|tot|starb\w*|tod|krieg|pest|panik|niemand)$/i;
function setze(woerter, font, bMax, hMax, max) {
  const w = woerter.map(x => ({ ...x, text: x.wort.toUpperCase() })), br = w.map(x => breit(x.text, font)), leer = 0.34;
  for (let gr = max; ; gr -= 3) { const zeilen = [{ w: [], b: 0 }]; w.forEach((x, i) => { let z = zeilen.at(-1); if (z.w.length && z.b + (leer + br[i]) * gr > bMax) zeilen.push(z = { w: [], b: 0 }); if (z.w.length) z.b += leer * gr; z.w.push({ ...x, x: z.b }); z.b += br[i] * gr; }); const hoehe = zeilen.length * gr * 1.22; if (gr <= 40 || (hoehe <= hMax && zeilen.every(z => z.b <= bMax))) return { zeilen, gr, hoehe }; }
}
function schrift(g, s, t, papierseite) {
  const te = s.texte.findLast(x => t >= x.von - 0.06) || s.texte[0], y0 = s.textY; g.save(); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.font = `${te.gr}px ${papierseite ? TITEL : LAUT}`;
  te.zeilen.forEach((z, nr) => { for (const w of z.w) { const q = (t - w.start + 0.06) / 0.16; if (q <= 0) continue; const x = W / 2 - z.b / 2 + w.x, y = y0 + te.gr * (0.9 + nr * 1.22), schlimm = SCHLIMM.test(w.wort.replace(/[^\p{L}]/gu, '')); g.save(); g.globalAlpha = klemm(q * 1.6); g.translate(x, y + 16 * (1 - aus(q)));
    if (papierseite) { g.fillStyle = w.betont || schlimm ? ROTE : TINTE; g.fillText(w.text, 0, 0); } else { g.strokeStyle = '#1b0f0a'; g.lineWidth = te.gr * 0.24; g.strokeText(w.text, 0, 5); g.strokeText(w.text, 0, 0); g.fillStyle = schlimm ? '#ee4a3a' : w.betont ? '#f4bd3c' : '#f7efd9'; g.fillText(w.text, 0, 0); } g.restore(); } });
  if (papierseite) { const w = te.zeilen.flatMap(z => z.w.map((x, i) => ({ x, z, nr: te.zeilen.indexOf(z), i }))).filter(o => o.x.betont); for (const o of w) { const q = beide((t - o.x.start - 0.15) / 0.35); if (q <= 0) continue; const x = W / 2 - o.z.b / 2 + o.x.x, y = y0 + te.gr * (1.0 + o.nr * 1.22), b = breit(o.x.text, TITEL) * te.gr; g.strokeStyle = ROTE; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + b * q * 0.5, y + 9, x + b * q, y - 3); g.stroke(); } }
  g.restore();
}
function streifen(g, text, x, y, p, gr = 50) { // gerissener Papierstreifen mit rotem Anfangsbuchstaben
  if (p <= 0) return; const ohne = breit(text, TITEL) * gr, b = ohne + 74, h = gr * 1.7; g.save(); g.translate(x, y); g.rotate(-0.025); g.beginPath(); g.rect(-20, -40, (b + 60) * aus(p), h + 80); g.clip(); g.shadowColor = 'rgba(30,14,4,.5)'; g.shadowBlur = 14; g.shadowOffsetY = 6; g.beginPath(); g.moveTo(0, 4); for (let i = 0; i <= 14; i++) g.lineTo(b * i / 14, 5 * streu(i + 2)); for (let i = 0; i <= 5; i++) g.lineTo(b - 9 * streu(i + 20), h * i / 5); for (let i = 14; i >= 0; i--) g.lineTo(b * i / 14, h - 7 * streu(i + 40)); g.closePath(); g.fillStyle = '#eadcb4'; g.fill(); g.shadowColor = 'transparent';
  g.font = `${gr}px ${TITEL}`; g.textBaseline = 'middle'; g.fillStyle = ROTE; g.fillText(text[0], 34, h / 2 + 3); g.fillStyle = TINTE; g.fillText(text.slice(1), 34 + breit(text[0], TITEL) * gr, h / 2 + 3); g.restore();
}

// ---------- Schautafeln. Alles entsteht mit der Feder: Linien ziehen sich, Beschriftungen kommen zum Wort.
const MITTE = 1010;
function stich(g, bilder, e, x, y, gr, dreh = 0) { // Symbol als alter Farbdruck: Tintenrand, Schraffur im Schatten
  const roh = bilder.get(e); if (!roh || gr < 2) return; const c = hole(`s:${e}`, () => { const a = flaeche(640, 640), k = a.getContext('2d'), m = flaeche(640, 640), mg = m.getContext('2d'); mg.drawImage(roh, 0, 0); mg.globalCompositeOperation = 'source-in'; mg.fillStyle = TINTE; mg.fillRect(0, 0, 640, 640); for (let i = 0; i < 20; i++) k.drawImage(m, 30 + Math.cos(i * 0.314) * 8, 30 + Math.sin(i * 0.314) * 8, 580, 580);
    const f = flaeche(640, 640), h = f.getContext('2d'); h.drawImage(roh, 30, 30, 580, 580); h.globalCompositeOperation = 'source-atop'; h.fillStyle = 'rgba(190,120,60,.34)'; h.fillRect(0, 0, 640, 640); h.strokeStyle = 'rgba(43,20,10,.42)'; h.lineWidth = 4; for (let i = 0; i < 46; i++) { const px = 250 + i * 17; h.beginPath(); h.moveTo(px, 0); h.lineTo(px - 300, 640); h.save(); h.globalAlpha = klemm((i - 8) / 22); h.stroke(); h.restore(); } k.drawImage(f, 0, 0); return a; });
  g.save(); g.translate(x, y); g.rotate(dreh); g.drawImage(c, -gr / 2, -gr / 2, gr, gr); g.restore();
}
const pfeil = (g, a, b, p, dick = 8) => { if (p <= 0) return; const q = aus(p), x = mische(a[0], b[0], q), y = mische(a[1], b[1], q), w = Math.atan2(b[1] - a[1], b[0] - a[0]); g.strokeStyle = TINTE; g.lineCap = g.lineJoin = 'round'; strich(g, dick, a, [x, y]); strich(g, dick, [x - Math.cos(w - 0.55) * 34, y - Math.sin(w - 0.55) * 34], [x, y], [x - Math.cos(w + 0.55) * 34, y - Math.sin(w + 0.55) * 34]); };
function notiz(g, text, von, nach, p) { // Beschriftung mit Zeigelinie
  if (p <= 0) return; const q = aus(p * 1.6), rechts = nach[0] > von[0], knick = [nach[0] + (rechts ? -46 : 46), nach[1]]; g.save(); g.strokeStyle = g.fillStyle = TINTE; g.lineCap = 'round'; g.beginPath(); g.arc(...von, 9, 0, 7); g.fill(); const x = mische(von[0], knick[0], q), y = mische(von[1], knick[1], q); strich(g, 4, von, [x, y]); if (q > 0.95) strich(g, 4, knick, nach);
  g.globalAlpha *= klemm(p * 2 - 0.8); const gr = Math.min(62, (rechts ? W - 96 - nach[0] : nach[0] - 96) / breit(text, NOTIZ)); g.font = `${gr}px ${NOTIZ}`; g.textAlign = rechts ? 'left' : 'right'; g.textBaseline = 'middle'; g.fillText(text, nach[0] + (rechts ? 14 : -14), nach[1]); g.restore();
}
const zahlText = (s, p) => { const b = s.bild, wert = b.art === 'jahr' ? b.jahr : b.wert, x = b.art === 'jahr' ? mische(new Date().getFullYear(), wert, p) : wert * p; return (b.art === 'jahr' ? String(Math.round(x)) : new Intl.NumberFormat(b.sprache === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: 2 }).format(Number.isInteger(wert) ? Math.round(x) : x)) + (b.einheit === '%' ? '%' : ''); };
const TAFEL = {
  ding(g, s, u, t, b) { const e = s.zeichen[0], z = klemm(u / 0.6), y = MITTE + 6 * Math.sin(t * 2), gr = 560 * (1 + 0.012 * u); g.save(); g.beginPath(); g.rect(0, 0, W, MITTE - 330 + 700 * beide(z)); g.clip(); stich(g, b, e, W / 2 - 40, y, gr, 0.03 * Math.sin(t * 1.4)); g.restore();
    if (z < 1) { const fx = W / 2 + 200 * Math.sin(u * 22), fy = MITTE - 330 + 700 * beide(z); g.save(); g.translate(fx, fy); g.rotate(0.5); g.strokeStyle = TINTE; form(g, '#efe4cb', 4, [0, 0], [30, -120], [14, -230], [-26, -120]); strich(g, 4, [0, 0], [6, -220]); g.restore(); } // die Feder zeichnet
    s.namen.forEach((n, i) => notiz(g, n.text, [[W / 2 + 110, MITTE - 90], [W / 2 - 170, MITTE + 130]][i], [[W / 2 + 270, MITTE - 330], [W / 2 - 230, MITTE + 360]][i], (t - Math.max(n.start, s.start + 0.45)) / 0.5));
    if (s.nein) { const q = (u - 0.7) / 0.4; g.strokeStyle = ROTE; g.lineCap = 'round'; if (q > 0) strich(g, 26, [240, MITTE + 260], [mische(240, 800, aus(q)), mische(MITTE + 260, MITTE - 280, aus(q))]); } },
  zahl(g, s, u, t, b, d) { const lang = Math.max(0.6, (s.stoesse[0] ?? s.start + 1) - s.start), p = beide(u / lang), voll = zahlText(s, 1), gr = Math.min(330, 800 / breit(voll, TITEL)); g.save(); g.fillStyle = TINTE; g.font = `${gr}px ${TITEL}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const y = MITTE - 150; g.fillText(zahlText(s, p), W / 2, y); g.restore(); const q = beide((u - lang) / 0.4); g.strokeStyle = ROTE; g.lineCap = 'round'; if (q > 0) strich(g, 12, [W / 2 - 330, y + gr * 0.56], [W / 2 - 330 + 660 * q, y + gr * 0.53]);
    if (s.bild.art === 'jahr') { const heute = new Date().getFullYear(), x0 = 150, x1 = 930, ly = MITTE + 260; g.strokeStyle = g.fillStyle = TINTE; strich(g, 7, [x0, ly], [x1, ly]); for (let i = 0; i <= 10; i++) strich(g, 5, [mische(x0, x1, i / 10), ly - (i % 5 ? 18 : 32)], [mische(x0, x1, i / 10), ly + (i % 5 ? 18 : 32)]); const x = mische(x1, x0 + 40, p); g.fillStyle = ROTE; form(g, ROTE, 0, [x, ly - 40], [x - 28, ly - 96], [x + 28, ly - 96]); g.font = `46px ${NOTIZ}`; g.textAlign = 'center'; g.fillStyle = TINTE; g.fillText(String(heute), x1 - 20, ly + 86); g.fillStyle = ROTE; if (p > 0.95) g.fillText(String(s.bild.jahr), x0 + 40, ly + 86); return; }
    if (s.bild.einheit === '%') { const x0 = 160, br = 760, ly = MITTE + 250; g.strokeStyle = TINTE; g.lineWidth = 7; g.strokeRect(x0, ly, br, 90); g.save(); g.beginPath(); g.rect(x0, ly, br * klemm(s.bild.wert / 100) * p, 90); g.clip(); g.fillStyle = ROTE; g.globalAlpha = 0.75; g.fillRect(x0, ly, br, 90); g.globalAlpha = 1; for (let i = 0; i < 40; i++) strich(g, 4, [x0 + i * 24, ly], [x0 + i * 24 - 60, ly + 90]); g.restore(); return; }
    const wert = Math.max(1, Math.abs(s.bild.wert || 1)), n = Math.min(60, Math.ceil(wert > 60 ? 60 : wert)), jetzt = Math.floor(n * p), proZeile = 5, bl = 62; g.strokeStyle = TINTE; // Strichliste
    for (let i = 0; i < jetzt; i++) { const block = Math.floor(i / 5), k = i % 5, spalte = block % proZeile, reihe = Math.floor(block / proZeile), breite = Math.min(proZeile, Math.ceil(n / 5)), x = W / 2 - breite * 75 + spalte * 150 + 28, y = MITTE + 130 + reihe * 120, v = 5 * streu(i); if (k < 4) strich(g, 8, [x + k * 24 + v, y], [x + k * 24 - v, y + bl + 14]); else { g.strokeStyle = ROTE; strich(g, 8, [x - 18, y + bl], [x + 92, y + 12]); g.strokeStyle = TINTE; } } },
  uhr(g, s, u, t, b, d) { const p = klemm(u / Math.max(0.8, d)), x = W / 2, o = MITTE - 330, un = MITTE + 330; g.save(); g.strokeStyle = TINTE; g.lineJoin = g.lineCap = 'round'; const glas = g => { g.beginPath(); g.moveTo(x - 190, o + 40); g.bezierCurveTo(x - 190, MITTE - 90, x - 26, MITTE - 50, x - 20, MITTE); g.bezierCurveTo(x - 26, MITTE + 50, x - 190, MITTE + 90, x - 190, un - 40); g.lineTo(x + 190, un - 40); g.bezierCurveTo(x + 190, MITTE + 90, x + 26, MITTE + 50, x + 20, MITTE); g.bezierCurveTo(x + 26, MITTE - 50, x + 190, MITTE - 90, x + 190, o + 40); g.closePath(); };
    glas(g); g.fillStyle = 'rgba(240,235,210,.55)'; g.fill(); g.save(); glas(g); g.clip(); g.fillStyle = '#cf9a3c'; const ho = 250 * (1 - p); g.fillRect(x - 200, MITTE - 10 - ho, 400, ho + 10); g.beginPath(); g.moveTo(x - 240, un - 40); g.quadraticCurveTo(x, un - 60 - 330 * p, x + 240, un - 40); g.fill(); if (p < 1) g.fillRect(x - 5, MITTE - 10, 10, 330); g.restore(); glas(g); g.lineWidth = 9; g.stroke(); for (const y of [o, un - 40]) form(g, '#6e4a30', 8, [x - 250, y], [x + 250, y], [x + 250, y + 44], [x - 250, y + 44]); for (const v of [-1, 1]) strich(g, 18, [x + v * 226, o + 44], [x + v * 226, un - 40]); g.restore(); },
  kurve(g, s, u, t, b, d) { const ab = s.bild.form === 'fallend', x0 = 170, x1 = 920, y0 = MITTE + 330, y1 = MITTE - 290, p = beide((u - 0.2) / Math.max(0.9, d * 0.6)); g.strokeStyle = TINTE; g.lineCap = g.lineJoin = 'round'; strich(g, 9, [x0, y1 - 30], [x0, y0], [x1 + 20, y0]); for (let i = 1; i < 6; i++) { strich(g, 5, [x0 - 14, mische(y0, y1, i / 5)], [x0 + 14, mische(y0, y1, i / 5)]); strich(g, 5, [mische(x0, x1, i / 5), y0 - 14], [mische(x0, x1, i / 5), y0 + 14]); }
    g.strokeStyle = ROTE; g.lineWidth = 15; g.beginPath(); let kopf = [x0, y0]; for (let i = 0; i <= 60 * p; i++) { const q = i / 60, h = s.bild.form === 'abflachend' ? 1 - (1 - q) ** 3 : q ** 2.2; kopf = [mische(x0 + 10, x1, q), ab ? mische(y1, y0 - 20, h) : mische(y0 - 20, y1, h)]; g.lineTo(...kopf); } g.stroke(); if (s.zeichen[0]) stich(g, b, s.zeichen[0], klemm(kopf[0] - 40, 280, 840), kopf[1] - 120, 210); },
  kette(g, s, u, t, b, d) { const e = s.zeichen.slice(0, 3), n = e.length, takt = Math.min(0.7, d * 0.55 / n), ort = i => [W / 2 + (i % 2 ? 190 : -190), mische(MITTE - 280, MITTE + 300, i / Math.max(1, n - 1))]; e.forEach((z, i) => { const q = u - i * takt, [x, y] = ort(i); if (i < n - 1) { const [a, c] = ort(i + 1), l = Math.hypot(a - x, c - y), r = 170 / l; pfeil(g, [mische(x, a, r), mische(y, c, r)], [mische(x, a, 1 - r), mische(y, c, 1 - r)], (q - 0.25) / 0.3); } stich(g, b, z, x, y, 300 * feder(q / 0.3), 0.04 * Math.sin(t * 2 + i)); }); },
  gegen(g, s, u, t, b) { const v = { '>': [1.25, 0.75], '<': [0.75, 1.25] }[s.bild.zeichen] || [1, 1]; g.strokeStyle = TINTE; g.lineCap = 'round'; const w = (v[1] - v[0]) * 0.22 * aus((u - 0.4) / 0.6); g.save(); g.translate(W / 2, MITTE - 220); strich(g, 16, [0, 0], [0, 520]); form(g, '#6e4a30', 8, [-120, 520], [120, 520], [80, 470], [-80, 470]); g.rotate(w); strich(g, 16, [-330, 0], [330, 0]); g.restore(); // Waage: das Größere zieht nach unten
    [0, 1].forEach(i => { const x = W / 2 + (i ? 1 : -1) * 330 * Math.cos(w), y = MITTE - 220 + (i ? 1 : -1) * 330 * Math.sin(w); g.strokeStyle = TINTE; strich(g, 5, [x, y], [x - 130, y + 330]); strich(g, 5, [x, y], [x + 130, y + 330]); g.fillStyle = '#b8893c'; g.beginPath(); g.ellipse(x, y + 330, 150, 34, 0, 0, Math.PI); g.fill(); g.lineWidth = 7; g.stroke(); stich(g, b, s.zeichen[i], x, y + 220, 230 * v[i] * feder((u - i * 0.3) / 0.35)); }); },
};
function tafel(g, plan, s, t, bilder) {
  const u = t - s.start + 0.1, d = s.ende - s.start; g.save(); const z = 1.02 + 0.03 * klemm(u / d); g.translate(W / 2, H / 2); g.scale(z, z); g.rotate(0.004 * Math.sin(t * 0.8)); g.translate(-W / 2, -H / 2); g.drawImage(hole('papier', papier), 0, 0);
  g.strokeStyle = 'rgba(43,26,18,.75)'; g.lineWidth = 5; g.strokeRect(54, 150, W - 108, H - 420); g.lineWidth = 2; g.strokeRect(70, 166, W - 140, H - 452); g.strokeStyle = ROTE; g.lineWidth = 6; g.lineCap = 'round'; for (const [x, y, a, b] of [[96, 192, 1, 1], [W - 96, 192, -1, 1], [96, H - 312, 1, -1], [W - 96, H - 312, -1, -1]]) { g.beginPath(); g.moveTo(x, y + b * 74); g.quadraticCurveTo(x, y, x + a * 74, y); g.stroke(); }
  TAFEL[s.form](g, s, u, t, bilder, d);
  g.fillStyle = TINTE; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `38px ${TITEL}`; g.globalAlpha = klemm(u * 2); g.fillText(s.unterschrift, 124, H - 372); g.globalAlpha = 1; schrift(g, s, t, true); g.restore();
}

// ---------- Schattenrisse vor der Abendsonne
function abend() {
  const c = flaeche(BB, BH), g = c.getContext('2d'), v = g.createLinearGradient(0, 0, 0, 1300); for (const [q, f] of [[0, '#3c2c4a'], [0.45, '#7a4a62'], [0.75, '#cf7f55'], [1, '#e8ad62']]) v.addColorStop(q, f); g.fillStyle = v; g.fillRect(0, 0, BB, BH); g.fillStyle = '#f3c266'; g.beginPath(); g.arc(700, 900, 170, 0, 7); g.fill(); g.fillStyle = 'rgba(255,205,130,.55)'; for (const [x, y, b] of [[60, 520, 420], [820, 600, 460], [240, 690, 330], [760, 760, 380]]) g.fillRect(x, y, b, 6);
  g.fillStyle = '#5d3a55'; form(g, '#5d3a55', 0, [800, 1200], [850, 520], [900, 1200]); for (let i = 0; i < 11; i++) { const x = i * 140 - 60, h = 130 + 120 * streu(i + 3); form(g, i % 2 ? '#4a2c47' : '#55334f', 0, [x, 1330], [x, 1160 - h * 0.3], [x + 90, 1060 - h], [x + 180, 1160 - h * 0.3], [x + 180, 1330]); } g.fillStyle = '#2c1a2c'; g.fillRect(0, 1290, BB, BH); return c;
}
let SCH = null;
function schatten(g, plan, s, t) {
  const u = t - s.start, c = SCH ||= flaeche(W, H), k = c.getContext('2d'), geh = 26 * u; g.drawImage(hole('abend', abend), -160 - geh * 0.5, -70); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, W, H); const alt = { ...malart }; malart.rand = false; malart.weich = false;
  s.zug.forEach((p, i) => maleMensch(k, p, t + i * 0.31, -60 + i * 250 + geh * 2.2, 1500 + 14 * (i % 2), [1, 0.86, 1.08, 0.92, 1][i], s.geht ? 'geht' : i % 2 ? 'tanzt' : s.pose || 'geht', { laut: 0, staerke: 2 })); Object.assign(malart, alt);
  k.globalCompositeOperation = 'source-in'; k.fillStyle = '#1a0e1c'; k.fillRect(0, 0, W, H); g.drawImage(c, 0, 0);
  g.save(); g.translate(930 - geh * 3, 1690); g.rotate(-t * 0.8); g.strokeStyle = '#120912'; g.lineWidth = 26; g.beginPath(); g.arc(0, 0, 190, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) strich(g, 18, [0, 0], [Math.cos(i * 0.785) * 190, Math.sin(i * 0.785) * 190]); g.restore();
  for (let i = 0; i < 5; i++) { const x = 380 + i * 95 + 40 * u, y = 560 + 60 * streu(i) - 14 * u, f = 12 * Math.sin(t * 9 + i * 2); g.strokeStyle = '#2c1a2c'; g.lineCap = 'round'; strich(g, 5, [x - 24, y - f], [x, y], [x + 24, y - f]); }
}

// ---------- Szenen in der Stadt oder am Ort der Handlung
let HG = null; const SCHAUT = ['steht', 'wundert', 'denkt', 'erschrickt'];
function platz(g, plan, s, t, bilder, nr) {
  const u = t - s.start + (nr ? 0.05 : 0.35), d = s.ende - s.start, laut = plan.huelle[klemm(Math.round(t * 30), 0, plan.huelle.length - 1)] || 0, k = kamera(s, t), b = s.bild && allein(s.bild, k), leer = s.sicht === 'leer', nah = !leer && k.z > 1.9; let stoss = 0; for (const x of s.stoesse) { const q = t - x; if (q >= 0 && q < 0.35) stoss = Math.max(stoss, (1 - q / 0.35) ** 2); }
  const wx = 7 * Math.sin(t * 0.9 + nr), wy = 6 * Math.sin(t * 1.3 + nr * 2), zoom = k.zoom * (1 + 0.016 * stoss), hz = leer ? 1.0 + 0.09 * klemm(u / d) : (nah ? 1.28 + (k.z - 1.9) * 0.16 : 1.03) * zoom, setz = c => { c.translate(W / 2 + wx * 0.5 + (nah ? k.x * 0.2 : 0), H * 0.56 + wy * 0.5); c.scale(hz, hz); c.translate(-W / 2, -H * 0.56); };
  const alt = { ...malart }; malart.rand = false; malart.weich = true;
  const leute = (c, z) => s.zuschauer?.forEach(([p, x, y, gr, pose], i) => maleMensch(c, p, t + i * 0.7, x, y, gr * z, pose, { laut: 0, staerke: 2 }));
  try {
    if (k.name === 'augen') k.z = 4.4;
    if (nah) { HG ||= flaeche(200, 356); const h = HG.getContext('2d'), f = 200 / W; h.setTransform(f, 0, 0, f, 0, 0); h.save(); setz(h); h.drawImage(klein(s.ort, s.licht), (W - BB) / 2, -70, BB, BH); leute(h, 1); h.restore(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; g.drawImage(HG, 2, 2, 196, 352, 0, 0, W, H); }
    else { g.save(); setz(g); g.drawImage(hinten(s.ort, s.licht), (W - BB) / 2, -70); if (!leer) leute(g, 1); g.restore(); }
    if (leer) { for (let i = 0; i < 12; i++) { const q = (streu(i) + t * (0.05 + 0.05 * streu(i + 4))) % 1, x = q * (W + 200) - 100, y = 1300 + 420 * streu(i + 8) + 30 * Math.sin(t * 2 + i); g.save(); g.translate(x, y); g.rotate(t * 2 + i); g.fillStyle = i % 2 ? '#8a5a2c' : '#a8702f'; g.strokeStyle = TINTE; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 17, 8, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } }
    else if (b) { const art = b.art === 'wahl' ? 'figur' : b.art, unterText = s.textY + s.texte[0].hoehe + 24, oben = k.boden - 690 * k.z * (b.person?.klein || 1), tief = ['figur', 'mit'].includes(art) && !b.partner ? klemm(unterText - oben, 40, 60 + 95 * k.z) : 40, /* der Kopf bleibt unter der Schrift */ y = k.boden + tief - (art === 'gedanke' ? 400 : 330) * k.z; g.save(); g.translate(W / 2 + wx, H / 2 + wy); g.scale(zoom, zoom); g.translate(0, -H / 2); BILDER[art](g, { ...b, art, ort: null }, LOOK, Math.max(u, 0.5), d, bilder, t, laut, k.x, art === 'figur' ? k.boden + tief - fussTiefe(b) * k.z : y, k.z); g.restore(); }
  } finally { Object.assign(malart, alt); }
}
const VERLAUF = 0.3;
function szene(g, plan, nr, t, bilder) {
  const s = plan.szenen[nr]; if (s.sicht === 'tafel') { tafel(g, plan, s, t, bilder); return; }
  if (s.sicht === 'schatten') schatten(g, plan, s, t); else platz(g, plan, s, t, bilder, nr); g.drawImage(hole('schleier', schleier), 0, 0);
  if (s.zeit) streifen(g, s.zeit, 74, s.textY - 118, (t - s.start - 0.1) / 0.3);
  if (s.wahl) s.wahl.forEach((text, i) => { const p = feder((t - s.wahlStart[i]) / 0.3); if (p <= 0) return; const gr = Math.min(76, 640 / breit(text.toUpperCase(), TITEL)), y = 1270 + i * 190; g.save(); g.translate(W / 2 + (i ? 1 : -1) * 900 * (1 - Math.min(1, p)), y); g.rotate(i ? 0.02 : -0.02); g.shadowColor = 'rgba(20,8,2,.6)'; g.shadowBlur = 20; g.fillStyle = '#eadcb4'; g.beginPath(); for (let j = 0; j <= 16; j++) g.lineTo(-420 + 840 * j / 16, -78 + 8 * streu(j + i * 9)); for (let j = 16; j >= 0; j--) g.lineTo(-420 + 840 * j / 16, 78 - 8 * streu(j + 30 + i * 9)); g.closePath(); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = ROTE; g.beginPath(); g.arc(-342, 0, 48, 0, 7); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f7efd9'; g.font = `56px ${TITEL}`; g.fillText('AB'[i], -342, 4); g.fillStyle = TINTE; g.font = `${gr}px ${TITEL}`; g.fillText(text.toUpperCase(), 40, 4); g.restore(); });
  schrift(g, s, t, false);
}

const REISE = /\b(taken|walk\w*|left|leave|march\w*|journey|travel\w*|brought|fled|followed|went|sent|carried|gebracht|gingen|ging|zogen|flohen|wander\w*|reis\w*|folgten|verließen)\b/i;
const ENDE = /\b(ended|over|disappeared|vanished|gone|empty|silence|silent|quiet|nobody knows|no one knows|never found|unknown|mystery|endete|vorbei|verschwand\w*|verschwunden|leer|stille|niemand weiß|rätsel)\b/i;
const ZEIT = /\b((?:one|two|three|four|five|six|seven|eight|nine|ten|\d+|a|ein\w*|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn) (?:hours?|days?|nights?|weeks?|months?|years?|stunden?|tagen?|nächten?|nacht|wochen?|monate?n?|jahre?n?))\b/i;
const ROEMISCH = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'], PAPIERSACHE = new Set(['icon', 'innen', 'zahl', 'jahr', 'uhr', 'kurve', 'kette', 'gegen', 'kalender']);
export function gestalteChronik(plan) {
  fuehreRegie(plan); const sz = plan.szenen, saat = plan.saat, de = sz.find(s => s.bild?.sprache)?.bild.sprache === 'de', frueher = plan.frueher, haupt = sz.find(s => s.bild?.person)?.bild.person || wer(saat), kleider = new Map();
  const ziehe = p => { if (!p) return p; const key = `${p.haut}${p.haar}${p.frisur}${p.rolle || ''}`; if (!kleider.has(key)) kleider.set(key, (frueher ? tracht : schlicht)(p, kleider.size + saat)); return kleider.get(key); };
  let ort = frueher ? 'dorf' : 'strasse', davor = '', tafelNr = 0, papierHinter = 9; const lichter = ['gold', 'tag', 'abend', 'nacht'];
  sz.forEach((s, i) => {
    const text = s.woerter.map(w => w.wort).join(' '), rein = text.replace(/[^\p{L}\d\s]/gu, ''); s.stoesse = s.woerter.filter((w, k) => w.betont && !s.woerter[k - 1]?.betont).map(w => w.start);
    if (!s.bild || ['tafeln', 'liste'].includes(s.bild.art)) s.bild = { art: 'figur', pose: 'zeigt', staerke: 2, person: haupt };
    const b = s.bild = { ...s.bild }; if (b.ort) ort = b.ort; s.ort = ort; for (const k of ['person', 'partner', 'zweite']) if (b[k]) b[k] = ziehe(b[k]); if (b.leute) b.leute = b.leute.map(ziehe);
    s.zeichen = [b.icon, b.icon2, ...(b.icons || [])].filter(Boolean); s.nein = !!b.nein; s.licht = lichter[(Math.floor(i / Math.max(3, sz.length / 5)) + saat) % 4];
    const wahl = i >= sz.length - 3 && s.stimme !== 'frage' ? wahlAus(text) : null;
    s.sicht = wahl ? 'platz' : PAPIERSACHE.has(b.art) && papierHinter > 0 ? 'tafel' : b.art === 'gruppe' && !b.dazu && REISE.test(rein) || b.art === 'gruppe' && REISE.test(rein) ? 'schatten' : ENDE.test(rein) && s.stimme !== 'frage' && i > sz.length / 2 ? 'leer' : 'platz'; papierHinter = s.sicht === 'tafel' ? 0 : papierHinter + 1;
    if (s.sicht === 'platz' && PAPIERSACHE.has(b.art)) { if (b.icon && b.art === 'icon') s.bild = { art: 'mit', icon: b.icon, icons: [], effekt: b.effekt, person: ziehe(haupt), pose: 'wundert', staerke: 2 }; else { s.sicht = 'tafel'; papierHinter = 0; } } // nie zwei gleiche Papierseiten hintereinander
    if (wahl) { const wo = x => (s.woerter.find(w => w.wort.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '') === x.split(/\s+/)[0].toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')) || s.woerter[0]).start; s.wahl = wahl; s.wahlStart = [wo(wahl[0]) - 0.05, Math.max(wo(wahl[1]), wo(wahl[0]) + 0.25) - 0.05]; s.bild = { art: 'figur', pose: 'denkt', staerke: 2, person: ziehe(haupt) }; }
    if (s.sicht === 'schatten') { s.zug = (b.leute || []).slice(0, 5).map(p => p || haupt); while (s.zug.length < 5) s.zug.push(ziehe(alsRolle('freund', saat + s.zug.length * 3))); s.geht = true; }
    if (s.sicht === 'tafel') { s.form = b.art === 'jahr' || b.art === 'zahl' || b.art === 'kalender' ? 'zahl' : b.art === 'uhr' ? 'uhr' : b.art === 'kurve' ? 'kurve' : b.art === 'gegen' && s.zeichen.length > 1 ? 'gegen' : b.art === 'kette' && s.zeichen.length > 1 ? 'kette' : 'ding'; if (b.art === 'kalender') Object.assign(b, { wert: b.tage || 365 });
      const laut = s.woerter.filter(w => w.betont), sauber = w => w.wort.replace(/[^\p{L}\p{N}'’-]/gu, ''); s.namen = laut.map(w => ({ text: sauber(w), start: w.start })).filter(n => n.text.length > 2).slice(0, 2); const kopf = b.schild || (laut[0] ? sauber(laut[0]) : ''); s.unterschrift = `${de ? 'TAFEL' : 'PLATE'} ${ROEMISCH[tafelNr++ % 12]}${kopf ? ` · ${kopf.toUpperCase()}` : ''}`; }
    s.shots = s.wahl ? ['weit'] : waehleShots(s, i + saat, davor); const lang = s.ende - s.start, bei = s.stoesse.map(x => x - 0.05).find(x => x - s.start > 0.9 && s.ende - x > 0.8); s.schnitt = s.shots.length > 1 && lang > 1.8 ? bei ?? (lang > 2.3 ? s.start + lang * 0.52 : Infinity) : Infinity; davor = (s.schnitt < Infinity ? s.shots[1] : s.shots[0]) || ''; s.raus = i % 3 === 2; s.schraeg = 0;
    if (s.sicht === 'platz' && s.bild.art === 'figur' && !s.bild.partner && !s.bild.zweite && ['dorf', 'strasse', 'burg'].includes(s.ort)) s.zuschauer = [[-20, 90, 1395, 0.5], [0, 262, 1330, 0.4], [1, 830, 1330, 0.4], [2, 985, 1400, 0.52]].slice(0, 2 + (i + saat) % 3).map(([, x, y, gr], n) => [ziehe(alsRolle('freund', saat + 11 + n * 3)), x, y, gr, SCHAUT[(n + i) % 4]]);
    const m = text.match(ZEIT)?.[1], jahr = text.match(/\b(1\d{3}|20[0-2]\d)\b/)?.[1]; s.zeit = s.sicht !== 'tafel' && (jahr || (m && m.toUpperCase())) || null;
    const papierseite = s.sicht === 'tafel', n = s.woerter.at(-1).satz + 1; s.textY = papierseite ? 240 : s.zeit ? 330 : 250; s.texte = Array.from({ length: n }, (_, k) => { const ws = s.woerter.filter(w => w.satz === k); return { von: ws[0].start, ...setze(ws, papierseite ? TITEL : LAUT, papierseite ? 830 : 920, papierseite ? 300 : 330, papierseite ? 92 : 84) }; });
    s.blende = i > 0 && (s.licht !== sz[i - 1].licht || s.sicht === 'schatten');
  });
  return plan;
}

let A = null;
export function zeichneChronik(g, t, plan, bilder) {
  let nr = plan.szenen.findIndex(s => t < s.ende); if (nr < 0) nr = plan.szenen.length - 1; g.globalAlpha = 1; const s = plan.szenen[nr], n = plan.szenen[nr + 1]; szene(g, plan, nr, t, bilder);
  // Neue Tageszeit: das Bild löst sich weich auf. Eine Papierseite schiebt sich herein wie eine umgeblätterte Seite.
  const seite = n && (n.sicht === 'tafel') !== (s.sicht === 'tafel'), rest = n ? n.start - t : 9; if (!n || rest > VERLAUF || rest < 0 && t < s.ende - VERLAUF) return; const p = beide(1 - klemm((s.ende - t) / VERLAUF)); if (p <= 0 || !(seite || n.blende)) return;
  A ||= flaeche(W, H); const k = A.getContext('2d'); k.globalAlpha = 1; szene(k, plan, nr + 1, Math.max(t, n.start), bilder); if (seite) { const x = W * (1 - p); g.save(); g.shadowColor = 'rgba(20,8,2,.7)'; g.shadowBlur = 60; g.drawImage(A, x, 0); g.restore(); } else { g.globalAlpha = p; g.drawImage(A, 0, 0); g.globalAlpha = 1; }
}
let geladen = null;
export const ladeSchriftChronik = () => (geladen ||= Promise.all([['WvaChronik', 'cinzel-900.woff2'], ['WvaFell', 'fell-italic.woff2'], ['WvaBreit', 'archivo-breit-900.woff2']].map(async ([name, datei]) => document.fonts.add(await new FontFace(name, `url(${new URL(`./lib/${datei}`, import.meta.url).href})`).load()))).catch(e => { geladen = null; throw e; }));
export const ladeChronik = plan => ladePower(plan.szenen);

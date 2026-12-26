// Gezeichnete Personen für den Stil „Power": Gesicht, Haare, Kleidung, Mund bewegt sich mit der Stimme.
// Jede Pose besteht aus Gelenkpunkten, Ursprung = Boden unter der Figur, Höhe ca. 660. Alles hängt nur von der Zeit ab.
import { klemm, mische, ROT } from './bewegung.js';
import { TATEN } from './taten.js';
import { TATEN2 } from './taten2.js';

const KANTE = '#4a1c6e', KONTUR = '#17131a', WEISS = '#ffffff', ARM = 118, BEIN = 122, KOPF = 88;
// In jedem Video spielen zwei verschiedene Personen: die Hauptfigur und der Zuschauer, der dazwischenruft.
// frisur: kurz, locken, dutt, lang, glatze, bob, zopf, tuch. jacke: pulli (mit Kapuze), hemd, shirt, kittel, anzug, robe, ruestung, weste, raumanzug.
export const LEUTE = [
  { haut: '#f2b98f', wange: '#e98a6d', haar: '#4a2c1d', frisur: 'kurz', oben: '#2f6fed', oben2: '#1d4fb8', hose: '#3a4160', schuh: '#f7f3ea' },
  { haut: '#8d5a3b', wange: '#a8583f', haar: '#1f1512', frisur: 'locken', oben: '#ff8a3d', oben2: '#d9641c', hose: '#4b6b8f', schuh: '#e5432b' },
  { haut: '#f7cba6', wange: '#f09a84', haar: '#b5482a', frisur: 'dutt', oben: '#12a594', oben2: '#0b7a6e', hose: '#5a3d6b', schuh: '#ffd166' },
  { haut: '#c98b5e', wange: '#c96a4c', haar: '#2a1a14', frisur: 'lang', oben: '#8b5cf6', oben2: '#6a3fd1', hose: '#2f4858', schuh: '#f7f3ea' },
  { haut: '#e8b48a', wange: '#dd8a68', haar: '#1b1512', frisur: 'kurz', bart: true, brille: true, jacke: 'hemd', oben: '#e5432b', oben2: '#a82a18', hose: '#2f3a56', schuh: '#c98b5e' },
  { haut: '#6f4329', wange: '#8f4a35', haar: '#17100d', frisur: 'bob', jacke: 'shirt', oben: '#ffd166', oben2: '#d9a32e', hose: '#3a6b8f', schuh: '#ffffff' },
  { haut: '#fbd9bd', wange: '#f3a592', haar: '#e2b04a', frisur: 'zopf', jacke: 'shirt', oben: '#ff7fb0', oben2: '#d9548a', hose: '#40508f', schuh: '#ffffff' },
  { haut: '#d9a274', wange: '#cf7a58', haar: '#2f6b6b', frisur: 'tuch', oben: '#d97a4a', oben2: '#ad562b', hose: '#4a3a5a', schuh: '#f7f3ea' },
  { haut: '#a86f47', wange: '#b5614a', haar: '#17100d', frisur: 'kurz', hut: 'cap', hutfarbe: '#e5432b', jacke: 'shirt', oben: '#3fae5f', oben2: '#2b8246', hose: '#2b2f3a', schuh: '#ffffff' },
  { haut: '#f0c09a', wange: '#e38f75', haar: '#8a5a34', frisur: 'lang', brille: true, jacke: 'hemd', oben: '#58b4ff', oben2: '#2d83cc', hose: '#5b4636', schuh: '#e5432b' },
];
export const wer = (saat, zuschauer) => LEUTE[(saat + (zuschauer ? 1 + Math.floor(saat / LEUTE.length) % (LEUTE.length - 1) : 0)) % LEUTE.length];
// Wer sonst noch vorkommt: Berufe, Familie, Figuren aus alter Zeit. Gesicht und Haut wechseln mit dem Video, die Kleidung zeigt, wer es ist.
const ROLLEN = {
  arzt: { jacke: 'kittel', oben: '#ffffff', oben2: '#9fc3d9', stetho: true, brille: true }, forscher: { jacke: 'kittel', oben: '#ffffff', oben2: '#b9c4cf', brille: true, wild: true }, lehrer: { jacke: 'hemd', oben: '#7d5033', oben2: '#5a3823', brille: true },
  koch: { hut: 'koch', jacke: 'hemd', oben: '#ffffff', oben2: '#b9c4cf' }, polizei: { hut: 'polizei', jacke: 'hemd', oben: '#2b4a8f', oben2: '#1b3268', hose: '#1f2a44', stern: true }, pilot: { hut: 'kapitaen', jacke: 'anzug', oben: '#1f2a44', oben2: '#121a30', hose: '#1f2a44' }, kapitaen: { hut: 'kapitaen', jacke: 'anzug', oben: '#2f4f8f', oben2: '#1d3566', hose: '#f0ece2', bart: true },
  matrose: { hut: 'matrose', jacke: 'streifen', oben: '#ffffff', oben2: '#2f6fed', hose: '#2f4f8f' }, pirat: { hut: 'pirat', jacke: 'streifen', oben: '#ffffff', oben2: '#e5432b', hose: '#3a2c22', bart: true, klappe: true }, koenig: { hut: 'krone', jacke: 'robe', oben: '#a8243c', oben2: '#7a1528', bart: true }, koenigin: { hut: 'krone', jacke: 'robe', frisur: 'lang', oben: '#7a3fb0', oben2: '#572a82' },
  ritter: { hut: 'helm', jacke: 'ruestung', oben: '#aeb8c4', oben2: '#77838f', hose: '#8d98a5', schuh: '#77838f' }, wikinger: { hut: 'wikinger', jacke: 'weste', oben: '#7d5033', oben2: '#5a3823', bart: true, haar: '#c96a2c' }, roemer: { hut: 'roemer', jacke: 'ruestung', oben: '#d9a32e', oben2: '#a8761b', hose: '#a8243c' }, pharao: { hut: 'pharao', jacke: 'robe', oben: '#f0ece2', oben2: '#d9a32e' }, bauer: { hut: 'stroh', jacke: 'latz', oben: '#d9544a', oben2: '#3f64a8', hose: '#3f64a8' }, steinzeit: { jacke: 'fell', frisur: 'lang', bart: true, wild: true, oben: '#a9714a', oben2: '#5a3823', hose: '#a9714a', schuh: '#7d5033' },
  astronaut: { hut: 'astronaut', jacke: 'raumanzug', oben: '#f4f7fa', oben2: '#9fb0c2', hose: '#f4f7fa', schuh: '#9fb0c2' }, feuerwehr: { hut: 'feuerwehr', jacke: 'raumanzug', oben: '#c9341f', oben2: '#ffd84d', hose: '#c9341f', schuh: '#22242c' }, arbeiter: { hut: 'bauhelm', jacke: 'weste', oben: '#ff8a3d', oben2: '#ffd84d', hose: '#3f64a8' }, chef: { jacke: 'anzug', oben: '#2b2f3a', oben2: '#15171d', hose: '#2b2f3a', schuh: '#15171d' }, sportler: { hut: 'stirnband', jacke: 'shirt', oben: '#ffffff', oben2: '#e5432b', hose: '#e5432b' }, musiker: { hut: 'zylinder', jacke: 'anzug', oben: '#5a2a6b', oben2: '#3d1b4a', hose: '#22242c' }, dieb: { hut: 'maske', jacke: 'streifen', oben: '#ffffff', oben2: '#22242c', hose: '#22242c' }, held: { hut: 'cape', jacke: 'shirt', oben: '#2f6fed', oben2: '#e5432b', hose: '#1d4fb8', schuh: '#e5432b' },
  kind: { klein: 0.72, jacke: 'shirt', oben: '#ffd166', oben2: '#e5432b', hose: '#2f6fed' }, baby: { klein: 0.6, frisur: 'glatze', jacke: 'shirt', oben: '#bfe8ff', oben2: '#58b4ff', hose: '#bfe8ff', schuh: '#ffffff' }, oma: { frisur: 'dutt', haar: '#d5d9e0', brille: true, jacke: 'hemd', oben: '#b06a9a', oben2: '#844a72' }, opa: { frisur: 'glatze', bart: true, haar: '#e6e9ee', brille: true, jacke: 'hemd', oben: '#5f8a5a', oben2: '#41663d' },
  mutter: { frisur: 'bob', jacke: 'hemd', oben: '#d9544a', oben2: '#a8362d' }, vater: { frisur: 'kurz', bart: true, jacke: 'hemd', oben: '#3f7a6b', oben2: '#2a584c' }, freund: {},
};
export const ROLLEN_NAMEN = Object.keys(ROLLEN);
export const alsRolle = (rolle, saat) => { const r = ROLLEN[rolle]; if (!r) return null; const basis = LEUTE[(saat * 3 + 4 + ROLLEN_NAMEN.indexOf(rolle)) % LEUTE.length], { hut, hutfarbe, brille, ...rest } = basis; return { ...rest, ...(rolle === 'freund' ? { hut, hutfarbe, brille } : { bart: false, frisur: r.bart || basis.frisur === 'tuch' && r.hut ? 'kurz' : basis.frisur }), ...r, rolle }; };

function knick(a, b, l1, l2, seite) { // Ellbogen oder Knie
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(1, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01)), m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * seite;
  return [a[0] + (dx * m - dy * h) / d, a[1] + (dy * m + dx * h) / d];
}
// Ellbogen zeigen immer nach außen und unten, sonst sieht der Arm gebrochen aus.
const ellbogen = (s, h, aussen) => { const gut = p => (p[0] - s[0]) * aussen + 0.8 * (p[1] - s[1]), a = knick(s, h, ARM, ARM, 1), b = knick(s, h, ARM, ARM, -1); return gut(a) > gut(b) ? a : b; };
const reicht = (a, b, max) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(1, max / Math.max(1, d)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }; // Arme und Beine werden nie länger

// haende: [links, rechts], blick -1..1, auge: wohin die Pupillen schauen
const POSEN = {
  steht: t => ({ hals: [0, -452 + 4 * Math.sin(t * 3)], huefte: [0, -250], haende: [[-128, -212], [172, -392 + 26 * Math.sin(t * 6)]], fuesse: [[-56, 0], [56, 0]], gesicht: 'redet', kopf: 0.05 * Math.sin(t * 4) }),
  wundert: t => { const z = 14 * Math.sin(t * 5); return { hals: [6, -448], huefte: [0, -248], haende: [[-215, -400 - z], [225, -400 - z]], fuesse: [[-62, 0], [62, 0]], gesicht: 'staunt', kopf: 0.13 + 0.06 * Math.sin(t * 2.5) }; },
  denkt: t => ({ hals: [0, -450], huefte: [0, -248], haende: [[118, -300], [76, -488 + 4 * Math.sin(t * 5)]], fuesse: [[-54, 0], [58, 0]], gesicht: 'denkt', auge: [0.6, -0.8], kopf: 0.1 + 0.04 * Math.sin(t * 2) }),
  erschrickt: t => { const z = 5 * Math.sin(t * 47); return { hals: [z, -440], huefte: [0, -240], haende: [[-92 + z, -520], [92 + z, -520]], fuesse: [[-74, 0], [74, 0]], gesicht: 'schock' }; },
  zeigt: t => ({ hals: [-8, -450], huefte: [0, -250], haende: [[-128, -216], [240, -520 + 12 * Math.sin(t * 8)]], fuesse: [[-60, 0], [58, 0]], gesicht: 'redet', blick: 0.7, auge: [0.8, -0.4], finger: true }),
  haelt: t => ({ hals: [0, -452], huefte: [0, -250], haende: [[-128, -212], [172, -430 + 10 * Math.sin(t * 5)]], fuesse: [[-56, 0], [56, 0]], gesicht: 'redet', blick: 0.4, auge: [0.9, 0.1] }),
  handy: t => ({ hals: [14, -440 + 3 * Math.sin(t * 2)], huefte: [0, -248], haende: [[62, -380], [104, -392]], fuesse: [[-54, 0], [56, 0]], gesicht: 'neutral', blick: 0.5, auge: [0.5, 1], kopf: 0.16, telefon: true }),
  muede: t => ({ hals: [30, -412 + 7 * Math.sin(t * 2)], huefte: [0, -232], haende: [[-52, -176], [112, -172]], fuesse: [[-55, 0], [50, 0]], gesicht: 'muede', kopf: 0.26 + 0.05 * Math.sin(t * 2) }),
  jubelt: t => { const s = Math.abs(Math.sin(t * 6.5)) * 70; return { hoch: s, hals: [0, -448], huefte: [0, -245], haende: [[-205, -640 + 16 * Math.sin(t * 13)], [205, -640 - 16 * Math.sin(t * 13)]], fuesse: [[-92 - s * 0.3, s * 0.35], [92 + s * 0.3, s * 0.35]], gesicht: 'freude' }; },
  geht: t => { const w = t * 7.5, s = Math.sin(w), c = Math.cos(w); return { hoch: Math.abs(c) * 10, hals: [16, -448], huefte: [0, -248], haende: [[20 + 88 * s, -250 - 18 * Math.abs(s)], [20 - 88 * s, -250 - 18 * Math.abs(s)]], fuesse: [[-100 * s, -34 * Math.max(0, -c)], [100 * s, -34 * Math.max(0, c)]], gesicht: 'redet', blick: 0.8, auge: [0.7, 0], lauf: true }; },
  rennt: t => { const w = t * 13; return { hoch: Math.abs(Math.sin(w)) * 26, hals: [58, -436], huefte: [0, -245], haende: [[62 + 150 * Math.sin(w), -310 - 40 * Math.cos(w)], [62 - 150 * Math.sin(w), -310 + 40 * Math.cos(w)]], fuesse: [[-150 * Math.sin(w), -70 + 70 * Math.cos(w)], [150 * Math.sin(w), -70 - 70 * Math.cos(w)]], gesicht: 'schock', blick: 1, auge: [0.9, 0], kopf: 0.1, lauf: true }; },
  schreit: t => ({ hals: [18 + 5 * Math.sin(t * 40), -442], huefte: [0, -240], haende: [[-130, -300], [245, -480 + 8 * Math.sin(t * 30)]], fuesse: [[-90, 0], [85, 0]], gesicht: 'wut', blick: 0.6, auge: [0.6, 0], finger: true }),
  sitzt: t => ({ hals: [-22, -352 + 5 * Math.sin(t * 2)], huefte: [-50, -158], haende: [[86, -204], [108, -192]], fuesse: [[92, 0], [138, 0]], gesicht: 'muede', blick: 0.5, stuhl: true, kopf: 0.08 }),
  ...TATEN, ...TATEN2,
};
export const LEUTE_POSEN = [...Object.keys(POSEN), 'schlaeft', 'liegestuetz', 'zittert'];
export const gelenke = (pose, t, u = 2) => (POSEN[pose] || POSEN.steht)(t, u); // nur die Gelenkpunkte, für Strichmännchen
export const liegt = pose => pose === 'liegestuetz' || pose === 'zittert' || pose === 'schlaeft';

// ---------- Formen sammeln und zeichnen: weißer Rand um die ganze Figur wie bei einem Aufkleber, dunkle Linie um jedes Teil
// Der Comic-Stil malt ohne weißen Rand und mit Licht: oben links hell, unten rechts dunkel, damit alles rund wirkt.
export const malart = { rand: true, weich: false, kontur: true, figur: null }; // figur = andere Zeichenart für Personen, kontur false = nur eine zarte Kante statt der schwarzen Linie
const umriss = weg => {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const pt = (x, y) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); };
  weg({ moveTo: pt, lineTo: pt, quadraticCurveTo: (q, r, x, y) => { pt(q, r); pt(x, y); }, bezierCurveTo: (q, r, v, w, x, y) => { pt(q, r); pt(v, w); pt(x, y); }, ellipse: (x, y, rx, ry) => { pt(x - rx, y - ry); pt(x + rx, y + ry); }, arc: (x, y, r) => { pt(x - r, y - r); pt(x + r, y + r); }, rect: (x, y, w, h) => { pt(x, y); pt(x + w, y + h); }, roundRect: (x, y, w, h) => { pt(x, y); pt(x + w, y + h); }, closePath() {} });
  return [a, b, c, d];
};
function mappe(g) {
  const liste = [];
  const licht = (weg, dick) => {
    const [a, b, c, d] = umriss(weg), r = Math.max(c - a, d - b) + dick; if (!(r > 40 && r < 2000)) return null;
    const v = g.createRadialGradient(a + (c - a) * 0.3, b + (d - b) * 0.2, r * 0.05, a + (c - a) * 0.42, b + (d - b) * 0.4, r * 0.8);
    v.addColorStop(0, 'rgba(255,238,205,.26)'); v.addColorStop(0.42, 'rgba(255,220,180,0)'); v.addColorStop(1, 'rgba(70,10,60,.34)'); return v;
  };
  const zug = (g, p) => { g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); };
  return {
    linie: (farbe, dicke, ...p) => liste.push({ farbe, mal: (mehr, f) => { g.strokeStyle = f; g.lineWidth = dicke + mehr; zug(g, p); g.stroke(); }, hell: () => { if (dicke < 20) return; g.save(); g.lineWidth = dicke * 0.3; g.strokeStyle = 'rgba(255,238,205,.2)'; g.translate(-dicke * 0.2, -dicke * 0.14); zug(g, p); g.stroke(); g.translate(dicke * 0.46, dicke * 0.3); g.strokeStyle = 'rgba(38,8,60,.16)'; zug(g, p); g.stroke(); g.restore(); } }),
    form: (farbe, weg, rund = 0) => liste.push({ farbe, mal: (mehr, f) => { g.fillStyle = g.strokeStyle = f; g.lineWidth = rund + mehr; g.beginPath(); weg(g); g.fill(); if (rund + mehr > 0) g.stroke(); }, hell: () => { const v = licht(weg, rund); if (!v) return; g.fillStyle = g.strokeStyle = v; g.beginPath(); weg(g); g.fill(); } }),
    innen: mal => liste.push({ innen: mal }),
    fertig() {
      g.lineCap = g.lineJoin = 'round';
      if (malart.rand) for (const x of liste) if (!x.innen) x.mal(30, WEISS);
      for (const x of liste) if (x.innen) { g.save(); x.innen(g); g.restore(); } else { if (malart.kontur) x.mal(malart.rand ? 12 : 8, KONTUR); else x.mal(5, KANTE); x.mal(0, x.farbe); if (malart.weich) x.hell(); }
    },
  };
}
const kreis = (x, y, rx, ry = rx, w = 0) => g => { g.moveTo(x + rx * Math.cos(w), y + rx * Math.sin(w)); g.ellipse(x, y, rx, ry, w, 0, 6.2832); };

// teil 'hinten' = nur die langen Haare, die hinter den Schultern liegen.
// Kopf mit eigenem Koordinatensystem: Mitte = 0,0. laut = Lautstärke der Stimme, dann geht der Mund auf.
function kopf(m, x, y, dreh, p, art, t, laut, blick, auge, teil) {
  const r = KOPF, c = Math.cos(dreh), s = Math.sin(dreh), an = (px, py) => [x + px * c - py * s, y + px * s + py * c];
  const k = (px, py, rx, ry = rx) => { const [a, b] = an(px, py); return kreis(a, b, rx, ry, dreh); };
  const weg = (...q) => g => { const z = q.map(e => e.length === 2 ? an(...e) : [...an(e[0], e[1]), ...an(e[2], e[3])]); g.moveTo(...z[0]); for (const e of z.slice(1)) e.length === 2 ? g.lineTo(...e) : g.quadraticCurveTo(...e); g.closePath(); };
  const v = blick * 20;
  if (teil === 'hinten') {
    if (p.frisur === 'zopf') for (const q of [-1, 1]) m.form(p.haar, weg([q * r * 0.7, -10], [q * r * 1.75, 10, q * r * 1.42, r * 1.02], [q * r * 0.95, r * 0.7, q * r * 0.7, 30]));
    if (p.frisur === 'bob') m.form(p.haar, weg([-r * 1.1, -20], [-r * 1.05, -r * 1.3, 0, -r * 1.2], [r * 1.05, -r * 1.3, r * 1.1, -20], [r * 1.24, r * 0.7, r * 1.02, r * 0.78], [-r * 1.02, r * 0.78], [-r * 1.24, r * 0.7, -r * 1.1, -20]));
    if (p.frisur === 'lang') m.form(p.haar, weg([-r * 1.06, -20], [-r * 1.05, -r * 1.35, 0, -r * 1.22], [r * 1.05, -r * 1.35, r * 1.06, -20], [r * 1.2, r * 1.2, r * 0.72, r * 1.3], [-r * 0.72, r * 1.3], [-r * 1.2, r * 1.2, -r * 1.06, -20])); return; }
  if (p.frisur === 'tuch') m.form(p.haar, k(0, 6, r * 1.13, r * 1.16));
  if (p.frisur === 'dutt' && !p.hut) m.form(p.haar, k(-v * 0.6, -r * 1.24, 42, 38));
  if (p.frisur === 'locken') { m.form(p.haar, g => { for (let i = 0; i < 9; i++) { const w = Math.PI * (0.98 + i * 0.13); k(Math.cos(w) * r * 0.98, Math.sin(w) * r * 0.92 - 8, 36)(g); } }); }
  if (p.frisur !== 'tuch') for (const q of [-1, 1]) if (q * blick < 0.6) m.form(p.haut, k(q * r * 0.98 - v * 0.4, 8, 17, 22));
  m.form(p.haut, p.frisur === 'tuch' ? k(v * 0.4, 6, r * 0.8, r * 0.86) : k(0, 0, r, r * 0.98));
  if (p.bart) m.form(p.haar, weg([-r * 0.99, 2], [-r * 1.02, r * 1.0, 0, r * 1.2], [r * 1.02, r * 1.0, r * 0.99, 2], [r * 0.82, r * 0.34, r * 0.42 + v, r * 0.3], [v, r * 0.2, -r * 0.42 + v, r * 0.3], [-r * 0.82, r * 0.34, -r * 0.99, 2]));
  // Haare vorn
  if (p.frisur === 'glatze' || p.frisur === 'tuch') { if (p.rolle === 'opa') for (const q of [-1, 1]) m.form(p.haar, k(q * r * 0.96, -14, 20, 30)); }
  else if (p.frisur === 'kurz') m.form(p.haar, weg([-r * 1.0, -6], [-r * 1.16, -r * 0.95, -r * 0.42, -r * 1.12], [-r * 0.3, -r * 1.42, r * 0.02, -r * 1.16], [r * 0.32, -r * 1.42, r * 0.44, -r * 1.08], [r * 1.12, -r * 1.0, r * 1.0, -6], [r * 0.86, -r * 0.3, r * 0.62 + v, -r * 0.62], [r * 0.3 + v, -r * 0.48, r * 0.12 + v, -r * 0.7], [-r * 0.2 + v, -r * 0.46, -r * 0.52 + v, -r * 0.62], [-r * 0.86, -r * 0.34, -r * 1.0, -6]));
  else if (p.frisur === 'locken') m.form(p.haar, g => { for (let i = 0; i < 5; i++) k((i - 2) * 33 + v * 0.7, -r * (0.8 - 0.05 * Math.abs(i - 2)), 27)(g); });
  else m.form(p.haar, weg([-r * 1.0, 4], [-r * 1.12, -r * 1.12, 0, -r * 1.12], [r * 1.12, -r * 1.12, r * 1.0, 4], [r * 0.92, -r * 0.42, r * 0.34 + v, -r * 0.78], [-r * 0.35 + v, -r * 0.46, -r * 1.0, 4]));
  if (p.wild && p.frisur !== 'tuch') for (const q of [-1, 1]) m.form(p.haar, weg([q * r * 0.6, -r * 0.8], [q * r * 1.5, -r * 1.0], [q * r * 1.12, -r * 0.55], [q * r * 1.5, -r * 0.3], [q * r * 0.95, -r * 0.1]));
  m.innen(g => {
    g.translate(x, y); g.rotate(dreh); g.translate(v, 7); g.lineCap = g.lineJoin = 'round';
    const zu = ['schlaf', 'gaehnt', 'presst', 'schluckt', 'ekel'].includes(art) || (t % 2.7) < 0.1, weit = art === 'schock' ? 1.3 : art === 'staunt' ? 1.16 : 1, [ax, ay] = auge || [0, 0];
    g.fillStyle = p.wange; g.globalAlpha *= 0.6; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * 50, 27, 15, 10, 0, 0, 7); g.fill(); } g.globalAlpha /= 0.6;
    g.strokeStyle = g.fillStyle = KONTUR; g.lineWidth = 7;
    for (const q of [-1, 1]) {
      const ex = q * 32, ey = -4;
      if (zu) { g.beginPath(); g.arc(ex, ey - 4, 15, 0.25, Math.PI - 0.25); g.stroke(); continue; }
      if (p.klappe && q > 0) { g.fillStyle = KONTUR; g.beginPath(); g.ellipse(ex, ey, 25, 25, 0, 0, 7); g.fill(); g.lineWidth = 7; g.beginPath(); g.moveTo(ex - 20, ey - 16); g.lineTo(-r, ey - 48); g.stroke(); continue; }
      if (art === 'verliebt') { g.fillStyle = '#ff3d62'; g.lineWidth = 5; g.beginPath(); g.moveTo(ex, ey + 24); g.bezierCurveTo(ex - 40, ey - 2, ex - 22, ey - 30, ex, ey - 8); g.bezierCurveTo(ex + 22, ey - 30, ex + 40, ey - 2, ex, ey + 24); g.fill(); g.stroke(); continue; }
      if (art === 'freude' ) { g.beginPath(); g.arc(ex, ey + 8, 16, Math.PI + 0.2, -0.2); g.stroke(); continue; }
      g.fillStyle = WEISS; g.beginPath(); g.ellipse(ex, ey, 18 * weit, 22 * weit, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke();
      g.fillStyle = KONTUR; g.beginPath(); g.arc(ex + ax * 7, ey + ay * 9, art === 'schock' ? 7 : 10.5, 0, 7); g.fill();
      g.fillStyle = WEISS; g.beginPath(); g.arc(ex + ax * 7 + 3.5, ey + ay * 9 - 4, 3.4, 0, 7); g.fill();
      if (art === 'muede') { g.fillStyle = p.haut; g.beginPath(); g.rect(ex - 24, ey - 30, 48, 27); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(ex - 18, ey - 3); g.lineTo(ex + 18, ey - 3); g.stroke(); }
    }
    // Augenbrauen zeigen das Gefühl
    const br = { wut: [-34, -22], muede: [-30, -36], staunt: [-46, -46], schock: [-50, -44], freude: [-36, -40], denkt: [-34, -34], traurig: [-32, -48], gaehnt: [-36, -46], presst: [-32, -22], klappert: [-34, -44], streng: [-38, -26], ekel: [-34, -22], verliebt: [-40, -46] }[art] || [-38, -38];
    g.lineWidth = 8; for (const q of [-1, 1]) { const heb = art === 'denkt' && q > 0 ? -14 : 0; g.beginPath(); g.moveTo(q * 50, br[0] + (art === 'wut' ? -8 : 0) + heb); g.lineTo(q * 18, br[1] + heb); g.stroke(); }
    g.strokeStyle = KONTUR; g.lineWidth = 5; g.beginPath(); g.arc(2, 18, 6, 0.3, Math.PI - 0.5); g.stroke(); // Nase
    // Mund
    const mund = (b, h, oben = 0) => { g.beginPath(); g.moveTo(-b, 42); g.quadraticCurveTo(0, 42 - oben, b, 42); g.quadraticCurveTo(b * 0.8, 42 + h * 1.5, 0, 42 + h * 1.5); g.quadraticCurveTo(-b * 0.8, 42 + h * 1.5, -b, 42); g.closePath(); g.fillStyle = '#6d1626'; g.fill(); if (h > 9) { g.save(); g.clip(); g.fillStyle = '#f2687a'; g.beginPath(); g.ellipse(0, 42 + h * 1.45, b * 0.62, h * 0.55, 0, 0, 7); g.fill(); g.fillStyle = WEISS; g.fillRect(-b, 40 - oben, b * 2, 7 + oben / 2); g.restore(); } g.lineWidth = 5; g.stroke(); };
    g.lineWidth = 7;
    if (art === 'kaut') { g.beginPath(); g.ellipse(6 * Math.sin(t * 9), 49, 15 + 3 * Math.sin(t * 18), 5 + 3 * Math.cos(t * 18), 0, 0, 7); g.stroke(); }
    else if (art === 'gaehnt') { g.fillStyle = '#6d1626'; g.beginPath(); g.ellipse(0, 54, 21, 31, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = '#f2687a'; g.beginPath(); g.ellipse(0, 73, 13, 9, 0, 0, 7); g.fill(); }
    else if (art === 'zaehne' || art === 'klappert' || art === 'presst') { const h = art === 'klappert' ? 14 + 5 * Math.sin(t * 60) : 15; g.fillStyle = WEISS; g.beginPath(); g.roundRect(-25, 38, 50, h, 6); g.fill(); g.lineWidth = 5; g.stroke(); g.lineWidth = 3; for (const x of [-10, 6]) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 36 + h); g.stroke(); } }
    else if (art === 'schluckt') { g.beginPath(); g.ellipse(0, 48, 9, 7, 0, 0, 7); g.fillStyle = '#6d1626'; g.fill(); g.stroke(); }
    else if (art === 'beisst') mund(24, 17); else if (art === 'traurig') { if (laut > 0.25) mund(17, 4 + 12 * laut, 12); else { g.beginPath(); g.arc(0, 66, 20, Math.PI + 0.4, -0.4); g.stroke(); } }
    else if (art === 'ekel') { g.beginPath(); g.moveTo(-26, 50); g.quadraticCurveTo(-13, 38, 0, 50); g.quadraticCurveTo(13, 62, 26, 48); g.stroke(); g.fillStyle = '#7fbf5a'; g.beginPath(); g.ellipse(12, 64, 11, 13, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); }
    else if (art === 'freude' || art === 'verliebt') mund(31, 18 + 8 * laut); else if (art === 'wut') mund(24 + 6 * laut, 10 + 17 * laut, 12);
    else if (art === 'staunt' || art === 'schock') { g.fillStyle = '#6d1626'; g.beginPath(); g.ellipse(0, 51, 11 + 5 * laut, (art === 'schock' ? 17 : 9) + 11 * laut, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); }
    else if (art === 'schlaf') { g.beginPath(); g.ellipse(0, 48, 8, 6 + 3 * Math.sin(t * 2), 0, 0, 7); g.stroke(); }
    else if (laut > 0.22 && art !== 'muede') mund(20, 5 + 16 * laut);
    else { g.beginPath(); if (art === 'muede') g.arc(0, 62, 18, Math.PI + 0.5, -0.5); else if (art === 'denkt') { g.moveTo(-14, 48); g.lineTo(16, 43); } else g.arc(0, 32, 22, 0.55, Math.PI - 0.55); g.stroke(); }
    if (p.brille) { g.strokeStyle = KONTUR; g.lineWidth = 8; for (const q of [-1, 1]) { g.beginPath(); g.roundRect(q * 34 - 27, -32, 54, 54, 22); g.save(); g.globalAlpha *= 0.18; g.fillStyle = WEISS; g.fill(); g.restore(); g.stroke(); } g.beginPath(); g.moveTo(-7, -6); g.lineTo(7, -6); g.moveTo(-61, -8); g.lineTo(-r + 6, -14); g.moveTo(61, -8); g.lineTo(r - 6, -14); g.stroke(); }
  });
  if (p.hut) HUETE[p.hut]?.({ x, y, m, r, k, weg, v, p, an, dreh, t });
}

// Hüte sitzen über den Augenbrauen. Alle Punkte liegen im Koordinatensystem des Kopfes.
const HUETE = {
  haube: ({ m, r, weg, p, x, y, dreh }) => { m.form('#efe4cb', weg([-r * 1.02, r * 0.52], [-r * 1.36, -r * 1.3, 0, -r * 1.36], [r * 1.36, -r * 1.3, r * 1.02, r * 0.52], [r * 0.82, r * 0.5], [r * 0.98, -r * 0.62, r * 0.3, -r * 0.74], [0, -r * 0.78, -r * 0.3, -r * 0.74], [-r * 0.98, -r * 0.62, -r * 0.82, r * 0.5])); m.innen(g => { g.translate(x, y); g.rotate(dreh); g.strokeStyle = p.hutfarbe || '#a8332a'; g.lineWidth = 9; g.beginPath(); g.moveTo(-r * 0.99, r * 0.34); g.bezierCurveTo(-r * 1.12, -r * 1.24, r * 1.12, -r * 1.24, r * 0.99, r * 0.34); g.stroke(); }); },
  barett: ({ m, r, weg, p }) => { m.form(p.hutfarbe || '#3d5a3a', weg([-r * 1.02, -r * 0.6], [-r * 1.6, -r * 1.35, -r * 0.2, -r * 1.42], [r * 1.5, -r * 1.5, r * 1.02, -r * 0.6], [0, -r * 0.92, -r * 1.02, -r * 0.6])); m.form('#efe4cb', weg([r * 0.62, -r * 0.92], [r * 0.9, -r * 1.7, r * 1.62, -r * 2.0], [r * 1.24, -r * 1.3, r * 0.76, -r * 0.88])); },
  gugel: ({ m, r, weg, p }) => m.form(p.hutfarbe || '#6b4a2f', weg([-r * 1.06, r * 0.42], [-r * 1.4, -r * 1.3, 0, -r * 1.4], [r * 1.4, -r * 1.3, r * 1.06, r * 0.42], [r * 0.84, r * 0.5], [r * 0.94, -r * 0.58, 0, -r * 0.7], [-r * 0.94, -r * 0.58, -r * 0.84, r * 0.5])),
  krone: ({ m, r, weg, k }) => { m.form('#ffc42e', weg([-r * 0.86, -r * 0.55], [-r * 0.98, -r * 1.55], [-r * 0.46, -r * 1.15], [0, -r * 1.72], [r * 0.46, -r * 1.15], [r * 0.98, -r * 1.55], [r * 0.86, -r * 0.55], [0, -r * 0.78, -r * 0.86, -r * 0.55])); for (const [x, f] of [[-0.45, '#e5432b'], [0, '#2f6fed'], [0.45, '#e5432b']]) m.form(f, k(x * r, -r * 0.92, 9)); },
  koch: ({ m, r, k, weg }) => { for (const [x, y, q] of [[-0.55, -1.5, 0.5], [0.55, -1.5, 0.5], [0, -1.72, 0.56]]) m.form('#ffffff', k(x * r, y * r, q * r)); m.form('#ffffff', weg([-r * 0.84, -r * 0.55], [-r * 0.8, -r * 1.4], [r * 0.8, -r * 1.4], [r * 0.84, -r * 0.55], [0, -r * 0.8, -r * 0.84, -r * 0.55])); },
  polizei: ({ m, r, weg, k }) => { m.form('#2b4a8f', weg([-r * 0.92, -r * 0.62], [-r * 1.2, -r * 1.42, 0, -r * 1.55], [r * 1.2, -r * 1.42, r * 0.92, -r * 0.62])); m.form('#15171d', weg([-r * 0.92, -r * 0.6], [0, -r * 0.86, r * 0.92, -r * 0.6], [r * 0.7, -r * 0.28, 0, -r * 0.42], [-r * 0.7, -r * 0.28, -r * 0.92, -r * 0.6])); m.form('#ffc42e', k(0, -r * 1.08, 17)); },
  kapitaen: ({ m, r, weg, k }) => { m.form('#ffffff', weg([-r * 0.92, -r * 0.7], [-r * 1.3, -r * 1.5, 0, -r * 1.56], [r * 1.3, -r * 1.5, r * 0.92, -r * 0.7])); m.form('#1f2a44', weg([-r * 0.92, -r * 0.92], [0, -r * 1.1, r * 0.92, -r * 0.92], [r * 0.92, -r * 0.56], [0, -r * 0.4, -r * 0.92, -r * 0.56])); m.form('#ffc42e', k(0, -r * 0.94, 16)); },
  matrose: ({ m, r, weg }) => { m.form('#ffffff', weg([-r * 0.7, -r * 0.8], [-r * 0.6, -r * 1.5, 0, -r * 1.5], [r * 0.6, -r * 1.5, r * 0.7, -r * 0.8])); m.form('#ffffff', weg([-r * 0.95, -r * 0.62], [-r * 1.0, -r * 1.02], [0, -r * 1.22, r * 1.0, -r * 1.02], [r * 0.95, -r * 0.62], [0, -r * 0.82, -r * 0.95, -r * 0.62])); },
  pirat: ({ m, r, weg, k }) => { m.form('#22242c', weg([-r * 1.35, -r * 0.72], [-r * 0.9, -r * 1.75, 0, -r * 1.7], [r * 0.9, -r * 1.75, r * 1.35, -r * 0.72], [0, -r * 0.72, -r * 1.35, -r * 0.72])); m.form('#ffffff', k(0, -r * 1.2, 20)); m.innen(() => {}); },
  helm: ({ m, r, weg, k }) => { m.form('#aeb8c4', weg([-r * 1.12, r * 0.5], [-r * 1.3, -r * 1.35, 0, -r * 1.4], [r * 1.3, -r * 1.35, r * 1.12, r * 0.5], [r * 0.84, r * 0.6], [r * 0.86, -r * 0.5], [0, -r * 0.72, -r * 0.86, -r * 0.5], [-r * 0.84, r * 0.6])); m.form('#e5432b', weg([-14, -r * 1.36], [-r * 0.9, -r * 2.05, -r * 1.2, -r * 1.2], [-r * 0.6, -r * 1.55, 14, -r * 1.36])); m.form('#77838f', weg([-r * 1.02, -r * 0.66], [0, -r * 0.92, r * 1.02, -r * 0.66], [r * 0.98, -r * 0.46], [0, -r * 0.7, -r * 0.98, -r * 0.46])); },
  wikinger: ({ m, r, weg }) => { for (const q of [-1, 1]) m.form('#f4ecdf', weg([q * r * 0.8, -r * 0.8], [q * r * 1.7, -r * 0.8, q * r * 1.55, -r * 1.75], [q * r * 1.25, -r * 1.2, q * r * 0.7, -r * 1.15])); m.form('#8d98a5', weg([-r * 0.98, -r * 0.5], [-r * 1.0, -r * 1.42, 0, -r * 1.45], [r * 1.0, -r * 1.42, r * 0.98, -r * 0.5], [0, -r * 0.76, -r * 0.98, -r * 0.5])); m.form('#d9a32e', weg([-14, -r * 1.42], [14, -r * 1.42], [14, -r * 0.62], [-14, -r * 0.62])); },
  roemer: ({ m, r, weg }) => { m.form('#e5432b', weg([-r * 0.9, -r * 1.0], [-r * 0.9, -r * 2.0, 0, -r * 2.0], [r * 0.9, -r * 2.0, r * 0.9, -r * 1.0], [0, -r * 1.7, -r * 0.9, -r * 1.0])); m.form('#d9a32e', weg([-r * 1.08, r * 0.45], [-r * 1.2, -r * 1.3, 0, -r * 1.36], [r * 1.2, -r * 1.3, r * 1.08, r * 0.45], [r * 0.82, r * 0.4], [r * 0.84, -r * 0.5], [0, -r * 0.74, -r * 0.84, -r * 0.5], [-r * 0.82, r * 0.4])); },
  pharao: ({ m, r, weg, k }) => { m.form('#ffc42e', weg([-r * 0.84, -r * 0.44], [-r * 0.9, r * 1.1], [-r * 1.5, r * 1.1], [-r * 1.42, -r * 1.2, 0, -r * 1.36], [r * 1.42, -r * 1.2, r * 1.5, r * 1.1], [r * 0.9, r * 1.1], [r * 0.84, -r * 0.44], [0, -r * 0.76, -r * 0.84, -r * 0.44])); for (let i = 0; i < 4; i++) for (const q of [-1, 1]) m.form('#2f6fed', weg([q * r * (0.98), r * (-0.3 + i * 0.36)], [q * r * 1.38, r * (-0.36 + i * 0.36)], [q * r * 1.4, r * (-0.2 + i * 0.36)], [q * r * 0.98, r * (-0.16 + i * 0.36)])); m.form('#3fae5f', k(0, -r * 1.02, 13, 24)); },
  stroh: ({ m, r, weg, k }) => { m.form('#e8c25a', k(0, -r * 0.66, r * 1.55, r * 0.26)); m.form('#e8c25a', weg([-r * 0.7, -r * 0.72], [-r * 0.72, -r * 1.55, 0, -r * 1.5], [r * 0.72, -r * 1.55, r * 0.7, -r * 0.72], [0, -r * 0.56, -r * 0.7, -r * 0.72])); m.form('#a8243c', weg([-r * 0.71, -r * 0.98], [0, -r * 0.82, r * 0.71, -r * 0.98], [r * 0.7, -r * 0.76], [0, -r * 0.6, -r * 0.7, -r * 0.76])); },
  astronaut: ({ m, r, an, dreh }) => m.innen(g => { const [x, y] = an(0, 4); g.translate(x, y); g.rotate(dreh); for (const [f, d] of [['#17131a', 40], ['#f4f7fa', 24]]) { g.strokeStyle = f; g.lineWidth = d; g.beginPath(); g.arc(0, 0, r * 1.42, 0, 7); g.stroke(); } g.save(); g.globalAlpha *= 0.22; g.fillStyle = '#9fe0ff'; g.beginPath(); g.arc(0, 0, r * 1.3, 0, 7); g.fill(); g.restore(); g.save(); g.globalAlpha *= 0.85; g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = 13; g.beginPath(); g.arc(0, 0, r * 1.12, 3.5, 4.3); g.stroke(); g.restore(); }),
  feuerwehr: ({ m, r, weg, k }) => { m.form('#c9341f', k(0, -r * 0.62, r * 1.3, r * 0.24)); m.form('#c9341f', weg([-r * 0.88, -r * 0.66], [-r * 0.9, -r * 1.6, 0, -r * 1.6], [r * 0.9, -r * 1.6, r * 0.88, -r * 0.66], [0, -r * 0.5, -r * 0.88, -r * 0.66])); m.form('#ffc42e', k(0, -r * 1.05, 21, 26)); },
  bauhelm: ({ m, r, weg }) => { m.form('#ffc42e', weg([-r * 0.96, -r * 0.6], [-r * 0.98, -r * 1.5, 0, -r * 1.5], [r * 0.98, -r * 1.5, r * 0.96, -r * 0.6])); m.form('#ffc42e', weg([-r * 1.1, -r * 0.66], [0, -r * 0.9, r * 1.1, -r * 0.66], [r * 1.1, -r * 0.48], [0, -r * 0.62, -r * 1.1, -r * 0.48])); m.form('#e8a81c', weg([-12, -r * 1.5], [12, -r * 1.5], [12, -r * 0.8], [-12, -r * 0.8])); },
  zylinder: ({ m, r, weg, k }) => { m.form('#22242c', k(0, -r * 0.7, r * 1.2, r * 0.2)); m.form('#22242c', weg([-r * 0.7, -r * 0.76], [-r * 0.78, -r * 1.95], [r * 0.78, -r * 1.95], [r * 0.7, -r * 0.76], [0, -r * 0.62, -r * 0.7, -r * 0.76])); m.form('#e5432b', weg([-r * 0.71, -r * 1.05], [r * 0.71, -r * 1.05], [r * 0.7, -r * 0.8], [0, -r * 0.68, -r * 0.7, -r * 0.8])); },
  cap: ({ m, r, weg, v, p }) => { m.form(p.hutfarbe, weg([-r * 0.98, -r * 0.5], [-r * 1.0, -r * 1.42, 0, -r * 1.4], [r * 1.0, -r * 1.42, r * 0.98, -r * 0.5], [0, -r * 0.8, -r * 0.98, -r * 0.5])); m.form(p.hutfarbe, weg([-r * 0.62 + v * 2, -r * 0.66], [v * 2, -r * 0.94, r * 0.62 + v * 2, -r * 0.66], [r * 0.74 + v * 2.6, -r * 0.4, v * 2.6, -r * 0.46], [-r * 0.74 + v * 2.6, -r * 0.4, -r * 0.62 + v * 2, -r * 0.66])); },
  stirnband: ({ m, r, weg }) => m.form('#e5432b', weg([-r * 0.98, -r * 0.72], [0, -r * 0.98, r * 0.98, -r * 0.72], [r * 1.0, -r * 0.46], [0, -r * 0.7, -r * 1.0, -r * 0.46])),
  maske: ({ m, r, weg }) => m.form('#22242c', weg([-r * 1.0, -r * 0.42], [-r * 1.06, -r * 1.36, 0, -r * 1.32], [r * 1.06, -r * 1.36, r * 1.0, -r * 0.42], [0, -r * 0.7, -r * 1.0, -r * 0.42])),
};

function schuh(m, p, f, dreh, seite) {
  const c = Math.cos(dreh), s = Math.sin(dreh), an = (x, y) => [f[0] + (x * c - y * s) * seite, f[1] + x * s + y * c];
  m.form(p.schuh, g => { g.moveTo(...an(-26, 8)); g.lineTo(...an(-24, -30)); g.lineTo(...an(14, -30)); g.quadraticCurveTo(...an(22, -12), ...an(50, -10)); g.quadraticCurveTo(...an(62, -4), ...an(58, 8)); g.closePath(); }, 6);
}

function hand(m, p, h, finger, nach) { m.form(p.haut, kreis(h[0], h[1], 24)); if (finger) { const d = Math.hypot(nach[0], nach[1]) || 1; m.linie(p.haut, 15, [h[0] + nach[0] / d * 10, h[1] + nach[1] / d * 10], [h[0] + nach[0] / d * 48, h[1] + nach[1] / d * 48]); } }

// ding(x, y, gr) malt den Gegenstand in der Hand
export function maleMensch(g, person, t, x, y, zoom, pose, { laut = 0, staerke = 2, ding = null, bunt = ROT, u = 2 } = {}) {
  if (malart.figur?.(g, person, t, x, y, zoom, pose, { laut, ding, u })) return;
  const p = person, k = klemm(staerke / 10), m = mappe(g); let danach = null; zoom *= p.klein || 1;
  g.save(); g.translate(x, y); g.scale(zoom, zoom);
  const schatten = (mx, b) => { g.save(); g.globalAlpha *= 0.22; g.fillStyle = '#000'; g.beginPath(); g.ellipse(mx, 12, b, 22, 0, 0, 7); g.fill(); g.restore(); };
  if (pose === 'schlaeft') schlaeft(g, m, p, t, schatten, bunt);
  else if (liegt(pose)) stuetzt(m, p, t, pose, k, laut, schatten);
  else {
    const q = (POSEN[pose] || POSEN.steht)(t, u), hoch = q.hoch || 0, blick = q.blick || 0, H = q.hals, U = q.huefte;
    if (q.dx) g.translate(q.dx, 0); q.dahinter?.(g, p); g.save(); if (Math.abs(q.dreh) > 0.6) { if (!q.davor || q.unten > 0) schatten(q.dreh > 0 ? 300 : -300, 300 * Math.min(1, Math.abs(q.dreh))); } else if (!q.dahinter) schatten(0, 175 - hoch * 0.8);
    g.translate(0, -hoch - (q.unten || 0)); if (q.dreh) g.rotate(q.dreh); q.hinten?.(m); danach = () => { g.restore(); q.davor?.(g, p); };
    if (q.stuhl) { m.linie(bunt, 30, [-150, -350], [-140, -118], [58, -118]); m.linie(bunt, 22, [-128, -118], [-142, 0]); m.linie(bunt, 22, [44, -118], [54, 0]); }
    const seitlich = q.lauf || q.stuhl, dicke = 48 + 30 * k, oben = q.nackt ? p.haut : p.oben, aermel = q.nackt ? p.haut : p.aermel || p.oben, saum = q.nackt ? p.haut : p.saum || p.oben2;
    const arm = i => {
      const s = [H[0] + (i ? 1 : -1) * (seitlich ? 16 : 56 + 12 * k), H[1] + 32], h = reicht(s, q.haende[i], ARM * 2 - 4), e = seitlich ? knick(s, h, ARM, ARM, 1) : ellbogen(s, h, i ? 1 : -1);
      if (ding && i && !q.vorArm) ding(h[0] + 34, h[1] - 60, 190); // hinter der Hand, damit sie ihn greift
      hand(m, p, h, q.finger && i, [h[0] - e[0], h[1] - e[1]]); m.linie(aermel, dicke, s, e, [mische(e[0], h[0], 0.8), mische(e[1], h[1], 0.8)]);
      m.innen(g => { g.strokeStyle = saum; g.lineWidth = 9; const w = Math.atan2(h[1] - e[1], h[0] - e[0]) + Math.PI / 2, cx = mische(e[0], h[0], 0.8), cy = mische(e[1], h[1], 0.8), b = dicke / 2 - 7; g.beginPath(); g.moveTo(cx - Math.cos(w) * b, cy - Math.sin(w) * b); g.lineTo(cx + Math.cos(w) * b, cy + Math.sin(w) * b); g.stroke(); }); // Bündchen
    };
    const dreh = (q.kopf || 0) + 0.03 * Math.sin(t * 9) * laut, vorn = q.vorn ?? ['erschrickt', 'denkt', 'handy', 'fluestert'].includes(pose);
    const male = teil => kopf(m, H[0] + 100 * Math.sin(dreh) + blick * 6, H[1] - 14 - 86 * Math.cos(dreh) - 6 * laut, dreh, p, q.gesicht === 'redet' ? 'neutral' : q.gesicht, t, laut, blick, q.auge, teil);
    male('hinten');
    if (seitlich) arm(0);
    q.fuesse.forEach((f0, i) => {
      const hu = [U[0] + (seitlich ? 0 : i ? 24 : -24), U[1]], f = reicht(hu, [f0[0], f0[1] - 14], BEIN * 2 - 4), kn = knick(hu, f, BEIN, BEIN, seitlich ? -1 : i ? -1 : 1), schritt = q.lauf ? Math.atan2(f[1] - kn[1], f[0] - kn[0]) - Math.PI / 2 : 0;
      schuh(m, p, f, klemm(schritt, -0.2, f0[1] > -12 ? 0.3 : 1.1), seitlich || i ? 1 : -1); m.linie(p.hose, 54, hu, kn, [mische(kn[0], f[0], 0.82), mische(kn[1], f[1], 0.82)]);
    });
    // Rumpf mit Kleidung
    const b = (seitlich && !q.fest ? 46 : 62) + 16 * k, ub = seitlich ? 40 : 50, art = q.nackt ? 'haut' : p.jacke || 'pulli', v = blick * 14, mx = z => mische(H[0], U[0], z), my = z => mische(H[1], U[1], z);
    m.linie(p.haut, 40, [H[0], H[1] - 30], [H[0], H[1] + 6]);
    if (p.hut === 'cape') m.form('#e5432b', g => { g.moveTo(H[0] - b + 10, H[1] + 10); g.lineTo(H[0] + b - 10, H[1] + 10); g.lineTo(U[0] + ub + 60 + 18 * Math.sin(t * 5), U[1] + 130); g.lineTo(U[0] - ub - 60 + 18 * Math.sin(t * 5), U[1] + 130); g.closePath(); });
    const rumpf = g => { g.moveTo(H[0] - b + 14, H[1] + 14); g.quadraticCurveTo(H[0], H[1] - 6, H[0] + b - 14, H[1] + 14); g.lineTo(U[0] + ub - 10, U[1] + 8); g.lineTo(U[0] - ub + 10, U[1] + 8); g.closePath(); };
    m.form(oben, rumpf, 26);
    if (['robe', 'kittel', 'fell'].includes(art)) m.form(oben, g => { g.moveTo(U[0] - ub + 4, U[1] - 20); g.lineTo(U[0] + ub - 4, U[1] - 20); const u = art === 'robe' ? 190 : 88; g.lineTo(U[0] + ub + 22, U[1] + u); if (art === 'fell') for (let i = 1; i < 6; i++) g.lineTo(U[0] + ub + 22 - i * (ub * 2 + 44) / 6, U[1] + u - (i % 2 ? 30 : 0)); g.lineTo(U[0] - ub - 22, U[1] + u); g.closePath(); }, 10);
    if (['mieder', 'wams'].includes(art)) { // alte Zeit: langer Rock oder kurzer Wams, beides schwingt mit den Beinen mit
      const rock = art === 'mieder', lang = rock ? 158 : 46, weit = rock ? 74 : 26, schw = klemm((q.fuesse[0][0] + q.fuesse[1][0]) * 0.18, -46, 46) + 14 * Math.sin(t * 6), y0 = my(0.8), y1 = U[1] + lang;
      m.form(rock ? p.rock : p.oben, g => { g.moveTo(U[0] - ub + 6, y0); g.lineTo(U[0] + ub - 6, y0); g.quadraticCurveTo(U[0] + ub + weit * 0.45, U[1] + lang * 0.3, U[0] + ub + weit + schw, y1); g.quadraticCurveTo(U[0] + schw, y1 + 26, U[0] - ub - weit + schw, y1); g.quadraticCurveTo(U[0] - ub - weit * 0.45, U[1] + lang * 0.3, U[0] - ub + 6, y0); g.closePath(); }, 8);
      m.innen(g => { g.strokeStyle = 'rgba(30,12,8,.34)'; g.lineWidth = 5; if (rock) for (const z of [-0.66, -0.3, 0.08, 0.44, 0.74]) { g.beginPath(); g.moveTo(U[0] + z * ub, y0 + 16); g.quadraticCurveTo(U[0] + z * (ub + 26), U[1] + lang * 0.4, U[0] + z * (ub + weit) + schw, y1 + 4); g.stroke(); } g.fillStyle = 'rgba(30,8,20,.2)'; g.beginPath(); g.moveTo(U[0] + ub * 0.5, y0 + 6); g.lineTo(U[0] + ub - 4, y0 + 6); g.lineTo(U[0] + ub + weit - 6 + schw, y1 - 2); g.lineTo(U[0] + ub * 0.7 + schw, y1 + 8); g.closePath(); g.fill(); });
      m.linie('#4a2c1c', 16, [U[0] - ub + 2, y0], [U[0] + ub - 2, y0]); if (rock) m.form('#8a5a34', g => { g.moveTo(U[0] + 30, y0 + 6); g.quadraticCurveTo(U[0] + 14, y0 + 62, U[0] + 36, y0 + 64); g.quadraticCurveTo(U[0] + 60, y0 + 60, U[0] + 44, y0 + 6); g.closePath(); }); // Gürtel mit Beutel
    }
    m.innen(g => {
      g.strokeStyle = p.oben2; g.fillStyle = p.oben2; g.lineCap = 'round'; const kragen = (f, d = 14) => { g.strokeStyle = f; g.lineWidth = d; g.beginPath(); g.ellipse(H[0] + v * 0.5, H[1] + 4, 36, 18, 0, 0.1, Math.PI - 0.1); g.stroke(); }, zug = (d, ...pt) => { g.lineWidth = d; g.beginPath(); g.moveTo(...pt[0]); for (const e of pt.slice(1)) g.lineTo(...e); g.stroke(); }, knoepfe = (f, n = 4) => { g.fillStyle = f; for (let i = 0; i < n; i++) { const z = 0.28 + i * 0.2; g.beginPath(); g.arc(mx(z) + v, my(z), 6, 0, 7); g.fill(); } };
      const clip = () => { g.save(); g.beginPath(); rumpf(g); g.clip(); };
      if (art === 'haut') return;
      if (art === 'mieder') { g.fillStyle = '#2c1a16'; g.beginPath(); g.moveTo(H[0] - 25 + v, H[1] + 6); g.lineTo(H[0] + 25 + v, H[1] + 6); g.lineTo(mx(0.76) + 17 + v, my(0.76)); g.lineTo(mx(0.76) - 17 + v, my(0.76)); g.closePath(); g.fill(); g.strokeStyle = '#f0e4c8'; for (let i = 0; i < 4; i++) { const z = 0.2 + i * 0.15; zug(4, [mx(z) - 17 + v, my(z)], [mx(z) + 17 + v, my(z + 0.1)]); zug(4, [mx(z) + 17 + v, my(z)], [mx(z) - 17 + v, my(z + 0.1)]); } kragen('#f0e4c8', 12); return; }
      if (art === 'wams') { zug(5, [mx(0.05) + v, my(0.08)], [mx(0.76) + v, my(0.76)]); g.strokeStyle = '#f0e4c8'; for (let i = 0; i < 4; i++) zug(4, [mx(0.16 + i * 0.16) - 11 + v, my(0.16 + i * 0.16)], [mx(0.16 + i * 0.16) + 11 + v, my(0.16 + i * 0.16)]); kragen('#f0e4c8', 12); return; }
      if (art === 'pulli') {
        zug(12, [U[0] - ub + 8, U[1] + 8], [U[0] + ub - 8, U[1] + 8]); // Bund
        zug(7, [mx(0.95) - 32 + v, U[1] - 14], [mx(0.7) - 22 + v, U[1] - 62], [mx(0.7) + 22 + v, U[1] - 62], [mx(0.95) + 32 + v, U[1] - 14]); kragen(p.oben2); // Tasche, Kapuze
        g.strokeStyle = WEISS; for (const s of [-1, 1]) zug(5, [H[0] + s * 15 + v, H[1] + 24], [H[0] + s * 17 + v, H[1] + 62 + 3 * Math.sin(t * 6 + s)]);
      } else if (art === 'shirt') { kragen(p.oben2, 10); clip(); g.fillStyle = p.oben2; g.fillRect(H[0] - 120, my(0.42), 240, 34); g.restore(); }
      else if (art === 'streifen') { clip(); for (let i = 0; i < 6; i++) g.fillRect(H[0] - 120, my(0.12 + i * 0.17), 240, 15); g.restore(); }
      else if (art === 'hemd') { zug(5, [mx(0.1) + v, my(0.1)], [mx(1) + v, my(1)]); g.fillStyle = p.oben2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(H[0] + v, H[1] + 34); g.lineTo(H[0] + v + s * 42, H[1] + 28); g.lineTo(H[0] + v + s * 24, H[1] - 6); g.closePath(); g.fill(); } knoepfe(WEISS); }
      else if (art === 'kittel') { g.fillStyle = '#58a8d9'; g.beginPath(); g.moveTo(H[0] - 26 + v, H[1] + 4); g.lineTo(H[0] + 26 + v, H[1] + 4); g.lineTo(mx(0.55) + v, my(0.55)); g.closePath(); g.fill(); zug(6, [mx(0.55) + v, my(0.55)], [mx(1) + v, U[1] + 90]); zug(6, [H[0] - 26 + v, H[1] + 4], [mx(0.55) + v, my(0.55)], [H[0] + 26 + v, H[1] + 4]); g.strokeRect(mx(0.4) + 18 + v, my(0.42), 28, 24); if (p.stetho) { g.strokeStyle = '#22242c'; g.lineWidth = 8; g.beginPath(); g.arc(H[0] + v, H[1] + 26, 36, 0.1, Math.PI - 0.1); g.stroke(); zug(8, [H[0] + v, H[1] + 62], [H[0] + v - 6, H[1] + 100]); g.fillStyle = '#c3ccd6'; g.beginPath(); g.arc(H[0] + v - 6, H[1] + 108, 14, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); } }
      else if (art === 'anzug') { g.fillStyle = WEISS; g.beginPath(); g.moveTo(H[0] - 32 + v, H[1] + 2); g.lineTo(H[0] + 32 + v, H[1] + 2); g.lineTo(mx(0.6) + v, my(0.6)); g.closePath(); g.fill(); g.fillStyle = '#e5432b'; g.beginPath(); g.moveTo(H[0] - 11 + v, H[1] + 14); g.lineTo(H[0] + 11 + v, H[1] + 14); g.lineTo(H[0] + 13 + v, my(0.42)); g.lineTo(H[0] + v, my(0.53)); g.lineTo(H[0] - 13 + v, my(0.42)); g.closePath(); g.fill(); zug(7, [mx(0.6) + v, my(0.6)], [mx(1) + v, my(1)]); if (p.hut === 'kapitaen') knoepfe('#ffc42e'); }
      else if (art === 'robe') { g.fillStyle = WEISS; g.beginPath(); g.moveTo(mx(0.1) - 18 + v, my(0.1)); g.lineTo(mx(0.1) + 18 + v, my(0.1)); g.lineTo(U[0] + 26 + v, U[1] + 184); g.lineTo(U[0] - 26 + v, U[1] + 184); g.closePath(); g.fill(); kragen(WEISS, 24); g.strokeStyle = '#ffc42e'; zug(14, [U[0] - ub, U[1] - 4], [U[0] + ub, U[1] - 4]); }
      else if (art === 'ruestung') { zug(6, [mx(0) + v, my(0.12)], [mx(0.7) + v, my(0.7)]); clip(); zug(7, [H[0] - 100, my(0.62)], [H[0] + 100, my(0.62)]); zug(7, [H[0] - 100, my(0.8)], [H[0] + 100, my(0.8)]); g.restore(); kragen(p.oben2, 12); }
      else if (art === 'weste') { clip(); g.fillRect(H[0] - 110, my(0.5), 220, 20); for (const s of [-1, 1]) g.fillRect(H[0] + s * 40 - 9, H[1], 18, 260); g.restore(); }
      else if (art === 'latz') { clip(); g.fillRect(H[0] - 46 + v, my(0.4), 92, 200); for (const s of [-1, 1]) g.fillRect(H[0] + s * 36 - 9 + v, H[1], 18, 120); g.restore(); g.fillStyle = '#ffc42e'; for (const s of [-1, 1]) { g.beginPath(); g.arc(H[0] + s * 36 + v, my(0.44), 8, 0, 7); g.fill(); } }
      else if (art === 'fell') { for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(H[0] - 38 + (i * 37) % 84, my(0.2 + (i * 0.23) % 1), 12, 8, i, 0, 7); g.fill(); } }
      else if (art === 'raumanzug') { clip(); g.fillRect(H[0] - 110, my(0.78), 220, 16); g.restore(); g.fillStyle = p.hut === 'astronaut' ? '#2f6fed' : p.oben2; g.beginPath(); g.roundRect(mx(0.4) - 34 + v, my(0.32), 68, 46, 8); g.fill(); if (p.hut === 'astronaut') { g.fillStyle = '#e5432b'; g.beginPath(); g.arc(mx(0.4) - 14 + v, my(0.32) + 22, 8, 0, 7); g.fill(); g.fillStyle = '#ffc42e'; g.beginPath(); g.arc(mx(0.4) + 12 + v, my(0.32) + 22, 8, 0, 7); g.fill(); } kragen(p.oben2, 16); }
      if (p.stern) { g.fillStyle = '#ffc42e'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 17, w = i * 0.628 - 1.57; g.lineTo(H[0] + 34 + v + r * Math.cos(w), my(0.35) + r * Math.sin(w)); } g.fill(); }
    });
    if (vorn) male();
    q.vorArm?.(m, ding, p);
    if (q.telefon) { if (!seitlich) arm(0); m.form('#22242c', g => g.roundRect(66, -462, 62, 108, 12)); m.innen(g => { g.fillStyle = '#7fd4ff'; g.beginPath(); g.roundRect(73, -454, 48, 92, 6); g.fill(); g.fillStyle = WEISS; for (let i = 0; i < 3; i++) g.fillRect(80, -442 + ((i * 28 + t * 60) % 78), 32, 10); }); arm(1); } else { if (!seitlich) arm(0); arm(1); }
    if (!vorn) male();
    q.nachArm?.(m, ding);
  }
  m.fertig(); danach?.(); g.restore();
}

function schlaeft(g, m, p, t, schatten, bunt) {
  const a = 6 * Math.sin(t * 2); schatten(0, 400);
  m.form('#8a5a3c', g => { g.roundRect(-400, -300, 40, 300, 14); g.roundRect(370, -210, 36, 210, 14); g.rect(-370, -110, 750, 56); });
  m.form('#f4ecdf', g => g.roundRect(-362, -178, 734, 76, 26)); m.form(WEISS, g => g.roundRect(-352, -246, 210, 84, 38));
  kopf(m, -236, -262 + a * 0.3, -0.5, p, 'schlaf', t, 0, 0.3);
  m.form(bunt, g => { g.moveTo(-150, -120); g.quadraticCurveTo(-150, -262 - a, -40, -262 - a); g.quadraticCurveTo(140, -280 - a, 350, -210); g.lineTo(366, -120); g.closePath(); }, 16);
  m.innen(g => { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 12; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-60 + i * 110, -246 - a * 0.8 + i * 5); g.quadraticCurveTo(-30 + i * 110, -190, -60 + i * 110, -128); g.stroke(); } });
  m.innen(g => { g.fillStyle = WEISS; g.strokeStyle = KONTUR; g.lineWidth = 10; g.textAlign = 'center'; g.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const q = (t * 0.45 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(q * Math.PI); g.font = `900 ${50 + 60 * q}px Arial`; g.translate(-130 + 130 * q + 14 * Math.sin(t * 3 + i), -370 - 250 * q); g.strokeText('Z', 0, 0); g.fillText('Z', 0, 0); g.restore(); } });
}

function stuetzt(m, p, t, pose, k, laut, schatten) { // Liegestütz
  const z = pose === 'zittert', zitter = z ? 7 * Math.sin(t * 61) : 0, tief = z ? 0.62 + 0.12 * Math.sin(t * 5) : 0.5 - 0.5 * Math.cos(t * 5.2);
  const fuss = [390, -34], sch = [-215 + 18 * tief + zitter, -(300 - 170 * tief)], ha = [-235, -22], hu = [mische(fuss[0], sch[0], 0.53), mische(fuss[1], sch[1], 0.53) + 5 * zitter / 7];
  schatten(60, 480);
  const arm = dx => { const s = [sch[0] + dx, sch[1]], h = [ha[0] + dx, ha[1]], e = knick(s, h, 150, 150, -1); m.form(p.haut, kreis(h[0] - 14, h[1] + 6, 34, 18)); m.linie(p.haut, 36 + 34 * k, e, h); m.linie(p.haut, 44 + 58 * k, s, e); m.linie(p.oben, 62 + 62 * k, s, [mische(s[0], e[0], 0.32), mische(s[1], e[1], 0.32)]); };
  arm(52); schuh(m, p, [fuss[0] + 6, fuss[1] - 4], 1.25, 1); m.linie(p.hose, 54, hu, [mische(hu[0], fuss[0], 0.9), mische(hu[1], fuss[1], 0.9)]);
  const w = Math.atan2(sch[1] - hu[1], sch[0] - hu[0]), nx = Math.cos(w + Math.PI / 2), ny = Math.sin(w + Math.PI / 2), o = 24 + 28 * k, u = 26 + 58 * k;
  m.form(p.oben, g => { g.moveTo(hu[0] + nx * 22, hu[1] + ny * 22); g.lineTo(sch[0] + nx * o, sch[1] + ny * o); g.lineTo(sch[0] - nx * u, sch[1] - ny * u); g.lineTo(hu[0] - nx * 22, hu[1] - ny * 22); g.closePath(); }, 26);
  arm(0); kopf(m, sch[0] - 104, sch[1] - 52, -0.35, p, z ? 'wut' : 'neutral', t, Math.max(laut, z ? 0.4 : 0), -0.8, [-0.8, 0.2]);
}

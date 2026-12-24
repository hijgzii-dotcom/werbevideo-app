// Gezeichnete Personen für den Stil „Power": Gesicht, Haare, Kleidung, Mund bewegt sich mit der Stimme.
// Jede Pose besteht aus Gelenkpunkten, Ursprung = Boden unter der Figur, Höhe ca. 660. Alles hängt nur von der Zeit ab.
import { klemm, mische, ROT } from './bewegung.js';
import { TATEN } from './taten.js';

const KONTUR = '#17131a', WEISS = '#ffffff', ARM = 118, BEIN = 122, KOPF = 88;
// In jedem Video spielen zwei verschiedene Personen: die Hauptfigur und der Zuschauer, der dazwischenruft.
export const LEUTE = [
  { haut: '#f2b98f', wange: '#e98a6d', haar: '#4a2c1d', frisur: 'kurz', oben: '#2f6fed', oben2: '#1d4fb8', hose: '#3a4160', schuh: '#f7f3ea' },
  { haut: '#8d5a3b', wange: '#a8583f', haar: '#1f1512', frisur: 'locken', oben: '#ff8a3d', oben2: '#d9641c', hose: '#4b6b8f', schuh: '#e5432b' },
  { haut: '#f7cba6', wange: '#f09a84', haar: '#b5482a', frisur: 'dutt', oben: '#12a594', oben2: '#0b7a6e', hose: '#5a3d6b', schuh: '#ffd166' },
  { haut: '#c98b5e', wange: '#c96a4c', haar: '#2a1a14', frisur: 'lang', oben: '#8b5cf6', oben2: '#6a3fd1', hose: '#2f4858', schuh: '#f7f3ea' },
];
export const wer = (saat, zuschauer) => LEUTE[(saat + (zuschauer ? 1 + Math.floor(saat / 4) % 3 : 0)) % LEUTE.length];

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
  ...TATEN,
};
export const LEUTE_POSEN = [...Object.keys(POSEN), 'schlaeft', 'liegestuetz', 'zittert'];
export const liegt = pose => pose === 'liegestuetz' || pose === 'zittert' || pose === 'schlaeft';

// ---------- Formen sammeln und zeichnen: weißer Rand um die ganze Figur wie bei einem Aufkleber, dunkle Linie um jedes Teil
function mappe(g) {
  const liste = [];
  const zug = (g, p) => { g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); };
  return {
    linie: (farbe, dicke, ...p) => liste.push({ farbe, mal: (mehr, f) => { g.strokeStyle = f; g.lineWidth = dicke + mehr; zug(g, p); g.stroke(); } }),
    form: (farbe, weg, rund = 0) => liste.push({ farbe, mal: (mehr, f) => { g.fillStyle = g.strokeStyle = f; g.lineWidth = rund + mehr; g.beginPath(); weg(g); g.fill(); if (rund + mehr > 0) g.stroke(); } }),
    innen: mal => liste.push({ innen: mal }),
    fertig() {
      g.lineCap = g.lineJoin = 'round';
      for (const x of liste) if (!x.innen) x.mal(30, WEISS);
      for (const x of liste) if (x.innen) { g.save(); x.innen(g); g.restore(); } else { x.mal(12, KONTUR); x.mal(0, x.farbe); }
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
  if (teil === 'hinten') { if (p.frisur === 'lang') m.form(p.haar, weg([-r * 1.06, -20], [-r * 1.05, -r * 1.35, 0, -r * 1.22], [r * 1.05, -r * 1.35, r * 1.06, -20], [r * 1.2, r * 1.2, r * 0.72, r * 1.3], [-r * 0.72, r * 1.3], [-r * 1.2, r * 1.2, -r * 1.06, -20])); return; }
  if (p.frisur === 'dutt') m.form(p.haar, k(-v * 0.6, -r * 1.24, 42, 38));
  if (p.frisur === 'locken') { m.form(p.haar, g => { for (let i = 0; i < 9; i++) { const w = Math.PI * (0.98 + i * 0.13); k(Math.cos(w) * r * 0.98, Math.sin(w) * r * 0.92 - 8, 36)(g); } }); }
  for (const q of [-1, 1]) if (q * blick < 0.6) m.form(p.haut, k(q * r * 0.98 - v * 0.4, 8, 17, 22));
  m.form(p.haut, k(0, 0, r, r * 0.98));
  // Haare vorn
  if (p.frisur === 'kurz') m.form(p.haar, weg([-r * 1.0, -6], [-r * 1.16, -r * 0.95, -r * 0.42, -r * 1.12], [-r * 0.3, -r * 1.42, r * 0.02, -r * 1.16], [r * 0.32, -r * 1.42, r * 0.44, -r * 1.08], [r * 1.12, -r * 1.0, r * 1.0, -6], [r * 0.86, -r * 0.3, r * 0.62 + v, -r * 0.62], [r * 0.3 + v, -r * 0.48, r * 0.12 + v, -r * 0.7], [-r * 0.2 + v, -r * 0.46, -r * 0.52 + v, -r * 0.62], [-r * 0.86, -r * 0.34, -r * 1.0, -6]));
  else if (p.frisur === 'locken') m.form(p.haar, g => { for (let i = 0; i < 5; i++) k((i - 2) * 33 + v * 0.7, -r * (0.8 - 0.05 * Math.abs(i - 2)), 27)(g); });
  else m.form(p.haar, weg([-r * 1.0, 4], [-r * 1.12, -r * 1.12, 0, -r * 1.12], [r * 1.12, -r * 1.12, r * 1.0, 4], [r * 0.92, -r * 0.42, r * 0.34 + v, -r * 0.78], [-r * 0.35 + v, -r * 0.46, -r * 1.0, 4]));
  m.innen(g => {
    g.translate(x, y); g.rotate(dreh); g.translate(v, 7); g.lineCap = g.lineJoin = 'round';
    const zu = ['schlaf', 'gaehnt', 'presst', 'schluckt'].includes(art) || (t % 2.7) < 0.1, weit = art === 'schock' ? 1.3 : art === 'staunt' ? 1.16 : 1, [ax, ay] = auge || [0, 0];
    g.fillStyle = p.wange; g.globalAlpha *= 0.6; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * 50, 27, 15, 10, 0, 0, 7); g.fill(); } g.globalAlpha /= 0.6;
    g.strokeStyle = g.fillStyle = KONTUR; g.lineWidth = 7;
    for (const q of [-1, 1]) {
      const ex = q * 32, ey = -4;
      if (zu) { g.beginPath(); g.arc(ex, ey - 4, 15, 0.25, Math.PI - 0.25); g.stroke(); continue; }
      if (art === 'freude' ) { g.beginPath(); g.arc(ex, ey + 8, 16, Math.PI + 0.2, -0.2); g.stroke(); continue; }
      g.fillStyle = WEISS; g.beginPath(); g.ellipse(ex, ey, 18 * weit, 22 * weit, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke();
      g.fillStyle = KONTUR; g.beginPath(); g.arc(ex + ax * 7, ey + ay * 9, art === 'schock' ? 7 : 10.5, 0, 7); g.fill();
      g.fillStyle = WEISS; g.beginPath(); g.arc(ex + ax * 7 + 3.5, ey + ay * 9 - 4, 3.4, 0, 7); g.fill();
      if (art === 'muede') { g.fillStyle = p.haut; g.beginPath(); g.rect(ex - 24, ey - 30, 48, 27); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(ex - 18, ey - 3); g.lineTo(ex + 18, ey - 3); g.stroke(); }
    }
    // Augenbrauen zeigen das Gefühl
    const br = { wut: [-34, -22], muede: [-30, -36], staunt: [-46, -46], schock: [-50, -44], freude: [-36, -40], denkt: [-34, -34], traurig: [-32, -48], gaehnt: [-36, -46], presst: [-32, -22], klappert: [-34, -44], streng: [-38, -26] }[art] || [-38, -38];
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
    else if (art === 'freude') mund(31, 18 + 8 * laut); else if (art === 'wut') mund(24 + 6 * laut, 10 + 17 * laut, 12);
    else if (art === 'staunt' || art === 'schock') { g.fillStyle = '#6d1626'; g.beginPath(); g.ellipse(0, 51, 11 + 5 * laut, (art === 'schock' ? 17 : 9) + 11 * laut, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); }
    else if (art === 'schlaf') { g.beginPath(); g.ellipse(0, 48, 8, 6 + 3 * Math.sin(t * 2), 0, 0, 7); g.stroke(); }
    else if (laut > 0.22 && art !== 'muede') mund(20, 5 + 16 * laut);
    else { g.beginPath(); if (art === 'muede') g.arc(0, 62, 18, Math.PI + 0.5, -0.5); else if (art === 'denkt') { g.moveTo(-14, 48); g.lineTo(16, 43); } else g.arc(0, 32, 22, 0.55, Math.PI - 0.55); g.stroke(); }
  });
}

function schuh(m, p, f, dreh, seite) {
  const c = Math.cos(dreh), s = Math.sin(dreh), an = (x, y) => [f[0] + (x * c - y * s) * seite, f[1] + x * s + y * c];
  m.form(p.schuh, g => { g.moveTo(...an(-26, 8)); g.lineTo(...an(-24, -30)); g.lineTo(...an(14, -30)); g.quadraticCurveTo(...an(22, -12), ...an(50, -10)); g.quadraticCurveTo(...an(62, -4), ...an(58, 8)); g.closePath(); }, 6);
}

function hand(m, p, h, finger, nach) { m.form(p.haut, kreis(h[0], h[1], 24)); if (finger) { const d = Math.hypot(nach[0], nach[1]) || 1; m.linie(p.haut, 15, [h[0] + nach[0] / d * 10, h[1] + nach[1] / d * 10], [h[0] + nach[0] / d * 48, h[1] + nach[1] / d * 48]); } }

// ding(x, y, gr) malt den Gegenstand in der Hand
export function maleMensch(g, person, t, x, y, zoom, pose, { laut = 0, staerke = 2, ding = null, bunt = ROT, u = 2 } = {}) {
  const p = person, k = klemm(staerke / 10), m = mappe(g);
  g.save(); g.translate(x, y); g.scale(zoom, zoom);
  const schatten = (mx, b) => { g.save(); g.globalAlpha *= 0.22; g.fillStyle = '#000'; g.beginPath(); g.ellipse(mx, 12, b, 22, 0, 0, 7); g.fill(); g.restore(); };
  if (pose === 'schlaeft') schlaeft(g, m, p, t, schatten, bunt);
  else if (liegt(pose)) stuetzt(m, p, t, pose, k, laut, schatten);
  else {
    const q = (POSEN[pose] || POSEN.steht)(t, u), hoch = q.hoch || 0, blick = q.blick || 0, H = q.hals, U = q.huefte;
    if (q.dx) g.translate(q.dx, 0); schatten(0, 175 - hoch * 0.8); g.translate(0, -hoch); q.hinten?.(m);
    if (q.stuhl) { m.linie(bunt, 30, [-150, -350], [-140, -118], [58, -118]); m.linie(bunt, 22, [-128, -118], [-142, 0]); m.linie(bunt, 22, [44, -118], [54, 0]); }
    const seitlich = q.lauf || q.stuhl, dicke = 48 + 30 * k;
    const arm = i => {
      const s = [H[0] + (i ? 1 : -1) * (seitlich ? 16 : 56 + 12 * k), H[1] + 32], h = reicht(s, q.haende[i], ARM * 2 - 4), e = seitlich ? knick(s, h, ARM, ARM, 1) : ellbogen(s, h, i ? 1 : -1);
      if (ding && i && !q.vorArm) ding(h[0] + 34, h[1] - 60, 190); // hinter der Hand, damit sie ihn greift
      hand(m, p, h, q.finger && i, [h[0] - e[0], h[1] - e[1]]); m.linie(p.oben, dicke, s, e, [mische(e[0], h[0], 0.8), mische(e[1], h[1], 0.8)]);
      m.innen(g => { g.strokeStyle = p.oben2; g.lineWidth = 9; const w = Math.atan2(h[1] - e[1], h[0] - e[0]) + Math.PI / 2, cx = mische(e[0], h[0], 0.8), cy = mische(e[1], h[1], 0.8), b = dicke / 2 - 7; g.beginPath(); g.moveTo(cx - Math.cos(w) * b, cy - Math.sin(w) * b); g.lineTo(cx + Math.cos(w) * b, cy + Math.sin(w) * b); g.stroke(); }); // Bündchen
    };
    const dreh = (q.kopf || 0) + 0.03 * Math.sin(t * 9) * laut, vorn = q.vorn ?? ['erschrickt', 'denkt', 'handy', 'fluestert'].includes(pose);
    const male = teil => kopf(m, H[0] + 100 * Math.sin(dreh) + blick * 6, H[1] - 14 - 86 * Math.cos(dreh) - 6 * laut, dreh, p, q.gesicht === 'redet' ? 'neutral' : q.gesicht, t, laut, blick, q.auge, teil);
    male('hinten');
    if (seitlich) arm(0);
    q.fuesse.forEach((f0, i) => {
      const hu = [U[0] + (seitlich ? 0 : i ? 24 : -24), U[1]], f = reicht(hu, [f0[0], f0[1] - 14], BEIN * 2 - 4), kn = knick(hu, f, BEIN, BEIN, seitlich ? -1 : i ? -1 : 1), schritt = q.lauf ? Math.atan2(f[1] - kn[1], f[0] - kn[0]) - Math.PI / 2 : 0;
      schuh(m, p, f, klemm(schritt, -0.2, f0[1] > -12 ? 0.3 : 1.1), seitlich || i ? 1 : -1); m.linie(p.hose, 54, hu, kn, [mische(kn[0], f[0], 0.82), mische(kn[1], f[1], 0.82)]);
    });
    // Rumpf: Kapuzenpulli
    const b = (seitlich ? 46 : 62) + 16 * k, ub = seitlich ? 40 : 50;
    m.linie(p.haut, 40, [H[0], H[1] - 30], [H[0], H[1] + 6]);
    m.form(p.oben, g => { g.moveTo(H[0] - b + 14, H[1] + 14); g.quadraticCurveTo(H[0], H[1] - 6, H[0] + b - 14, H[1] + 14); g.lineTo(U[0] + ub - 10, U[1] + 8); g.lineTo(U[0] - ub + 10, U[1] + 8); g.closePath(); }, 26);
    m.innen(g => {
      g.strokeStyle = p.oben2; g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(U[0] - ub + 8, U[1] + 8); g.lineTo(U[0] + ub - 8, U[1] + 8); g.stroke(); // Bund
      const v = blick * 14; g.lineWidth = 7; g.beginPath(); g.moveTo(mische(H[0], U[0], 0.95) - 32 + v, U[1] - 14); g.lineTo(mische(H[0], U[0], 0.7) - 22 + v, U[1] - 62); g.lineTo(mische(H[0], U[0], 0.7) + 22 + v, U[1] - 62); g.lineTo(mische(H[0], U[0], 0.95) + 32 + v, U[1] - 14); g.stroke(); // Tasche
      g.lineWidth = 14; g.beginPath(); g.ellipse(H[0] + v * 0.5, H[1] + 4, 40, 20, 0, 0.1, Math.PI - 0.1); g.stroke(); // Kapuze
      g.strokeStyle = WEISS; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(H[0] + s * 15 + v, H[1] + 24); g.lineTo(H[0] + s * 17 + v, H[1] + 62 + 3 * Math.sin(t * 6 + s)); g.stroke(); }
    });
    if (vorn) male();
    q.vorArm?.(m, ding, p);
    if (q.telefon) { if (!seitlich) arm(0); m.form('#22242c', g => g.roundRect(66, -462, 62, 108, 12)); m.innen(g => { g.fillStyle = '#7fd4ff'; g.beginPath(); g.roundRect(73, -454, 48, 92, 6); g.fill(); g.fillStyle = WEISS; for (let i = 0; i < 3; i++) g.fillRect(80, -442 + ((i * 28 + t * 60) % 78), 32, 10); }); arm(1); } else { if (!seitlich) arm(0); arm(1); }
    if (!vorn) male();
    q.nachArm?.(m, ding);
  }
  m.fertig(); g.restore();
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

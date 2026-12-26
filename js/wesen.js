// Rundwesen für den Stil „Wort über Bild": eigene kleine Kerlchen mit flachem Schatten und Lichtkante, jedes sieht anders aus.
import { streu } from './bewegung.js';

export const FELL = [['#46f0ff', '#1f9ae8', '#c8fbff'], ['#ff7a9c', '#d63a78', '#ffd0dc'], ['#9dee4f', '#3fae52', '#e4ffc4'], ['#b48aff', '#6a45d8', '#e6d8ff'], ['#ffb03a', '#e0652a', '#ffe2a8'], ['#ffe14a', '#e8a01e', '#fff6b8'], ['#5a8cff', '#2a45c8', '#c2d6ff'], ['#4fe8b0', '#149a8a', '#c8ffe8']];
const FORM = [[1, 1], [0.86, 1.18], [1.18, 0.88], [0.94, 1.06]], KOPF = ['ohren', 'fuehler', 'schopf', 'hoerner', 'muetze', 'kopfhoerer', 'blatt', 'schleife', 'nichts'], TINTE = '#141a52';
const kreis = (g, f, x, y, rx, ry = rx, w = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), w, 0, 7); g.fill(); };
const linie = (g, f, d, ...p) => { g.strokeStyle = f; g.lineWidth = d; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => (i ? q.length === 4 ? g.quadraticCurveTo(...q) : g.lineTo(...q) : g.moveTo(...q))); g.stroke(); };

// (x, y) = Mitte, r = Größe, nr = welches Wesen, laune: 0 ernst, 1 traurig, 2 staunt, 3 froh, 4 wütend
export function wesen(g, x, y, r, t, nr, laune = nr % 4) {
  nr = Math.abs(Math.round(nr)); const z = i => Math.floor(streu(nr * 7.31 + i * 13.7) * 997), [hell, tief, glanz] = FELL[(nr + z(1) % 3) % FELL.length], [fx, fy] = FORM[z(2) % FORM.length], oben = KOPF[(nr * 4 + z(3) % 2) % KOPF.length], augen = [2, 2, 2, 1, 3][z(4) % 5], brille = z(5) % 5 === 0, bart = z(6) % 7 === 0, punkte = z(7) % 4 === 0;
  const puls = 1 + 0.03 * Math.sin(t * 4 + nr * 2); g.save(); g.translate(x, y + 7 * Math.sin(t * 4 + nr * 2) * r / 100); g.rotate(0.05 * Math.sin(t * 2.1 + nr)); g.scale(r / 100 * puls, r / 100 * (2 - puls)); const rx = 100 * fx, ry = 100 * fy;
  // hinter dem Körper
  if (oben === 'ohren') for (const v of [-1, 1]) { kreis(g, tief, v * rx * 0.66, -ry * 0.78, 30, 46, v * 0.55); kreis(g, '#ff8fb4', v * rx * 0.66, -ry * 0.8, 14, 26, v * 0.55); }
  if (oben === 'hoerner') for (const v of [-1, 1]) { g.fillStyle = '#fff0d0'; g.beginPath(); g.moveTo(v * rx * 0.34, -ry * 0.88); g.quadraticCurveTo(v * rx * 0.62, -ry * 1.45, v * rx * 0.86, -ry * 1.36); g.quadraticCurveTo(v * rx * 0.72, -ry * 1.1, v * rx * 0.66, -ry * 0.7); g.fill(); }
  if (oben === 'fuehler') for (const v of [-1, 1]) { const w = 9 * Math.sin(t * 5 + v + nr); linie(g, tief, 9, [v * 26, -ry * 0.9], [v * 40, -ry * 1.3, v * 60 + w, -ry * 1.38]); kreis(g, '#ffe14a', v * 60 + w, -ry * 1.38, 15); }
  for (const v of [-1, 1]) kreis(g, tief, v * rx * 0.45, ry * 0.95, 30, 17); // Füße
  g.fillStyle = hell; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill();
  g.save(); g.clip(); kreis(g, tief, rx * 0.62, ry * 0.42, rx * 1.08, ry * 1.02); kreis(g, hell, rx * 0.14, -ry * 0.04, rx * 0.96, ry * 0.94); // Schatten als harte Sichel unten rechts
  if (punkte) { g.globalAlpha = 0.45; for (let i = 0; i < 6; i++) kreis(g, tief, -rx * 0.8 + streu(nr + i) * rx * 1.6, ry * (0.35 + 0.5 * streu(nr + i + 9)), 8 + 9 * streu(i + 3)); g.globalAlpha = 1; } g.restore();
  g.save(); g.globalAlpha = 0.85; g.strokeStyle = glanz; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, 0, rx - 12, ry - 12, 0, Math.PI * 1.06, Math.PI * 1.34); g.stroke(); g.beginPath(); g.ellipse(0, 0, rx - 12, ry - 12, 0, Math.PI * 1.4, Math.PI * 1.43); g.stroke(); g.restore(); // Lichtkante
  // Gesicht
  const blick = 8 * Math.sin(t * 1.1 + nr), zu = (t + nr * 0.77) % 3.1 < 0.13, ay = -ry * 0.1, ax = augen === 1 ? [0] : augen === 3 ? [-44, 0, 44] : [-36, 36], ar = augen === 1 ? 34 : augen === 3 ? 17 : 22;
  for (const [i, a] of ax.entries()) { const yy = ay - (augen === 3 && i === 1 ? 20 : 0); if (zu || laune === 3 && augen === 2) linie(g, TINTE, 9, [a - ar * 0.8 + blick, yy + 3], [a + blick, yy - ar * 0.8, a + ar * 0.8 + blick, yy + 3]); else { kreis(g, '#ffffff', a + blick, yy, ar, ar * 1.12); kreis(g, TINTE, a + blick * 1.6, yy + 2, ar * (laune === 2 ? 0.34 : 0.55)); kreis(g, '#ffffff', a + blick * 1.6 + ar * 0.18, yy - ar * 0.2, ar * 0.18); }
    if (augen === 2) { const v = i ? 1 : -1, h = laune === 4 ? 11 : laune === 1 ? -10 : 0; linie(g, TINTE, 9, [a + v * 20 + blick, yy - ar - 14 - h], [a - v * 16 + blick, yy - ar - 14 + h]); } }
  for (const v of [-1, 1]) kreis(g, 'rgba(255,70,140,.42)', v * rx * 0.62, ry * 0.2, 17, 11);
  const my = ry * 0.34;
  if (laune === 2) kreis(g, TINTE, blick, my + 6, 15, 19); else if (laune === 3) { g.fillStyle = TINTE; g.beginPath(); g.moveTo(-32 + blick, my - 4); g.quadraticCurveTo(blick, my + 46, 32 + blick, my - 4); g.closePath(); g.fill(); kreis(g, '#ff6a8a', blick, my + 14, 13, 8); } else linie(g, TINTE, 9, [-22 + blick, my + (laune ? 12 : 4)], [blick, my + (laune ? -8 : 6), 22 + blick, my + (laune ? 12 : 4)]);
  if (bart) for (const v of [-1, 1]) kreis(g, tief, v * 22 + blick, my - 6, 27, 10, v * 0.3);
  if (brille) { g.strokeStyle = TINTE; g.lineWidth = 8; for (const a of ax) { g.beginPath(); g.arc(a + blick, ay, ar + 9, 0, 7); g.stroke(); } if (augen === 2) linie(g, TINTE, 8, [-6 + blick, ay], [6 + blick, ay]); }
  // auf dem Kopf
  if (oben === 'schopf') for (const [dx, w] of [[-24, -0.5], [0, 0], [24, 0.55]]) kreis(g, tief, dx, -ry - 14, 13, 34, w);
  if (oben === 'blatt') { linie(g, '#1f9a5a', 8, [0, -ry + 4], [4, -ry - 30, 0, -ry - 46]); kreis(g, '#4fe88a', -24, -ry - 48, 28, 13, 0.4); kreis(g, '#2fc86a', 24, -ry - 52, 28, 13, -0.4); }
  if (oben === 'muetze') { const f = FELL[(nr + 1) % FELL.length]; g.fillStyle = f[0]; g.beginPath(); g.arc(0, -ry * 0.62, rx * 0.72, Math.PI, 0); g.closePath(); g.fill(); g.fillStyle = f[1]; g.beginPath(); g.roundRect(-rx * 0.8, -ry * 0.72, rx * 1.6, 26, 13); g.fill(); kreis(g, f[2], 0, -ry * 0.62 - rx * 0.72, 20); }
  if (oben === 'kopfhoerer') { g.strokeStyle = '#2a1f66'; g.lineWidth = 17; g.beginPath(); g.ellipse(0, -8, rx + 6, ry + 6, 0, Math.PI, 0); g.stroke(); for (const v of [-1, 1]) { kreis(g, '#2a1f66', v * (rx + 4), -6, 24, 38); kreis(g, '#ff5fa8', v * (rx + 10), -6, 13, 26); } }
  if (oben === 'schleife') { for (const v of [-1, 1]) { g.fillStyle = '#ff3f8f'; g.beginPath(); g.moveTo(rx * 0.34, -ry * 0.92); g.lineTo(rx * 0.34 + v * 46, -ry * 0.92 - 28); g.lineTo(rx * 0.34 + v * 46, -ry * 0.92 + 26); g.fill(); } kreis(g, '#c81e6a', rx * 0.34, -ry * 0.92, 13); }
  g.restore();
}

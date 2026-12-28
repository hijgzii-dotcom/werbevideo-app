// Was über dem ganzen Bild liegt, in 2D und 3D gleich: Schnee, Nebel, Feuer am Bildrand und das Bild, in dem nur zwei Augen im Dunkeln leuchten.
import { streu, klemm, sanft, schneefall } from './stift.js';
import { DRIN } from './orte.js';
const W = 1080, H = 1920;

function zunge(g, x, y, b, h, w) { g.beginPath(); g.moveTo(x - b, y); g.bezierCurveTo(x - b * 1.1, y - h * 0.4, x - b * 0.2 + w * 0.5, y - h * 0.5, x + w, y - h); g.bezierCurveTo(x + b * 0.4 + w * 0.4, y - h * 0.55, x + b * 1.1, y - h * 0.35, x + b, y); g.closePath(); g.fill(); }
export function flammen(g, t, stark = 1) {
  g.save(); g.globalCompositeOperation = 'lighter'; const v = g.createLinearGradient(0, H, 0, H * 0.25); v.addColorStop(0, `rgba(255,110,20,${0.42 * stark + 0.05 * Math.sin(t * 11)})`); v.addColorStop(1, 'rgba(255,80,10,0)'); g.fillStyle = v; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  for (const [f, k, n0] of [['#d8361a', 1, 0], ['#f5822a', 0.74, 40], ['#ffd04a', 0.46, 80]]) { g.fillStyle = f; g.globalAlpha = 0.93; for (let i = 0; i < 15; i++) { const x = (i + 0.5) * W / 15 + 26 * (streu(i + n0) - 0.5), rand = Math.abs(x / W - 0.5) * 2, h = (170 + 460 * rand ** 1.7) * k * stark * (0.8 + 0.2 * Math.sin(t * (6 + 3 * streu(i)) + i * 2.1) + 0.16 * Math.sin(t * 13 + i * 5)); zunge(g, x, H + 20, 74 * (0.6 + 0.4 * k), h, 34 * Math.sin(t * 5 + i * 1.7)); } }
  g.globalAlpha = 1; for (let i = 0; i < 34; i++) { const z = streu(i + 3), p = (z + t * (0.18 + 0.2 * streu(i))) % 1, x = streu(i * 1.7) * W + 60 * Math.sin(t * 1.6 + i), y = H - p * H * 0.95; g.fillStyle = `rgba(255,${170 + 60 * z | 0},80,${(1 - p) * 0.95})`; g.beginPath(); g.arc(x, y, 3 + 5 * z, 0, 7); g.fill(); } g.restore();
}
export function nebel(g, t, nacht) {
  const f = nacht ? '150,165,205' : '232,238,242'; g.save(); const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, `rgba(${f},.16)`); v.addColorStop(0.5, `rgba(${f},.42)`); v.addColorStop(1, `rgba(${f},.2)`); g.fillStyle = v; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { const x = ((streu(i) * 1.7 + t * (0.02 + 0.03 * streu(i + 2)) * (i % 2 ? 1 : -1) + 3) % 1.7 - 0.35) * W, y = 420 + 1200 * streu(i + 6), r = 300 + 260 * streu(i + 9); g.save(); g.translate(x, y); g.scale(1.7, 0.42); const c = g.createRadialGradient(0, 0, 0, 0, 0, r); c.addColorStop(0, `rgba(${f},.5)`); c.addColorStop(1, `rgba(${f},0)`); g.fillStyle = c; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); } g.restore();
}
// Nur Augen im Dunkeln: Man sieht noch nicht, was es ist. augen = { farbe, paare }
export function augenBild(g, t, seit, { farbe = '#ffd23a', paare = 1, grund = '#07060d' } = {}) {
  g.save(); g.fillStyle = grund; g.fillRect(0, 0, W, H); const n = Math.min(5, paare), auf = sanft((seit - 0.12) / 0.3), z = seit % 2.6, lid = auf * (z > 2.2 && z < 2.4 ? 0.08 : 1), gr = 1 + 0.12 * klemm(seit / 3);
  for (let i = 0; i < n; i++) { const m = i === 0, x = 540 + (m ? 0 : (i % 2 ? -1 : 1) * (230 + 60 * i)), y = 740 + (m ? 0 : [150, -210, 330, -60][i - 1]), k = (m ? 1 : 0.5 + 0.12 * streu(i)) * gr, blick = 26 * Math.sin(t * 0.9 + i); for (const q of [-1, 1]) { g.save(); g.translate(x + q * 128 * k + blick * 0.3, y); const c = g.createRadialGradient(0, 0, 10, 0, 0, 210 * k); c.globalAlpha = 1; c.addColorStop(0, farbe); c.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 0.34 * auf; g.fillStyle = c; g.fillRect(-210 * k, -210 * k, 420 * k, 420 * k); g.globalAlpha = 1; g.rotate(q * 0.2); g.scale(1, lid); g.fillStyle = farbe; g.beginPath(); g.ellipse(0, 0, 74 * k, 58 * k, 0, 0, 7); g.fill(); g.fillStyle = '#0a0810'; g.beginPath(); g.ellipse(blick * 0.5 * k, 0, 15 * k, 48 * k, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(-22 * k, -20 * k, 9 * k, 0, 7); g.fill(); g.restore(); } } g.restore();
}
// Glas zerspringt: Risse schießen aus einem Punkt, dann fliegen Scherben auf uns zu
export function scherben(g, seit) {
  const q = seit - 0.12; if (q < 0 || q > 1.7) return; const cx = 560, cy = 720; g.save(); g.lineJoin = 'round'; if (q < 0.45) { const p = klemm(q / 0.12); g.globalAlpha = 1 - klemm((q - 0.25) / 0.2); for (const [f, b] of [['rgba(20,24,40,.55)', 9], ['#ffffff', 4]]) { g.strokeStyle = f; g.lineWidth = b; g.beginPath(); for (let i = 0; i < 13; i++) { let w = i * 0.483 + 0.3 * streu(i), x = cx, y = cy; g.moveTo(x, y); for (let j = 1; j < 6; j++) { w += 0.34 * (streu(i * 7 + j) - 0.5); const r = p * (90 + 130 * streu(i + j * 3)); x += Math.cos(w) * r; y += Math.sin(w) * r; g.lineTo(x, y); } } g.stroke(); } g.globalAlpha = 1; }
  for (let i = 0; i < 38; i++) { const w = streu(i) * 6.28, v = 260 + 1100 * streu(i + 5), z = q * (0.8 + 0.5 * streu(i + 2)), x = cx + Math.cos(w) * v * z, y = cy + Math.sin(w) * v * z * 0.8 + 1500 * z * z, k = (16 + 62 * streu(i + 9)) * (0.6 + z), d = q * 9 * (streu(i + 3) - 0.5) + i; if (y > H + 80) continue; g.save(); g.translate(x, y); g.rotate(d); g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(q * 7 + i))); g.beginPath(); g.moveTo(-k * 0.6, k * 0.4); g.lineTo(k * 0.1, -k); g.lineTo(k * 0.7, k * 0.3 * streu(i + 7)); g.closePath(); g.fillStyle = `rgba(${205 + 40 * streu(i)},238,250,.78)`; g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; g.stroke(); g.restore(); } g.restore();
}
export function stimmung(g, f, blick, t, seit = 9) {
  if (f.scherben) scherben(g, seit);
  if (['detail', 'karte'].includes(blick)) { if (f.feuer && blick === 'detail') flammen(g, t, 0.6); return; } const aussen = !DRIN.has(f.ort) || blick === 'luft';
  if (f.schnee && aussen) schneefall(g, t); if (f.nebel && aussen) nebel(g, t, f.zeit === 'nacht' || f.zeit === 'abend'); if (f.feuer) flammen(g, t, blick === 'luft' ? 1.15 : 1);
}

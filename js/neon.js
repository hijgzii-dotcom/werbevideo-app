// Videostil „Neon": fast schwarz, zwei farbige Lichter, glänzende 3D-Dinge und Wörter, die aus der Tiefe kippen.
// zeichneNeon(g, t, plan, bilder) hängt nur von der Zeit ab, darum ist jedes Video wiederholbar.
import { W, H, klemm, aus, beide, feder, mische, streu, flaeche } from './bewegung.js';
import { INTER, ansichten, textBreite, setzeTitel, maleTitel, lade3d, zahlText, zaehlzeit, faellt, wechsel } from './grafik.js';

const VOR = 0.18, NACH = 0.2, DING = 720, TEXT = 1110, WEISS = '#ffffff';
const FARBEN = [['#3d7bff', '#b04dff'], ['#ff7a1f', '#ff2e6e'], ['#13d68b', '#3dc8ff'], ['#ff4fa3', '#ffb03d'], ['#ffc93d', '#ff6a3d'], ['#7a5cff', '#25d9ff']]; // Verlauf für Schrift und Lichter

export function gestalteNeon(plan) {
  ansichten(plan); let ding = 0;
  for (const s of plan.szenen) {
    s.paar = FARBEN[(s.nr + plan.saat) % FARBEN.length]; const gross = s.ansicht === 'wort'; s.form = s.ansicht === 'ding' ? ['einzeln', 'schwarm', 'umlauf'][(ding++ + plan.saat) % 3] : s.ansicht;
    s.titel = s.ansicht === 'frage' ? setzeTitel(s.woerter, 700, 520, 104, 700) : setzeTitel(s.woerter, 900, gross ? 900 : 400, gross ? 190 : 122);
  }
  return plan;
}
export async function ladeNeon(plan) {
  const bilder = await lade3d([...plan.szenen.flatMap(s => [...s.zeichen, ...(s.wahlBild || [])]).filter(Boolean)]);
  for (const f of new Set(FARBEN.flat())) { const c = flaeche(256, 256), g = c.getContext('2d'), v = g.createRadialGradient(128, 128, 0, 128, 128, 128); v.addColorStop(0, `${f}cc`); v.addColorStop(0.45, `${f}40`); v.addColorStop(1, `${f}00`); g.fillStyle = v; g.fillRect(0, 0, 256, 256); bilder.set(f, c); }
  return bilder;
}
const licht = (g, b, f, x, y, r, a) => { if (a <= 0) return; g.save(); g.globalAlpha *= klemm(a); g.drawImage(b.get(f), x - r, y - r, r * 2, r * 2); g.restore(); };
const verlauf = paar => (g, x, b) => { const v = g.createLinearGradient(x, 0, x + b, 0); v.addColorStop(0, paar[0]); v.addColorStop(1, paar[1]); return v; };
// Ein Ding dreht sich: gestaucht, dazu dunklere Kopien dahinter als Dicke
function ding(g, b, e, x, y, gr, dreh = 0, kipp = 0) {
  const c = b.get(e); if (!c || gr < 2) return; const co = Math.max(0.12, Math.abs(Math.cos(dreh))), si = Math.sin(dreh); g.save(); g.translate(x, y); g.rotate(kipp);
  const n = 7; g.globalCompositeOperation = 'source-over'; for (let i = n; i > 0; i--) { g.globalAlpha = 1; g.drawImage(dunkel(b, e), -gr * co / 2 + si * i * gr * 0.012, -gr / 2, gr * co, gr); } g.drawImage(c, -gr * co / 2, -gr / 2, gr * co, gr); g.restore();
}
const dunkel = (b, e) => { const k = `${e}dunkel`; let c = b.get(k); if (!c) { c = flaeche(512, 512); const g = c.getContext('2d'); g.drawImage(b.get(e), 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(8,6,24,.5)'; g.fillRect(0, 0, 512, 512); b.set(k, c); } return c; };
// Wort oder Zahl mit Tiefe und Glanz
function koerperText(g, text, x, y, gr, paar, st = 1) {
  g.save(); g.translate(x, y); g.scale(st, st); g.font = `900 ${gr}px ${INTER}`; g.textAlign = 'center'; const b = textBreite(text) * gr; for (let i = 14; i > 0; i--) { g.fillStyle = i > 12 ? '#0b0720' : paar[1]; g.globalAlpha = 1; g.fillText(text, i * 1.6, i * 2.2); } g.fillStyle = 'rgba(6,3,20,.35)'; g.fillText(text, 3, 4);
  const v = g.createLinearGradient(-b / 2, -gr * 0.8, b / 2, 0); v.addColorStop(0, '#ffffff'); v.addColorStop(0.3, paar[0]); v.addColorStop(0.62, '#ffffff'); v.addColorStop(1, paar[1]); g.fillStyle = v; g.fillText(text, 0, 0); g.restore();
}
const glas = (g, x, y, b, h, r, rand) => { g.fillStyle = 'rgba(20,20,34,.86)'; g.beginPath(); g.roundRect(x, y, b, h, r); g.fill(); g.strokeStyle = rand; g.lineWidth = 3; g.stroke(); const v = g.createLinearGradient(0, y, 0, y + h * 0.5); v.addColorStop(0, 'rgba(255,255,255,.13)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fill(); };

const MALE = {
  einzeln(g, b, s, u, t, st) { ding(g, b, s.zeichen[0], W / 2, DING + 14 * Math.sin(t * 2), 560 * feder(u / 0.42) * st, 0.6 * Math.sin(t * 1.3) + 5 * (1 - aus(u / 0.75)), 0.05 * Math.sin(t * 1.7)); },
  schwarm(g, b, s, u, t, st) { for (let i = 0; i < 12; i++) { const q = u - 0.05 * i, a = i * 2.4, r = mische(80, 330 + 190 * streu(i), aus(q / 0.6)); if (q > 0) ding(g, b, s.zeichen[i % s.zeichen.length], W / 2 + Math.cos(a) * r, DING + Math.sin(a) * r * 0.62 + 12 * Math.sin(t * 2 + i), (90 + 90 * streu(i + 7)) * feder(q / 0.4), Math.sin(t * 1.6 + i * 2), 0.3 * Math.sin(i * 5)); } ding(g, b, s.zeichen[0], W / 2, DING, 450 * feder(u / 0.42) * st, 0.5 * Math.sin(t * 1.3)); },
  umlauf(g, b, s, u, t, st) { const n = 6, kl = Array.from({ length: n }, (_, i) => ({ i, a: i / n * Math.PI * 2 + t * 1.15 })), m = ({ i, a }) => ding(g, b, s.zeichen[(i + 1) % s.zeichen.length], W / 2 + Math.cos(a) * 400 * aus(u / 0.6), DING + Math.sin(a) * 120 + 20, (135 + 45 * Math.sin(a)) * feder(u / 0.5), a); g.save(); g.strokeStyle = s.paar[0]; g.globalAlpha = 0.5; g.lineWidth = 4; g.beginPath(); g.ellipse(W / 2, DING + 20, 400 * aus(u / 0.6), 120, 0, 0, 7); g.stroke(); g.restore(); kl.filter(k => Math.sin(k.a) < 0).forEach(m); ding(g, b, s.zeichen[0], W / 2, DING + 10 * Math.sin(t * 2), 450 * feder(u / 0.42) * st, 0.45 * Math.sin(t * 1.2)); kl.filter(k => Math.sin(k.a) >= 0).forEach(m); },
  kette(g, b, s, u, t, st) { const e = s.zeichen.slice(0, 3), n = e.length, br = n > 2 ? 290 : 380, ab = 24, x0 = W / 2 - (n * br + (n - 1) * ab) / 2; e.forEach((z, i) => { const q = u - i * Math.min(0.5, (s.ende - s.start) * 0.5 / n), p = aus(q / 0.45); if (q <= 0) return; g.save(); g.globalAlpha *= p; g.translate(0, 160 * (1 - p) + 10 * Math.sin(t * 2 + i)); glas(g, x0 + i * (br + ab), DING - br * 0.65, br, br * 1.3, 54, s.paar[i % 2]); licht(g, b, s.paar[i % 2], x0 + i * (br + ab) + br / 2, DING, br * 0.55, 0.5); ding(g, b, z, x0 + i * (br + ab) + br / 2, DING, br * 0.68 * feder(q / 0.45) * st, 0.35 * Math.sin(t * 1.5 + i)); g.restore(); }); },
  gegen(g, b, s, u, t, st) { const v = { '>': [1.3, 0.75], '<': [0.75, 1.3] }[s.bild.zeichen] || [1, 1]; [0, 1].forEach(i => { const x = i ? 800 : 280, q = u - i * 0.35; licht(g, b, s.paar[i], x, DING, 400 * v[i], 0.55 * klemm(q * 3)); ding(g, b, s.zeichen[i], x, DING + 12 * Math.sin(t * 2 + i), 360 * v[i] * feder(q / 0.42) * st, 0.4 * Math.sin(t * 1.4 + i)); }); g.save(); g.globalAlpha *= klemm((u - 0.3) * 5); koerperText(g, 'VS', W / 2, DING + 50, 130, s.paar); g.restore(); },
  zahl(g, b, s, u, t, st) { const voll = zahlText(s, 1), p = beide(u / zaehlzeit(s)); koerperText(g, zahlText(s, p), W / 2, DING + 110, Math.min(400, 880 / textBreite(voll)), s.paar, st * (1 + 0.1 * Math.sin(klemm((u - zaehlzeit(s)) / 0.3) * Math.PI))); if (s.bild.einheit === '%') { g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.roundRect(120, DING + 210, 840, 34, 17); g.fill(); g.fillStyle = verlauf(s.paar)(g, 120, 840); g.beginPath(); g.roundRect(120, DING + 210, Math.max(34, 840 * klemm(s.bild.wert / 100) * p), 34, 17); g.fill(); } else if (s.zeichen[0]) ding(g, b, s.zeichen[0], 850, DING - 280, 190 * feder((u - 0.2) / 0.4), 0.5 * Math.sin(t * 1.5)); },
  kurve(g, b, s, u, t) { const ab = faellt(s), n = 6; for (let i = 0; i < n; i++) { const h = (110 + 480 * ((ab ? n - 1 - i : i) / (n - 1)) ** 1.5) * aus((u - i * 0.1) / 0.5); if (h < 4) continue; const x = 130 + i * 142, v = g.createLinearGradient(0, DING + 300 - h, 0, DING + 300); v.addColorStop(0, s.paar[0]); v.addColorStop(1, `${s.paar[1]}22`); g.fillStyle = v; g.beginPath(); g.roundRect(x, DING + 300 - h, 112, h, 26); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x + 24, DING + 306 - h, 64, 5); } if (s.zeichen[0]) ding(g, b, s.zeichen[0], ab ? 780 : 300, DING - 190 + 10 * Math.sin(t * 2), 250 * feder((u - 0.2) / 0.4), 0.4 * Math.sin(t * 1.5)); },
  uhr(g, b, s, u, t, st) { g.save(); g.translate(W / 2, DING); g.scale(st, st); licht(g, b, s.paar[0], 0, 0, 480, 0.7); g.lineCap = 'round'; g.strokeStyle = verlauf(s.paar)(g, -290, 580); g.lineWidth = 34; g.beginPath(); g.arc(0, 0, 290, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * aus(u / 0.8)); g.stroke(); g.strokeStyle = WEISS; for (const [l, w, d] of [[205, u * 5, 16], [130, u * 0.42 - 1, 22]]) { g.lineWidth = d; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(w) * l, -Math.cos(w) * l); g.stroke(); } g.restore(); },
  wahl(g, b, s, u, t) { s.wahl.forEach((text, i) => { const p = aus((u - i * 0.28) / 0.45); if (p <= 0) return; const x = i ? 558 : 72, y = DING - 330 + 70 * (1 - p); g.save(); g.globalAlpha *= p; licht(g, b, s.paar[i], x + 225, y + 300, 380, 0.5); glas(g, x, y, 450, 640, 58, s.paar[i]); koerperText(g, 'AB'[i], x + 78, y + 108, 90, [s.paar[i], s.paar[i]]); const e = s.wahlBild[i]; if (e) ding(g, b, e, x + 225, y + 280, 260, 0.4 * Math.sin(t * 1.5 + i)); const te = setzeTitel(text.split(' ').map(wort => ({ wort: wort[0].toUpperCase() + wort.slice(1), start: 0 })), 390, 180, 88); maleTitel(g, te, y + (e ? 530 : 330) - te.hoehe / 2, 99, { text: WEISS, laut: WEISS }, { mitte: x + 225 }); g.restore(); }); },
  frage(g, b, s, u, t) { // Kommentar eines Zuschauers als Karte
    const h = s.titel.hoehe + 250, y = 860 - h / 2, p = feder(u / 0.45); g.save(); g.translate(W / 2, 860); g.rotate(-0.03 + 0.01 * Math.sin(t * 1.5)); g.scale(p, p); g.translate(-W / 2, -860); licht(g, b, s.paar[0], W / 2, 860, 720, 0.55); glas(g, 90, y, 900, h, 60, 'rgba(255,255,255,.22)'); g.fillStyle = verlauf(s.paar)(g, 140, 110); g.beginPath(); g.arc(195, y + 105, 50, 0, 7); g.fill(); g.fillStyle = WEISS; g.beginPath(); g.arc(195, y + 92, 17, 0, 7); g.arc(195, y + 138, 30, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.roundRect(272, y + 82, 250, 20, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.roundRect(272, y + 118, 150, 14, 7); g.fill(); maleTitel(g, s.titel, y + 195, t, { text: WEISS, laut: verlauf(s.paar) }, { art: 'steig' }); g.restore();
  },
};
function szene(g, s, t, b, puls) {
  const u = t - s.start, st = 1 + 0.07 * s.stoesse.reduce((m, z) => Math.max(m, t >= z ? Math.exp(-(t - z) * 6) : 0), 0) + 0.02 * puls, farben = { text: WEISS, laut: verlauf(s.paar), fuell: '#8b8a9b' };
  if (s.ansicht === 'wort') { maleTitel(g, s.titel, 860 - s.titel.hoehe / 2, t, farben, { art: 'kipp' }); return; }
  MALE[s.form](g, b, s, u, t, st); if (s.ansicht === 'frage') return;
  if (s.nein && ['einzeln', 'schwarm', 'umlauf'].includes(s.form)) { const p = aus((t - Math.max(s.start + 0.35, s.stoesse[0] ?? 0)) / 0.25); if (p > 0) { g.save(); g.lineCap = 'round'; g.lineWidth = 46; g.strokeStyle = '#ff2d4d'; g.shadowColor = '#ff2d4d'; g.shadowBlur = 40; for (const v of [1, -1]) { g.beginPath(); g.moveTo(W / 2 - v * 210, DING - 210); g.lineTo(W / 2 - v * 210 + v * 420 * p, DING - 210 + 420 * p); g.stroke(); } g.restore(); } }
  maleTitel(g, s.titel, TEXT, t, farben, { art: 'kipp' });
}
export function zeichneNeon(g, t, plan, bilder) {
  g.globalAlpha = 1; g.fillStyle = '#07060d'; g.fillRect(0, 0, W, H); const [a, b, p] = wechsel(plan.szenen, t, VOR, NACH), puls = plan.puls?.[Math.min(plan.puls.length - 1, Math.floor(t * 30))] || 0;
  for (const [s, k] of a === b ? [[a, 1]] : [[a, 1 - p], [b, p]]) { licht(g, bilder, s.paar[0], 160 + 130 * Math.sin(t * 0.5), 420 + 90 * Math.cos(t * 0.4), 860, k * (0.5 + 0.07 * puls)); licht(g, bilder, s.paar[1], 930 + 120 * Math.cos(t * 0.45), 1420 + 110 * Math.sin(t * 0.35), 900, k * (0.42 + 0.07 * puls)); }
  g.fillStyle = WEISS; for (let i = 0; i < 40; i++) { g.globalAlpha = 0.08 + 0.3 * streu(i + 4); const r = 1.5 + 2.5 * streu(i + 1); g.fillRect((streu(i) * W + t * 12 * (streu(i + 5) - 0.5) + W) % W, ((streu(i + 9) * H - t * (14 + 30 * streu(i + 2))) % H + H) % H, r, r); } g.globalAlpha = 1;
  if (a === b) szene(g, a, t, bilder, puls);
  else { // schneller Schwenk: das Bild zieht Spuren hinter sich her
    const w = x => beide(klemm(x)), v = a.nr % 2 ? 1 : -1; zw ||= flaeche(W / 2, H / 2); const k = zw.getContext('2d'); for (const [s, d] of [[a, 0], [b, 1]]) { k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, W, H); k.setTransform(0.5, 0, 0, 0.5, 0, 0); szene(k, s, t, bilder, puls); const n = 8; g.save(); for (let i = 0; i < n; i++) { const q = w(p + (i - 3.5) * 0.02); g.globalAlpha = (d ? klemm(p * 2.2 - 0.5) : 1 - klemm(p * 2.2 - 0.7)) / (n - 1.6); const y = (d ? 1 - q : -q) * 1150 * -v; g.drawImage(zw, 0, y, W, H); } g.restore(); } g.globalAlpha = 1; }
}
let zw = null;

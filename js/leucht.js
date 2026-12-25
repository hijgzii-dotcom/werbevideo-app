// Videostil „Leucht": weiße, leuchtende Zeichen und dünne Linien auf Schwarz. Ruhig und ernst, gut für Motivation und klare Gedanken.
// zeichneLeucht(g, t, plan, bilder) hängt nur von der Zeit ab, darum ist jedes Video wiederholbar.
import { W, H, klemm, aus, beide, feder, mische, streu, flaeche } from './bewegung.js';
import { INTER, ansichten, textBreite, setzeTitel, maleTitel, holeBild, zahlText, zaehlzeit, faellt, wechsel } from './grafik.js';

const MONO = 'https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-mono@1.1.0/assets/'; // einfarbige Fluent Emoji von Microsoft, MIT-Lizenz
const AKZENT = ['#ffd36b', '#7fe9c4', '#8fc7ff', '#ff9d7a'], MITTE = 1010, VOR = 0.16, NACH = 0.22, WEISS = '#ffffff';

export function gestalteLeucht(plan) {
  ansichten(plan); let ding = plan.saat; const akzent = plan.akzent = AKZENT[plan.saat % AKZENT.length];
  for (const s of plan.szenen) {
    const gross = ['wort', 'frage'].includes(s.ansicht); s.akzent = akzent; s.form = s.ansicht === 'ding' ? ['kreis', 'treppe', 'punkte', 'strahlen'][ding++ % 4] : s.ansicht;
    s.titel = setzeTitel(s.woerter, gross ? 900 : 860, gross ? 760 : 300, gross ? 176 : 92, gross ? 900 : 700);
  }
  return plan;
}

// Jedes Zeichen bekommt seinen Lichtschein einmal vorab, das spart beim Malen viel Zeit.
function mitSchein(bild, f) {
  const c = flaeche(640, 640), g = c.getContext('2d'), roh = flaeche(512, 512), k = roh.getContext('2d'); k.drawImage(bild, 0, 0, 512, 512); k.globalCompositeOperation = 'source-in'; k.fillStyle = f; k.fillRect(0, 0, 512, 512);
  g.shadowColor = f; g.shadowBlur = 60; g.globalAlpha = 0.8; g.drawImage(roh, 64, 64); g.shadowBlur = 18; g.globalAlpha = 1; g.drawImage(roh, 64, 64); return c;
}
export async function ladeLeucht(plan) {
  const bilder = new Map();
  await Promise.all([...new Set(plan.szenen.flatMap(s => [...s.zeichen, ...(s.wahlBild || [])]).filter(Boolean))].map(async e => { let b = await holeBild(e, MONO, 'svg'); if (!b) { b = flaeche(512, 512); const g = b.getContext('2d'); g.font = '400px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 256, 280); } bilder.set(e, mitSchein(b, WEISS)); }));
  const p = flaeche(256, 256), g = p.getContext('2d'), v = g.createRadialGradient(128, 128, 0, 128, 128, 128); v.addColorStop(0, 'rgba(255,255,255,.55)'); v.addColorStop(0.4, 'rgba(255,255,255,.13)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 256, 256); bilder.set('schein', p); return bilder;
}
const icon = (g, b, e, x, y, gr, dreh = 0) => { const c = b.get(e); if (!c || gr < 2) return; g.save(); g.translate(x, y); if (dreh) g.rotate(dreh); g.drawImage(c, -gr * 0.625, -gr * 0.625, gr * 1.25, gr * 1.25); g.restore(); };
const schein = (g, b, x, y, r, a) => { g.save(); g.globalAlpha *= a; g.drawImage(b.get('schein'), x - r, y - r, r * 2, r * 2); g.restore(); };
// Eine Linie, die sich selbst zeichnet, mit hellem Kopf
function linie(g, b, punkte, p, f = WEISS, dicke = 5) {
  if (p <= 0) return; const lang = [0]; for (let i = 1; i < punkte.length; i++) lang.push(lang[i - 1] + Math.hypot(punkte[i][0] - punkte[i - 1][0], punkte[i][1] - punkte[i - 1][1])); const ziel = lang.at(-1) * klemm(p); let kopf = punkte[0];
  g.beginPath(); g.moveTo(...kopf); for (let i = 1; i < punkte.length; i++) { if (lang[i] <= ziel) { g.lineTo(...punkte[i]); kopf = punkte[i]; } else { const q = (ziel - lang[i - 1]) / (lang[i] - lang[i - 1]); kopf = [mische(punkte[i - 1][0], punkte[i][0], q), mische(punkte[i - 1][1], punkte[i][1], q)]; g.lineTo(...kopf); break; } }
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = f; g.save(); g.globalAlpha *= 0.16; g.lineWidth = dicke * 5; g.stroke(); g.restore(); g.lineWidth = dicke; g.stroke(); if (p < 1) schein(g, b, kopf[0], kopf[1], 70, 1); return kopf;
}
const bogen = (x, y, r, a, e, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const w = mische(a, e, i / n); return [x + Math.cos(w) * r, y + Math.sin(w) * r]; });
const durchstrich = (g, b, x, y, r, p) => linie(g, b, [[x - r, y + r], [x + r, y - r]], aus(p), '#ff5a5a', 16);

const MALE = {
  kreis(g, b, s, u, t, st) { icon(g, b, s.zeichen[0], W / 2, MITTE, 430 * feder(u / 0.4) * st); linie(g, b, bogen(W / 2, MITTE, 375, -Math.PI / 2, Math.PI * 1.5), beide(u / 1.1)); for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2 + t * 0.12, l = i % 4 ? 14 : 30, q = klemm(u * 2 - i / 48); g.globalAlpha = 0.6 * q; g.strokeStyle = WEISS; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * 415, MITTE + Math.sin(a) * 415); g.lineTo(W / 2 + Math.cos(a) * (415 + l), MITTE + Math.sin(a) * (415 + l)); g.stroke(); } g.globalAlpha = 1; },
  treppe(g, b, s, u, t, st) { // das Zeichen steigt Stufe für Stufe hoch
    const n = 5, br = 170, h = 118, x0 = 115, y0 = 1390, d = Math.max(1.1, (s.ende - s.start) * 0.72), p = klemm(u / d) * (n - 1), k = Math.floor(p), q = beide((p - k) * 1.5), pk = [[x0 - 200, y0]]; for (let i = 0; i < n; i++) pk.push([x0 + i * br, y0 - i * h], [x0 + (i + 1) * br, y0 - i * h], [x0 + (i + 1) * br, y0 - (i + 1) * h]); pk.pop();
    linie(g, b, pk, aus(u / 0.7)); const i = Math.min(n - 1, k + q); icon(g, b, s.zeichen[0], x0 + br / 2 + i * br, y0 - 125 - i * h - 70 * Math.sin(q * Math.PI) * (k < n - 1 ? 1 : 0), 220 * feder(u / 0.35) * st); },
  punkte(g, b, s, u, t, st) { // viele gleiche Punkte, eines ist anders
    const n = 9, m = 8, a = 100; for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const dx = x - 4, dy = y - 3.5, r = Math.hypot(dx, dy), q = klemm(u * 2.6 - r * 0.16), w = 1 + 0.45 * Math.sin(t * 3 - r * 0.9); if (Math.abs(dx) < 2 && Math.abs(dy) < 2) continue; g.globalAlpha = 0.32 * q; g.fillStyle = WEISS; g.beginPath(); g.arc(W / 2 + dx * a, MITTE + dy * a, 11 * q * w, 0, 7); g.fill(); } g.globalAlpha = 1; schein(g, b, W / 2, MITTE, 380, 0.5); icon(g, b, s.zeichen[0], W / 2, MITTE, 330 * feder(u / 0.4) * st); },
  strahlen(g, b, s, u, t, st) { for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2 + t * 0.08, q = aus(u * 1.8 - streu(i) * 0.4), r = 285 + 16 * Math.sin(t * 2 + i), l = (40 + 95 * streu(i + 3)) * q; g.globalAlpha = 0.55; g.strokeStyle = i % 5 ? WEISS : s.akzent; g.lineCap = 'round'; g.lineWidth = 5; if (l > 1) { g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r, MITTE + Math.sin(a) * r); g.lineTo(W / 2 + Math.cos(a) * (r + l), MITTE + Math.sin(a) * (r + l)); g.stroke(); } } g.globalAlpha = 1; schein(g, b, W / 2, MITTE, 460, 0.55); icon(g, b, s.zeichen[0], W / 2, MITTE, 450 * feder(u / 0.4) * st); },
  kette(g, b, s, u, t, st) { const e = s.zeichen.slice(0, 3), n = e.length, d = Math.min(0.75, (s.ende - s.start) * 0.55 / n), y = i => 700 + i * 640 / (n - 1), x = i => W / 2 + (i % 2 ? 170 : -170); for (let i = 0; i < n; i++) { const q = u - i * d; if (i < n - 1) { const a = [x(i), y(i)], z = [x(i + 1), y(i + 1)], l = Math.hypot(z[0] - a[0], z[1] - a[1]), r = 150 / l; linie(g, b, [[mische(a[0], z[0], r), mische(a[1], z[1], r)], [mische(a[0], z[0], 1 - r), mische(a[1], z[1], 1 - r)]], aus((q - 0.2) / d), s.akzent, 7); } icon(g, b, e[i], x(i), y(i), 235 * feder(q / 0.35) * st); } },
  gegen(g, b, s, u, t, st) { const z = s.bild.zeichen, v = { '>': [1.25, 0.8], '<': [0.8, 1.25] }[z] || [1, 1]; [0, 1].forEach(i => icon(g, b, s.zeichen[i], i ? 815 : 265, MITTE, 300 * v[i] * feder((u - i * 0.4) / 0.4) * st)); g.save(); g.globalAlpha = klemm((u - 0.25) * 5); g.fillStyle = s.akzent; g.font = `900 210px ${INTER}`; g.textAlign = 'center'; g.fillText({ '>': '>', '<': '<', '=': '=' }[z] || '≠', W / 2, MITTE + 72); g.restore(); },
  zahl(g, b, s, u, t, st) { const p = beide(u / zaehlzeit(s)), voll = zahlText(s, 1), gr = Math.min(330, 720 / textBreite(voll)), teil = s.bild.einheit === '%' ? klemm(s.bild.wert / 100) : 1; g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 14; g.beginPath(); g.arc(W / 2, MITTE, 410, 0, 7); g.stroke(); linie(g, b, bogen(W / 2, MITTE, 410, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * teil, 90), p, s.akzent, 14); schein(g, b, W / 2, MITTE, 420, 0.4); g.save(); g.translate(W / 2, MITTE); g.scale(st, st); g.font = `900 ${gr}px ${INTER}`; g.textAlign = 'center'; g.fillStyle = WEISS; g.fillText(zahlText(s, p), 0, gr * 0.36); g.restore(); },
  kurve(g, b, s, u, t) { const ab = faellt(s), x0 = 140, x1 = 930, y0 = 1390, y1 = 760; linie(g, b, [[x0, y1 - 60], [x0, y0], [x1 + 40, y0]], aus(u / 0.5), 'rgba(255,255,255,.5)', 4); const pk = Array.from({ length: 60 }, (_, i) => { const q = i / 59, h = s.bild.form === 'abflachend' ? 1 - (1 - q) ** 3 : q ** 2.4; return [mische(x0 + 20, x1, q), ab ? mische(y1, y0 - 20, h) : mische(y0 - 20, y1, h)]; }), p = beide((u - 0.25) / Math.max(0.9, (s.ende - s.start) * 0.55)), k = linie(g, b, pk, p, s.akzent, 13); if (k && s.zeichen[0]) icon(g, b, s.zeichen[0], klemm(k[0] - 20, 230, 850), k[1] - 125, 180); },
  uhr(g, b, s, u, t, st) { linie(g, b, bogen(W / 2, MITTE, 350, -Math.PI / 2, Math.PI * 1.5), aus(u / 0.7), WEISS, 9); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; if (u * 14 > i) linie(g, b, [[W / 2 + Math.cos(a) * 300, MITTE + Math.sin(a) * 300], [W / 2 + Math.cos(a) * 325, MITTE + Math.sin(a) * 325]], 1, WEISS, 6); } const w = u * 4.5 - Math.PI / 2; linie(g, b, [[W / 2, MITTE], [W / 2 + Math.cos(w) * 250, MITTE + Math.sin(w) * 250]], 1, WEISS, 11); linie(g, b, [[W / 2, MITTE], [W / 2 + Math.cos(w / 12 - 1) * 165, MITTE + Math.sin(w / 12 - 1) * 165]], 1, s.akzent, 16); },
  wahl(g, b, s, u) { s.wahl.forEach((text, i) => { const p = aus((u - i * 0.3) / 0.45); if (p <= 0) return; const y = 700 + i * 380 + 60 * (1 - p); g.save(); g.globalAlpha = p; g.strokeStyle = i ? s.akzent : WEISS; g.lineWidth = 6; g.shadowColor = g.strokeStyle; g.shadowBlur = 24; g.beginPath(); g.roundRect(110, y, 860, 310, 44); g.stroke(); g.shadowBlur = 0; const e = s.wahlBild[i], te = setzeTitel(text.split(' ').map(wort => ({ wort: wort[0].toUpperCase() + wort.slice(1), start: 0 })), e ? 480 : 740, 240, 100); if (e) icon(g, b, e, 280, y + 155, 200); maleTitel(g, te, y + 155 - te.hoehe / 2, 99, { text: WEISS, laut: WEISS }, { mitte: e ? 670 : W / 2 }); g.restore(); }); },
};

function szene(g, plan, s, t, b, puls) {
  const u = t - s.start, st = 1 + 0.06 * s.stoesse.reduce((m, z) => Math.max(m, t >= z ? Math.exp(-(t - z) * 6) : 0), 0) + 0.02 * puls, gross = ['wort', 'frage'].includes(s.ansicht), z = 1 + 0.02 * u; g.save(); g.translate(W / 2, MITTE); g.scale(z, z); g.translate(-W / 2, -MITTE);
  if (gross) { schein(g, b, W / 2, MITTE - 40, 760, 0.22 + 0.05 * puls); const y = MITTE - 60 - s.titel.hoehe / 2; maleTitel(g, s.titel, y, t, { text: WEISS, laut: s.akzent, fuell: 'rgba(255,255,255,.17)', glut: s.akzent }, { art: 'hell' }); if (s.ansicht === 'wort') linie(g, b, [[W / 2 - 330, y + s.titel.hoehe + 60], [W / 2 + 330, y + s.titel.hoehe + 60]], beide((t - (s.stoesse[0] ?? s.start)) / 0.6), s.akzent, 7); }
  else { schein(g, b, W / 2, MITTE, 700, 0.13); MALE[s.form](g, b, s, u, t, st); if (s.nein && ['kreis', 'punkte', 'strahlen'].includes(s.form)) durchstrich(g, b, W / 2, MITTE, 230, (t - Math.max(s.start + 0.35, s.stoesse[0] ?? 0)) / 0.3); }
  g.restore(); if (!gross) maleTitel(g, s.titel, 270 + (300 - s.titel.hoehe) / 2, t, { text: WEISS, laut: s.akzent, fuell: 'rgba(255,255,255,.2)' }, { art: 'hell' });
}
export function zeichneLeucht(g, t, plan, bilder) {
  g.globalAlpha = 1; g.fillStyle = '#050506'; g.fillRect(0, 0, W, H); const [a, b, p] = wechsel(plan.szenen, t, VOR, NACH), puls = plan.puls?.[Math.min(plan.puls.length - 1, Math.floor(t * 30))] || 0;
  g.fillStyle = WEISS; for (let i = 0; i < 46; i++) { const x = (streu(i) * W + t * (6 + 14 * streu(i + 5))) % W, y = (streu(i + 9) * H - t * (8 + 18 * streu(i + 2)) % H + H) % H; g.globalAlpha = 0.05 + 0.22 * streu(i + 4) * (0.6 + 0.4 * Math.sin(t * 1.4 + i)); g.fillRect(x, y, 3, 3); } g.globalAlpha = 1;
  // Wechsel: die Kamera fährt durch das alte Bild hindurch in das neue
  for (const [s, z, al] of a === b ? [[a, 1, 1]] : [[a, 1 + 0.55 * p ** 2, 1 - klemm(p / 0.5)], [b, mische(0.8, 1, aus((p - 0.35) / 0.65)), klemm((p - 0.35) / 0.4)]]) if (al > 0) { g.save(); g.globalAlpha = al; if (al < 1) { const c = zwischen(); const k = c.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, W, H); szene(k, plan, s, t, bilder, puls); g.translate(W / 2, H / 2); g.scale(z, z); g.drawImage(c, -W / 2, -H / 2); } else szene(g, plan, s, t, bilder, puls); g.restore(); }
}
let zw = null; const zwischen = () => (zw ||= flaeche(W, H));

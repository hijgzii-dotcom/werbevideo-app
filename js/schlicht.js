// Videostil „Schlicht“, wie ein Werbefilm für ein teures Gerät: nur Schwarz, Weiß und Grau, dünne Linienbilder, sehr große enge Schrift.
// Kleine graue Wörter führen hin, das wichtige Wort steht riesig da. Schwarz und Weiß wechseln von Satz zu Satz.
// zeichneSchlicht(g, t, plan) hängt nur von der Zeit ab, darum ist jedes Video wiederholbar.
import { W, H, klemm, aus, beide, feder, mische, streu, flaeche } from './bewegung.js';
import { INTER, ansichten, istFuell, zahlText, zaehlzeit, faellt } from './grafik.js';
import { linienbild, ladeLinien } from './linienbild.js';
import { maleEffekt, effektFarben, wischWort } from './effekte.js';

const HELL = { nr: 0, text: '#1b1b1f', grau: '#97979d', leise: '#c9c9cf', linie: '#1b1b1f', fein: 'rgba(0,0,0,.16)', karte: '#1c1c1f', aufKarte: '#f5f5f7', chip: '#ffffff' };
const DUNKEL = { nr: 1, text: '#ffffff', grau: '#85858b', leise: '#3a3a3f', linie: '#ffffff', fein: 'rgba(255,255,255,.2)', karte: '#1b1b1e', aufKarte: '#f5f5f7', chip: '#1b1b1e' };
// Nur was wirklich leuchtet oder rot ist, bekommt eine Farbe
const FARBE = { '💡': '#ffd60a', '☀️': '#ffd60a', '🌞': '#ffd60a', '⭐': '#ffd60a', '⚡': '#ffd60a', '🔦': '#ffd60a', '🏆': '#ffd60a', '👑': '#ffd60a', '🔥': '#ff9f0a', '❤️': '#ff375f', '🩸': '#ff375f', '🌱': '#30d158', '🍃': '#30d158', '🌳': '#30d158', '💧': '#40a9ff', '🌊': '#40a9ff', '🧊': '#7fd1ff', '❄️': '#7fd1ff' };
const LAUT = new Set(['🔊', '🎤', '🎙️', '🎵', '👂', '📻', '🎧', '📢', '📣', '🔔']), KOMMENTAR = /\b(comments?|kommentar\w*)\b/i;

const messer = flaeche(8, 8).getContext('2d'), enge = gr => `${(-0.042 * gr).toFixed(2)}px`;
const breite = (s, dicke, gr) => { messer.font = `${dicke} ${gr}px ${INTER}`; if ('letterSpacing' in messer) messer.letterSpacing = enge(gr); return messer.measureText(s).width; };

// Zerlegt den Satz in Stufen: grauer Anlauf, das wichtige Wort riesig, der Rest mittelgroß
export function stufen(woerter, bMax = 930, hMax = 700, riese = 212) {
  const teile = []; for (const w of woerter) { const art = w.betont ? 'riese' : 'neben', letzter = teile.at(-1); if (letzter?.art === art && !(art === 'riese' && letzter.w.length >= 2)) letzter.w.push(w); else teile.push({ art, w: [w] }); }
  teile.forEach((x, i) => { if (x.art === 'neben') x.art = i === 0 && x.w.length <= 4 && teile.length > 1 ? 'anlauf' : 'mitte'; });
  for (let f = 1; ; f *= 0.94) {
    const zeilen = []; let hoehe = 0;
    for (const x of teile) {
      let gr = { anlauf: 74, mitte: 98, riese }[x.art] * (x.art === 'riese' ? f : Math.max(f, 0.72)), dicke = { anlauf: 500, mitte: 700, riese: 900 }[x.art]; if (x.art === 'riese') { const lang = Math.max(...x.w.map(w => breite(w.wort, dicke, 100))) / 100; gr = Math.min(gr, bMax / lang); }
      const leer = gr * 0.22; let z = null; const ab = () => { z = { w: [], b: 0, gr, dicke, art: x.art }; zeilen.push(z); };
      ab(); for (const w of x.w) { const b = breite(w.wort, dicke, gr); if (z.w.length && z.b + leer + b > bMax) ab(); if (z.w.length) z.b += leer; z.w.push({ ...w, x: z.b, b }); z.b += b; }
    }
    zeilen.forEach((z, i) => { const vor = zeilen[i - 1]; hoehe += vor && vor.art !== z.art ? 18 : 0; z.y = hoehe + z.gr * 0.84; hoehe += z.gr * (z.art === 'riese' ? 1.0 : 1.16); });
    if (hoehe <= hMax || f < 0.4) return { zeilen, hoehe, anlauf: zeilen.filter(z => z.art === 'anlauf').reduce((h, z) => h + z.gr * 1.16, 0) };
  }
}
// Jedes Wort kommt unscharf und grau von rechts und wird scharf
export function maleStufen(g, st, y, t, l, { mitte = W / 2, nur = null } = {}) {
  g.save(); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  for (const z of st.zeilen) { if (nur && !nur(z)) continue; g.font = `${z.dicke} ${z.gr}px ${INTER}`; if ('letterSpacing' in g) g.letterSpacing = enge(z.gr); for (const w of z.w) {
    const q = (t - w.start + 0.05) / 0.34; if (q <= 0) continue; const p = aus(q), x = mitte - z.b / 2 + w.x + 34 * (1 - p), leise = z.art === 'anlauf' || (z.art === 'mitte' && istFuell(w.wort)); g.fillStyle = leise ? l.grau : l.text;
    if (wischWort(g, w, t, x, y + z.y)) continue;
    if (q < 1) { g.globalAlpha = 0.2 * klemm(q * 2); const weit = 15 * (1 - p); for (const [a, b] of [[-1, 0], [1, 0], [0, -0.6], [0, 0.6]]) g.fillText(w.wort, x + a * weit, y + z.y + b * weit); g.globalAlpha = klemm(q * 1.2 - 0.15); } else g.globalAlpha = 1; g.fillText(w.wort, x, y + z.y);
  } }
  g.restore();
}

export function gestalteSchlicht(plan) {
  ansichten(plan); let ding = plan.saat, letzte = plan.szenen.length - 1;
  plan.szenen.forEach((s, i) => {
    s.welt = (i + plan.saat) % 2 ? DUNKEL : HELL; const e = s.zeichen[0];
    s.form = i >= letzte - 1 && KOMMENTAR.test(s.satz) ? 'kommentar' : s.ansicht === 'ding' ? (LAUT.has(e) ? 'welle' : ['linie', 'geraet', 'linie', 'druck', 'linie', 'platine'][ding++ % 6]) : s.ansicht;
    if (['linie'].includes(s.form) && FARBE[e] && s.welt === DUNKEL && i && sz1(plan, i)) s.welt = HELL;
    s.stufen = s.form === 'frage' ? null : stufen(s.woerter, 930, s.form === 'wort' ? 1000 : s.form === 'kommentar' ? 520 : 560, s.form === 'wort' ? 250 : 200);
    if (s.form === 'zahl') s.stufen = stufen(s.woerter.map(w => ({ ...w, betont: false })), 900, 330);
  }); return plan;
}
const sz1 = (plan, i) => plan.szenen[i - 1].welt === DUNKEL; // Farbe leuchtet auf Weiß, aber nie zweimal derselbe Grund hintereinander
export const ladeSchlicht = plan => ladeLinien(plan.szenen.flatMap(s => [...s.zeichen, ...(s.wahlBild || [])]));

// ---------- Bilder. (0, 0) ist die Mitte des Bildes, u = Zeit seit Beginn, k = seit wann das wichtige Wort klingt (kleiner 0: noch nicht)
const schein = (g, x, y, r, f, a) => { if (a <= 0) return; g.save(); g.globalAlpha *= a; const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, f); v.addColorStop(0.45, `${f}55`); v.addColorStop(1, `${f}00`); g.fillStyle = v; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
const kasten = (g, x, y, b, h, r) => { g.beginPath(); g.roundRect(x, y, b, h, r); };
const bild = (g, s, e, x, y, gr, u, dicke, farbe) => linienbild(g, e, x, y, gr, { farbe: farbe || s.welt.linie, dicke, p: beide(u / 0.7) });

const MALE = {
  linie(g, s, u, k) { // zeichnet sich selbst, mit dem wichtigen Wort geht das Licht an
    const e = s.zeichen[0], f = FARBE[e], an = aus(k / 0.3); if (f && s.welt === HELL) schein(g, 0, 0, 400, f, 0.75 * an); else if (s.welt === DUNKEL) schein(g, 0, 0, 380, '#ffffff', 0.14 * an);
    linienbild(g, e, 0, 0, 420 * (1 + 0.04 * Math.sin(klemm(k / 0.35) * Math.PI)), { farbe: s.welt.linie, dicke: 11, p: beide(u / 0.75), fuell: f && s.welt === HELL && an > 0 ? f + Math.round(an * 255).toString(16).padStart(2, '0') : '' });
  },
  geraet(g, s, u, k, t) { // schwarzes Gerät, dessen Bildschirm angeht
    const p = aus(u / 0.5), an = aus(k / 0.35), b = 560, h = 390; g.scale(mische(0.94, 1, p), mische(0.94, 1, p)); g.globalAlpha *= p; g.fillStyle = s.welt === HELL ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.05)'; g.beginPath(); g.ellipse(0, h / 2 + 34, b * 0.52, 20, 0, 0, 7); g.fill();
    const v = g.createLinearGradient(-b / 2, -h / 2, b / 2, h / 2); v.addColorStop(0, '#2b2b30'); v.addColorStop(1, '#101012'); g.fillStyle = v; kasten(g, -b / 2, -h / 2, b, h, 74); g.fill(); g.strokeStyle = 'rgba(255,255,255,.26)'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#060607'; kasten(g, -b / 2 + 34, -h / 2 + 34, b - 68, h - 68, 46); g.fill();
    g.save(); g.clip(); schein(g, 0, 0, 300, '#ffffff', 0.2 + 0.5 * an); g.restore(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2.5; if (an > 0) { g.beginPath(); g.arc(0, 0, 130 + 10 * Math.sin(t * 3), 0, 7); g.globalAlpha *= an; g.stroke(); g.globalAlpha /= Math.max(an, 0.01); } linienbild(g, s.zeichen[0], 0, 0, 176, { dicke: 8, p: beide((u - 0.2) / 0.6) });
  },
  druck(g, s, u, k, t) { // wächst Schicht für Schicht, oben fährt der Druckkopf hin und her
    const q = klemm(u / Math.max(0.9, (s.ende - s.start) * 0.55)), b = 400, h = 400, y = h / 2 - h * q; g.strokeStyle = s.welt.fein; g.lineWidth = 3; g.setLineDash([7, 9]); kasten(g, -b / 2, -h / 2, b, h, 84); g.stroke(); g.setLineDash([]);
    g.save(); g.beginPath(); g.rect(-b, y, b * 2, h); g.clip(); g.fillStyle = s.welt === HELL ? '#1c1c1f' : '#f1f1f4'; kasten(g, -b / 2, -h / 2, b, h, 84); g.fill(); g.strokeStyle = s.welt === HELL ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.12)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(-b / 2, -h / 2 + i * 10); g.lineTo(b / 2, -h / 2 + i * 10); g.stroke(); } linienbild(g, s.zeichen[0], 0, 0, 230, { farbe: s.welt === HELL ? '#ffffff' : '#1c1c1f', dicke: 10 }); g.restore();
    const a = q < 1 ? 1 : 1 - aus((u - Math.max(0.9, (s.ende - s.start) * 0.55)) / 0.3); if (a > 0) { g.globalAlpha *= a; g.strokeStyle = s.welt.grau; g.lineWidth = 4; g.beginPath(); g.moveTo(-330, y - 42); g.lineTo(330, y - 42); g.stroke(); const x = Math.sin(t * 9) * 170; g.fillStyle = s.welt.grau; kasten(g, x - 32, y - 72, 64, 50, 10); g.fill(); g.beginPath(); g.moveTo(x - 14, y - 24); g.lineTo(x + 14, y - 24); g.lineTo(x, y - 4); g.fill(); }
  },
  platine(g, s, u, k) { // schwarze Karte mit kleinen Anschlüssen, darin das Ding
    const p = feder(u / 0.45), b = 430, h = 300, an = klemm(k / 0.3); g.scale(p, p); g.fillStyle = '#1c1c1f'; g.strokeStyle = s.welt === HELL ? 'rgba(0,0,0,0)' : 'rgba(255,255,255,.3)'; g.lineWidth = 3; for (const y of [-52, 28]) { g.fillStyle = '#b9b9bf'; kasten(g, b / 2 - 12, y, 52, 42, 6); g.fill(); } g.fillStyle = '#1c1c1f'; kasten(g, -b / 2, -h / 2, b, h, 36); g.fill(); g.stroke(); g.fillStyle = '#8b8b92'; for (let i = 0; i < 14; i++) { kasten(g, -b / 2 + 52 + i * 23, -h / 2 + 20, 11, 20, 3); g.globalAlpha = mische(0.5, i / 14 < an ? 1 : 0.5, an); g.fill(); } g.globalAlpha = 1; for (const x of [-1, 1]) { g.beginPath(); g.arc(x * (b / 2 - 34), h / 2 - 34, 10, 0, 7); g.fill(); }
    g.fillStyle = '#36363b'; kasten(g, -84, -66, 168, 168, 16); g.fill(); linienbild(g, s.zeichen[0], 0, 18, 122, { dicke: 7, p: beide((u - 0.2) / 0.6) });
  },
  welle(g, s, u, k, t) { const n = 27; for (let i = 0; i < n; i++) { const m = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2), auf = klemm(u * 5 - m * 1.4), laut = 0.45 + 0.55 * Math.abs(Math.sin(t * (5 + 3 * streu(i)) + i * 1.7)), h = Math.max(16, 380 * (1 - m) ** 1.25 * laut * (0.45 + 0.55 * streu(i + 3))) * auf; g.globalAlpha = 1 - 0.55 * m; g.fillStyle = s.welt.linie; kasten(g, (i - (n - 1) / 2) * 31 - 7, -h / 2, 14, h, 7); g.fill(); } },
  kette(g, s, u) { const e = s.zeichen.slice(0, 3), n = e.length, a = n > 2 ? 210 : 260, ab = n > 2 ? 100 : 150, x0 = -(n * a + (n - 1) * ab) / 2, d = Math.min(0.6, (s.ende - s.start) * 0.5 / n); e.forEach((z, i) => { const q = u - i * d, x = x0 + i * (a + ab) + a / 2; if (q <= 0) return; const p = aus(q / 0.3); g.save(); g.translate(x, 0); g.globalAlpha *= p; g.fillStyle = i === n - 1 ? s.welt.linie : 'rgba(0,0,0,0)'; g.strokeStyle = i === n - 1 ? s.welt.linie : s.welt.fein; g.lineWidth = 4; kasten(g, -a / 2, -a / 2, a, a, 50); g.fill(); g.stroke(); linienbild(g, z, 0, 0, a * 0.56, { farbe: i === n - 1 ? (s.welt === HELL ? '#ffffff' : '#1c1c1f') : s.welt.linie, dicke: 8, p: beide(q / 0.5) }); g.restore(); if (i < n - 1) { const l = aus((q - 0.2) / d); if (l > 0) { g.strokeStyle = s.welt.grau; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + a / 2 + 14, 0); g.lineTo(x + a / 2 + 14 + (ab - 28) * l, 0); g.stroke(); } } }); },
  gegen(g, s, u) { const v = { '>': [1.2, 0.72], '<': [0.72, 1.2] }[s.bild.zeichen] || [1, 1]; [0, 1].forEach(i => { g.save(); g.globalAlpha *= v[i] < 1 ? 0.45 : 1; bild(g, s, s.zeichen[i], i ? 260 : -260, 0, 300 * v[i], u - i * 0.35, 10 * Math.min(1, v[i])); g.restore(); }); g.fillStyle = s.welt.grau; g.globalAlpha *= klemm((u - 0.3) * 4); g.font = `700 130px ${INTER}`; g.textAlign = 'center'; g.fillText({ '>': '>', '<': '<', '=': '=' }[s.bild.zeichen] || '≠', 0, 46); },
  zahl(g, s, u, k, t) { const voll = zahlText(s, 1), p = beide(u / zaehlzeit(s)), gr = Math.min(560, 930 / (breite(voll, 900, 100) / 100)); g.font = `900 ${gr}px ${INTER}`; if ('letterSpacing' in g) g.letterSpacing = enge(gr); g.textAlign = 'center'; g.fillStyle = p < 1 ? (s.welt === HELL ? '#55555b' : '#c9c9cf') : s.welt.text; g.fillText(zahlText(s, p), -0.02 * gr, gr * 0.36); if ('letterSpacing' in g) g.letterSpacing = '0px'; if (s.bild.einheit === '%') { g.fillStyle = s.welt.fein; kasten(g, -380, 280, 760, 10, 5); g.fill(); g.fillStyle = s.welt.linie; kasten(g, -380, 280, Math.max(10, 760 * klemm(s.bild.wert / 100) * p), 10, 5); g.fill(); } },
  kurve(g, s, u) { const p = beide((u - 0.1) / Math.max(0.9, (s.ende - s.start) * 0.55)), ab = faellt(s), n = 70, h = q => { const w = s.bild.form === 'abflachend' ? 1 - (1 - q) ** 3 : q ** 2.2; return 190 - 400 * (ab ? 1 - w : w); }; g.strokeStyle = s.welt.fein; g.lineWidth = 4; g.beginPath(); g.moveTo(-370, -240); g.lineTo(-370, 220); g.lineTo(380, 220); g.stroke(); let x = -340, y = h(0); g.beginPath(); g.moveTo(x, y); for (let i = 1; i <= n * p; i++) { x = -340 + 680 * i / n; y = h(i / n); g.lineTo(x, y); } g.lineWidth = 12; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = s.welt.linie; g.stroke(); schein(g, x, y, 90, s.welt === HELL ? '#000000' : '#ffffff', 0.25); g.fillStyle = s.welt.linie; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); if (s.zeichen[0]) bild(g, s, s.zeichen[0], ab ? 230 : -190, -110, 170, u, 7); },
  uhr(g, s, u) { g.strokeStyle = s.welt.linie; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 230, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * beide(u / 0.7)); g.stroke(); g.lineWidth = 5; g.strokeStyle = s.welt.grau; for (let i = 0; i < 12; i++) if (u * 16 > i) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(Math.sin(a) * 190, -Math.cos(a) * 190); g.lineTo(Math.sin(a) * 206, -Math.cos(a) * 206); g.stroke(); } g.strokeStyle = s.welt.linie; for (const [l, w, d] of [[95, u * 0.42 - 1, 13], [160, u * 5, 9]]) { g.lineWidth = d; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(w) * l, -Math.cos(w) * l); g.stroke(); } },
  frage(g, s, u, k, t) { // jemand tippt eine Nachricht: schwarze Blase, darunter hört das Gerät zu
    const l = s.welt, p = aus(u / 0.35), worte = s.woerter.map(w => w.wort.replace(/[“”„"]/g, '')), da = s.woerter.filter(w => t >= w.start).length, zeilen = [[]]; g.textAlign = 'left'; let gr = 76; g.font = `700 ${gr}px ${INTER}`; worte.forEach((w, i) => { if (zeilen.at(-1).length && g.measureText([...zeilen.at(-1).map(x => x.w), w].join(' ')).width > 740) zeilen.push([]); zeilen.at(-1).push({ w, i }); });
    const h = zeilen.length * gr * 1.22 + 96, y = -h / 2 + 60 * (1 - p); g.globalAlpha *= p; g.fillStyle = l.grau; g.font = `500 40px ${INTER}`; g.fillText(s.sprache === 'de' ? 'Du' : 'You', -450, y - 28); g.fillStyle = l === HELL ? '#1c1c1f' : '#f1f1f4'; kasten(g, -470, y, 940, h, 52); g.fill(); g.font = `700 ${gr}px ${INTER}`; g.fillStyle = l === HELL ? '#ffffff' : '#1c1c1f'; let ex = -412, ey = y + 48 + gr * 0.9; zeilen.forEach((z, nr) => { const satz = z.filter(x => x.i < da).map(x => x.w).join(' '); if (satz) { g.fillText(satz, -412, y + 48 + gr * (0.9 + nr * 1.22)); ex = -412 + g.measureText(satz).width + 12; ey = y + 48 + gr * (0.9 + nr * 1.22); } });
    if (t % 0.9 < 0.55) g.fillRect(ex, ey - gr * 0.78, 5, gr * 0.95); g.save(); g.translate(0, h / 2 + 250); g.scale(0.72, 0.6); MALE.welle(g, s, u - 0.15, k, t); g.restore();
  },
  wahl(g, s, u) { s.wahl.forEach((text, i) => { const p = aus((u - i * 0.28) / 0.4); if (p <= 0) return; const y = i * 250 - 235, voll = i === 1, wort = text[0].toUpperCase() + text.slice(1), e = s.wahlBild[i]; g.save(); g.globalAlpha *= p; g.translate(60 * (1 - p), 0); g.fillStyle = voll ? s.welt.linie : 'rgba(0,0,0,0)'; g.strokeStyle = s.welt.linie; g.lineWidth = 5; kasten(g, -450, y, 900, 210, 105); g.fill(); g.stroke(); const f = voll ? (s.welt === HELL ? '#ffffff' : '#1c1c1f') : s.welt.text; if (e) linienbild(g, e, -335, y + 105, 120, { farbe: f, dicke: 7, p: beide((u - i * 0.28) / 0.6) }); g.textAlign = 'center'; g.fillStyle = f; const gr = Math.min(84, (e ? 640 : 800) / (breite(wort, 700, 100) / 100)); g.font = `700 ${gr}px ${INTER}`; g.fillText(wort, e ? 60 : 0, y + 105 + gr * 0.35); g.restore(); }); },
  kommentar(g, s, u, k, t) { // tippt einen Kommentar, schickt ihn ab, und ein Herz geht auf
    const de = s.sprache === 'de', text = s.stoesse.length && s.zeichen[0] ? (de ? 'Bei mir ist das …' : 'For me it is …') : (de ? 'Ich finde …' : 'I think …'), d = s.ende - s.start, tippt = klemm((u - d * 0.3) / (d * 0.3)), fertig = u > d * 0.68, p = aus((u - 0.1) / 0.35); g.globalAlpha *= klemm(p); const kopf = (x, y, r) => { const v = g.createLinearGradient(x - r, y - r, x + r, y + r); v.addColorStop(0, '#85858c'); v.addColorStop(1, '#3b3b40'); g.fillStyle = v; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    g.fillStyle = s.welt === HELL ? '#ececf0' : '#1a1a1d'; kasten(g, -460, -64, 920, 128, 64); g.fill(); kopf(-394, 0, 42); g.fillStyle = s.welt.linie; const drueck = fertig ? 1 - 0.16 * Math.exp(-(u - d * 0.68) * 8) : 1; g.beginPath(); g.arc(394, 0, 42 * drueck, 0, 7); g.fill(); g.strokeStyle = s.welt === HELL ? '#ffffff' : '#111113'; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(394, 17); g.lineTo(394, -16); g.moveTo(380, -3); g.lineTo(394, -17); g.lineTo(408, -3); g.stroke();
    g.textAlign = 'left'; g.font = `500 46px ${INTER}`; g.fillStyle = s.welt.text; const teil = fertig ? '' : text.slice(0, Math.round(text.length * tippt)); g.fillText(teil, -326, 16); if (!fertig && t % 0.8 < 0.5) { g.fillStyle = '#2f7bff'; g.fillRect(-322 + g.measureText(teil).width, -26, 4, 54); }
    if (fertig) { const q = aus((u - d * 0.68) / 0.3); g.globalAlpha *= q; const y = 160 + 40 * (1 - q); kopf(-394, y, 42); g.fillStyle = s.welt.grau; g.font = `500 32px ${INTER}`; g.fillText(de ? 'du · gerade eben' : 'you · just now', -326, y - 18); g.fillStyle = s.welt.text; g.font = `500 46px ${INTER}`; g.fillText(text, -326, y + 36); linienbild(g, '❤️', 394, y + 6, 74 * feder((u - d * 0.68 - 0.2) / 0.3), { farbe: '#ff375f', fuell: '#ff375f', dicke: 5 }); }
  },
};

const gruende = [];
function grund(g, l) { // weicher Schein in der Mitte, Ränder etwas dunkler, wie ein ausgeleuchtetes Studio
  if (!gruende[l.nr]) { const c = gruende[l.nr] = flaeche(W / 4, H / 4), k = c.getContext('2d'), v = k.createRadialGradient(W / 8, H * 0.105, 0, W / 8, H * 0.12, H * 0.17); if (l === HELL) { v.addColorStop(0, '#ffffff'); v.addColorStop(0.5, '#f3f3f6'); v.addColorStop(1, '#e2e2e8'); } else { v.addColorStop(0, '#1d1d20'); v.addColorStop(0.5, '#0c0c0e'); v.addColorStop(1, '#020203'); } k.fillStyle = v; k.fillRect(0, 0, W, H); }
  g.imageSmoothingEnabled = true; g.drawImage(gruende[l.nr], 0, 0, W, H);
}
function szene(g, s, t) {
  const u = t - s.start, d = s.ende - s.start, k = t - (s.stoesse[0] ?? s.start + 0.5), z = 1 + 0.025 * klemm(u / d); if (!s.effekt?.aus) grund(g, s.welt); if (maleEffekt(g, s, t, effektFarben({ text: s.welt.text, laut: s.welt === HELL ? '#2a62ff' : '#ffffff', dunkel: s.welt !== HELL, ...(s.welt === HELL ? {} : { glut: ['#ffffff', '#c9d4e8', '#5f7396'] }) }), k => szene(k, s, t))) return; g.save(); g.translate(W / 2, 860); g.scale(z, z); g.translate(-W / 2, -860);
  const st = s.stufen, male = (x, y, a = 1) => { g.save(); g.translate(x, y); g.globalAlpha = a; MALE[s.form](g, s, u, k, t); g.restore(); };
  if (s.form === 'wort') maleStufen(g, st, 850 - st.hoehe / 2, t, s.welt);
  else if (s.form === 'frage') male(W / 2, 760);
  else if (s.form === 'kommentar') { const y = 640 - st.hoehe / 2; maleStufen(g, st, y, t, s.welt); male(W / 2, y + st.hoehe + 210); }
  else if (s.form === 'zahl') { maleStufen(g, st, 330 + (330 - st.hoehe), t, s.welt); male(W / 2, 980); }
  else { // der graue Anlauf steht über dem Bild, das wichtige Wort darunter
    const oben = st.anlauf > 0 && !['wahl', 'kette'].includes(s.form), rest = st.hoehe - (oben ? st.anlauf : 0), hoch = s.form === 'wahl' ? 520 : s.form === 'kette' ? 280 : 470, ganz = (oben ? st.anlauf + 60 : 0) + hoch + 80 + rest, y0 = Math.max(250, 830 - ganz / 2), yb = y0 + (oben ? st.anlauf + 60 : 0) + hoch / 2;
    if (oben) { maleStufen(g, st, y0, t, s.welt, { nur: x => x.art === 'anlauf' }); maleStufen(g, st, yb + hoch / 2 + 80 - st.anlauf, t, s.welt, { nur: x => x.art !== 'anlauf' }); } else maleStufen(g, st, yb + hoch / 2 + 80, t, s.welt);
    male(W / 2, yb); if (s.nein && ['linie', 'geraet', 'druck', 'platine', 'welle'].includes(s.form)) { const p = aus((k - 0.05) / 0.3); if (p > 0) { g.lineCap = 'round'; for (const [dick, f] of [[44, s.welt === HELL ? '#f4f4f7' : '#0d0d0f'], [14, s.welt.linie]]) { g.lineWidth = dick; g.strokeStyle = f; g.beginPath(); g.moveTo(W / 2 - 230, yb + 230); g.lineTo(W / 2 - 230 + 460 * p, yb + 230 - 460 * p); g.stroke(); } } }
  }
  g.restore();
}
let zw = null;
export function zeichneSchlicht(g, t, plan) {
  g.globalAlpha = 1; const sz = plan.szenen; let nr = sz.findIndex(s => t < s.ende); if (nr < 0) nr = sz.length - 1; const s = sz[nr]; szene(g, s, t);
  const p = (t - s.start) / 0.14; if (nr && p < 1) { zw ||= flaeche(W, H); szene(zw.getContext('2d'), sz[nr - 1], t); g.save(); g.globalAlpha = 1 - klemm(p); g.drawImage(zw, 0, 0); g.restore(); } // weicher, schneller Schnitt
}

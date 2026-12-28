// Der Zeichenstift für den Figurenfilm: Flächen mit gleichmäßig dicker Linie, weiche Schatten, Farben heller und dunkler.
// Alle Teile (Figur, Ort, Ding) malen mit diesem Stift, darum sieht ein Look überall gleich aus.
export const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mische = (a, b, p) => a + (b - a) * p;
export const sanft = x => { x = klemm(x); return x * x * (3 - 2 * x); };
export const aus = x => 1 - (1 - klemm(x)) ** 3;
export const feder = x => { x = klemm(x); const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
export const streu = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const flaeche = (b, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(b); c.height = Math.ceil(h); return c; };

const rgb = f => { const n = parseInt(f.length === 4 ? f.slice(1).replace(/./g, '$&$&') : f.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const hex = c => `#${c.map(x => Math.round(klemm(x, 0, 255)).toString(16).padStart(2, '0')).join('')}`;
const farbSpeicher = new Map();
export function ton(f, p) { // p < 0 dunkler, p > 0 heller
  if (f[0] !== '#') return f; const k = f + p; let r = farbSpeicher.get(k);
  if (!r) { const ziel = p < 0 ? [22, 16, 38] : [255, 252, 240], q = Math.abs(p); r = hex(rgb(f).map((c, i) => mische(c, ziel[i], q))); farbSpeicher.set(k, r); }
  return r;
}
export const farbeZwischen = (a, b, p) => hex(rgb(a).map((c, i) => mische(c, rgb(b)[i], p)));

// Pfade als kurze Befehle, damit Orte und Dinge lesbar bleiben
export const pfad = fn => { const p = new Path2D(); fn(p); return p; };
export const eck = (x, y, b, h, r = 0) => pfad(p => (r ? p.roundRect(x, y, b, h, r) : p.rect(x, y, b, h)));
export const rund = (x, y, rx, ry = rx, w = 0) => pfad(p => p.ellipse(x, y, rx, ry, w, 0, 7));
export const vieleck = (...pk) => pfad(p => { pk.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); });
export const linie = (...pk) => pfad(p => pk.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))));
// Weiche Linie durch Punkte, zu = geschlossene Form
export function kurve(pk, zu = false) {
  const p = new Path2D(), n = pk.length, bei = i => (zu ? pk[(i + n) % n] : pk[klemm(i, 0, n - 1)]); p.moveTo(...pk[0]);
  for (let i = 0; i < (zu ? n : n - 1); i++) { const [a, b, c, d] = [bei(i - 1), bei(i), bei(i + 1), bei(i + 2)]; p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  if (zu) p.closePath(); return p;
}

// Ein Stift gehört zu einer Leinwand und einem Look
export function stift(g, look) {
  const L = look.linie, F = look.linienFarbe; g.lineJoin = 'round'; g.lineCap = 'round';
  const s = {
    g, look,
    // Fläche mit Rand. dicke = Vielfaches der normalen Linie, 0 = ohne Rand; schatten = Seite [x, y, breite, höhe], die dunkler wird
    form(p, farbe, dicke = 1, schatten = null, staerke = 1) {
      if (look.papier && farbe && dicke) { g.save(); g.shadowColor = 'rgba(28,14,34,.5)'; g.shadowBlur = 11; g.shadowOffsetX = 4; g.shadowOffsetY = 8; g.fillStyle = farbe; g.fill(p); g.restore(); if (dicke >= 0.6) { g.strokeStyle = ton(farbe, 0.34); g.lineWidth = 2.6; g.stroke(p); } dicke = 0; } // ausgeschnitten: Schatten und heller Schnittrand statt Linie
      else if (farbe) { g.fillStyle = farbe; g.fill(p); }
      if (schatten && look.schatten) { const [x, y, b, h] = schatten; g.save(); g.clip(p); const v = g.createLinearGradient(x, y, x + b, y + h * 0.35); v.addColorStop(0, `rgba(255,255,255,${0.16 * look.schatten * staerke})`); v.addColorStop(0.45, 'rgba(255,255,255,0)'); v.addColorStop(0.55, 'rgba(20,10,40,0)'); v.addColorStop(1, `rgba(20,10,40,${0.3 * look.schatten * staerke})`); g.fillStyle = v; g.fillRect(x - 30, y - 30, b + 60, h + 60); g.restore(); }
      if (dicke && !look.ohneRand) { g.strokeStyle = F; g.lineWidth = L * dicke; g.stroke(p); }
    },
    strich(p, dicke = 1, farbe = F) { g.strokeStyle = farbe; g.lineWidth = L * dicke; g.stroke(p); },
    // Schlauch: Arm, Bein, Rohr. Erst die dunkle Linie, dann die Farbe darüber
    schlauch(p, breite, farbe) { if (look.papier) { g.save(); g.shadowColor = 'rgba(28,14,34,.45)'; g.shadowBlur = 9; g.shadowOffsetX = 3; g.shadowOffsetY = 7; g.strokeStyle = farbe; g.lineWidth = breite + 3; g.stroke(p); g.restore(); return; } if (!look.ohneRand) { g.strokeStyle = F; g.lineWidth = breite + L * 2; g.stroke(p); } g.strokeStyle = farbe; g.lineWidth = breite; g.stroke(p); },
    boden(x, y, b, a = 0.26) { g.fillStyle = `rgba(10,6,24,${a})`; g.beginPath(); g.ellipse(x, y, b, b * 0.17, 0, 0, 7); g.fill(); },
    in(p, fn) { g.save(); g.clip(p); fn(); g.restore(); },
    bei(x, y, gr, fn, dreh = 0) { g.save(); g.translate(x, y); if (dreh) g.rotate(dreh); g.scale(Array.isArray(gr) ? gr[0] : gr, Array.isArray(gr) ? gr[1] : gr); fn(); g.restore(); },
    text(t, x, y, gr, farbe, { font = 'WvaFilm', dicke = 800, max, rand = 0, randFarbe = F, dreh = 0 } = {}) { g.save(); g.translate(x, y); if (dreh) g.rotate(dreh); g.font = `${dicke} ${gr}px ${font}, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (rand) { g.strokeStyle = randFarbe; g.lineWidth = rand; g.strokeText(t, 0, 0, max); } g.fillStyle = farbe; g.fillText(t, 0, 0, max); g.restore(); },
  };
  return s;
}
// Schattenspiel: alles an der Figur wird schwarz, nur feine Teile und das Gesicht bleiben als helle Schnitte stehen
export function rissStift(s) {
  const S = '#050303', hell = '#ffc566', r = { ...s, look: { ...s.look, riss: 0 }, form(p, farbe, dicke = 1) { s.g.fillStyle = S; s.g.fill(p); s.g.strokeStyle = dicke && dicke < 0.72 ? hell : S; s.g.lineWidth = dicke && dicke < 0.72 ? 3.2 : 8 * (dicke || 1); s.g.stroke(p); }, strich(p, dicke = 1) { s.g.strokeStyle = dicke < 0.72 ? hell : S; s.g.lineWidth = Math.max(3, 7 * dicke); s.g.stroke(p); }, schlauch(p, b) { s.g.strokeStyle = S; s.g.lineWidth = b + 10; s.g.stroke(p); } };
  r.licht = stift(s.g, { ...s.look, riss: 0, linie: 8, linienFarbe: hell, augen: 'punkt', augenWeiss: S, haut: 'weiss' }); return r;
}

// Schneefall über dem fertigen Bild: große weiche Flocken vorn, kleine hinten
export function schneefall(g, t, B = 1080, H = 1920) { g.save(); for (let i = 0; i < 130; i++) { const n = streu(i + 5), v = 0.05 + 0.13 * n, y = ((streu(i) + t * v) % 1.06) * H - 40, x = ((streu(i + 0.37) * 1.2 + 0.02 * Math.sin(t * (0.7 + n) + i)) % 1.1) * B - 40; g.fillStyle = `rgba(255,255,255,${0.35 + 0.55 * n})`; g.beginPath(); g.arc(x, y, 2.5 + 8 * n * n, 0, 7); g.fill(); } g.restore(); }

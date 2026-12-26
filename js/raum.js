// Kleiner 3D-Raum für die flache Leinwand: Kamera, Schrift im Raum und gekippte Bilder. Braucht keine 3D-Grafik, läuft also auf jedem Handy.
// Koordinaten in Bildpunkten, Ursprung in der Bildmitte, z nach hinten. Bei z = 0 ist alles so groß wie auf dem Blatt.
import { W, H, klemm, aus, beide, mische, flaeche } from './bewegung.js';

const drehe = ([x, y, z], rx, ry, rz) => {
  let c = Math.cos(rz), s = Math.sin(rz); [x, y] = [x * c - y * s, x * s + y * c];
  c = Math.cos(rx); s = Math.sin(rx); [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(ry); s = Math.sin(ry); return [x * c + z * s, y, -x * s + z * c];
};
// Lage eines Dings: Ort und Drehung. gier = zur Seite, nick = nach vorn, roll = in der Bildebene
export const lage = ({ x = 0, y = 0, z = 0, gier = 0, nick = 0, roll = 0 } = {}) => p => { const q = drehe(p, nick, gier, roll); return [q[0] + x, q[1] + y, q[2] + z]; };
export const kamera = ({ x = 0, y = 0, z = 0, gier = 0, nick = 0, roll = 0, tiefe = 1300, mx = W / 2, my = H / 2 } = {}) => p => {
  const q = drehe([p[0] - x, p[1] - y, p[2] - z], nick, gier, roll), s = tiefe / Math.max(40, tiefe + q[2]); return [mx + q[0] * s, my + q[1] * s, tiefe + q[2] < 90 ? 0 : s, q[2]];
};

// Ein Bild auf einer Fläche im Raum. Die Leinwand kann nur schräg ziehen, nicht perspektivisch, darum wird das Bild in kleine Felder geteilt.
export function bildImRaum(g, bild, b, h, wo, kam, { n = 8, m = 10 } = {}) {
  const netz = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) netz.push(kam(wo([(i / n - 0.5) * b, (j / m - 0.5) * h, 0])));
  if (netz.some(p => !p[2])) return; const sb = bild.width / n, sh = bild.height / m, bw = b / n, bh = h / m;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const a = netz[j * (n + 1) + i], r = netz[j * (n + 1) + i + 1], u = netz[(j + 1) * (n + 1) + i], e = netz[(j + 1) * (n + 1) + i + 1]; if (Math.max(a[0], r[0], u[0], e[0]) < -20 || Math.min(a[0], r[0], u[0], e[0]) > W + 20 || Math.max(a[1], r[1], u[1], e[1]) < -20 || Math.min(a[1], r[1], u[1], e[1]) > H + 20) continue;
    // Mittelwert beider Kanten, damit die Felder ohne sichtbare Stufen aneinander stoßen; etwas Überstand schließt die Fugen
    const xx = (r[0] - a[0] + e[0] - u[0]) / 2 / bw, xy = (r[1] - a[1] + e[1] - u[1]) / 2 / bw, yx = (u[0] - a[0] + e[0] - r[0]) / 2 / bh, yy = (u[1] - a[1] + e[1] - r[1]) / 2 / bh, mx = (a[0] + r[0] + u[0] + e[0]) / 4, my = (a[1] + r[1] + u[1] + e[1]) / 4, zu = 2.5;
    g.save(); g.transform(xx, xy, yx, yy, mx, my); const ex = i < n - 1 ? zu : 0, ey = j < m - 1 ? zu : 0; g.drawImage(bild, i * sb, j * sh, Math.min(sb + ex * sb / bw, bild.width - i * sb), Math.min(sh + ey * sh / bh, bild.height - j * sh), -bw / 2, -bh / 2, bw + ex, bh + ey); g.restore();
  }
}
// Vieleck im Raum als Pfad, zum Füllen oder Nachziehen
export function vieleck(g, punkte, wo, kam) { const l = punkte.map(p => kam(wo(p))); if (l.some(p => !p[2])) return false; g.beginPath(); l.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); return true; }
// Malt etwas Flaches an eine Stelle im Raum. Für kleine Dinge reicht das ohne Felder.
export function anStelle(g, p, wo, kam, male) {
  const o = kam(wo(p)), x = kam(wo([p[0] + 10, p[1], p[2]])), y = kam(wo([p[0], p[1] + 10, p[2]])); if (!o[2] || !x[2] || !y[2]) return;
  g.save(); g.transform((x[0] - o[0]) / 10, (x[1] - o[1]) / 10, (y[0] - o[0]) / 10, (y[1] - o[1]) / 10, o[0], o[1]); male(g, o); g.restore();
}

const mess = {}; const breiten = (text, font) => { const k = `${font}|${text}`; if (mess[k]) return mess[k]; const g = (mess.g ||= document.createElement('canvas').getContext('2d')); g.font = font.replace('#', '100'); let x = 0; const l = [...text].map((z, i, a) => { const bis = g.measureText(a.slice(0, i + 1).join('')).width / 100, m = [z, (x + bis) / 2]; x = bis; return m; }); return (mess[k] = { l, b: x }); };
export const raumBreite = (text, font) => breiten(text, font).b;
// Schrift als Körper im Raum. font enthält # statt der Größe. bogen > 0 legt die Buchstaben auf einen Zylinder.
// tief = [Farbe, Dicke] für die Seiten, a = Sichtbarkeit, jeder(i, n) = eigene Verschiebung { x, y, z, roll, a } je Buchstabe
export function schriftImRaum(g, text, gr, font, wo, kam, { farbe = '#fff', tief = null, a = 1, bogen = 0, jeder = null } = {}) {
  if (a <= 0.01) return; const { l, b } = breiten(text, font), n = l.length, R = bogen ? b * gr / bogen : 0;
  const teile = l.map(([z, m], i) => {
    const e = jeder?.(i, n) || {}, x = (m - b / 2) * gr, w = bogen ? x / R : 0, ort = bogen ? [Math.sin(w) * R + (e.x || 0), e.y || 0, R - Math.cos(w) * R + (e.z || 0)] : [x + (e.x || 0), e.y || 0, e.z || 0];
    return { z, e, w, ort, t: kam(wo(ort))[3] };
  }).sort((p, q) => q.t - p.t);
  g.save(); g.font = font.replace('#', gr); g.textAlign = 'center'; g.textBaseline = 'middle'; const grund = g.globalAlpha;
  for (const { z, e, w, ort } of teile) {
    const c = Math.cos(w), s = Math.sin(w), lokal = d => p => wo([ort[0] + p[0] * c - d * s, ort[1] + p[1], ort[2] + p[0] * s + d * c]), naehe = kam(wo(ort)); if (!naehe[2] || naehe[2] > 7) continue;
    g.globalAlpha = grund * a * (e.a ?? 1) * klemm((7 - naehe[2]) / 3) * klemm(naehe[2] * 2.6 - 0.25); if (g.globalAlpha < 0.01) continue; const male = f => k => { if (e.roll) k.rotate(e.roll); k.fillStyle = f; k.fillText(z, 0, gr * 0.05); };
    if (tief) { const st = 5; for (let i = st; i > 0; i--) anStelle(g, [0, 0, 0], lokal(tief[1] * i / st), kam, male(tief[0])); }
    anStelle(g, [0, 0, 0], lokal(0), kam, male(typeof farbe === 'function' ? farbe(z) : farbe));
  }
  g.restore();
}

// ---------- Kamerafahrt: ein ganzes Bild steht schräg im Raum und schwenkt
// Drehung zur Seite und nach vorn laufen nacheinander, jeweils in schmalen Streifen. So stimmt die Perspektive genau und es gibt keine Fugen.
const RAND = 200, DICK = 3; let blatt = null, halb = null;
// oben, unten = welcher Teil des Bildes gebraucht wird. Je kleiner, desto schneller.
export function schraeg(g, { gier = 0, nick = 0, roll = 0, z = 0 }, male, { mitte = 960, tiefe = 1250, oben = -RAND, unten = H + RAND } = {}) {
  if (Math.abs(gier) + Math.abs(nick) + Math.abs(roll) + Math.abs(z) / 1000 < 0.004) { g.save(); male(g); g.restore(); return; }
  const B = W + 2 * RAND, L = unten - oben, cx = RAND + W / 2, cy = mitte - oben; blatt ||= flaeche(B, H + 2 * RAND); halb ||= flaeche(B, H + 2 * RAND);
  const leer = c => { const k = c.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, B, L + 20); return k; };
  // Drehung in der Bildebene und Entfernung stecken schon im gemalten Bild
  let k = leer(blatt), bild = blatt; const fern = tiefe / (tiefe + z); k.save(); k.beginPath(); k.rect(0, 0, B, L); k.clip(); k.translate(cx, cy); k.rotate(roll); k.scale(fern, fern); k.translate(-W / 2, -mitte); male(k); k.restore();
  // Rückwärts gerechnet: Welche Stelle des Bildes landet auf diesem Streifen?
  const quelle = (v, w) => { const n = tiefe * Math.cos(w) - v * Math.sin(w); return n < 60 ? null : v * tiefe / n; }, gross = (q, w) => tiefe / (tiefe + q * Math.sin(w)), kippt = Math.abs(nick) > 0.012, rand = kippt ? cx : W / 2;
  if (Math.abs(gier) > 0.002 || !kippt) { const m = kippt ? leer(halb) : g, dx = kippt ? cx : W / 2, dy = kippt ? 0 : oben; for (let v = -rand; v < rand; v += DICK) { const a = quelle(v, gier), b = quelle(v + DICK, gier); if (a === null || b === null || a <= -cx || b >= B - cx) continue; const s = gross((a + b) / 2, gier); m.drawImage(blatt, a + cx, 0, b - a, L, v + dx, dy + cy - cy * s, DICK, L * s); } bild = halb; }
  if (!kippt) return;
  for (let v = Math.max(-mitte, -L); v < Math.min(H - mitte, L); v += DICK) { const a = quelle(v, nick), b = quelle(v + DICK, nick); if (a === null || b === null || a <= -cy || b >= L - cy) continue; const s = gross((a + b) / 2, nick); g.drawImage(bild, 0, a + cy, B, b - a, W / 2 - cx * s, mitte + v, B * s, DICK); }
}
// Woher das Bild schwenkt, wie es steht, wohin es weiterdreht
const FAHRT = [
  [{ gier: -0.95, z: 420, roll: 0.1 }, { gier: 0.46, roll: -0.035 }, { gier: -0.36, roll: 0.02 }],
  [{ nick: 0.95, z: 500, roll: -0.18 }, { nick: -0.44, gier: 0.2, roll: 0.03 }, { nick: 0.24, gier: -0.26, roll: -0.02 }],
  [{ gier: 0.95, z: 420, roll: -0.12 }, { gier: -0.48, roll: 0.04 }, { gier: 0.34, roll: -0.02 }],
  [{ nick: -0.9, z: 900, roll: 0.3 }, { nick: 0.4, gier: -0.26, roll: -0.04 }, { nick: -0.2, gier: 0.34, roll: 0.03 }],
];
const mix = (a, b, p) => { const o = {}; for (const k of ['gier', 'nick', 'roll', 'z']) o[k] = mische(a[k] || 0, b[k] || 0, p); return o; };
// u = Zeit seit Beginn, d = Dauer der Szene, stark = wie weit es schwenkt. ruhig = beginnt und endet gerade (für Dinge, die von Szene zu Szene weitergehen)
export function fahrt(nr, u, d, { stark = 1, ruhig = false } = {}) {
  const [von, steht, hin] = FAHRT[((nr % 4) + 4) % 4], n = {}; let o;
  if (ruhig) { const ein = beide((u - 0.4) / 0.6), um = beide((u - 0.9) / Math.max(0.5, d - 1.3)), raus = beide((d - u) / 0.4); o = mix(n, mix(steht, hin, um), ein * raus); }
  else o = mix(mix(von, steht, aus(u / 0.6)), hin, beide((u - 0.5) / Math.max(0.6, d - 0.5)));
  for (const k of ['gier', 'nick', 'roll']) o[k] *= stark; return o;
}

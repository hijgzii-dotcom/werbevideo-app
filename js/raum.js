// Kleiner 3D-Raum für die flache Leinwand: Kamera, Schrift im Raum und gekippte Bilder. Braucht keine 3D-Grafik, läuft also auf jedem Handy.
// Koordinaten in Bildpunkten, Ursprung in der Bildmitte, z nach hinten. Bei z = 0 ist alles so groß wie auf dem Blatt.
import { W, H, klemm } from './bewegung.js';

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

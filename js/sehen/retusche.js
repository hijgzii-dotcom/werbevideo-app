// Schrift aus einem Bildausschnitt entfernen und die Lücke unauffällig füllen. Reine Rechnung auf RGBA-Bytes.
import { ausHex, hellVon } from './farben.js';
import { pyramide, bewegung, verschiebe } from './mitgehen.js';
// Welche Punkte gehören zur Schrift? farben: Füllfarben (hex), rand: Umrandung oder null, kaesten: Zeilen im Ausschnitt { x0, y0, x1, y1 }
export function maske(d, b, h, farben, kaesten, tol = 74) {
  const m = new Uint8Array(b * h), c = farben.map(ausHex); let n = 0;
  for (const k of kaesten) for (let y = Math.max(0, k.y0 | 0); y < Math.min(h, k.y1); y++) for (let x = Math.max(0, k.x0 | 0); x < Math.min(b, k.x1); x++) { const i = y * b + x; for (const f of c) if (Math.abs(d[i * 4] - f[0]) + Math.abs(d[i * 4 + 1] - f[1]) + Math.abs(d[i * 4 + 2] - f[2]) < tol * 1.6) { m[i] = 1; n++; break; } }
  return { m, n: n - fremd(m, b, h, kaesten) };
}
// Helle Flächen hinter weißer Schrift sind keine Buchstaben: Was über den Kasten hinausragt oder viel größer als eine Zeile ist, fliegt aus der Maske
function fremd(m, b, h, kaesten) {
  let weg = 0; const art = new Uint8Array(m.length); for (const k of kaesten) { const X0 = Math.max(0, k.x0 | 0), Y0 = Math.max(0, k.y0 | 0), X1 = Math.min(b, Math.ceil(k.x1)), Y1 = Math.min(h, Math.ceil(k.y1)), kh = Y1 - Y0; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) { const s = y * b + x; if (!m[s] || art[s]) continue; const l = [s]; art[s] = 1; let rand = 0, x0 = x, x1 = x, y0 = y, y1 = y; for (let q = 0; q < l.length; q++) { const i = l[q], u = i % b, v = (i - u) / b; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; if (v <= Y0 || v >= Y1 - 1 || u <= X0 || u >= X1 - 1) rand++; if (u > X0 && m[i - 1] && !art[i - 1]) { art[i - 1] = 1; l.push(i - 1); } if (u < X1 - 1 && m[i + 1] && !art[i + 1]) { art[i + 1] = 1; l.push(i + 1); } if (v > Y0 && m[i - b] && !art[i - b]) { art[i - b] = 1; l.push(i - b); } if (v < Y1 - 1 && m[i + b] && !art[i + b]) { art[i + b] = 1; l.push(i + b); } }
    if (rand > 2 && (rand > kh * 0.08 || x1 - x0 > kh * 1.5)) { for (const i of l) m[i] = 0; weg += l.length; } } } return weg;
}
// Weitet die Maske um r Punkte, damit Umrandung, Schatten und weiche Kanten mit verschwinden
export function weite(m, b, h, r) {
  const q = new Uint8Array(m.length), z = new Uint8Array(m.length); r = Math.round(r); if (r < 1) return m;
  for (let y = 0; y < h; y++) { let n = 0; for (let x = -r; x < b; x++) { if (x + r < b && m[y * b + x + r]) n++; if (x - r - 1 >= 0 && m[y * b + x - r - 1]) n--; if (x >= 0 && n > 0) q[y * b + x] = 1; } }
  for (let x = 0; x < b; x++) { let n = 0; for (let y = -r; y < h; y++) { if (y + r < h && q[(y + r) * b + x]) n++; if (y - r - 1 >= 0 && q[(y - r - 1) * b + x]) n--; if (y >= 0 && n > 0) z[y * b + x] = 1; } } return z;
}
// Füllt die Maske aus der Umgebung: erst immer gröber zusammenfassen, dann wieder verfeinern
export function fuelle(d, m, b, h) {
  const st = []; let B = b, H = h, f = new Float32Array(b * h * 4); for (let i = 0; i < b * h; i++) if (!m[i]) { f[i * 4] = d[i * 4]; f[i * 4 + 1] = d[i * 4 + 1]; f[i * 4 + 2] = d[i * 4 + 2]; f[i * 4 + 3] = 1; }
  st.push({ f, B, H }); while (B > 1 || H > 1) { const nB = Math.max(1, (B + 1) >> 1), nH = Math.max(1, (H + 1) >> 1), g = new Float32Array(nB * nH * 4); for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) { const i = (y * B + x) * 4, w = f[i + 3]; if (!w) continue; const j = ((y >> 1) * nB + (x >> 1)) * 4; g[j] += f[i] * w; g[j + 1] += f[i + 1] * w; g[j + 2] += f[i + 2] * w; g[j + 3] += w; } for (let j = 0; j < g.length; j += 4) if (g[j + 3]) { const w = g[j + 3]; g[j] /= w; g[j + 1] /= w; g[j + 2] /= w; g[j + 3] = Math.min(1, w); } f = g; B = nB; H = nH; st.push({ f, B, H }); }
  for (let s = st.length - 2; s >= 0; s--) { const g = st[s], u = st[s + 1]; for (let y = 0; y < g.H; y++) for (let x = 0; x < g.B; x++) { const i = (y * g.B + x) * 4, w = g.f[i + 3]; if (w >= 1) continue; const px = Math.max(0, Math.min(u.B - 1, x / 2 - 0.25)), py = Math.max(0, Math.min(u.H - 1, y / 2 - 0.25)), x0 = px | 0, y0 = py | 0, x1 = Math.min(u.B - 1, x0 + 1), y1 = Math.min(u.H - 1, y0 + 1), a = px - x0, c = py - y0; for (let k = 0; k < 3; k++) { const v = (u.f[(y0 * u.B + x0) * 4 + k] * (1 - a) + u.f[(y0 * u.B + x1) * 4 + k] * a) * (1 - c) + (u.f[(y1 * u.B + x0) * 4 + k] * (1 - a) + u.f[(y1 * u.B + x1) * 4 + k] * a) * c; g.f[i + k] = g.f[i + k] * w + v * (1 - w); } g.f[i + 3] = 1; } }
  const e = st[0].f; for (let i = 0; i < b * h; i++) if (m[i]) { d[i * 4] = e[i * 4]; d[i * 4 + 1] = e[i * 4 + 1]; d[i * 4 + 2] = e[i * 4 + 2]; }
}
// Hintergrund merken: Steht die Kamera still, sieht man hinter wechselnden Wörtern nach und nach das ganze Bild. Damit wird die Lücke echt gefüllt statt verwischt.
export class Platte {
  constructor(b, h) { this.b = b; this.h = h; this.d = new Uint8ClampedArray(b * h * 4); this.t = new Float32Array(b * h).fill(-99); }
  leere() { this.voll = false; this.t.fill(-99); this.alt = null; this.ok = null; }
  // Erfundene Stellen flackern sonst von Bild zu Bild
  beruhige(d, m, neu) { const v = this.alt; if (v) for (let i = 0; i < m.length; i++) if (m[i] && v[i * 4 + 3]) for (let k = 0; k < 3; k++) d[i * 4 + k] = v[i * 4 + k] * (1 - neu) + d[i * 4 + k] * neu; const a = this.alt ||= new Float32Array(m.length * 4); for (let i = 0; i < m.length; i++) if (m[i]) { a[i * 4] = d[i * 4]; a[i * 4 + 1] = d[i * 4 + 1]; a[i * 4 + 2] = d[i * 4 + 2]; a[i * 4 + 3] = 1; } else a[i * 4 + 3] = 0; }
  // Merkt freie Punkte und füllt verdeckte, wenn die Umgebung noch dieselbe ist. Gibt die übrige Maske zurück.
  nutze(d, m, t, weit = false) {
    if (this.voll) { const { b, h } = this, frei = new Uint8Array(m.length), da = new Uint8Array(m.length); for (let i = 0; i < m.length; i++) { frei[i] = m[i] ? 0 : 1; da[i] = this.t[i] >= 0 ? 1 : 0; } const q = bewegung(pyramide(this.d, da, b, h), pyramide(d, frei, b, h), weit); if (q) { verschiebe(this.d, this.t, b, h, q); this.alt = null; } } this.voll = true;
    const { b, h } = this, G = 24, gb = Math.ceil(b / G), gh = Math.ceil(h / G), s = new Float32Array(gb * gh), n = new Float32Array(gb * gh), f = new Float32Array(gb * gh); for (let y = 0; y < h; y += 2) for (let x = 0; x < b; x += 2) { const i = y * b + x; if (m[i] || this.t[i] < 0) continue; const j = (y / G | 0) * gb + (x / G | 0); const e = Math.abs(d[i * 4] - this.d[i * 4]) + Math.abs(d[i * 4 + 1] - this.d[i * 4 + 1]) + Math.abs(d[i * 4 + 2] - this.d[i * 4 + 2]); s[j] += e; if (e > 110) f[j]++; n[j]++; }
    const rest = m.slice(), gut = new Uint8Array(gb * gh); for (let y = 0; y < gh; y++) for (let x = 0; x < gb; x++) { let a = 0, c = 0, o = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const j = (y + v) * gb + x + u; if (x + u < 0 || x + u >= gb || y + v < 0 || y + v >= gh) continue; a += s[j]; c += n[j]; o += f[j]; } gut[y * gb + x] = c > 20 && a / c < (this.ok?.[y * gb + x] ? 34 : 24) && o < c * (this.ok?.[y * gb + x] ? 0.09 : 0.06) ? 1 : 0; } this.ok = gut;
    for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const i = y * b + x, o = i * 4; if (m[i]) { if (this.t[i] >= 0 && gut[(y / G | 0) * gb + (x / G | 0)]) { d[o] = this.d[o]; d[o + 1] = this.d[o + 1]; d[o + 2] = this.d[o + 2]; rest[i] = 0; } } else { this.d[o] = d[o]; this.d[o + 1] = d[o + 1]; this.d[o + 2] = d[o + 2]; this.t[i] = t; } } return rest;
  }
}
// Genaue Lage der Buchstaben innerhalb eines Kastens
export function tintenkasten(m, b, h) {
  const z = new Uint32Array(h), s = new Uint32Array(b); for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (m[y * b + x]) { z[y]++; s[x]++; } const spitze = Math.max(...z), ab = Math.max(1, spitze * 0.045); let y0 = 0, y1 = h - 1; const mitte = z.findIndex(v => v > spitze * 0.6); if (mitte < 0) return null;
  // von der Mitte nach außen, damit Flecken am Rand nicht zählen
  y0 = mitte; let luecke = 0; for (let y = mitte; y >= 0; y--) { if (z[y] >= ab) { y0 = y; luecke = 0; } else if (++luecke > h * 0.1) break; } y1 = mitte; luecke = 0; for (let y = mitte; y < h; y++) { if (z[y] >= ab) { y1 = y; luecke = 0; } else if (++luecke > h * 0.1) break; }
  s.fill(0); for (let y = y0; y <= y1; y++) for (let x = 0; x < b; x++) if (m[y * b + x]) s[x]++; let x0 = 0, x1 = b - 1; while (x0 < b && s[x0] < 2) x0++; while (x1 > x0 && s[x1] < 2) x1--; return x1 - x0 < 3 || y1 - y0 < 3 ? null : { x0, y0, x1: x1 + 1, y1: y1 + 1 };
}
export { hellVon };

// Echte 3D-Dinge: Modelle aus lib/echt1 (gepackt mit echt-werkstatt/packe.mjs). Gibt es keins, wird aus dem gerenderten Bild (lib/ding1) ein gewölbtes Relief.
// Jedes Ding steht mit der Unterkante auf y = 0, Mitte bei x = z = 0, die längste Kante ist 1.
import { flaeche, mische } from '../film/stift.js';
import { holeBild } from '../grafik.js';
import { mensch } from './menschen.js';

const ORT = new URL('../lib/echt1/', import.meta.url).href, BILDER = new URL('../lib/ding1/', import.meta.url).href;
export const kern = e => String(e).replace(/\uFE0F/g, '');
// Zeichen, die mit # beginnen, sind direkt der Name eines Modells: echte Menschen und Dinge ohne eigenes Emoji.
let liste = null, geholt = new Map(); // Zeichen -> Rohdaten, bleiben auch dann, wenn der Zeichner neu startet
export async function verzeichnis() { return (liste ||= await fetch(new URL('./liste.json', import.meta.url).href).then(r => (r.ok ? r.json() : {})).catch(() => ({}))); }

// Aufbau einer Datei: Länge des Kopfes, Kopf als JSON, danach Punkte (Uint16), Richtungen (Int8), Bildpunkte (Uint16), Dreiecke, Bilder
export async function liesModell(name) {
  const r = await fetch(`${ORT}${name}.bin`); if (!r.ok) return null; const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), k = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), ab = 4 + n, teil = (Art, [von, zahl]) => new Art(b.slice(ab + von, ab + von + zahl * Art.BYTES_PER_ELEMENT));
  const p = teil(Uint16Array, k.p), nn = teil(Int8Array, k.n), u = teil(Uint16Array, k.u), pos = new Float32Array(k.v * 3), nor = new Float32Array(k.v * 3), uv = new Float32Array(k.v * 2);
  for (let i = 0; i < k.v; i++) { for (let a = 0; a < 3; a++) { pos[i * 3 + a] = k.min[a] + p[i * 3 + a] / 65535 * (k.max[a] - k.min[a]); nor[i * 3 + a] = nn[i * 3 + a] / 127; } uv[i * 2] = u[i * 2] / 65535; uv[i * 2 + 1] = u[i * 2 + 1] / 65535; }
  const bild = async x => (x ? createImageBitmap(new Blob([new Uint8Array(b, ab + x[0], x[1])], { type: 'image/webp' })) : null);
  return { pos, nor, uv, index: teil(k.v > 65535 ? Uint32Array : Uint16Array, k.i), bild: await bild(k.bild), rau: await bild(k.rau), r: k.r, m: k.m, dreh: k.dreh || 0, voll: true };
}
// Relief: Das Bild wird wie ein Kissen aufgeblasen. Höhe = Wurzel der Lösung von Δu - k·u = -1 mit u = 0 am Rand, so ist die Kante rund und dicke Dinge werden nicht zur Kugel.
// Der Umriss wird genau zwischen den Rasterpunkten geschnitten, vorn und hinten teilen sich die Randpunkte: keine Treppen, keine offene Naht.
export function relief(bild) {
  const N = 112, c = flaeche(N, N), g = c.getContext('2d', { willReadFrequently: true }), s = Math.min((N - 6) / bild.width, (N - 6) / bild.height), b = bild.width * s, h = bild.height * s; g.imageSmoothingQuality = 'high'; g.drawImage(bild, (N - b) / 2, (N - h) / 2, b, h); const d = g.getImageData(0, 0, N, N).data, n = N * N, f = new Float32Array(n), roh = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? 0 : d[(y * N + x) * 4 + 3] / 255);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f[y * N + x] = (roh(x, y) * 4 + 2 * (roh(x - 1, y) + roh(x + 1, y) + roh(x, y - 1) + roh(x, y + 1)) + roh(x - 1, y - 1) + roh(x + 1, y - 1) + roh(x - 1, y + 1) + roh(x + 1, y + 1)) / 16 - 0.46;
  const punkte = [], a = []; for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (f[i] > 0) { punkte.push(i); for (const j of [i - 1, i + 1, i - N, i + N]) a.push(f[j] > 0 ? 1 : 1 / Math.max(0.15, f[i] / (f[i] - f[j]))); } }
  const u = new Float32Array(n), K = 0.0055; for (let r = 0; r < 170; r++) for (let q = 0; q < punkte.length; q++) { const i = punkte[q], o = q * 4, l = f[i - 1] > 0 ? u[i - 1] : 0, re = f[i + 1] > 0 ? u[i + 1] : 0, ob = f[i - N] > 0 ? u[i - N] : 0, un = f[i + N] > 0 ? u[i + N] : 0; u[i] += 1.72 * ((1 + l * a[o] + re * a[o + 1] + ob * a[o + 2] + un * a[o + 3]) / (K + a[o] + a[o + 1] + a[o + 2] + a[o + 3]) - u[i]); }
  let x0 = N, x1 = 0, y0 = N, y1 = 0; for (const i of punkte) { const x = i % N, y = (i / N) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const lang = Math.max(y1 - y0, x1 - x0) + 1, mx = (x0 + x1) / 2, pos = [], uv = [], index = [], P = [new Map(), new Map()], rand = new Map();
  const setze = (x, y, z) => { pos.push((x - mx) / lang, (y1 + 0.5 - y) / lang, z / lang); uv.push((x + 0.5) / N, (y + 0.5) / N); return pos.length / 3 - 1; }, innen = (v, i) => { if (!P[v].has(i)) P[v].set(i, setze(i % N, (i / N) | 0, (v ? -0.6 : 1) * Math.sqrt(Math.max(0, u[i])) * 1.05)); return P[v].get(i); }, kante = (i, j) => { const k = Math.min(i, j) * n + Math.max(i, j); if (!rand.has(k)) { const q = f[i] / (f[i] - f[j]); rand.set(k, setze(mische(i % N, j % N, q), mische((i / N) | 0, (j / N) | 0, q), 0)); } return rand.get(k); };
  for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) { const e = [y * N + x, (y + 1) * N + x, (y + 1) * N + x + 1, y * N + x + 1]; if (!e.some(i => f[i] > 0)) continue; for (const v of [0, 1]) { const r = []; e.forEach((i, k) => { const j = e[(k + 1) % 4]; if (f[i] > 0) r.push(innen(v, i)); if (f[i] > 0 !== f[j] > 0) r.push(kante(i, j)); }); for (let k = 1; k + 1 < r.length; k++) index.push(...(v ? [r[0], r[k + 1], r[k]] : [r[0], r[k], r[k + 1]])); } }
  const nor = new Float32Array(pos.length); for (let i = 0; i < index.length; i += 3) { const [A, B, C] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3], ax = pos[B] - pos[A], ay = pos[B + 1] - pos[A + 1], az = pos[B + 2] - pos[A + 2], bx = pos[C] - pos[A], by = pos[C + 1] - pos[A + 1], bz = pos[C + 2] - pos[A + 2], v = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx]; for (const q of [A, B, C]) for (let k = 0; k < 3; k++) nor[q + k] += v[k]; } for (let i = 0; i < nor.length; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
  // Die Farbe läuft über den Rand hinaus, sonst bekommt das Ding einen dunklen Saum.
  const gross = flaeche(672, 672), G = gross.getContext('2d'), S = 672 / N, male = (dx, dy) => G.drawImage(bild, (N - b) / 2 * S + dx, (N - h) / 2 * S + dy, b * S, h * S); G.imageSmoothingQuality = 'high'; male(0, 0); G.globalCompositeOperation = 'destination-over'; for (let i = 1; i < 6; i++) for (let k = 0; k < 8; k++) male(Math.cos(k * 0.785) * i * 2.2, Math.sin(k * 0.785) * i * 2.2);
  return { pos: new Float32Array(pos), nor, uv: new Float32Array(uv), index: new Uint32Array(index), bild: gross, r: 0.42, m: 0, relief: true };
}
export async function holeDinge(zeichen) { // Personen werden gebaut, nur 🧍 braucht ein Bild: seinen Umriss für „dein Körper besteht aus …“
  const v = await verzeichnis(); if (geholt.size > 90) geholt = new Map();
  await Promise.all([...new Set(zeichen.map(e => (mensch(e) ? '🧍' : kern(e))))].filter(e => e && !geholt.has(e)).map(async e => { try { const roh = (e[0] === '#' ? await liesModell(e.slice(1)) : v[e] && await liesModell(v[e])) || null; if (roh || e[0] === '#') return roh && geholt.set(e, roh); const b = await holeBild(e, BILDER) || await holeBild(e); if (b) geholt.set(e, relief(b)); } catch (f) { console.warn('Ding fehlt', e, f.message); } }));
}
export const hatDing = e => !!mensch(e) || geholt.has(kern(e));
export const rohVon = e => geholt.get(kern(e));

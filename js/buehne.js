// Videostil „3D-Bühne": echtes 3D. Eine Kamera fliegt über einen glänzenden Boden von Station zu Station, je Satz eine.
// Dahinter leuchtet farbiges Licht, das mit dem Kapitel wechselt, ein Lichtfaden verbindet alle Stationen.
// zeichneBuehne(g, t, plan, welt) hängt nur von der Zeit ab, darum ist jedes Video wiederholbar.
import { W, H, klemm, aus, beide, feder, mische, streu, flaeche } from './bewegung.js';
import { INTER, ansichten, textBreite, setzeTitel, maleTitel, lade3d, zahlText, zaehlzeit, faellt } from './grafik.js';

const VOR = 0.3, NACH = 0.26, ABSTAND = 12, BLICK = 16.5, TON = [['#0fb5a6', '#5dfbe6'], ['#e07a10', '#ffc83d'], ['#c51d3f', '#ff7a8c'], ['#1f5df0', '#7cc4ff'], ['#1c9a45', '#8dff9d'], ['#8a2be0', '#d9a2ff']]; // Licht der Rückwand, helle Farbe für Schrift und Kanten
const MENSCH = /^[\u{1F645}-\u{1F64F}\u{1F6B6}\u{1F9CD}-\u{1F9CF}\u{1F926}\u{1F930}-\u{1F93E}\u{1F937}\u{1F3C3}-\u{1F3CC}\u{1F57A}\u{1F483}\u{1F466}-\u{1F487}\u{1F9D1}-\u{1F9DF}]/u; // Menschen bleiben flacher, sonst verzieht die Wölbung das Gesicht
let T = null, r3 = null, defekt = false;

export const kannBuehne = () => { try { return !defekt && !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

// ---------- Vorbereitung am Plan
export function gestalteBuehne(plan) {
  ansichten(plan); const sz = plan.szenen; let ding = 0;
  sz.forEach((s, i) => {
    s.ton = TON[(s.kapitel + plan.saat) % TON.length]; s.x = i * ABSTAND; s.z = [0, -5, 2, -3][(i + plan.saat) % 4];
    s.art3 = s.ansicht === 'ding' ? ['sockel', 'kreisel', 'regen', 'riese'][(ding++ + plan.saat) % 4] : s.ansicht;
    if (['kreisel', 'regen'].includes(s.art3) && MENSCH.test(s.zeichen[0])) s.art3 = 'sockel'; if (s.art3 === 'kreisel' && s.nein) s.art3 = 'sockel'; if (s.art3 === 'regen' && s.nein) s.art3 = 'riese';
    s.dreh = streu(i + plan.saat) > 0.5 ? 1 : -1;
    s.titel = s.ansicht === 'wort' ? null : setzeTitel(s.woerter, s.ansicht === 'frage' ? 860 : 900, s.ansicht === 'frage' ? 480 : 330, s.ansicht === 'frage' ? 150 : 104);
  });
  return plan;
}

// ---------- Bausteine
const farbe = f => new T.Color(f), leucht = (f, mehr = {}) => new T.MeshBasicMaterial({ color: farbe(f), ...mehr });
const textur = c => { const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; return x; };
const netz = (geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); return m; };
function rundEcke(b, h, r) { const f = new T.Shape(), x = -b / 2, y = -h / 2; f.moveTo(x + r, y); f.lineTo(x + b - r, y); f.absarc(x + b - r, y + r, r, -Math.PI / 2, 0); f.lineTo(x + b, y + h - r); f.absarc(x + b - r, y + h - r, r, 0, Math.PI / 2); f.lineTo(x + r, y + h); f.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); f.lineTo(x, y + r); f.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return f; }

// Aus dem flachen Symbol wird ein Körper: zur Mitte hin gewölbt, vorn und hinten gleich. So kann es sich wirklich drehen.
function koerper(bild, mensch) {
  const N = 56, klein = flaeche(N, N), k = klein.getContext('2d', { willReadFrequently: true }); k.drawImage(bild, 0, 0, N, N); const a = k.getImageData(0, 0, N, N).data, voll = (x, y) => x >= 0 && y >= 0 && x < N && y < N && a[(y * N + x) * 4 + 3] > 110;
  const tief = new Float32Array((N + 1) ** 2), R = mensch ? 6 : 11, nr = (x, y) => y * (N + 1) + x; // Abstand jedes Punktes zum Rand
  for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) { let d = R * R; if (!(voll(x, y) && voll(x - 1, y) && voll(x, y - 1) && voll(x - 1, y - 1))) d = 0; else for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const e = u * u + v * v; if (e < d && !voll(x + u, y + v)) d = e; } tief[nr(x, y)] = Math.sqrt(1 - (1 - klemm((Math.sqrt(d) - 1.5) / R)) ** 2) * (mensch ? 0.07 : 0.17); } // Am Rand liegen vorn und hinten aufeinander, sonst sieht man einen Spalt
  const nah = (x, y) => { for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (voll(x + u, y + v)) return true; return false; }, pos = [], uv = [], idx = [];
  for (const s of [1, -1]) for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) { pos.push(x / N - 0.5, 0.5 - y / N, s * tief[nr(x, y)]); uv.push(x / N, 1 - y / N); }
  const v = (N + 1) ** 2; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (nah(x, y)) { const p = nr(x, y), q = p + N + 1; idx.push(p, q, p + 1, q, q + 1, p + 1, v + p, v + p + 1, v + q, v + q, v + p + 1, v + q + 1); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const map = textur(bild); return { geo, mat: new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.28, metalness: 0, alphaTest: 0.5, envMapIntensity: 0.9 }) };
}
// Wort mit Tiefe: mehrere gleiche Flächen dicht hintereinander, vorn hell, hinten dunkel
function wortKoerper(c, b, h, vorn = '#ffffff', seite = '#7d86a0') {
  const n = 9, tiefe = 0.34, pos = [], uv = [], col = [], idx = [], [v, s] = [farbe(vorn), farbe(seite)];
  for (let i = 0; i < n; i++) { const z = (i / (n - 1) - 0.5) * tiefe, f = i === n - 1 ? v : s, d = i === n - 1 ? 1 : 0.35 + 0.65 * i / n; for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push((x - 0.5) * b, (y - 0.5) * h, z); uv.push(x, y); col.push(f.r * d, f.g * d, f.b * d); } const o = i * 4; idx.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
  return netz(geo, new T.MeshBasicMaterial({ map: textur(c), vertexColors: true, alphaTest: 0.45, side: T.DoubleSide }));
}
const PX = 150; // Bildpunkte je Einheit in Schrifttexturen
function wortBild(text, gr) { const b = textBreite(text) * gr, c = flaeche(Math.ceil((b + 0.12) * PX), Math.ceil(gr * 1.3 * PX)), g = c.getContext('2d'); g.font = `900 ${gr * PX}px ${INTER}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillText(text, c.width / 2, gr * 0.98 * PX); return { c, b: c.width / PX, h: c.height / PX }; }
const wort3 = (text, gr, vorn, seite) => { const w = wortBild(text, gr); return wortKoerper(w.c, w.b, w.h, vorn, seite); };

function karte(welt, { b, h, icon, text, ton, zahl }) {
  const c = flaeche(b * PX, h * PX), g = c.getContext('2d'), w = c.width, ho = c.height, rand = 16; g.fillStyle = '#07090f'; g.fillRect(0, 0, w, ho);
  const v = g.createRadialGradient(w / 2, ho * 0.42, 10, w / 2, ho * 0.42, ho * 0.62); v.addColorStop(0, `${ton[0]}99`); v.addColorStop(1, `${ton[0]}00`); g.fillStyle = v; g.fillRect(0, 0, w, ho);
  g.strokeStyle = ton[1]; g.lineWidth = 9; g.shadowColor = ton[1]; g.shadowBlur = 34; for (let i = 0; i < 2; i++) { g.beginPath(); g.roundRect(rand, rand, w - rand * 2, ho - rand * 2, 46); g.stroke(); } g.shadowBlur = 0;
  const bild = icon && welt.symbole.get(icon), gr = Math.min(w * 0.66, ho * (text ? 0.52 : 0.7)); if (bild) g.drawImage(bild, (w - gr) / 2, text ? ho * 0.14 : (ho - gr) / 2, gr, gr);
  if (zahl) { g.font = `900 52px ${INTER}`; g.fillStyle = ton[1]; g.fillText(zahl, 48, 88); }
  if (text) { const ws = text.split(' ').map(wort => ({ wort, start: 0 })), te = setzeTitel(ws, w - 70, ho * (bild ? 0.27 : 0.7), bild ? 76 : 120); g.translate(0, 0); maleTitel(g, te, bild ? ho * 0.82 - te.hoehe / 2 : (ho - te.hoehe) / 2, 99, { text: '#fff', laut: '#fff' }, { mitte: w / 2 }); }
  const form = new T.ExtrudeGeometry(rundEcke(b, h, 0.36), { depth: 0.16, bevelEnabled: false, curveSegments: 5 }), gruppe = new T.Group(); gruppe.add(netz(form, welt.dunkel, 0, 0, -0.17));
  const flach = new T.PlaneGeometry(b, h); // Ecken der Vorderseite rund schneiden
  const maske = flaeche(c.width, c.height), m = maske.getContext('2d'); m.beginPath(); m.roundRect(0, 0, w, ho, 54); m.clip(); m.drawImage(c, 0, 0); gruppe.add(netz(flach, new T.MeshBasicMaterial({ map: textur(maske), alphaTest: 0.5 }), 0, 0, 0.012)); return gruppe;
}
function sockel(welt, ton, r = 2, h = 0.34) {
  const s = new T.Group(); s.add(netz(new T.CylinderGeometry(r, r * 1.04, h, 56), welt.dunkel, 0, h / 2, 0)); const ring = netz(new T.TorusGeometry(r * 1.015, 0.035, 6, 72), leucht(ton[1]), 0, h, 0); ring.rotation.x = Math.PI / 2; s.add(ring);
  const schein = netz(new T.PlaneGeometry(r * 4.4, r * 4.4), new T.MeshBasicMaterial({ map: welt.schein, color: farbe(ton[0]), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0.8 }), 0, 0.02, 0); schein.rotation.x = -Math.PI / 2; s.add(schein); return s;
}
const symbol = (welt, e, gr) => { const k = welt.koerper(e), m = netz(k.geo, k.mat); m.scale.setScalar(gr); m.userData.gr = gr; return m; };
function kreuz() { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: 0xff2742, emissive: 0xff1535, emissiveIntensity: 0.75, roughness: 0.3 }); for (const s of [1, -1]) { const b = netz(new T.BoxGeometry(5.2, 0.62, 0.5), m); b.rotation.z = s * Math.PI / 4; g.add(b); } return g; }

// ---------- Je Szene eine Station. bewege(u, t, puls) stellt sie für diesen Moment ein (u = Sekunden seit Szenenbeginn).
const BAU = {
  sockel(s, w, gr) { const o = symbol(w, s.zeichen[0], 3.9), p = sockel(w, s.ton); gr.add(p, o); const x = s.nein ? kreuz() : null; if (x) gr.add(x); return (u, t, st) => { const f = feder((u + 0.2) / 0.55); o.position.y = 2.95 + 5 * (1 - aus((u + 0.2) / 0.45)) + 0.1 * Math.sin(t * 2.2); o.rotation.y = s.dreh * (0.42 * Math.sin(t * 1.25) + 5.6 * (1 - aus((u + 0.2) / 0.9))); o.scale.setScalar(3.9 * Math.max(0.01, f) * st); nein(x, s, u); }; },
  riese(s, w, gr) { const o = symbol(w, s.zeichen[0], 5.4); gr.add(o); const x = s.nein ? kreuz() : null; if (x) gr.add(x); return (u, t, st) => { o.position.set(0, 2.9 + 0.12 * Math.sin(t * 2), -1.2 + 9 * (1 - aus((u + 0.25) / 0.6))); o.rotation.y = s.dreh * (0.55 - 0.3 * u) + s.dreh * 1.6 * (1 - aus((u + 0.25) / 0.7)); o.rotation.z = 0.05 * Math.sin(t * 1.7); o.scale.setScalar(5.4 * st); nein(x, s, u); }; },
  kreisel(s, w, gr) { // das Ding in der Mitte, kleine kreisen darum
    const o = symbol(w, s.zeichen[0], 3.3), n = 7, kl = Array.from({ length: n }, (_, i) => symbol(w, s.zeichen[i % s.zeichen.length], 1.05)); gr.add(sockel(w, s.ton, 1.7), o, ...kl);
    return (u, t, st) => { const f = feder((u + 0.2) / 0.5); o.position.y = 2.8 + 0.1 * Math.sin(t * 2); o.scale.setScalar(3.3 * Math.max(0.01, f) * st); o.rotation.y = 0.4 * Math.sin(t * 1.3); kl.forEach((m, i) => { const q = feder((u - 0.05 - i * 0.05) / 0.5), a = i / n * Math.PI * 2 + t * 1.1 * s.dreh; m.position.set(Math.cos(a) * 3.1 * q, 2.7 + 1.0 * Math.sin(a + 0.6), Math.sin(a) * 2.4 * q); m.rotation.y = Math.sin(t * 2 + i) * 0.7; m.scale.setScalar(1.05 * Math.max(0.01, q)); }); };
  },
  regen(s, w, gr) { // viele fallen auf den Boden und springen
    const o = symbol(w, s.zeichen[0], 3.4), n = 16, kl = Array.from({ length: n }, (_, i) => symbol(w, s.zeichen[i % s.zeichen.length], 0.9 + 0.5 * streu(i))); gr.add(o, ...kl);
    return (u, t, st) => { o.position.y = 2.7 + 0.1 * Math.sin(t * 2.4); o.scale.setScalar(3.4 * Math.max(0.01, feder((u + 0.2) / 0.5)) * st); o.rotation.y = s.dreh * 0.5 * Math.sin(t * 1.4);
      kl.forEach((m, i) => { const v = u - 0.1 - i * 0.07, tief = m.userData.gr / 2, x = (streu(i + 40) - 0.5) * 7.4, z = (streu(i + 70) - 0.62) * 6, fall = 0.62; let y = 12; if (v > 0) { if (v < fall) y = tief + 10 * (1 - (v / fall) ** 2); else { const q = (v - fall) / 0.45, h = 1.5 * 0.4 ** Math.floor(q); y = tief + (q < 3 ? h * 4 * (q % 1) * (1 - q % 1) : 0); } } m.visible = v > 0; m.position.set(x, y, z); m.rotation.set(0, i + Math.min(v, 1.6) * 3 * (i % 2 ? 1 : -1), 0.3 * Math.sin(i * 7)); }); };
  },
  kette(s, w, gr) { // schwarze Karten mit Leuchtrand, eine nach der anderen
    const e = s.zeichen.slice(0, 3), n = e.length, b = n > 2 ? 2.15 : 2.8, kn = e.map((icon, i) => karte(w, { b, h: b * 1.35, icon, ton: s.ton, zahl: String(i + 1) })); gr.add(...kn);
    const wann = i => { const d = s.ende - s.start; return n > 1 ? i * Math.min(0.7, d * 0.5 / (n - 1)) : 0; };
    return (u, t) => kn.forEach((k, i) => { const p = aus((u - wann(i) + 0.15) / 0.5), m = i - (n - 1) / 2, dran = klemm((u - wann(i)) / 0.2) - klemm((u - wann(i + 1)) / 0.2) * (i < n - 1 ? 1 : 0); k.visible = p > 0; k.position.set(m * (n > 2 ? 1.78 : 2.9), 3 - m * (n > 2 ? 0.85 : 0.5) + 0.06 * Math.sin(t * 2 + i) + 6 * (1 - p), i * 0.55 + 0.6 * dran); k.rotation.set(0, -0.32 + 2.4 * (1 - p), -0.05 * m); });
  },
  gegen(s, w, gr) { // zwei Säulen, die stärkere Seite wächst höher
    const v = { '>': [2.5, 1], '<': [1, 2.5] }[s.bild.zeichen] || [1.4, 1.4], teile = [0, 1].map(i => { const g = new T.Group(), sa = sockel(w, i ? TON[(TON.indexOf(s.ton) + 2) % TON.length] : s.ton, 1.35, 1), o = symbol(w, s.zeichen[i], 2.5); g.add(sa, o); g.position.set(i ? 1.72 : -1.72, 0, i ? -0.4 : 0.4); gr.add(g); return { sa, o, v: v[i] }; });
    return (u, t, st) => teile.forEach(({ sa, o, v: h }, i) => { const p = aus((u - i * 0.35 + 0.1) / 0.6), y = 0.05 + h * p; sa.scale.y = y; o.position.y = y + 1.45 + 0.07 * Math.sin(t * 2 + i); o.scale.setScalar(2.5 * Math.max(0.01, feder((u - i * 0.35 + 0.1) / 0.5)) * st); o.rotation.y = (i ? -1 : 1) * 0.35 + 0.15 * Math.sin(t * 1.5); });
  },
  zahl(s, w, gr) {
    const voll = zahlText(s, 1), g1 = Math.min(3.4, 5.3 / textBreite(voll)), breit = textBreite(voll) * g1 + 0.3;
    const c = flaeche(Math.ceil(breit * PX), Math.ceil(g1 * 1.25 * PX)), g = c.getContext('2d'), z = wortKoerper(c, breit, g1 * 1.25, '#ffffff', s.ton[1]), map = z.material.map; gr.add(z, sockel(w, s.ton, 2.2, 0.2)); let alt = '';
    const kl = s.zeichen[0] ? symbol(w, s.zeichen[0], 1.7) : null; if (kl) gr.add(kl); const bis = zaehlzeit(s);
    return (u, t, st) => { const p = beide((u + 0.1) / bis), x = zahlText(s, p); if (x !== alt) { alt = x; g.clearRect(0, 0, c.width, c.height); g.font = `900 ${g1 * PX}px ${INTER}`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(x, c.width / 2, g1 * 0.98 * PX); map.needsUpdate = true; } z.position.set(0, 0.35 + g1 * 0.6 + 0.05 * Math.sin(t * 2), 0); z.rotation.y = 0.32 * Math.sin(t * 1.1 + s.nr); z.scale.setScalar(st * (1 + 0.1 * Math.sin(klemm((u - bis) / 0.3) * Math.PI))); if (kl) { kl.position.set(2.1, 4.6 + 0.1 * Math.sin(t * 2.3), -1); kl.rotation.y = 0.5 * Math.sin(t * 1.6); } };
  },
  kurve(s, w, gr) { // Balken wachsen
    const n = 6, runter = faellt(s), m = new T.MeshStandardMaterial({ color: farbe(s.ton[0]), emissive: farbe(s.ton[0]), emissiveIntensity: 0.55, roughness: 0.25 }), geo = new T.BoxGeometry(0.78, 1, 0.78), sp = leucht(s.ton[1]), b = Array.from({ length: n }, (_, i) => { const g = new T.Group(), k = netz(geo, m), d = netz(new T.BoxGeometry(0.8, 0.07, 0.8), sp); g.add(k, d); g.position.x = (i - (n - 1) / 2) * 1.02; gr.add(g); return { k, d, h: 0.7 + 4.1 * ((runter ? n - 1 - i : i) / (n - 1)) ** 1.6 }; });
    const o = s.zeichen[0] ? symbol(w, s.zeichen[0], 1.8) : null; if (o) gr.add(o); return (u, t) => { b.forEach(({ k, d, h }, i) => { const y = Math.max(0.02, h * aus((u - i * 0.13) / 0.55)); k.scale.y = y; k.position.y = y / 2; d.position.y = y; }); if (o) { o.position.set(runter ? 1.4 : -1.5, 3.7 + 0.1 * Math.sin(t * 2), 0.4); o.rotation.y = 0.4 * Math.sin(t * 1.5); } gr.rotation.y = -0.3 + 0.12 * u; };
  },
  uhr(s, w, gr) {
    const g = new T.Group(); g.add(netz(new T.CylinderGeometry(2.35, 2.35, 0.4, 64), w.dunkel).rotateX(Math.PI / 2), netz(new T.TorusGeometry(2.35, 0.09, 8, 80), leucht(s.ton[1]), 0, 0, 0.2)); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = netz(new T.BoxGeometry(i % 3 ? 0.07 : 0.13, i % 3 ? 0.26 : 0.46, 0.06), leucht('#ffffff'), Math.sin(a) * 1.95, Math.cos(a) * 1.95, 0.24); q.rotation.z = -a; g.add(q); }
    const zeiger = (l, b, f) => { const z = new T.Group(); z.add(netz(new T.BoxGeometry(b, l, 0.08), leucht(f), 0, l / 2 - 0.15, 0)); z.position.z = 0.3; g.add(z); return z; }, gross = zeiger(1.75, 0.13, '#ffffff'), klein = zeiger(1.15, 0.19, s.ton[1]); gr.add(sockel(w, s.ton), g);
    return (u, t, st) => { g.position.y = 3.1 + 0.06 * Math.sin(t * 2); g.scale.setScalar(Math.max(0.01, feder((u + 0.2) / 0.5)) * st); g.rotation.y = 0.35 * Math.sin(t * 1.1); gross.rotation.z = -u * 5; klein.rotation.z = -u * 5 / 12 - 1; };
  },
  wahl(s, w, gr) { const k = s.wahl.map((text, i) => karte(w, { b: 3, h: 4.3, icon: s.wahlBild[i], text: text[0].toUpperCase() + text.slice(1), ton: TON[i ? 2 : 3], zahl: 'AB'[i] })); gr.add(...k); return (u, t) => k.forEach((x, i) => { const p = aus((u - i * 0.3 + 0.15) / 0.5), v = i ? 1 : -1; x.position.set(v * (1.62 + 5 * (1 - p)), 2.75 + 0.07 * Math.sin(t * 2 + i * 2), 0.2); x.rotation.set(0, -v * 0.24 + v * 0.05 * Math.sin(t * 1.4), 0); }); },
  frage(s, w, gr) { const z = wort3('?', 5, s.ton[1], s.ton[0]); gr.add(z); return (u, t) => { z.position.set(0, 2.5, -2); z.rotation.y = 0.6 * Math.sin(t * 1.2); z.scale.setScalar(Math.max(0.01, feder((u + 0.2) / 0.5))); }; },
  wort(s, w, gr) { // die Wörter selbst stehen als Blöcke auf dem Boden
    const te = setzeTitel(s.woerter, 5.5 * 100, 4.7 * 100, 170), f = 1 / 100, oben = 0.25 + te.hoehe * f, ks = []; te.zeilen.forEach((z, nr) => z.w.forEach(x => { const m = wort3(x.wort, te.gr * f, x.betont ? s.ton[1] : '#ffffff', x.betont ? s.ton[0] : '#6f7890'), g = new T.Group(); m.position.y = 0; g.add(m); g.position.set((x.x + x.b / 2 - z.b / 2) * f, oben - te.gr * f * (0.56 + nr * 1.12) + 0.3, 0); gr.add(g); ks.push({ g, x, y: g.position.y }); }));
    return (u, t) => { ks.forEach(({ g, x, y }, i) => { const q = (t - x.start + 0.08) / 0.32; g.visible = q > 0; const p = aus(q); g.position.y = y + 0.9 * (1 - p); g.position.z = 3 * (1 - p); g.rotation.x = -1.5 * (1 - feder(q)); g.scale.setScalar(x.betont ? 1 + 0.06 * Math.exp(-Math.max(0, t - x.start) * 5) : 1); g.rotation.y = 0.03 * Math.sin(t * 1.6 + i); }); gr.rotation.y = s.dreh * (0.3 - 0.2 * u); };
  },
};
function nein(x, s, u) { if (!x) return; const p = u - Math.max(0.35, (s.stoesse[0] ?? s.start) - s.start); x.visible = p > 0; x.position.set(0, 2.95, 1.5); x.scale.setScalar(p < 0.18 ? 2.4 - 1.4 * aus(p / 0.18) : 1); x.rotation.z = 0.04 * Math.sin(u * 9) * Math.exp(-p * 3); }

// ---------- Welt aufbauen
export async function ladeBuehne(plan) {
  T ||= await import('./lib/three-auswahl-2.min.mjs');
  const symbole = await lade3d(plan.szenen.flatMap(s => s.zeichen));
  if (r3) { r3.dispose(); r3.forceContextLoss(); } // der Speicher vom letzten Video wird frei
  const leinwand = flaeche(W, H); r3 = new T.WebGLRenderer({ canvas: leinwand, alpha: true, antialias: true, powerPreference: 'high-performance' }); r3.setSize(W, H, false); r3.autoClear = false; r3.setClearColor(0, 0);
  const welt = { symbole, verloren: false }; leinwand.addEventListener('webglcontextlost', () => { welt.verloren = true; });
  // Spiegelungen: ein kleiner Raum mit hellen Leuchtflächen
  const raum = new T.Scene(), lampe = (x, y, z, b, h, f, k) => { const m = netz(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ color: farbe(f).multiplyScalar(k), side: T.DoubleSide }), x, y, z); m.lookAt(0, 0, 0); raum.add(m); }; raum.add(netz(new T.SphereGeometry(30, 16, 12), new T.MeshBasicMaterial({ color: 0x0b0d14, side: T.BackSide }))); lampe(0, 12, 5, 14, 5, '#ffffff', 5); lampe(-12, 4, 4, 3, 12, '#cfe6ff', 4); lampe(12, 5, 2, 3, 12, '#ffe9cf', 3);
  const pm = new T.PMREMGenerator(r3), umgebung = pm.fromScene(raum, 0.04).texture; pm.dispose();
  const vorn = welt.vorn = new T.Scene(), hinten = welt.hinten = new T.Scene(); vorn.environment = umgebung; vorn.environmentIntensity = 0.75;
  vorn.add(new T.HemisphereLight(0xffffff, 0x222233, 0.9)); const sonne = new T.DirectionalLight(0xffffff, 1.6); sonne.position.set(4, 9, 10); vorn.add(sonne); welt.kante = [new T.PointLight(0xffffff, 60, 14), new T.PointLight(0xffffff, 60, 14)]; vorn.add(...welt.kante);
  const punkt = flaeche(128, 128), pg = punkt.getContext('2d'), pv = pg.createRadialGradient(64, 64, 0, 64, 64, 64); pv.addColorStop(0, '#fff'); pv.addColorStop(0.3, 'rgba(255,255,255,.42)'); pv.addColorStop(1, 'rgba(255,255,255,0)'); pg.fillStyle = pv; pg.fillRect(0, 0, 128, 128); welt.schein = textur(punkt);
  welt.dunkel = new T.MeshStandardMaterial({ color: 0x12151f, roughness: 0.22, metalness: 0.55 });
  const kk = new Map(); welt.koerper = e => { if (!kk.has(e)) kk.set(e, koerper(symbole.get(e), MENSCH.test(e))); return kk.get(e); };
  // Boden
  const bo = flaeche(256, 256), bg = bo.getContext('2d'), bv = bg.createRadialGradient(128, 128, 20, 128, 128, 128); bv.addColorStop(0, 'rgba(8,10,18,.8)'); bv.addColorStop(0.55, 'rgba(8,10,18,.72)'); bv.addColorStop(1, 'rgba(8,10,18,0)'); bg.fillStyle = bv; bg.fillRect(0, 0, 256, 256); welt.boden = netz(new T.PlaneGeometry(60, 34), new T.MeshBasicMaterial({ map: textur(bo), transparent: true, depthWrite: false })); welt.boden.rotation.x = -Math.PI / 2; vorn.add(welt.boden);
  // Rückwand mit Licht, dazu schwebende Regale. Beides wird klein gemalt und groß gezogen, das ergibt die Unschärfe.
  welt.wand = [0, 1].map(i => { const m = netz(new T.PlaneGeometry(46, 34), new T.MeshBasicMaterial({ map: welt.schein, transparent: true, depthWrite: false, blending: T.AdditiveBlending }), 0, i ? 0.5 : 5.5, -26 - i); if (i) m.scale.set(2.2, 0.42, 1); hinten.add(m); return m; });
  const brett = new T.BoxGeometry(4.4, 0.24, 1.8), leiste = new T.BoxGeometry(4.46, 0.1, 0.06), kiste = new T.BoxGeometry(1, 1, 0.3), schwarz = leucht('#06070c');
  welt.regale = Array.from({ length: 20 }, (_, i) => { const g = new T.Group(), f = farbe(['#38ff9c', '#b56bff', '#ffd23d', '#ff7a2e', '#37c8ff'][i % 5]).multiplyScalar(0.8), matt = f.clone().multiplyScalar(0.35); g.add(netz(brett, schwarz), netz(leiste, leucht(f), 0, -0.02, 0.93)); for (let k = 0; k < 3; k++) { const b = 0.5 + 0.7 * streu(i * 3 + k), h = 0.5 + 0.9 * streu(i * 5 + k), q = netz(kiste, leucht(k === 1 ? matt : ['#0d1019', '#12162a', '#0a0c14'][k]), -1.4 + k * 1.35, 0.12 + h / 2, 0); q.scale.set(b, h, 1); g.add(q); } const n = 0.8 + 0.9 * streu(i + 9); Object.assign(g.userData, { x: i * 5.1, y: 0.9 + 7 * streu(i + 3), z: -11 - 12 * streu(i + 6) }); g.scale.setScalar(n * 0.75); g.rotation.y = 0.6 * (streu(i + 1) - 0.5); hinten.add(g); return g; });
  // Stationen
  welt.stationen = plan.szenen.map(s => { const g = new T.Group(), bewege = BAU[s.art3](s, welt, g), h = new T.Group(); h.add(g); h.position.set(s.x, 0, s.z); vorn.add(h); return { h, bewege }; });
  // Lichtfaden
  const punkte = plan.szenen.flatMap((s, i) => [[s.x - 4.2, 0.5 + 0.5 * streu(i), s.z + 1.6], [s.x, s.art3 === 'wort' ? 0.12 : [0.12, 1.5, 0.3, 4.6][i % 4], s.z + (s.art3 === 'wort' ? 2.7 : [2.7, -2.6, 3.2, -3][i % 4])], [s.x + 4, 0.7 + 1.6 * streu(i + 4), s.z - 0.5]]).map(p => new T.Vector3(...p)); welt.bahn = new T.CatmullRomCurve3(punkte); welt.bahn.arcLengthDivisions = 600; const seg = plan.szenen.length * 40;
  welt.faden = [[0.035, 1], [0.13, 0.22]].map(([r, o]) => { const m = netz(new T.TubeGeometry(welt.bahn, seg, r, 6), new T.MeshBasicMaterial({ color: o < 1 ? 0x37c8ff : 0xc9f4ff, transparent: o < 1, opacity: o, blending: o < 1 ? T.AdditiveBlending : 1, depthWrite: o === 1 })); m.userData.seg = seg; vorn.add(m); return m; });
  welt.kopf = netz(new T.PlaneGeometry(1.7, 1.7), new T.MeshBasicMaterial({ map: welt.schein, color: 0x9fe9ff, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); vorn.add(welt.kopf);
  // Staub im Licht
  const pos = [], uv = [], idx = []; for (let i = 0; i < plan.szenen.length * 14; i++) { const x = streu(i) * plan.szenen.length * ABSTAND - 6, y = 0.4 + 8 * streu(i + 0.3), z = 8 - 14 * streu(i + 0.6), q = 0.02 + 0.055 * streu(i + 0.9) ** 3, o = i * 4; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x + a * q, y + b * q, z); uv.push((a + 1) / 2, (b + 1) / 2); } idx.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); sg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); sg.setIndex(idx); welt.staub = netz(sg, new T.MeshBasicMaterial({ map: welt.schein, transparent: true, opacity: 0.75, depthWrite: false, blending: T.AdditiveBlending })); vorn.add(welt.staub);
  welt.kamera = new T.PerspectiveCamera(39, W / H, 0.1, 90); return welt;
}

// ---------- Ein Bild
// Wo ist die Kamera? Zwischen zwei Szenen fliegt sie los, bevor der Satz endet, und kommt kurz nach dem Schnitt an.
function flug(sz, nr, t) {
  const s = sz[nr], n = sz[nr + 1], v = nr ? sz[nr - 1] : null;
  if (n && t > s.ende - VOR) return [s, n, beide((t - n.start + VOR) / (VOR + NACH))]; if (v && t < s.start + NACH) return [v, s, beide((t - s.start + VOR) / (VOR + NACH))]; return [s, s, 0];
}
const stand = (s, t) => { const u = t - s.start, art = s.nr % 4, x = [0.2, -0.38, 0.42, -0.14][art] * (s.ansicht === 'wort' || s.ansicht === 'wahl' || s.ansicht === 'kette' ? 0.35 : 1) + s.dreh * 0.07 * u; return { a: x, d: BLICK - (art === 1 ? 0.5 * u : -0.25 * u) - (s.art3 === 'riese' ? 1 : 0), h: [3.1, 1.3, 6.4, 0.9][art] }; };
function stelle(welt, plan, nr, t) {
  const k = welt.kamera, [a, b, p] = flug(plan.szenen, nr, t), [q, w] = [stand(a, t), stand(b, t)], win = mische(q.a, w.a, p), d = mische(q.d, w.d, p) + 3.5 * Math.sin(p * Math.PI), x = mische(a.x, b.x, p), z = mische(a.z, b.z, p);
  k.position.set(x + Math.sin(win) * d, mische(q.h, w.h, p) + 1.6 * Math.sin(p * Math.PI) + 0.06 * Math.sin(t * 1.3), z + Math.cos(win) * d); k.lookAt(x, 3.75, z); k.rotateZ(-0.1 * Math.sin(p * Math.PI)); k.updateMatrixWorld(); return { a, b, p };
}
const KL = 7; // so viel kleiner wird der Hintergrund gemalt
function bild(g, welt, plan, nr, t, fein = 1) {
  const sz = plan.szenen, { a, b, p } = stelle(welt, plan, nr, t), k = welt.kamera, fa = farbe(a.ton[0]).lerp(farbe(b.ton[0]), p), still = mische(a.ansicht === 'frage' ? 1 : 0, b.ansicht === 'frage' ? 1 : 0, p), hell = 1 - 0.7 * still, schlag = plan.puls?.[Math.min(plan.puls.length - 1, Math.floor(t * 30))] || 0;
  const mx = k.position.x; welt.wand.forEach((m, i) => { m.position.x = mix(mx, a, b, p); m.position.z = -26 - i; m.material.color.copy(fa).multiplyScalar(hell * (i ? 0.7 : 0.85) * (1 + 0.1 * schlag)); });
  for (const r of welt.regale) { const L = 20 * 5.1; let x = r.userData.x + 3 * Math.sin(t * 0.1 + r.userData.x); x = mx + (((x - mx + L / 2) % L) + L) % L - L / 2; r.position.set(x, r.userData.y + 0.3 * Math.sin(t * 0.8 + r.userData.x), r.userData.z); r.visible = hell > 0.5; }
  r3.setViewport(0, 0, W / KL, H / KL); r3.setScissor(0, 0, W / KL, H / KL); r3.setScissorTest(true); r3.setClearColor(0x05060b, 1); r3.clear(); r3.render(welt.hinten, k); g.imageSmoothingQuality = 'high'; g.drawImage(r3.domElement, 0, H - H / KL, W / KL, H / KL, 0, 0, W, H);
  const oben = g.createLinearGradient(0, 0, 0, 760); oben.addColorStop(0, 'rgba(4,5,10,.78)'); oben.addColorStop(0.6, 'rgba(4,5,10,.45)'); oben.addColorStop(1, 'rgba(4,5,10,0)'); g.fillStyle = oben; g.fillRect(0, 0, W, 760);
  welt.staub.position.set(0.5 * Math.sin(t * 0.3), 0.3 * Math.sin(t * 0.5), 0);
  welt.stationen.forEach(({ h, bewege }, i) => { const da = sz[i] === a || sz[i] === b; h.visible = da; if (da) { const s = sz[i], stoss = s.stoesse.reduce((m, z) => Math.max(m, t >= z ? Math.exp(-(t - z) * 6) : 0), 0); bewege(t - s.start, t, 1 + 0.07 * stoss + 0.025 * schlag); } });
  const nah = p > 0.5 ? b : a; welt.kante.forEach((l, i) => { l.color.set(nah.ton[1]); l.position.set(mische(a.x, b.x, p) + (i ? 4.6 : -4.6), 4.5, mische(a.z, b.z, p) - 2.4); }); welt.boden.position.set(k.position.x, 0, -2);
  const ziel = klemm((sz.indexOf(a) + 0.36 + p * 0.55 + 0.45 * klemm((t - a.start) / (a.ende - a.start))) / sz.length, 0, 1), pos = welt.bahn.getPoint(ziel); welt.kopf.position.copy(pos); welt.kopf.quaternion.copy(k.quaternion); const n = Math.floor((ziel - 2.2 / sz.length) * welt.faden[0].userData.seg), ende = Math.floor(ziel * welt.faden[0].userData.seg); welt.faden.forEach(m => m.geometry.setDrawRange(Math.max(0, n) * 36, (ende - Math.max(0, n)) * 36));
  r3.setScissorTest(false); r3.setViewport(0, 0, W * fein, H * fein); r3.setClearColor(0, 0); r3.clear(); welt.boden.visible = false; welt.vorn.scale.y = -1; r3.render(welt.vorn, k); r3.clearDepth(); // erst das Spiegelbild, darüber der Boden, dann die Dinge selbst
  welt.vorn.scale.y = 1; welt.boden.visible = true; r3.render(welt.vorn, k); g.drawImage(r3.domElement, 0, H - H * fein, W * fein, H * fein, 0, 0, W, H);
  return { a, b, p };
}
const mix = (mx, a, b, p) => mx * 0.75 + mische(a.x, b.x, p) * 0.25;
let puffer = null;
export function zeichneBuehne(g, t, plan, welt) {
  if (welt.verloren || r3.getContext().isContextLost()) { defekt = true; throw new Error('3D-VERLOREN'); }
  const sz = plan.szenen; let nr = sz.findIndex(s => t < s.ende); if (nr < 0) nr = sz.length - 1; g.globalAlpha = 1;
  const [a, b, p] = flug(sz, nr, t); const schnell = p > 0.12 && p < 0.88;
  if (schnell) { // Bewegungsunschärfe: mehrere Zwischenbilder in halber Größe übereinander
    puffer ||= flaeche(W / 2, H / 2); const k = puffer.getContext('2d'); k.setTransform(0.5, 0, 0, 0.5, 0, 0);
    for (let i = 0; i < 6; i++) { bild(k, welt, plan, nr, t + (i - 2.5) / 180, 0.5); g.globalAlpha = 1 / (i + 1); g.drawImage(puffer, 0, 0, W, H); } g.globalAlpha = 1;
  }
  else bild(g, welt, plan, nr, t);
  // Titel und Kapitelstriche liegen flach darüber, damit man sie immer lesen kann
  for (const [s, sicht] of a === b ? [[a, 1]] : [[a, 1 - klemm(p * 2.6)], [b, klemm(p * 2.6 - 1.4)]]) { if (!s.titel || sicht <= 0) continue; g.save(); g.globalAlpha = sicht; const y = s.ansicht === 'frage' ? Math.max(268, 540 - s.titel.hoehe / 2) : 268 + (s.titel.zeilen.length === 1 ? 50 : 0); if (a !== b) g.translate((s === a ? -1 : 1) * 160 * (1 - sicht), 0); maleTitel(g, s.titel, y, t, { text: '#ffffff', laut: s.ton[1] }, { schatten: 'rgba(0,0,0,.75)' }); g.restore(); }
  const n = plan.kapitel; if (n > 1) { const br = 58, x0 = W / 2 - n * (br + 12) / 2 + 6, da = (p > 0.5 ? b : a).kapitel; for (let i = 0; i < n; i++) { g.fillStyle = i <= da ? '#ffffff' : 'rgba(255,255,255,.28)'; g.fillRect(x0 + i * (br + 12), 214, br, 7); } }
}

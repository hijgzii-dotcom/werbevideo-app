// Videostil „3D-Bühne": echtes 3D. Eine Kamera fliegt über einen glänzenden Boden von Station zu Station, je Satz eine.
// Dahinter leuchtet farbiges Licht, das mit dem Kapitel wechselt, ein Lichtfaden verbindet alle Stationen.
// zeichneBuehne(g, t, plan, welt) hängt nur von der Zeit ab, darum ist jedes Video wiederholbar.
import { W, H, klemm, aus, beide, feder, mische, streu, flaeche } from './bewegung.js';
import { INTER, ansichten, textBreite, setzeTitel, maleTitel, lade3d, zahlText, zaehlzeit, faellt, schildVon, namenZu } from './grafik.js';
import { alsLinie, linienbild, linienVon } from './linienbild.js';
import { werkstatt, lichtsatz } from './puppen.js';
import { dinge, gebaut } from './requisiten.js';
import { ladeSchriftComic3d } from './comic3d.js';
import { baukasten } from './pov3d.js';
import { besetzungFuer } from './typen.js';

const VOR = 0.3, NACH = 0.26, ABSTAND = 12, BLICK = 16.5, TON = [['#0fb5a6', '#5dfbe6'], ['#e07a10', '#ffc83d'], ['#c51d3f', '#ff7a8c'], ['#1f5df0', '#7cc4ff'], ['#1c9a45', '#8dff9d'], ['#8a2be0', '#d9a2ff']]; // Licht der Rückwand, helle Farbe für Schrift und Kanten
const TON_ZEICHEN = /[\u{1F3A4}\u{1F399}\u{1F3B5}\u{1F3B6}\u{1F3A7}\u{1F50A}\u{1F4E2}\u{1F4E3}\u{1F5E3}]/u, EINZELN = ['muskel', 'hirn', 'auge', 'zahn', 'haus', 'monitor', 'bett', 'globus'], MENSCH = /^[\u{1F645}-\u{1F64F}\u{1F6B6}\u{1F9CD}-\u{1F9CF}\u{1F926}\u{1F930}-\u{1F93E}\u{1F937}\u{1F3C3}-\u{1F3CC}\u{1F57A}\u{1F483}\u{1F466}-\u{1F487}\u{1F9D1}-\u{1F9DF}]/u; // Menschen bleiben flacher, sonst verzieht die Wölbung das Gesicht
let T = null, r3 = null, defekt = false;

export const kannBuehne = () => { try { return !defekt && !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

// ---------- Vorbereitung am Plan
export function gestalteBuehne(plan) {
  ansichten(plan); const sz = plan.szenen; let ding = 0, tafel = 0, wortNr = 0;
  sz.forEach((s, i) => {
    s.ton = TON[(s.kapitel + plan.saat) % TON.length]; s.x = i * ABSTAND; s.z = [0, -5, 2, -3][(i + plan.saat) % 4];
    s.art3 = s.ansicht === 'ding' ? ['sockel', 'kreisel', 'regen', 'riese'][(ding++ + plan.saat) % 4] : s.ansicht;
    if (['kreisel', 'regen'].includes(s.art3) && (MENSCH.test(s.zeichen[0]) || EINZELN.includes(gebaut(s.zeichen[0])))) s.art3 = 'sockel'; if (s.art3 === 'regen' && !gebaut(s.zeichen[0])) s.art3 = 'sockel'; if (s.art3 === 'kreisel' && s.nein) s.art3 = 'sockel'; if (s.art3 === 'regen' && s.nein) s.art3 = 'riese';
    s.dreh = streu(i + plan.saat) > 0.5 ? 1 : -1;
    // Schwarze Tafel zwischen den Bildern: nur ein Satz und kleine Kästchen, wie weit das Video ist
    s.schwarz = s.ansicht === 'frage' || s.ansicht === 'wort' && ++tafel % 2 === 0; if (s.schwarz) s.titel = setzeTitel(s.woerter, 860, 620, 128, 800); if (s.schwarz && s.ansicht === 'wort') s.art3 = 'leer';
    if (s.art3 === 'wort' && ++wortNr % 2 === 1) s.art3 = 'tasten'; if (!s.schwarz && ['sockel', 'kreisel', 'riese'].includes(s.art3) && TON_ZEICHEN.test(s.zeichen[0])) s.art3 = 'ton';
    s.namen = namenZu(s); const sch = schildVon(s.woerter, 18); s.schild = { ...sch, text: sch.text[0].toUpperCase() + sch.text.slice(1) }; s.oben = i > 0 && !s.schwarz && s.ansicht !== 'wort' && s.ansicht !== 'wahl' && (i % 2 === 1 || s.ansicht !== 'ding'); if (s.oben) s.ueber = setzeTitel(s.schild.text.split(' ').map((wort, k) => ({ wort, start: s.schild.start + k * 0.09 })), 860, 130, 92, 700);
    s.kasten = []; if (!s.schwarz && s.ansicht !== 'wort') { let l = []; for (const w of s.woerter) { const lang = [...l, w].map(x => x.wort).join(' ').length; if (l.length && (lang > 25 || /[.!?,;:]["”“]?$/.test(l.at(-1).wort) && l.length > 1)) { s.kasten.push(l); l = []; } l.push(w); } const vor = s.kasten.at(-1); while (vor?.length > 2 && l.map(w => w.wort).join(' ').length < 11 && !/[.!?]$/.test(vor.at(-1).wort)) l.unshift(vor.pop()); s.kasten.push(l); s.kasten = s.kasten.map(ws => ({ von: ws[0].start, text: ws.map(w => w.wort).join(' ') })); } if (!i && s.kasten.length) { s.anfang = setzeTitel(s.woerter, 880, 420, 84, 700); s.kasten = []; }
  });
  return plan;
}

// ---------- Bausteine
const farbe = f => new T.Color(f), leucht = (f, mehr = {}) => new T.MeshBasicMaterial({ color: farbe(f), ...mehr });
const textur = c => { const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; return x; };
const netz = (geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); return m; };
function rundEcke(b, h, r) { const f = new T.Shape(), x = -b / 2, y = -h / 2; f.moveTo(x + r, y); f.lineTo(x + b - r, y); f.absarc(x + b - r, y + r, r, -Math.PI / 2, 0); f.lineTo(x + b, y + h - r); f.absarc(x + b - r, y + h - r, r, 0, Math.PI / 2); f.lineTo(x + r, y + h); f.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); f.lineTo(x, y + r); f.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return f; }

// Ein Ding ist entweder aus 3D-Formen gebaut, ein Zeichen aus dicken glänzenden Röhren oder eine weiße Kachel wie ein App-Bild
function roehren(welt, e, ton) {
  const gr = new T.Group(), m = new T.MeshStandardMaterial({ color: farbe(ton[1]).lerp(farbe(ton[0]), 0.45), emissive: farbe(ton[0]), emissiveIntensity: 0.28, roughness: 0.2, metalness: 0.15 }), kugel = new T.SphereGeometry(0.058, 12, 8), punkt = p => new T.Vector3(p.x / 24 - 0.5, 0.5 - p.y / 24, 0), pfad = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  for (const d of linienVon(e)) { pfad.setAttribute('d', d); const l = pfad.getTotalLength(), n = Math.max(2, Math.ceil(l / 0.7)); let zug = [], vor = null; const fertig = () => { if (zug.length > 1) { const zu = zug.length > 4 && zug[0].distanceTo(zug.at(-1)) < 0.02, q = zu ? zug.slice(0, -1) : zug, k = new T.CatmullRomCurve3(q, zu, 'centripetal'); gr.add(netz(new T.TubeGeometry(k, Math.min(160, q.length * 2), 0.058, 10, zu), m)); if (!zu) for (const x of [zug[0], zug.at(-1)]) gr.add(netz(kugel, m, x.x, x.y, 0)); } else if (zug.length) gr.add(netz(kugel, m, zug[0].x, zug[0].y, 0)); zug = []; };
    for (let i = 0; i <= n; i++) { const p = pfad.getPointAtLength(l * i / n); if (vor && Math.hypot(p.x - vor.x, p.y - vor.y) > l / n * 1.6) fertig(); const v = punkt(p); if (!zug.length || zug.at(-1).distanceTo(v) > 0.003) zug.push(v); vor = p; } fertig(); }
  return gr;
}
function kachel(welt, e, ton) {
  const c = flaeche(512, 512), g = c.getContext('2d'), b = welt.symbole.get(e), linie = alsLinie(e) && !MENSCH.test(e); const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, '#ffffff'); v.addColorStop(1, '#e4e6ee'); g.fillStyle = v; g.beginPath(); g.roundRect(0, 0, 512, 512, 118); g.fill(); if (linie) linienbild(g, e, 256, 256, 330, { farbe: ton[2] || '#15171f', dicke: 30 }); else if (b) g.drawImage(b, 76, 76, 360, 360);
  const gr = new T.Group(); welt.kachelForm ||= new T.ExtrudeGeometry(rundEcke(0.9, 0.9, 0.2), { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 10 }); welt.kachelRand ||= (() => { const f = rundEcke(1.1, 1.1, 0.28), loch = new T.Path(rundEcke(1.0, 1.0, 0.235).getPoints(10)); f.holes.push(loch); return new T.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 10 }); })(); welt.weiss ||= new T.MeshStandardMaterial({ color: 0xf4f5fa, roughness: 0.25, emissive: 0xffffff, emissiveIntensity: 0.12 }); welt.glasrand ||= new T.MeshStandardMaterial({ color: 0xdfe6f5, roughness: 0.08, metalness: 0.5, transparent: true, opacity: 0.5 });
  const bild = new T.MeshBasicMaterial({ map: textur(c), alphaTest: 0.5 }), rueck = netz(new T.PlaneGeometry(0.93, 0.93), bild, 0, 0, -0.084); rueck.rotation.y = Math.PI; gr.add(netz(welt.kachelForm, welt.weiss, 0, 0, -0.05), netz(new T.PlaneGeometry(0.93, 0.93), bild, 0, 0, 0.084), rueck, netz(welt.kachelRand, welt.glasrand, 0, 0, -0.025)); return gr;
}
// Schwarzes Schild mit leuchtendem Rand, wie ein Namensschild vor dem Ding
function plakette(text, ton, gr = 0.5) {
  const b = textBreite(text, 700) * gr + 0.55, h = gr * 1.75, c = flaeche(Math.ceil(b * PX), Math.ceil(h * PX)), g = c.getContext('2d'); g.fillStyle = '#0b0c12'; g.strokeStyle = ton[1]; g.lineWidth = 9; g.beginPath(); g.roundRect(8, 8, c.width - 16, c.height - 16, 30); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = `700 ${gr * PX}px ${INTER}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2 + 4); const k = wortKoerper(c, b, h, '#ffffff', '#3a3d4a'); k.userData.schild = true; return k;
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
  const bild = icon && (alsLinie(icon) ? true : welt.symbole.get(icon)), gr = Math.min(w * 0.66, ho * (text ? 0.52 : 0.7)); if (bild === true) linienbild(g, icon, w / 2, (text ? ho * 0.14 : (ho - gr) / 2) + gr / 2, gr * 0.9, { farbe: ton[1], dicke: 22 }); else if (bild) g.drawImage(bild, (w - gr) / 2, text ? ho * 0.14 : (ho - gr) / 2, gr, gr);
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
const symbol = (welt, e, gr, ton, art = '') => { const m = new T.Group(); m.add(welt.koerper(e, ton, art)); m.scale.setScalar(gr); m.userData.gr = gr; return m; };
function kreuz() { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: 0xff2742, emissive: 0xff1535, emissiveIntensity: 0.75, roughness: 0.3 }); for (const s of [1, -1]) { const b = netz(new T.BoxGeometry(5.2, 0.62, 0.5), m); b.rotation.z = s * Math.PI / 4; g.add(b); } return g; }

// ---------- Je Szene eine Station. bewege(u, t, puls) stellt sie für diesen Moment ein (u = Sekunden seit Szenenbeginn).
const BAU = {
  sockel(s, w, gr) { const o = symbol(w, s.zeichen[0], 3.5, s.ton, s.nr % 2 ? 'rohr' : ''), p = sockel(w, s.ton); gr.add(p, o); const x = s.nein ? kreuz() : null; if (x) gr.add(x); return (u, t, st) => { const f = feder((u + 0.2) / 0.55); o.position.y = 2.95 + 5 * (1 - aus((u + 0.2) / 0.45)) + 0.1 * Math.sin(t * 2.2); o.rotation.y = s.dreh * (0.42 * Math.sin(t * 1.25) + 5.6 * (1 - aus((u + 0.2) / 0.9))); o.scale.setScalar(3.5 * Math.max(0.01, f) * st); nein(x, s, u); }; },
  riese(s, w, gr) { const o = symbol(w, s.zeichen[0], 4.6, s.ton, 'rohr'); gr.add(o); const x = s.nein ? kreuz() : null; if (x) gr.add(x); return (u, t, st) => { o.position.set(0, 2.9 + 0.12 * Math.sin(t * 2), -1.2 + 9 * (1 - aus((u + 0.25) / 0.6))); o.rotation.y = s.dreh * (0.55 - 0.3 * u) + s.dreh * 1.6 * (1 - aus((u + 0.25) / 0.7)); o.rotation.z = 0.05 * Math.sin(t * 1.7); o.scale.setScalar(4.6 * st); nein(x, s, u); }; },
  kreisel(s, w, gr) { // das Ding in der Mitte, kleine kreisen darum
    const o = symbol(w, s.zeichen[0], 3, s.ton, 'rohr'), n = 7, kl = Array.from({ length: n }, (_, i) => symbol(w, s.zeichen[i % s.zeichen.length], 1.05, s.ton)); gr.add(sockel(w, s.ton, 1.7), o, ...kl);
    return (u, t, st) => { const f = feder((u + 0.2) / 0.5); o.position.y = 2.8 + 0.1 * Math.sin(t * 2); o.scale.setScalar(3 * Math.max(0.01, f) * st); o.rotation.y = 0.4 * Math.sin(t * 1.3); kl.forEach((m, i) => { const q = feder((u - 0.05 - i * 0.05) / 0.5), a = i / n * Math.PI * 2 + t * 1.1 * s.dreh; m.position.set(Math.cos(a) * 3.1 * q, 2.7 + 1.0 * Math.sin(a + 0.6), Math.sin(a) * 2.4 * q); m.rotation.y = Math.sin(t * 2 + i) * 0.7; m.scale.setScalar(1.05 * Math.max(0.01, q)); }); };
  },
  regen(s, w, gr) { // viele fallen auf den Boden und springen
    const o = symbol(w, s.zeichen[0], 3.1, s.ton, 'rohr'), n = 12, kl = Array.from({ length: n }, (_, i) => symbol(w, s.zeichen[i % s.zeichen.length], 0.8 + 0.4 * streu(i), s.ton)); gr.add(o, ...kl);
    return (u, t, st) => { o.position.y = 2.7 + 0.1 * Math.sin(t * 2.4); o.scale.setScalar(3.1 * Math.max(0.01, feder((u + 0.2) / 0.5)) * st); o.rotation.y = s.dreh * 0.5 * Math.sin(t * 1.4);
      kl.forEach((m, i) => { const v = u - 0.1 - i * 0.07, tief = m.userData.gr / 2, x = (streu(i + 40) - 0.5) * 7.4, z = (streu(i + 70) - 0.62) * 6, fall = 0.62; let y = 12; if (v > 0) { if (v < fall) y = tief + 10 * (1 - (v / fall) ** 2); else { const q = (v - fall) / 0.45, h = 1.5 * 0.4 ** Math.floor(q); y = tief + (q < 3 ? h * 4 * (q % 1) * (1 - q % 1) : 0); } } m.visible = v > 0; m.position.set(x, y, z); m.rotation.set(0, i + Math.min(v, 1.6) * 3 * (i % 2 ? 1 : -1), 0.3 * Math.sin(i * 7)); }); };
  },
  kette(s, w, gr) { // weiße Kacheln fahren wie auf einem Band herein, darunter steht ihr Name
    const e = s.zeichen.slice(0, 3), n = e.length, b = n > 2 ? 1.75 : 2.4, kn = e.map((z, i) => { const g = new T.Group(), k = symbol(w, z, b, s.ton), fuss = sockel(w, s.ton, b * 0.46, 0.16); fuss.position.y = -b * 0.5 - 0.2; const name = s.namen[i], p = !name ? new T.Group() : plakette(name, s.ton, Math.min(0.42, (b + 0.2 - 0.55) / textBreite(name, 700))); p.position.set(0, -b * 0.5 - 0.72, 0.5); g.add(fuss, k, p); gr.add(g); return { g, k, p }; });
    const wann = i => (n > 1 ? i * Math.min(0.7, (s.ende - s.start) * 0.5 / (n - 1)) : 0); return (u, t) => kn.forEach(({ g, k, p }, i) => { const q = aus((u - wann(i) * 0.5 + 0.2) / 0.7), dran = klemm((u - wann(i)) / 0.2) - klemm((u - wann(i + 1)) / 0.2) * (i < n - 1 ? 1 : 0), m = i - (n - 1) / 2; g.position.set(m * (b + 0.32) + 9 * (1 - q), 3.2 + 0.05 * Math.sin(t * 2 + i), 0.9 * dran); k.rotation.y = -0.18 * Math.sin(t * 1.3 + i * 0.7) - 1.2 * (1 - q); k.scale.setScalar(b * (1 + 0.08 * dran)); p.scale.setScalar(Math.max(0.01, feder((u - wann(i) - 0.1) / 0.35))); });
  },
  gegen(s, w, gr) { // zwei Säulen, die stärkere Seite wächst höher
    const v = { '>': [2.5, 1], '<': [1, 2.5] }[s.bild.zeichen] || [1.4, 1.4], teile = [0, 1].map(i => { const g = new T.Group(), sa = sockel(w, i ? TON[(TON.indexOf(s.ton) + 2) % TON.length] : s.ton, 1.35, 1), o = symbol(w, s.zeichen[i], 2.2, i ? TON[(TON.indexOf(s.ton) + 2) % TON.length] : s.ton); g.add(sa, o); g.position.set(i ? 1.72 : -1.72, 0, i ? -0.4 : 0.4); gr.add(g); return { sa, o, v: v[i] }; });
    return (u, t, st) => teile.forEach(({ sa, o, v: h }, i) => { const p = aus((u - i * 0.35 + 0.1) / 0.6), y = 0.05 + h * p; sa.scale.y = y; o.position.y = y + 1.45 + 0.07 * Math.sin(t * 2 + i); o.scale.setScalar(2.2 * Math.max(0.01, feder((u - i * 0.35 + 0.1) / 0.5)) * st); o.rotation.y = (i ? -1 : 1) * 0.35 + 0.15 * Math.sin(t * 1.5); });
  },
  zahl(s, w, gr) {
    const voll = zahlText(s, 1), g1 = Math.min(3.4, 5.3 / textBreite(voll)), breit = textBreite(voll) * g1 + 0.3;
    const c = flaeche(Math.ceil(breit * PX), Math.ceil(g1 * 1.25 * PX)), g = c.getContext('2d'), z = wortKoerper(c, breit, g1 * 1.25, '#ffffff', s.ton[1]), map = z.material.map; gr.add(z, sockel(w, s.ton, 2.2, 0.2)); let alt = '';
    const kl = s.zeichen[0] ? symbol(w, s.zeichen[0], 1.6, s.ton) : null; if (kl) gr.add(kl); const bis = zaehlzeit(s);
    return (u, t, st) => { const p = beide((u + 0.1) / bis), x = zahlText(s, p); if (x !== alt) { alt = x; g.clearRect(0, 0, c.width, c.height); g.font = `900 ${g1 * PX}px ${INTER}`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(x, c.width / 2, g1 * 0.98 * PX); map.needsUpdate = true; } z.position.set(0, 0.35 + g1 * 0.6 + 0.05 * Math.sin(t * 2), 0); z.rotation.y = 0.32 * Math.sin(t * 1.1 + s.nr); z.scale.setScalar(st * (1 + 0.1 * Math.sin(klemm((u - bis) / 0.3) * Math.PI))); if (kl) { kl.position.set(2.1, 4.6 + 0.1 * Math.sin(t * 2.3), -1); kl.rotation.y = 0.5 * Math.sin(t * 1.6); } };
  },
  kurve(s, w, gr) { // Balken wachsen
    const n = 6, runter = faellt(s), m = new T.MeshStandardMaterial({ color: farbe(s.ton[0]), emissive: farbe(s.ton[0]), emissiveIntensity: 0.55, roughness: 0.25 }), geo = new T.BoxGeometry(0.78, 1, 0.78), sp = leucht(s.ton[1]), b = Array.from({ length: n }, (_, i) => { const g = new T.Group(), k = netz(geo, m), d = netz(new T.BoxGeometry(0.8, 0.07, 0.8), sp); g.add(k, d); g.position.x = (i - (n - 1) / 2) * 1.02; gr.add(g); return { k, d, h: 0.7 + 4.1 * ((runter ? n - 1 - i : i) / (n - 1)) ** 1.6 }; });
    const o = s.zeichen[0] ? symbol(w, s.zeichen[0], 1.7, s.ton) : null; if (o) gr.add(o); return (u, t) => { b.forEach(({ k, d, h }, i) => { const y = Math.max(0.02, h * aus((u - i * 0.13) / 0.55)); k.scale.y = y; k.position.y = y / 2; d.position.y = y; }); if (o) { o.position.set(runter ? 1.4 : -1.5, 3.7 + 0.1 * Math.sin(t * 2), 0.4); o.rotation.y = 0.4 * Math.sin(t * 1.5); } gr.rotation.y = -0.3 + 0.12 * u; };
  },
  uhr(s, w, gr) {
    const g = new T.Group(); const metall = new T.MeshStandardMaterial({ color: 0xb9bfca, roughness: 0.18, metalness: 0.9 }), blatt = new T.MeshStandardMaterial({ color: 0xf6eeb4, emissive: 0xf0e08a, emissiveIntensity: 0.35, roughness: 0.5 }); g.add(netz(new T.CylinderGeometry(2.35, 2.35, 0.4, 64), metall).rotateX(Math.PI / 2), netz(new T.CylinderGeometry(2.2, 2.2, 0.42, 64), blatt).rotateX(Math.PI / 2), netz(new T.TorusGeometry(2.3, 0.13, 10, 80), metall, 0, 0, 0.2)); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = netz(new T.BoxGeometry(i % 3 ? 0.07 : 0.13, i % 3 ? 0.26 : 0.46, 0.06), leucht('#23242c'), Math.sin(a) * 1.95, Math.cos(a) * 1.95, 0.24); q.rotation.z = -a; g.add(q); }
    const zeiger = (l, b, f) => { const z = new T.Group(); z.add(netz(new T.BoxGeometry(b, l, 0.08), leucht(f), 0, l / 2 - 0.15, 0)); z.position.z = 0.3; g.add(z); return z; }, gross = zeiger(1.75, 0.13, '#23242c'), klein = zeiger(1.15, 0.19, '#ff6a2a'); gr.add(sockel(w, s.ton), g);
    return (u, t, st) => { g.position.y = 3.1 + 0.06 * Math.sin(t * 2); g.scale.setScalar(Math.max(0.01, feder((u + 0.2) / 0.5)) * st); g.rotation.y = 0.35 * Math.sin(t * 1.1); gross.rotation.z = -u * 5; klein.rotation.z = -u * 5 / 12 - 1; };
  },
  wahl(s, w, gr) { const k = s.wahl.map((text, i) => karte(w, { b: 3, h: 4.3, icon: s.wahlBild[i], text: text[0].toUpperCase() + text.slice(1), ton: TON[i ? 2 : 3], zahl: 'AB'[i] })); gr.add(...k); return (u, t) => k.forEach((x, i) => { const p = aus((u - i * 0.3 + 0.15) / 0.5), v = i ? 1 : -1; x.position.set(v * (1.62 + 5 * (1 - p)), 2.75 + 0.07 * Math.sin(t * 2 + i * 2), 0.2); x.rotation.set(0, -v * 0.24 + v * 0.05 * Math.sin(t * 1.4), 0); }); },
  frage: () => () => {}, leer: () => () => {},
  ton(s, w, gr) { // große Tonspur: Säulen schlagen mit, eine helle Welle läuft hindurch
    const n = 29, lila = new T.MeshStandardMaterial({ color: farbe(s.ton[1]), emissive: farbe(s.ton[0]), emissiveIntensity: 0.7, roughness: 0.3 }), geo = new T.BoxGeometry(0.13, 1, 0.13), b = Array.from({ length: n }, (_, i) => netz(geo, i > 7 && i < 21 ? lila : w.dunkel, (i - (n - 1) / 2) * 0.23, 2.8, 0)); gr.add(...b);
    const form = t => new T.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => new T.Vector3((i - 11.5) * 0.3, 2.8 + 0.85 * Math.sin(i * 0.9 - t * 7) * Math.sin(i / 23 * Math.PI), 0.3))), welle = netz(new T.TubeGeometry(form(0), 96, 0.05, 8), leucht('#8ff6ff')); gr.add(welle);
    const o = symbol(w, s.zeichen[0], 1.5, s.ton); gr.add(o);
    return (u, t) => { b.forEach((m, i) => { const h = (0.3 + 2.6 * Math.sin((i + 1) / (n + 1) * Math.PI) * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + t * 9) * Math.sin(i * 0.6 - t * 4)))) * aus((u - i * 0.012) / 0.35); m.scale.y = Math.max(0.05, h); }); welle.geometry.dispose(); welle.geometry = new T.TubeGeometry(form(t), 96, 0.05, 8); o.position.set(0, 5 + 0.1 * Math.sin(t * 2), 0); o.scale.setScalar(1.5 * Math.max(0.01, feder((u - 0.1) / 0.5))); o.rotation.y = 0.5 * Math.sin(t * 1.5); };
  },
  tasten(s, w, gr) { // jedes Wort ist eine weiße Taste, die auf den Tisch fällt
    const g0 = 0.62, zeilen = [[]]; let br = 0; for (const x of s.woerter) { const b = textBreite(x.wort, 800) * g0 + 0.42; if (br + b > 5.6 && zeilen.at(-1).length) { zeilen.push([]); br = 0; } zeilen.at(-1).push({ x, b }); br += b + 0.1; }
    w.weiss ||= new T.MeshStandardMaterial({ color: 0xf4f5fa, roughness: 0.25, emissive: 0xffffff, emissiveIntensity: 0.12 }); const tasten = [], hoch = g0 * 1.75;
    zeilen.forEach((z, nr) => { const ganz = z.reduce((a, e) => a + e.b + 0.1, -0.1); let x0 = -ganz / 2; for (const e of z) { const c = flaeche(Math.ceil(e.b * PX), Math.ceil(hoch * PX)), g = c.getContext('2d'); g.fillStyle = e.x.betont ? s.ton[1] : '#f7f8fb'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#0b0c12'; g.font = `800 ${g0 * PX}px ${INTER}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e.x.wort, c.width / 2, c.height / 2 + 4); const k = new T.Group(); k.add(netz(new T.BoxGeometry(e.b, hoch, 0.5), w.weiss), netz(new T.PlaneGeometry(e.b * 0.94, hoch * 0.9), new T.MeshBasicMaterial({ map: textur(c) }), 0, 0, 0.256)); const x = x0 + e.b / 2, y = 0.3 + hoch / 2 + (zeilen.length - 1 - nr) * (hoch + 0.16); x0 += e.b + 0.1; k.position.set(x, y, 0); gr.add(k); tasten.push({ k, y, wort: e.x }); } });
    const leiste = netz(new T.BoxGeometry(6.6, 0.2, 1.4), w.dunkel, 0, 0.1, 0), licht = netz(new T.BoxGeometry(6.62, 0.05, 0.05), leucht(s.ton[1]), 0, 0.2, 0.71); gr.add(leiste, licht);
    return (u, t) => { tasten.forEach(({ k, y, wort }, i) => { const q = (t - wort.start + 0.08) / 0.3; k.visible = q > 0; k.position.y = y + 2.4 * (1 - aus(q)); k.rotation.x = -0.9 * (1 - feder(q)); k.position.z = wort.betont ? 0.18 : 0; k.rotation.z = 0.012 * Math.sin(t * 2 + i); }); gr.rotation.y = s.dreh * (0.16 - 0.1 * u); };
  },
  wort(s, w, gr) { // die Wörter selbst stehen als Blöcke auf dem Boden
    const te = setzeTitel(s.woerter, 5.5 * 100, 4.7 * 100, 170), f = 1 / 100, oben = 0.25 + te.hoehe * f, ks = []; te.zeilen.forEach((z, nr) => z.w.forEach(x => { const m = wort3(x.wort, te.gr * f, x.betont ? s.ton[1] : '#ffffff', x.betont ? s.ton[0] : '#6f7890'), g = new T.Group(); m.position.y = 0; g.add(m); g.position.set((x.x + x.b / 2 - z.b / 2) * f, oben - te.gr * f * (0.56 + nr * 1.12) + 0.3, 0); gr.add(g); ks.push({ g, x, y: g.position.y }); }));
    return (u, t) => { ks.forEach(({ g, x, y }, i) => { const q = (t - x.start + 0.08) / 0.32; g.visible = q > 0; const p = aus(q); g.position.y = y + 0.9 * (1 - p); g.position.z = 3 * (1 - p); g.rotation.x = -1.5 * (1 - feder(q)); g.scale.setScalar(x.betont ? 1 + 0.06 * Math.exp(-Math.max(0, t - x.start) * 5) : 1); g.rotation.y = 0.03 * Math.sin(t * 1.6 + i); }); gr.rotation.y = s.dreh * (0.3 - 0.2 * u); };
  },
};
function nein(x, s, u) { if (!x) return; const p = u - Math.max(0.35, (s.stoesse[0] ?? s.start) - s.start); x.visible = p > 0; x.position.set(0, 2.95, 1.5); x.scale.setScalar(p < 0.18 ? 2.4 - 1.4 * aus(p / 0.18) : 1); x.rotation.z = 0.04 * Math.sin(u * 9) * Math.exp(-p * 3); }

// ---------- Welt aufbauen
export async function ladeBuehne(plan) {
  T ||= await import('./lib/three-auswahl-2.min.mjs'); await ladeSchriftComic3d().catch(() => {}); // Schrift auf den gebauten Dingen
 
  const alle = plan.szenen.flatMap(s => [...s.zeichen, ...(s.wahlBild || [])]).filter(Boolean), symbole = await lade3d(alle);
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
  const V = werkstatt(T, lichtsatz(T)), stoffe = new Map(), stoff = (f, { bild, durch = 1 } = {}) => { const k = bild ? null : `${f}|${durch}`; if (k && stoffe.has(k)) return stoffe.get(k); const m = new T.MeshStandardMaterial({ color: f, roughness: 0.32, metalness: 0.05, emissive: farbe(bild ? '#ffffff' : f), emissiveIntensity: 0.18, side: T.DoubleSide, ...(bild ? { map: bild, emissiveMap: bild, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : {}), ...(durch < 1 ? { transparent: true, opacity: durch, depthWrite: false } : {}) }); if (k) stoffe.set(k, m); return m; }; // die gebauten Dinge aus dem Comic, hier ohne Umriss und mit echtem Glanz
  const bau = dinge({ ...V, stoff, glatt: x => x, teil: (form, f, [x, y, z] = [0, 0, 0], gr = 1, { rot, stoff: st } = {}) => { const m = netz(typeof form === 'string' ? V.F[form] : form, st || stoff(f), x, y, z); Array.isArray(gr) ? m.scale.set(...gr) : m.scale.setScalar(gr); if (rot) m.rotation.set(...rot); return m; } }, { de: plan.sprache === 'de' || plan.szenen[0]?.sprache === 'de', bilder: symbole });
  // Jedes Ding ist ein Körper: gebaut, Menschen als 3D-Figur (jede anders), alles andere als glänzende Röhren
  const kk = new Map(), figuren = baukasten(T, { ohneRand: true }), leute = besetzungFuer(plan.saat); let nrM = 0, nrB = 0; welt.lauf = [];
  welt.koerper = (e, ton = TON[0]) => {
    if (gebaut(e)) { const d = bau(e, `#${nrB++}`), f = 1 / Math.max(d.b, d.h), g = new T.Group(); d.g.visible = true; d.g.scale.setScalar(f); d.g.position.set(0, -d.h * f / 2, 0); if (d.g.userData.lauf) welt.lauf.push(d.g.userData.lauf); g.add(d.g); return g; }
    if (MENSCH.test(e)) { const i = nrM++, m = figuren.mensch(leute[i % leute.length]), g = new T.Group(); m.g.scale.multiplyScalar(0.66); m.g.position.y = -0.56; g.add(m.g); const pose = ['steht', 'denkt', 'zeigt', 'wundert', 'jubelt'][(i + plan.saat) % 5]; m.stelle(pose, 0); welt.lauf.push(t => m.stelle(pose, t, { laut: 0.25 + 0.2 * Math.sin(t * 11) })); return g; }
    const k = `${e}${ton[0]}`; if (!kk.has(k)) kk.set(k, alsLinie(e) ? roehren(welt, e, ton) : kachel(welt, e, ton)); return kk.get(k).clone(); };
  // Boden
  const bo = flaeche(256, 256), bg = bo.getContext('2d'), bv = bg.createRadialGradient(128, 128, 20, 128, 128, 128); bv.addColorStop(0, 'rgba(58,64,82,.95)'); bv.addColorStop(0.55, 'rgba(30,34,48,.92)'); bv.addColorStop(1, 'rgba(8,10,18,0)'); bg.fillStyle = bv; bg.fillRect(0, 0, 256, 256); welt.boden = netz(new T.PlaneGeometry(60, 34), new T.MeshBasicMaterial({ map: textur(bo), transparent: true, depthWrite: false })); welt.boden.rotation.x = -Math.PI / 2; vorn.add(welt.boden);
  // Rückwand mit Licht, dazu schwebende Regale. Beides wird klein gemalt und groß gezogen, das ergibt die Unschärfe.
  welt.wand = [0, 1].map(i => { const m = netz(new T.PlaneGeometry(46, 34), new T.MeshBasicMaterial({ map: welt.schein, transparent: true, depthWrite: false, blending: T.AdditiveBlending }), 0, i ? 0.5 : 5.5, -26 - i); if (i) m.scale.set(2.2, 0.42, 1); hinten.add(m); return m; });
  const brett = new T.BoxGeometry(4.4, 0.24, 1.8), leiste = new T.BoxGeometry(4.46, 0.1, 0.06), kiste = new T.BoxGeometry(1, 1, 0.3), schwarz = leucht('#06070c');
  welt.regale = Array.from({ length: 20 }, (_, i) => { const g = new T.Group(), f = farbe(['#38ff9c', '#b56bff', '#ffd23d', '#ff7a2e', '#37c8ff'][i % 5]).multiplyScalar(0.8), matt = f.clone().multiplyScalar(0.35); g.add(netz(brett, schwarz), netz(leiste, leucht(f), 0, -0.02, 0.93)); for (let k = 0; k < 3; k++) { const b = 0.5 + 0.7 * streu(i * 3 + k), h = 0.5 + 0.9 * streu(i * 5 + k), q = netz(kiste, leucht(k === 1 ? matt : ['#0d1019', '#12162a', '#0a0c14'][k]), -1.4 + k * 1.35, 0.12 + h / 2, 0); q.scale.set(b, h, 1); g.add(q); } const n = 0.8 + 0.9 * streu(i + 9); Object.assign(g.userData, { x: i * 5.1, y: 0.9 + 7 * streu(i + 3), z: -11 - 12 * streu(i + 6) }); g.scale.setScalar(n * 0.75); g.rotation.y = 0.6 * (streu(i + 1) - 0.5); hinten.add(g); return g; });
  // Hinter jeder Station ein Arbeitsplatz wie im Studio: Bildschirm, Regalbretter, Lampen, Filmrollen. Er wird klein gemalt und dadurch unscharf.
  hinten.environment = umgebung; hinten.environmentIntensity = 0.6; hinten.add(new T.HemisphereLight(0xffffff, 0x222233, 1.1)); const h2 = new T.DirectionalLight(0xffffff, 1.2); h2.position.set(-3, 8, 8); hinten.add(h2);
  const moebel = (e, x, y, z, gr, dreh = 0) => { const d = bau(e, `h${nrB++}`), f = gr / Math.max(d.b, d.h); d.g.visible = true; d.g.scale.setScalar(f); d.g.position.set(x, y, z); d.g.rotation.y = dreh; if (d.g.userData.lauf) welt.lauf.push(d.g.userData.lauf); hinten.add(d.g); };
  plan.szenen.forEach((s, i) => { const a = (i + plan.saat) % 3, x = s.x, z = s.z, tisch = netz(new T.BoxGeometry(10.5, 0.3, 2.6), welt.dunkel, x, 0.15, z - 6.5); hinten.add(tisch, netz(new T.BoxGeometry(10.5, 0.06, 0.06), leucht(s.ton[1]), x, 0.3, z - 5.17));
    moebel(['🖥️', '📺', '📚'][a], x + [-3.6, 3.5, -3.4][a], 0.3, z - 7.4, [3.2, 3, 2.2][a], [0.35, -0.35, 0.3][a]); moebel(['🎬', '☕', '💡'][a], x + [3.3, -3.6, 3.6][a], 0.3, z - 6.2, [2, 1.2, 1.8][a], -0.3); moebel(['📚', '⏰', '📦'][a], x + [1.2, -0.6, 0.8][a], 0.3, z - 7, 1.3, 0.4);
    moebel(['🌳', '🏆', '🔊'][a], x + [-6.2, 6, 5.8][a], 0.3, z - 8.4, 2.4); });
  // Stationen
  welt.stationen = plan.szenen.map(s => { const g = new T.Group(), tu = BAU[s.art3](s, welt, g), schild = !s.oben && s.nr && s.ansicht === 'ding' ? plakette(s.schild.text, s.ton, Math.min(0.5, 4.2 / textBreite(s.schild.text, 700))) : null; if (schild) g.add(schild); const bewege = (u, t, st) => { tu(u, t, st); if (schild) { const q = feder((t - s.schild.start + 0.05) / 0.4); schild.visible = q > 0.01; schild.scale.setScalar(Math.max(0.01, q)); schild.position.set(0.35 * s.dreh, 1.32, 2.4); schild.rotation.y = -0.14 * s.dreh + 0.04 * Math.sin(t * 1.4); } }, h = new T.Group(); h.add(g); h.position.set(s.x, 0, s.z); vorn.add(h); return { h, bewege }; });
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
  k.position.set(x + Math.sin(win) * d, mische(q.h, w.h, p) + 1.6 * Math.sin(p * Math.PI) + 0.06 * Math.sin(t * 1.3), z + Math.cos(win) * d); k.lookAt(x, 2.95, z); k.rotateZ(-0.1 * Math.sin(p * Math.PI)); k.updateMatrixWorld(); return { a, b, p };
}
const KL = 5; // so viel kleiner wird der Hintergrund gemalt
function bild(g, welt, plan, nr, t, fein = 1) {
  const sz = plan.szenen, { a, b, p } = stelle(welt, plan, nr, t), k = welt.kamera, fa = farbe(a.ton[0]).lerp(farbe(b.ton[0]), p), still = mische(a.ansicht === 'frage' ? 1 : 0, b.ansicht === 'frage' ? 1 : 0, p), hell = 1 - 0.7 * still, schlag = plan.puls?.[Math.min(plan.puls.length - 1, Math.floor(t * 30))] || 0;
  const mx = k.position.x; welt.wand.forEach((m, i) => { m.position.x = mix(mx, a, b, p); m.position.z = -26 - i; m.material.color.copy(fa).multiplyScalar(hell * (i ? 0.7 : 0.85) * (1 + 0.1 * schlag)); });
  for (const r of welt.regale) { const L = 20 * 5.1; let x = r.userData.x + 3 * Math.sin(t * 0.1 + r.userData.x); x = mx + (((x - mx + L / 2) % L) + L) % L - L / 2; r.position.set(x, r.userData.y + 0.3 * Math.sin(t * 0.8 + r.userData.x), r.userData.z); r.visible = hell > 0.5; }
  r3.setViewport(0, 0, W / KL, H / KL); r3.setScissor(0, 0, W / KL, H / KL); r3.setScissorTest(true); r3.setClearColor(0x05060b, 1); r3.clear(); r3.render(welt.hinten, k); g.imageSmoothingQuality = 'high'; g.drawImage(r3.domElement, 0, H - H / KL, W / KL, H / KL, 0, 0, W, H);
  const oben = g.createLinearGradient(0, 0, 0, 760); oben.addColorStop(0, 'rgba(4,5,10,.78)'); oben.addColorStop(0.6, 'rgba(4,5,10,.45)'); oben.addColorStop(1, 'rgba(4,5,10,0)'); g.fillStyle = oben; g.fillRect(0, 0, W, 760);
  for (const f of welt.lauf) f(t);
  welt.staub.position.set(0.5 * Math.sin(t * 0.3), 0.3 * Math.sin(t * 0.5), 0);
  welt.stationen.forEach(({ h, bewege }, i) => { const da = sz[i] === a || sz[i] === b; h.visible = da; if (da) { const s = sz[i], stoss = s.stoesse.reduce((m, z) => Math.max(m, t >= z ? Math.exp(-(t - z) * 6) : 0), 0); bewege(t - s.start, t, 1 + 0.07 * stoss + 0.025 * schlag); } });
  const nah = p > 0.5 ? b : a; welt.kante.forEach((l, i) => { l.color.set(nah.ton[1]); l.position.set(mische(a.x, b.x, p) + (i ? 4.6 : -4.6), 4.5, mische(a.z, b.z, p) - 2.4); }); welt.boden.position.set(k.position.x, 0, -2);
  const ziel = klemm((sz.indexOf(a) + 0.36 + p * 0.55 + 0.45 * klemm((t - a.start) / (a.ende - a.start))) / sz.length, 0, 1), pos = welt.bahn.getPoint(ziel); welt.kopf.position.copy(pos); welt.kopf.quaternion.copy(k.quaternion); const n = Math.floor((ziel - 2.2 / sz.length) * welt.faden[0].userData.seg), ende = Math.floor(ziel * welt.faden[0].userData.seg); welt.faden.forEach(m => m.geometry.setDrawRange(Math.max(0, n) * 36, (ende - Math.max(0, n)) * 36));
  r3.setScissorTest(false); r3.setViewport(0, 0, W * fein, H * fein); r3.setClearColor(0, 0); r3.clear(); welt.boden.visible = false; welt.vorn.scale.y = -1; const schilder = []; welt.vorn.traverseVisible(m => { if (m.userData.schild) schilder.push(m); }); for (const m of schilder) m.visible = false; r3.render(welt.vorn, k); for (const m of schilder) m.visible = true; r3.clearDepth(); // erst das Spiegelbild, darüber der Boden, dann die Dinge selbst
  welt.vorn.scale.y = 1; welt.boden.visible = true; r3.render(welt.vorn, k); g.drawImage(r3.domElement, 0, H - H * fein, W * fein, H * fein, 0, 0, W, H);
  return { a, b, p };
}
const mix = (mx, a, b, p) => mx * 0.75 + mische(a.x, b.x, p) * 0.25;
// Schwarze Schrift auf weißen, abgerundeten Kästen, Zeile für Zeile
function kasten(g, zeilen, y, gr, p) { g.save(); g.font = `700 ${gr}px ${INTER}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const breite = zeilen.map(z => g.measureText(z).width), f = Math.min(1, 960 / (Math.max(...breite) + gr * 0.8)); g.translate(W / 2, y); g.scale(f * (0.96 + 0.04 * p), f * (0.96 + 0.04 * p)); g.fillStyle = '#ffffff'; zeilen.forEach((z, i) => { g.beginPath(); g.roundRect(-breite[i] / 2 - gr * 0.38, i * gr * 1.36, breite[i] + gr * 0.76, gr * 1.42, gr * 0.24); g.fill(); }); g.fillStyle = '#0a0a0c'; zeilen.forEach((z, i) => g.fillText(z, 0, i * gr * 1.36 + gr * 0.74)); g.restore(); }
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
  { const n = Math.min(9, sz.length), akt = Math.min(n - 1, Math.floor(nr * n / sz.length)); if (!sz[nr].schwarz && nr) { g.save(); g.font = `700 34px ${INTER}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; const txt = `${plan.sprache === 'de' || sz[0].sprache === 'de' ? 'Schritt' : 'Step'} ${akt + 1} / ${n}`; g.fillText(txt, 60, 170); const x0 = 80 + g.measureText(txt).width; for (let i = 0; i < n; i++) { g.fillStyle = i < akt ? '#ffffff' : i === akt ? sz[nr].ton[1] : 'rgba(255,255,255,.22)'; g.beginPath(); g.roundRect(x0 + i * 44, 166, 34, 8, 4); g.fill(); } g.restore(); } }
  // Schrift liegt flach darüber: schwarze Tafel, kurzer Titel oben, unten der Satz in weißen Kästen
  for (const [s, sicht] of a === b ? [[a, 1]] : [[a, 1 - klemm(p * 2.6)], [b, klemm(p * 2.6 - 1.4)]]) {
    if (sicht <= 0) continue; g.save();
    if (s.schwarz) { g.globalAlpha = a === b ? 1 : klemm((s === a ? 1 - p : p) * 1.6); g.fillStyle = '#04050a'; g.fillRect(0, 0, W, H); g.globalAlpha = sicht; const y = 850 - s.titel.hoehe / 2; maleTitel(g, s.titel, y, t, { text: '#ffffff', laut: '#ffffff' }); const n = Math.max(3, plan.kapitel), b0 = 40, x0 = W / 2 - n * (b0 + 18) / 2 + 9; for (let i = 0; i < n; i++) { const q = klemm((t - s.start - 0.15 - i * 0.06) / 0.15); g.globalAlpha = sicht * q; g.fillStyle = i <= s.kapitel ? s.ton[1] : '#e9ebf2'; g.fillRect(x0 + i * (b0 + 18), y + s.titel.hoehe + 80, b0, 28); } g.restore(); continue; }
    g.globalAlpha = sicht; if (s.ueber) maleTitel(g, s.ueber, 270, t, { text: '#ffffff', laut: '#ffffff' }, { schatten: 'rgba(0,0,0,.6)' }); g.shadowColor = 'transparent'; if (s.anfang) kasten(g, s.anfang.zeilen.map(z => z.w.map(w => w.wort).join(' ')), 230, s.anfang.gr, 1); const k = s.kasten.findLast(x => t >= x.von - 0.05); if (k) kasten(g, [k.text], 1470, 60, klemm((t - k.von + 0.05) / 0.08)); g.restore();
  }
}

// Sechs Effekte, die jeder Stil benutzen kann. Welcher wann drankommt, entscheidet effektwahl.js.
//   raum   = 3D-Schrift: die Wörter schwingen durch den Raum und fliegen an der Kamera vorbei (Fragen, Gedanken)
//   licht  = Lichtfunken schreiben den Satz, die Schrift glüht nach und kühlt ab (lange Sätze)
//   wisch  = die Schrift geht Buchstabe für Buchstabe aus, von links nach rechts (siehe wischWort)
//   kipp   = das ganze Bild schwenkt als gekippte Karte aus der Tiefe heran (Perspektive)
//   ebenen = die Dinge des Satzes liegen als gestapelte Glasebenen im Raum, jede mit ihrem Namen (Aufzählungen, „was steckt drin“)
//   tunnel = Flug durch lauter Karten mit den Bildern des Videos (der große Moment, höchstens einmal)
// Alles hängt nur von der Zeit ab, darum ist jedes Video wiederholbar.
import { W, H, klemm, aus, beide, feder, mische, streu, flaeche } from './bewegung.js';
import { INTER, textBreite, rein, namenZu, setzeTitel, maleTitel } from './grafik.js';
import { linienbild } from './linienbild.js';
import { lage, kamera, bildImRaum, vieleck, anStelle, schriftImRaum, raumBreite } from './raum.js';

const RAUM = '600 #px WvaRaum, Impact, sans-serif', MITTE = 880;
const sechs = f => (f.length === 4 ? `#${[...f.slice(1)].map(z => z + z).join('')}` : f), hex = f => [1, 3, 5].map(i => parseInt(sechs(f).slice(i, i + 2), 16)), rgb = l => `rgb(${l.map(Math.round).join()})`, zu = (f, ziel, p) => rgb(hex(f).map((v, i) => mische(v, hex(ziel)[i], p))), mitA = (f, a) => `rgba(${hex(f).join()},${a})`;

let schrift = null;
export const ladeEffekte = plan => (plan.szenen.some(s => s.effekt?.art === 'raum') ? (schrift ||= new FontFace('WvaRaum', `url(${new URL('./lib/oswald-variabel.woff2', import.meta.url).href})`, { weight: '200 700' }).load().then(f => document.fonts.add(f)).catch(e => { schrift = null; throw e; })) : null);

// Leuchtpunkt als fertiges Bild: viel schneller als ein Schatten in jedem Bild
const punkte = new Map();
function schein(g, f, x, y, r, a) {
  if (a <= 0.01) return; if (!punkte.has(f)) { const c = flaeche(128, 128), k = c.getContext('2d'), v = k.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, mitA(f, 1)); v.addColorStop(0.25, mitA(f, 0.5)); v.addColorStop(0.6, mitA(f, 0.12)); v.addColorStop(1, mitA(f, 0)); k.fillStyle = v; k.fillRect(0, 0, 128, 128); if (punkte.size > 40) punkte.clear(); punkte.set(f, c); }
  g.save(); g.globalAlpha *= klemm(a); g.drawImage(punkte.get(f), x - r, y - r, r * 2, r * 2); g.restore();
}

// ---------- raum: 3D-Schrift
// Höchstens drei Wörter gleichzeitig, sonst kann man sie in der Bewegung nicht lesen.
function happen(woerter) {
  const l = []; for (const w of woerter) {
    const text = w.wort.toUpperCase().replace(/[“”„"*]/g, ''), h = l.at(-1); if (!text) continue;
    if (h && !/[.,!?…:]$/.test(h.text) && h.n < 3 && (h.text.length + text.length < 9 || w.start - h.start < 0.42) && h.text.length + text.length < 14 && (h.laut === !!w.betont || h.text.length < 4)) { h.text += ` ${text}`; h.n++; h.laut ||= w.betont; } else l.push({ text, start: w.start, n: 1, laut: !!w.betont });
  }
  return l;
}
// Woher ein Wort kommt, wie es steht und wohin es fliegt. Jeweils { x, y, z, gier, nick, roll }.
const FLUG = [
  [{ x: 420, z: 700, gier: -1.35 }, { gier: -0.68 }, { gier: 0.5, nick: 0.1 }, { x: -520, z: -1050, gier: 1.25 }],
  [{ y: -900, z: 300, nick: 1.35 }, { nick: 0.3, roll: -0.05 }, { nick: -0.3, gier: 0.35, roll: 0.03 }, { y: 760, z: -820, nick: -1.2, roll: 0.3 }],
  [{ x: -300, z: 1300, roll: -1.3, gier: 0.5 }, { roll: -0.2, gier: 0.42 }, { roll: 0.05, gier: -0.46 }, { x: 460, y: -300, z: -1050, roll: 1.1 }],
  [{ x: -560, z: 500, gier: 1.35 }, { gier: 0.6, roll: 0.04 }, { gier: -0.5, roll: -0.03 }, { x: 420, y: 520, z: -980, gier: -1.2, roll: -0.5 }],
  [{ y: 900, z: 500, nick: -1.3, roll: 0.3 }, { nick: -0.28, gier: -0.3 }, { nick: 0.2, gier: 0.48 }, { y: -720, z: -900, nick: 1.1 }],
];
const zwischen = (a, b, p) => { const o = {}; for (const k of ['x', 'y', 'z', 'gier', 'nick', 'roll']) o[k] = mische(a[k] || 0, b[k] || 0, p); return o; };
function raum(g, s, t, f) {
  const l = (s.effekt.happen ||= happen(s.woerter)), kam = kamera({ my: MITTE, tiefe: 950, gier: 0.05 * Math.sin(t * 0.9), nick: 0.04 * Math.cos(t * 0.7), roll: 0.025 * Math.sin(t * 0.6) }), saat = s.nr * 3 + 1, u = t - s.start;
  if (f.dunkel) schein(g, f.glut[2], W / 2, MITTE, 900, 0.34 * klemm(u * 3));
  // Staub in der Tiefe: erst damit sieht man, dass sich der Raum bewegt
  g.save(); g.fillStyle = f.text; for (let i = 0; i < 46; i++) { const z = 1500 - ((streu(i + saat) * 2400 + u * 420) % 2400), p = kam([(streu(i * 3) - 0.5) * 2600, (streu(i * 7 + 2) - 0.5) * 3600, z]); if (!p[2]) continue; g.globalAlpha = 0.34 * klemm(p[2]) * klemm((3 - p[2]) / 2); const r = 3.2 * p[2]; g.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); } g.restore();
  l.forEach((h, i) => {
    const start = h.start - 0.1, ende = l[i + 1] ? l[i + 1].start - 0.24 : Infinity, q = t - start, weg = (t - ende) / 0.46; if (q <= 0 || weg >= 1) return;
    const [von, a, b, hin] = FLUG[(i + saat) % FLUG.length], dauer = Math.max(0.5, Math.min(1.6, (l[i + 1]?.start ?? s.ende) - h.start)), letztes = i === l.length - 1;
    let o = zwischen(a, b, letztes ? 1 - 0.75 * Math.exp(-q * 2.2) : klemm(q / dauer)); if (q < 0.36) o = zwischen(von, o, aus(q / 0.36)); if (weg > 0) { const p = klemm(weg) ** 2.1; o = zwischen(o, hin, p); }
    const br = raumBreite(h.text, RAUM), gr = Math.min(560, 800 / br), kreis = (i + saat) % 3 === 2 && h.text.length > 5; o.z = (o.z || 0) - (letztes ? 60 * klemm(q / 1.5) : 0);
    // Die Buchstaben kommen nacheinander, der letzte Buchstabe schwingt am längsten nach
    const jeder = (k, n) => { const p = klemm(q / 0.3 - (k / Math.max(1, n - 1)) * 0.55), r = weg > 0 ? klemm(weg) ** 2 : 0, d = streu(k + i * 5 + saat) - 0.5; return { z: 520 * (1 - aus(p)) + r * d * 700, y: r * d * 420, roll: (1 - aus(p)) * 0.3 + r * d * 1.5, a: klemm(p * 3) }; };
    g.save(); if (h.laut && f.dunkel && weg <= 0) schein(g, f.glut[1], W / 2, MITTE, 620, 0.5 * klemm(q * 4) * Math.exp(-q * 0.8));
    schriftImRaum(g, h.text, gr, RAUM, lage(o), kam, { farbe: f.text, a: weg > 0 ? 0.55 * (1 - klemm(weg * 1.25)) ** 1.4 : 1, // was geht, wird sofort blass, damit das neue Wort lesbar bleibt
       bogen: kreis ? 0.9 : 0, jeder }); g.restore();
  });
}

// ---------- licht: Funken schreiben den Satz
function setzeZeilen(woerter, bMax, hMax, max) {
  for (let gr = max; ; gr -= 3) {
    const zeilen = [{ w: [], b: 0 }]; for (const w of woerter) { const b = textBreite(w.wort, 700) * gr; let z = zeilen.at(-1); if (z.w.length && z.b + 0.27 * gr + b > bMax) zeilen.push(z = { w: [], b: 0 }); const x = z.w.length ? z.b + 0.27 * gr : 0; z.w.push({ wort: w.wort, start: w.start, betont: w.betont, x, b }); z.b = x + b; }
    if (gr <= 46 || (zeilen.length * gr * 1.34 <= hMax && zeilen.every(z => z.b <= bMax))) return { zeilen, gr, hoehe: zeilen.length * gr * 1.34 };
  }
}
const kurve = (a, b, p, bauch) => { const mx = (a[0] + b[0]) / 2 + bauch[0], my = (a[1] + b[1]) / 2 + bauch[1], q = 1 - p; return [q * q * a[0] + 2 * q * p * mx + p * p * b[0], q * q * a[1] + 2 * q * p * my + p * p * b[1]]; };
function schweif(g, ort, t, f, dick, a = 1, n = 20, takt = 0.013) { // Kopf hell, nach hinten dünner und dunkler
  if (a <= 0) return; g.save(); g.lineCap = 'round'; if (f.dunkel) g.globalCompositeOperation = 'lighter'; let v = ort(t); if (!v) { g.restore(); return; }
  for (let i = 1; i < n; i++) { const o = ort(t - i * takt); if (!o) break; const p = 1 - i / n; g.globalAlpha = a * p * 0.9; g.strokeStyle = p > 0.72 ? f.glut[0] : p > 0.38 ? f.glut[1] : f.glut[2]; g.lineWidth = Math.max(1, dick * p); g.beginPath(); g.moveTo(...v); g.lineTo(...o); g.stroke(); if (i % 4 === 1) schein(g, f.glut[1], ...o, dick * 5 * p, 0.55 * a * p); v = o; }
  const k = ort(t); schein(g, f.glut[1], ...k, dick * 9, 0.9 * a); schein(g, f.glut[0], ...k, dick * 3.2, a); g.restore();
}
function licht(g, s, t, f) {
  const e = s.effekt; e.satz ||= setzeZeilen(s.woerter, 880, 860, 118); const { zeilen, gr, hoehe } = e.satz, y0 = MITTE - hoehe / 2, u = t - s.start, d = s.ende - s.start, alle = (e.alle ||= zeilen.flatMap((z, nr) => z.w.map(w => ({ ...w, nr }))));
  const links = (W - 880) / 2, ort = w => [links + w.x, y0 + (w.nr + 0.5) * gr * 1.34], letztes = alle.at(-1).start + 0.3;
  // Rotes Glühen am Boden, das langsam wandert
  if (f.dunkel) { schein(g, f.glut[2], W * (0.35 + 0.12 * Math.sin(t * 0.8)), H * 0.98, 980, 0.55 * klemm(u * 2)); schein(g, f.glut[2], W * (0.85 + 0.1 * Math.cos(t * 0.6)), H * 0.92, 700, 0.42 * klemm(u * 2)); }
  g.save(); const z = 1.09 - 0.09 * beide(u / Math.max(1, d * 0.75)); g.translate(W / 2, MITTE); g.scale(z, z); g.translate(-W / 2, -MITTE);
  g.font = `700 ${gr}px ${INTER}`; g.textAlign = 'left'; g.textBaseline = 'middle';
  if (!e.glut) { // die glühende Fassung jeder Zeile liegt fertig bereit, halb so groß und weich
    e.glut = zeilen.map(z => { const c = flaeche(W / 2, Math.ceil(gr * 0.9)), k = c.getContext('2d'); k.scale(0.5, 0.5); k.font = g.font; k.textBaseline = 'middle'; k.translate(links, gr * 0.9); for (const [farbe, weich] of [[f.glut[2], gr * 0.2], [f.glut[1], gr * 0.1], [f.glut[0], 3]]) { k.filter = `blur(${weich / 2}px)`; k.fillStyle = farbe; for (const w of z.w) k.fillText(w.wort, w.x, 0); } return c; });
  }
  for (const w of alle) {
    const q = t - w.start + 0.05; if (q <= 0) continue; const [x, y] = ort(w), p = klemm(q / 0.2), hitze = Math.exp(-Math.max(0, q - 0.16) / 0.42);
    g.save(); if (p < 1) { g.beginPath(); g.rect(x - 30, y - gr, 30 + (w.b + 12) * p, gr * 2); g.clip(); }
    g.save(); g.globalAlpha *= 1 - hitze * 0.75; g.fillStyle = w.betont ? f.laut : f.text; g.fillText(w.wort, x, y); g.restore();
    if (hitze > 0.02) { g.globalAlpha *= hitze; if (f.dunkel) g.globalCompositeOperation = 'lighter'; const c = e.glut[w.nr], r = 24; g.drawImage(c, (x - r) / 2, 0, (w.b + 2 * r) / 2, c.height, x - r, y - gr * 0.9, w.b + 2 * r, c.height * 2); }
    g.restore();
  }
  // Der Schreiber: fliegt im Bogen herein, läuft die Wörter entlang und springt im Bogen in die nächste Zeile
  const kopf = zeit => {
    const a = alle[0], ein = a.start - 0.05; if (zeit < ein) { const p = 1 - (ein - zeit) / 0.45; return p < 0 ? null : kurve([W * 1.05, y0 - 700], ort(a), p, [260, 420]); }
    let i = alle.findLastIndex(w => zeit >= w.start - 0.05); const w = alle[i], n = alle[i + 1], [x, y] = ort(w), p = (zeit - w.start + 0.05) / 0.2; if (p < 1) return [x + w.b * p, y + gr * 0.36 * Math.sin(p * 9)];
    if (!n) { const q = (zeit - w.start - 0.15) / 0.5; return q > 1 ? null : kurve([x + w.b, y], [W * 1.12, y + 620], q, [220, -260]); }
    const q = klemm((zeit - w.start - 0.15) / Math.max(0.02, n.start - w.start - 0.2)); return kurve([x + w.b, y], ort(n), beide(q), n.nr > w.nr ? [120, 90] : [0, -gr * 0.5]);
  };
  schweif(g, kopf, t, f, 13);
  // Freie Funken am Anfang, die sich umkreisen, bevor der Satz steht
  for (let i = 0; i < 4; i++) { const w = i * 1.7 + s.nr, weg = zeit => { const q = (zeit - s.start - 0.04 * i) / 1.15; if (q < 0) return null; const r = mische(720, 180, beide(q)); return [W / 2 + Math.cos(w + q * 5.2) * r, MITTE + Math.sin(w * 1.3 + q * 4.4) * r * 1.1 - 200 * q]; }; schweif(g, weg, t, f, 8, klemm(2.4 - (u - 0.04 * i) * 2.4), 16); }
  if (t > letztes) { const q = (t - letztes) / 0.5; schein(g, f.glut[1], W / 2, MITTE, 760, 0.16 * Math.sin(klemm(q) * Math.PI)); }
  g.restore();
}

// ---------- wisch: ein einzelnes Wort verschwindet Buchstabe für Buchstabe. Gibt false zurück, solange es noch ganz da steht.
// w.weg = Zeitpunkt, an dem der erste Buchstabe ausgeht. (x, y) = linkes Ende der Grundlinie, Schrift und Farbe sind schon eingestellt.
export const WISCH = { je: 0.035, dauer: 0.26 };
export function wischWort(g, w, t, x, y, text = w.wort) {
  if (!w.weg || t < w.weg) return false; const u = t - w.weg, a = g.globalAlpha, l = [...text]; let vor = 0; g.save();
  l.forEach((z, i) => { const p = klemm((u - i * WISCH.je) / WISCH.dauer), b = g.measureText(l.slice(0, i + 1).join('')).width; if (p < 1) { g.globalAlpha = a * (1 - p) ** 1.4; g.save(); g.translate(x + vor + 26 * p, y); if (p > 0) { g.shadowColor = typeof g.fillStyle === 'string' ? g.fillStyle : '#ffffff'; g.shadowBlur = 40 * p; } g.fillText(z, 0, 0); g.restore(); } vor = b; });
  g.restore(); return true;
}

// ---------- ebenen: gestapelte Glasplatten mit Namen
function ebenen(g, s, t, f) {
  const e = s.effekt, u = t - s.start, d = s.ende - s.start; e.namen ||= namenZu(s, 4); const n = Math.min(4, s.zeichen.length), auf = beide((u - 0.12) / 0.7), platz = 400 / Math.max(2, n), hub = mische(30, n > 3 ? 250 : 300, auf), b = 500, h = 500;
  const kam = kamera({ mx: 362, my: MITTE + 190, tiefe: 3400 }), nick = mische(0.25, 1.02, auf), roll = -0.66 - 0.1 * klemm(u / d) + 0.03 * Math.sin(t);
  // Die Platten liegen flach und sind nach oben gestapelt: erst in der Ebene drehen, dann nach hinten kippen
  const platte = i => { const y = ((n - 1) / 2 - i) * hub; const l = lage({ nick, y: y }); return p => l([p[0] * Math.cos(roll) - p[1] * Math.sin(roll), p[0] * Math.sin(roll) + p[1] * Math.cos(roll), p[2] || 0]); };
  if (f.titel) f.titel(g, t); else { e.titel ||= setzeTitel(s.woerter, 920, 250, 92, 900); maleTitel(g, e.titel, f.oben || 190, t, { text: f.text, laut: f.laut }, { art: 'steig' }); }
  // Ein langer Titel braucht Platz: dann rückt der ganze Stapel darunter und wird etwas kleiner
  if (e.eng === undefined) { const unten = (f.titelUnten || (f.oben || 190) + (e.titel?.hoehe || 0)) + 36, rand = [0, n - 1].flatMap(i => { const l = lage({ nick: 1.02, y: ((n - 1) / 2 - i) * (n > 3 ? 250 : 300) }), c = Math.cos(-0.72), si = Math.sin(-0.72); return [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, y]) => kam(l([x * b / 2 * c - y * h / 2 * si, x * b / 2 * si + y * h / 2 * c, 0]))[1]); }), oben = Math.min(...rand), tief = Math.max(...rand), neu = Math.max(oben, unten), ende = Math.max(tief, Math.min(1560, tief + neu - oben)); e.eng = neu > oben ? { k: Math.min(1, (ende - neu) / (tief - oben)), oben, neu } : null; }
  g.save(); if (e.eng) { g.translate(362, e.eng.neu); g.scale(e.eng.k, e.eng.k); g.translate(-362, -e.eng.oben); }
  if (f.dunkel) schein(g, f.glut[2], 390, MITTE + 190, 760, 0.4 * auf);
  for (let i = 0; i < n; i++) {
    const wo = platte(i), p = aus((u - i * 0.1) / 0.4), start = s.woerter.find(w => e.namen[i] && rein(w.wort).toLowerCase() === e.namen[i].toLowerCase())?.start ?? s.start + 0.3 + i * d * 0.16, an = aus((t - start + 0.05) / 0.35); if (p <= 0) continue;
    g.save(); g.globalAlpha *= p; const r = 44, ecke = []; for (const [x, y, w0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= 4; k++) { const w = (w0 + k / 4) * Math.PI / 2; ecke.push([x * (b / 2 - r) + Math.cos(w) * r, y * (h / 2 - r) + Math.sin(w) * r, 0]); }
    if (vieleck(g, ecke, wo, kam)) { g.fillStyle = f.dunkel ? mitA(f.lautHex, 0.1 + 0.32 * an) : mitA(f.lautHex, 0.1 + 0.6 * an); g.fill(); g.strokeStyle = an > 0.5 ? f.laut : f.text; g.lineWidth = 3 + 3 * an; g.stroke(); }
    g.save(); g.globalAlpha *= 0.35; g.fillStyle = f.text; for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) { const q = kam(wo([x * 74, y * 74, 0])); g.fillRect(q[0] - 1.5, q[1] - 1.5, 3, 3); } g.restore();
    anStelle(g, [0, 0, 0], wo, kam, k => { (f.bild || linienbild)(k, s.zeichen[i], 0, 0, 350, { farbe: f.dunkel ? '#ffffff' : f.text, dicke: 17, p: mische(0.25, 1, an) }); });
    // Name am Rand mit Führungslinie
    const rand = kam(wo([b / 2, -h / 2, 0])), re = Math.max(...ecke.map(q => kam(wo(q))[0])), ry = kam(wo(ecke.reduce((m, q) => (kam(wo(q))[0] > kam(wo(m))[0] ? q : m))))[1]; const name = e.namen[i]; if (name && an > 0 && rand[2]) {
      const x2 = re + 40, text = name.toUpperCase(), sg = Math.min(52, (W - 40 - x2 - 14) / Math.max(1, textBreite(text, 900) + 0.06 * text.length)); g.strokeStyle = f.text; g.lineWidth = 3; g.beginPath(); g.moveTo(re + 10, ry); g.lineTo(mische(re + 10, x2, an), ry); g.stroke(); g.globalAlpha *= an; g.fillStyle = f.text; g.font = `900 ${sg}px ${INTER}`; if ('letterSpacing' in g) g.letterSpacing = `${sg * 0.06}px`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, x2 + 14 + 20 * (1 - an), ry + 2);
    }
    g.restore();
  }
  g.restore();
}

// ---------- tunnel: die Kamera fliegt durch lauter Karten mit den Bildern des Videos, in der Mitte steht der Satz
function tunnel(g, s, t, f) {
  const u = t - s.start, d = s.ende - s.start, kam = kamera({ my: MITTE, tiefe: 1050, roll: 0.12 * Math.sin(u * 0.9 + s.nr), gier: 0.1 * Math.sin(u * 0.7), nick: 0.06 * Math.cos(u * 0.8) }), alle = s.effekt.alle?.length ? s.effekt.alle : s.zeichen, weg = 2300 * (1 - aus(u / 0.8)) - 900 * u - 1100 * beide((u - d + 0.5) / 0.5), liste = [];
  if (!f.dunkel) { g.fillStyle = '#08080d'; g.fillRect(0, 0, W, H); } schein(g, f.glut[2], W / 2, MITTE, 1000, 0.5 * klemm(u * 3));
  for (let i = 0; i < 48; i++) { // acht Karten je Ring, die Ringe liegen hintereinander und kehren wieder
    const ring = Math.floor(i / 8), w = (i % 8 + (ring % 2) * 0.5) / 8 * Math.PI * 2, tief = 4200, z = ((ring * 700 + streu(i) * 180 + weg) % tief + tief) % tief - 700; liste.push({ i, z, x: Math.cos(w) * 760, y: Math.sin(w) * 900 + Math.sign(Math.sin(w) + 1e-6) * 260, // die Mitte bleibt frei für die Schrift
      gier: Math.cos(w) * 0.75, nick: -Math.sin(w) * 0.6 });
  }
  for (const k of liste.sort((a, b) => b.z - a.z)) {
    const wo = lage(k), n = kam(wo([0, 0, 0])); if (!n[2] || n[2] > 3.4) continue; const a = klemm(u * 4) * klemm((3500 - k.z) / 1500) * klemm((3.4 - n[2]) / 1.2), art = k.i % 4, b = 210, h = 150, farbe = art % 2 ? '#f3f5f9' : '#20222e', ecke = []; if (a < 0.02) continue;
    for (const [x, y, w0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let j = 0; j <= 3; j++) { const w = (w0 + j / 3) * Math.PI / 2; ecke.push([x * (b - 30) + Math.cos(w) * 30, y * (h - 30) + Math.sin(w) * 30, 0]); }
    g.save(); g.globalAlpha *= a; if (vieleck(g, ecke, wo, kam)) { g.fillStyle = farbe; g.fill(); if (n[2] > 0.35) anStelle(g, [0, 0, 0], wo, kam, m => (f.bild || linienbild)(m, alle[k.i % alle.length], 0, 0, 190, { farbe: art === 2 ? '#ffffff' : f.lautHex, dicke: 13 })); } g.restore();
  }
  // Dunkler Schleier hinter der Schrift, sonst kämpft sie mit den Karten
  schein(g, '#000000', W / 2, MITTE, 1050, 0.85 * klemm(u * 3)); schein(g, '#000000', W / 2, MITTE, 760, 0.85 * klemm(u * 3)); schein(g, '#000000', W * 0.25, MITTE, 560, 0.6 * klemm(u * 3)); schein(g, '#000000', W * 0.75, MITTE, 560, 0.6 * klemm(u * 3));
  if (f.mitte) { f.mitte(g, t); return; } const e = s.effekt; e.titel ||= setzeTitel(s.woerter, 900, 760, 170, 900); maleTitel(g, e.titel, MITTE - e.titel.hoehe / 2, t, { text: '#ffffff', laut: f.laut }, { art: 'steig' });
}

// ---------- kipp: das ganze Bild als Karte im Raum
let karte = null;
const SCHWENK = [[1.05, 0.12, 0.06], [-1.05, 0.1, -0.06], [0.25, -1.0, 0.1], [-0.35, 0.95, -0.12]];
function kipp(g, s, t, f, male) {
  const u = t - s.start, d = Math.max(0.8, s.ende - s.start), [gier, nick, roll] = SCHWENK[(s.nr + (s.effekt.saat || 0)) % 4], p = aus(u / 0.75), schwing = 1 - p, spaet = beide((u - d * 0.55) / (d * 0.45));
  const o = { gier: mische(gier, gier * 0.36, p) - gier * 0.62 * spaet, nick: mische(nick, nick * 0.3, p) - nick * 0.5 * spaet, roll: mische(roll * 2.4, roll * 0.5, p), z: 1500 * schwing ** 1.6 - (f.blatt ? 0 : -60 + 60 * spaet), y: 24 * Math.sin(t * 1.4), x: 60 * Math.sin(gier) * schwing };
  if (!karte) karte = flaeche(W, H); const k = karte.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, W, H);
  const kam = kamera({ tiefe: 1500 }); // Stile mit eigenem Hintergrund zeigen eine runde Karte, die anderen schweben frei
  if (f.blatt) { const gr = 0.8, ab = 130, schnitt = H - 2 * ab, r = 60; k.save(); k.beginPath(); k.roundRect(0, ab, W, schnitt, r); k.clip(); male(k); k.restore();
    const wo = lage(o), ecke = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [x * W * gr / 2, y * schnitt * gr / 2, 0]); g.fillStyle = f.hinten; g.fillRect(0, 0, W, H); streifen(g, t, f);
    for (const [v, a] of [[70, 0.1], [40, 0.14], [18, 0.2]]) { g.save(); g.translate(-Math.sin(o.gier) * v, v); g.globalAlpha *= a * p; g.fillStyle = '#000'; if (vieleck(g, ecke, wo, kam)) g.fill(); g.restore(); }
    bildImRaum(g, karte, W * gr, H * gr, wo, kam); return; }
  male(k); bildImRaum(g, karte, W * 0.95, H * 0.95, lage(o), kam);
}
const streifen = (g, t, f) => { g.save(); g.globalAlpha *= 0.12; g.fillStyle = f.streif; g.translate(W / 2, H / 2); g.rotate(-0.42); for (let i = -7; i < 8; i++) g.fillRect(-1500, i * 260 + (t * 60) % 260, 3000, 90); g.restore(); };

const GANZ = { raum, licht, ebenen, tunnel };
// true = die Szene ist damit fertig gemalt. male(k) malt die Szene so, wie der Stil sie sonst malt.
export function maleEffekt(g, s, t, f, male) {
  const art = s.effekt?.art; if (!art || art === 'wisch' || s.effekt.aus) return false;
  if (art === 'kipp') { s.effekt.aus = true; try { kipp(g, s, t, f, male); } finally { s.effekt.aus = false; } return true; }
  if (f.grund) f.grund(g, t); g.save(); GANZ[art](g, s, t, f); g.restore(); return true;
}

// Farben eines Stils für die Effekte: Schrift, wichtiges Wort, Seiten der 3D-Schrift und drei Stufen Glut
export const effektFarben = ({ text = '#ffffff', laut, dunkel = true, glut, ...mehr }) => ({ text, laut, lautHex: laut, dunkel, glut: glut || (dunkel ? [zu2(laut, '#ffffff', 0.75), zu2(laut, '#ffffff', 0.15), zu2(laut, '#000000', 0.25)] : [laut, laut, laut]), tief: dunkel ? zu(text, zu2(laut, '#000000', 0.45), 0.72) : zu(text, '#ffffff', 0.45), tiefLaut: zu(laut, dunkel ? '#000000' : '#ffffff', 0.5), ...mehr });
function zu2(f, ziel, p) { return `#${hex(f).map((v, i) => Math.round(mische(v, hex(ziel)[i], p)).toString(16).padStart(2, '0')).join('')}`; }

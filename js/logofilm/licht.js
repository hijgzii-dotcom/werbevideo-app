// Look „Licht“: Neonstriche auf Schwarz, gebaut nach dem Vorbild-Video des Nutzers.
// 1. Logo und Name erscheinen, zwei Lichtringe ziehen sich drumherum. 2. Jeder Buchstabe wird zu einem Lichtstrich und fliegt los.
// 3. Die Striche ziehen einen Text auf, Zeile für Zeile. 4. Der Name bleibt stehen, das Wort daneben rollt weiter, darunter zwei Zeilen.
import { W, H, MX, klemm, mische, aus, sanft, expo, zufall, flaeche, rgb, rgba, heller, breite, lesbar } from './basis.js';

const K = 4, MY = 880; // K: Licht wird viertelgroß gemalt und weich hochgezogen
const schrift = (gr, dick = 500) => `${dick} ${gr}px LfSerif, Georgia, serif`;
export const schriften = ['LfSerif'];
// Dunkle Farben leuchten nicht, ein dunkles Logo sieht man auf Schwarz nicht: Die Farben werden heller, das Logo bekommt eine Kachel
export const vorbereiten = plan => { plan.s = { ...plan.s, farben: plan.s.farben.map(c => lesbar(c, '#000000', 4)) }; if (plan.logo && plan.art.dunkel > 0.45 && plan.art.hell < 0.35) { const c = flaeche(600, 600), g = c.getContext('2d'), l = plan.logo, f = 400 / Math.max(l.width, l.height); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(0, 0, 600, 600, 150); g.fill(); g.drawImage(l, 300 - l.width * f / 2, 300 - l.height * f / 2, l.width * f, l.height * f); plan.logo = c; } };
export function plane(plan) {
  const { s, logo, z: Z } = plan;
  // Szene 1: Logo links, Name rechts, zusammen mittig. Jeder Buchstabe bekommt seinen Platz, mit den echten Abständen der Schrift
  let gr = 190; while (gr > 60 && breite(s.name, schrift(gr)) + (logo ? gr * 1.3 : 0) > 800) gr -= 4;
  const lh = gr * 1.02, lb = logo ? lh * logo.width / logo.height : 0, luecke = logo ? gr * 0.24 : 0, ganz = lb + luecke + breite(s.name, schrift(gr)), x0 = MX - ganz / 2, zeichen = [];
  if (logo) zeichen.push({ logo: 1, x: x0, b: lb, mitte: x0 + lb / 2 });
  [...s.name].forEach((c, i) => { if (c.trim()) { const x = x0 + lb + luecke + breite(s.name.slice(0, i), schrift(gr)), b = breite(c, schrift(gr)); zeichen.push({ c, x, b, mitte: x + b / 2 }); } });
  // Szene 3: Jeder Satz ist ein kleiner Absatz, so groß wie möglich. Bis zum ersten Komma steht das Wichtige, das bleibt hell, der Rest wird grauer
  const umbruch = (z, gr, max) => { const l = ['']; for (const w of z.split(' ')) { const neu = l.at(-1) ? `${l.at(-1)} ${w}` : w; if (l.at(-1) && breite(neu, schrift(gr, 450)) > max) l.push(w); else l[l.length - 1] = neu; } return l; };
  const satz = gr => s.zeilen.map(z => { const n = umbruch(z, gr, 890).length; let b = 890; if (n > 1) while (b > 300 && umbruch(z, gr, b - 20).length === n) b -= 20; return umbruch(z, gr, b); }), hoch = (l, gr) => l.flat().length * gr * 1.3 + (l.length - 1) * gr * 0.62;
  let zg = 84; while (zg > 34 && (hoch(satz(zg), zg) > 1010 || Math.max(...satz(zg).flat().map(z => breite(z, schrift(zg, 450)))) > 900)) zg -= 1;
  const saetze = satz(zg), zh = zg * 1.3, zy = MY - 60 - hoch(saetze, zg) / 2 + zg * 0.9, zeilen = []; let yy = zy;
  saetze.forEach((l, i) => { let hell = s.zeilen[i].indexOf(','); hell = hell < 0 ? 999 : hell + 1; for (const z of l) { const h = Math.max(0, Math.min(z.length, hell)); zeilen.push({ z, h: z.slice(0, h), g: z.slice(h), hb: breite(z.slice(0, h), schrift(zg, 450)), b: breite(z, schrift(zg, 450)), y: yy }); hell -= z.length + 1; yy += zh; } yy += zg * 0.62; });
  const zx = (W - Math.max(...zeilen.map(z => z.b))) / 2;
  // Szene 4: Der Name steht fest, daneben ist Platz für das längste Wort
  const endname = plan.endname; let eg = 150; while (eg > 50 && breite(`${endname} `, schrift(eg)) + Math.max(...s.worte.map(w => breite(w, schrift(eg, 600)))) > 940) eg -= 2;
  const nb = breite(`${endname} `, schrift(eg)), wb = s.worte.map(w => breite(w, schrift(eg, 600)));
  // Flugbahnen: jeder Strich startet an seinem Buchstaben, kreist durchs Bild und taucht oben links in den Text ein
  const striche = zeichen.map((z, i) => { const r = n => zufall(i * 9 + n), seite = i % 2 ? 1 : -1, start = Z.los + i * (0.62 / zeichen.length), ziel = [zx + 40 + r(1) * 300, zy - 20 + r(2) * zh * 1.5];
    return { von: start, bis: Z.text + 0.16 + 0.05 * i, farbe: s.farben[i % 2], pk: [[z.mitte, MY], [z.mitte + seite * 60, MY - 190 - r(3) * 140], [MX + seite * (330 + r(4) * 170), MY - 330 + r(5) * 420], [MX - seite * (120 + r(6) * 260), MY + 230 + r(7) * 260], [MX - seite * (380 + r(8) * 90), MY - 60 - r(3) * 420], ziel] }; });
  Object.assign(plan, { gr, lh, zeichen, zg, zeilen, zx, zh, zy, eg, nb, wb, striche, licht: flaeche(W / K, H / K), welle: flaeche(W / K, H / K), korn: kornbild() });
}
// Feines Korn gegen Streifen in dunklen Verläufen
function kornbild() { const c = flaeche(256, 256), g = c.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = Math.floor(zufall(i) * 9); d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0); return c; }

// ---------- Licht
const bahn = (pk, u) => { const n = pk.length - 1, x = klemm(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, [a, b, c, d] = [pk[Math.max(0, i - 1)], pk[i], pk[i + 1], pk[Math.min(n, i + 2)]]; return [0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3)); };
// Ein Ring, der sich zeichnet: eine Sichel aus einem Stück, zum Anfang und Ende hin dünn und durchsichtig
function ring(g, x, y, r, a, bis, farbe, dick, sicht) {
  const spanne = Math.min(bis - a, Math.PI * 1.98), n = 72; if (spanne <= 0.02 || sicht <= 0) return; const v = g.createConicGradient(a, x, y), form = u => Math.sin(Math.PI * klemm(u)) ** 1.3;
  for (let i = 0; i <= 12; i++) v.addColorStop(klemm(i / 12 * spanne / (2 * Math.PI)), rgba(farbe, form(i / 12) * sicht)); v.addColorStop(Math.min(1, spanne / (2 * Math.PI) + 0.001), rgba(farbe, 0));
  g.fillStyle = v; g.beginPath(); for (let i = 0; i <= n; i++) { const w = a + spanne * i / n, q = r + dick / 2 * (0.2 + 0.8 * form(i / n)); g.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } for (let i = n; i >= 0; i--) { const w = a + spanne * i / n, q = r - dick / 2 * (0.2 + 0.8 * form(i / n)); g.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } g.closePath(); g.fill();
}
// Ein Lichtstrich: vorn dick und fast weiß, hinten läuft er aus
function strich(g, q, t, breit, kern) {
  const u = (t - q.von) / (q.bis - q.von); if (u <= 0 || u > 1.3) return; const n = 30, lang = 0.17 * klemm(u * 4), zu = klemm((1.3 - u) / 0.28), pu = [];
  for (let i = 0; i <= n; i++) { const a = klemm(u - lang * (1 - i / n)); pu.push(bahn(q.pk, sanft(a) * 0.35 + a * 0.65)); }
  const k = pu.at(-1), a = pu[0]; if (Math.hypot(k[0] - a[0], k[1] - a[1]) < 6) return; const v = g.createLinearGradient(...a, ...k); v.addColorStop(0, rgba(q.farbe, 0)); v.addColorStop(0.45, rgba(q.farbe, 0.55 * zu)); v.addColorStop(1, rgba(kern ? heller(q.farbe, 0.82) : q.farbe, zu)); g.fillStyle = v;
  const dicke = i => breit / 2 * (0.06 + 0.94 * (i / n) ** 1.1), rand = d => pu.map((p, i) => { const h = pu[Math.min(n, i + 1)], w = pu[Math.max(0, i - 1)], l = Math.hypot(h[0] - w[0], h[1] - w[1]) || 1; return [p[0] - (h[1] - w[1]) / l * dicke(i) * d, p[1] + (h[0] - w[0]) / l * dicke(i) * d]; });
  const l = rand(1), m = rand(-1).reverse(), w = Math.atan2(l.at(-1)[1] - k[1], l.at(-1)[0] - k[0]); g.beginPath(); for (const p of l) g.lineTo(...p); g.arc(k[0], k[1], breit / 2, w, w - Math.PI, true); for (const p of m) g.lineTo(...p); g.closePath(); g.fill();
}
// Alles, was leuchtet, wird einmal klein gemalt und in zwei Größen weich darübergelegt
function leuchte(g, plan, male, staerke = 1) {
  const c = plan.licht, l = c.getContext('2d'); l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, c.width, c.height); l.setTransform(1 / K, 0, 0, 1 / K, 0, 0); male(l);
  g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingQuality = 'high'; for (const [px, a] of [[9, 0.85], [30, 0.8], [80, 0.55]]) { g.filter = `blur(${px}px)`; g.globalAlpha = a * staerke; g.drawImage(c, 0, 0, W, H); } g.restore();
}
// Die Welle aus Licht am unteren Rand: durchgehend wie Seide, links Farbe 1, rechts Farbe 2, mit einer hellen Falte und einem Schatten darüber
function welle(g, plan, t, hoch) {
  if (hoch <= 0) return; const c = plan.welle, l = c.getContext('2d'), b = c.width, h = c.height, [f1, f2] = plan.s.farben, mitte = `#${rgb(f1).map((v, i) => Math.round((v + rgb(f2)[i]) * 0.26).toString(16).padStart(2, '0')).join('')}`;
  l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.filter = 'none'; l.clearRect(0, 0, b, h); l.setTransform(b, 0, 0, h, 0, 0);
  const huegel = (y, a, v, ph, fuell, px) => { l.filter = `blur(${px}px)`; l.fillStyle = fuell; l.beginPath(); l.moveTo(-0.2, 1.3); for (let i = 0; i <= 36; i++) { const x = -0.2 + i * 0.04; l.lineTo(x, 1 - (y + a * Math.sin(x * 4 + t * v + ph) + a * 0.35 * Math.sin(x * 7.3 - t * v * 1.3 + ph * 2)) * hoch); } l.lineTo(1.24, 1.3); l.closePath(); l.fill(); };
  const quer = (p, a, hell = 0) => { const v = l.createLinearGradient(0, 0, 1, 0), [x, y] = [heller(f1, hell), heller(f2, hell)]; v.addColorStop(0, rgba(x, a)); v.addColorStop(p - 0.2, rgba(x, a * 0.55)); v.addColorStop(p, rgba(mitte, a)); v.addColorStop(p + 0.2, rgba(y, a * 0.6)); v.addColorStop(1, rgba(y, a)); return v; }, p = 0.47 + 0.05 * Math.sin(t * 0.8);
  huegel(0.30, 0.035, 0.8, 0.4, quer(p, 0.5), 9); huegel(0.255, 0.04, -0.7, 2.2, 'rgba(0,0,0,.42)', 14); huegel(0.205, 0.045, 0.9, 1.2, quer(p + 0.04, 0.85), 7); huegel(0.15, 0.04, -0.8, 3.6, 'rgba(0,0,0,.38)', 16); huegel(0.09, 0.05, 0.7, 5, quer(p - 0.03, 1, 0.08), 8); l.filter = 'none';
  g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingQuality = 'high'; g.filter = 'blur(12px)'; g.drawImage(c, -30, 0, W + 60, H + 40); g.restore();
}
const text = (g, t, x, y, gr, farbe, dick = 500) => { g.font = schrift(gr, dick); g.fillStyle = farbe; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(t, x, y); };

// ---------- Ein Bild
export function zeichne(g, t, plan) {
  const { s, z: Z } = plan, [f1, f2] = s.farben; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  if (t > Z.los + 0.5) welle(g, plan, t, 0.72 * aus((t - Z.los - 0.5) / 1.4) + 0.42 * sanft((t - Z.ende) / 0.8));
  if (t < Z.text + 0.1) szene1(g, t, plan, f1, f2);
  if (t > Z.los && t < Z.text + 0.75) { leuchte(g, plan, l => { for (const q of plan.striche) strich(l, q, t, 46, false); }, 1.1); g.save(); g.globalCompositeOperation = 'lighter'; for (const q of plan.striche) strich(g, q, t, 27, true); g.restore(); }
  if (t > Z.text - 0.05 && t < Z.ende + 0.15) szene3(g, t, plan, f1, f2);
  if (t >= Z.ende) szene4(g, t, plan, f1, f2);
  const n = Math.floor(t * 30); g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; for (let y = -(n * 97 % 256); y < H; y += 256) for (let x = -(n * 61 % 256); x < W; x += 256) g.drawImage(plan.korn, x, y); g.restore();
}
function szene1(g, t, plan, f1, f2) {
  const Z = plan.z;
  const fort = 1 - sanft((t - Z.los - 0.25) / 0.6), zoom = 1 + 0.045 * t / 2; g.save(); g.translate(MX, MY); g.scale(zoom, zoom); g.translate(-MX, -MY);
  const ringe = l => { const a = 2.2, u1 = expo((t - Z.ring - 0.1) / 1.5), u2 = expo((t - Z.ring - 0.35) / 1.6), dreh = t * 0.16; ring(l, MX, MY - 6, 500, a + dreh, a + dreh + 4.2 * u1, f1, 30, fort * klemm((t - Z.ring) / 0.3)); ring(l, MX + 20, MY + 60, 730, a - 0.9 + dreh * 0.7, a - 0.9 + dreh * 0.7 + 4.6 * u2, f2, 46, fort * klemm((t - Z.ring - 0.2) / 0.3)); };
  leuchte(g, plan, ringe, 1.15); g.save(); g.filter = 'blur(7px)'; g.globalAlpha = 0.85; ringe(g); g.restore(); // weich wie Licht, nicht wie ein gezeichneter Strich
  const schein = sanft((t - Z.los) / 0.35) * (1 - sanft((t - Z.text + 0.1) / 0.4)); if (schein > 0) for (const [x, f] of [[-170, f1], [190, f2]]) { const v = g.createRadialGradient(MX + x, MY, 0, MX + x, MY, 620); v.addColorStop(0, rgba(f, 0.3 * schein)); v.addColorStop(1, rgba(f, 0)); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = v; g.fillRect(-100, 0, W + 200, H); g.restore(); }
  const y = MY + plan.gr * 0.33;
  plan.zeichen.forEach((z, i) => { const rein = klemm((t - Z.auf - i * 0.105) / 0.34), q = plan.striche[i], raus = klemm((t - q.von + 0.02) / 0.16); if (rein <= 0 || raus >= 1) return;
    const glanz = Math.sin(Math.PI * klemm((t - Z.auf - i * 0.105) / 0.75)), yy = y - 34 * raus ** 2; g.save(); g.globalAlpha = sanft(rein) * (1 - raus);
    const male = () => { if (z.logo) g.drawImage(plan.logo, z.x, MY - plan.lh / 2 - 34 * raus ** 2, z.b, plan.lh); else text(g, z.c, z.x, yy, plan.gr, '#ffffff'); };
    if (glanz > 0.02 || raus > 0) { g.save(); g.shadowColor = i % 2 ? f2 : f1; g.shadowBlur = 40 * Math.max(glanz, raus); male(); g.restore(); } if (rein < 1) g.filter = `blur(${(1 - rein) * 9}px)`; male(); g.restore(); });
  g.restore();
}
function szene3(g, t, plan, f1, f2) {
  const Z = plan.z;
  const { zeilen, zx, zh, zg } = plan, raus = sanft((t - Z.ende + 0.16) / 0.26), je = Math.min(0.4, (Z.ende - Z.text - 1.15) / zeilen.length), zoom = (1 + 0.03 * (Z.ende - t)) * (1 - 0.45 * raus); if (raus >= 1) return;
  g.save(); g.globalAlpha = 1 - raus; g.translate(MX, MY); g.scale(zoom, zoom); g.translate(-MX, -MY);
  zeilen.forEach(({ h, g: grau, hb, b, y }, i) => { const u = (t - Z.text - i * je) / 0.6; if (u <= 0) return; const da = aus(u / 0.45), scharf = sanft((u - 0.2) / 0.8), v = g.createLinearGradient(zx, 0, zx + b, 0); v.addColorStop(0, heller(f1, 0.25)); v.addColorStop(1, heller(f2, 0.2));
    const male = (f, f3) => { text(g, h, zx, y, zg, f, 450); if (grau) text(g, grau, zx + hb, y, zg, f3, 450); };
    g.save(); g.beginPath(); g.rect(zx - 90, y - zh * 1.6, 180 + b * da, zh * 2.7); g.clip();
    if (scharf < 1) { g.save(); g.globalCompositeOperation = 'lighter'; for (const [px, a] of [[34, 0.9], [10, 0.8]]) { g.filter = `blur(${px}px)`; g.globalAlpha = (1 - scharf) * a * (1 - raus); g.fillStyle = v; g.fillRect(zx, y - zg * 0.56, b * da, zg * 0.46); } g.restore(); }
    g.globalAlpha = (0.25 + 0.75 * scharf) * (1 - raus); if (scharf < 1) g.filter = `blur(${((1 - scharf) * 9).toFixed(1)}px)`; if (scharf < 0.98) { male(v, v); g.globalAlpha *= scharf; } if (scharf > 0) male('#ffffff', '#a9adb8'); g.restore(); });
  g.restore();
}
function szene4(g, t, plan, f1, f2) {
  const Z = plan.z;
  const { s, eg, nb, endname, wb } = plan, mittig = i => (W - nb - wb[i]) / 2, ex = s.worte.reduce((x, _, i) => (i ? mische(x, mittig(i), sanft((t - Z.wort - i * Z.je + 0.08) / 0.3)) : x), mittig(0)), u = t - Z.ende, setz = expo(u / 0.55), y = MY - 40, gz = mische(1.75, 1, setz);
  // Der Name springt groß herein und rastet links ein
  g.save(); const mx = ex + nb / 2; g.translate(mische(MX, mx, setz), y); g.scale(gz, gz); g.translate(-mx, -y); g.globalAlpha = klemm(u / 0.08); g.shadowColor = f1; g.shadowBlur = mische(70, 26, setz); text(g, endname, ex, y, eg, heller(f1, 0.72)); g.shadowBlur = 0; text(g, endname, ex, y, eg, heller(f1, 0.72)); g.restore();
  s.worte.forEach((w, i) => { const v = t - Z.wort - i * Z.je, letztes = i === s.worte.length - 1; if (v < 0) return; const rein = aus(v / 0.24), raus = letztes ? 0 : sanft((v - Z.je + 0.12) / 0.2); if (raus >= 1) return;
    const dy = 74 * (1 - rein) - 88 * raus, a = klemm(rein * 1.1) * (1 - raus), blitz = Math.exp(-Math.max(0, v - 0.12) * 4); g.save(); g.globalAlpha = a; const tempo = Math.abs(1 - rein) * 6 + raus * 7; if (tempo > 0.4) g.filter = `blur(${tempo.toFixed(1)}px)`;
    g.shadowColor = f2; g.shadowBlur = 26 + 46 * blitz; text(g, w, ex + nb, y + dy, eg, '#ffffff', 600); g.shadowBlur = 14; text(g, w, ex + nb, y + dy, eg, '#ffffff', 600); g.restore(); });
  const zeile = (z, ab, yy, gr, farbe, dick) => { if (!z) return; const v = aus((t - ab) / 0.5); if (v <= 0) return; g.save(); g.globalAlpha = v; if (v < 0.97) g.filter = `blur(${((1 - v) * 10).toFixed(1)}px)`; let q = gr; g.font = schrift(q, dick); while (g.measureText(z).width > 900) g.font = schrift(q -= 2, dick); text(g, z, MX - g.measureText(z).width / 2, yy + 34 * (1 - v), q, farbe, dick); g.restore(); };
  zeile(s.claim, Z.claim, y + 170, 96, '#ffffff', 500); zeile(s.unter, Z.unter, y + 262, 60, '#c9ccd6', 400);
}

export const toene = ({ z: Z, striche, s }) => [['raumklang', 0.02, 0.3], ['wusch1', 0.35, 0.55], ...striche.map((q, i) => [`wisch${1 + i % 4}`, q.von + 0.06, 0.34, (q.pk[2][0] - MX) / 600]), ['wusch2', Z.los + 0.45, 0.42], ['glanz', Z.text + 0.1, 0.22], ['reinzoom', Z.ende + 0.05, 0.6], ['bass', Z.ende + 0.08, 0.5], ...s.worte.map((_, i) => ['klick', Z.wort + i * Z.je + 0.13, 0.6]), ...s.worte.slice(1).map((_, i) => ['wisch2', Z.wort + (i + 1) * Z.je, 0.28]), ['glanz', Z.unter + 0.1, 0.18]];

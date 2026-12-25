// Videostil „Typo": Riesenwörter und Formen, durch die eine Kamera fliegt. Keine Personen, keine Schauplätze.
// Jede Szene ist ein Plakat. Die Kamera fliegt im Takt von Plakat zu Plakat, eine Form verwandelt sich mit.
// zeichneTypo(g, t, plan, bilder) hängt nur von der Zeit ab, darum ist jedes Video wiederholbar.
import { W, H, klemm, aus, beide, feder, mische, streu, flaeche } from './bewegung.js';
import { dinge, verneintSatz } from './bildwoerter.js';

const SCHRIFT = 'WvaTypo, Impact, "Arial Narrow", sans-serif', ZITAT = 'WvaZitat, Georgia, serif';
const TINTE = '#121016', PAPIER = '#f4efe4', BB = 1440, BH = 2440; // Ein Plakat ist größer als das Bild, damit die Kamera schwanken kann
const FLUG_VOR = 0.24, FLUG_NACH = 0.16, OBEN = 230, UNTEN = 1560, TB = 890; // Schriftbreite; unten und rechts liegen die Knöpfe von TikTok
export const TYPO_PALETTEN = [['#4a36ff', '#ff5a2c'], ['#0a8f62', '#ffd22e'], ['#e8246b', '#ffd84a'], ['#ff5a1f', '#b9ff3f'], ['#1666ff', '#ffb8e0'], ['#7a1fe0', '#4df0b8']];

// ---------- Farben
const kanal = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const helle = f => { const n = parseInt(f.slice(1), 16); return 0.2126 * kanal(n >> 16) + 0.7152 * kanal((n >> 8) & 255) + 0.0722 * kanal(n & 255); };
export const kontrast = (a, b) => { const [x, y] = [helle(a), helle(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const lesbar = f => (kontrast(f, TINTE) >= kontrast(f, PAPIER) ? TINTE : PAPIER);
// grund = Hintergrund, tinte = Schrift, form = große Form, laut = betontes Wort
function farbwelten([a, b]) {
  return [[TINTE, a, b], [a, b, b], [PAPIER, b, a], [b, a, a]].map(([grund, form, laut]) => {
    const tinte = lesbar(grund); if (kontrast(form, grund) < 1.6) form = grund === TINTE ? b : TINTE;
    return { grund, form, tinte, laut: kontrast(laut, grund) >= 3 ? laut : tinte, aufForm: lesbar(form) };
  });
}

// ---------- Schrift: jede Zeile wird genau so breit wie das Plakat
const messer = () => (messer.g ||= flaeche(8, 8).getContext('2d'));
const breite = (s, font = SCHRIFT) => { const g = messer(); g.font = `100px ${font}`; return g.measureText(s).width / 100; };
const VERSAL = 0.862, ZEILE = 1; // Höhe eines Großbuchstabens und Zeilenabstand, gemessen an der Schriftgröße
const PUNKTE = /[ÄÖÜÉ]/;
const passtLaut = w => { const x = w.wort.toUpperCase().replace(/[^\p{L}\d]/gu, ''); return x.length >= 4 && !FUELL.has(x); };
const FUELL = new Set('A AN THE TO OF IN ON AT IT IS ARE WAS AND OR BUT SO AS BY FOR WITH FROM LIKE YOUR YOU MY THEY THEM THEIR HIS HER ITS THAT THIS WE OUR JUST DER DIE DAS DEN DEM DES EIN EINE EINEN EINEM EINER UND ODER ABER IM IN AN AUF AUS BEI MIT VON ZU ZUM ZUR FÜR WIE ALS ES ER SIE DU DEIN DEINE DEINEN DEINEM DEINER IHN IHM IHR IST SIND WAR SICH DIR DICH'.split(' '));
const hoehe = z => z.gr * (ZEILE + (PUNKTE.test(z.text) ? 0.16 : 0));
export function setzeTypo(woerter, bMax, hMax, maxGr = 560) {
  const w = woerter.map(x => ({ ...x, text: x.wort.toUpperCase() })), n = w.length, br = w.map(x => breite(x.text)), leer = breite(' '); let bestes = null;
  const pruefe = grenzen => {
    const zeilen = []; let a = 0;
    for (const e of [...grenzen, n]) { const ws = w.slice(a, e), lang = br.slice(a, e).reduce((x, y) => x + y, 0) + leer * (e - a - 1); zeilen.push({ woerter: ws, text: ws.map(x => x.text).join(' '), gr: Math.min(maxGr, bMax / lang), betont: ws.every(x => x.betont) }); a = e; }
    let h = zeilen.reduce((s, z) => s + hoehe(z), 0); const f = Math.min(1, hMax / h); for (const z of zeilen) z.gr *= f; h *= f;
    const gr = zeilen.map(z => z.gr), klein = Math.min(...gr), stark = zeilen.filter(z => z.betont), rest = zeilen.filter(z => !z.betont);
    let p = h / hMax - 1.1 * (1 - f) - 0.05 * Math.max(0, zeilen.length - 4) - (klein < 120 ? (120 - klein) / 60 : 0);
    if (stark.length) p += 0.35 + (rest.every(z => z.gr <= Math.max(...stark.map(s => s.gr)) * 1.02) ? 0.25 : 0);
    const max = Math.max(...stark.map(z => z.gr), 0); for (const z of rest) { if (n > 3 && z.woerter.every(x => FUELL.has(x.text.replace(/[^\p{L}]/gu, '')))) p -= 0.4; if (max && z.gr > max * 1.2) p -= 0.25; } // „to“ oder „der“ darf nie das größte Wort sein
    if (!bestes || p > bestes.p) bestes = { p, zeilen, hoehe: h };
  };
  if (n <= 11) for (let m = 0; m < 1 << (n - 1); m++) pruefe(Array.from({ length: n - 1 }, (_, i) => i + 1).filter(i => m >> (i - 1) & 1));
  else for (let k = 3; k <= 8; k++) { const ziel = br.reduce((x, y) => x + y, 0) / k, gr = []; let s = 0; br.forEach((b, i) => { if (i && s + b / 2 > ziel * (gr.length + 1) && gr.length < k - 1) gr.push(i); s += b; }); pruefe(gr); }
  for (const z of bestes.zeilen) { let x = 0; const lang = breite(z.text) * z.gr; z.breite = lang; for (const q of z.woerter) { q.x = x - lang / 2; q.b = breite(q.text) * z.gr; x += q.b + leer * z.gr; } }
  return bestes;
}
// Der Text steht in der Mitte des Plakats, y = Oberkante. farben: {tinte, laut}
const ANKUNFT = ['maske', 'dehn', 'schub', 'fall'];
function maleTypo(g, te, y, t, farben, { art = 'maske', puls = 0, saat = 0 } = {}) {
  g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  te.zeilen.forEach((z, nr) => {
    const ho = hoehe(z), basis = y + ho - z.gr * (ZEILE - VERSAL) / 2, kap = z.gr * VERSAL; g.font = `${z.gr}px ${SCHRIFT}`;
    for (const [i, w] of z.woerter.entries()) {
      const q = (t - w.start + 0.07) / 0.24; if (q <= 0) continue;
      const p = aus(q), f = feder(q), wie = w.betont && art === 'maske' ? 'dehn' : art; g.save(); g.fillStyle = w.betont ? farben.laut : farben.tinte; g.translate(w.x, basis);
      if (wie === 'maske' && q < 1) { g.beginPath(); g.rect(-20, -kap * 1.24, w.b + 40, kap * 1.3); g.clip(); g.translate(0, kap * 1.25 * (1 - p)); }
      else if (wie === 'dehn') g.scale(1, klemm(f, 0.02, 1.06) * (1 + (w.betont ? 0.03 * puls : 0)));
      else if (wie === 'schub') { const v = (nr + saat) % 2 ? 1 : -1; g.globalAlpha *= klemm(q * 3); g.translate(v * 420 * (1 - p), 0); g.transform(1, 0, v * 0.6 * (1 - p), 1, 0, 0); }
      else if (wie === 'fall' && q < 1.6) { // Buchstabe für Buchstabe
        let x = 0; for (const [k, b] of [...w.text].entries()) { const r = aus(q * 1.5 - k * 0.09); if (r > 0) { g.save(); g.beginPath(); g.rect(x - 10, -kap * 1.24, w.b, kap * 1.3); g.clip(); g.fillText(b, x, -kap * 1.25 * (1 - r)); g.restore(); } x += breite(b) * z.gr; }
        g.restore(); continue;
      }
      g.fillText(w.text, 0, 0); g.restore();
    }
    y += ho;
  });
  g.restore();
}

// ---------- Die Form, die sich durch das ganze Video verwandelt
const RUND = 96, FORMEN = [
  () => 1, // Kreis
  w => 0.9 / Math.max(Math.abs(Math.cos(w)), Math.abs(Math.sin(w))) * (1 - 0.1 * Math.sin(2 * w) ** 8), // Quadrat
  w => 0.86 + 0.16 * Math.cos(6 * w), // Blume
  w => 0.62 / Math.cos(((w + 0.52 + 6.2832) % 2.0944) - 1.0472) * 0.95, // Dreieck
  w => 0.98 - 0.36 * Math.abs(((w * 6 / Math.PI) % 2 + 2) % 2 - 1), // Stern mit sechs Zacken
  w => 0.93 + 0.07 * Math.cos(16 * w), // Siegel
  w => 1.05 / (Math.abs(Math.cos(w)) ** 0.75 + Math.abs(Math.sin(w)) ** 0.75) * 1.18, // Raute mit weichen Seiten
];
function formWeg(g, a, b, p, x, y, r, dreh = 0) {
  g.beginPath(); for (let i = 0; i < RUND; i++) { const w = i / RUND * 2 * Math.PI, d = r * mische(FORMEN[a](w), FORMEN[b](w), p); g.lineTo(x + Math.cos(w + dreh) * d, y + Math.sin(w + dreh) * d); } g.closePath();
}

// ---------- Kleinteile
function icon(g, bilder, e, x, y, gr, dreh = 0, schatten = null) {
  const bild = bilder.get(e); if (!bild || gr <= 1) return; g.save(); g.translate(x, y); g.rotate(dreh);
  if (schatten) { const key = `t${e}${schatten}`; let c = bilder.get(key); if (!c) { c = flaeche(640, 640); const k = c.getContext('2d'); k.drawImage(bild, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = schatten; k.fillRect(0, 0, 640, 640); bilder.set(key, c); } g.drawImage(c, -gr / 2 + gr * 0.05, -gr / 2 + gr * 0.05, gr, gr); }
  g.drawImage(bild, -gr / 2, -gr / 2, gr, gr); g.restore();
}
const zeile = (g, text, x, y, gr, farbe, font = SCHRIFT) => { g.font = `${gr}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = farbe; g.fillText(text, x, y); };
const zahlText = (n, s) => new Intl.NumberFormat(s.sprache === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: 2 }).format(n);
const strich = (g, farbe, dick, punkte) => { g.strokeStyle = farbe; g.lineWidth = dick; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.beginPath(); punkte.forEach(p => g.lineTo(...p)); g.stroke(); };
function kreuz(g, x, y, r, p, farbe) { if (p > 0) strich(g, farbe, r * 0.2, [[x - r, y - r], [mische(x - r, x + r, aus(p * 2)), mische(y - r, y + r, aus(p * 2))]]); if (p > 0.5) strich(g, farbe, r * 0.2, [[x + r, y - r], [mische(x + r, x - r, aus(p * 2 - 1)), mische(y - r, y + r, aus(p * 2 - 1))]]); }

// Rollende Ziffern wie bei einer Anzeigetafel
function rolle(g, text, x, y, gr, p, farbe) {
  const b = [...text].map(z => breite(z) * gr), lang = b.reduce((m, n) => m + n, 0); let px = x - lang / 2; g.save(); g.font = `${gr}px ${SCHRIFT}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = farbe;
  [...text].forEach((z, i) => {
    g.save(); g.beginPath(); g.rect(px - 4, y - gr * 0.93, b[i] + 8, gr * 1.0); g.clip(); const q = aus(p * 1.25 - i * 0.06);
    if (/\d/.test(z)) { const lauf = (+z + 10 + 10 * (i % 2)) * q, u = Math.floor(lauf); for (const k of [0, 1]) { const s = String((u + k) % 10); g.fillText(s, px + (b[i] - breite(s) * gr) / 2, y + gr * 1.05 * (k - (lauf - u))); } } else if (q > 0) g.fillText(z, px, y);
    g.restore(); px += b[i];
  });
  g.restore();
}

// ---------- Plakate. Der Nullpunkt liegt in der Mitte des Bildes.
const oben = OBEN - H / 2, unten = UNTEN - H / 2, mitteY = (oben + unten) / 2;
// Schrift über einer Form: Wo die Form liegt, wechselt die Schrift ihre Farbe.
function textMitForm(g, s, t, puls, y = s.textY) {
  const f = s.form, q = f.wechsel == null ? 0 : beide((t - f.wechsel) / 0.3), rein = feder((t - s.start + 0.2) / 0.4), r = f.r * rein * (1 + 0.05 * puls), weg = () => formWeg(g, f.a, f.b, q, f.x + 50 * Math.sin(t * 0.9), f.y + 34 * Math.cos(t * 0.8), r, f.dreh + t * 0.35 + 1.2 * q), wie = { art: s.ankunft, puls, saat: s.nr };
  weg(); g.fillStyle = s.farbe.form; g.fill(); maleTypo(g, s.text2, y, t, s.farbe, wie);
  g.save(); weg(); g.clip(); maleTypo(g, s.text2, y, t, { tinte: s.farbe.aufForm, laut: s.farbe.aufForm }, wie); g.restore();
}
const PLAKATE = {
  wort(g, s, t, u, d, bilder, puls) { textMitForm(g, s, t, puls); },
  // Wenige Wörter: Der Satz läuft als Umriss über das ganze Plakat, in der Mitte steht er fest.
  echo(g, s, t, u, d, bilder, puls) {
    const ho = s.text2.hoehe + 26, z = s.text2.zeilen, n = Math.ceil(BH / 2 / ho); g.save(); g.lineJoin = 'round';
    for (let i = -n; i <= n; i++) if (i) { let y = s.textY + i * ho; const p = aus((u - 0.05 * Math.abs(i)) / 0.3); if (p <= 0) continue; g.globalAlpha = 0.85 * p;
      for (const l of z) { const h = hoehe(l), takt = l.breite + l.gr * 0.24, v = ((u * 150 + 200 * puls * 0.1) * (i % 2 ? 1 : -1) % takt + takt) % takt; g.font = `${l.gr}px ${SCHRIFT}`; g.textAlign = 'left'; g.strokeStyle = s.farbe.form; g.lineWidth = 5; for (let x = v - takt * 1.5 - l.breite / 2 - 200; x < BB / 2; x += takt) g.strokeText(l.text, x, y + h - l.gr * (ZEILE - VERSAL) / 2); y += h; } }
    g.restore(); maleTypo(g, s.text2, s.textY, t, s.farbe, { art: 'dehn', puls });
  },
  // Ein Ding in der großen Form, der Satz darüber oder darunter
  ding(g, s, t, u, d, bilder, puls) {
    const f = s.form, p = feder((u - 0.05) / 0.35), q = f.wechsel == null ? 0 : beide((t - f.wechsel) / 0.3), gr = f.r * 1.3 * p * (1 + 0.07 * puls);
    formWeg(g, f.a, f.b, q, f.x, f.y, f.r * p, f.dreh + t * 0.4 + 1.2 * q); g.fillStyle = s.farbe.form; g.fill();
    if (s.ring) { g.save(); g.translate(f.x, f.y); g.rotate(-t * 0.55); const r = f.r * 1.09 * p, b = [...s.ring], grr = 76, w = b.map(z => breite(z) * grr / r), summe = w.reduce((x, y) => x + y, 0), dehn = 2 * Math.PI / summe; g.font = `${grr}px ${SCHRIFT}`; g.fillStyle = s.farbe.tinte; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; b.forEach((z, i) => { g.rotate(w[i] * dehn / 2); g.fillText(z, 0, -r); g.rotate(w[i] * dehn / 2); }); g.restore(); }
    icon(g, bilder, s.zeichen[0], f.x, f.y + 14 * Math.sin(t * 3), gr, 0.1 * Math.sin(t * 2.3) + (1 - p), s.farbe.aufForm === PAPIER ? TINTE : s.farbe.grund === s.farbe.form ? TINTE : s.farbe.aufForm);
    if (s.nein) kreuz(g, f.x, f.y, f.r * 0.72, (u - 0.35) / 0.3, s.farbe.grund === '#e5432b' ? PAPIER : s.farbe.aufForm);
    if (s.zeichen[1]) icon(g, bilder, s.zeichen[1], f.x + f.r * 0.86, f.y - f.r * 0.66, 250 * feder((u - 0.3) / 0.3), 0.2 * Math.sin(t * 3), TINTE);
    maleTypo(g, s.text2, s.textY, t, s.farbe, { art: s.ankunft, puls, saat: s.nr });
  },
  // Viele kleine Dinge im Raster, der Satz auf einem Band davor
  raster(g, s, t, u, d, bilder, puls) {
    const z = 270, n = 7; g.save(); g.beginPath(); for (let y = -5; y <= 5; y++) for (let x = -3; x <= 3; x++) if ((x + y) & 1) g.rect(x * z - z / 2, y * z - z / 2, z, z); g.fillStyle = s.farbe.form; g.fill(); g.restore();
    for (let y = -5; y <= 5; y++) for (let x = -3; x <= 3; x++) { const p = feder((u - 0.03 * (Math.abs(x) + Math.abs(y))) / 0.28), v = (x + y * n) % 2 ? 1 : -1; if (p > 0) icon(g, bilder, s.zeichen[(Math.abs(x + y * 2)) % s.zeichen.length], x * z, y * z, 176 * p * (1 + 0.1 * puls), v * (0.12 + 0.12 * Math.sin(t * 3))); }
    const h = s.text2.hoehe + 110, p = beide(u / 0.3); g.save(); g.translate(0, s.textY + s.text2.hoehe / 2); g.rotate(-0.035); g.fillStyle = s.farbe.grund; g.fillRect(-BB / 2 - 40, -h / 2 * p, BB + 80, h * p); g.rotate(0.02); g.translate(0, -s.textY - s.text2.hoehe / 2); maleTypo(g, s.text2, s.textY, t, s.farbe, { art: s.ankunft, puls }); g.restore();
  },
  zahl(g, s, t, u, d, bilder, puls) {
    const b = s.bild, jahr = b.art === 'jahr', wert = jahr ? b.jahr : b.wert, text = jahr ? String(wert) : zahlText(wert, b) + (b.einheit === '%' ? '%' : ''), lang = Math.max(0.5, (s.stoesse[0] ?? s.start + 0.9) - s.start), p = u / lang, gr = Math.min(760, 960 / breite(text)), y = s.zahlY;
    if (b.einheit === '%') { const h = (BH) * klemm(wert / 100) * beide(p); g.fillStyle = s.farbe.form; g.fillRect(-BB / 2, H / 2 - H * klemm(wert / 100) * beide(p), BB, h); g.save(); rolle(g, text, 0, y + gr * 0.43, gr, p, s.farbe.tinte); g.beginPath(); g.rect(-BB / 2, H / 2 - H * klemm(wert / 100) * beide(p), BB, BH); g.clip(); rolle(g, text, 0, y + gr * 0.43, gr, p, s.farbe.aufForm); g.restore(); }
    else { const f = s.form, weg = () => formWeg(g, f.a, f.b, beide(p - 0.6), 0, y, f.r * feder(u / 0.4) * (1 + 0.04 * puls), t * 0.3); weg(); g.fillStyle = s.farbe.form; g.fill(); rolle(g, text, 0, y + gr * 0.43, gr, p, s.farbe.tinte); g.save(); weg(); g.clip(); rolle(g, text, 0, y + gr * 0.43, gr, p, s.farbe.aufForm); g.restore(); }
    maleTypo(g, s.text2, s.textY, t, s.farbe, { art: s.ankunft, puls });
  },
  gegen(g, s, t, u, d, bilder, puls) { // zwei Hälften, das Größere bekommt mehr Platz
    const v = { '>': 0.62, '<': 0.38 }[s.bild.zeichen] || 0.5, x = mische(BB / 2, -W / 2 + W * v, beide(u / 0.45)); g.fillStyle = s.farbe.form; g.beginPath(); g.moveTo(x + 90, -BH / 2); g.lineTo(BB / 2 + 90, -BH / 2); g.lineTo(BB / 2 + 90, BH / 2); g.lineTo(x - 90, BH / 2); g.closePath(); g.fill();
    const y = s.bildY, gross = [v, 1 - v].map(q => 300 + 330 * q); icon(g, bilder, s.zeichen[0], -W / 2 + W * v / 2 + 20, y, gross[0] * feder((u - 0.1) / 0.3), 0.08 * Math.sin(t * 4), TINTE); icon(g, bilder, s.zeichen[1], (x + W / 2) / 2, y + 40, gross[1] * feder((u - 0.35) / 0.3), -0.08 * Math.sin(t * 4), TINTE);
    maleTypo(g, s.text2, s.textY, t, s.farbe, { art: s.ankunft, puls }); g.save(); g.beginPath(); g.moveTo(x + 90, -BH / 2); g.lineTo(BB, -BH / 2); g.lineTo(BB, BH / 2); g.lineTo(x - 90, BH / 2); g.clip(); maleTypo(g, s.text2, s.textY, t, { tinte: s.farbe.aufForm, laut: s.farbe.aufForm }, { art: s.ankunft, puls }); g.restore();
  },
  // Dinge an einer Linie, die sich durch das Plakat zieht
  kette(g, s, t, u, d, bilder, puls) {
    const e = s.zeichen.slice(0, 3), n = e.length, y0 = s.vonY + 150, y1 = s.bisY - 150, ort = i => [(i % 2 ? 1 : -1) * 215, n > 1 ? mische(y0, y1, i / (n - 1)) : (y0 + y1) / 2], p = u / Math.max(0.8, d * 0.6) * (n - 1) + 0.25;
    for (let i = 0; i < n - 1; i++) { const q = beide(p - i - 0.2); if (q > 0) { const [a, b] = [ort(i), ort(i + 1)]; strich(g, s.farbe.tinte, 26, [a, [mische(a[0], b[0], q), mische(a[1], b[1], q)]]); } }
    e.forEach((z, i) => { const q = feder((p - i + 0.1) / 0.5), [x, y] = ort(i); if (q <= 0) return; formWeg(g, (s.form.a + i) % FORMEN.length, 0, 0, x, y, 190 * q * (1 + 0.05 * puls), t * 0.4); g.fillStyle = s.farbe.form; g.fill(); icon(g, bilder, z, x, y, 235 * q, 0.08 * Math.sin(t * 3 + i), TINTE); });
    maleTypo(g, s.text2, s.textY, t, s.farbe, { art: s.ankunft, puls });
  },
  kurve(g, s, t, u, d, bilder, puls) {
    const f = { abflachend: q => 1 - Math.exp(-4.6 * q), fallend: q => 1 - 0.92 * q ** 0.7 }[s.bild.form] || (q => q ** 1.7), n = 7, br = W / n, p = u / Math.max(0.7, d * 0.7), ho = s.bisY - s.vonY - 40;
    for (let i = 0; i < n; i++) { const q = feder(klemm(p * 1.5 - i * 0.1)), h = Math.max(20, f((i + 0.5) / n) * ho) * q * (1 + 0.03 * puls); g.fillStyle = i === n - 1 ? s.farbe.laut : s.farbe.form; g.fillRect(-W / 2 + i * br + 8, s.bisY - h, br - 16, h + BH); }
    maleTypo(g, s.text2, s.textY, t, s.farbe, { art: s.ankunft, puls });
  },
  uhr(g, s, t, u, d, bilder, puls) {
    const f = s.form, r = f.r * feder(u / 0.35), w = beide(u / d) * 2 * Math.PI * (s.bild.tempo || 2); g.fillStyle = s.farbe.form; g.beginPath(); g.arc(f.x, f.y, r, 0, 7); g.fill(); g.strokeStyle = s.farbe.aufForm;
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; strich(g, s.farbe.aufForm, i % 3 ? 12 : 26, [[f.x + Math.cos(a) * r * 0.8, f.y + Math.sin(a) * r * 0.8], [f.x + Math.cos(a) * r * 0.92, f.y + Math.sin(a) * r * 0.92]]); }
    strich(g, s.farbe.aufForm, 26, [[f.x, f.y], [f.x + Math.sin(w) * r * 0.74, f.y - Math.cos(w) * r * 0.74]]); strich(g, s.farbe.aufForm, 40, [[f.x, f.y], [f.x + Math.sin(w / 12 + 1) * r * 0.45, f.y - Math.cos(w / 12 + 1) * r * 0.45]]); g.fillStyle = s.farbe.aufForm; g.beginPath(); g.arc(f.x, f.y, 34, 0, 7); g.fill();
    maleTypo(g, s.text2, s.textY, t, s.farbe, { art: s.ankunft, puls });
  },
  // Gedanke oder Zwischenfrage: geschwungene Schrift und ein riesiges Zeichen
  zitat(g, s, t, u, d, bilder, puls) {
    const p = feder(u / 0.4), z = s.stimme === 'frage' ? '?' : '“'; g.save(); g.translate(z === '?' ? 190 : 120, z === '?' ? 330 : 420); g.rotate(0.16 + 0.05 * Math.sin(t * 1.7) - 0.4 * (1 - p)); g.scale(p, p); zeile(g, z, 0, 420, z === '?' ? 1350 : 1150, s.farbe.form, ZITAT); g.restore();
    g.save(); g.font = `${s.zitat.gr}px ${ZITAT}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = s.farbe.tinte; let y = s.textY + s.zitat.gr * 0.8;
    for (const l of s.zitat.zeilen) { let x = -W / 2 + 95; for (const w of l) { const q = aus((t - w.start + 0.07) / 0.25), b = breite(`${w.wort} `, ZITAT) * s.zitat.gr; if (q > 0) { g.save(); g.globalAlpha *= klemm(q * 2); g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = s.farbe.grund; g.strokeText(w.wort, x, y + 60 * (1 - q)); g.fillText(w.wort, x, y + 60 * (1 - q)); g.restore(); } x += b; } y += s.zitat.gr * 1.08; } g.restore();
  },
  liste(g, s, t, u, d, bilder, puls) { // jeder Satz bekommt seinen Balken
    const n = s.saetze.length, h = H / n; s.saetze.forEach((q, i) => { const f = s.farben[i % s.farben.length], p = beide((t - Math.min(q.start, s.start + 0.2 * i) + 0.15) / 0.3); if (p <= 0) return; g.save(); g.translate((i % 2 ? 1 : -1) * BB * (1 - p), 0); g.fillStyle = f.grund; const y0 = i ? -H / 2 + i * h : -BH / 2, y1 = i === n - 1 ? BH / 2 : -H / 2 + (i + 1) * h + 1; g.fillRect(-BB / 2, y0, BB, y1 - y0); maleTypo(g, q.text, -H / 2 + (i + 0.5) * h - q.text.hoehe / 2, t, f, { art: 'maske', puls }); g.restore(); });
  },
};

function plakat(g, plan, s, t, bilder) {
  const u = t - s.start + FLUG_VOR, d = s.ende - s.start + FLUG_VOR, puls = plan.puls?.[klemm(Math.floor(t * 30), 0, plan.puls.length - 1)] || 0;
  let stoss = 0; for (const x of s.stoesse) { const q = t - x; if (q >= 0 && q < 0.35) stoss = Math.max(stoss, (1 - q / 0.35) ** 2); }
  g.save(); g.fillStyle = s.farbe.grund; g.fillRect(-BB / 2, -BH / 2, BB, BH);
  g.save(); g.globalAlpha = 0.13; g.fillStyle = s.farbe.tinte; g.beginPath(); for (let y = -8; y <= 8; y++) for (let x = -4; x <= 4; x++) { g.rect(x * 150 - 13, y * 150 - 2, 26, 4); g.rect(x * 150 - 2, y * 150 - 13, 4, 26); } g.fill(); g.restore(); // Passkreuze wie auf einem Druckbogen
  const k = mische(1, 1.055, klemm(u / d)) + 0.035 * stoss, w = klemm(u / d); g.rotate((s.nr % 2 ? 1 : -1) * (mische(-0.008, 0.012, w) + 0.01 * stoss)); g.scale(k, k);
  PLAKATE[s.plakat](g, s, t, u, d, bilder, puls); g.restore();
}

// ---------- Kameraflüge von Plakat a zu Plakat b, e = 0..1
export const FLUEGE = ['hoch', 'hinein', 'links', 'dreh', 'heraus', 'runter', 'kipp', 'rechts'];
const RICHTUNG = { links: [-1, 0], rechts: [1, 0], hoch: [0, -1], runter: [0, 1] }, TIEF = Math.log(13);
const lege = (g, bild, x = 0, y = 0, k = 1, w = 0) => { g.save(); g.translate(x, y); g.rotate(w); g.scale(k, k); g.drawImage(bild, -BB / 2, -BH / 2, BB, BH); g.restore(); };
function flug(g, art, a, b, e, sa, sb) {
  if (RICHTUNG[art]) { const [dx, dy] = RICHTUNG[art], z = 1 - 0.1 * Math.sin(e * Math.PI); g.scale(z, z); lege(g, a, dx * BB * e, dy * BH * e); lege(g, b, dx * BB * (e - 1), dy * BH * (e - 1)); return; }
  if (art === 'dreh' || art === 'kipp') { // beide Plakate hängen an einem Punkt außerhalb des Bildes
    const v = art === 'dreh' ? 1 : -1, py = v * 1500, w = 1.35; for (const [bild, q] of [[a, -e], [b, 1 - e]]) { g.save(); g.translate(0, py); g.rotate(v * w * q); g.translate(0, -py); lege(g, bild); g.restore(); } return;
  }
  const tief = art === 'hinein', q = tief ? e : 1 - e, [klein, gross, f] = tief ? [b, a, sa.form] : [a, b, sb.form], fx = klemm(f.x, -330, 330), fy = klemm(f.y, -560, 560); // hinein: durch die Form ins nächste Plakat. heraus: das alte Plakat schrumpft in die Form
  const k = Math.exp(TIEF * q); g.save(); lege(g, gross, fx * (1 - q) - fx * k, fy * (1 - q) - fy * k, k); g.beginPath(); g.arc(fx * (1 - q), fy * (1 - q), Math.max(1, 1330 * Math.exp(-TIEF * (1 - q))), 0, 7); g.clip(); lege(g, klein, fx * (1 - q), fy * (1 - q), Math.exp(-TIEF * (1 - q))); g.restore();
}

// Bei voller Fahrt ist sowieso alles verwischt, dafür reichen halb so große Vorlagen. Das macht den Bau am Handy schneller.
const vorrat = F => ({ F, A: null, B: null, C: null, D: null }), FEIN = vorrat(0.75), GROB = vorrat(0.5), STUFEN = 7;
const vorlage = (c, F, plan, s, t, bilder) => { const k = c.getContext('2d'); k.setTransform(F, 0, 0, F, BB * F / 2, BH * F / 2); k.globalAlpha = 1; plakat(k, plan, s, t, bilder); };
export function zeichneTypo(g, t, plan, bilder) {
  const sz = plan.szenen; let nr = sz.findIndex(s => t < s.ende); if (nr < 0) nr = sz.length - 1;
  const neu = nr + 1 < sz.length && sz[nr].ende - t < FLUG_VOR ? nr + 1 : nr && t - sz[nr].start < FLUG_NACH ? nr : 0; g.globalAlpha = 1;
  g.save(); g.translate(W / 2, H / 2);
  if (!neu) { plakat(g, plan, sz[nr], t, bilder); }
  else {
    const [a, b] = [sz[neu - 1], sz[neu]], wo = x => beide((x - b.start + FLUG_VOR) / (FLUG_VOR + FLUG_NACH)), weg = Math.abs(wo(t) - wo(t - 1 / 34)) * BH; // so viele Pixel legt die Kamera in diesem Bild zurück
    const v = weg > 30 ? GROB : FEIN, { F } = v; v.A ||= flaeche(BB * F, BH * F); v.B ||= flaeche(BB * F, BH * F); vorlage(v.A, F, plan, a, t, bilder); vorlage(v.B, F, plan, b, t, bilder);
    if (v === FEIN) { g.fillStyle = b.farbe.grund; g.fillRect(-W / 2, -H / 2, W, H); flug(g, b.flug, v.A, v.B, wo(t), a, b); }
    else { // Mehrere fertige Zwischenbilder werden im Kleinen gemittelt, das ergibt die Bewegungsunschärfe. Erst das Ergebnis wird groß gezogen.
      v.C ||= flaeche(W * F, H * F); v.D ||= flaeche(W * F, H * F); const c = v.C.getContext('2d'), d = v.D.getContext('2d');
      for (let i = 0; i < STUFEN; i++) {
        c.setTransform(F, 0, 0, F, W * F / 2, H * F / 2); c.fillStyle = b.farbe.grund; c.fillRect(-W / 2, -H / 2, W, H); flug(c, b.flug, v.A, v.B, wo(t - i / STUFEN / 34), a, b);
        d.globalAlpha = 1 / (i + 1); d.drawImage(v.C, 0, 0);
      }
      g.drawImage(v.D, -W / 2, -H / 2, W, H);
    }
    g.globalAlpha = 1;
  }
  g.restore(); const q = (t - (plan.drop ?? -9)) / 0.8; if (q < 0 || q >= 1) return; // Drop: Formen wachsen als Wellen aus der Mitte
  g.save(); plan.farben.slice(0, 3).forEach((f, i) => { const p = klemm(q * 1.4 - i * 0.14); if (p <= 0 || p >= 1) return; formWeg(g, 4, 2, p, W / 2, H / 2, 80 + 1500 * aus(p), p * 1.2); g.lineWidth = 130 * (1 - p); g.strokeStyle = f.form; g.stroke(); }); g.restore();
}

// ---------- Vorbereitung: welches Plakat passt zu welchem Satz?
export const satzVon = s => s.woerter.map(w => (w.betont ? `*${w.wort}*` : w.wort)).join(' ');
// Bis zu drei Symbole für einen Satz: erst die aus der Bildregie, dann die Dinge, die im Satz vorkommen.
export function zeichenAus({ bild: b }, satz, sprache) {
  const eigene = b?.art === 'figur' ? [b.haelt] : b?.art === 'gruppe' ? [] : [b?.icon, b?.icon2, b?.dazu, ...(b?.icons || [])], alle = [...new Set([...eigene.filter(Boolean), ...dinge(satz, sprache).map(x => x.icon)])];
  return alle[0] === '📲' ? ['📲'] : alle.filter(e => /\p{Extended_Pictographic}/u.test(e)).slice(0, 3);
}
export function gestalteTypo(plan) {
  const sz = plan.szenen, sprache = sz.find(s => s.bild?.sprache)?.bild.sprache === 'de' ? 'de' : 'en', welten = plan.farben = farbwelten(TYPO_PALETTEN[plan.saat % TYPO_PALETTEN.length]); let farbe = -1, vorher = '', dingNr = 0, altesDing = '';
  sz.forEach((s, i) => {
    const b = s.bild, satz = satzVon(s), zitat = s.stimme === 'frage' || s.stimme === 'jammern', n = s.woerter.at(-1).satz + 1; s.nr = i;
    if (!zitat && !s.woerter.some(w => w.betont)) [...s.woerter].reverse().reduce((a, w) => (passtLaut(a) ? a : w)).betont = true; // Ohne Betonung wäre alles gleich laut
    s.stoesse = s.woerter.filter((w, k) => w.betont && !s.woerter[k - 1]?.betont).map(w => w.start);
    // Personen gibt es hier nicht. Statt einer Figur kommt das Ding aus dem Satz.
    s.zeichen = zeichenAus(s, satz, sprache); s.nein = !!b?.nein || (s.zeichen.length > 0 && verneintSatz(satz, sprache));
    const kurz = s.woerter.length <= 3 && s.woerter.map(w => w.wort).join('').length <= 18;
    s.plakat = zitat ? 'zitat' : ['tafeln', 'liste'].includes(b?.art) && n > 1 ? 'liste' : ['zahl', 'jahr', 'kurve', 'uhr'].includes(b?.art) ? (b.art === 'jahr' ? 'zahl' : b.art) : b?.art === 'gegen' && s.zeichen.length > 1 ? 'gegen' : b?.art === 'kette' && s.zeichen.length > 1 ? 'kette'
      : kurz && vorher !== 'echo' && !(s.zeichen.length && i % 2) ? 'echo' : s.zeichen.length && !(s.zeichen[0] === altesDing && vorher === 'ding') ? (++dingNr % 4 === 0 && !s.nein ? 'raster' : 'ding') : 'wort';
    vorher = s.plakat; altesDing = s.zeichen[0] || '';
    farbe = i ? (farbe + 1 + (streu(i + plan.saat) > 0.7 ? 1 : 0)) % 4 : 0; if (s.stimme === 'leise') farbe = 0; if (s.farbe && welten[farbe] === sz[i - 1]?.farbe) farbe = (farbe + 1) % 4; if (i && welten[farbe] === sz[i - 1].farbe) farbe = 2; s.farbe = welten[farbe];
    s.ankunft = ANKUNFT[(i + plan.saat) % 4]; s.flug = FLUEGE[(i * 3 + plan.saat) % FLUEGE.length];
    const form = (x, y, r) => ({ x, y, r, a: (i + plan.saat) % FORMEN.length, b: (i + 1 + plan.saat) % FORMEN.length, dreh: i * 0.7, wechsel: s.stoesse[0] ?? s.start + 0.5 }); // am Ende der Szene ist es die Form der nächsten
    s.form = form((i % 2 ? 1 : -1) * 230, mitteY + (i % 3 - 1) * 330, 430);
    if (s.plakat === 'zitat') { let gr = 290, zeilen; for (; ; gr -= 6) { zeilen = [[]]; let x = 0; for (const w of s.woerter) { const br = breite(`${w.wort} `, ZITAT) * gr; if (x + br > 900 && x) { zeilen.push([]); x = 0; } zeilen.at(-1).push(w); x += br; } if (gr < 80 || (zeilen.length * gr * 1.08 <= 640 && s.woerter.every(w => breite(w.wort, ZITAT) * gr <= 890))) break; } s.zitat = { gr, zeilen }; s.textY = oben + 60; s.text2 = { zeilen: [], hoehe: 0 }; s.form.x = 190; s.form.y = 420; return; }
    if (s.plakat === 'liste') { s.farben = [...welten.slice(farbe), ...welten.slice(0, farbe)]; s.saetze = Array.from({ length: n }, (_, k) => { const ws = s.woerter.filter(w => w.satz === k); return { start: ws[0].start, text: setzeTypo(ws, TB - 60, Math.min(H / n - 150, 620), 380) }; }); return; }
    const platz = { wort: unten - oben, echo: 520, ding: 610, raster: 560, zahl: 480, gegen: 560, kette: 520, kurve: 560, uhr: 540 }[s.plakat], te = s.text2 = setzeTypo(s.woerter, TB, platz), frei = unten - oben - te.hoehe - 70, tief = i % 3 === 2 && !['kurve', 'echo', 'raster', 'wort'].includes(s.plakat); // manchmal Bild oben, Text unten
    s.textY = ['wort', 'echo', 'raster'].includes(s.plakat) ? mitteY - te.hoehe / 2 : tief ? unten - te.hoehe : oben; s.vonY = tief ? oben : oben + te.hoehe + 70; s.bisY = s.vonY + frei; s.bildY = s.zahlY = (s.vonY + s.bisY) / 2;
    if (['ding', 'uhr'].includes(s.plakat)) { s.form = form((i % 2 ? 1 : -1) * 40, s.bildY, Math.min(440, frei / 2 - 10)); if (s.plakat === 'ding' && i % 2 === 0 && s.form.r > 300) { const wort = (s.woerter.find(w => w.betont) || s.woerter.at(-1)).wort.toUpperCase().replace(/[^\p{L}\p{N}]/gu, ''); s.form.r -= 60; s.form.a = 0; s.form.b = 0; s.ring = `${wort} • `.repeat(Math.max(2, Math.round(2 * Math.PI * s.form.r * 1.09 / 76 / breite(`${wort} • `)))); } }
    if (s.plakat === 'zahl') s.form.r = Math.min(470, frei / 2 + 20);
    if (s.plakat === 'gegen') s.bildY = s.vonY + frei / 2;
  });
  return plan;
}

let schrift = null;
export const ladeSchriftTypo = () => (schrift ||= Promise.all([['WvaTypo', 'anton.woff2'], ['WvaZitat', 'dm-serif-italic.woff2']].map(async ([name, datei]) => document.fonts.add(await new FontFace(name, `url(${new URL(`./lib/${datei}`, import.meta.url).href})`).load()))).catch(e => { schrift = null; throw e; }));

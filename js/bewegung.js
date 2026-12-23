// Bewegung und Effekte für den Stil „Power": Übergänge, Splitter, Konfetti, Tempolinien und Hintergründe.
// Alles hängt nur von der Zeit ab. Ganze Bilder blitzen höchstens einmal im Video (beim Drop), schnelles Flackern wäre für manche Zuschauer gefährlich.
export const W = 1080, H = 1920;
export const DUNKEL = '#0e0e11', HELL = '#f6efe4', ROT = '#e5432b', BLAU = '#37c8ff';

// ---------- Hilfen
export const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const aus = x => 1 - (1 - klemm(x)) ** 3;
export const beide = x => { x = klemm(x); return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
export const feder = x => { x = klemm(x); const c = 2.2; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
export const streu = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const flaeche = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
export const mische = (a, b, p) => a + (b - a) * p;

// ---------- Übergänge zwischen zwei Szenen
export const UEBERGAENGE = ['links', 'kreis', 'zoom', 'riss', 'runter', 'kacheln', 'dreh', 'rechts', 'farben', 'hoch', 'glitch', 'streifen'];
const RICHTUNG = { links: [-1, 0], rechts: [1, 0], hoch: [0, -1], runter: [0, 1] };
const ZACKEN = Array.from({ length: 17 }, (_, i) => (i % 2 ? 1 : -1) * (18 + 34 * streu(i + 5)));

// a, b = fertige Bilder der alten und neuen Szene, zeit(t) = Fortschritt 0..1, mitte = Höhe, in der die neue Szene aufgeht
export function maleUebergang(g, art, a, b, zeit, t, farben, mitte = H / 2) {
  const p = zeit(t), e = beide(p);
  if (art === 'streifen') {
    g.drawImage(a, 0, 0);
    for (let i = 0; i < 8; i++) { const q = beide(p * 1.6 - i * 0.075), h = H / 8, br = Math.ceil(W * q), x = i % 2 ? W - br : 0; if (br > 0) g.drawImage(b, x, i * h, br, h, x, i * h, br, h); }
  } else if (art === 'kreis') { // farbige Ringe öffnen sich, dahinter kommt die neue Szene
    g.drawImage(a, 0, 0);
    farben.forEach((f, i) => { const r = 1500 * beide(p * 1.35 - i * 0.1); if (r > 0) { g.fillStyle = f; g.beginPath(); g.arc(W / 2, mitte, r, 0, 7); g.fill(); } });
    const r = 1500 * beide(p * 1.35 - 0.33); if (r > 0) { g.save(); g.beginPath(); g.arc(W / 2, mitte, r, 0, 7); g.clip(); g.drawImage(b, 0, 0); g.restore(); }
  } else if (art === 'riss') { // das Bild reißt schräg durch
    const z = 1 + 0.22 * (1 - e); g.drawImage(b, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z);
    const punkte = ZACKEN.map((v, i) => [mische(-60, W + 60, i / 16), mische(H * 0.68, H * 0.32, i / 16) + v]);
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * 260 * e, s * H * 0.78 * e); g.rotate(s * 0.16 * e); g.beginPath(); punkte.forEach(q => g.lineTo(...q)); g.lineTo(W + 60, s < 0 ? -80 : H + 80); g.lineTo(-60, s < 0 ? -80 : H + 80); g.closePath();
      g.save(); g.clip(); g.drawImage(a, 0, 0); g.restore();
      g.strokeStyle = HELL; g.lineWidth = 20; g.lineJoin = 'round'; g.beginPath(); punkte.forEach(q => g.lineTo(...q)); g.stroke(); g.restore();
    }
  } else if (art === 'kacheln') { // Kacheln drehen sich nacheinander um
    g.fillStyle = farben[0]; g.fillRect(0, 0, W, H); const n = 4, m = 7, br = W / n, h = Math.ceil(H / m);
    for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const q = klemm(p * 1.9 - (x + y) * 0.1), k = Math.abs(Math.cos(q * Math.PI)); g.drawImage(q < 0.5 ? a : b, x * br, y * h, br, Math.min(h, H - y * h), x * br + br * (1 - k) / 2, y * h, br * k, Math.min(h, H - y * h)); }
  } else if (art === 'farben') { // schräge Farbbahnen ziehen durch
    const bahn = q => { const x = mische(-420, W + 420, q); g.beginPath(); g.moveTo(-W, 0); g.lineTo(x + 380, 0); g.lineTo(x - 380, H); g.lineTo(-W, H); g.closePath(); };
    g.drawImage(a, 0, 0); farben.forEach((f, i) => { bahn(beide(p * 1.4 - i * 0.1)); g.fillStyle = f; g.fill(); });
    g.save(); bahn(beide(p * 1.4 - 0.36)); g.clip(); g.drawImage(b, 0, 0); g.restore();
  } else if (art === 'glitch') {
    g.drawImage(p < 0.5 ? a : b, 0, 0); stoerung(g, p < 0.5 ? a : b, Math.sin(p * Math.PI), Math.floor(t * 30), farben);
  } else { // Bewegungsunschärfe: mehrere Zwischenbilder mitteln
    for (let i = 0; i < 7; i++) {
      const q = beide(zeit(t - i / 7 / 30)); g.globalAlpha = 1 / (i + 1);
      if (art === 'zoom') { const z = p < 0.5 ? 1 + 3.4 * q * q : 1 + 1.6 * (1 - q) ** 2; g.drawImage(p < 0.5 ? a : b, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); }
      else if (art === 'dreh') { // so weit vergrößern, dass beim Drehen keine Ecke leer bleibt
        const w = p < 0.5 ? q * 1.1 : (q - 1) * 1.1, z = Math.cos(w) + H / W * Math.abs(Math.sin(w)) + 0.5 * Math.abs(w); g.save(); g.translate(W / 2, H / 2); g.rotate(w); g.scale(z, z); g.drawImage(p < 0.5 ? a : b, -W / 2, -H / 2); g.restore();
      } else { const [dx, dy] = RICHTUNG[art] || RICHTUNG.links; g.drawImage(a, dx * W * q, dy * H * q); g.drawImage(b, dx * W * (q - 1), dy * H * (q - 1)); }
    }
    g.globalAlpha = 1;
  }
}

// Bildstörung: Streifen verrutschen seitlich, dazwischen farbige Balken. bild darf auch die Zeichenfläche selbst sein.
export function stoerung(g, bild, kraft, nr, farben) {
  let y = 0;
  for (let i = 0; y < H; i++) {
    const h = Math.min(H - y, Math.round(50 + 190 * streu(nr * 3 + i))), v = (streu(nr * 7 + i * 5) - 0.5) * 420 * kraft;
    if (i % 3 !== 1) { g.drawImage(bild, 0, y, W, h, v, y, W, h); g.drawImage(bild, 0, y, W, h, v > 0 ? v - W : v + W, y, W, h); }
    if (i % 4 === 2) { g.fillStyle = farben[i % farben.length]; g.fillRect(streu(nr + i) * W * 0.6, y, W * 0.5 * kraft, 14 + 22 * streu(i + nr)); }
    y += h;
  }
}

// ---------- Teilchen
function teilchen(g, art, x, y, gr, dreh) {
  g.save(); g.translate(x, y); g.rotate(dreh); g.beginPath();
  if (art === 0) g.rect(-gr / 2, -gr * 0.3, gr, gr * 0.6); else if (art === 1) g.arc(0, 0, gr * 0.42, 0, 7); else { g.moveTo(0, -gr * 0.6); g.lineTo(gr * 0.55, gr * 0.45); g.lineTo(-gr * 0.55, gr * 0.45); g.closePath(); }
  g.fill(); g.restore();
}
// Splitter fliegen von einem Punkt nach außen. q = Sekunden seit dem Knall
export function splitter(g, x, y, q, farben, saat, n = 22, kraft = 1) {
  if (q < 0 || q >= 0.8) return;
  g.save(); g.globalAlpha *= 1 - (q / 0.8) ** 3;
  for (let i = 0; i < n; i++) { const w = i / n * 6.283 + streu(i + saat) * 0.5, v = (330 + 480 * streu(i * 3 + saat)) * kraft * (1 - Math.exp(-5 * q)); g.fillStyle = farben[i % farben.length]; teilchen(g, i % 3, x + Math.cos(w) * v * 1.15, y + Math.sin(w) * v * 0.8 + 620 * q * q, (22 + 30 * streu(i + saat + 40)) * (1 - 0.5 * q), q * 14 * (streu(i + 9) - 0.5) + i); }
  g.restore();
}
// Konfetti schießt links und rechts unten hoch und fällt wieder
export function konfetti(g, q, farben, n = 54) {
  if (q < 0 || q >= 1.9) return;
  g.save(); g.globalAlpha *= klemm((1.9 - q) / 0.5);
  for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, auf = 1 - Math.exp(-2.6 * q), x = (s > 0 ? -30 : W + 30) + s * (180 + 760 * streu(i + 2)) * auf, y = H * 0.86 - (650 + 1150 * streu(i + 77)) * auf + 520 * q * q; g.fillStyle = farben[i % farben.length]; g.save(); g.translate(x, y); g.scale(1, Math.cos(q * 9 + i)); teilchen(g, i % 3, 0, 0, 30 + 26 * streu(i + 31), q * 5 * s + i); g.restore(); }
  g.restore();
}
// Tempolinien vom Rand zur Mitte, wie im Comic
export function tempolinien(g, t, kraft, farbe, mitte = H / 2) {
  if (kraft <= 0.02) return;
  const nr = Math.floor(t * 15); g.save(); g.globalAlpha *= 0.6 * klemm(kraft); g.fillStyle = farbe; g.beginPath();
  for (let i = 0; i < 34; i++) { const w = i / 34 * 6.283 + streu(i + nr) * 0.16, r = 560 + 420 * streu(i * 2 + nr) + 420 * (1 - klemm(kraft)), b = 0.012 + 0.018 * streu(i + 50); g.moveTo(W / 2 + Math.cos(w) * r, mitte + Math.sin(w) * r); g.lineTo(W / 2 + Math.cos(w - b) * 1900, mitte + Math.sin(w - b) * 1900); g.lineTo(W / 2 + Math.cos(w + b) * 1900, mitte + Math.sin(w + b) * 1900); }
  g.fill(); g.restore();
}

// ---------- Hintergrundmuster, damit nie eine leere Fläche steht. puls = Takt der Musik 0..1
export const MUSTER = 7;
export function muster(g, art, t, l, saat, puls = 0, band = null) {
  g.save(); g.fillStyle = g.strokeStyle = l.tinte; const hell = 1 + 0.9 * puls;
  if (art === 0) { // Strahlen
    g.globalAlpha = 0.07 * hell; g.translate(W / 2, 1050); g.rotate(t * 0.35 + 0.05 * puls);
    for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(-170, -1600); g.lineTo(170, -1600); g.fill(); }
  } else if (art === 1) { // Rasterpunkte, zur Ecke hin größer
    g.globalAlpha = 0.11 * hell; const z = 66;
    g.beginPath(); for (let y = 0; y < H / z + 1; y++) for (let x = 0; x < W / z + 1; x++) { const r = klemm((x * z + y * z * 0.8 - 1150 + 190 * Math.sin(t * 2) + 160 * puls) / 1500) * 30; if (r > 1.5) { const px = x * z + (y % 2) * 33, py = y * z; g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); } } g.fill();
  } else if (art === 2) { // schräge Streifen
    g.globalAlpha = 0.055 * hell; const v = (t * 210) % 240; g.beginPath();
    for (let x = -H - 240 + v; x < W + 240; x += 240) { g.moveTo(x, H); g.lineTo(x + 110, H); g.lineTo(x + 110 + H * 0.6, 0); g.lineTo(x + H * 0.6, 0); g.closePath(); } g.fill();
  } else if (art === 3) { // Ringe
    g.globalAlpha = 0.11 * hell; g.lineWidth = 8 + 16 * puls; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(W / 2, 1080, ((i * 210 + t * 330) % 1260) + 30, 0, 7); g.stroke(); }
  } else if (art === 4) { // Funken
    for (let i = 0; i < 40; i++) { g.globalAlpha = klemm((0.12 + 0.25 * streu(i + saat)) * hell); const r = (3 + streu(i + 60) * 11) * (1 + 0.7 * puls); g.beginPath(); g.arc(W * streu(i + saat + 9), H - ((H * streu(i + 3) + t * (150 + 260 * streu(i + 7))) % (H + 40)), r, 0, 7); g.fill(); }
  } else if (art === 5 && band) { // das wichtigste Wort läuft riesig durch den Hintergrund
    g.globalAlpha = 0.1 * hell; g.translate(W / 2, H / 2); g.rotate(-0.14);
    for (let i = -4; i <= 4; i++) { const v = ((t * 190 * (i % 2 ? 1 : -1)) % band.takt + band.takt) % band.takt; for (let x = v - band.takt - 760; x < 760; x += band.takt) g.drawImage(band.bild, x, i * 250 - 125); }
  } else { // Tunnel aus Rahmen
    g.globalAlpha = 0.12 * hell; g.translate(W / 2, 1000);
    for (let i = 0; i < 7; i++) { const q = ((i / 7 + t * 0.42) % 1) ** 2, b = 60 + 1700 * q; g.save(); g.rotate(0.5 * q + t * 0.15); g.lineWidth = 5 + 34 * q; g.strokeRect(-b / 2, -b * 0.7, b, b * 1.4); g.restore(); }
  }
  g.restore();
}
// Läuft im Hintergrund durch: ein Wort als Umriss, einmal vorgezeichnet
export function wortBand(wort, farbe, schrift) {
  const c = flaeche(8, 8), k = c.getContext('2d'), font = `210px ${schrift}`; k.font = font; const takt = Math.ceil(k.measureText(wort).width) + 90;
  c.width = Math.min(takt, 2400); c.height = 250; k.font = font; k.textBaseline = 'middle'; k.lineWidth = 7; k.strokeStyle = farbe; k.lineJoin = 'round'; k.strokeText(wort, 12, 130);
  return { bild: c, takt: c.width };
}

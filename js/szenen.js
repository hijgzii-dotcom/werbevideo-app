// Zeichnet jedes Bild des Erklärvideos. zeichne(g, t, plan, bilder) hängt nur von der Zeit ab, darum ist jedes Video wiederholbar.
import { istEmoji } from './skript.js';
import { zeichneLiegestuetz } from './figur.js';

export const W = 1080, H = 1920;
const FONT = 'WvaInter, Inter, system-ui, sans-serif';
const EMOJI_BASIS = 'https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/'; // Fluent Emoji von Microsoft, MIT-Lizenz
const MITTE_Y = 830, WECHSEL = 0.38;

// Verschiedene Looks, damit die Videos nicht alle gleich aussehen.
export const LOOKS = [
  { name: 'Nacht', oben: '#1a0f45', unten: '#4a1fa8', fleck: ['#ff4fa0', '#5b7bff', '#a24dff'], akzent: '#ffd23f', text: '#ffffff', karte: 'rgba(255,255,255,.13)', rand: 'rgba(255,255,255,.30)' },
  { name: 'Ozean', oben: '#04203f', unten: '#0b6f9e', fleck: ['#22e3c2', '#2f8bff', '#7af0ff'], akzent: '#ffe45c', text: '#ffffff', karte: 'rgba(255,255,255,.14)', rand: 'rgba(255,255,255,.32)' },
  { name: 'Abendrot', oben: '#3a0c2a', unten: '#d1433f', fleck: ['#ff9a3d', '#ff3d77', '#ffc65c'], akzent: '#ffe066', text: '#ffffff', karte: 'rgba(255,255,255,.15)', rand: 'rgba(255,255,255,.34)' },
  { name: 'Wald', oben: '#04271f', unten: '#0f8562', fleck: ['#c5ff4a', '#1fd6a0', '#0aa5a0'], akzent: '#d6ff52', text: '#ffffff', karte: 'rgba(255,255,255,.13)', rand: 'rgba(255,255,255,.30)' },
  { name: 'Sonne', oben: '#fff1cf', unten: '#ffc06a', fleck: ['#ff8a5c', '#ffe45c', '#ff9fc0'], akzent: '#e8361e', text: '#23160b', karte: 'rgba(255,255,255,.62)', rand: 'rgba(120,60,0,.20)' },
];

// ---------- Hilfen
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const aus = x => 1 - (1 - klemm(x)) ** 3;
const feder = x => { x = klemm(x); const c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
const streu = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const saatAus = s => [...String(s)].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7);
const schrift = (gr, dicke = 900) => `${dicke} ${gr}px ${FONT}`;
const neueFlaeche = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
const nf = (n, stellen, s) => new Intl.NumberFormat(s.sprache === 'en' ? 'en-US' : 'de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen }).format(n);
const mitEinheit = s => (s.einheit ? (s.sprache === 'en' && s.einheit === '%' ? '%' : ` ${s.einheit}`) : ''); // Englisch 9%, Deutsch 9 %
const stellenVon = n => Math.min(2, (String(n).split('.')[1] || '').length);

function kasten(g, x, y, b, h, r, fuellung, rand) {
  g.beginPath(); g.roundRect(x, y, b, h, r);
  if (fuellung) { g.fillStyle = fuellung; g.fill(); }
  if (rand) { g.strokeStyle = rand; g.lineWidth = 3; g.stroke(); }
}

// Bricht Text in Zeilen um und verkleinert die Schrift, bis alles passt.
function passend(g, text, breite, groesse, zeilenMax, dicke = 900) {
  for (let gr = groesse; ; gr -= 4) {
    g.font = schrift(gr, dicke);
    const zeilen = [];
    for (const wort of text.split(' ')) {
      const probe = zeilen.length ? `${zeilen.at(-1)} ${wort}` : wort;
      if (zeilen.length && g.measureText(probe).width <= breite) zeilen[zeilen.length - 1] = probe; else zeilen.push(wort);
    }
    if ((zeilen.length <= zeilenMax && zeilen.every(z => g.measureText(z).width <= breite)) || gr <= 28) return { zeilen, gr };
  }
}

function textBlock(g, text, x, y, { breite, groesse, zeilen = 2, farbe, dicke = 900, p = 1 }) {
  if (!text) return 0;
  const f = passend(g, text, breite, groesse, zeilen, dicke), hoehe = f.gr * 1.12;
  g.font = schrift(f.gr, dicke); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = farbe;
  f.zeilen.forEach((z, i) => {
    const q = aus(p * 1.6 - i * 0.25); if (q <= 0) return;
    g.save(); g.globalAlpha *= q; g.fillText(z, x, y + (i - (f.zeilen.length - 1) / 2) * hoehe + (1 - q) * 46); g.restore();
  });
  return f.zeilen.length * hoehe;
}

// ---------- Emojis als Bilder
const dateiname = e => [...e].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).join('-');
async function holeBild(zeichen) {
  const voll = dateiname(zeichen), ohne = dateiname(zeichen.replace(/\uFE0F/g, ''));
  for (const n of new Set([voll, `${ohne}-fe0f`, ohne])) {
    try { const r = await fetch(`${EMOJI_BASIS}${n}.webp`); if (r.ok) return await createImageBitmap(await r.blob()); } catch { /* nächster Name */ }
  }
  return null; // dann zeichnet das Gerät sein eigenes Emoji
}

export const emojisAus = szenen => [...new Set(szenen.flatMap(s => [s.icon, ...(s.klein || []), s.links?.icon, s.rechts?.icon, ...(s.schritte || []).map(x => x.icon)]).filter(e => e && istEmoji(e)))];

export async function ladeBilder(szenen) {
  const paare = await Promise.all(emojisAus(szenen).map(async e => {
    const bild = await holeBild(e), c = neueFlaeche(640, 640), g = c.getContext('2d');
    // Schatten einmal vorzeichnen, das spart beim Bauen viel Zeit.
    g.shadowColor = 'rgba(0,0,0,.38)'; g.shadowBlur = 34; g.shadowOffsetY = 22; g.imageSmoothingQuality = 'high';
    if (bild) g.drawImage(bild, 64, 52, 512, 512);
    else { g.font = '430px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(e, 320, 325); }
    return [e, c];
  }));
  return new Map(paare);
}

// Jeder Stil hat seine eigene Grundschrift, genau wie in den Vorbild-Videos. Alle Stile schreiben mit der Familie „WvaInter“,
// hier wird ausgetauscht, was dahinter steckt. Die größte Zahl bei weight ist die Obergrenze: 900 im Code wird bei Neon zu 700.
// Inter hat eine Anzeige-Form für große Schrift (enger, feinere Ecken), der Browser nimmt sie ab 32 Pixeln von allein.
const INTER_DATEI = 'inter-anzeige-variabel.woff2', GRUND = { neon: [INTER_DATEI, '100 750'], schlicht: [INTER_DATEI, '100 650'], strich: [INTER_DATEI, '100 800'], schritte: [INTER_DATEI, '100 800'], leucht: [INTER_DATEI, '100 700'], farbrausch: ['rubik-variabel.woff2', '300 700'], kugel: ['instrument-sans-variabel.woff2', '400 700'], wucht: ['archivo-variabel.woff2', '100 900', '62% 125%'] };
let grundDa = null, grundArt = '';
export async function ladeSchrift(stil = '') {
  const [datei, weight, stretch] = GRUND[stil] || [INTER_DATEI, '100 900'], art = datei + weight; if (grundArt === art) return;
  const f = await new FontFace('WvaInter', `url(${new URL(`./lib/${datei}`, import.meta.url).href})`, { weight, ...(stretch && { stretch }) }).load();
  if (grundDa) document.fonts.delete(grundDa); document.fonts.add(f); grundDa = f; grundArt = art;
}

function icon(g, bilder, e, x, y, groesse, { dreh = 0, alpha = 1 } = {}) {
  const b = bilder.get(e); if (!b || groesse <= 1 || alpha <= 0) return;
  const s = groesse * 1.25; // das vorgezeichnete Bild hat Rand für den Schatten
  g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(dreh); g.drawImage(b, -s / 2, -s / 2, s, s); g.restore();
}

// ---------- Hintergrund
let kleinBg = null;
function hintergrund(g, t, plan) {
  const l = plan.look, b = 135, h = 240; // klein zeichnen und hochziehen: weich und schnell
  kleinBg = kleinBg || neueFlaeche(b, h);
  const k = kleinBg.getContext('2d'), v = k.createLinearGradient(0, 0, b * 0.4, h);
  v.addColorStop(0, l.oben); v.addColorStop(1, l.unten); k.globalAlpha = 1; k.fillStyle = v; k.fillRect(0, 0, b, h);
  l.fleck.forEach((farbe, i) => {
    const s = plan.saat % 97 + i * 2.1, x = b * (0.5 + 0.48 * Math.sin(t * 0.23 + s)), y = h * (0.5 + 0.42 * Math.cos(t * 0.19 + s * 1.7)), r = 78;
    const f = k.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, farbe); f.addColorStop(1, `${farbe}00`);
    k.globalAlpha = 0.42; k.fillStyle = f; k.fillRect(x - r, y - r, r * 2, r * 2);
  });
  g.imageSmoothingEnabled = true; g.drawImage(kleinBg, 0, 0, W, H);
  g.save(); g.fillStyle = l.text; g.strokeStyle = l.text;
  const art = plan.saat % 3;
  if (art === 0) { // Punktraster
    g.globalAlpha = 0.13;
    for (let y = -90 + (t * 26) % 90; y < H; y += 90) for (let x = 45; x < W; x += 90) g.fillRect(x, y, 6, 6);
  } else if (art === 1) { // Ringe
    g.globalAlpha = 0.09; g.lineWidth = 5;
    for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(W / 2, MITTE_Y, ((i * 170 + t * 45) % 1190) + 40, 0, 7); g.stroke(); }
  } else { // schwebende Teilchen
    for (let i = 0; i < 46; i++) {
      g.globalAlpha = 0.08 + streu(i) * 0.22; const r = 3 + streu(i + 50) * 9;
      g.beginPath(); g.arc(W * streu(i + 9) + 26 * Math.sin(t + i), H - ((H * streu(i + 3) + t * (24 + 50 * streu(i + 7))) % (H + 40)) + 20, r, 0, 7); g.fill();
    }
  }
  g.restore();
}

function strahlen(g, t, x, y, r, farbe, alpha) {
  g.save(); g.translate(x, y); g.rotate(t * 0.25); g.fillStyle = farbe; g.globalAlpha *= alpha;
  for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-r * 0.12, -r); g.lineTo(r * 0.12, -r); g.closePath(); g.fill(); }
  g.restore();
}

// ---------- Szenen. u = Sekunden seit Szenenbeginn, d = Länge der Szene
const titel = (g, s, l, u, y = 355) => textBlock(g, s.titel, W / 2, y, { breite: 900, groesse: 100, farbe: l.text, p: u / 0.5 });
// Zeitpunkt, an dem Teil i von n erscheint: über die gesprochene Zeit verteilt.
const wann = (i, n, d) => 0.3 + (i * Math.max(0.35, (d - 1.1) * 0.8)) / n;

const ZEICHNER = {
  hook(g, s, l, u, d, b, t) {
    strahlen(g, t, W / 2, 980, 900, l.akzent, 0.13 * aus(u / 0.6));
    const p = feder(u / 0.45), wackel = u < 0.9 ? Math.sin(u * 34) * 0.05 * (0.9 - u) : 0;
    icon(g, b, s.icon, W / 2, 985 + 14 * Math.sin(t * 2.2), 520 * p, { dreh: wackel + 0.04 * Math.sin(t * 1.6) });
    textBlock(g, s.titel || s.text, W / 2, 480, { breite: 930, groesse: 158, zeilen: 3, farbe: l.text, p: u / 0.45 });
  },
  bild(g, s, l, u, d, b, t) {
    titel(g, s, l, u);
    const p = feder((u - 0.08) / 0.5);
    g.save(); g.translate(W / 2, MITTE_Y); g.beginPath(); g.arc(0, 0, Math.max(0, 300 * p), 0, 7); g.fillStyle = l.karte; g.fill();
    g.rotate(t * 0.4); g.setLineDash([26, 22]); g.lineWidth = 7; g.strokeStyle = l.akzent; g.beginPath(); g.arc(0, 0, Math.max(0, 335 * p), 0, 7); g.stroke(); g.restore();
    icon(g, b, s.icon, W / 2, MITTE_Y + 12 * Math.sin(t * 2), 430 * p, { dreh: 0.05 * Math.sin(t * 1.4) });
    const n = s.klein?.length || 0;
    (s.klein || []).forEach((e, i) => {
      const q = feder((u - wann(i, n, d) - 0.2) / 0.4), w = -Math.PI / 2 + (i + 0.5) * (2 * Math.PI / n) + t * 0.22;
      icon(g, b, e, W / 2 + Math.cos(w) * 370, MITTE_Y + Math.sin(w) * 345, 165 * q);
    });
  },
  vergleich(g, s, l, u, d, b, t) {
    titel(g, s, l, u);
    [s.links, s.rechts].forEach((k, i) => {
      const p = feder((u - 0.12 - i * Math.min(0.9, d * 0.22)) / 0.5); if (p <= 0) return;
      const x = i ? W / 2 + 25 : 65, breite = 465, y = MITTE_Y - 290;
      g.save(); g.globalAlpha *= klemm(p); g.translate((1 - p) * (i ? 300 : -300), 0);
      kasten(g, x, y, breite, 580, 46, l.karte, l.rand);
      icon(g, b, k.icon, x + breite / 2, y + 235 + 9 * Math.sin(t * 2 + i * 2), 310);
      textBlock(g, k.name, x + breite / 2, y + 480, { breite: breite - 50, groesse: 58, farbe: l.text }); g.restore();
    });
    const q = feder((u - 0.5 - Math.min(0.9, d * 0.22)) / 0.4);
    if (q > 0) {
      g.save(); g.translate(W / 2 - 1, MITTE_Y - 55); g.scale(q, q); g.beginPath(); g.arc(0, 0, 76, 0, 7); g.fillStyle = l.akzent; g.fill();
      g.fillStyle = l.akzent === '#e8361e' ? '#fff' : '#17110a'; g.font = schrift(s.zeichen === 'vs' ? 62 : 96); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.zeichen, 0, 5); g.restore();
    }
  },
  ablauf(g, s, l, u, d, b, t) {
    titel(g, s, l, u);
    const n = s.schritte.length, hoehe = Math.min(205, 700 / n), y0 = MITTE_Y - (n * hoehe) / 2 + 20, dunkel = l.akzent === '#e8361e' ? '#fff' : '#17110a';
    s.schritte.forEach((k, i) => {
      const u0 = wann(i, n, d), p = feder((u - u0) / 0.45), y = y0 + i * hoehe, mitte = y + (hoehe - 28) / 2;
      if (i) { // Verbindung wächst zum nächsten Schritt
        const v = aus((u - u0 + 0.2) / 0.3); g.strokeStyle = l.akzent; g.lineWidth = 9; g.beginPath(); g.moveTo(155, y - 28); g.lineTo(155, y - 28 + 28 * v); if (v > 0) g.stroke();
      }
      if (p <= 0) return;
      g.save(); g.globalAlpha *= klemm(p); g.translate((1 - p) * 220, 0);
      const jetzt = u >= u0 && (i === n - 1 || u < wann(i + 1, n, d));
      kasten(g, 85, y, 910, hoehe - 28, 38, l.karte, jetzt ? l.akzent : l.rand);
      g.beginPath(); g.arc(155, mitte, 40, 0, 7); g.fillStyle = l.akzent; g.fill();
      g.font = schrift(48); g.fillStyle = dunkel; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), 155, mitte + 3);
      icon(g, b, k.icon, 300, mitte + 5 * Math.sin(t * 2.4 + i), Math.min(150, hoehe - 50));
      const f = passend(g, k.name, 570, 60, 2); g.font = schrift(f.gr); g.textAlign = 'left'; g.fillStyle = l.text;
      f.zeilen.forEach((z, j) => g.fillText(z, 405, mitte + (j - (f.zeilen.length - 1) / 2) * f.gr * 1.08)); g.restore();
    });
  },
  zahl(g, s, l, u, d, b, t) {
    titel(g, s, l, u);
    strahlen(g, t, W / 2, MITTE_Y + 90, 620, l.akzent, 0.1);
    icon(g, b, s.icon, W / 2, MITTE_Y - 170 + 10 * Math.sin(t * 2), 270 * feder((u - 0.1) / 0.45));
    const p = aus((u - 0.25) / Math.min(1.3, d * 0.45)), txt = nf(s.wert * p, stellenVon(s.wert), s), ende = klemm((u - 0.25 - Math.min(1.3, d * 0.45)) / 0.3);
    const voll = `${nf(s.wert, stellenVon(s.wert), s)}${mitEinheit(s)}`, f = passend(g, voll.replace(/ /g, '\u00a0'), 900, 270, 1);
    g.save(); g.translate(W / 2, MITTE_Y + 140); const z = 1 + 0.09 * Math.sin(ende * Math.PI); g.scale(z, z);
    g.font = schrift(f.gr); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = l.akzent; g.globalAlpha *= aus((u - 0.15) / 0.3);
    g.fillText(`${txt}${mitEinheit(s)}`, 0, 0); g.restore();
  },
  balken(g, s, l, u, d) {
    titel(g, s, l, u);
    const n = s.werte.length, max = Math.max(...s.werte.map(w => w.wert)), hoehe = Math.min(210, 640 / n), y0 = MITTE_Y - (n * hoehe) / 2 + 20;
    s.werte.forEach((w, i) => {
      const u0 = 0.25 + i * Math.min(0.7, d * 0.15), p = aus((u - u0) / 0.9), y = y0 + i * hoehe, a = aus((u - u0 + 0.1) / 0.3); if (a <= 0) return;
      g.save(); g.globalAlpha *= a; g.textBaseline = 'middle'; g.fillStyle = l.text;
      const f = passend(g, w.name, 560, 54, 1, 700); g.font = schrift(f.gr, 700); g.textAlign = 'left'; g.fillText(w.name, 90, y + 30);
      g.font = schrift(58); g.textAlign = 'right'; g.fillText(`${nf(w.wert * p, stellenVon(w.wert), s)}${mitEinheit(s)}`, 990, y + 30);
      kasten(g, 90, y + 72, 900, 66, 33, l.karte);
      if (w.wert > 0) kasten(g, 90, y + 72, Math.max(66, 900 * (w.wert / max) * p), 66, 33, w.wert === max ? l.akzent : l.fleck[1]);
      g.restore();
    });
  },
  menge(g, s, l, u, d, b, t) {
    titel(g, s, l, u);
    for (let i = 0; i < 10; i++) {
      const p = feder((u - 0.15 - i * 0.06) / 0.4), x = 190 + (i % 5) * 175, y = MITTE_Y - 150 + Math.floor(i / 5) * 190;
      const an = i < s.davon, hell = an ? aus((u - 0.9 - i * 0.07) / 0.25) : 0;
      if (hell > 0) { g.save(); g.globalAlpha *= hell * 0.95; kasten(g, x - 80, y - 85, 160, 170, 34, l.karte, l.akzent); g.restore(); }
      icon(g, b, s.icon, x, y + (an ? 5 * Math.sin(t * 3 + i) : 0), 135 * p, { alpha: an ? 1 : 1 - 0.72 * aus((u - 0.9) / 0.4) });
    }
    textBlock(g, `${s.davon} ${s.sprache === 'en' ? 'out of' : 'von'} 10`, W / 2, MITTE_Y + 215, { breite: 900, groesse: 130, zeilen: 1, farbe: l.akzent, p: (u - 1) / 0.5 });
    textBlock(g, s.name, W / 2, MITTE_Y + 320, { breite: 880, groesse: 60, zeilen: 1, farbe: l.text, dicke: 700, p: (u - 1.15) / 0.5 });
  },
  figur(g, s, l, u, d, b, t) { // Person bei Liegestützen, wird mit staerke kräftiger
    titel(g, s, l, u);
    strahlen(g, t, W / 2, MITTE_Y + 40, 760, l.akzent, 0.09);
    const p = aus(u / 0.45);
    g.save(); g.globalAlpha *= p; zeichneLiegestuetz(g, l, t, W / 2 + 20 + (1 - p) * 260, MITTE_Y + 285, { staerke: s.staerke, zoom: 1.13 }); g.restore();
    const q = feder((u - 0.35) / 0.45);
    if (s.marke && q > 0) {
      g.save(); g.translate(W / 2, MITTE_Y - 235); g.scale(q, q); const f = passend(g, s.marke, 620, 84, 1), br = g.measureText(s.marke).width + 100;
      kasten(g, -br / 2, -72, br, 144, 72, l.akzent); g.font = schrift(f.gr); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = l.akzent === '#e8361e' ? '#fff' : '#17110a'; g.fillText(s.marke, 0, 4); g.restore();
    }
  },
  kurve(g, s, l, u, d, b, t) { // Verlauf ohne Zahlen: steigt, fällt oder flacht ab
    titel(g, s, l, u);
    const x0 = 150, y0 = MITTE_Y + 290, br = 780, ho = 520, p = aus((u - 0.3) / Math.max(1.2, d * 0.6));
    const hoehe = { abflachend: x => (1 - Math.exp(-4.2 * x)) / 0.985 * 0.86, steigend: x => 0.06 + 0.86 * x ** 1.5, fallend: x => 0.9 - 0.8 * x ** 0.8 }[s.form];
    g.save(); g.globalAlpha *= aus(u / 0.4); kasten(g, 90, y0 - ho - 50, 900, ho + 150, 46, l.karte, l.rand);
    g.strokeStyle = l.text; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0, y0 - ho); g.lineTo(x0, y0); g.lineTo(x0 + br, y0); g.stroke();
    g.font = schrift(44, 700); g.fillStyle = l.text; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(s.von, x0, y0 + 50); g.textAlign = 'right'; g.fillText(s.bis, x0 + br, y0 + 50); g.restore();
    if (p <= 0) return;
    const punkt = x => [x0 + 10 + (br - 60) * x, y0 - 10 - (ho - 40) * hoehe(x)];
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...punkt(0)); for (let i = 1; i <= 60; i++) g.lineTo(...punkt(p * i / 60));
    g.strokeStyle = l.akzent; g.lineWidth = 20; g.stroke(); const [ex, ey] = punkt(p); g.lineTo(ex, y0 - 6); g.lineTo(x0 + 10, y0 - 6); g.closePath(); g.globalAlpha *= 0.16; g.fillStyle = l.akzent; g.fill(); g.restore();
    icon(g, b, s.icon, ex, ey - 8 + 5 * Math.sin(t * 3), 150 * feder((u - 0.3) / 0.4));
  },
  schluss(g, s, l, u, d, b, t) {
    textBlock(g, s.titel, W / 2, 400, { breite: 930, groesse: 128, zeilen: 3, farbe: l.text, p: u / 0.5 });
    strahlen(g, t, W / 2, 850, 640, l.akzent, 0.12);
    icon(g, b, s.icon, W / 2, 830 + 14 * Math.sin(t * 2.3), 390 * feder((u - 0.1) / 0.5), { dreh: 0.06 * Math.sin(t * 2) });
    const p = feder((u - Math.min(1.2, d * 0.35)) / 0.45);
    if (p > 0) {
      g.save(); g.translate(W / 2, 1165); const z = p * (1 + 0.025 * Math.sin(t * 6)); g.scale(z, z); kasten(g, -390, -56, 780, 112, 56, l.akzent);
      g.font = schrift(50); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = l.akzent === '#e8361e' ? '#fff' : '#17110a'; g.fillText(s.sprache === 'en' ? 'Write it in the comments' : 'Schreib es in die Kommentare', 0, 3); g.restore();
    }
  },
};

// ---------- Untertitel: kurze Gruppen, das gesprochene Wort leuchtet
export function untertitelGruppen(woerter) {
  const gruppen = [];
  for (const w of woerter) {
    const g = gruppen.at(-1), laenge = g ? g.woerter.reduce((n, x) => n + x.wort.length + 1, 0) + w.wort.length : 0;
    if (!g || g.voll || laenge > 26 || g.woerter.length >= 5) gruppen.push({ woerter: [w] }); else g.woerter.push(w);
    if (/[.!?…,:]$/.test(w.wort) && gruppen.at(-1).woerter.length > 1) gruppen.at(-1).voll = true;
    if (/[.!?…]$/.test(w.wort)) gruppen.at(-1).voll = true;
  }
  // Kein einzelnes Wort allein stehen lassen: eins von der Gruppe davor dazuholen.
  for (let i = 1; i < gruppen.length; i++) {
    const vor = gruppen[i - 1].woerter, hier = gruppen[i].woerter;
    if (hier.length === 1 && vor.length > 2 && !/[.!?…]$/.test(vor.at(-1).wort)) hier.unshift(vor.pop());
  }
  return gruppen.map(({ woerter: ws }) => ({ woerter: ws, start: ws[0].start, ende: ws.at(-1).ende }));
}

function untertitel(g, t, plan) {
  let nr = plan.gruppen.findIndex((x, i) => t >= x.start - 0.04 && t < (plan.gruppen[i + 1]?.start ?? x.ende + 0.5) - 0.04);
  if (nr < 0) return;
  const gr = plan.gruppen[nr]; if (t > gr.ende + 0.45) return;
  const y = 1390, breiteMax = 830;
  const f = passend(g, gr.woerter.map(w => w.wort).join(' '), breiteMax, 74, 2), zh = f.gr * 1.28, p = feder((t - gr.start + 0.04) / 0.18);
  g.save(); g.translate(W / 2, y); g.scale(0.9 + 0.1 * p, 0.9 + 0.1 * p); g.font = schrift(f.gr); g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
  const leer = g.measureText(' ').width; let i = 0;
  f.zeilen.forEach((zeile, z) => {
    let x = -g.measureText(zeile).width / 2; const yy = (z - (f.zeilen.length - 1) / 2) * zh;
    for (const wort of zeile.split(' ')) {
      const w = gr.woerter[i++], b = g.measureText(wort).width, an = w && t >= w.start - 0.03 && t < (gr.woerter[i]?.start ?? gr.ende + 0.5) - 0.03;
      g.strokeStyle = 'rgba(0,0,0,.88)'; g.lineWidth = f.gr * 0.24; g.strokeText(wort, x, yy); g.fillStyle = an ? (plan.look.akzent === '#e8361e' ? '#ffd23f' : plan.look.akzent) : '#fff'; g.fillText(wort, x, yy);
      x += b + leer;
    }
  });
  g.restore();
}

function fortschritt(g, t, plan) {
  const n = plan.szenen.length, b = (W - 180 - (n - 1) * 10) / n;
  plan.szenen.forEach((s, i) => {
    const x = 90 + i * (b + 10); g.save(); g.globalAlpha = 0.28; kasten(g, x, 172, b, 9, 5, plan.look.text); g.restore();
    const p = klemm((t - s.start) / (s.ende - s.start)); if (p > 0) kasten(g, x, 172, Math.max(9, b * p), 9, 5, plan.look.akzent);
  });
}

export function zeichne(g, t, plan, bilder) {
  g.globalAlpha = 1; hintergrund(g, t, plan);
  let nr = plan.szenen.findIndex(s => t < s.ende); if (nr < 0) nr = plan.szenen.length - 1;
  const male = (i, versatz, alpha, zoom) => {
    const s = plan.szenen[i], u = t - s.start, d = s.ende - s.start; g.save(); g.globalAlpha = alpha;
    g.translate(W / 2 + versatz.x, MITTE_Y + versatz.y); g.scale(zoom, zoom); g.translate(-W / 2, -MITTE_Y); ZEICHNER[s.typ](g, s, plan.look, u, d, bilder, t); g.restore();
  };
  const s = plan.szenen[nr], u = t - s.start, w = aus(u / WECHSEL), art = (plan.saat + nr) % 3;
  if (nr && u < WECHSEL) { // alte Szene geht, neue kommt
    if (art === 0) male(nr - 1, { x: -W * w, y: 0 }, 1 - w, 1); else if (art === 1) male(nr - 1, { x: 0, y: -900 * w }, 1 - w, 1); else male(nr - 1, { x: 0, y: 0 }, 1 - w, 1 + 0.6 * w);
    const rest = 1 - w;
    if (art === 0) male(nr, { x: W * 0.7 * rest, y: 0 }, w, 1); else if (art === 1) male(nr, { x: 0, y: 700 * rest }, w, 1); else male(nr, { x: 0, y: 0 }, w, 0.6 + 0.4 * w);
  } else male(nr, { x: 0, y: 0 }, 1, 1 + 0.018 * klemm(u / (s.ende - s.start)));
  fortschritt(g, t, plan); untertitel(g, t, plan);
}

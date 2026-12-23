// Videostil „Power": laute Stimme, riesige Schrift im Takt der Wörter, harte Farbwechsel, Wischer und gezeichnete Figuren.
// zeichnePower(g, t, plan, bilder) hängt nur von der Zeit ab, darum ist jedes Video wiederholbar.
const istEmoji = s => /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(s);

const W = 1080, H = 1920, WISCH = 0.3;
const SCHRIFT = 'WvaBreit, "Arial Black", sans-serif', ZITAT = 'WvaZitat, Georgia, serif';
const EMOJI_BASIS = 'https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-mono@1.1.0/assets/'; // Fluent Emoji von Microsoft, MIT-Lizenz

const DUNKEL = '#0e0e11', HELL = '#f6efe4', ROT = '#e5432b';
export const PALETTEN = ['#ffc42e', '#ff6a3d', '#49dc9a', '#58b4ff', '#ff7fb0'];
// Drei Hintergründe wechseln sich ab: dunkel, farbig, hell.
const flaechen = farbe => [
  { grund: DUNKEL, tinte: HELL, akzent: farbe, kasten: farbe, kastenText: DUNKEL },
  { grund: farbe, tinte: DUNKEL, akzent: ROT, kasten: DUNKEL, kastenText: farbe },
  { grund: HELL, tinte: DUNKEL, akzent: ROT, kasten: DUNKEL, kastenText: farbe },
];

// ---------- Hilfen
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const aus = x => 1 - (1 - klemm(x)) ** 3;
const beide = x => { x = klemm(x); return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
const feder = x => { x = klemm(x); const c = 2.2; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
const streu = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const flaeche = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
const mische = (a, b, p) => a + (b - a) * p;
const nf = (n, s) => new Intl.NumberFormat(s.sprache === 'en' ? 'en-US' : 'de-DE', { maximumFractionDigits: 2 }).format(n), prozent = s => (s.einheit === '%' ? (s.sprache === 'en' ? '%' : ' %') : '');

// ---------- Text
const messer = () => (messer.g ||= flaeche(8, 8).getContext('2d'));
const breite = (t, gr, font = SCHRIFT) => { const g = messer(); g.font = `100px ${font}`; return g.measureText(t).width * gr / 100; };

// Teilt die Wörter in Zeilen: normale Wörter kleiner, betonte füllen fast die ganze Breite.
// Sprechblase: die Figur im Video redet selbst, entweder ihr innerer Gedanke oder die Zwischenfrage des Zuschauers.
const istZitat = s => s.stimme === 'jammern' || s.stimme === 'frage';
function setzeText(woerter, bMax, hMax, zitat) {
  const font = zitat ? ZITAT : SCHRIFT, gross = w => (zitat ? w.wort : w.wort.toUpperCase());
  for (let f = 1; ; f -= 0.06) {
    const zeilen = []; let lauf = [];
    const schliesse = () => {
      if (!lauf.length) return;
      const betont = lauf[0].betont && !zitat; let gr = (zitat ? 122 : betont ? 128 : 94) * f, teil = [], teile = [];
      const breiteste = Math.max(...lauf.map(w => breite(gross(w), 1, font)));
      gr = Math.min(gr, bMax / breiteste);
      const umbruch = max => { teile = []; teil = []; for (const w of lauf) { if (teil.length && breite([...teil, w].map(gross).join(' '), gr, font) > max) { teile.push(teil); teil = []; } teil.push(w); } teile.push(teil); return teile.length; };
      const n = umbruch(bMax); let max = bMax; // Zeilen gleich lang machen, damit kein Wort allein hängt
      while (n > 1 && max > breiteste * gr + 24 && umbruch(max - 24) === n) max -= 24;
      umbruch(max);
      for (const x of teile) { // betonte Zeilen so groß wie möglich
        const g2 = betont ? Math.min(230 * f, bMax / breite(x.map(gross).join(' '), 1, font)) : gr;
        zeilen.push({ woerter: x, gr: g2, betont, text: x.map(gross).join(' ') });
      }
      lauf = [];
    };
    for (const w of woerter) { if (lauf.length && lauf[0].betont !== w.betont) schliesse(); lauf.push(w); }
    schliesse();
    const hoehe = zeilen.reduce((n, z) => n + z.gr * (z.betont ? 1.16 : 1.1), 0);
    if (hoehe <= hMax || f < 0.4) return { zeilen, hoehe, font, gross };
  }
}

function maleText(g, satz, x, y, t, l, { mitte = false, kasten = false, bMax }) {
  g.textBaseline = 'middle'; g.textAlign = 'left';
  for (const z of satz.zeilen) {
    const zh = z.gr * (z.betont ? 1.16 : 1.1), my = y + zh / 2; g.font = `${z.gr}px ${satz.font}`;
    const ganz = g.measureText(z.text).width, leer = g.measureText(' ').width; let wx = mitte ? x + (bMax - ganz) / 2 : x;
    if (z.betont && kasten) { // Kasten wischt hinter die betonte Zeile
      const p = aus((t - z.woerter[0].start + 0.06) / 0.16);
      if (p > 0) { g.save(); g.translate(wx - 18, my); g.rotate(-0.012); g.fillStyle = l.kasten; g.fillRect(0, -zh * 0.5, (ganz + 36) * p, zh * 0.96); g.restore(); }
    }
    for (const w of z.woerter) {
      const s = satz.gross(w), b = g.measureText(s).width, p = klemm((t - w.start + 0.07) / 0.17);
      if (p > 0) {
        const gr = 1 + (z.betont ? 0.9 : 0.45) * (1 - feder(p));
        g.save(); g.globalAlpha *= klemm(p * 2.2); g.translate(wx + b / 2, my + z.gr * 0.04); g.scale(gr, gr);
        g.fillStyle = z.betont ? (kasten ? l.kastenText : l.akzent) : l.tinte; g.fillText(s, -b / 2, 0); g.restore();
      }
      wx += b + leer;
    }
    y += zh;
  }
}

// ---------- Hintergrundmuster, damit nie eine leere Fläche steht
function muster(g, art, t, l, saat) {
  g.save(); g.fillStyle = g.strokeStyle = l.tinte;
  if (art === 0) { // Strahlen
    g.globalAlpha = 0.06; g.translate(W / 2, 1050); g.rotate(t * 0.22);
    for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(-170, -1600); g.lineTo(170, -1600); g.fill(); }
  } else if (art === 1) { // Rasterpunkte, zur Ecke hin größer
    g.globalAlpha = 0.1; const z = 66;
    g.beginPath(); for (let y = 0; y < H / z + 1; y++) for (let x = 0; x < W / z + 1; x++) { const r = klemm((x * z + y * z * 0.8 - 1150 + 90 * Math.sin(t * 1.3)) / 1500) * 27; if (r > 1.5) { const px = x * z + (y % 2) * 33, py = y * z; g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); } } g.fill();
  } else if (art === 2) { // schräge Streifen
    g.globalAlpha = 0.045; const v = (t * 130) % 240; g.beginPath();
    for (let x = -H - 240 + v; x < W + 240; x += 240) { g.moveTo(x, H); g.lineTo(x + 110, H); g.lineTo(x + 110 + H * 0.6, 0); g.lineTo(x + H * 0.6, 0); g.closePath(); } g.fill();
  } else if (art === 3) { // Ringe
    g.globalAlpha = 0.1; g.lineWidth = 7; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(W / 2, 1080, ((i * 210 + t * 230) % 1260) + 30, 0, 7); g.stroke(); }
  } else { // Funken
    for (let i = 0; i < 40; i++) { g.globalAlpha = 0.12 + 0.25 * streu(i + saat); const r = 3 + streu(i + 60) * 9; g.beginPath(); g.arc(W * streu(i + saat + 9), H - ((H * streu(i + 3) + t * (90 + 170 * streu(i + 7))) % (H + 40)), r, 0, 7); g.fill(); }
  }
  g.restore();
}

// ---------- Strichfigur. Alle Posen sind Gelenkpunkte, Ursprung = Boden unter der Figur, Höhe ca. 640
const strich = (g, dicke, ...p) => { g.lineWidth = dicke; g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.stroke(); };
function knick(a, b, l1, l2, seite) { // Ellbogen oder Knie
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01), m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * seite;
  return [a[0] + (dx * m - dy * h) / d, a[1] + (dy * m + dx * h) / d];
}
function gesicht(g, x, y, r, l, art, t, blick = 0) {
  g.fillStyle = l.tinte; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = g.strokeStyle = l.grund; g.lineWidth = r * 0.13; g.lineCap = 'round';
  const ax = x + blick * r * 0.35, auf = (t % 2.6) > 0.12;
  if (art === 'muede') for (const s of [-1, 1]) { g.beginPath(); g.moveTo(ax + s * r * 0.35 - r * 0.15, y - r * 0.1); g.lineTo(ax + s * r * 0.35 + r * 0.15, y - r * 0.05); g.stroke(); }
  else for (const s of [-1, 1]) { g.beginPath(); g.ellipse(ax + s * r * 0.34, y - r * 0.12, r * 0.12, auf ? r * 0.17 : r * 0.03, 0, 0, 7); g.fill(); if (art === 'wut') { g.beginPath(); g.moveTo(ax + s * r * 0.58, y - r * 0.5); g.lineTo(ax + s * r * 0.16, y - r * 0.32); g.stroke(); } }
  if (art === 'freude') { g.beginPath(); g.arc(ax, y + r * 0.16, r * 0.42, 0.1, Math.PI - 0.1); g.closePath(); g.fill(); }
  else if (art === 'staunt') { g.beginPath(); g.ellipse(ax, y + r * 0.45, r * 0.15, r * 0.2, 0, 0, 7); g.fill(); }
  else if (art === 'wut') { g.beginPath(); g.ellipse(ax, y + r * 0.45, r * 0.26, r * (0.16 + 0.12 * Math.abs(Math.sin(t * 9))), 0, 0, 7); g.fill(); }
  else { g.beginPath(); g.moveTo(ax - r * 0.22, y + r * 0.48); g.lineTo(ax + r * 0.22, y + r * 0.45); g.stroke(); }
}

const POSEN = {
  wundert: t => { const z = 14 * Math.sin(t * 5); return { hals: [10, -448], huefte: [0, -245], kopf: [22 + 8 * Math.sin(t * 2.5), -530], haende: [[-205, -405 - z], [205, -405 - z]], fuesse: [[-62, 0], [62, 0]], gesicht: 'staunt' }; },
  steht: t => ({ hals: [0, -452 + 4 * Math.sin(t * 3)], huefte: [0, -247], haende: [[-105, -232], [105, -232]], fuesse: [[-58, 0], [58, 0]], gesicht: 'neutral' }),
  muede: t => ({ hals: [34, -395 + 7 * Math.sin(t * 2)], huefte: [0, -225], kopf: [72, -462 + 10 * Math.sin(t * 2)], haende: [[8, -170], [78, -165]], fuesse: [[-55, 0], [50, 0]], gesicht: 'muede' }),
  jubelt: t => { const s = Math.abs(Math.sin(t * 6.5)) * 70; return { hoch: s, hals: [0, -445], huefte: [0, -240], haende: [[-165, -665 + 16 * Math.sin(t * 13)], [165, -665 - 16 * Math.sin(t * 13)]], fuesse: [[-90 - s * 0.3, s * 0.35], [90 + s * 0.3, s * 0.35]], gesicht: 'freude' }; },
  rennt: t => { const w = t * 13; return { hoch: Math.abs(Math.sin(w)) * 26, hals: [55, -435], huefte: [0, -240], haende: [[55 + 150 * Math.sin(w), -300 - 40 * Math.cos(w)], [55 - 150 * Math.sin(w), -300 + 40 * Math.cos(w)]], fuesse: [[-150 * Math.sin(w), -70 + 70 * Math.cos(w)], [150 * Math.sin(w), -70 - 70 * Math.cos(w)]], gesicht: 'neutral', lauf: true }; },
  schreit: t => ({ hals: [18 + 5 * Math.sin(t * 40), -440], huefte: [0, -235], haende: [[-120, -330], [250, -470 + 8 * Math.sin(t * 30)]], fuesse: [[-90, 0], [85, 0]], gesicht: 'wut' }),
  sitzt: t => ({ hals: [-20, -345 + 5 * Math.sin(t * 2)], huefte: [-50, -150], haende: [[90, -200], [105, -190]], fuesse: [[95, 0], [135, 0]], gesicht: 'muede', stuhl: true }),
};

function figur(g, l, t, x, y, zoom, pose, k = 0.2) {
  g.save(); g.translate(x, y); g.scale(zoom, zoom); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = l.tinte;
  if (pose === 'liegestuetz' || pose === 'zittert') {
    const zitter = pose === 'zittert' ? 7 * Math.sin(t * 61) : 0, tief = pose === 'zittert' ? 0.62 + 0.12 * Math.sin(t * 5) : 0.5 - 0.5 * Math.cos(t * 5.2);
    const fuss = [390, -28], hoehe = 300 - 185 * tief, sch = [-215 + 18 * tief + zitter, -hoehe], hand = [-235, -16], hu = [mische(fuss[0], sch[0], 0.53), mische(fuss[1], sch[1], 0.53) + 5 * zitter / 7];
    g.save(); g.globalAlpha *= 0.18; g.fillStyle = l.tinte; g.beginPath(); g.ellipse(60, 12, 480, 20, 0, 0, 7); g.fill(); g.restore();
    const arm = dx => { const s = [sch[0] + dx, sch[1]], h = [hand[0] + dx, hand[1]], e = knick(s, h, 152, 152, -1); strich(g, 36 + 84 * k, s, e); strich(g, 30 + 40 * k, e, h); strich(g, 34, h, [h[0] - 34, h[1] + 2]); };
    g.save(); g.globalAlpha *= 0.45; arm(46); g.restore();
    strich(g, 40, hu, fuss); strich(g, 34, fuss, [fuss[0] + 12, fuss[1] - 44]);
    // Rumpf wird zur Brust hin breiter
    g.fillStyle = l.tinte; const w = Math.atan2(sch[1] - hu[1], sch[0] - hu[0]), nx = Math.cos(w + Math.PI / 2), ny = Math.sin(w + Math.PI / 2), o = 24 + 34 * k, u = 26 + 72 * k;
    g.beginPath(); g.moveTo(hu[0] + nx * 24, hu[1] + ny * 24); g.lineTo(sch[0] + nx * o, sch[1] + ny * o); g.lineTo(sch[0] - nx * u, sch[1] - ny * u); g.lineTo(hu[0] - nx * 24, hu[1] - ny * 24); g.closePath(); g.fill(); g.lineWidth = 26; g.stroke();
    g.save(); g.strokeStyle = l.akzent; strich(g, 58, [hu[0] - 22, hu[1] - 2], [mische(hu[0], fuss[0], 0.3), mische(hu[1], fuss[1], 0.3)]); g.restore();
    g.save(); g.strokeStyle = l.grund; g.lineWidth = 9; const s0 = sch, e0 = knick(s0, hand, 152, 152, -1); g.beginPath(); // helle Kante trennt Arm und Körper
    strich(g, 50 + 84 * k, s0, e0); g.restore(); arm(0);
    gesicht(g, sch[0] - 88, sch[1] - 52, 62, l, 'wut', t, -1);
  } else {
    const p = POSEN[pose] ? POSEN[pose](t) : POSEN.steht(t), hoch = p.hoch || 0;
    g.save(); g.globalAlpha *= 0.18; g.fillStyle = l.tinte; g.beginPath(); g.ellipse(0, 12, 190 - hoch, 18, 0, 0, 7); g.fill(); g.restore(); g.translate(0, -hoch);
    if (p.stuhl) { g.save(); g.strokeStyle = l.akzent; strich(g, 26, [-150, -330], [-140, -120], [60, -120]); strich(g, 22, [-130, -120], [-145, 0]); strich(g, 22, [45, -120], [55, 0]); g.restore(); }
    p.fuesse.forEach((f, i) => { const kn = knick(p.huefte, f, 128, 128, p.lauf || p.stuhl ? -1 : i ? -1 : 1); strich(g, 36, p.huefte, kn, f); strich(g, 34, f, [f[0] + (p.lauf || p.stuhl || i ? 30 : -30), f[1]]); });
    strich(g, 44 + 40 * k, p.hals, p.huefte);
    p.haende.forEach((h, i) => { const s = [p.hals[0] + (i ? 14 : -14), p.hals[1] + 28], e = knick(s, h, 118, 118, p.lauf ? 1 : i ? 1 : -1); strich(g, 32 + 40 * k, s, e); strich(g, 28 + 18 * k, e, h); });
    const ko = p.kopf || [p.hals[0], p.hals[1] - 78]; gesicht(g, ko[0], ko[1], 68, l, p.gesicht, t, p.lauf || pose === 'schreit' ? 1 : 0);
  }
  g.restore();
}

// ---------- Einfarbige Emojis als flache Symbole
const dateiname = e => [...e].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).join('-');
async function holeSymbol(zeichen) {
  const voll = dateiname(zeichen), ohne = dateiname(zeichen.replace(/\uFE0F/g, ''));
  for (const n of new Set([voll, `${ohne}-fe0f`, ohne])) {
    try {
      const r = await fetch(`${EMOJI_BASIS}${n}.svg`); if (!r.ok) continue;
      const svg = (await r.text()).replace(/<svg[^>]*>/, m => m.replace(/width="\d+"/, 'width="640"').replace(/height="\d+"/, 'height="640"'));
      const bild = new Image(); bild.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; await bild.decode(); return bild;
    } catch { /* nächster Name */ }
  }
  return null;
}
let schrift = null;
export function ladeSchriftPower() {
  const lib = n => new URL(`./lib/${n}`, import.meta.url).href;
  return schrift ||= Promise.all([['WvaBreit', 'archivo-breit-900.woff2'], ['WvaZitat', 'dm-serif-italic.woff2']].map(async ([name, datei]) => { document.fonts.add(await new FontFace(name, `url(${lib(datei)})`).load()); })).catch(e => { schrift = null; throw e; });
}
export async function ladePower(szenen) {
  const alle = [...new Set(['🔥', '❓', ...szenen.flatMap(s => [s.bild?.icon, ...(s.bild?.icons || [])])].filter(e => e && istEmoji(e)))], bilder = new Map();
  await Promise.all(alle.map(async e => {
    const c = flaeche(640, 640), g = c.getContext('2d'), b = await holeSymbol(e);
    if (b) g.drawImage(b, 0, 0, 640, 640); else { g.font = '480px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 320, 340); }
    bilder.set(e, c);
  }));
  return bilder;
}
function symbol(g, bilder, e, farbe, x, y, gr, dreh = 0) {
  if (!bilder.has(e) || gr <= 1) return;
  const key = e + farbe; let c = bilder.get(key);
  if (!c) { c = flaeche(640, 640); const k = c.getContext('2d'); k.drawImage(bilder.get(e), 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = farbe; k.fillRect(0, 0, 640, 640); bilder.set(key, c); }
  g.save(); g.translate(x, y); g.rotate(dreh); g.drawImage(c, -gr / 2, -gr / 2, gr, gr); g.restore();
}

function stosslinien(g, x, y, r, p, farbe, n = 14) { // Linien platzen nach außen
  if (p <= 0 || p >= 1) return;
  g.save(); g.strokeStyle = farbe; g.lineCap = 'round'; g.lineWidth = 16 * (1 - p); g.beginPath();
  for (let i = 0; i < n; i++) { const w = i / n * 2 * Math.PI + 0.2, a = r * (0.9 + 0.75 * aus(p)), b = a + r * 0.42 * (1 - p); g.moveTo(x + Math.cos(w) * a, y + Math.sin(w) * a); g.lineTo(x + Math.cos(w) * b, y + Math.sin(w) * b); }
  g.stroke(); g.restore();
}

// ---------- Bilder. u = Sekunden seit Beginn, d = Länge, laut = Lautstärke der Stimme 0..1
const BILDER = {
  figur(g, s, l, u, d, b, t, laut, x, y, z) {
    const p = feder(u / 0.28), pose = s.pose, liegt = pose === 'liegestuetz' || pose === 'zittert';
    stosslinien(g, x, y, liegt ? 420 : 330, u / 0.45, l.akzent);
    if (pose === 'zittert') for (let i = 0; i < 3; i++) symbol(g, b, '🔥', i % 2 ? ROT : l.akzent, x - 330 * z + i * 118 * z, y - (20 + 24 * Math.sin(t * 13 + i * 2)) * z, (190 + 46 * Math.sin(t * 17 + i * 3)) * z * p, 0.12 * Math.sin(t * 11 + i));
    figur(g, l, t, x - (liegt ? 55 : 0) * z, y + (liegt ? 210 : 330) * z, (liegt ? 1.02 : 1.08) * z * mische(0.6, 1, p), pose, (s.staerke ?? 2) / 10);
    if (pose === 'wundert') for (const [i, dx, dy, gr] of [[0, -215, -400, 130], [1, 225, -440, 170], [2, 330, -230, 100]]) symbol(g, b, '❓', i === 1 ? ROT : l.akzent, x + dx * z, y + dy * 0.55 * z + 12 * Math.sin(t * 6 + i * 2), gr * z * feder((u - 0.12 - i * 0.1) / 0.25), 0.2 * Math.sin(t * 5 + i));
    if (pose === 'schreit') for (let i = 0; i < 3; i++) { const q = (t * 1.8 + i / 3) % 1; g.save(); g.globalAlpha *= (1 - q) * (0.4 + laut); g.strokeStyle = l.akzent; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.arc(x + 80 * z, y - 215 * z, (110 + 230 * q) * z, -0.5, 0.5); g.stroke(); g.restore(); }
  },
  icon(g, s, l, u, d, b, t, laut, x, y, z) {
    const e = s.effekt, gr = 560 * z; let dx = 0, dy = 0, dreh = 0, sk = feder(u / 0.25);
    if (e === 'klingelt') dreh = 0.16 * Math.sin(t * 38) * (0.4 + laut);
    else if (e === 'stampft') { sk = mische(2.6, 1, beide(u / 0.2)); }
    else if (e === 'waechst') sk = mische(0.35, 1.12, aus(u / Math.max(0.6, d * 0.75))) * (1 + 0.05 * Math.sin(t * 9));
    else if (e === 'dreht') dreh = (1 - aus(u / 0.6)) * -5;
    else if (e === 'zeigt') dx = 46 * Math.abs(Math.sin(t * 6));
    else { sk *= 1 + 0.13 * laut; dreh = 0.05 * Math.sin(t * 5); }
    stosslinien(g, x, y, gr * 0.55, (u - (e === 'stampft' ? 0.14 : 0)) / 0.5, l.akzent);
    if (e === 'puls' || e === 'klingelt') for (let i = 0; i < 2; i++) { const q = (t * 1.3 + i / 2) % 1; g.save(); g.globalAlpha *= (1 - q) * 0.8; g.strokeStyle = l.akzent; g.lineWidth = 13; g.beginPath(); g.arc(x, y, gr * (0.5 + 0.32 * q), 0, 7); g.stroke(); g.restore(); }
    symbol(g, b, s.icon, l.tinte, x + dx, y + dy, gr * sk, dreh);
    (s.icons || []).forEach((k, i) => { const p = feder((u - 0.3 - i * 0.18) / 0.25), w = -2.35 + i * 1.55; symbol(g, b, k, l.akzent, x + Math.cos(w) * 345 * z, y + Math.sin(w) * 315 * z + 12 * Math.sin(t * 7 + i), 215 * z * p, 0.14 * Math.sin(t * 9 + i * 2)); });
  },
  zahl(g, s, l, u, d, b, t, laut, x, y, z) { // fertig gezählt, wenn die Zahl ausgesprochen wird
    const lang = Math.max(0.5, s.bis || Math.min(1.1, d * 0.6)), p = beide(u / lang) ** 0.8, voll = nf(s.wert, s) + prozent(s), gr = Math.min(400 * z, 940 / breite(voll, 1)), ende = klemm((u - lang) / 0.25);
    const wert = Number.isInteger(s.wert) ? Math.round(s.wert * p) : s.wert * p;
    if (s.einheit === '%') { // Ring füllt sich
      const r = 360 * z; g.save(); g.lineCap = 'butt'; g.lineWidth = 62 * z; g.globalAlpha *= 0.15; g.strokeStyle = l.tinte; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.restore();
      g.save(); g.strokeStyle = l.akzent; g.lineWidth = 62 * z; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * klemm(s.wert / 100) * p); g.stroke(); g.restore();
    }
    stosslinien(g, x, y, 470 * z, ende, l.akzent, 18);
    g.save(); g.translate(x, y + (s.einheit === '%' ? 8 : 0)); const k = 1 + 0.14 * Math.sin(ende * Math.PI); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = l.tinte;
    g.font = `${s.einheit === '%' ? Math.min(gr, 205 * z) : gr}px ${SCHRIFT}`; g.fillText(nf(wert, s) + prozent(s), 0, 0); g.restore();
  },
  kalender(g, s, l, u, d, b, t, laut, x, y, z) {
    const n = Math.max(1, Math.round(mische(1, s.tage || 365, beide(u / Math.max(0.6, d * 0.8))))), br = 560 * z, ho = 560 * z, p = feder(u / 0.25);
    for (let i = 0; i < 5; i++) { // Blätter fliegen weg
      const q = (u * 2.1 + i / 5) % 1; if (u < 0.2) break; g.save(); g.globalAlpha *= 1 - q; g.translate(x + (i % 2 ? 1 : -1) * q * 640 * z, y - q * 360 * z + q * q * 700 * z); g.rotate((i % 2 ? 1 : -1) * q * 2.4); g.fillStyle = l.tinte; g.fillRect(-br * 0.3, -ho * 0.3, br * 0.6, ho * 0.6); g.restore();
    }
    g.save(); g.translate(x, y); g.scale(p, p); g.rotate(0.03 * Math.sin(t * 19)); g.fillStyle = l.tinte; g.beginPath(); g.roundRect(-br / 2, -ho / 2, br, ho, 44 * z); g.fill();
    g.fillStyle = l.akzent; g.beginPath(); g.roundRect(-br / 2, -ho / 2, br, 135 * z, [44 * z, 44 * z, 0, 0]); g.fill(); g.fillStyle = l.grund;
    for (const k of [-0.27, 0.27]) { g.beginPath(); g.arc(br * k, -ho / 2 + 66 * z, 25 * z, 0, 7); g.fill(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${62 * z}px ${SCHRIFT}`; g.fillText(s.sprache === 'en' ? 'DAY' : 'TAG', 0, -55 * z); g.font = `${225 * z}px ${SCHRIFT}`; g.fillText(String(n), 0, 110 * z); g.restore();
  },
  kurve(g, s, l, u, d, b, t, laut, x, y, z) {
    const br = 830 * z, ho = 560 * z, x0 = x - br / 2 - 25, y0 = y + ho / 2, p = aus(u / Math.max(0.7, d * 0.7));
    const f = { abflachend: q => 1 - Math.exp(-4.6 * q), steigend: q => q ** 1.7, fallend: q => 1 - 0.92 * q ** 0.7 }[s.form] || (q => q);
    g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = l.tinte; strich(g, 20, [x0, y0 - ho * aus(u / 0.25)], [x0, y0], [x0 + br * aus(u / 0.25), y0]);
    const pt = q => [x0 + 30 + (br - 80) * q, y0 - 26 - (ho - 90) * f(q)];
    if (s.form === 'abflachend') { g.save(); g.globalAlpha *= 0.4; g.setLineDash([26, 26]); strich(g, 10, [x0, pt(1)[1] - 34], [x0 + br, pt(1)[1] - 34]); g.restore(); }
    g.strokeStyle = l.akzent; g.lineWidth = 44 * z; g.beginPath(); g.moveTo(...pt(0)); for (let i = 1; i <= 40; i++) g.lineTo(...pt(p * i / 40)); g.stroke(); g.restore();
    const e = pt(p); if (s.icon) symbol(g, b, s.icon, l.tinte, e[0], e[1] - 70 * z, 210 * z * feder(u / 0.3), 0.1 * Math.sin(t * 8));
  },
};

// Der Drop: kurzer Blitz und ein kräftiger Stoß, davor zieht sich das Bild langsam zusammen.
const dropNah = (plan, t) => { const q = t - (plan.drop ?? -9); return { stoss: q >= 0 && q < 0.5 ? (1 - q / 0.5) ** 2 : 0, vor: q < 0 && q > -0.9 ? (1 + q / 0.9) ** 2 : 0, blitz: q >= 0 && q < 0.2 ? 1 - q / 0.2 : 0 }; };

// ---------- Eine ganze Szene
function szene(g, plan, nr, t, bilder) {
  const s = plan.szenen[nr], l = t >= s.wende ? s.look2 : s.look, u = t - s.start + (nr ? 0 : 0.35), d = s.ende - s.start, laut = plan.huelle[klemm(Math.round(t * 30), 0, plan.huelle.length - 1)] || 0;
  const puls = plan.puls?.[klemm(Math.floor(t * 30), 0, plan.puls.length - 1)] || 0, dr = dropNah(plan, t);
  g.fillStyle = l.grund; g.fillRect(0, 0, W, H);
  if (s.anordnung === 'tafeln') { // jeder Satz bekommt seinen eigenen Streifen
    const n = s.saetze.length, h = H / n, tafel = [1, 2, 0].map(i => plan.flaechen[i]);
    s.saetze.forEach((satz, i) => {
      // Alle Streifen fahren gleich zu Beginn ein, sonst ist das Bild lange fast leer. Der Text kommt, wenn er gesprochen wird.
      const f = tafel[i % 3], p = aus((u - i * 0.12) / 0.2); if (p <= 0) return;
      g.save(); g.translate((i % 2 ? -1 : 1) * W * (1 - p), 0); g.fillStyle = f.grund; g.fillRect(0, i * h, W, h + 1); g.beginPath(); g.rect(0, i * h, W, h); g.clip();
      const text = satz.text, my = i * h + h / 2; maleText(g, text, 70, my - text.hoehe / 2, t, f, { mitte: true, bMax: 940 }); g.restore();
    });
    return;
  }
  muster(g, s.muster, t, l, nr);
  // Stoß: Bei betonten Wörtern wackelt und springt das Bild kurz
  let stoss = 1.6 * dr.stoss; for (const x of s.stoesse) { const q = t - x; if (q >= 0 && q < 0.35) stoss = Math.max(stoss, 1 - q / 0.35); }
  g.save(); g.translate(W / 2 + 20 * stoss * stoss * Math.sin(t * 91), H / 2 + 20 * stoss * stoss * Math.cos(t * 77)); const k = 1 + 0.035 * klemm(u / d) + 0.045 * stoss * stoss + 0.022 * puls - 0.07 * dr.vor; g.scale(k, k); g.translate(-W / 2, -H / 2);
  if (s.anordnung === 'liste') {
    const n = s.saetze.length, zh = Math.min(300, 1050 / n), y0 = 900 - n * zh / 2;
    s.saetze.forEach((satz, i) => {
      const p = feder((t - satz.start + 0.1) / 0.24); if (p <= 0) return;
      const f = i % 2 ? { bg: l.tinte, fg: l.grund } : { bg: l.kasten, fg: l.kastenText }, te = satz.text, br = Math.min(960, Math.max(...te.zeilen.map(z => breite(z.text, z.gr))) + 90);
      g.save(); g.translate(W / 2 + (i % 2 ? 26 : -26), y0 + (i + 0.5) * zh); g.rotate((i % 2 ? 0.035 : -0.035)); g.scale(mische(1.7, 1, p), mische(1.7, 1, p)); g.globalAlpha *= klemm(p);
      g.fillStyle = f.bg; g.fillRect(-br / 2, -te.hoehe / 2 - 28, br, te.hoehe + 56); maleText(g, te, -br / 2, -te.hoehe / 2, 1e6, { ...l, tinte: f.fg, akzent: f.fg }, { mitte: true, bMax: br }); g.restore();
    });
  } else {
    const zitat = istZitat(s);
    if (s.bild) BILDER[s.bild.art](g, s.bild, l, u, d, bilder, t, laut, W / 2, s.bildY, s.bildZoom * (1 + 0.075 * puls)); // die Grafik tanzt im Takt
    if (zitat) { // Sprechblase
      const te = s.text2, x = 70, y = s.textY - 40, p = feder(u / 0.25); g.save(); g.translate(W / 2, y + te.hoehe / 2); g.scale(p, p); g.translate(-W / 2, -(y + te.hoehe / 2));
      g.fillStyle = l.tinte; g.beginPath(); g.roundRect(x, y, W - 140, te.hoehe + 90, 60); g.fill(); g.beginPath(); g.moveTo(W / 2 - 60, y + te.hoehe + 80); g.lineTo(W / 2 - 20, y + te.hoehe + 180); g.lineTo(W / 2 + 60, y + te.hoehe + 80); g.fill();
      maleText(g, te, x + 40, y + 45, t, { ...l, tinte: l.grund }, { mitte: true, bMax: W - 220 }); g.restore();
    } else maleText(g, s.text2, 70, s.textY, t, l, { mitte: !s.bild || s.mitte, kasten: s.kasten, bMax: 940 });
  }
  g.restore();
}

// Vorbereitung: Farben, Muster und Anordnung so verteilen, dass zwei Szenen hintereinander nie gleich aussehen.
export function gestalte(plan) {
  const f = plan.flaechen = flaechen(PALETTEN[plan.saat % PALETTEN.length]); let letzte = -1;
  plan.szenen.forEach((s, i) => {
    const folge = [0, 1, 2, 0, 2, 1]; let nr = folge[(i + plan.saat) % 6]; if (i === 0) nr = 0; if (nr === letzte) nr = (nr + 1) % 3; if (s.stimme === 'leise') nr = letzte === 0 ? 2 : 0; letzte = nr;
    s.look = f[nr]; s.muster = (i * 2 + plan.saat) % 5; s.kasten = i % 3 !== 1; s.mitte = i % 2 === 1; s.wisch = ['links', 'hoch', 'zoom', 'rechts', 'streifen', 'runter'][(i * 5 + plan.saat) % 6];
    s.stoesse = s.woerter.filter((w, k) => w.betont && !s.woerter[k - 1]?.betont).map(w => w.start);
    const n = s.woerter.at(-1).satz + 1; s.anordnung = ['tafeln', 'liste'].includes(s.bild?.art) && n > 1 ? s.bild.art : 'normal'; if (['tafeln', 'liste'].includes(s.bild?.art)) s.bild = null;
    if (s.anordnung !== 'normal') s.saetze = Array.from({ length: n }, (_, k) => { const ws = s.woerter.filter(w => w.satz === k).map(w => (s.anordnung === 'liste' ? { ...w, betont: false } : w)); return { start: ws[0].start, text: setzeText(ws, s.anordnung === 'liste' ? 830 : 900, s.anordnung === 'liste' ? 170 : H / n - 160) }; });
    else {
      const zitat = istZitat(s), te = s.text2 = setzeText(s.woerter, zitat ? 860 : 940, s.bild ? 560 : 1000, zitat);
      const oben = !zitat && s.bild && i % 4 === 3; // manchmal Bild oben, Text unten
      s.textY = !s.bild ? 900 - te.hoehe / 2 : oben ? 1430 - te.hoehe : 270;
      const von = oben ? 220 : 270 + te.hoehe + (zitat ? 170 : 60), bis = oben ? 1430 - te.hoehe - 60 : 1600; s.bildY = (von + bis) / 2; s.bildZoom = klemm((bis - von) / ({ figur: ['liegestuetz', 'zittert'].includes(s.bild?.pose) ? 520 : 690, icon: 730, zahl: s.bild?.einheit === '%' ? 800 : 480 }[s.bild?.art] || 640), 0.55, { figur: ['liegestuetz', 'zittert'].includes(s.bild?.pose) ? 1.1 : 1.3 }[s.bild?.art] || 1.12);
    }
    if (s.bild?.art === 'zahl' && s.stoesse[0]) s.bild = { ...s.bild, bis: s.stoesse[0] - s.start };
  });
  // In längeren Szenen kippen beim ersten betonten Wort alle Farben um. Nie zur Farbe der nächsten Szene.
  plan.szenen.forEach((s, i) => {
    const stoss = s.stoesse.find(x => x - s.start > 0.7); s.wende = Infinity;
    if (s.anordnung !== 'normal' || !stoss || s.ende - stoss < 0.5 || s.ende - s.start < 1.7 || i % 4 === 1) return;
    s.wende = stoss - 0.03; s.look2 = f.find(x => x !== s.look && x !== plan.szenen[i + 1]?.look);
  });
  return plan;
}

let A = null, B = null;
export function zeichnePower(g, t, plan, bilder) {
  male(g, t, plan, bilder);
  const { blitz } = dropNah(plan, t), q = (t - (plan.drop ?? -9)) / 0.7; if (q < 0 || q >= 1) return;
  g.save(); g.lineCap = 'butt'; // Druckwelle läuft nach außen
  for (const [i, farbe] of [DUNKEL, HELL, ROT].entries()) { const p = klemm(q * 1.35 - i * 0.12); if (p <= 0 || p >= 1) continue; g.globalAlpha = 1 - p; g.strokeStyle = farbe; g.lineWidth = 90 * (1 - p) + 6; g.beginPath(); g.arc(W / 2, H * 0.5, 60 + 1250 * aus(p), 0, 7); g.stroke(); }
  g.restore(); if (!blitz) return;
  g.save(); g.globalAlpha = 0.75 * blitz; g.fillStyle = HELL; g.fillRect(0, 0, W, H); g.restore();
}
function male(g, t, plan, bilder) {
  let nr = plan.szenen.findIndex(s => t < s.ende); if (nr < 0) nr = plan.szenen.length - 1;
  // Der Wischer liegt genau auf dem Szenenwechsel.
  const naechste = nr + 1 < plan.szenen.length && plan.szenen[nr].ende - t < WISCH / 2 ? nr + 1 : 0, wechsel = naechste || (nr && t - plan.szenen[nr].start < WISCH / 2 ? nr : 0);
  g.globalAlpha = 1;
  if (!wechsel) { szene(g, plan, nr, t, bilder); return; }
  A = A || flaeche(W, H); B = B || flaeche(W, H);
  szene(A.getContext('2d'), plan, wechsel - 1, t, bilder); szene(B.getContext('2d'), plan, wechsel, t, bilder);
  const zeit = q => klemm((q - plan.szenen[wechsel].start) / WISCH + 0.5), p = beide(zeit(t)), art = plan.szenen[wechsel].wisch;
  if (art === 'streifen') {
    g.drawImage(A, 0, 0); for (let i = 0; i < 8; i++) { const q = beide(zeit(t) * 1.6 - i * 0.075); if (q > 0) { const h = H / 8, b = Math.ceil(W * q); if (i % 2) g.drawImage(B, W - b, i * h, b, h, W - b, i * h, b, h); else g.drawImage(B, 0, i * h, b, h, 0, i * h, b, h); } } return;
  }
  const n = 7; // Bewegungsunschärfe: mehrere Zwischenbilder mitteln
  for (let i = 0; i < n; i++) {
    const q = beide(zeit(t - i / n / 30)); g.globalAlpha = 1 / (i + 1);
    if (art === 'zoom') { const bild = p < 0.5 ? A : B, z = p < 0.5 ? 1 + 3.4 * q * q : 1 + 1.6 * (1 - q) ** 2; g.drawImage(bild, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); } else {
      const [dx, dy] = { links: [-1, 0], rechts: [1, 0], hoch: [0, -1], runter: [0, 1] }[art]; g.drawImage(A, dx * W * q, dy * H * q); g.drawImage(B, dx * W * (q - 1), dy * H * (q - 1));
    }
  }
  g.globalAlpha = 1;
}

// Videostil „Power": laute Stimme, riesige Schrift im Takt der Wörter, harte Farbwechsel, Wischer und gezeichnete Figuren.
// zeichnePower(g, t, plan, bilder) hängt nur von der Zeit ab, darum ist jedes Video wiederholbar.
import { W, H, DUNKEL, HELL, ROT, BLAU, klemm, aus, beide, feder, flaeche, mische, streu, muster, MUSTER, wortBand, maleUebergang, UEBERGAENGE, splitter, konfetti, tempolinien, stoerung } from './bewegung.js';
import { maleMensch, liegt, malart } from './leute.js';
import { ZEIGT_TAT } from './taten.js';
import { maleOrt, maleVorn, IMMER_DUNKEL } from './orte.js';
import { fuehreRegie, LEBT } from './regie.js';
const istEmoji = s => /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(s);

const WISCH = 0.3, KIPPT = 0.24, RAND = 104; // Dauer von Szenenwechsel und Farbwechsel, Abstand der Schrift zum Rand (die Kamera fährt näher heran)
const SCHRIFT = 'WvaBreit, "Arial Black", sans-serif', ZITAT = 'WvaZitat, Georgia, serif';
const EMOJI_BASIS = 'https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-flat@1.1.0/assets/'; // farbige Fluent Emoji von Microsoft, MIT-Lizenz

export const PALETTEN = ['#ffc42e', '#ff6a3d', '#49dc9a', '#58b4ff', '#ff7fb0'];
// Drei Hintergründe wechseln sich ab: dunkel, farbig, hell.
// Rot liest man nur auf Gelb gut, auf den anderen Farben nimmt die betonte Schrift ein dunkles Rot.
const flaechen = farbe => [
  { grund: DUNKEL, tinte: HELL, akzent: farbe, kasten: farbe, kastenText: DUNKEL },
  { grund: farbe, tinte: DUNKEL, akzent: farbe === '#ffc42e' ? ROT : '#7d0f22', kasten: DUNKEL, kastenText: farbe },
  { grund: HELL, tinte: DUNKEL, akzent: ROT, kasten: DUNKEL, kastenText: farbe },
];

// ---------- Hilfen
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

// art = wie die Wörter ins Bild kommen, puls = betonte Wörter hüpfen im Takt mit
function maleText(g, satz, x, y, t, l, { mitte = false, kasten = false, bMax, art = 'knall', puls = 0, rand = false }) {
  g.textBaseline = 'middle'; g.textAlign = 'left';
  for (const z of satz.zeilen) {
    const zh = z.gr * (z.betont ? 1.16 : 1.1), my = y + zh / 2; g.font = `${z.gr}px ${satz.font}`;
    const ganz = g.measureText(z.text).width, leer = g.measureText(' ').width; let wx = mitte ? x + (bMax - ganz) / 2 : x;
    if (z.betont && kasten) { // Kasten wischt hinter die betonte Zeile
      const p = aus((t - z.woerter[0].start + 0.06) / 0.16);
      if (p > 0) { g.save(); g.translate(wx + ganz / 2, my); g.rotate(-0.012); g.scale(1 + 0.03 * puls, 1 + 0.06 * puls); g.translate(-ganz / 2 - 18, 0); g.fillStyle = l.akzent === l.kasten ? ROT : l.akzent; g.fillRect(16, -zh * 0.5 + 16, (ganz + 36) * aus(p * 1.2 - 0.2), zh * 0.96); g.fillStyle = l.kasten; g.fillRect(0, -zh * 0.5, (ganz + 36) * p, zh * 0.96); g.restore(); }
    }
    for (const w of z.woerter) {
      const s = satz.gross(w), b = g.measureText(s).width, p = klemm((t - w.start + 0.07) / 0.17);
      if (p > 0) {
        const rest = 1 - feder(p), knall = z.betont || art === 'knall', gr = 1 + (z.betont ? 1.3 : knall ? 0.45 : 0) * rest + (z.betont && !kasten ? 0.05 * puls : 0);
        g.save(); g.globalAlpha *= klemm(p * 2.2); g.translate(wx + b / 2, my + z.gr * 0.04);
        if (!knall) { if (art === 'fall') g.translate(0, -170 * rest); else if (art === 'schub') { g.translate(-190 * rest, 0); g.transform(1, 0, 0.5 * rest, 1, 0, 0); } else { g.rotate(-0.7 * rest); g.translate(0, 90 * rest); } }
        g.scale(gr, gr); const neu = z.betont && !kasten ? 1 - klemm((t - w.start) / 0.3) : 0;
        if (neu > 0) for (const [f, v] of [[ROT, -1], [BLAU, 1]]) { g.fillStyle = f; g.fillText(s, -b / 2 + v * 26 * neu, v * 9 * neu); } // Farben laufen kurz auseinander
        if (rand && !(z.betont && kasten)) { g.strokeStyle = l.grund; g.lineWidth = 18; g.lineJoin = 'round'; g.strokeText(s, -b / 2, 0); } // vor einem Schauplatz bleibt die Schrift so immer lesbar
        g.fillStyle = z.betont ? (kasten ? l.kastenText : l.akzent) : l.tinte; g.fillText(s, -b / 2, 0); g.restore();
      }
      wx += b + leer;
    }
    y += zh;
  }
}

const strich = (g, dicke, ...p) => { g.lineWidth = dicke; g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.stroke(); };

// ---------- Farbige Emojis als Aufkleber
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
  const alle = [...new Set(['🔥', '❓', ...szenen.flatMap(s => [s.bild?.icon, s.bild?.icon2, s.bild?.haelt, s.bild?.dazu, ...({ umarmt: ['❤️'], streitet: ['💢', '⚡'], kaempft: ['💥'] }[s.bild?.pose] || []), ...(s.bild?.icons || [])])].filter(e => e && istEmoji(e)))], bilder = new Map();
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

// Farbiges Symbol mit weißem Rand, einmal vorgezeichnet
function aufkleber(g, bilder, e, x, y, gr, dreh = 0) {
  if (!bilder.has(e) || gr <= 1) return;
  const key = `${e}${malart.rand ? 'aufkleber' : 'schlicht'}`; let c = bilder.get(key);
  if (!c) {
    const weiss = flaeche(640, 640), w = weiss.getContext('2d'); w.drawImage(bilder.get(e), 0, 0); w.globalCompositeOperation = 'source-in'; w.fillStyle = malart.rand ? '#ffffff' : '#17131a'; w.fillRect(0, 0, 640, 640);
    c = flaeche(640, 640); const k = c.getContext('2d'), n = 580, o = 30;
    for (let i = 0; i < 24; i++) k.drawImage(weiss, o + Math.cos(i * Math.PI / 12) * (malart.rand ? 15 : 7), o + Math.sin(i * Math.PI / 12) * (malart.rand ? 15 : 7), n, n);
    k.drawImage(bilder.get(e), o, o, n, n); bilder.set(key, c);
  }
  g.save(); g.translate(x, y); g.rotate(dreh); g.drawImage(c, -gr / 2, -gr / 2, gr, gr); g.restore();
}

// Augen und Mund machen aus einem Ding eine Figur. Der Mund folgt der Stimme.
function gesicht(g, x, y, gr, t, laut, dreh = 0, boese = false) {
  const k = gr / 560, zu = (t + 1.1) % 2.9 < 0.1; g.save(); g.translate(x, y + 10 * k); g.rotate(dreh); g.scale(k, k); g.lineCap = 'round'; g.strokeStyle = DUNKEL; g.lineWidth = 12;
  for (const v of [-1, 1]) {
    if (zu) { g.beginPath(); g.arc(v * 72, -20, 34, 0.2, Math.PI - 0.2); g.stroke(); continue; }
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(v * 72, -20, 46, 56, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = DUNKEL; g.beginPath(); g.arc(v * 72 + 13 * Math.sin(t * 1.9), -12, 24, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(v * 72 + 13 * Math.sin(t * 1.9) + 8, -22, 8, 0, 7); g.fill();
    if (boese) strich(g, 16, [v * 122, -104], [v * 36, -72]);
  }
  g.fillStyle = '#6d1626'; g.beginPath(); g.ellipse(0, 78, 40, 9 + 34 * laut, 0, 0, 7); g.fill(); g.stroke(); g.restore();
}

function stosslinien(g, x, y, r, p, farbe, n = 14) { // Linien platzen nach außen
  if (p <= 0 || p >= 1) return;
  g.save(); g.strokeStyle = farbe; g.lineCap = 'round'; g.lineWidth = 16 * (1 - p); g.beginPath();
  for (let i = 0; i < n; i++) { const w = i / n * 2 * Math.PI + 0.2, a = r * (0.9 + 0.75 * aus(p)), b = a + r * 0.42 * (1 - p); g.moveTo(x + Math.cos(w) * a, y + Math.sin(w) * a); g.lineTo(x + Math.cos(w) * b, y + Math.sin(w) * b); }
  g.stroke(); g.restore();
}

const BREIT_IM_BILD = new Set(['faellt', 'liegt', 'schwimmt', 'radelt', 'schiebt', 'kauft', 'malt', 'klopft', 'stemmt', 'reich']); // sonst ragt etwas aus dem Bild
const HOCH = new Set(['krone', 'koch', 'polizei', 'kapitaen', 'pirat', 'helm', 'wikinger', 'roemer', 'zylinder', 'stroh', 'feuerwehr', 'bauhelm', 'matrose', 'astronaut']); // Hüte brauchen Platz unter der Schrift
export const fussTiefe = b => (liegt(b.pose) ? 210 : 330); // Abstand von der Bildmitte zum Boden

// ---------- Bilder. u = Sekunden seit Beginn, d = Länge, laut = Lautstärke der Stimme 0..1
const vorn = (g, s, l, t, z, lenkrad) => { g.save(); g.translate(-W / 2, 0); maleVorn(g, s.ort, l, t, fussTiefe(s) * z, z, lenkrad); g.restore(); }; // liegt vor der Person, z. B. das Armaturenbrett
export const BILDER = {
  figur(g, s, l, u, d, b, t, laut, x, y, z) {
    if (s.partner) { // Zuschauer links redet, die Hauptfigur rechts hört zu und dreht sich zu ihm
      const q = feder((u + 0.1) / 0.3); g.save(); g.translate(x + 235 * z, y + fussTiefe(s) * z); g.scale(-1, 1); maleMensch(g, s.partner, t, 0, 0, 0.98 * z, u > d * 0.55 ? 'zeigt' : 'steht', { laut: 0, staerke: 2 }); g.restore();
      maleMensch(g, s.person, t, x - 225 * z, y + fussTiefe(s) * z, 1.02 * z * mische(0.7, 1, q), s.pose, { laut, staerke: 2 });
      if (['wundert', 'denkt'].includes(s.pose)) for (const [i, dx, dy, gr] of [[0, -400, -250, 110], [1, 10, -330, 130]]) aufkleber(g, b, '❓', x + dx * z, y + dy * z + 12 * Math.sin(t * 6 + i * 2), gr * z * feder((u - 0.12 - i * 0.1) / 0.25), 0.2 * Math.sin(t * 5 + i));
      vorn(g, s, l, t, z, true); return;
    }
    if (s.zweite) { // zwei Leute tun etwas zusammen: umarmen, streiten, schenken, kämpfen
      const eng = s.pose === 'umarmt', ab = (eng ? 88 : 235) * z, boden = y + fussTiefe(s) * z, q = feder(u / 0.28), auf = 0.98 * z * mische(0.7, 1, q); g.save(); g.translate(x + ab, boden); g.scale(-1, 1); maleMensch(g, s.zweite, t + 0.4, 0, 0, auf, { gibt: u > 0.6 ? 'jubelt' : 'steht' }[s.pose] || s.pose, { laut: 0, u }); g.restore();
      maleMensch(g, s.person, t, x - ab, boden, auf, s.pose, { laut, bunt: l.akzent, u, ding: s.haelt && ((dx, dy, gr, dreh) => aufkleber(g, b, s.haelt, dx, dy, gr, dreh || 0)) }); vorn(g, s, l, t, z, false);
      const zeichen = { umarmt: ['❤️', '❤️'], streitet: ['💢', '⚡'], kaempft: ['💥', '💥'] }[s.pose]; zeichen?.forEach((e, i) => aufkleber(g, b, e, x + (i ? 70 : -60) * z, y - (330 + 60 * i + 16 * Math.sin(t * 5 + i * 2)) * z, (i ? 110 : 160) * z * feder((u - 0.3 - i * 0.15) / 0.25) * (1 + 0.1 * Math.sin(t * 9 + i)), 0.15 * Math.sin(t * 6 + i))); return;
    }
    const p = feder(u / 0.28), ankunft = Math.min(1.5, d * 0.7), pose = s.pose === 'geht' && u > ankunft ? 'steht' : s.pose, flach = liegt(pose);
    if (!s.ort) stosslinien(g, x, y, flach ? 420 : 330, u / 0.45, l.akzent);
    if (pose === 'zittert') for (let i = 0; i < 3; i++) aufkleber(g, b, '🔥', x - 330 * z + i * 118 * z, y - (20 + 24 * Math.sin(t * 13 + i * 2)) * z, (190 + 46 * Math.sin(t * 17 + i * 3)) * z * p, 0.12 * Math.sin(t * 11 + i));
    // Wer geht, kommt von links ins Bild und bleibt in der Mitte stehen. Wer rennt, schießt herein. Alle anderen springen auf.
    const lauf = s.pose === 'geht' || s.pose === 'rennt', herein = s.pose === 'geht' ? -430 * z * Math.max(0, ankunft - u) : lauf ? -760 * (1 - aus(u / 0.5)) : 0;
    maleMensch(g, s.person, t, x - (flach ? 20 : 0) * z + herein, y + fussTiefe(s) * z, (flach ? 0.9 : 1.06) * z * (lauf ? 1 : mische(0.6, 1, p)), pose, { laut, staerke: s.staerke, bunt: l.akzent, u, ding: s.haelt && ((dx, dy, gr, dreh) => dreh != null ? aufkleber(g, b, s.haelt, dx, dy, gr, dreh) : aufkleber(g, b, s.haelt, dx + (s.gross ? 40 : 0), dy - (s.gross ? 40 : 0), (s.gross ? 1.6 : 1) * gr * feder((u - 0.15) / 0.25), 0.1 * Math.sin(t * 5))) }); vorn(g, s, l, t, z, true);
    if (pose === 'wundert' || pose === 'denkt') for (const [i, dx, dy, gr] of [[0, -250, -400, 130], [1, 235, -450, 170], [2, 340, -250, 100]]) aufkleber(g, b, '❓', x + dx * z, y + dy * 0.55 * z + 12 * Math.sin(t * 6 + i * 2), gr * z * feder((u - 0.12 - i * 0.1) / 0.25), 0.2 * Math.sin(t * 5 + i));
    if (pose === 'schreit') for (let i = 0; i < 3; i++) { const q = (t * 1.8 + i / 3) % 1; g.save(); g.globalAlpha *= (1 - q) * (0.4 + laut); g.strokeStyle = l.akzent; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.arc(x + 80 * z, y - 215 * z, (120 + 230 * q) * z, -0.5, 0.5); g.stroke(); g.restore(); }
  },
  // Ein Tier spielt mit: Es läuft, springt, schwimmt, fliegt, frisst oder schläft in seiner Umgebung.
  tier(g, s, l, u, d, b, t, laut, x, y, z) {
    const wasser = s.ort === 'unterwasser', tut = wasser && ['steht', 'laeuft'].includes(s.tut) ? 'schwimmt' : s.tut, boden = y + 330 * z, p = feder(u / 0.3), hop = Math.abs(Math.sin(t * 7)); let gr = (s.gross ? 700 : s.person ? 450 : 520) * z, ex = x + (s.dazu ? -95 : s.person ? 150 : 0) * z, ey = boden - gr * 0.44, w = 0, sx = 1, sy = 1;
    if (tut === 'laeuft') { ex += 900 * z * (1 - aus(u / Math.min(1.1, d * 0.6))); ey -= 46 * z * hop; w = 0.1 * Math.sin(t * 14); }
    else if (tut === 'springt') { const h = Math.abs(Math.sin(t * 5)); ey -= 210 * z * h; sy = 0.9 + 0.16 * h; sx = 1.1 - 0.16 * h; }
    else if (tut === 'schwimmt') { ex += 60 * z * Math.sin(t * 1.5) + 700 * z * (1 - aus(u / 0.8)); ey -= (200 + 40 * Math.sin(t * 2.6)) * z; w = 0.12 * Math.sin(t * 2.6 + 1); sx = 1 + 0.05 * Math.sin(t * 8); }
    else if (tut === 'fliegt') { ex += 70 * z * Math.sin(t * 1.7) + 700 * z * (1 - aus(u / 0.8)); ey -= (270 + 50 * Math.sin(t * 4)) * z; w = 0.14 * Math.sin(t * 3.4); sy = 1 + 0.07 * Math.sin(t * 22); }
    else if (tut === 'faellt') { const f = klemm(u / 0.5); ey -= 1100 * z * (1 - f * f); w = (1 - aus(u / 0.6)) * 6; const n = u - 0.5; if (n > 0) { sy = 1 - 0.28 * Math.exp(-7 * n) * Math.cos(n * 24); sx = 2 - sy; } }
    else if (tut === 'schlaeft') { sy = 0.94 + 0.05 * Math.sin(t * 2.2); w = -0.1; }
    else if (tut === 'laut') { ex += 9 * z * Math.sin(t * 60); sx = sy = 1 + 0.09 * laut; }
    else if (tut === 'zittert') { ex += 8 * z * Math.sin(t * 55); sx = sy = 0.88; }
    else if (tut === 'waechst') sx = sy = mische(0.45, 1.2, aus(u / Math.max(0.6, d * 0.7)));
    else if (tut === 'frisst') { w = -0.14 + 0.14 * Math.sin(t * 9); ey += 8 * z * Math.sin(t * 9); }
    else if (tut === 'versteckt') sx = 0.72 + 0.22 * Math.sin(t * 5), sy = 1.12;
    else { ey -= 20 * z * hop * (0.4 + laut); w = 0.05 * Math.sin(t * 4); }
    if (s.person) maleMensch(g, s.person, t, x - 260 * z, boden, 0.92 * z, u > 0.4 ? s.pose : 'steht', { laut: laut * 0.5, staerke: 2 });
    const auf = klemm(1 - (boden - gr * 0.44 - ey) / (400 * z)); if (!wasser) { g.save(); g.globalAlpha *= 0.22 * auf; g.fillStyle = '#000'; g.beginPath(); g.ellipse(ex, boden + 6, gr * 0.42 * (0.6 + 0.4 * auf), 22 * z, 0, 0, 7); g.fill(); g.restore(); }
    if (tut === 'laut') for (let i = 0; i < 3; i++) { const q = (t * 1.5 + i / 3) % 1; g.save(); g.globalAlpha *= (1 - q) * 0.9; g.strokeStyle = l.akzent; g.lineWidth = 14 * z; g.lineCap = 'round'; for (const m of [0, Math.PI]) { g.beginPath(); g.arc(ex, ey, gr * (0.52 + 0.3 * q), m - 0.45, m + 0.45); g.stroke(); } g.restore(); }
    if (tut === 'laeuft' && u < 1.1) for (let i = 0; i < 4; i++) { const q = (t * 2.4 + i / 4) % 1; g.save(); g.globalAlpha *= 0.7 * (1 - q); g.fillStyle = l.tinte; g.beginPath(); g.arc(ex + (200 + 190 * q) * z, boden - (14 + 46 * q) * z, (16 + 22 * q) * z, 0, 7); g.fill(); g.restore(); }
    g.save(); g.translate(ex, ey + gr * 0.45); g.scale(sx * mische(0.5, 1, p) * (s.spiegel ? -1 : 1), sy * mische(0.5, 1, p)); g.translate(0, -gr * 0.45); aufkleber(g, b, s.icon, 0, 0, gr, w); g.restore();
    if (tut === 'schlaeft') for (let i = 0; i < 3; i++) { const q = (t * 0.45 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(q * Math.PI); g.font = `900 ${(60 + 60 * q) * z}px Arial`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 12 * z; g.strokeStyle = DUNKEL; g.fillStyle = '#ffffff'; const zx = ex + (120 + 150 * q) * z, zy = ey - (180 + 230 * q) * z; g.strokeText('Z', zx, zy); g.fillText('Z', zx, zy); g.restore(); }
    if (s.dazu) aufkleber(g, b, s.dazu, x + 262 * z, boden - (tut === 'frisst' ? 90 : 470 + 14 * Math.sin(t * 5)) * z, 230 * z * feder((u - 0.35) / 0.28), 0.1 * Math.sin(t * 6));
  },
  // Viele Leute auf einmal: Forscher, eine Klasse, die Familie, alle anderen.
  gruppe(g, s, l, u, d, b, t, laut, x, y, z) {
    const boden = y + (s.dazu ? 440 : 330) * z; if (s.dazu) aufkleber(g, b, s.dazu, x, boden - (845 + 14 * Math.sin(t * 5)) * z, 250 * z * feder((u - 0.3) / 0.28), 0.09 * Math.sin(t * 6)); // worum es geht, schwebt über allen
    [[-300, -70, 0.74, 3], [300, -70, 0.74, 4], [-150, -30, 0.84, 1], [165, -30, 0.84, 2], [0, 14, 0.96, 0]].forEach(([dx, dy, gr, i]) => {
      const p = s.leute[i], q = feder((u - i * 0.07) / 0.28); if (p) maleMensch(g, p, t + i * 0.37, x + dx * z, boden + dy * z, gr * z * mische(0.6, 1, q), i && i % 2 && !ZEIGT_TAT.has(s.pose) ? 'steht' : s.pose, { laut: i ? laut * 0.3 : laut, staerke: 2, bunt: l.akzent, u: Math.max(0, u - i * 0.1) });
    });
  },
  // Gedankenblase: Die Person stellt sich etwas vor oder erinnert sich.
  gedanke(g, s, l, u, d, b, t, laut, x, y, z) {
    maleMensch(g, s.person, t, x - 215 * z, y + 400 * z, 0.86 * z, 'denkt', { laut, staerke: 2 }); vorn(g, s, l, t, z, false);
    const p = feder((u - 0.18) / 0.32), wx = x + 105 * z, wy = y - 215 * z + 8 * Math.sin(t * 2.4);
    for (const [i, dx, dy, r] of [[0, -110, 88, 16], [1, -70, 40, 27]]) { const q = feder((u - 0.05 - i * 0.07) / 0.2); g.fillStyle = '#ffffff'; g.strokeStyle = DUNKEL; g.lineWidth = 9 * z; g.beginPath(); g.arc(x + dx * z, y + dy * z, r * z * q, 0, 7); g.fill(); g.stroke(); } if (p <= 0) return;
    g.save(); g.translate(wx, wy); g.scale(p, p); const blase = [[-230, 20, 120], [-120, -120, 130], [60, -160, 140], [230, -70, 130], [240, 80, 115], [90, 150, 125], [-100, 140, 125], [0, 0, 220]];
    for (const [m, f] of [[10, DUNKEL], [0, '#ffffff']]) { g.fillStyle = f; for (const [bx, by, r] of blase) { g.beginPath(); g.arc(bx * z, by * z, (r + m + 4 * Math.sin(t * 2 + bx)) * z, 0, 7); g.fill(); } }
    const mehr = s.icons?.length; aufkleber(g, b, s.icon, (mehr ? -60 : 0) * z, 6 * Math.sin(t * 5), (mehr ? 300 : 360) * z * (1 + 0.05 * laut), 0.06 * Math.sin(t * 4)); (s.icons || []).forEach((k, i) => aufkleber(g, b, k, (150 + 10 * i) * z, (i ? 90 : -60) * z, 180 * z * feder((u - 0.5 - i * 0.2) / 0.25), 0.1 * Math.sin(t * 6 + i))); g.restore();
  },
  // Zeitreise: Die Zeiger rasen rückwärts, die Jahreszahl läuft von heute bis dorthin.
  jahr(g, s, l, u, d, b, t, laut, x, y, z) {
    const p = beide(u / Math.min(0.9, d * 0.6)), r = 370 * z, k = feder(u / 0.28), heute = new Date().getFullYear(), n = Math.round(mische(heute, s.jahr, p)), w = (s.jahr < heute ? -1 : 1) * 26 * p + 0.2 * Math.sin(t * 3);
    g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = l.tinte; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = l.grund; g.beginPath(); g.arc(0, 0, r * 0.92, 0, 7); g.fill(); g.strokeStyle = l.tinte; g.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; strich(g, (i % 3 ? 10 : 20) * z, [Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76], [Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85]); }
    g.strokeStyle = l.akzent; strich(g, 24 * z, [0, 0], [Math.cos(w) * r * 0.7, Math.sin(w) * r * 0.7]); strich(g, 30 * z, [0, 0], [Math.cos(w / 12 - 1.2) * r * 0.45, Math.sin(w / 12 - 1.2) * r * 0.45]);
    const puff = 1 + 0.12 * Math.sin(klemm((u - 0.9) / 0.25) * Math.PI), gr = 215 * z; g.rotate(-0.05); g.scale(puff, puff); g.font = `${gr}px ${SCHRIFT}`; const br = g.measureText('0000').width + 90 * z; g.fillStyle = l.kasten; g.fillRect(-br / 2, -gr * 0.62, br, gr * 1.24); g.fillStyle = l.kastenText; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, gr * 0.05); g.restore();
  },
  // Zeit vergeht: große Uhr, deren Zeiger rennen
  uhr(g, s, l, u, d, b, t, laut, x, y, z) {
    const r = 350 * z, k = feder(u / 0.28), w = u * (s.tempo || 2) * 4.2 - 1.57; g.save(); g.translate(x, y); g.rotate(0.05 * Math.sin(t * 6)); g.scale(k, k); for (const v of [-1, 1]) { g.fillStyle = l.akzent; g.beginPath(); g.arc(v * r * 0.62, -r * 0.92, r * 0.3, 0, 7); g.fill(); }
    g.fillStyle = DUNKEL; g.beginPath(); g.arc(0, 0, r * 1.07, 0, 7); g.fill(); g.fillStyle = l.akzent; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, r * 0.84, 0, 7); g.fill();
    g.save(); g.globalAlpha *= 0.28; g.fillStyle = l.akzent; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 0.84, -1.57, -1.57 + (w + 1.57) % 6.283); g.closePath(); g.fill(); g.restore(); g.strokeStyle = DUNKEL; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; strich(g, (i % 3 ? 8 : 18) * z, [Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7], [Math.cos(a) * r * 0.77, Math.sin(a) * r * 0.77]); }
    strich(g, 30 * z, [0, 0], [Math.cos(w / 12 - 0.8) * r * 0.42, Math.sin(w / 12 - 0.8) * r * 0.42]); strich(g, 18 * z, [0, 0], [Math.cos(w) * r * 0.64, Math.sin(w) * r * 0.64]); g.fillStyle = ROT; g.beginPath(); g.arc(0, 0, 26 * z, 0, 7); g.fill(); g.restore();
  },
  // Die Person und das Ding, um das es geht: Es fällt neben ihr herunter, sie reagiert darauf.
  mit(g, s, l, u, d, b, t, laut, x, y, z) {
    const boden = y + fussTiefe(s) * z, tisch = boden - (s.ort === 'auto' ? 235 * z : 0), gr = 350 * z, p = klemm((u - 0.08) / 0.3), auf = u - 0.38, platt = auf > 0 ? 0.24 * Math.exp(-7 * auf) * Math.cos(auf * 26) : 0, ox = x + 212 * z, e = s.effekt;
    const oy = tisch - gr * 0.62 - (1 - p * p) * 900, dreh = e === 'klingelt' ? 0.14 * Math.sin(t * 38) * (0.4 + laut) : e === 'dreht' ? (1 - aus(auf / 0.6)) * -4 * (auf > 0 ? 1 : 0) : 0.05 * Math.sin(t * 5), hops = auf > 0.5 ? 26 * z * laut : 0;
    const wach = auf > 0 || ['muede', 'sitzt', 'handy'].includes(s.pose) || ZEIGT_TAT.has(s.pose); // erst wenn das Ding landet, reagiert sie
    maleMensch(g, s.person, t, x - 205 * z, boden, 1.02 * z, wach ? s.pose : 'steht', { laut, staerke: 2, bunt: l.akzent, u }); vorn(g, s, l, t, z, false);
    g.save(); g.globalAlpha *= 0.22 * p; g.fillStyle = '#000'; g.beginPath(); g.ellipse(ox, tisch + 10, gr * 0.42 * p, 20 * z, 0, 0, 7); g.fill(); g.restore();
    stosslinien(g, ox, tisch - gr * 0.4, gr * 0.5, auf / 0.4, l.akzent);
    g.save(); g.translate(ox, oy + gr * 0.5 - hops); g.scale(1 + platt, 1 - platt); g.translate(0, -gr * 0.5); aufkleber(g, b, s.icon, 0, 0, gr, dreh); if (LEBT.has(s.icon)) gesicht(g, 0, 0, gr, t, laut * 0.6, dreh); g.restore();
    (s.icons || []).forEach((k, i) => { const q = feder((u - 0.6 - i * 0.18) / 0.25); aufkleber(g, b, k, ox + (i % 2 ? 150 : -120) * z, oy - (225 + 20 * Math.sin(t * 6 + i)) * z, 165 * z * q, 0.14 * Math.sin(t * 8 + i * 2)); });
  },
  // Blick nach innen: Aus dem Kopf der Person öffnet sich eine Lupe. Darin lebt das Organ, ein Schild sagt, was man sieht.
  innen(g, s, l, u, d, b, t, laut, x, y, z) {
    const p = feder((u - 0.05) / 0.32), r = 385 * z, lx = x + 40 * z, ly = y - 90 * z, px = x - 300 * z, py = y + 470 * z;
    if (p > 0) {
      g.save(); g.translate(lx, ly); g.scale(p, p); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, r + 26 * z, 0, 7); g.fill(); g.lineWidth = 10 * z; g.strokeStyle = DUNKEL; g.stroke();
      g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#5b1d3c'; g.fill(); g.save(); g.clip();
      for (let i = 0; i < 9; i++) { const w = i * 0.7 + 0.12 * Math.sin(t + i); g.strokeStyle = i % 2 ? '#7d2c52' : '#6d2447'; g.lineWidth = 44 * z; g.beginPath(); g.arc(Math.cos(w) * r * 0.95, Math.sin(w) * r * 0.95, 130 * z, 0, 7); g.stroke(); }
      for (let i = 0; i < 10; i++) { const w = i * 2.4 + t * (i % 2 ? 0.8 : -0.6), q = r * (0.62 + 0.3 * ((i * 0.37) % 1)); g.fillStyle = i % 3 ? '#ffd84d' : '#7fe3ff'; g.beginPath(); g.arc(Math.cos(w) * q, Math.sin(w) * q, (7 + 5 * Math.sin(t * 7 + i)) * z, 0, 7); g.fill(); }
      const e = s.effekt, gr = 470 * z * (e === 'waechst' ? mische(0.7, 1.08, aus(u / Math.max(0.6, d * 0.7))) : 1) * (1 + 0.07 * laut), dreh = (e === 'klingelt' ? 0.12 : 0.05) * Math.sin(t * (e === 'klingelt' ? 34 : 5)), hy = 12 * z * Math.sin(t * 6);
      aufkleber(g, b, s.icon, 0, hy, gr, dreh); if (LEBT.has(s.icon)) gesicht(g, 0, hy, gr, t, laut, dreh);
      (s.icons || []).forEach((k, i) => { const q = feder((u - 0.45 - i * 0.2) / 0.25), w = -0.9 + i * 2.3 + 0.5 * Math.sin(t * 1.6 + i); aufkleber(g, b, k, Math.cos(w) * r * 0.72, Math.sin(w) * r * 0.72, 175 * z * q, 0.2 * Math.sin(t * 7 + i)); });
      g.restore(); g.restore();
    }
    for (const [i, q] of [0.2, 0.55].entries()) { const o = feder((u - i * 0.06) / 0.2); g.fillStyle = '#ffffff'; g.strokeStyle = DUNKEL; g.lineWidth = 8 * z; g.beginPath(); g.arc(mische(px + 70 * z, lx - r * 0.72, q), mische(py - 440 * z, ly + r * 0.72, q), (16 + 14 * i) * z * o, 0, 7); g.fill(); g.stroke(); }
    maleMensch(g, s.person, t, px, py, 0.74 * z, 'denkt', { laut, staerke: 2 });
    const q = aus((u - 0.4) / 0.25); if (q <= 0) return; // Schild mit Zeiger
    const gr = 62 * z, br = breite(s.schild, gr) + 70 * z, sx = lx + 90 * z, sy = ly + r + 40 * z; g.save(); g.strokeStyle = '#ffd84d'; g.lineCap = 'round'; strich(g, 12 * z, [sx, sy], [mische(sx, lx + 40 * z, q), mische(sy, ly + 130 * z, q)]); g.fillStyle = '#ffd84d'; g.beginPath(); g.arc(mische(sx, lx + 40 * z, q), mische(sy, ly + 130 * z, q), 17 * z, 0, 7); g.fill();
    g.translate(sx, sy); g.scale(q, q); g.fillStyle = DUNKEL; g.strokeStyle = '#ffd84d'; g.lineWidth = 9 * z; g.beginPath(); g.roundRect(-br / 2, -gr * 0.8, br, gr * 1.6, 26 * z); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.font = `${gr}px ${SCHRIFT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.schild, 0, gr * 0.06); g.restore();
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
    const zwei = feder((u - (s.sprung ?? 1e9)) / 0.28); // zweite Stufe in langen Szenen: links und rechts erscheint das Symbol noch einmal
    if (!s.icons?.length && zwei > 0) for (const v of [-1, 1]) { g.save(); g.globalAlpha *= 0.6; aufkleber(g, b, s.icon, x + v * 330 * z * zwei, y + 60 * z + 20 * Math.sin(t * 7 + v), gr * 0.62 * zwei, v * 0.22); g.restore(); }
    symbol(g, b, s.icon, l.akzent, x + dx + 20 * z, y + dy + 20 * z, gr * sk, dreh); // Schatten wie bei einem Aufkleber
    aufkleber(g, b, s.icon, x + dx, y + dy, gr * sk, dreh); if (LEBT.has(s.icon)) gesicht(g, x + dx, y + dy, gr * sk, t, laut, dreh);
    if (s.nein) { // durchgestrichen: Der Satz sagt, dass es das nicht ist
      const p = beide((u - 0.32) / 0.16), r = gr * 0.56;
      if (p > 0) for (const [farbe, dicke] of [['#ffffff', 74], [ROT, 50]]) { g.save(); g.translate(x, y); g.strokeStyle = farbe; g.lineCap = 'round'; g.lineWidth = dicke * z; g.beginPath(); g.arc(0, 0, r, -0.78, -0.78 + 2 * Math.PI * p); g.stroke(); if (p > 0.5) strich(g, dicke * z, [-r * 0.7, -r * 0.7], [-r * 0.7 + 1.4 * r * (2 * p - 1), -r * 0.7 + 1.4 * r * (2 * p - 1)]); g.restore(); }
      return;
    }
    (s.icons || []).forEach((k, i) => { const p = feder((u - 0.3 - i * 0.18) / 0.25), w = -2.35 + i * 1.55; aufkleber(g, b, k, x + Math.cos(w) * 345 * z, y + Math.sin(w) * 315 * z + 12 * Math.sin(t * 7 + i), 215 * z * p, 0.14 * Math.sin(t * 9 + i * 2)); });
  },
  // Erst das eine, dann das andere: Die Symbole kommen nacheinander, dazwischen wächst ein Pfeil.
  kette(g, s, l, u, d, b, t, laut, x, y, z) {
    const n = s.icons.length, gr = (n === 2 ? 350 : 290) * z, schritt = (n === 2 ? 250 : 312) * z, takt = Math.min(0.55, d * 0.7 / n), hoch = n === 2 ? 0 : 135 * z, ort = i => [x + (i - (n - 1) / 2) * schritt * (n === 2 ? 2 : 1), y + (i % 2 ? hoch : -hoch)];
    g.save(); g.strokeStyle = g.fillStyle = l.akzent; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < n - 1; i++) {
      const p = aus((u - (i + 0.55) * takt) / 0.2); if (p <= 0) continue;
      const [ax, ay] = ort(i), [bx, by] = ort(i + 1), w = Math.atan2(by - ay, bx - ax), lang = Math.hypot(bx - ax, by - ay), von = gr * (n === 2 ? 0.52 : 0.5), bis = von + (lang - 2 * von) * p, weit = Math.max(bis, von + 1);
      g.save(); g.translate(ax, ay); g.rotate(w); strich(g, 24, [von, 0], [weit, 0]); strich(g, 24, [weit - 34, -34], [weit, 0], [weit - 34, 34]); g.restore();
    }
    g.restore();
    s.icons.forEach((e, i) => { const [ex, ey] = ort(i), v = u - i * takt, p = feder(v / 0.26); stosslinien(g, ex, ey, gr * 0.5, v / 0.4, l.akzent, 10); const hy = ey + 8 * Math.sin(t * 6 + i * 2), hg = gr * p * (1 + 0.06 * laut), w = 0.05 * Math.sin(t * 5 + i * 2); aufkleber(g, b, e, ex, hy, hg, w); if (LEBT.has(e)) gesicht(g, ex, hy, hg, t, laut, w); });
  },
  // Zwei Dinge gegeneinander. Bei < und > ist eins davon deutlich größer.
  gegen(g, s, l, u, d, b, t, laut, x, y, z) {
    const gross = { '>': [1.1, 0.68], '<': [0.68, 1.1] }[s.zeichen] || [1, 1];
    [[s.icon, -1, 0], [s.icon2, 1, 0.22]].forEach(([e, v, spaet], i) => { const p = feder((u - spaet) / 0.28); aufkleber(g, b, e, x + v * (262 * z + 420 * (1 - p)), y + 10 * Math.sin(t * 6 + i * 3), 360 * z * gross[i] * Math.min(1.1, 0.5 + 0.5 * p), v * 0.07 + 0.04 * Math.sin(t * 5 + i)); });
    const p = feder((u - 0.42) / 0.24); if (p <= 0) return;
    g.save(); g.translate(x, y); g.scale(p, p); g.rotate(-0.06); g.fillStyle = l.kasten; g.beginPath(); g.arc(0, 0, 92 * z, 0, 7); g.fill(); g.fillStyle = l.kastenText; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${(s.zeichen === 'vs' ? 78 : 118) * z}px ${SCHRIFT}`; g.fillText(s.zeichen === 'vs' ? 'VS' : s.zeichen, 0, 6 * z); g.restore();
  },
  zahl(g, s, l, u, d, b, t, laut, x, y, z) { // fertig gezählt, wenn die Zahl ausgesprochen wird
    const lang = Math.max(0.5, s.bis || Math.min(1.1, d * 0.6)), p = beide(u / lang) ** 0.8, voll = nf(s.wert, s) + prozent(s), gr = Math.min(400 * z, 780 / breite(voll, 1)), ende = klemm((u - lang) / 0.25);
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
    const e = pt(p); if (s.icon) aufkleber(g, b, s.icon, e[0], e[1] - 70 * z, 210 * z * feder(u / 0.3), 0.1 * Math.sin(t * 8));
  },
};

// Der Drop: kurzer Blitz und ein kräftiger Stoß, davor zieht sich das Bild langsam zusammen.
const dropNah = (plan, t) => { const q = t - (plan.drop ?? -9); return { stoss: q >= 0 && q < 0.5 ? (1 - q / 0.5) ** 2 : 0, vor: q < 0 && q > -0.9 ? (1 + q / 0.9) ** 2 : 0, blitz: q >= 0 && q < 0.2 ? 1 - q / 0.2 : 0 }; };

// Kamerafahrten: [Zoom von, bis, Drehung von, bis, Weg von, bis]
const KAMERA = [[1, 1.08, 0, 0.012, 0, 0], [1.09, 1.01, -0.014, 0, 0, 0], [1.05, 1.06, -0.016, 0.016, 0, 0], [1.06, 1.06, 0.008, -0.008, -26, 26]];
const schlagNr = (plan, t) => { const a = plan.takt?.schlaege || []; let u = 0, o = a.length; while (u < o) { const m = (u + o) >> 1; if (a[m] <= t) u = m + 1; else o = m; } return u; };

// ---------- Eine ganze Szene. Beim Farbwechsel wächst die neue Farbe als Kreis aus dem betonten Wort.
function szene(g, plan, nr, t, bilder) {
  const s = plan.szenen[nr], q = (t - s.wende) / KIPPT;
  maleSzene(g, plan, nr, t, bilder, q >= 1 ? s.look2 : s.look); if (!(q >= 0 && q < 1)) return;
  g.save(); g.beginPath(); g.arc(W / 2, s.knallY, 1750 * aus(q) + 40, 0, 7); g.clip(); maleSzene(g, plan, nr, t, bilder, s.look2); g.restore();
}
function maleSzene(g, plan, nr, t, bilder, l) {
  const s = plan.szenen[nr], u = t - s.start + (nr ? 0 : 0.35), d = s.ende - s.start, laut = plan.huelle[klemm(Math.round(t * 30), 0, plan.huelle.length - 1)] || 0;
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
  if (s.muster === 5) (s.baender ||= new Map()).has(l.tinte) || s.baender.set(l.tinte, wortBand(s.bandWort, l.tinte, SCHRIFT));
  if (!s.bild?.ort) muster(g, s.muster, t, l, nr, puls, s.baender?.get(l.tinte));
  // Stoß: Bei betonten Wörtern wackelt und springt das Bild kurz
  let stoss = 1.5 * dr.stoss, knall = -1; for (const x of s.stoesse) { const q = t - x; if (q >= 0 && q < 0.4) stoss = Math.max(stoss, 1 - q / 0.4); if (q >= 0) knall = q; }
  const seite = schlagNr(plan, t) % 2 ? 1 : -1, kam = KAMERA[s.kamera], weg = klemm(u / d), st = stoss * stoss;
  g.save(); g.translate(W / 2 + mische(kam[4], kam[5], weg) + 34 * st * Math.sin(t * 91), H / 2 + 34 * st * Math.cos(t * 77));
  const k = Math.min(1.145, mische(kam[0], kam[1], weg) + 0.075 * st + 0.028 * puls) - 0.09 * dr.vor; g.rotate(mische(kam[2], kam[3], weg) + seite * (0.007 * puls + 0.012 * st)); g.scale(k, k); g.translate(-W / 2, -H / 2);
  g.save(); // Nahaufnahme: Figur und Ort rücken zusammen heran, die Schrift bleibt stehen
  if (s.bild?.nah) { const n = mische(1.62, 1.78, weg); g.translate(W / 2, s.nahZiel); g.scale(n, n); g.translate(-W / 2, -(s.bildY - 255 * s.bildZoom)); }
  if (s.bild?.ort) { // Der Schauplatz fährt langsam vorbei. Beim Sprung in der Mitte rückt alles zusammen näher.
    const nah = 1 + 0.12 * feder((u - (s.bild.sprung ?? 1e9)) / 0.28);
    g.save(); g.translate(W / 2, s.bildY); g.scale(nah, nah); g.translate(-W / 2, -s.bildY);
    maleOrt(g, s.bild.ort, l, t, u, s.bildY + fussTiefe(s.bild) * s.bildZoom, s.bildZoom, s.bild.pose === 'rennt' ? mische(170, -170, weg) : mische(18, -18, weg), s.bild.pose); g.restore();
  }
  if (s.anordnung === 'normal') tempolinien(g, t, Math.max(st * (s.stimme === 'laut' ? 0.7 : 0.35), dr.vor), l.tinte, s.bildY || H / 2);
  if (s.anordnung === 'liste') {
    g.restore();
    const n = s.saetze.length, zh = Math.min(300, 1050 / n), y0 = 900 - n * zh / 2;
    s.saetze.forEach((satz, i) => {
      const p = feder((t - satz.start + 0.1) / 0.24); if (p <= 0) return;
      const f = i % 2 ? { bg: l.tinte, fg: l.grund } : { bg: l.kasten, fg: l.kastenText }, te = satz.text, br = Math.min(960, Math.max(...te.zeilen.map(z => breite(z.text, z.gr))) + 90);
      g.save(); g.translate(W / 2 + (i % 2 ? 26 : -26), y0 + (i + 0.5) * zh); g.rotate((i % 2 ? 0.035 : -0.035)); g.scale(mische(1.7, 1, p), mische(1.7, 1, p)); g.globalAlpha *= klemm(p);
      g.fillStyle = f.bg; g.fillRect(-br / 2, -te.hoehe / 2 - 28, br, te.hoehe + 56); maleText(g, te, -br / 2, -te.hoehe / 2, 1e6, { ...l, tinte: f.fg, akzent: f.fg }, { mitte: true, bMax: br }); g.restore();
    });
  } else {
    const zitat = istZitat(s), bunt = [DUNKEL, HELL, ROT, plan.flaechen[1].grund].filter(f => f !== l.grund && f !== l.tinte); // nie in Schriftfarbe, sonst sehen Splitter wie Satzzeichen aus
    if (!zitat && knall >= 0) splitter(g, W / 2, s.knallY, knall, bunt, nr, 26, 1.25); // hinter der Grafik, damit nichts vor dem Gesicht fliegt
    if (s.bild) { // Die Grafik tanzt: Bei jedem Schlag hüpft sie und kippt abwechselnd nach links und rechts. In langen Szenen springt sie zusätzlich näher heran.
      const kraft = s.bild.ort ? 0.3 : ['zahl', 'kurve', 'kette', 'gegen', 'jahr', 'uhr'].includes(s.bild.art) ? 0.4 : 1, p = puls * kraft, nah = feder((u - (s.bild.sprung ?? 1e9)) / 0.28);
      g.save(); g.translate(W / 2 + seite * 20 * p, s.bildY - 34 * p); g.rotate(seite * 0.065 * p + 0.05 * nah * kraft * (nr % 2 ? 1 : -1)); g.scale((1 + 0.12 * p) * (1 + 0.12 * nah), (1 + 0.05 * p) * (1 + 0.12 * nah));
      BILDER[s.bild.art](g, s.bild, l, u, d, bilder, t, laut, 0, 0, s.bildZoom); g.restore();
      if (s.bild.sprung != null && !s.bild.person) splitter(g, W / 2, s.bildY, u - s.bild.sprung, bunt, nr + 70, 18, 1.2);
      if (s.bild.pose === 'jubelt') konfetti(g, u - 0.15, bunt, 30);
    }
    g.restore();
    if (zitat) { // Sprechblase
      const te = s.text2, x = 100, y = s.textY - 40, p = feder(u / 0.25); g.save(); g.translate(W / 2, y + te.hoehe / 2); g.scale(p, p); g.translate(-W / 2, -(y + te.hoehe / 2));
      g.fillStyle = l.tinte; g.beginPath(); g.roundRect(x, y, W - 200, te.hoehe + 90, 60); g.fill(); g.beginPath(); const zx = s.bild?.partner ? W / 2 - 225 * s.bildZoom : W / 2; g.moveTo(zx - 60, y + te.hoehe + 80); g.lineTo(zx - 20, y + te.hoehe + 180); g.lineTo(zx + 60, y + te.hoehe + 80); g.fill();
      maleText(g, te, x + 40, y + 45, t, { ...l, tinte: l.grund }, { mitte: true, bMax: W - 280, art: 'fall' }); g.restore();
    } else maleText(g, s.text2, RAND, s.textY, t, l, { mitte: !s.bild || s.mitte, kasten: s.kasten, bMax: W - 2 * RAND, art: s.wortart, puls, rand: !!s.bild?.ort });
  }
  g.restore();
}

// Vorbereitung: Farben, Muster und Anordnung so verteilen, dass zwei Szenen hintereinander nie gleich aussehen.
export function gestalte(plan) {
  const f = plan.flaechen = flaechen(PALETTEN[plan.saat % PALETTEN.length]); let letzte = -1;
  fuehreRegie(plan);
  plan.szenen.forEach((s, i) => {
    const folge = [0, 1, 2, 0, 2, 1]; let nr = folge[(i + plan.saat) % 6]; if (i === 0) nr = 0; if (nr === letzte) nr = (nr + 1) % 3; if (s.stimme === 'leise') nr = letzte === 0 ? 2 : 0; if (IMMER_DUNKEL.has(s.bild?.ort)) nr = 0; letzte = nr;
    s.look = f[nr]; s.muster = (i * 2 + plan.saat) % MUSTER; s.kamera = (i * 3 + plan.saat) % KAMERA.length; s.wortart = ['knall', 'fall', 'schub', 'kipp'][(i + plan.saat) % 4]; s.kasten = i % 3 !== 1; s.mitte = i % 2 === 1; 
    s.wisch = i && Math.abs(s.start - (plan.drop ?? -9)) < 0.3 ? 'riss' : s.stimme === 'frage' ? 'kreis' : UEBERGAENGE[(i * 5 + plan.saat) % UEBERGAENGE.length]; if (s.wisch === plan.szenen[i - 1]?.wisch) s.wisch = 'zoom';
    s.bandWort = (s.woerter.find(w => w.betont) || [...s.woerter].sort((a, b) => b.wort.length - a.wort.length)[0]).wort.toUpperCase().replace(/[^\p{L}\p{N}%€$-]/gu, '') || '?'; s.knallY = H / 2;
    s.stoesse = s.woerter.filter((w, k) => w.betont && !s.woerter[k - 1]?.betont).map(w => w.start);
    const n = s.woerter.at(-1).satz + 1; s.anordnung = ['tafeln', 'liste'].includes(s.bild?.art) && n > 1 ? s.bild.art : 'normal'; if (['tafeln', 'liste'].includes(s.bild?.art)) s.bild = null;
    if (s.anordnung !== 'normal') s.saetze = Array.from({ length: n }, (_, k) => { const ws = s.woerter.filter(w => w.satz === k).map(w => (s.anordnung === 'liste' ? { ...w, betont: false } : w)); return { start: ws[0].start, text: setzeText(ws, s.anordnung === 'liste' ? 830 : 900, s.anordnung === 'liste' ? 170 : H / n - 160) }; });
    else {
      const zitat = istZitat(s), te = s.text2 = setzeText(s.woerter, zitat ? 800 : W - 2 * RAND, s.bild ? (s.bild.ort || s.bild.art === 'innen' ? 430 : 560) : 1000, zitat);
      const oben = !zitat && s.bild && !s.bild.ort && i % 4 === 3; // manchmal Bild oben, Text unten
      s.textY = !s.bild ? 900 - te.hoehe / 2 : oben ? 1430 - te.hoehe : 270;
      const von = oben ? 220 : 270 + te.hoehe + (zitat ? 170 : 60), bis = oben ? 1430 - te.hoehe - 60 : 1600; s.bildY = (von + bis) / 2; s.bildZoom = klemm((bis - von) / ({ figur: liegt(s.bild?.pose) ? 560 : s.bild?.pose === 'jubelt' ? 960 : HOCH.has(s.bild?.person?.hut) ? 840 : 740, icon: s.bild?.nein ? 800 : 730, mit: 740, tier: 720, gruppe: s.bild?.dazu ? 1000 : 780, gedanke: 860, jahr: 800, uhr: 840, innen: 1010, kette: 620, gegen: 560, zahl: s.bild?.einheit === '%' ? 800 : 480 }[s.bild?.art] || 640), 0.55, { figur: s.bild?.zweite ? 1.02 : s.bild?.partner ? 1.12 : BREIT_IM_BILD.has(s.bild?.pose) ? 1.12 : liegt(s.bild?.pose) ? 1.1 : 1.3, mit: 1.12, innen: 1.2, gruppe: 1.12, gedanke: 1.12, tier: 1.25, kette: 0.92, gegen: 0.92 }[s.bild?.art] || 1.12) /* breite Bilder dürfen beim Heranfahren nicht aus dem Bild ragen */;
      if (s.bild?.nah) s.nahZiel = von + (HOCH.has(s.bild.person?.hut) ? 420 : 330); // Kopf dicht unter der Schrift, die Beine fallen aus dem Bild
      let y = s.textY; for (const z of te.zeilen) { const h = z.gr * (z.betont ? 1.16 : 1.1); if (z.betont) { s.knallY = y + h / 2; break; } y += h; } // hier platzen die Splitter
    }
    if (s.bild?.art === 'zahl' && s.stoesse[0]) s.bild = { ...s.bild, bis: s.stoesse[0] - s.start };
  });
  // In längeren Szenen kippen beim ersten betonten Wort alle Farben um. Nie zur Farbe der nächsten Szene.
  plan.szenen.forEach((s, i) => {
    const stoss = s.stoesse.find(x => x - s.start > 0.7); s.wende = Infinity;
    if (s.anordnung !== 'normal' || !stoss || s.ende - stoss < 0.5 || s.ende - s.start < 1.7 || i % 4 === 1 || s.bild?.ort) return; // ein Raum wechselt nicht mitten im Satz die Farbe
    s.wende = stoss - 0.03; s.look2 = f.find(x => x !== s.look && x !== plan.szenen[i + 1]?.look);
  });
  // Lange Szenen bekommen eine zweite Stufe auf einem Schlag der Musik, damit das Bild nie länger als etwa 1,5 Sekunden gleich bleibt.
  plan.szenen.forEach(s => {
    if (!s.bild || s.ende - s.start < 1.9) return;
    const ziel = s.start + (s.ende - s.start) * 0.55, ruhig = x => [s.wende, ...s.stoesse].every(y => Math.abs(x - y) > 0.4), bei = (plan.takt?.schlaege || []).filter(x => x > s.start + 0.8 && x < s.ende - 0.6 && ruhig(x)).sort((a, b) => Math.abs(a - ziel) - Math.abs(b - ziel))[0];
    if (bei != null) s.bild = { ...s.bild, sprung: bei - s.start };
  });
  return plan;
}

let A = null, B = null;
export function zeichnePower(g, t, plan, bilder) {
  male(g, t, plan, bilder);
  const { blitz } = dropNah(plan, t), q = (t - (plan.drop ?? -9)) / 0.7; konfetti(g, t - (plan.drop ?? -9), [plan.flaechen[1].grund, ROT, HELL, BLAU]); if (q < 0 || q >= 1) return;
  g.save(); g.lineCap = 'butt'; // Druckwelle läuft nach außen
  for (const [i, farbe] of [DUNKEL, HELL, ROT].entries()) { const p = klemm(q * 1.35 - i * 0.12); if (p <= 0 || p >= 1) continue; g.globalAlpha = 1 - p; g.strokeStyle = farbe; g.lineWidth = 90 * (1 - p) + 6; g.beginPath(); g.arc(W / 2, H * 0.5, 60 + 1250 * aus(p), 0, 7); g.stroke(); }
  g.restore(); if (q < 0.26) stoerung(g, g.canvas, 0.55 * (1 - q / 0.26), Math.floor(t * 30), [plan.flaechen[1].grund, ROT, HELL]); if (!blitz) return;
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
  const neu = plan.szenen[wechsel], zeit = q => klemm((q - neu.start) / WISCH + 0.5);
  maleUebergang(g, neu.wisch, A, B, zeit, t, [ROT, plan.flaechen[1].grund, DUNKEL], neu.bildY || H / 2);
}

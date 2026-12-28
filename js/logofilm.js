// Logo-Film: ein kurzer Vorstellungsfilm für eine App oder Marke, etwa 8 Sekunden, ganz ohne KI.
// 1. Logo und Name erscheinen, zwei Lichtringe ziehen sich drumherum. 2. Jeder Buchstabe wird zu einem Lichtstrich und fliegt los.
// 3. Die Striche ziehen einen Text auf, Zeile für Zeile. 4. Der Name bleibt stehen, das Wort daneben rollt weiter, darunter zwei Zeilen.
import { KLANG } from './klangliste.js';

const W = 1080, H = 1920, K = 4, MX = W / 2, MY = 880, TON_RATE = 48000; // K: Licht wird viertelgroß gemalt und weich hochgezogen
const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mische = (a, b, x) => a + (b - a) * x, aus = x => 1 - (1 - klemm(x)) ** 3, sanft = x => { x = klemm(x); return x * x * (3 - 2 * x); }, expo = x => (x >= 1 ? 1 : 1 - 2 ** (-10 * klemm(x)));
const zufall = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const flaeche = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), rgba = (h, a) => `rgba(${rgb(h).join(',')},${klemm(a)})`, heller = (h, x) => `#${rgb(h).map(v => Math.round(mische(v, 255, x)).toString(16).padStart(2, '0')).join('')}`;
const schrift = (gr, dick = 500) => `${dick} ${gr}px WvaLogofilm, Georgia, serif`;

export const VORGABE = {
  name: 'NIP AI', endname: '', logo: null, farben: ['#00f2ff', '#ff0a50'],
  zeilen: ['It posts your content automatically, so you don’t have to.', 'It shares your stories, so your followers stay up to date.', 'It creates polls, so your followers can vote and join in.', 'It replies to comments, so nobody is left waiting.', 'It generates your videos, from the first idea to the final cut.', 'It plans your topics, so you always know what comes next.'],
  worte: ['Planning', 'Generating', 'Posting'], claim: 'It’s free', unter: 'Your social media agent',
};

// ---------- Was der Nutzer schreibt, wird zum Film. Geht ohne KI: Der Bot kennt die üblichen Funktionen und ihre Namen.
const KANN = [
  [/automatisch\w*\s+post|posten|auto.?post|veröffentlich/i, 'posts your content automatically, so you don’t have to.'], [/stor(y|ies)/i, 'shares your stories, so your followers stay up to date.'], [/abstimmung|umfrage|polls?\b/i, 'creates polls, so your followers can vote and join in.'],
  [/kommentar|comments?\b/i, 'replies to comments, so nobody is left waiting.'], [/videos?\s+(generier|erstell|mach|bau)|generate videos|videos generieren/i, 'generates your videos, from the first idea to the final cut.'], [/themen|topics?|plan/i, 'plans your topics, so you always know what comes next.'],
  [/bilder|fotos|images?\b/i, 'creates images, ready to share.'], [/untertitel|captions?\b|subtitles?\b/i, 'writes your captions, so you can skip the typing.'], [/statistik|analytics|auswert/i, 'tracks your numbers, so you see what works.'], [/übersetz|translat/i, 'translates your posts, so more people understand you.'], [/nachricht|\bdms?\b/i, 'answers your messages, so nobody is left waiting.'],
];
const WORT = [[/\bplan(ning|en|ung)?\b/i, 'Planning'], [/\bgenerat\w*|\bgenerier\w*|\berstell\w*/i, 'Generating'], [/\bpost(en|ing|et)?\b/i, 'Posting'], [/\bantwort\w*|\breply\w*/i, 'Replying'], [/\banaly\w*|auswert\w*/i, 'Tracking']];
const VORN = String.raw`(?<!\p{L})`, HINTEN = String.raw`(?!\p{L})`, wort = x => new RegExp(`${VORN}(?:${x})${HINTEN}`, 'iu'); // \b kennt keine Umlaute
const KEIN_FILM = [new RegExp(`${VORN}(über|warum|wieso|weshalb|bedeutet)${HINTEN}[^.!?]*${VORN}logos?${HINTEN}`, 'iu'), /^\s*(vergiss|merk|warum|wieso|ich (mag|hasse)|was (ist|kostet))(?!\p{L})/iu]; // „Video über das Logo von Apple“ ist ein Erklärvideo
const LOGO_WORT = wort('(logo|vorstellungs|launch|intro)[- ]?(film|video|clip|trailer)s?'), FILM = wort('video|film|clip|intro'), LOGO = wort('(app-?)?logo'), EIGEN = wort('(über|für|von|zu) (unser|mein)\\p{L}* (app|projekt|marke|firma|bot)');
export const istLogofilm = t => !KEIN_FILM.some(r => r.test(t)) && (LOGO_WORT.test(t) || FILM.test(t) && (LOGO.test(t) || EIGEN.test(t)));
export function liesLogofilm(t) {
  const namen = [...t.matchAll(/(?<![\p{L}])((?:[A-Z][A-Za-z]*[- ])?(?:[A-Z]{2,}|[A-Z][a-z]+-[A-Z][a-z]+)(?:[- ][A-Z]{2,})?)(?![\p{L}])/gu)].map(m => m[1].replace(/^(Das|Die|Der|Und|Am|Ein|Eine|Unser|Mach|In|Statt)\s+/, '')).filter(n => !/^(KI|AI|MP4|TikTok|OK|CTA)$/i.test(n) && !/-(video|film|clip|logo|trailer|farben|text)s?$/i.test(n)), name = /(?:namens|heißt|name(?: ist)?:?|daneben|projekt|app)\s+[„"“]?([A-Z][\w-]*(?: [A-Z][\w-]*)?)/.exec(t)?.[1] || namen[0] || '';
  const endname = namen.find(n => n !== name && n[0] === name[0]) || '', satz = name || 'It', zeilen = KANN.filter(([re]) => re.test(t)).map(([, z], i) => `${i ? 'It' : satz} ${z}`), ende = t.slice(Math.max(0, t.search(/\b(am ende|zum schluss|at the end)\b/i))), worte = WORT.map(([re, w]) => [ende.search(re), w]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]).map(([, w]) => w);
  const farbe = [[/türkis|cyan|hellblau/i, '#00f2ff'], [/\bblau/i, '#2f6bff'], [/orange/i, '#ff7a1a'], [/grün/i, '#25e07a'], [/lila|violett/i, '#9b4dff'], [/gelb|gold/i, '#ffc629'], [/pink|rosa/i, '#ff2f92'], [/\brot(?!e? kasten)/i, '#ff0a50']].map(([re, f]) => [re.exec(t)?.index ?? -1, f]).filter(([i]) => i >= 0);
  const ohne = /statt (?:de[mnr] )?(orange\w*|rot\w*|blau\w*|grün\w*)/i.exec(t)?.[1], farben = farbe.filter(([, f]) => !(ohne && /orange/i.test(ohne) && f === '#ff7a1a')).sort((a, b) => a[0] - b[0]).map(([, f]) => f).slice(0, 2);
  return { ...VORGABE, name: name || 'My App', endname, zeilen: zeilen.length > 1 ? zeilen.slice(0, 7) : VORGABE.zeilen, worte: worte.length > 1 ? worte.slice(0, 4) : VORGABE.worte, claim: /free|kostenlos|gratis/i.test(t) ? VORGABE.claim : '', unter: /your social media agent/i.test(t) ? VORGABE.unter : '', farben: farben.length === 2 ? farben : VORGABE.farben };
}

// ---------- Vorbereiten
let geladen = null; const ladeSchrift = () => (geladen ||= new FontFace('WvaLogofilm', `url(${new URL('./lib/newsreader-gross.woff2', import.meta.url).href})`, { weight: '400 600' }).load().then(f => document.fonts.add(f)).catch(e => { geladen = null; throw e; }));

// Logo freistellen: Ein Screenshot oder ein Bild mit einfarbigem Rand wird zugeschnitten, der Hintergrund wird durchsichtig.
export async function machLogo(datei) {
  const bild = await createImageBitmap(datei), f = Math.min(1, 1200 / Math.max(bild.width, bild.height)), c = flaeche(Math.round(bild.width * f), Math.round(bild.height * f)), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bild, 0, 0, c.width, c.height);
  let { width: b, height: h } = c, d = g.getImageData(0, 0, b, h), p = d.data; const hell = i => Math.max(p[i], p[i + 1], p[i + 2]);
  let hat = false; for (let i = 3; i < p.length; i += 97 * 4) if (p[i] < 250) { hat = true; break; }
  if (!hat) { // Farbe in den Ecken der Mitte: Auf Schwarz zählt die Helligkeit als Deckkraft, auf jeder anderen Farbe der Abstand
    const probe = [[0.5, 0.08], [0.08, 0.5], [0.92, 0.5], [0.5, 0.92]].map(([x, y]) => 4 * (Math.floor(y * h) * b + Math.floor(x * b))), g0 = [0, 1, 2].map(k => probe.map(i => p[i + k]).sort((x, y) => x - y)[1]), schwarz = Math.max(...g0) < 40;
    // Weiße Ecken um ein schwarzes, rundes App-Symbol gehören nicht zum Logo: vom Rand her füllen
    if (schwarz) { const weg = new Uint8Array(b * h), stapel = []; for (let x = 0; x < b; x++) stapel.push(x, (h - 1) * b + x); for (let y = 0; y < h; y++) stapel.push(y * b, y * b + b - 1); while (stapel.length) { const i = stapel.pop(); if (weg[i] || hell(i * 4) < 60) continue; weg[i] = 1; const x = i % b; if (x) stapel.push(i - 1); if (x < b - 1) stapel.push(i + 1); if (i >= b) stapel.push(i - b); if (i < b * (h - 1)) stapel.push(i + b); } for (let i = 0; i < weg.length; i++) if (weg[i]) for (const n of [i, i - 1, i + 1, i - b, i + b, i - 2, i + 2, i - 2 * b, i + 2 * b]) if (n >= 0 && n < weg.length) p[n * 4] = p[n * 4 + 1] = p[n * 4 + 2] = 0; }
    for (let i = 0; i < p.length; i += 4) { const a = schwarz ? klemm((hell(i) - 14) / 231) : klemm((Math.hypot(p[i] - g0[0], p[i + 1] - g0[1], p[i + 2] - g0[2]) - 18) / 70); if (a > 0.02) for (let k = 0; k < 3; k++) p[i + k] = klemm((p[i + k] - g0[k] * (1 - a)) / a, 0, 255); p[i + 3] = a * 255; }
    g.putImageData(d, 0, 0);
  }
  // Auf einem Bildschirmfoto stehen auch Uhr, Akku und Knöpfe: nur das größte Stück zählt, dazu alles, was dicht daneben steht
  const k = Math.max(4, Math.round(Math.max(b, h) / 150)), kb = Math.ceil(b / k), kh = Math.ceil(h / k), voll = new Uint32Array(kb * kh), gesehen = new Uint8Array(kb * kh), stuecke = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (p[4 * (y * b + x) + 3] > 40) voll[Math.floor(y / k) * kb + Math.floor(x / k)]++;
  for (let i = 0; i < voll.length; i++) { if (!voll[i] || gesehen[i]) continue; const st = { n: 0, x0: kb, y0: kh, x1: 0, y1: 0 }, offen = [i]; gesehen[i] = 1; while (offen.length) { const q = offen.pop(), x = q % kb, y = Math.floor(q / kb); st.n += voll[q]; st.x0 = Math.min(st.x0, x); st.x1 = Math.max(st.x1, x); st.y0 = Math.min(st.y0, y); st.y1 = Math.max(st.y1, y); for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const u = x + dx, v = y + dy, n = v * kb + u; if (u >= 0 && v >= 0 && u < kb && v < kh && voll[n] && !gesehen[n]) { gesehen[n] = 1; offen.push(n); } } } stuecke.push(st); }
  const kern = stuecke.sort((x, y) => y.n - x.n).shift() || { x0: 0, y0: 0, x1: 0, y1: 0 }, nah = 0.16 * Math.max(kern.x1 - kern.x0, kern.y1 - kern.y0) + 1;
  for (let neu = true; neu;) { neu = false; for (const st of stuecke) if (!st.drin && st.n > 12 && Math.max(st.x0 - kern.x1, kern.x0 - st.x1) <= nah && Math.max(st.y0 - kern.y1, kern.y0 - st.y1) <= nah) { st.drin = neu = true; kern.x0 = Math.min(kern.x0, st.x0); kern.x1 = Math.max(kern.x1, st.x1); kern.y0 = Math.min(kern.y0, st.y0); kern.y1 = Math.max(kern.y1, st.y1); } }
  let x0 = b, y0 = h, x1 = 0, y1 = 0; for (let y = kern.y0 * k; y < Math.min(h, (kern.y1 + 1) * k); y++) for (let x = kern.x0 * k; x < Math.min(b, (kern.x1 + 1) * k); x++) if (p[4 * (y * b + x) + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 - x0 < 20 || y1 - y0 < 20) throw new Error('In dem Bild finde ich kein Logo. Nimm ein Bild mit einfarbigem Hintergrund.');
  const zb = x1 - x0 + 1, zh = y1 - y0 + 1, m = Math.min(1, 640 / Math.max(zb, zh)), z = flaeche(Math.round(zb * m), Math.round(zh * m)), zg = z.getContext('2d'); zg.imageSmoothingQuality = 'high'; zg.drawImage(c, x0, y0, zb, zh, 0, 0, z.width, z.height); return z.toDataURL('image/png');
}

const Z = { ring: -0.3, auf: 0.06, los: 1.75, text: 2.75, ende: 5.35, wort: 5.64, je: 0.6, claim: 5.95, unter: 6.25 };
export async function planeLogofilm(spez) {
  await ladeSchrift(); const s = { ...VORGABE, ...spez }, m = flaeche(8, 8).getContext('2d'), breite = (t, f) => { m.font = f; return m.measureText(t).width; };
  let logo = null; if (s.logo) { const i = new Image(); i.src = s.logo; await i.decode(); logo = i; }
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
  const endname = s.endname || s.name; let eg = 150; while (eg > 50 && breite(`${endname} `, schrift(eg)) + Math.max(...s.worte.map(w => breite(w, schrift(eg, 600)))) > 940) eg -= 2;
  const nb = breite(`${endname} `, schrift(eg)), wb = s.worte.map(w => breite(w, schrift(eg, 600))), dauer = Math.max(8, Math.ceil((Z.wort + Z.je * s.worte.length + 0.55) * 2) / 2);
  // Flugbahnen: jeder Strich startet an seinem Buchstaben, kreist durchs Bild und taucht oben links in den Text ein
  const striche = zeichen.map((z, i) => { const r = n => zufall(i * 9 + n), seite = i % 2 ? 1 : -1, start = Z.los + i * (0.62 / zeichen.length), ziel = [zx + 40 + r(1) * 300, zy - 20 + r(2) * zh * 1.5];
    return { von: start, bis: Z.text + 0.16 + 0.05 * i, farbe: s.farben[i % 2], pk: [[z.mitte, MY], [z.mitte + seite * 60, MY - 190 - r(3) * 140], [MX + seite * (330 + r(4) * 170), MY - 330 + r(5) * 420], [MX - seite * (120 + r(6) * 260), MY + 230 + r(7) * 260], [MX - seite * (380 + r(8) * 90), MY - 60 - r(3) * 420], ziel] }; });
  return { stil: 'logofilm', dauer, bps: 60, rate: 12e6, s, logo, gr, lh, zeichen, zg, zeilen, zx, zh, zy, endname, eg, nb, wb, striche, licht: flaeche(W / K, H / K), welle: flaeche(W / K, H / K), korn: kornbild(), szenen: [] };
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
export function zeichneLogofilm(g, t, plan) {
  const { s } = plan, [f1, f2] = s.farben; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  if (t > Z.los + 0.5) welle(g, plan, t, 0.72 * aus((t - Z.los - 0.5) / 1.4) + 0.42 * sanft((t - Z.ende) / 0.8));
  if (t < Z.text + 0.1) szene1(g, t, plan, f1, f2);
  if (t > Z.los && t < Z.text + 0.75) { leuchte(g, plan, l => { for (const q of plan.striche) strich(l, q, t, 46, false); }, 1.1); g.save(); g.globalCompositeOperation = 'lighter'; for (const q of plan.striche) strich(g, q, t, 27, true); g.restore(); }
  if (t > Z.text - 0.05 && t < Z.ende + 0.15) szene3(g, t, plan, f1, f2);
  if (t >= Z.ende) szene4(g, t, plan, f1, f2);
  const n = Math.floor(t * 30); g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; for (let y = -(n * 97 % 256); y < H; y += 256) for (let x = -(n * 61 % 256); x < W; x += 256) g.drawImage(plan.korn, x, y); g.restore();
}
function szene1(g, t, plan, f1, f2) {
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
  const { zeilen, zx, zh, zg } = plan, raus = sanft((t - Z.ende + 0.16) / 0.26), je = Math.min(0.2, 1.45 / zeilen.length), zoom = (1 + 0.03 * (Z.ende - t)) * (1 - 0.45 * raus); if (raus >= 1) return;
  g.save(); g.globalAlpha = 1 - raus; g.translate(MX, MY); g.scale(zoom, zoom); g.translate(-MX, -MY);
  zeilen.forEach(({ h, g: grau, hb, b, y }, i) => { const u = (t - Z.text - i * je) / 0.6; if (u <= 0) return; const da = aus(u / 0.45), scharf = sanft((u - 0.2) / 0.8), v = g.createLinearGradient(zx, 0, zx + b, 0); v.addColorStop(0, heller(f1, 0.25)); v.addColorStop(1, heller(f2, 0.2));
    const male = (f, f3) => { text(g, h, zx, y, zg, f, 450); if (grau) text(g, grau, zx + hb, y, zg, f3, 450); };
    g.save(); g.beginPath(); g.rect(zx - 90, y - zh * 1.6, 180 + b * da, zh * 2.7); g.clip();
    if (scharf < 1) { g.save(); g.globalCompositeOperation = 'lighter'; for (const [px, a] of [[34, 0.9], [10, 0.8]]) { g.filter = `blur(${px}px)`; g.globalAlpha = (1 - scharf) * a * (1 - raus); g.fillStyle = v; g.fillRect(zx, y - zg * 0.56, b * da, zg * 0.46); } g.restore(); }
    g.globalAlpha = (0.25 + 0.75 * scharf) * (1 - raus); if (scharf < 1) g.filter = `blur(${((1 - scharf) * 9).toFixed(1)}px)`; if (scharf < 0.98) { male(v, v); g.globalAlpha *= scharf; } if (scharf > 0) male('#ffffff', '#a9adb8'); g.restore(); });
  g.restore();
}
function szene4(g, t, plan, f1, f2) {
  const { s, eg, nb, endname, wb } = plan, mittig = i => (W - nb - wb[i]) / 2, ex = s.worte.reduce((x, _, i) => (i ? mische(x, mittig(i), sanft((t - Z.wort - i * Z.je + 0.08) / 0.3)) : x), mittig(0)), u = t - Z.ende, setz = expo(u / 0.55), y = MY - 40, gz = mische(1.75, 1, setz);
  // Der Name springt groß herein und rastet links ein
  g.save(); const mx = ex + nb / 2; g.translate(mische(MX, mx, setz), y); g.scale(gz, gz); g.translate(-mx, -y); g.globalAlpha = klemm(u / 0.08); g.shadowColor = f1; g.shadowBlur = mische(70, 26, setz); text(g, endname, ex, y, eg, heller(f1, 0.72)); g.shadowBlur = 0; text(g, endname, ex, y, eg, heller(f1, 0.72)); g.restore();
  s.worte.forEach((w, i) => { const v = t - Z.wort - i * Z.je, letztes = i === s.worte.length - 1; if (v < 0) return; const rein = aus(v / 0.24), raus = letztes ? 0 : sanft((v - Z.je + 0.12) / 0.2); if (raus >= 1) return;
    const dy = 74 * (1 - rein) - 88 * raus, a = klemm(rein * 1.1) * (1 - raus), blitz = Math.exp(-Math.max(0, v - 0.12) * 4); g.save(); g.globalAlpha = a; const tempo = Math.abs(1 - rein) * 6 + raus * 7; if (tempo > 0.4) g.filter = `blur(${tempo.toFixed(1)}px)`;
    g.shadowColor = f2; g.shadowBlur = 26 + 46 * blitz; text(g, w, ex + nb, y + dy, eg, '#ffffff', 600); g.shadowBlur = 14; text(g, w, ex + nb, y + dy, eg, '#ffffff', 600); g.restore(); });
  const zeile = (z, ab, yy, gr, farbe, dick) => { if (!z) return; const v = aus((t - ab) / 0.5); if (v <= 0) return; g.save(); g.globalAlpha = v; if (v < 0.97) g.filter = `blur(${((1 - v) * 10).toFixed(1)}px)`; let q = gr; g.font = schrift(q, dick); while (g.measureText(z).width > 900) g.font = schrift(q -= 2, dick); text(g, z, MX - g.measureText(z).width / 2, yy + 34 * (1 - v), q, farbe, dick); g.restore(); };
  zeile(s.claim, Z.claim, y + 170, 96, '#ffffff', 500); zeile(s.unter, Z.unter, y + 262, 60, '#c9ccd6', 400);
}

// ---------- Ton: keine Stimme, keine Musik, nur leise Bewegungsgeräusche
export async function mischeLogofilm(plan) {
  const k = new OfflineAudioContext(2, Math.ceil(plan.dauer * TON_RATE), TON_RATE), ziel = k.createGain(); ziel.gain.value = 1.3; ziel.connect(k.destination);
  const liste = [['raumklang', 0.02, 0.3], ['wusch1', 0.35, 0.55], ...plan.striche.map((q, i) => [`wisch${1 + i % 4}`, q.von + 0.06, 0.34, (q.pk[2][0] - MX) / 600]), ['wusch2', Z.los + 0.45, 0.42], ['glanz', Z.text + 0.1, 0.22], ['reinzoom', Z.ende + 0.05, 0.6], ['bass', Z.ende + 0.08, 0.5], ...plan.s.worte.map((_, i) => ['klick', Z.wort + i * Z.je + 0.13, 0.6]), ...plan.s.worte.slice(1).map((_, i) => ['wisch2', Z.wort + (i + 1) * Z.je, 0.28]), ['glanz', Z.unter + 0.1, 0.18]];
  const puffer = new Map(); await Promise.all([...new Set(liste.map(l => l[0]))].map(async n => { try { const r = await fetch(new URL(`./lib/klang1/${n}.mp3`, import.meta.url)); if (r.ok) puffer.set(n, await k.decodeAudioData(await r.arrayBuffer())); } catch { /* dann ohne dieses Geräusch */ } }));
  for (const [n, t, laut, seite = 0] of liste) { const p = puffer.get(n); if (!p) continue; const vor = KLANG[n]?.[1] || 0, ab = Math.max(0, t - vor), q = k.createBufferSource(), l = k.createGain(), pan = k.createStereoPanner(), ende = Math.min(plan.dauer, ab + p.duration); q.buffer = p; pan.pan.value = klemm(seite * 0.5, -0.6, 0.6); l.gain.setValueAtTime(laut, ab); l.gain.setValueAtTime(laut, Math.max(ab, ende - 0.15)); l.gain.linearRampToValueAtTime(0.0001, ende); q.connect(l).connect(pan).connect(ziel); q.start(ab, Math.max(0, vor - t)); q.stop(ende); }
  return k.startRendering();
}

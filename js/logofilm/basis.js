// Gemeinsames Werkzeug für alle Looks des Logo-Films: Maße, Bewegung, Farben, Schriften, Text einpassen.
export const W = 1080, H = 1920, MX = W / 2;
export const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mische = (a, b, x) => a + (b - a) * x, aus = x => 1 - (1 - klemm(x)) ** 3, sanft = x => { x = klemm(x); return x * x * (3 - 2 * x); }, expo = x => (x >= 1 ? 1 : 1 - 2 ** (-10 * klemm(x)));
export const feder = x => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.2 * x) * Math.cos(9.5 * x) * (1 - x)); // schwingt einmal über das Ziel hinaus
export const zufall = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export const saatAus = t => [...t].reduce((n, c) => (n * 31 + c.codePointAt(0)) % 9973, 7);
export const flaeche = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = l => `#${l.map(v => Math.round(klemm(v, 0, 255)).toString(16).padStart(2, '0')).join('')}`;
export const rgba = (h, a) => `rgba(${rgb(h).join(',')},${klemm(a)})`, heller = (h, x) => hex(rgb(h).map(v => mische(v, 255, x))), dunkler = (h, x) => hex(rgb(h).map(v => v * (1 - x)));
export const helligkeit = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const kontrast = (a, b) => { const [x, y] = [helligkeit(a), helligkeit(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
export const schriftAuf = f => (kontrast(f, '#ffffff') >= 3.2 || kontrast(f, '#ffffff') > kontrast(f, '#101114') ? '#ffffff' : '#101114');
// Dieselbe Farbe, so lange dunkler (oder heller) gemacht, bis man sie auf dem Grund lesen kann
export function lesbar(f, grund, soll = 4.2) { const heller_ = helligkeit(grund) < 0.3; for (let i = 0; i < 14 && kontrast(f, grund) < soll; i++) f = heller_ ? heller(f, 0.14) : dunkler(f, 0.12); return f; }

const DATEI = { LfSerif: ['newsreader-gross.woff2', '400 600'], LfWucht: ['anton.woff2', '400'], LfApp: ['inter-anzeige-variabel.woff2', '400 900'], LfRund: ['mplus-rund-800.woff2', '800'], LfHand: ['patrick-hand-400.woff2', '400'], LfKursiv: ['instrument-serif-italic.woff2', '400'] };
const geladen = new Map();
export const ladeSchriften = namen => Promise.all(namen.map(n => { if (!geladen.has(n)) geladen.set(n, new FontFace(n, `url(${new URL(`../lib/${DATEI[n][0]}`, import.meta.url).href})`, { weight: DATEI[n][1] }).load().then(f => { document.fonts.add(f); }).catch(e => { geladen.delete(n); throw e; })); return geladen.get(n); }));

const mess = () => (mess.g ||= flaeche(8, 8).getContext('2d'));
export const breite = (t, f) => { const m = mess(); m.font = f; return m.measureText(t).width; };
export const umbruch = (t, font, max) => { const l = ['']; for (const w of t.split(' ')) { const neu = l.at(-1) ? `${l.at(-1)} ${w}` : w; if (l.at(-1) && breite(neu, font) > max) l.push(w); else l[l.length - 1] = neu; } return l; };
// So groß wie möglich, ohne aus dem Feld zu laufen. Die Zeilen werden ungefähr gleich lang, damit kein Wort allein unten steht.
export function passe(t, font, { b, h = 9999, max, min = 24, zeilen = 9, abstand = 1.15 }) {
  let gr = max, l; for (; gr > min; gr -= 2) { l = umbruch(t, font(gr), b); if (l.length <= zeilen && l.length * gr * abstand <= h && Math.max(...l.map(z => breite(z, font(gr)))) <= b) break; }
  l = umbruch(t, font(gr), b); if (l.length > 1) { let q = b; while (q > b * 0.4 && umbruch(t, font(gr), q - 20).length === l.length) q -= 20; const eng = umbruch(t, font(gr), q); if (Math.max(...eng.map(z => breite(z, font(gr)))) <= b) l = eng; }
  return { gr, zeilen: l, b: Math.max(...l.map(z => breite(z, font(gr)))), h: l.length * gr * abstand };
}
export const kasten = (g, x, y, b, h, r) => { g.beginPath(); g.roundRect(x, y, b, h, Math.max(0, Math.min(r, b / 2, h / 2))); };
export const schreibe = (g, t, x, y, font, farbe, seite = 'left') => { g.font = font; g.fillStyle = farbe; g.textAlign = seite; g.textBaseline = 'alphabetic'; g.fillText(t, x, y); };

// „It creates polls, so your followers can vote.“ wird zu { kurz: 'Creates polls', rest: 'So your followers can vote.' }
export function teile(satz, name = '') {
  const gross = x => x.charAt(0).toUpperCase() + x.slice(1); let t = satz.trim(); for (const s of [name, 'It', 'Es']) if (s && t.toLowerCase().startsWith(`${s.toLowerCase()} `)) { t = t.slice(s.length + 1); break; }
  const i = t.search(/[,:–]\s/), kurz = (i > 3 ? t.slice(0, i) : t).replace(/[.\s]+$/, ''), rest = i > 3 ? t.slice(i + 2).trim() : ''; return { kurz: gross(kurz), rest: rest && gross(rest) };
}
// Wie lange braucht ein Mensch zum Lesen? Kurze Zeilen im Video: rund 22 Zeichen in der Sekunde, dazu ein Moment zum Hinschauen
export const lesezeit = t => 0.28 + t.length / 22;

// Ein Logo, das man überall sieht: dunkle Zeichen bekommen auf dunklem Grund eine helle Kachel und umgekehrt
export function logoArt(bild) { const c = flaeche(48, 48), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bild, 0, 0, 48, 48); const d = g.getImageData(0, 0, 48, 48).data; let n = 0, hell = 0, dunkel = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 120) { const l = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114); n++; if (l > 185) hell++; if (l < 60) dunkel++; } return n ? { hell: hell / n, dunkel: dunkel / n } : { hell: 0, dunkel: 0 }; }
export const kachelfarbe = art => (art.hell > 0.35 ? '#0b0c10' : '#ffffff');
export function logoIn(g, bild, x, y, gr) { const f = gr / Math.max(bild.width, bild.height), b = bild.width * f, h = bild.height * f; g.imageSmoothingQuality = 'high'; g.drawImage(bild, x - b / 2, y - h / 2, b, h); }
// Kachel wie ein App-Symbol. Ohne Logo steht der erste Buchstabe des Namens darin.
export function symbol(g, plan, x, y, gr, { rund = 0.24, schatten = 0, auf = '#ffffff' } = {}) { // auf = Farbe, auf der die Kachel liegt: Sie muss sich davon abheben
  const { logo, s } = plan, grund = logo ? plan.kachel : [s.farben[0], s.farben[1], schriftAuf(auf)].find(f => kontrast(f, auf) > 1.6); g.save(); if (schatten) { g.shadowColor = `rgba(10,12,30,${0.28 * schatten})`; g.shadowBlur = 60 * schatten; g.shadowOffsetY = 26 * schatten; }
  g.fillStyle = grund; kasten(g, x - gr / 2, y - gr / 2, gr, gr, gr * rund); g.fill(); g.restore();
  if (logo) logoIn(g, logo, x, y, gr * 0.68); else { const f = `800 ${gr * 0.62}px LfApp, sans-serif`; schreibe(g, s.name.charAt(0).toUpperCase(), x, y + gr * 0.22, f, schriftAuf(grund), 'center'); }
}

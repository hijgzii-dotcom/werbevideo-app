// Der Aufbau eines Bildschirmfotos: Aus gelesenen Zeilen und farbigen Flächen werden Knöpfe, Felder, Schalter, Sprechblasen und Absätze.
// Reine Rechnung ohne Browser. Ein Bild ist überall { d: RGBA-Bytes, b: Breite, h: Höhe }, Zeilen kommen aus ../ocr.js.
import { name as farbname, hsv, hex } from '../farben.js';

const mitte = l => { const s = [...l].sort((a, b) => a - b); return s[s.length >> 1]; }, weit = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));

// ---------- Flächen: zusammenhängende Stücke fast gleicher Farbe
export function flaechen(bild, kurz = 540) {
  const f = Math.max(1, Math.min(bild.b, bild.h) / kurz), b = Math.floor(bild.b / f), h = Math.floor(bild.h / f), n = b * h, px = new Uint8Array(n * 3), art = new Int32Array(n).fill(-1), stapel = new Int32Array(n), l = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const i = (Math.floor((y + 0.5) * f) * bild.b + Math.floor((x + 0.5) * f)) * 4, o = (y * b + x) * 3; px[o] = bild.d[i]; px[o + 1] = bild.d[i + 1]; px[o + 2] = bild.d[i + 2]; }
  const passt = (i, j, s) => Math.abs(px[i * 3] - px[j * 3]) < 5 && Math.abs(px[i * 3 + 1] - px[j * 3 + 1]) < 5 && Math.abs(px[i * 3 + 2] - px[j * 3 + 2]) < 5 && Math.abs(px[j * 3] - s[0]) < 11 && Math.abs(px[j * 3 + 1] - s[1]) < 11 && Math.abs(px[j * 3 + 2] - s[2]) < 11;
  for (let s = 0; s < n; s++) {
    if (art[s] >= 0) continue; const nr = l.length, farbe = [px[s * 3], px[s * 3 + 1], px[s * 3 + 2]]; let p = 0, x0 = b, x1 = 0, y0 = h, y1 = 0, zahl = 0; stapel[p++] = s; art[s] = nr;
    while (p) { const i = stapel[--p], x = i % b, y = (i - x) / b; zahl++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x && art[i - 1] < 0 && passt(i, i - 1, farbe)) { art[i - 1] = nr; stapel[p++] = i - 1; } if (x < b - 1 && art[i + 1] < 0 && passt(i, i + 1, farbe)) { art[i + 1] = nr; stapel[p++] = i + 1; }
      if (y && art[i - b] < 0 && passt(i, i - b, farbe)) { art[i - b] = nr; stapel[p++] = i - b; } if (y < h - 1 && art[i + b] < 0 && passt(i, i + b, farbe)) { art[i + b] = nr; stapel[p++] = i + b; } }
    l.push({ nr, farbe, n: zahl * f * f, x0: x0 * f, x1: (x1 + 1) * f, y0: y0 * f, y1: (y1 + 1) * f, voll: zahl / ((x1 - x0 + 1) * (y1 - y0 + 1)) });
  }
  const bei = (x, y) => { const u = Math.floor(x / f), v = Math.floor(y / f); return u < 0 || v < 0 || u >= b || v >= h ? -1 : art[v * b + u]; };
  return { l, bei, f };
}
// Die häufigste Fläche auf einem Rahmen rund um einen Kasten
function ringsum(F, x0, y0, x1, y1) {
  const z = new Map(), sieh = (x, y) => { const a = F.bei(x, y); if (a >= 0) z.set(a, (z.get(a) || 0) + 1); }, sx = Math.max(F.f, (x1 - x0) / 24), sy = Math.max(F.f, (y1 - y0) / 8);
  for (let x = x0; x <= x1; x += sx) { sieh(x, y0); sieh(x, y1); } for (let y = y0; y <= y1; y += sy) { sieh(x0, y); sieh(x1, y); }
  let best = -1, w = 0, ges = 0; for (const [a, n] of z) { ges += n; if (n > w) { w = n; best = a; } } return { nr: best, teil: ges ? w / ges : 0 };
}

// ---------- Schrift ausmessen: Farbe, echte Höhe, fett, unterstrichen
function messe(bild, z, grund) {
  const x0 = Math.max(0, Math.round(z.x - z.b / 2)), x1 = Math.min(bild.b, Math.round(z.x + z.b / 2)), y0 = Math.max(0, Math.round(z.y - z.h / 2)), y1 = Math.min(bild.h, Math.round(z.y + z.h / 2)), b = x1 - x0, h = y1 - y0; if (b < 4 || h < 4) return { farbe: [0, 0, 0], hoch: z.h, fett: 0, strich: false };
  const ab = new Uint8Array(b * h); let g = 0; for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const i = ((y + y0) * bild.b + x + x0) * 4, w = weit([bild.d[i], bild.d[i + 1], bild.d[i + 2]], grund); ab[y * b + x] = w; if (w > g) g = w; }
  const hist = new Uint32Array(256); let tinte = 0; for (const w of ab) if (w > g * 0.4) { hist[w]++; tinte++; } let rest = tinte * 0.3, stark = g; while (stark > 0 && (rest -= hist[stark]) > 0) stark--; // die 30 % kräftigsten Punkte sind der Kern der Buchstaben
  const s = [0, 0, 0]; let n = 0; const zeile = new Uint32Array(h); let wechsel = 0;
  for (let y = 0; y < h; y++) { let an = false; for (let x = 0; x < b; x++) { const w = ab[y * b + x]; if (w >= stark) { const i = ((y + y0) * bild.b + x + x0) * 4; for (let c = 0; c < 3; c++) s[c] += bild.d[i + c]; n++; } const t = w > stark * 0.5; if (t) zeile[y]++; if (t && !an) wechsel++; an = t; } }
  const t = z.text, kurzer = t.length < 7, von = kurzer ? 0 : Math.floor(b * 0.18), bis = kurzer ? b : Math.ceil(b * 0.9), teil = kurzer ? t : t.slice(Math.floor(t.length * 0.18), Math.ceil(t.length * 0.9)); // Symbole stehen am Rand einer Zeile und sind oft höher als die Schrift
  const reihe = new Uint32Array(h); for (let y = 0; y < h; y++) for (let x = von; x < bis; x++) if (ab[y * b + x] > stark * 0.5) reihe[y]++;
  let oben = 0, unten = h - 1; const grenze = Math.max(1, (bis - von) * 0.008); while (oben < h && reihe[oben] < grenze) oben++; while (unten > oben && reihe[unten] < grenze) unten--; const summe = zeile.reduce((a, w) => a + w, 0), hoch = unten - oben + 1;
  let strich = false; for (let y = Math.floor(h * 0.6); y < h; y++) if (zeile[y] > b * 0.72) strich = true;
  return { farbe: n ? s.map(x => Math.round(x / n)) : [0, 0, 0], hoch, fett: wechsel && hoch ? summe / wechsel / groesse(teil, hoch) : 0, gr: groesse(teil, hoch), strich: strich && z.b > z.h * 1.5 };
}

// Das Netz hält Zeichen neben der Schrift gern für Buchstaben. Ohne Sinn und mit wenig Sicherheit fliegen sie raus.
export const ZAHL = /^(?:(?:[€$£+≈~–−-]|eur|usd|chf)\s?)*\d[\d.,:]*(?:\s?(?:k|m|mio\.?|mrd\.?|tsd\.?|b|%|€|\$|£|eur|usd|chf|s|h|min|sek\.?|std\.?|gb|mb|tb|p|°\s?[cf]?|km|km\/h|m|cm|mm|kg|g|kcal|l|ml|bpm|fps|mbit\/s|mbps|kwh|mah|watt|ms|px|euro|dollar))?(?:\s?\/\s?[–−-]?\d[\d.,]*(?:\s?(?:°\s?[cf]?|gb|mb|%|€))?)?\+?$|^\d+h:\d+m(?::\d+s)?$/i;
const FETT = 0.15; // ab hier ist Schrift fett
const MUELL = /^[^\p{L}\p{N}]*$/u, saubere = t => t.replace(/[\u3040-\u9fff]+/g, ' ').replace(/^[\s·•|>›<‹^✓√☆★]+(?=[\p{L}\p{N}#@„"(+-])/u, '').replace(/·/g, ' · ').replace(/\s+/g, ' ').replace(/^ · /, '').replace(/^[&8°©](?=\p{Lu}\p{Ll}{2})/u, '').replace(/\s+(?:[QVvⅤ>›→✓]|[☆★])$/u, '').replace(/^Q\s+(?=\p{L}{2})/u, '').replace(/^\S?[^\x00-\x7fÄÖÜäöüß„“#]\S?\s+(?=\p{Lu})/u, '').replace(/\bAPl(?=\b|s\b)/g, 'API').replace(/\b([AK])l(?=-|\b)/g, '$1I').replace(/([.…])\.+/g, '…').replace(/\u2026\u2026/g, '…').trim();

// Steht zwischen zwei Wörtern viel Luft, sind es zwei Dinge: „Alle   Für dich“ oder „Preis      12 €“
function teile(q) {
  const o = q.orte, t = q.text; if (!o || t.length < 3 || !/\s/.test(t) || q.w) return [q]; const schritt = [], luft = []; for (let i = 1; i < t.length; i++) { if (t[i] !== ' ' && t[i - 1] !== ' ') schritt.push((o[i] - o[i - 1]) * q.b); else if (t[i - 1] === ' ' && t[i] !== ' ') { let j = i - 1; while (j > 0 && t[j] === ' ') j--; luft.push([j, i, (o[i] - o[j]) * q.b]); } }
  if (!schritt.length) return [q]; const s = mitte(schritt), weg = luft.filter(l => l[2] > Math.max(s * 3.9, q.h * 0.86)); if (!weg.length) return [q];
  const aus = []; let a = 0; for (const [j, i] of [...weg, [t.length - 1, t.length]]) { const x0 = a ? q.x - q.b / 2 + o[a] * q.b - s * 0.8 : q.x - q.b / 2, x1 = i < t.length ? q.x - q.b / 2 + o[j] * q.b + s * 0.8 : q.x + q.b / 2; aus.push({ ...q, text: t.slice(a, j + 1), x: (x0 + x1) / 2, b: x1 - x0, orte: null }); a = i; } return aus;
}
// Aus der Höhe der Tinte die Schriftgröße: „g“ reicht tiefer, „a“ ist niedriger als „B“
const groesse = (t, h) => h / ((/[\p{Lu}\p{N}bdfhklßtij@€$%]/u.test(t) ? 0.73 : 0.55) + (/[gjpqyQ()@$]/.test(t) ? 0.19 : /[,;]/.test(t) ? 0.09 : 0) + (/[ÄÖÜ]/.test(t) ? 0.14 : 0));

export function baueAuf(bild, roh) {
  const F = flaechen(bild), B = bild.b, H = bild.h, hoch = H > B * 1.3, E = hoch ? B / 360 : Math.max(1, Math.round(H / 950)); // E: ein Punkt, wie ihn Apps zählen (360 breit)
  let z = roh.flatMap(teile).map(x => ({ ...x, text: saubere(x.text) })).filter(x => x.text && !(MUELL.test(x.text) && !/[@#€$%+]/.test(x.text)) && x.sicher >= 0.5 && (x.text.length > 1 || x.sicher > 0.9 && /[\p{N}\p{L}]/u.test(x.text)) && !(x.text.length < 3 && x.sicher < (/^\p{Ll}{2}$/u.test(x.text) ? 0.62 : 0.8)) && !/^\p{L}$/u.test(x.text)); // ein einzelner Buchstabe ist fast immer ein Symbol: Lupe = Q, Kreuz = X
  for (const q of z) {
    const r = q.h * 0.02, R = ringsum(F, q.x - q.b / 2 + r, q.y - q.h / 2 + r, q.x + q.b / 2 - r, q.y + q.h / 2 - r); q.flaeche = F.l[R.nr]; q.ruhig = R.teil; q.grund = q.flaeche?.farbe || [255, 255, 255];
    Object.assign(q, messe(bild, q, q.grund)); q.hoch = Math.min(q.gr || q.hoch, q.h * 1.05); q.halb = q.text.length > 3 && /\p{Ll}/u.test(q.text) && q.fett > 0.19 && (q.b - q.h * 0.45) / q.text.length > q.hoch * 0.7; q.x0 = q.x - q.b / 2; q.x1 = q.x + q.b / 2; q.y0 = q.y - q.h / 2; q.y1 = q.y + q.h / 2; q.farbname = farbname(...q.farbe); q.grundname = farbname(...q.grund);
  }
  // ---------- Kopf des Handys: Uhr und Akku
  const kopf = hoch ? z.filter(q => q.y < H * 0.032 || q.y < 30 * E && q.hoch < 20 * E) : [], uhr = kopf.map(q => /^(\d{1,2}[:.]\d\d)/.exec(q.text)?.[1]).find(Boolean) || '', akku = uhr ? kopf.filter(q => q.x > B * 0.6).map(q => /^(\d{1,3})\s*%?$/.exec(q.text)?.[1]).filter(n => n && +n <= 100).at(-1) || '' : '';
  if (uhr) z = z.filter(q => !kopf.includes(q));

  // ---------- Kästen: Flächen, in denen Schrift steht
  const kasten = new Map(); for (const q of z) { const f = q.flaeche; if (!f || q.ruhig < 0.55) continue; const b = f.x1 - f.x0, h = f.y1 - f.y0; if (b * h > B * H * 0.3 || b < q.b * 0.72 || f.voll < 0.35) continue; if (!kasten.has(f.nr)) kasten.set(f.nr, { ...f, b, h, zeilen: [] }); kasten.get(f.nr).zeilen.push(q); q.kasten = kasten.get(f.nr); }
  for (const k of kasten.values()) { const A = ringsum(F, k.x0 - 3 * F.f, k.y0 - 3 * F.f, k.x1 + 3 * F.f, k.y1 + 3 * F.f); k.aussen = F.l[A.nr]; k.gefuellt = !k.aussen || weit(k.farbe, k.aussen.farbe) > 7; k.zeilen.sort((a, b) => a.y - b.y || a.x - b.x); }
  const grosse = mitte(z.filter(q => q.text.length > 8).map(q => q.hoch).concat(z.length ? [] : [20])) || mitte(z.map(q => q.hoch)) || 20;

  // ---------- Schalter: ein runder Knopf in oder an einer länglichen Bahn
  const schalter = []; const rund = F.l.filter(f => { const b = f.x1 - f.x0, h = f.y1 - f.y0; return b > 12 * E && b < 34 * E && h / b > 0.82 && h / b < 1.22 && f.voll > 0.68 && f.voll < 0.93; });
  for (const k of rund) { const kb = k.x1 - k.x0, my = (k.y0 + k.y1) / 2, mx = (k.x0 + k.x1) / 2; if (z.some(q => mx > q.x0 && mx < q.x1 && my > q.y0 && my < q.y1)) continue; if ([[0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9]].filter(([u, v]) => F.bei(k.x0 + kb * u, k.y0 + (k.y1 - k.y0) * v) === k.nr).length > 1) continue; // Ecken: dann ist es ein Kästchen, kein Kreis
    for (const seite of [1, -1]) { const t = F.l[F.bei(mx + seite * kb * 0.78, my)]; if (!t || t === k) continue; const b = t.x1 - t.x0, h = t.y1 - t.y0, x0 = Math.min(t.x0, k.x0), x1 = Math.max(t.x1, k.x1), ganz = x1 - x0, ho = Math.max(h, k.y1 - k.y0); if (Math.abs((t.y0 + t.y1) / 2 - my) > ho * 0.16 || h < kb * 0.5 || h > kb * 1.9 || ganz / ho < 1.3 || ganz / ho > 2.5 || weit(t.farbe, k.farbe) < 20) continue; const rand = [F.bei(x0 - 3 * F.f, my), F.bei(x1 + 3 * F.f, my)]; if (rand.includes(t.nr)) continue;
      const rechts = mx > (x0 + x1) / 2, bunt = hsv(...t.farbe)[1] > 0.3; if (!schalter.some(s => Math.abs(s.x - (x0 + x1) / 2) < ganz && Math.abs(s.y - my) < ho)) schalter.push({ x: (x0 + x1) / 2, y: my, b: ganz, h: ho, an: rechts, bunt, farbe: farbname(...t.farbe) }); break; } }

  // Zweiter Weg: Die Bahn ist auf einer Seite rund angebissen, dort sitzt der Knopf (weißer Knopf auf weißem Grund)
  for (const t of F.l) { const b = t.x1 - t.x0, h = t.y1 - t.y0; if (b < 7 * E || b > 34 * E || h < 9 * E || h > 24 * E || b / h < 0.6 || b / h > 2.2 || t.voll < 0.5 || t.voll > 0.96 || weit(t.farbe, [255, 255, 255]) < 18) continue; const mx = (t.x0 + t.x1) / 2, my = (t.y0 + t.y1) / 2; if (schalter.some(s => Math.abs(s.x - mx) < s.b && Math.abs(s.y - my) < s.h) || z.some(q => mx > q.x0 - 2 * E && mx < q.x1 + 2 * E && my > q.y0 && my < q.y1)) continue;
    const rand = (y, seite) => { let x = seite > 0 ? t.x0 + F.f / 2 : t.x1 - F.f / 2, n = 0; while (F.bei(x, y) !== t.nr && n++ < 60) x += seite * F.f; return n * F.f; }, bei = a => t.y0 + h * a, biss = s => rand(my, s) - Math.min(...[0.06, 0.12, 0.2, 0.28].map(a => rand(bei(a), s))), l = biss(1), r = biss(-1), gegen = s => Math.min(rand(bei(0.1), s), rand(bei(0.9), s)) - rand(my, s);
    const links = l > 0.95 * E && gegen(-1) > 0.8 * E, rechts = r > 0.95 * E && gegen(1) > 0.8 * E; if (links === rechts) continue; const k = 20 * E, x0 = links ? t.x0 - k * 0.7 : t.x0, x1 = rechts ? t.x1 + k * 0.7 : t.x1, kx = links ? t.x0 - k * 0.3 : t.x1 + k * 0.3, i = (Math.floor(my) * B + Math.floor(Math.max(0, Math.min(B - 1, kx)))) * 4, kopfFarbe = [bild.d[i], bild.d[i + 1], bild.d[i + 2]]; if (weit(kopfFarbe, t.farbe) < 18) continue;
    schalter.push({ x: (x0 + x1) / 2, y: my, b: x1 - x0, h: k, an: rechts, bunt: hsv(...t.farbe)[1] > 0.3, farbe: farbname(...t.farbe) }); }

  // ---------- Was ist jeder Kasten?
  const blasen = [], knoepfe = [], felder = [], abzeichen = [], karten = [], markiert = [];
  for (const k of kasten.values()) {
    const l = k.zeilen, e = l[0], text = zusammen(l), links = k.x0 / B, rechts = 1 - k.x1 / B, u = Math.min(...l.map(q => q.x0)), o = Math.max(...l.map(q => q.x1)), vl = u - k.x0, vr = k.x1 - o, mittig = Math.abs(vl - vr) < Math.max(k.b * 0.1, 9 * E) && vl > 2 * E; Object.assign(k, { text, links, rechts, mittig });
    if (hoch && k.b > B * 0.96 && (!k.gefuellt || weit(k.farbe, k.aussen?.farbe || k.farbe) < 30 || l.length > 1 && o - u > B * 0.6)) { karten.push(k); continue; } // eine Zeile in einer Liste reicht von Rand zu Rand und hat keine eigene Farbe
    if (k.b > B * 0.985 && k.h > 60 * E || k.h > 130 * E && l.length > 2 && k.b > B * 0.8) { karten.push(k); continue; }
    if (l.length > 3 || k.h > 76 * E && l.length !== 1) { karten.push(k); continue; }
    if (k.h < 15 * E || k.b < 15 * E) continue;
    const blass = weit(e.farbe, k.farbe) < 150 && hsv(...e.farbe)[1] < 0.25, breit = k.b > B * 0.42, pfeil = vr > vl * 1.9 && !breit;
    if (k.h < e.h * 1.32 && k.h < 27 * E && l.length === 1) { abzeichen.push(k); k.art = 'abzeichen'; continue; }
    if (k.h > 76 * E) { karten.push(k); continue; }
    if (!mittig && breit && l.length === 1 && vl < k.b * 0.3) {
      if (k.b > B * 0.95 || k.h > 64 * E) { karten.push(k); continue; } const platz = PLATZ.test(text) || blass, gleiche = z.filter(q => q.kasten !== k && Math.abs(q.x0 - e.x0) < 26 * E && Math.abs(q.y - e.y) < 130 * E && Math.abs(q.hoch - e.hoch) < e.hoch * 0.2).length;
      if (k.gefuellt && k.x0 > B * 0.01 && !/^\d+\./.test(text) && !PLATZ.test(text) && gleiche > 1) { k.art = 'markiert'; markiert.push(k); continue; } if (!platz) { karten.push(k); continue; } k.art = 'feld'; felder.push(k); continue; }
    if (l.length <= 2 && text.length < 42 && (mittig || pfeil || l.length === 1)) { k.art = 'knopf'; knoepfe.push(k); continue; }
    karten.push(k);
  }
  // Leere Felder: umrandete Flächen ohne Schrift
  for (const f of F.l) { const b = f.x1 - f.x0, h = f.y1 - f.y0; if (b < 90 * E || h < 26 * E || h > 64 * E || f.voll < 0.93 || b > B * 0.97 || kasten.has(f.nr)) continue; if (z.some(q => q.x > f.x0 && q.x < f.x1 && q.y > f.y0 && q.y < f.y1)) continue; const A = ringsum(F, f.x0 - 3 * F.f, f.y0 - 3 * F.f, f.x1 + 3 * F.f, f.y1 + 3 * F.f); if (A.teil < 0.5 || weit(F.l[A.nr].farbe, f.farbe) > 40) continue; felder.push({ ...f, b, h, text: '', leer: true, art: 'feld', zeilen: [] }); }

  // ---------- Sprechblasen: Kästen, die am linken oder rechten Rand kleben und nicht ganz hinüberreichen
  if (hoch) {
    const kann = [...kasten.values()].filter(k => k.y0 > 70 * E && k.b < B * 0.88 && k.voll > 0.4 && k.zeilen.length && Math.abs(k.links - k.rechts) > 0.085 && k.h > 22 * E && (k.links < 0.17 && k.rechts > 0.1 || k.rechts < 0.1 && k.links > 0.14) && k.zeilen.every(q => q.x0 - k.x0 < 26 * E || q.x0 > k.x0 + k.b * 0.45)), L = kann.filter(k => k.links < k.rechts), R = kann.filter(k => k.links >= k.rechts);
    const gleich = l => l.length < 2 || l.filter(k => weit(k.farbe, mitteFarbe(l)) < 14).length / l.length > 0.7, reihe = kann.filter(a => kann.some(b => b !== a && Math.abs((a.y0 + a.y1) / 2 - (b.y0 + b.y1) / 2) < Math.min(a.h, b.h) * 0.5)).length;
    if (kann.length >= 2 && L.length && R.length && gleich(L) && gleich(R) && reihe <= kann.length * 0.2 && (weit(mitteFarbe(L), mitteFarbe(R)) > 9 || kann.length > 3)) for (const k of kann.sort((a, b) => a.y0 - b.y0)) { k.art = 'blase'; k.ich = k.links >= k.rechts; blasen.push(k); }
    else if (kann.length >= 3 && (!L.length || !R.length) && gleich(kann) && !reihe && kann.filter(k => k.zeilen.some(q => /^\d{1,2}[:.]\d\d\b/.test(q.text) || /\b\d{1,2}:\d\d\D{0,3}$/.test(q.text))).length > kann.length * 0.5) for (const k of kann.sort((a, b) => a.y0 - b.y0)) { k.art = 'blase'; k.ich = k.links >= k.rechts; blasen.push(k); }
    for (const k of blasen) { const l = k.zeilen, zeit = l.find(q => /^\d{1,2}[:.]\d\d\b.{0,4}$/.test(q.text)), ende = !zeit && /\s(\d{1,2}[:.]\d\d)\D{0,3}$/.exec(l.at(-1).text); k.zeit = zeit ? /\d{1,2}[:.]\d\d/.exec(zeit.text)[0] : ende?.[1] || ''; k.text = zusammen(l.filter(q => q !== zeit)); if (ende) k.text = k.text.replace(/\s\d{1,2}[:.]\d\d\D{0,3}$/, ''); }
  }
  const ohne = l => l.filter(k => k.art !== 'blase');

  // Zahl rechts daneben? Dann ist die Zeile eine Beschriftung und gehört nicht zum nächsten Satz
  for (const q of z) q.wert = z.find(w => w !== q && w.x0 > q.x1 && Math.abs(w.y - q.y) < q.h * 0.4 && ZAHL.test(w.text)) || null;
  const PUNKT = /^\p{L}[\p{L} .\/-]{2,28}:\s+\S/u, LISTE = /^(?:\d{1,2}[.)]|[•–-])\s/;
  // ---------- Absätze: gleiche Größe, gleiche Kante, kleiner Abstand
  const ab = []; for (const q of [...z].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const p = [...ab].reverse().find(p => {
      const v = p.l.at(-1), d = q.y - v.y, gr = Math.max(q.hoch, v.hoch) / Math.min(q.hoch, v.hoch), weiter = /^\p{Ll}/u.test(q.text) && !/[.!?:]$/.test(v.text), gross = Math.min(q.hoch, v.hoch) > grosse * 1.6;
      if (p.kasten !== q.kasten || ['knopf', 'abzeichen'].includes(q.kasten?.art) || d <= v.hoch * 0.7 || d >= Math.max(v.h, q.h) * (gross ? 1.05 : hoch && v.b > B * 0.6 && !/[.!?:]$/.test(v.text) ? 1.42 : 1.22) + 2 || gr > (weiter ? 1.45 : 1.3) || q.wert || v.wert || ZAHL.test(q.text) && !/:$/.test(v.text) || PUNKT.test(q.text) && PUNKT.test(v.text) || ZAHL.test(v.text) || LISTE.test(q.text) || v.halb || q.halb) return false;
      if (!(Math.abs(q.x0 - v.x0) < 12 * E || LISTE.test(p.l[0].text) && q.x0 > v.x0 - 4 * E && q.x0 - p.l[0].x0 < 34 * E || Math.abs(q.x - v.x) < 10 * E && Math.abs(q.b - v.b) > 8 * E)) return false;
      if (weiter) return weit(q.farbe, v.farbe) < 190; return weit(q.farbe, v.farbe) < 70 && Math.abs(q.fett - v.fett) < 0.06 && (gross || !(v.b < q.b * 0.72 && v.fett > q.fett + 0.022)); });
    if (p) p.l.push(q); else ab.push({ l: [q], kasten: q.kasten });
  }
  const absaetze = ab.map(({ l, kasten: k }) => ({ text: zusammen(l), l, kasten: k, x0: Math.min(...l.map(q => q.x0)), x1: Math.max(...l.map(q => q.x1)), y0: l[0].y0, y1: l.at(-1).y1, hoch: mitte(l.map(q => q.hoch)), fett: mitte(l.map(q => q.fett)), farbname: l[0].farbname, farbe: l[0].farbe, strich: l.some(q => q.strich) }));
  for (const p of absaetze) { const art = p.kasten?.art; p.rolle = p.l.every(q => q.halb) ? 'halb' : art === 'markiert' ? 'markiert' : art === 'knopf' ? 'knopf' : art === 'blase' ? 'blase' : art === 'feld' ? 'feld' : art === 'abzeichen' ? 'abzeichen' : p.hoch > grosse * 1.24 && p.l.length < 4 && p.text.length > 2 && /\p{L}/u.test(p.text) ? 'titel' : (p.strich || p.farbname === 'blau') && /\p{L}/u.test(p.text) ? 'link' : p.fett > FETT && p.l.length < 3 && p.hoch >= grosse * 0.95 && /\p{L}{3}/u.test(p.text) ? 'fett' : p.hoch < grosse * 0.82 ? 'klein' : 'text'; }

  // Ein Fenster liegt über dem Rest, der abgedunkelt ist. Eine Meldung klappt oben herein.
  const inne = k => absaetze.filter(p => (p.x0 + p.x1) / 2 > k.x0 && (p.x0 + p.x1) / 2 < k.x1 && p.y0 > k.y0 - 2 * E && p.y1 < k.y1 + 2 * E), helle = f => f[0] * 0.3 + f[1] * 0.59 + f[2] * 0.11;
  const fenster = F.l.filter(f => { const b = f.x1 - f.x0, h = f.y1 - f.y0; return b > B * 0.3 && b < B * 0.965 && h > 70 * E && h < H * 0.9 && f.n > B * H * 0.03 && f.voll > 0.3 && f.y0 > 30 * E && f.x0 > B * 0.015; }).filter(f => { const seite = x => ringsum(F, x, f.y0 + (f.y1 - f.y0) * 0.2, x, f.y1 - (f.y1 - f.y0) * 0.2).nr, A = seite(f.x0 - 4 * F.f), C = seite(f.x1 + 4 * F.f), g = F.l[A]; return g && F.l[C] && weit(g.farbe, F.l[C].farbe) < 40 && g.nr !== f.nr && (helle(g.farbe) < helle(f.farbe) - 50 && helle(g.farbe) > 25 || hoch && f.y0 > H * 0.12 && f.y1 < H * 0.9 && helle(g.farbe) < helle(f.farbe) - 14 && inne(f).length >= absaetze.length * 0.7) && g.n > B * H * 0.05 && hsv(...g.farbe)[1] < 0.2 && inne(f).length > 1; }).sort((a, b) => b.n - a.n)[0];
  if (fenster) fenster.l = absaetze.filter(p => (p.x0 + p.x1) / 2 > fenster.x0 && (p.x0 + p.x1) / 2 < fenster.x1 && p.y0 > fenster.y0 - 60 * E && p.y1 < fenster.y1 + 60 * E && weit(p.l[0].grund, fenster.farbe) < 14);
  const meldung = hoch ? [...kasten.values()].filter(k => k.y0 < 74 * E && k.y0 > 12 * E && k.b > B * 0.84 && k.b < B * 0.985 && k.h > 44 * E && k.h < 120 * E && weit(k.farbe, [0, 1, 2].map(i => F.l.reduce((a, b) => (b.n > a.n ? b : a)).farbe[i])) > 60 && inne(k).length > 1)[0] : null; if (meldung) meldung.l = inne(meldung);
  const aktiv = []; if (hoch) for (const k of knoepfe) { if (k.y0 > H * 0.3 && k.y0 < H * 0.85) continue; const r = knoepfe.filter(q => Math.abs(q.y0 - k.y0) < 5 * E && Math.abs(q.h - k.h) < 6 * E); if (r.length > 2 && r.filter(q => weit(q.farbe, k.farbe) > 40).length === r.length - 1) aktiv.push(k); } // ein Reiter in anderer Farbe ist der ausgewählte

  // Was gehört zu einem Schalter oder Feld? Die Schrift links daneben, sonst knapp darüber
  const klar = a => weit(a.farbe, a.l[0].grund);
  const neben = s => { const p = absaetze.filter(a => a.x1 < s.x - s.b / 2 + 4 * E && /\p{L}{2}/u.test(a.text) && a.rolle !== 'halb'), d = a => (s.x - s.b / 2 - a.x1) * 0.15 + Math.abs((a.y0 + a.y1) / 2 - s.y), best = p.filter(a => a.y0 - 14 * E < s.y && a.y1 + 8 * E > s.y).sort((a, b) => d(a) - d(b))[0]; if (!best) return '';
    // Blasser Erklärtext neben dem Schalter: Der Name steht kräftiger darüber
    const k = absaetze.filter(a => a !== best && Math.abs(a.x0 - best.x0) < 16 * E && a.y1 < best.y0 + 12 * E && best.y0 - a.y1 < 110 * E && a.hoch >= best.hoch * 0.8 && klar(a) > klar(best) + 35 && /\p{L}{2}/u.test(a.text) && !/^\p{L}+(?:-\p{L}+)+$/u.test(a.text)).sort((a, b) => b.y1 - a.y1)[0]; return (k || best).text; };
  for (const s of schalter) s.text = neben(s); for (let i = schalter.length - 1; i >= 0; i--) if (!schalter[i].text && !schalter[i].bunt) schalter.splice(i, 1); for (const f of felder) { const o = absaetze.filter(a => a.y1 < f.y0 + 6 * E && f.y0 - a.y1 < 26 * E && a.x0 < f.x0 + f.b * 0.4 && a.x1 > f.x0 - 6 * E && !['knopf', 'abzeichen'].includes(a.rolle)).sort((a, b) => b.y1 - a.y1)[0]; f.name = o?.text || ''; }
  return { B, H, E, hoch, uhr, akku, zeilen: z, absaetze, knoepfe: ohne(knoepfe), felder: ohne(felder), schalter, abzeichen: ohne(abzeichen), blasen, markiert: [...aktiv, ...markiert], fenster, meldung, karten, grosse, grund: grundfarbe(F, B * H), F };
}
const PLATZ = /^(?:e-?mail|passwor[dt]|such|search|nachricht|message|kommentar|add (?:a )?comment|(?:benutzer)?name|username|telefon|phone|adresse|schreib|type|frag|ask|finde|eingeben|enter|write|antworten|reply|stell)/i;
const mitteFarbe = l => [0, 1, 2].map(i => mitte(l.map(k => k.farbe[i])));
function grundfarbe(F, n) { const f = F.l.reduce((a, b) => (b.n > a.n ? b : a)); return { hex: hex(f.farbe), name: farbname(...f.farbe), anteil: f.n / n, dunkel: f.farbe[0] * 0.3 + f.farbe[1] * 0.59 + f.farbe[2] * 0.11 < 90 }; }
// Zeilen zu einem Text: Getrennte Wörter am Zeilenende kommen wieder zusammen
export function zusammen(l) {
  const r = []; for (const q of [...l].sort((a, b) => a.y - b.y)) { const v = r.at(-1); if (v && Math.abs(v[0].y - q.y) < Math.min(v[0].h, q.h) * 0.45) v.push(q); else r.push([q]); }
  return r.map(v => v.sort((a, b) => a.x - b.x).map(q => q.text).join(' ')).reduce((a, b) => (!a ? b : /\p{Ll}-$/u.test(a) ? (/^\p{Ll}/u.test(b) ? a.slice(0, -1) + b : a + b) : `${a} ${b}`), '');
}

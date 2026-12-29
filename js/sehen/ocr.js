// Text im Bild finden und lesen. Reine Rechnung ohne Browser: Die Netze (PP-OCRv6 small, Apache 2.0) laufen im Arbeiter, hier steht alles davor und danach.
// Ein Bild ist überall { d: RGBA-Bytes, b: Breite, h: Höhe }.

// ---------- Finden
// lang: So viele Punkte hat die lange Seite für das Netz. Kleiner ist schneller, übersieht aber kleine Schrift.
export function findeVor(bild, lang = 960) {
  const f = Math.min(1, lang / Math.max(bild.b, bild.h)), b = Math.max(32, Math.round(bild.b * f / 32) * 32), h = Math.max(32, Math.round(bild.h * f / 32) * 32), k = verkleinere(bild, b, h), n = b * h, x = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) { x[i] = (k.d[i * 4 + 2] / 255 - 0.485) / 0.229; x[n + i] = (k.d[i * 4 + 1] / 255 - 0.456) / 0.224; x[2 * n + i] = (k.d[i * 4] / 255 - 0.406) / 0.225; } // das Netz will Blau zuerst
  return { x, form: [1, 3, h, b] };
}
// Mittelt beim Verkleinern über die Fläche, damit dünne Buchstaben nicht verschwinden
export function verkleinere(q, b, h) {
  if (q.b === b && q.h === h) return q;
  const d = new Uint8ClampedArray(b * h * 4), fx = q.b / b, fy = q.h / h;
  if (fx <= 1.01 && fy <= 1.01) { for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) farbe(q, (x + 0.5) * fx - 0.5, (y + 0.5) * fy - 0.5, d, (y * b + x) * 4); return { d, b, h }; }
  for (let y = 0; y < h; y++) {
    const y0 = Math.floor(y * fy), y1 = Math.max(y0 + 1, Math.min(q.h, Math.round((y + 1) * fy)));
    for (let x = 0; x < b; x++) {
      const x0 = Math.floor(x * fx), x1 = Math.max(x0 + 1, Math.min(q.b, Math.round((x + 1) * fx))); let r = 0, g = 0, l = 0, n = 0;
      for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) { const i = (v * q.b + u) * 4; r += q.d[i]; g += q.d[i + 1]; l += q.d[i + 2]; n++; }
      const o = (y * b + x) * 4; d[o] = r / n; d[o + 1] = g / n; d[o + 2] = l / n; d[o + 3] = 255;
    }
  }
  return { d, b, h };
}
function farbe(q, x, y, aus, o) { // zwischen vier Punkten gemischt
  x = Math.max(0, Math.min(q.b - 1, x)); y = Math.max(0, Math.min(q.h - 1, y)); const a = Math.floor(x), c = Math.floor(y), e = Math.min(q.b - 1, a + 1), f = Math.min(q.h - 1, c + 1), u = x - a, v = y - c;
  for (let k = 0; k < 3; k++) aus[o + k] = (q.d[(c * q.b + a) * 4 + k] * (1 - u) + q.d[(c * q.b + e) * 4 + k] * u) * (1 - v) + (q.d[(f * q.b + a) * 4 + k] * (1 - u) + q.d[(f * q.b + e) * 4 + k] * u) * v;
  aus[o + 3] = 255;
}

// Aus der Karte des Netzes (wie sicher steht hier Schrift?) werden Kästen: Mitte, Breite, Höhe, Winkel, in Punkten des Ausgangsbildes.
export function findeNach(karte, b, h, bild, { schwelle = 0.25, sicher = 0.5, rand = 1.5 } = {}) {
  const art = new Int32Array(b * h), kaesten = [], stapel = [], fx = bild.b / b, fy = bild.h / h;
  for (let s = 0; s < karte.length; s++) {
    if (art[s] || karte[s] <= schwelle) continue;
    art[s] = 1; stapel.push(s); const px = []; let summe = 0;
    while (stapel.length) { const i = stapel.pop(), x = i % b, y = (i - x) / b; px.push(i); summe += karte[i]; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const nx = x + u, ny = y + v; if (nx < 0 || ny < 0 || nx >= b || ny >= h) continue; const j = ny * b + nx; if (!art[j] && karte[j] > schwelle) { art[j] = 1; stapel.push(j); } } }
    if (px.length < 12 || summe / px.length < sicher) continue;
    // Hauptrichtung der Fläche
    let mx = 0, my = 0; for (const i of px) { mx += i % b; my += Math.floor(i / b); } mx /= px.length; my /= px.length;
    let xx = 0, yy = 0, xy = 0; for (const i of px) { const u = (i % b - mx) * fx, v = (Math.floor(i / b) - my) * fy; xx += u * u; yy += v * v; xy += u * v; }
    let w = 0.5 * Math.atan2(2 * xy, xx - yy); const lang = Math.max(xx, yy) / Math.max(1, Math.min(xx, yy)); if (Math.abs(w) < 0.035 || (lang < 4 && Math.abs(w) < 1.2) || lang < 2) w = 0;
    if (Math.abs(w) > 1.2 && lang < 6) w = 0; // einzelne hohe Buchstaben sind keine senkrechte Zeile
    const c = Math.cos(w), n = Math.sin(w); let a0 = 1e9, a1 = -1e9, c0 = 1e9, c1 = -1e9;
    for (const i of px) { const u = (i % b + 0.5) * fx, v = (Math.floor(i / b) + 0.5) * fy, p = u * c + v * n, q = -u * n + v * c; a0 = Math.min(a0, p); a1 = Math.max(a1, p); c0 = Math.min(c0, q); c1 = Math.max(c1, q); }
    a0 -= fx / 2; a1 += fx / 2; c0 -= fy / 2; c1 += fy / 2; const br = a1 - a0, ho = c1 - c0, zu = br * ho * rand / (2 * (br + ho)); // so weit schrumpft das Netz die Schrift, hier kommt es zurück
    const p = (a0 + a1) / 2, q = (c0 + c1) / 2; if (ho + 2 * zu < 9) continue;
    kaesten.push({ x: p * c - q * n, y: p * n + q * c, b: br + 2 * zu, h: ho + 2 * zu, w, sicher: summe / px.length });
  }
  return kaesten.sort((p, q) => p.y - q.y || p.x - q.x);
}

// ---------- Lesen
// Schneidet einen Kasten gerade aus und bringt ihn auf 48 Punkte Höhe.
export function schneideZeile(bild, k, hoch = 48, maxB = 1600) {
  const b = Math.max(16, Math.min(maxB, Math.round(k.b * hoch / k.h * 1.05))), d = new Uint8ClampedArray(b * hoch * 4), c = Math.cos(k.w || 0), n = Math.sin(k.w || 0), sx = k.b / b, sy = k.h / hoch, m = Math.max(1, Math.min(4, Math.round(Math.max(sx, sy)))), z = new Float32Array(4);
  for (let y = 0; y < hoch; y++) for (let x = 0; x < b; x++) {
    let r = 0, g = 0, l = 0; const o = (y * b + x) * 4;
    for (let v = 0; v < m; v++) for (let u = 0; u < m; u++) { const p = (x + (u + 0.5) / m) * sx - k.b / 2, q = (y + (v + 0.5) / m) * sy - k.h / 2; farbe(bild, k.x + p * c - q * n - 0.5, k.y + p * n + q * c - 0.5, z, 0); r += z[0]; g += z[1]; l += z[2]; }
    const t = m * m; d[o] = r / t; d[o + 1] = g / t; d[o + 2] = l / t; d[o + 3] = 255;
  }
  return { d, b, h: hoch };
}
export function liesVor(zeilen) {
  const b = Math.max(...zeilen.map(z => z.b), 48), h = 48, x = new Float32Array(zeilen.length * 3 * h * b), n = b * h;
  zeilen.forEach((z, k) => { for (let y = 0; y < h; y++) for (let u = 0; u < z.b; u++) { const i = (y * z.b + u) * 4, o = k * 3 * n + y * b + u; x[o] = z.d[i + 2] / 127.5 - 1; x[n + o] = z.d[i + 1] / 127.5 - 1; x[2 * n + o] = z.d[i] / 127.5 - 1; } });
  return { x, form: [zeilen.length, 3, h, b] };
}
// Liest die Antwort des Netzes: Text, Sicherheit und wo jedes Zeichen steht (0 bis 1 über die Breite der Zeile).
export function liesNach(aus, form, zeilen, zeichen) {
  const [n, t, v] = form, breit = Math.max(...zeilen.map(z => z.b), 48);
  return zeilen.map((z, k) => {
    let vor = -1, text = '', summe = 0, zahl = 0; const orte = [], ende = Math.min(t, Math.ceil(t * z.b / breit) + 1);
    for (let i = 0; i < ende; i++) {
      let best = 0, w = -1; const o = (k * t + i) * v; for (let j = 0; j < v; j++) if (aus[o + j] > w) { w = aus[o + j]; best = j; }
      if (best && best !== vor) { const c = best - 1 < zeichen.length ? zeichen[best - 1] : ' '; text += c; for (let q = 0; q < c.length; q++) orte.push(Math.min(1, (i + 0.5) / t * breit / z.b)); if (c !== ' ') { summe += w; zahl++; } }
      vor = best;
    }
    return { text, sicher: zahl ? summe / zahl : 0, orte };
  });
}

// ---------- Sehen (CLIP ViT-B/32, MIT): zwei Quadrate, oben und unten, damit bei Hochkant nichts fehlt
export function siehVor(bild) {
  const quer = bild.b > bild.h, s = 224, l = Math.max(s, Math.round(quer ? s * bild.b / bild.h : s * bild.h / bild.b)), k = verkleinere(bild, quer ? l : s, quer ? s : l), n = s * s, x = new Float32Array(2 * 3 * n), M = [0.48145466, 0.4578275, 0.40821073], S = [0.26862954, 0.26130258, 0.27577711];
  [0.2, 0.75].forEach((teil, q) => { const v = Math.round((l - s) * teil); for (let y = 0; y < s; y++) for (let u = 0; u < s; u++) { const i = ((quer ? y : y + v) * k.b + (quer ? u + v : u)) * 4; for (let c = 0; c < 3; c++) x[q * 3 * n + c * n + y * s + u] = (k.d[i + c] / 255 - M[c]) / S[c]; } });
  return { x, form: [2, 3, s, s] };
}
export function siehNach(d, [n, m]) { const v = new Float32Array(m); for (let k = 0; k < n; k++) { let l = 0; for (let i = 0; i < m; i++) l += d[k * m + i] ** 2; l = Math.sqrt(l); for (let i = 0; i < m; i++) v[i] += d[k * m + i] / l; } let l = 0; for (const x of v) l += x * x; l = Math.sqrt(l); return v.map(x => x / l); }

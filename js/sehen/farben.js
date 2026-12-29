// Farben messen und benennen. Reine Rechnung.
export function hsv(r, g, b) { const m = Math.max(r, g, b), n = Math.min(r, g, b), d = m - n; let h = 0; if (d) h = m === r ? ((g - b) / d + 6) % 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, m ? d / m : 0, m / 255]; }
export function rgb(h, s, v) { const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); }; return [f(5), f(3), f(1)]; }
export const hex = ([r, g, b]) => `#${[r, g, b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('')}`;
export const ausHex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const hellVon = (r, g, b) => r * 0.299 + g * 0.587 + b * 0.114;
// Farbname, wie ihn ein Mensch sagen würde
export function name(r, g, b) {
  const [h, s, v] = hsv(r, g, b); if (v < 0.17 || (v < 0.28 && s < 0.4)) return 'schwarz';
  if (s < 0.13) return v > 0.86 ? 'weiß' : 'grau'; if (s < 0.2 && v > 0.92) return 'weiß';
  if (h < 14 || h >= 345) return s < 0.5 && v > 0.7 ? 'rosa' : 'rot'; if (h < 42) return v < 0.66 ? 'braun' : s < 0.45 ? 'beige' : h < 22 && s > 0.75 && v < 0.75 ? 'rot' : 'orange'; if (h < 68) return s < 0.35 ? 'beige' : v < 0.5 ? 'braun' : 'gelb'; if (h < 165) return 'grün'; if (h < 192) return 'türkis'; if (h < 255) return 'blau'; if (h < 290) return 'lila'; return v > 0.55 && s < 0.85 || h > 305 ? 'pink' : 'lila';
}
// Die wichtigsten Farben eines Bildes: [{ hex, name, anteil }]
export function palette(bild, n = 6, jeder = 1) {
  const topf = new Map(); let ges = 0; for (let i = 0; i < bild.d.length; i += 4 * jeder) { const r = bild.d[i], g = bild.d[i + 1], b = bild.d[i + 2], k = (r >> 4) << 8 | (g >> 4) << 4 | b >> 4, t = topf.get(k) || [0, 0, 0, 0]; t[0]++; t[1] += r; t[2] += g; t[3] += b; topf.set(k, t); ges++; }
  return mische([...topf.values()].map(t => ({ n: t[0], c: [t[1] / t[0], t[2] / t[0], t[3] / t[0]] })), n, ges);
}
const weit = (a, b) => Math.hypot((a[0] - b[0]) * 0.6, a[1] - b[1], (a[2] - b[2]) * 0.45);
function mische(l, n, ges) {
  l.sort((a, b) => b.n - a.n); const aus = []; for (const f of l) { const da = aus.find(a => weit(a.c, f.c) < 26); if (da) { const s = da.n + f.n; da.c = da.c.map((x, i) => (x * da.n + f.c[i] * f.n) / s); da.n = s; } else if (aus.length < 40) aus.push({ n: f.n, c: [...f.c] }); }
  return aus.sort((a, b) => b.n - a.n).slice(0, n).map(a => ({ hex: hex(a.c), name: name(...a.c), anteil: a.n / ges }));
}
export const mischePaletten = (l, n = 6) => { const alle = l.flat(), ges = alle.reduce((s, x) => s + x.anteil, 0) || 1; return mische(alle.map(x => ({ n: x.anteil, c: ausHex(x.hex) })), n, ges); };

// Welche Farbe hat die Schrift in diesem Ausschnitt, hat sie einen Rand, und was liegt dahinter?
// Drei bis vier Farbgruppen; die Schrift ist die Gruppe, die in der Mitte sitzt, den Rand des Kastens kaum berührt und nur an eine andere Gruppe grenzt (ihren Rand oder die Fläche).
export function schriftfarbe(z) {
  const { d, b, h } = z, n = b * h, k = 4, m = [], art = new Uint8Array(n); const px = i => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]];
  const hell = []; for (let i = 0; i < n; i += 3) hell.push([hellVon(...px(i)), i]); hell.sort((p, q) => p[0] - q[0]);
  m[0] = px(hell[Math.floor(hell.length * 0.03)][1]); m[k - 1] = px(hell[Math.floor(hell.length * 0.97)][1]); m[1] = px(hell[Math.floor(hell.length * 0.35)][1]); m[2] = px(hell[Math.floor(hell.length * 0.68)][1]);
  for (let r = 0; r < 7; r++) { const s = m.map(() => [0, 0, 0, 0]); for (let i = 0; i < n; i++) { const p = px(i); let w = 0, best = 1e9; for (let j = 0; j < m.length; j++) { const e = (p[0] - m[j][0]) ** 2 + (p[1] - m[j][1]) ** 2 + (p[2] - m[j][2]) ** 2; if (e < best) { best = e; w = j; } } art[i] = w; const t = s[w]; t[0]++; t[1] += p[0]; t[2] += p[1]; t[3] += p[2]; } s.forEach((t, j) => { if (t[0]) m[j] = [t[1] / t[0], t[2] / t[0], t[3] / t[0]]; }); }
  // fast gleiche Gruppen zusammenlegen
  const zu = m.map((_, j) => j); for (let i = 0; i < k; i++) for (let j = 0; j < i; j++) if (weit(m[i], m[j]) < 34) { zu[i] = zu[j]; break; } for (let i = 0; i < n; i++) art[i] = zu[art[i]];
  const g = m.map(() => ({ n: 0, rand: 0, nah: m.map(() => 0) })); let rand = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const i = y * b + x, a = art[i]; g[a].n++; if (y < 3 || y >= h - 3 || x < 2 || x >= b - 2) { g[a].rand++; rand++; } if (x) { const c = art[i - 1]; if (c !== a) { g[a].nah[c]++; g[c].nah[a]++; } } if (y) { const c = art[i - b]; if (c !== a) { g[a].nah[c]++; g[c].nah[a]++; } } }
  let best = -1, wert = -9; const ges = j => g[j].nah.reduce((p, q) => p + q, 0) || 1;
  g.forEach((q, j) => { const teil = q.n / n; if (zu[j] !== j || teil < 0.04 || teil > 0.72) return; const innen = 1 - (q.rand / rand) / Math.max(0.02, teil), eng = Math.max(...q.nah) / ges(j), ecken = ges(j) / q.n, kontrast = Math.max(...m.map((c, i) => (q.nah[i] > ges(j) * 0.2 ? weit(c, m[j]) : 0))); const w = innen * 1.1 + eng * 0.8 + Math.min(1, kontrast / 120) * 0.9 + Math.min(0.5, teil) - Math.max(0, ecken - 0.9); if (w > wert) { wert = w; best = j; } });
  if (best < 0) return null; // Umrandung erwischt? Dann steckt die Füllung fast nur in ihr drin.
  const fuell = g.map((q, i) => i).filter(i => i !== best && zu[i] === i && g[i].n > g[best].n * 0.3 && g[i].n > n * 0.06 && g[i].nah[best] > ges(i) * 0.62 && g[i].rand / rand < 0.2 && weit(m[i], m[best]) > 90).sort((p, q) => g[q].n - g[p].n)[0]; if (fuell != null && g[best].nah[fuell] < ges(best) * 0.85) best = fuell;
  const f = g[best], nachbar = f.nah.map((x, i) => [x, i]).sort((p, q) => q[0] - p[0])[0][1], um = g[nachbar], umRand = um.rand / rand;
  // Berührt der Nachbar den Kastenrand kaum, ist er eine Umrandung. Sonst ist er der Hintergrund.
  const mischung = i => { const t = g.map((q, j) => j).filter(j => zu[j] === j && j !== best && j !== i && g[j].rand / rand > 0.4); return t.some(j => { const a = m[best], c = m[j], v = c.map((x, y) => x - a[y]), l = v.reduce((p, x) => p + x * x, 0) || 1, p = Math.max(0, Math.min(1, v.reduce((p, x, y) => p + x * (m[i][y] - a[y]), 0) / l)); return p > 0.15 && p < 0.9 && Math.hypot(...a.map((x, y) => x + v[y] * p - m[i][y])) < 30; }); }; // weiche Buchstabenkanten sind keine Umrandung
  const kontur = !mischung(nachbar) && umRand < 0.45 && um.n / n < 0.6 && f.nah[nachbar] > ges(best) * 0.55; const hinten = kontur ? g.map((q, i) => [q.rand, i]).filter(x => x[1] !== best && x[1] !== nachbar && zu[x[1]] === x[1]).sort((p, q) => q[0] - p[0])[0]?.[1] ?? nachbar : nachbar;
  return { farbe: hex(m[best]), rand: kontur ? hex(m[nachbar]) : null, hinten: hex(m[hinten]), flach: g[hinten].rand / rand > 0.8, dick: f.n / (ges(best) / 2 || 1) };
}
// Wie viel Luft ist zwischen zwei Buchstaben? Gibt für jede Stelle im Text die Breite der Lücke in Punkten (bei 48 Punkten Zeilenhöhe) und den üblichen Abstand.
export function luecken(z) {
  const { b, h, d } = z.bildchen; if (!z.f) return null; const farben = [...new Set([z.f.farbe, ...(z.worte || []).map(w => w.farbe)])].map(ausHex), rand = z.f.rand && ausHex(z.f.rand), voll = new Uint8Array(b), weg = (c, i) => Math.hypot(d[i] - c[0], d[i + 1] - c[1], d[i + 2] - c[2]), istHell = hellVon(...farben[0]) > 150;
  for (let x = 0; x < b; x++) { let n = 0; for (let y = 5; y < h - 5; y++) { const i = (y * b + x) * 4; if (farben.some(c => weg(c, i) < 70 && !(istHell && hellVon(...c) < 60)) || (istHell && Math.max(d[i], d[i + 1], d[i + 2]) > 170 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 100)) n++; } voll[x] = n > 2; } void rand;
  const l = [0]; for (let i = 1; i < z.text.length; i++) { const p = Math.max(0, Math.floor(z.orte[i - 1] * b)), q = Math.min(b - 1, Math.ceil(z.orte[i] * b)); let best = 0, lauf = 0; for (let x = p; x <= q; x++) { lauf = voll[x] ? 0 : lauf + 1; best = Math.max(best, lauf); } l.push(best); }
  const eng = l.filter((_, i) => i && z.text[i] !== ' ' && z.text[i - 1] !== ' ').sort((p, q) => p - q); return { l, ueblich: eng[Math.floor(eng.length / 2)] || 0 };
}
// Schmale Wortabstände verschluckt das Lesenetz gern („SeineFamilienennt“). Unbekannte Wörter werden dort getrennt, wo wirklich Luft ist oder ein Großbuchstabe beginnt.
// rang: Map Wort -> Platz in der Häufigkeitsliste
export function trenne(text, rang, luft = null) {
  if (!rang?.size) return text; const kennt = w => rang.has(w.toLowerCase());
  return text.replace(/[\p{L}\d]{4,}/gu, (w, ab) => {
    if (kennt(w) || kennt(w.replace(/(s|n|en|es|e)$/i, '')) || /^\d+$/.test(w)) return w; const gross = w === w.toUpperCase(), n = w.length, frei = i => (luft ? luft.l[ab + i] >= Math.max(luft.ueblich + 3, 5) : false), neu = i => !gross && /\p{Lu}/u.test(w[i]) && /[\p{Ll}\d]/u.test(w[i - 1]), best = Array(n + 1).fill(null); best[0] = { k: 0, l: [] };
    for (let i = 0; i < n; i++) if (best[i] && (!i || frei(i) || neu(i))) for (let j = i + 1; j <= n; j++) { if (j < n && !frei(j) && !neu(j)) continue; const t = w.slice(i, j), r = /^\d+$/.test(t) ? 500 : rang.get(t.toLowerCase()), k = best[i].k + (r == null ? 14 : Math.log(r + 20) * 0.6) + 1 - (i && neu(i) ? 6 : 0); if (!best[j] || k < best[j].k) best[j] = { k, l: [...best[i].l, t] }; }
    let e = best[n]; if (!e || e.l.length < 2) e = haeufig(w, rang) || e; if (!e || e.l.length < 2 || !e.l.some(kennt) || /^(?:mc|mac|i|e|you|tik|insta|whats|face|snap|pay|git)$/i.test(e.l[0])) return w; return e.l.join(' ');
  });
}
// Ohne sichtbare Lücke nur bei sehr häufigen kleinen Wörtern: „forthe“, „machtsichnoch“, „zuschießen“
function haeufig(w, rang) { const n = w.length, b = Array(n + 1).fill(null); b[0] = { k: 0, l: [], s: 0 }; for (let i = 0; i < n; i++) if (b[i]) for (let j = i + 2; j <= n; j++) { const t = w.slice(i, j), r = rang.get(t.toLowerCase()); if (r == null || r > 9000) continue; const k = b[i].k + Math.log(r + 20) + 1; if (!b[j] || k < b[j].k) b[j] = { k, l: [...b[i].l, t], s: Math.max(b[i].s, r) }; } const e = b[n]; return e && e.l.length > 1 && (e.s < 700 || (e.l.length === 2 && e.l.some(t => rang.get(t.toLowerCase()) < 60) && e.s < 9000)) ? e : null; }

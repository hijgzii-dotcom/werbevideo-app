// Schnitte, Bewegung und Kamera aus kleinen Bildern messen. Reine Rechnung.
import { hellVon } from './farben.js';

export const grau = q => { const g = new Uint8Array(q.b * q.h); for (let i = 0; i < g.length; i++) g[i] = hellVon(q.d[i * 4], q.d[i * 4 + 1], q.d[i * 4 + 2]); return g; };
export const abstand = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };
// Farbverteilung: 4x4x4 Töpfe, in vier Bildvierteln
export function verteilung(q) { const v = new Float32Array(256), n = q.b * q.h; for (let y = 0; y < q.h; y++) for (let x = 0; x < q.b; x++) { const i = (y * q.b + x) * 4; v[(y * 2 / q.h | 0) * 128 + (x * 2 / q.b | 0) * 64 + (q.d[i] >> 6) * 16 + (q.d[i + 1] >> 6) * 4 + (q.d[i + 2] >> 6)] += 1 / n; } return v; }
const vabstand = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / 2; };

// Sammelt winzige Bilder (36 x 64) von JEDEM Einzelbild und findet daraus die Schnitte.
export class Schnitte {
  constructor() { this.l = []; }
  dazu(t, q) { this.l.push({ t, g: grau(q), v: verteilung(q) }); }
  fertig() {
    const l = this.l, n = l.length, d = new Float32Array(n), e = new Float32Array(n); for (let i = 1; i < n; i++) { d[i] = abstand(l[i].g, l[i - 1].g); e[i] = vabstand(l[i].v, l[i - 1].v); }
    const aus = [];
    for (let i = 1; i < n; i++) {
      const um = []; for (let j = Math.max(1, i - 8); j <= Math.min(n - 1, i + 8); j++) if (j !== i) um.push(d[j]); um.sort((p, q) => p - q); const ruhig = um[Math.floor(um.length * 0.6)] || 0, wert = d[i] + e[i] * 60;
      if (d[i] < 6 || wert < 24 || d[i] < ruhig * 2.6 + 3) continue; if (d[i] < (d[i - 1] || 0) || d[i] < (d[i + 1] || 0)) continue;
      // Ein Blitz ist kein Schnitt: Danach sieht es wieder aus wie davor.
      const vor = l[Math.max(0, i - 2)], nach = l[Math.min(n - 1, i + 4)], spaet = l[Math.min(n - 1, i + 9)]; const bleibt = Math.min(vabstand(vor.v, nach.v) * 60 + abstand(vor.g, nach.g), vabstand(vor.v, spaet.v) * 60 + abstand(vor.g, spaet.g)); if (bleibt < 20) continue;
      if (aus.length && l[i].t - aus.at(-1).t < 0.18) { if (wert > aus.at(-1).wert) aus[aus.length - 1] = { t: l[i].t, wert, art: 'hart' }; continue; }
      aus.push({ t: l[i].t, wert, art: 'hart' });
    }
    // Weiche Übergänge: zwei ruhige Bilder, die sich stark unterscheiden, dazwischen ein gleichmäßiger Wechsel
    const bps = n > 2 ? (n - 1) / (l[n - 1].t - l[0].t || 1) : 30, w = Math.max(3, Math.round(bps * 0.35));
    for (let i = w; i + w < n; i++) { const a = l[i - w], b = l[i + w], x = vabstand(a.v, b.v), y = abstand(a.g, b.g); if (x < 0.55 || y < 22) continue; if (aus.some(s => Math.abs(s.t - l[i].t) < 0.6)) continue; const vorher = vabstand(l[Math.max(0, i - 2 * w)].v, a.v), nachher = vabstand(b.v, l[Math.min(n - 1, i + 2 * w)].v); if (vorher < 0.2 && nachher < 0.2) { aus.push({ t: l[i].t, wert: x * 60, art: 'weich' }); i += w; } }
    return aus.sort((p, q) => p.t - q.t);
  }
}

// Wie bewegt sich das ganze Bild zwischen zwei grauen Bildern? { dx, dy, zoom } in Anteilen der Breite, rest = was sich danach noch unterscheidet (Bewegung im Bild)
export function kamera(a, b, br, ho) {
  const mess = (dx, dy, z) => { let s = 0, n = 0; const cx = br / 2, cy = ho / 2; for (let y = 4; y < ho - 4; y += 3) for (let x = 4; x < br - 4; x += 3) { const u = Math.round((x - cx) / z + cx - dx), v = Math.round((y - cy) / z + cy - dy); if (u < 0 || v < 0 || u >= br || v >= ho) continue; s += Math.min(60, Math.abs(b[y * br + x] - a[v * br + u])); n++; } return n > 60 ? s / n : 1e9; };
  const null0 = mess(0, 0, 1); if (null0 < 0.8) return { dx: 0, dy: 0, zoom: 1, rest: null0 }; let best = { w: null0 - 0.4, dx: 0, dy: 0, z: 1 };
  for (const z of [1, 0.95, 0.975, 1.025, 1.05]) for (const r of [[-6, -3, 0, 3, 6]]) for (const dx of r) for (const dy of r) { const w = mess(dx, dy, z) + (Math.abs(dx) + Math.abs(dy)) * 0.04 + Math.abs(z - 1) * 4; if (w < best.w) best = { w, dx, dy, z }; }
  for (const st of [2, 1]) { const m = best; for (const dx of [-st, 0, st]) for (const dy of [-st, 0, st]) { const w = mess(m.dx + dx, m.dy + dy, m.z) + (Math.abs(m.dx + dx) + Math.abs(m.dy + dy)) * 0.04; if (w < best.w) best = { w, dx: m.dx + dx, dy: m.dy + dy, z: m.z }; } }
  return { dx: best.dx / br, dy: best.dy / br, zoom: best.z, rest: mess(best.dx, best.dy, best.z) };
}
// Aus vielen Einzelmessungen wird ein Satz: ruhig, fährt heran, schwenkt, wackelt
export function kameraWort(l, dauer) {
  if (!l.length || dauer <= 0) return { art: 'ruhig', bewegt: 0 }; const zoom = l.reduce((p, k) => p * k.zoom, 1), dx = l.reduce((s, k) => s + k.dx, 0), dy = l.reduce((s, k) => s + k.dy, 0), hin = l.reduce((s, k) => s + Math.abs(k.dx) + Math.abs(k.dy), 0), rest = l.reduce((s, k) => s + k.rest, 0) / l.length;
  const zs = Math.log(zoom) / dauer, art = hin > 0.5 * dauer && Math.hypot(dx, dy) < hin * 0.3 ? 'wackelt' : zs > 0.035 ? 'fährt heran' : zs < -0.035 ? 'fährt zurück' : Math.abs(dx) > 0.12 * Math.max(1, dauer) * 0.5 && Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'schwenkt nach rechts' : 'schwenkt nach links') : Math.abs(dy) > 0.12 * Math.max(1, dauer) * 0.5 ? (dy < 0 ? 'schwenkt nach unten' : 'schwenkt nach oben') : 'ruhig';
  return { art, zoom: zs, dx: dx / dauer, dy: dy / dauer, bewegt: rest };
}

// Richtige 3D-Dinge für die Stile „Wucht“ und „Kugel“: gerendert, mit Licht, Schatten und Glanz statt als Linie gezeichnet.
// Die Bilder liegen in lib/ding1 (841 Stück, 600 Pixel, aus Fluent Emoji 3D geschärft). Geladen wird nur, was im Video vorkommt.
import { flaeche, klemm, feder } from './bewegung.js';
import { holeBild, lade3d } from './grafik.js';
import { linienbild, ladeLinien } from './linienbild.js';

const ORT = new URL('./lib/ding1/', import.meta.url).href, da = new Map(), schatten = new Map();
export async function ladeDinge(zeichen) {
  const neu = [...new Set(zeichen)].filter(e => e && !da.has(e)); if (da.size > 160) { da.clear(); schatten.clear(); return ladeDinge(zeichen); }
  await Promise.all(neu.map(async e => { const b = await holeBild(e, ORT) || (await lade3d([e]).catch(() => null))?.get(e); if (b) da.set(e, b); }));
  await ladeLinien(neu.filter(e => !da.has(e))); // was es nicht in 3D gibt, wird weiter gezeichnet
}
export const hat3d = e => da.has(e);
// Weicher Umriss des Dings, einmal gerechnet: So fällt der Schatten in der Form des Dings und nicht als Fleck
function schattenVon(e) { if (!schatten.has(e)) { const c = flaeche(160, 160), g = c.getContext('2d'); g.filter = 'blur(7px)'; g.drawImage(da.get(e), 20, 20, 120, 120); g.filter = 'none'; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#05060f'; g.fillRect(0, 0, 160, 160); schatten.set(e, c); } return schatten.get(e); }
// Gleicher Aufruf wie linienbild(). p = wie weit es schon da ist: Es springt aus der Tiefe herein und dreht sich dabei gerade.
// tief = wie weit es über dem Untergrund schwebt (0 = kein Schatten)
export function ding(g, e, x, y, gr, { farbe, dicke, p = 1, dreh = 0, tief = 1, ...rest } = {}) {
  const b = da.get(e); if (!b) { linienbild(g, e, x, y, gr, { farbe, dicke, p, dreh, ...rest }); return; } if (p <= 0 || gr < 4) return;
  const s = gr * 1.14 * (p >= 1 ? 1 : 0.35 + 0.65 * feder(klemm(p * 1.15))); g.save(); g.globalAlpha *= klemm(p * 4); g.translate(x, y); g.rotate(dreh + (p < 1 ? -0.35 * (1 - klemm(p * 1.4)) ** 2 : 0));
  if (tief > 0) { const a = g.globalAlpha; g.globalAlpha = a * 0.42; const w = s * 160 / 120; g.drawImage(schattenVon(e), -w / 2 + s * 0.02 * tief, -w / 2 + s * 0.085 * tief, w, w); g.globalAlpha = a; }
  g.imageSmoothingQuality = 'high'; g.drawImage(b, -s / 2, -s / 2, s, s); g.restore();
}

// Liest Bilder im Hintergrund. Lädt nur die zwei Netze für Schrift (31 MB), nicht das große Auge für Videos. Das Bild verlässt das Gerät nicht.
import { lesbar } from './lesbar.js';
import * as ort from '../../lib/ort131/ort.wasm.bundle.min.mjs';
import * as O from '../ocr.js';
import { baueAuf } from './aufbau.js';
import { verstehe } from './sinn.js';
ort.env.wasm.numThreads = globalThis.crossOriginIsolated ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) : 1; ort.env.wasm.wasmPaths = { wasm: new URL('../../lib/ort131/ort-wasm-simd-threaded.wasm', import.meta.url).href }; ort.env.logLevel = 'error';
const LIB = new URL('../../lib/sehen1/', import.meta.url).href, hole = async (n, art) => { const r = await fetch(LIB + n); if (!r.ok) throw new Error(`Ein Teil der Schrifterkennung fehlt (${r.status}). Prüfe dein Internet.`); return r[art](); };
let netze = null;
const lade = async () => { let da = 0; const netz = async n => { const d = await hole(n, 'arrayBuffer'); postMessage({ art: 'laden', teil: ++da / 2 }); return ort.InferenceSession.create(d, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }); }, [finde, lies, z] = await Promise.all([netz('finde.onnx'), netz('lies.onnx'), hole('zeichen.txt', 'text')]); return { finde, lies, zeichen: z.split('\n') }; };
const eins = async (n, v) => Object.values(await n.run({ [n.inputNames[0]]: new ort.Tensor('float32', v.x, v.form) }))[0];

// Sehr lange Bilder (Scroll-Screenshots) werden in überlappenden Stücken gelesen, sonst wird die Schrift zu klein
export function stuecke(b, h) { const t = Math.round(b * 2.25); if (h <= b * 2.7) return [[0, h]]; const l = []; for (let y = 0; y < h; y += Math.round(t * 0.92)) { l.push([y, Math.min(h, y + t)]); if (y + t >= h) break; } return l; }
async function zeilen(n, bild) {
  const alle = [], st = stuecke(bild.b, bild.h); for (const [y0, y1] of st) {
    const s = st.length < 2 ? bild : { d: bild.d.subarray(y0 * bild.b * 4, y1 * bild.b * 4), b: bild.b, h: y1 - y0 }, v = O.findeVor(s, s.h > s.b ? 1600 : 2240), r = await eins(n.finde, v);
    for (const k of O.findeNach(r.data, v.form[3], v.form[2], s)) { k.y += y0; if (y0 && k.y - k.h / 2 < y0 + 3 || y1 < bild.h && k.y + k.h / 2 > y1 - 3) continue; if (!alle.some(q => Math.abs(q.y - k.y) < k.h * 0.5 && Math.abs(q.x - k.x) < Math.max(k.b, q.b) * 0.5)) alle.push(k); }
  }
  const aus = []; let zuletzt = 0; for (const [i, k] of alle.entries()) { const s = [O.schneideZeile(bild, k)], v = O.liesVor(s), r = await eins(n.lies, v); aus.push({ ...k, ...O.liesNach(r.data, r.dims, s, n.zeichen)[0] }); if (performance.now() - zuletzt > 200) { zuletzt = performance.now(); postMessage({ art: 'stand', teil: (i + 1) / alle.length, text: aus.at(-1).text.slice(0, 40) }); } } return aus;
}
// Nur Daten zurückgeben, die man verschicken und speichern kann
const schlank = a => { const { F, ...r } = a; return r; };
onmessage = async ({ data }) => { if (data.art !== 'lies') return; try { netze ||= lade(); let n; try { n = await netze; } catch (e) { netze = null; throw e; } const t = performance.now(), a = baueAuf(data.bild, await zeilen(n, data.bild)), S = verstehe(a); const geordnet = lesbar(a, S); postMessage({ art: 'fertig', geordnet, aufbau: schlank(a), sinn: S, zeit: Math.round(performance.now() - t) }); } catch (e) { postMessage({ art: 'fehler', text: String(e?.message || e) }); } };

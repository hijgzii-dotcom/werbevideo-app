// Hört im Hintergrund zu und schreibt mit, ganz auf dem Gerät. Bekommt Ton mit 16.000 Werten je Sekunde, schickt den Text zurück.
import * as ort from './lib/ort131/ort.wasm.bundle.min.mjs';
import { Ohr } from './sehen/sprache.js';
ort.env.logLevel = 'error'; ort.env.wasm.wasmPaths = { wasm: new URL('./lib/ort131/ort-wasm-simd-threaded.wasm', import.meta.url).href }; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)) : 1;
const OHR = new URL('./lib/hoeren1/', import.meta.url).href; let ohr = null;
const hole = async (n, art) => { const r = await fetch(OHR + n); if (!r.ok) throw new Error('Das Hörmodell lässt sich gerade nicht laden.'); return art === 'text' ? r.text() : new Uint8Array(await r.arrayBuffer()); };
self.onmessage = async ({ data }) => {
  try { ohr ||= Ohr.lade(ort, data.sprache || 'de', hole); const o = await ohr; if (data.art === 'lade') return postMessage({ art: 'bereit' }); const w = await o.hoere(data.ton); postMessage({ art: 'text', nr: data.nr, text: w.map(x => x.text).join(' ') }); }
  catch (e) { ohr = null; postMessage({ art: 'fehler', nr: data.nr, text: e.message }); }
};

// Der Arbeiter schaut das Video im Hintergrund an, damit die App dabei bedienbar bleibt. Alles läuft auf dem Gerät, das Video verlässt es nicht.
import * as ort from '../lib/ort131/ort.wasm.bundle.min.mjs';
import * as O from './ocr.js';
import { Leser } from './leser.js';
import { bilderAus, tonAus } from './quelle.js';
import { hoere } from './hoeren.js';
import { deute } from './deuten.js';

const LIB = new URL('../lib/sehen1/', import.meta.url).href;
ort.env.wasm.numThreads = globalThis.crossOriginIsolated ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) : 1; ort.env.wasm.wasmPaths = { wasm: new URL('../lib/ort131/ort-wasm-simd-threaded.wasm', import.meta.url).href }; ort.env.logLevel = 'error';
const hole = async (n, art) => { const r = await fetch(LIB + n); if (!r.ok) throw new Error(`Ein Teil der Bilderkennung fehlt (${n}: ${r.status}). Prüfe dein Internet.`); return r[art](); };
let netze = null, abbruch = false;
async function lade(melde) {
  let da = 0; const teil = async (n, art) => { const x = await hole(n, art); melde({ art: 'laden', teil: ++da / 7 }); return x; }, netz = async n => ort.InferenceSession.create(await teil(n, 'arrayBuffer'), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  const [finde, lies, auge, zeichen, liste, werte, ...worte] = await Promise.all([netz('finde.onnx'), netz('lies.onnx'), netz('auge.onnx'), teil('zeichen.txt', 'text'), teil('begriffe.json', 'json'), teil('begriffe.bin', 'arrayBuffer'), hole('worte-de.txt', 'text'), hole('worte-en.txt', 'text')]);
  const rang = new Map(); for (const l of worte) l.split(' ').forEach((w, i) => rang.set(w, Math.min(i, rang.get(w) ?? 1e9))); const z = zeichen.split('\n'), eins = async (n, x, form) => { const r = Object.values(await n.run({ [n.inputNames[0]]: new ort.Tensor('float32', x, form) }))[0]; return r; };
  return { rang, begriffe: { ...liste, werte: new Int8Array(werte) }, zeit: { finde: 0, lies: 0, sieh: 0 },
    async finde(b, lang) { const t = performance.now(), v = O.findeVor(b, lang), r = await eins(finde, v.x, v.form); this.zeit.finde += performance.now() - t; return O.findeNach(r.data, v.form[3], v.form[2], b); },
    async lies(b, kaesten) { const t = performance.now(), aus = []; for (const k of kaesten) { const s = [O.schneideZeile(b, k)], v = O.liesVor(s), r = await eins(lies, v.x, v.form); aus.push({ ...k, ...O.liesNach(r.data, r.dims, s, z)[0], bildchen: s[0] }); } this.zeit.lies += performance.now() - t; return aus; },
    async sieh(b) { const t = performance.now(), v = O.siehVor(b), r = await eins(auge, v.x, v.form); this.zeit.sieh += performance.now() - t; return O.siehNach(r.data, r.dims); } };
}
const sag = (x, mit) => postMessage(x, mit || []);
let leser = null, start = 0, letzte = 0;
async function beginne(info) { netze ||= lade(sag); let n; try { n = await netze; } catch (e) { netze = null; throw e; } start = performance.now(); letzte = 0; leser = new Leser(n, { ...info, ...takt(info.dauer) }); return n; }
// Lange Videos werden etwas gröber gelesen, sonst dauert es zu lange
const takt = dauer => (dauer > 150 ? { tempo: 2, fein: 0.2, clipAlle: 3 } : dauer > 75 ? { tempo: 1.4, fein: 0.134, clipAlle: 2 } : { tempo: 1, fein: 0.1, clipAlle: 1.2 });
async function einBild(t, klein, mittel) { if (abbruch) throw new Error('Abgebrochen.'); await leser.bild(t, klein, mittel); if (performance.now() - letzte > 400) { letzte = performance.now(); const z = leser.lesungen.at(-1)?.zeilen.map(q => q.text).join(' ').slice(0, 60); sag({ art: 'fortschritt', teil: t / leser.dauer, t, text: z || '', schnitte: leser.zonen.length, seit: performance.now() - start }); } }
async function fertig(datei) {
  const n = await netze, r = leser.fertig(); sag({ art: 'stand', text: 'Ich höre mir den Ton an …' }); let ton = null; try { ton = await tonAus(datei); } catch (e) { console.warn('Ton', e); } r.ton = hoere(ton, r); deute(r, n.begriffe); r.lesezeit = (performance.now() - start) / 1000; r.zeiten = n.zeit; const roh = ton && { d: ton.d, rate: ton.rate }; sag({ art: 'fertig', bericht: r, roh }, roh ? [roh.d.buffer] : []);
}
onmessage = async ({ data }) => {
  try {
    if (data.art === 'stopp') { abbruch = true; return; }
    if (data.art === 'lies') { abbruch = false; let n = 0; const q = await bilderAus(data.datei); await beginne(q.info); sag({ art: 'info', info: q.info }); for await (const b of q.bilder()) { await einBild(b.t, b.klein, b.mittel); n++; } if (!n) throw new Error('kann-nicht'); await fertig(data.datei); }
    // Selbstprüfung: einzelne Ausschnitte des fertigen Videos lesen
    if (data.art === 'pruefe') { netze ||= lade(sag); const n = await netze, texte = []; for (const b of data.bilder) { const l = await n.lies(b, (await n.finde(b, 640)).slice(0, 20)); texte.push(l.sort((x, y) => x.y - y.y || x.x - y.x).map(x => x.text).join(' ')); } sag({ art: 'geprueft', texte }); }
    // Ersatzweg: Die Seite spielt das Video ab und schickt die Bilder
    if (data.art === 'beginne') { abbruch = false; await beginne(data.info); sag({ art: 'bereit' }); }
    if (data.art === 'bild') { await einBild(data.t, data.klein, () => data.mittel); sag({ art: 'weiter' }); }
    if (data.art === 'ende') await fertig(data.datei);
  } catch (e) { sag({ art: 'fehler', text: String(e?.message || e), kannNicht: /kann-nicht/.test(e?.message) }); }
};

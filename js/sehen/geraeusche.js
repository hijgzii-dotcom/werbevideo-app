// Erkennt Geräusche im Ton: Hund, Sirene, Rasierer, Musik … ein kleines Modell (CED-tiny, 7 MB) mit 527 Arten. Läuft auf dem Gerät und braucht je zehn Sekunden Ton nur einen Augenblick.
const ORT = new URL('../lib/ort131/', import.meta.url).href, LIB = new URL('../lib/geraeusch1/', import.meta.url).href;
let netz = null;
const lade = async () => {
  const ort = await import('../lib/ort131/ort.wasm.bundle.min.mjs'); ort.env.wasm.numThreads = globalThis.crossOriginIsolated ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) : 1; ort.env.wasm.wasmPaths = { wasm: `${ORT}ort-wasm-simd-threaded.wasm` }; ort.env.logLevel = 'error';
  const hole = async (n, art) => { const r = await fetch(LIB + n); if (!r.ok) throw new Error(`Die Geräusch-Erkennung fehlt (${r.status}).`); return r[art](); }, [d, t] = await Promise.all([hole('ced.onnx', 'arrayBuffer'), hole('arten.txt', 'text')]);
  return { ort, s: await ort.InferenceSession.create(d, { executionProviders: ['wasm'] }), arten: t.split('\n') };
};
// Das Modell will 16.000 Werte in der Sekunde. Vor dem Ausdünnen wird gemittelt, sonst entstehen falsche Töne.
export function auf16k(d, rate) { if (rate === 16000) return d; const f = rate / 16000, n = Math.floor(d.length / f), o = new Float32Array(n); for (let i = 0; i < n; i++) { const a = i * f, b = Math.max(a + 1, a + f); let s = 0, g = 0; for (let k = Math.floor(a); k < b && k < d.length; k++) { const w = Math.min(k + 1, b) - Math.max(k, a); s += d[k] * w; g += w; } o[i] = g ? s / g : 0; } return o; }
const ALLGEMEIN = /^(?:ein Tier|ein Haustier|wilde Tiere|Nutztiere|ein Fahrzeug|ein Kraftfahrzeug|ein Musikinstrument|ein Einsatzfahrzeug|Geflügel|ein Motor|ein Zupfinstrument|ein Tasteninstrument|ein Blasinstrument|ein Alarm|Werkzeug|ein Insekt|eine Flüssigkeit|ein Flugzeug oder Hubschrauber)$/, SICHER = 0.28;
// Gibt [{ name, wert, von }] zurück, das Deutlichste zuerst. von = Sekunde, in der es am deutlichsten war
export async function geraeusche({ d, rate }, hoechstens = 5) {
  const y = auf16k(d, rate), LANG = 160000, stuecke = Math.max(1, Math.ceil(y.length / LANG - 0.2)), nimm = Math.min(12, stuecke); let laut = 0; for (let i = 0; i < y.length; i += 8) laut += y[i] ** 2; if (y.length < 4000 || Math.sqrt(laut / (y.length / 8)) < 0.002) return [];
  const { ort, s, arten } = await (netz ||= lade().catch(e => { netz = null; throw e; })), best = new Float32Array(arten.length), wo = new Float32Array(arten.length);
  for (let k = 0; k < nimm; k++) { const a = Math.round((nimm === 1 ? 0 : k * (stuecke - 1) / (nimm - 1)) * LANG), x = y.slice(a, a + LANG); if (x.length < 4000) continue; const r = (await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, [1, x.length]) }))[s.outputNames[0]].data; for (let i = 0; i < best.length; i++) if (r[i] > best[i]) { best[i] = r[i]; wo[i] = a / 16000; } }
  const l = [...best].map((wert, i) => ({ name: arten[i], wert, von: wo[i] })).filter(x => x.name && x.wert > SICHER).sort((a, b) => b.wert - a.wert), genau = l.filter(x => !ALLGEMEIN.test(x.name)), namen = new Set(); return (genau.length ? genau : l).filter(x => !namen.has(x.name) && namen.add(x.name)).slice(0, hoechstens);
}
export const geraeuschSatz = l => (l.length ? `${l.map(x => `${x.name}${x.wert < 0.45 ? ' (unsicher)' : ''}`).join(', ')}` : '');

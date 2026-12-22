/* Kostenlose deutsche Stimme (Piper, Sprecher Thorsten). Läuft komplett auf dem Gerät, in einem eigenen Worker. */
importScripts('lib/ort.wasm.min.js', 'lib/piper_phonemize.js');

const QUELLE = 'https://huggingface.co/rhasspy/piper-voices/resolve/97f2183611472245675bc257b5849a85ad0e853e/de/de_DE/thorsten/medium/de_DE-thorsten-medium.onnx';
const SPEICHER = 'wva-stimme-1', RATE = 22050;
let bereit = null;

ort.env.wasm.numThreads = 1; // mehrere Threads gehen auf GitHub Pages nicht
ort.env.wasm.wasmPaths = new URL('lib/', self.location.href).href;

// Lädt das Stimm-Modell (ca. 60 MB) einmal und merkt es sich auf dem Gerät.
async function ladeModell() {
  let speicher = null;
  try {
    speicher = await caches.open(SPEICHER);
    const da = await speicher.match(QUELLE);
    if (da) { const b = await da.arrayBuffer(); if (b.byteLength > 5e7) return b; await speicher.delete(QUELLE); }
  } catch { /* ohne Zwischenspeicher weiter */ }
  const r = await fetch(QUELLE);
  if (!r.ok) throw new Error(`Die Stimme lässt sich nicht laden (${r.status}).`);
  const gesamt = +r.headers.get('content-length') || 63e6, teile = [];
  let geladen = 0, zuletzt = -1;
  for (const leser = r.body.getReader(); ;) {
    const { done, value } = await leser.read();
    if (done) break;
    teile.push(value); geladen += value.length;
    const pct = Math.min(99, Math.floor(100 * geladen / gesamt));
    if (pct >= zuletzt + 5) { zuletzt = pct; postMessage({ typ: 'laden', pct }); }
  }
  const blob = new Blob(teile);
  if (blob.size < 5e7) throw new Error('Die Stimme wurde nicht vollständig geladen. Bitte noch einmal versuchen.');
  try { await speicher?.put(QUELLE, new Response(blob)); } catch { /* Speicher voll: beim nächsten Mal neu laden */ }
  return blob.arrayBuffer();
}

async function starte() {
  let zeilen = [];
  const [modell, laut] = await Promise.all([ladeModell(), createPiperPhonemize({
    print: z => zeilen.push(z), printErr: () => {},
    locateFile: name => new URL(`lib/${name}`, self.location.href).href,
  })]);
  const sitzung = await ort.InferenceSession.create(modell, { executionProviders: ['wasm'] });
  return {
    lautschrift(texte) {
      zeilen = [];
      laut.callMain(['-l', 'de', '--input', JSON.stringify(texte.map(text => ({ text }))), '--espeak_data', '/espeak-ng-data']);
      const ids = zeilen.flatMap(z => { try { return [JSON.parse(z).phoneme_ids]; } catch { return []; } });
      if (ids.length !== texte.length) throw new Error('Die Aussprache konnte nicht berechnet werden.');
      return ids;
    },
    async sprich(ids, tempo) {
      const { output } = await sitzung.run({
        input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
        input_lengths: new ort.Tensor('int64', BigInt64Array.of(BigInt(ids.length))),
        scales: new ort.Tensor('float32', Float32Array.of(0.667, tempo, 0.8)),
      });
      return new Float32Array(output.data);
    },
  };
}

self.onmessage = async ({ data: { nr, saetze, tempo } }) => {
  try {
    bereit = bereit || starte().catch(e => { bereit = null; throw e; });
    const s = await bereit, ids = s.lautschrift(saetze), ton = [];
    for (const [i, x] of ids.entries()) {
      ton.push(await s.sprich(x, tempo));
      postMessage({ typ: 'satz', fertig: i + 1, gesamt: ids.length });
    }
    postMessage({ typ: 'fertig', nr, ton, rate: RATE }, ton.map(t => t.buffer));
  } catch (e) { postMessage({ typ: 'fehler', nr, text: e.message || String(e) }); }
};

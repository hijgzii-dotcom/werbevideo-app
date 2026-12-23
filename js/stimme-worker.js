/* Kostenlose Stimmen (Piper): Deutsch mit Gefühl (Sprecher Thorsten, CC0), Englisch (Sprecher Bryce, gemeinfrei). Läuft komplett auf dem Gerät, in einem eigenen Worker. */
importScripts('lib/ort.wasm.min.js', 'lib/piper_phonemize.js');

const PIPER = 'https://huggingface.co/rhasspy/piper-voices/resolve/97f2183611472245675bc257b5849a85ad0e853e/';
// Nummern der Gefühle im deutschen Modell und wie schnell und wie frei gesprochen wird. Das englische Modell hat nur einen Sprecher ohne Gefühle.
const MODELLE = {
  de: { quelle: `${PIPER}de/de_DE/thorsten_emotional/medium/de_DE-thorsten_emotional-medium.onnx`, laute: 'de', stimmen: { ruhig: [4, 0.95, 0.667], laut: [1, 1.03, 0.5], jammern: [5, 0.95, 0.6], leise: [7, 1, 0.6], staunt: [6, 1, 0.6] } },
  en: { quelle: `${PIPER}en/en_US/bryce/medium/en_US-bryce-medium.onnx`, laute: 'en-us', stimmen: { ruhig: [null, 1, 0.667], laut: [null, 0.92, 0.8], jammern: [null, 1.12, 0.8], leise: [null, 1.08, 0.5], staunt: [null, 1, 0.8] } },
};
const SPEICHER = 'wva-stimme-1', RATE = 22050;
let bereit = null, bereitFuer = '';

ort.env.wasm.numThreads = 1; // mehrere Threads gehen auf GitHub Pages nicht
ort.env.wasm.wasmPaths = new URL('lib/', self.location.href).href;

// Lädt das Stimm-Modell (Deutsch 77 MB, Englisch 63 MB) einmal und merkt es sich auf dem Gerät.
async function ladeModell(quelle) {
  let speicher = null;
  try {
    speicher = await caches.open(SPEICHER);
    for (const alt of await speicher.keys()) if (!Object.values(MODELLE).some(m => m.quelle === alt.url)) await speicher.delete(alt); // frühere Stimme wegräumen
    const da = await speicher.match(quelle);
    if (da) { const b = await da.arrayBuffer(); if (b.byteLength > 5e7) return b; await speicher.delete(quelle); }
  } catch { /* ohne Zwischenspeicher weiter */ }
  const r = await fetch(quelle);
  if (!r.ok) throw new Error(`Die Stimme lässt sich nicht laden (${r.status}).`);
  const gesamt = +r.headers.get('content-length') || 7e7, teile = [];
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
  try { await speicher?.put(quelle, new Response(blob)); } catch { /* Speicher voll: beim nächsten Mal neu laden */ }
  return blob.arrayBuffer();
}

async function starte(sprache) {
  const { quelle, laute, stimmen } = MODELLE[sprache];
  let zeilen = [];
  const [modell, laut] = await Promise.all([ladeModell(quelle), createPiperPhonemize({
    print: z => zeilen.push(z), printErr: () => {},
    locateFile: name => new URL(`lib/${name}`, self.location.href).href,
  })]);
  const sitzung = await ort.InferenceSession.create(modell, { executionProviders: ['wasm'] });
  return {
    lautschrift(texte) {
      zeilen = [];
      laut.callMain(['-l', laute, '--input', JSON.stringify(texte.map(text => ({ text }))), '--espeak_data', '/espeak-ng-data']);
      const ids = zeilen.flatMap(z => { try { return [JSON.parse(z).phoneme_ids]; } catch { return []; } });
      if (ids.length !== texte.length) throw new Error('Die Aussprache konnte nicht berechnet werden.');
      return ids;
    },
    async sprich(ids, stimme) { // einzelne Wörter etwas langsamer, sonst verschluckt sie die Stimme
      const [sprecher, tempo, frei] = stimmen[stimme] || stimmen.ruhig;
      const { output } = await sitzung.run({
        input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
        input_lengths: new ort.Tensor('int64', BigInt64Array.of(BigInt(ids.length))),
        scales: new ort.Tensor('float32', Float32Array.of(frei, ids.length < 24 ? tempo * 1.12 : tempo, 0.8)),
        ...(sprecher == null ? {} : { sid: new ort.Tensor('int64', BigInt64Array.of(BigInt(sprecher))) }),
      });
      return new Float32Array(output.data);
    },
  };
}

// Wie viele Laute hat jedes Wort? 0 = Füller, 1/2 = Anfang/Ende, 3 = Leerzeichen. Damit springen die Wörter im richtigen Moment ins Bild.
function lauteJeWort(ids) {
  const n = [0]; for (const x of ids) { if (x === 3) n.push(0); else if (x > 2) n[n.length - 1]++; }
  return n.filter(Boolean);
}

self.onmessage = async ({ data: { nr, saetze, stimmen, sprache } }) => {
  try {
    sprache = sprache === 'en' ? 'en' : 'de';
    if (bereitFuer !== sprache) { bereit = null; bereitFuer = sprache; }
    bereit = bereit || starte(sprache).catch(e => { bereit = null; throw e; });
    const s = await bereit, ids = s.lautschrift(saetze), ton = [];
    for (const [i, x] of ids.entries()) {
      ton.push(await s.sprich(x, stimmen[i]));
      postMessage({ typ: 'satz', fertig: i + 1, gesamt: ids.length });
    }
    postMessage({ typ: 'fertig', nr, ton, rate: RATE, laute: ids.map(lauteJeWort) }, ton.map(t => t.buffer));
  } catch (e) { postMessage({ typ: 'fehler', nr, text: e.message || String(e) }); }
};

// Spricht Sätze mit der kostenlosen Stimme auf dem Gerät. Der Worker bleibt offen, damit das zweite Video schneller geht.
let worker = null, nummer = 0;

export const saetzeAus = text => (String(text).replace(/\s+/g, ' ').trim().match(/.+?(?:[.!?…]+(?=\s+[A-ZÄÖÜ0-9„"])|$)/g) || []).map(s => s.trim()).filter(Boolean);

// stimmen: je Satz 'ruhig', 'laut', 'jammern', 'leise' oder 'staunt'. Liefert { ton: [Float32Array je Satz], rate, laute }.
export function sprich(saetze, { stimmen = [], melde = () => {}, sprache = 'de' } = {}) {
  worker = worker || new Worker(new URL('./stimme-worker.js', import.meta.url));
  const w = worker, nr = ++nummer;
  return new Promise((ok, fehler) => {
    const schluss = () => { w.removeEventListener('message', hoere); w.removeEventListener('error', kaputt); };
    const kaputt = e => { schluss(); w.terminate(); worker = null; fehler(new Error(`Die Stimme ist abgestürzt: ${e.message || 'zu wenig Speicher?'}`)); };
    const hoere = ({ data }) => {
      if (data.typ === 'laden') melde(`Stimme wird einmalig geladen: ${data.pct} %`);
      else if (data.typ === 'satz') melde(`Stimme spricht Satz ${data.fertig} von ${data.gesamt}`);
      else if (data.nr !== nr) return;
      else if (data.typ === 'fertig') { schluss(); ok(data); }
      else { schluss(); fehler(new Error(data.text)); }
    };
    w.addEventListener('message', hoere); w.addEventListener('error', kaputt);
    w.postMessage({ nr, saetze, stimmen, sprache });
  });
}

// Gibt den Speicher frei, bevor das Video gebaut wird (wichtig auf kleinen Handys).
export function stimmeSchliessen() { worker?.terminate(); worker = null; }

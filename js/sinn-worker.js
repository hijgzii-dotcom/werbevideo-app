/* Das Satz-Netz: macht aus einem englischen Satz 384 Zahlen. Sätze mit ähnlichem Sinn bekommen ähnliche Zahlen.
   Modell all-MiniLM-L6-v2 (Apache 2.0), läuft nur auf dem Gerät. */
importScripts('lib/ort.wasm.min.js');
ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = new URL('lib/', self.location.href).href;
const ORT = new URL('lib/sinn1/', self.location.href).href;
let bereit = null;

async function hole(name, art) { const r = await fetch(ORT + name); if (!r.ok) throw new Error(`${name}: ${r.status}`); return r[art](); }
async function starte() {
  const [modell, worte, karte, tafel] = await Promise.all([hole('satz.onnx', 'arrayBuffer'), hole('worte.txt', 'text'), hole('bilder.json', 'json'), hole('saetze.bin', 'arrayBuffer')]);
  const nummer = new Map(worte.split('\n').map((w, i) => [w, i]));
  return { netz: await ort.InferenceSession.create(modell, { executionProviders: ['wasm'] }), nummer, karte, tafel: new Int8Array(tafel) };
}
// Zerlegt einen Satz in die Wortstücke, die das Modell kennt (WordPiece)
function stuecke(satz, nummer) {
  const aus = [101];
  for (const w of satz.toLowerCase().normalize('NFD').replace(/\p{Mn}/gu, '').match(/[\p{L}\p{N}_]+|[^\p{L}\p{N}_\s]/gu) || []) {
    const teile = []; let a = 0;
    while (a < w.length) { let b = w.length; while (b > a && !nummer.has((a ? '##' : '') + w.slice(a, b))) b--; if (b === a) { teile.splice(0, teile.length, 100); break; } teile.push(nummer.get((a ? '##' : '') + w.slice(a, b))); a = b; }
    aus.push(...teile);
  }
  return [...aus.slice(0, 126), 102];
}
async function zahlen(saetze, { netz, nummer }) {
  const teile = saetze.map(s => stuecke(s, nummer)), lang = Math.max(...teile.map(t => t.length)), form = [saetze.length, lang], ids = new BigInt64Array(saetze.length * lang), maske = ids.slice();
  teile.forEach((t, i) => t.forEach((x, j) => { ids[i * lang + j] = BigInt(x); maske[i * lang + j] = 1n; }));
  const t = d => new ort.Tensor('int64', d, form), erg = Object.values(await netz.run({ input_ids: t(ids), attention_mask: t(maske), token_type_ids: t(new BigInt64Array(ids.length)) }))[0], b = erg.dims[2];
  return teile.map((w, i) => { const v = new Float32Array(b); w.forEach((_, j) => { for (let k = 0; k < b; k++) v[k] += erg.data[(i * lang + j) * b + k]; }); const l = Math.hypot(...v) || 1; return v.map(x => x / l); });
}
// Die Regie-Ebene über dem Satz-Netz: Was fühlt, tut die Person und wo könnte es sein? Gelernt mit js/film/regienetz.json
let regie = null;
async function ladeRegie() { const r = await fetch(new URL('film/regienetz.json', self.location.href)); if (!r.ok) throw new Error(`regienetz: ${r.status}`); const m = await r.json(); for (const x of Object.values(m)) x.w = Int8Array.from(atob(x.zahlen), c => c.charCodeAt(0)); return m; }
function regieNoten(v, m) { return Object.fromEntries(Object.entries(m).map(([art, { namen, skala, rest, w }]) => { const b = v.length, z = namen.map((_, i) => { let s = rest[i]; for (let k = 0; k < b; k++) s += v[k] * w[i * b + k] * skala; return s; }), g = Math.max(...z), e = z.map(x => Math.exp(x - g)), sum = e.reduce((a, x) => a + x, 0); return [art, namen.map((n, i) => [n, Math.round(100 * e[i] / sum) / 100]).sort((a, c) => c[1] - a[1]).slice(0, 4)]; })); }
self.onmessage = async ({ data: { nr, art, saetze } }) => {
  try {
    const m = await (bereit ||= starte()), v = []; for (let i = 0; i < saetze.length; i += 8) v.push(...await zahlen(saetze.slice(i, i + 8), m));
    if (art === 'zahlen') return postMessage({ nr, erg: v });
    if (art === 'regie') { const r = await (regie ||= ladeRegie()); return postMessage({ nr, erg: v.map(x => regieNoten(x, r)) }); }
    const { bilder, anzahl, breite } = m.karte; // je Satz: die passendsten Bilder mit Note (1 = gleicher Sinn)
    postMessage({ nr, erg: v.map(x => {
      let p = 0; const noten = bilder.map((e, i) => { let beste = -1; for (let n = 0; n < anzahl[i]; n++, p += breite) { let s = 0, q = 0; for (let k = 0; k < breite; k++) { const y = m.tafel[p + k]; s += x[k] * y; q += y * y; } beste = Math.max(beste, s / Math.sqrt(q)); } return [e, Math.round(beste * 100) / 100]; });
      return noten.sort((a, b) => b[1] - a[1]).slice(0, 160);
    }) });
  } catch (e) { bereit = regie = null; postMessage({ nr, fehler: e.message }); }
};

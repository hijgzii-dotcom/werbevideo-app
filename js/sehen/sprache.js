// Versteht, was im Video gesagt wird: Wort für Wort mit Zeiten, auf Deutsch und Englisch. Läuft ganz auf dem Gerät.
// Aufbau: Ton -> 80 Klangwerte alle 10 ms -> Netz (Zipformer) -> Silben -> Wörter.
const N = 512, FENSTER = 400, SCHRITT = 160, BAENDER = 80;
let tafeln = null;
function baueTafeln() {
  const f = new Float64Array(FENSTER), mel = x => 1127 * Math.log(1 + x / 700), lo = mel(20), hi = mel(7600), d = (hi - lo) / (BAENDER + 1), b = []; for (let i = 0; i < FENSTER; i++) f[i] = Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * i / (FENSTER - 1)), 0.85);
  for (let m = 0; m < BAENDER; m++) { const l = lo + m * d, c = l + d, r = c + d, w = []; let ab = -1; for (let i = 0; i < N / 2; i++) { const x = mel(i * 16000 / N); if (x > l && x < r) { if (ab < 0) ab = i; w.push(x <= c ? (x - l) / (c - l) : (r - x) / (r - c)); } } b.push([ab, w]); }
  const cos = new Float64Array(N / 2), sin = new Float64Array(N / 2), um = new Uint16Array(N); for (let i = 0; i < N / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / N); sin[i] = -Math.sin(2 * Math.PI * i / N); } for (let i = 0; i < N; i++) { let r = 0; for (let k = 0; k < 9; k++) if (i >> k & 1) r |= 1 << (8 - k); um[i] = r; } return { f, b, cos, sin, um };
}
function fft(re, im, { cos, sin }) { for (let l = 2; l <= N; l <<= 1) { const h = l >> 1, s = N / l; for (let i = 0; i < N; i += l) for (let j = 0; j < h; j++) { const c = cos[j * s], q = sin[j * s], a = i + j, b = a + h, x = re[b] * c - im[b] * q, y = re[b] * q + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
// Klangwerte wie bei Kaldi, damit das Netz sie versteht
export function klangwerte(d) {
  const T = tafeln ||= baueTafeln(), n = Math.round(d.length / SCHRITT), aus = new Float32Array(n * BAENDER), x = new Float64Array(FENSTER), re = new Float64Array(N), im = new Float64Array(N);
  for (let t = 0; t < n; t++) { const ab = t * SCHRITT + SCHRITT / 2 - FENSTER / 2; let m = 0; for (let i = 0; i < FENSTER; i++) { let j = ab + i; if (j < 0) j = -j - 1; if (j >= d.length) j = 2 * d.length - 1 - j; x[i] = d[j] || 0; m += x[i]; } m /= FENSTER; for (let i = 0; i < FENSTER; i++) x[i] -= m; for (let i = FENSTER - 1; i > 0; i--) x[i] -= 0.97 * x[i - 1]; x[0] -= 0.97 * x[0];
    re.fill(0); im.fill(0); for (let i = 0; i < N; i++) { const j = T.um[i]; if (j < FENSTER) re[i] = x[j] * T.f[j]; } fft(re, im, T); for (let b = 0; b < BAENDER; b++) { const [a, w] = T.b[b]; let s = 0; for (let k = 0; k < w.length; k++) { const i = a + k; s += w[k] * (re[i] * re[i] + im[i] * im[i]); } aus[t * BAENDER + b] = Math.log(Math.max(s, 1.1920929e-7)); } }
  return { w: aus, n };
}
export class Ohr {
  constructor(ort, netze, silben) { this.ort = ort; Object.assign(this, netze); this.silben = silben; this.form = new Map(this.encoder.inputMetadata.filter(m => m.name !== 'x').map(m => [m.name, [m.shape.map(s => (typeof s === 'number' && s > 0 ? s : 1)), m.type]])); this.gemerkt = new Map(); }
  static async lade(ort, sprache, hole) { const l = await Promise.all(['encoder', 'decoder', 'joiner'].map(async n => ort.InferenceSession.create(await hole(`${sprache}-${n}.onnx`, 'arrayBuffer'), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }))), s = []; for (const z of (await hole(`${sprache}-silben.txt`, 'text')).split('\n')) { const m = /^(.*)\s(\d+)$/.exec(z); if (m) s[+m[2]] = m[1]; } return new Ohr(ort, { encoder: l[0], decoder: l[1], joiner: l[2] }, s); }
  async vorher(a, b) { const k = a * 4096 + b; let v = this.gemerkt.get(k); if (!v) { v = (await this.decoder.run({ y: new this.ort.Tensor('int64', BigInt64Array.of(BigInt(a), BigInt(b)), [1, 2]) })).decoder_out; this.gemerkt.set(k, v); } return v; }
  // d: Ton mit 16.000 Werten je Sekunde. Gibt Wörter { text, von, bis, sicher } zurück
  async hoere(d, { melde = () => {}, abbruch = () => false } = {}) {
    const { Tensor } = this.ort, rand = new Float32Array(d.length + 16000); rand.set(d); const { w, n } = klangwerte(rand), T = 141, SCHUB = 128, st = {}, stuecke = []; for (const [k, [f, art]] of this.form) { const g = f.reduce((a, b) => a * b, 1); st[k] = art === 'int64' ? new Tensor('int64', new BigInt64Array(g), f) : new Tensor('float32', new Float32Array(g), f); }
    let a = 0, b = 0, vor = await this.vorher(0, 0), bild = 0;
    for (let t = 0; t < n; t += SCHUB) {
      if (abbruch()) throw new Error('Abgebrochen.'); const x = new Float32Array(T * BAENDER).fill(-15.9424); x.set(w.subarray(t * BAENDER, Math.min(n, t + T) * BAENDER)); const r = await this.encoder.run({ x: new Tensor('float32', x, [1, T, BAENDER]), ...st }); for (const k of this.form.keys()) st[k] = r[`new_${k}`]; const e = r.encoder_out, [, zeilen, breit] = e.dims;
      for (let i = 0; i < zeilen; i++) { const l = (await this.joiner.run({ encoder_out: new Tensor('float32', e.data.slice(i * breit, (i + 1) * breit), [1, breit]), decoder_out: vor })).logit.data; let best = 0; for (let j = 1; j < l.length; j++) if (l[j] > l[best]) best = j; if (best) { let s = 0; for (const v of l) s += Math.exp(v - l[best]); if (this.silben[best] !== '<unk>') stuecke.push([this.silben[best], (bild + i) * 0.04, 1 / s]); a = b; b = best; vor = await this.vorher(a, b); } } bild += zeilen; melde(Math.min(1, t / n));
    }
    return worte(stuecke, d.length / 16000);
  }
}
export function worte(stuecke, dauer) {
  const l = []; for (const [s, t, p] of stuecke) { if (s.startsWith('▁') || !l.length) l.push({ text: s.replace(/^▁/, ''), von: t, letzte: t, p: [p] }); else { const x = l.at(-1); x.text += s; if (/[\p{L}\p{N}]/u.test(s)) x.letzte = t; x.p.push(p); } }
  return l.filter(x => /[\p{L}\p{N}]/u.test(x.text)).map((x, i, alle) => ({ text: x.text, von: Math.max(0, x.von - 0.08), bis: Math.min(dauer, alle[i + 1] ? Math.min(alle[i + 1].von - 0.06, x.letzte + 0.34) : x.letzte + 0.34), sicher: x.p.reduce((a, b) => a + b, 0) / x.p.length })).map(x => ({ ...x, bis: Math.max(x.bis, x.von + 0.08) }));
}
// Welche Sprache ist es? Häufige kleine Wörter zählen, erst im Text im Bild, sonst im Gehörten
const KLEIN = { de: new Set('der die das und ist nicht ein eine ich du er sie es wir ihr mit auf den dem zu von hat für im wird war was wie aber oder auch noch nur wenn dann so sich als dein mein kein sind habe hast bin bist'.split(' ')), en: new Set('the and is not a an i you he she it we they with on to of has for in was this that my his her your but what how are be do so if then at from can will just out no'.split(' ')) };
export function welcheSprache(text) { const w = String(text).toLowerCase().match(/[\p{L}']+/gu) || [], z = { de: 0, en: 0 }; for (const x of w) for (const s of ['de', 'en']) if (KLEIN[s].has(x)) z[s]++; if (/[äöüß]/i.test(text)) z.de += 2; const g = z.de + z.en; return { sprache: z.de > z.en ? 'de' : 'en', klar: g >= 3 && Math.abs(z.de - z.en) / g > 0.4, treffer: g, anteil: w.length ? Math.max(z.de, z.en) / w.length : 0 }; }

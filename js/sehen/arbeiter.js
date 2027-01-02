// Der Arbeiter schaut das Video im Hintergrund an, damit die App dabei bedienbar bleibt. Alles läuft auf dem Gerät, das Video verlässt es nicht.
import * as ort from '../lib/ort131/ort.wasm.bundle.min.mjs';
import * as O from './ocr.js';
import { Leser } from './leser.js';
import { bilderAus, tonAus } from './quelle.js';
import { hoere } from './hoeren.js';
import { mitschrift } from './spuren.js';
import { deute } from './deuten.js';
import { Ohr, welcheSprache } from './sprache.js';
import { luecken, saetzeMitTon, gesagt, sammleEin, berichtige } from './abgleich.js';

const LIB2 = new URL('../lib/sehen2/', import.meta.url).href, LIB = new URL('../lib/sehen1/', import.meta.url).href;
ort.env.wasm.numThreads = globalThis.crossOriginIsolated ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) : 1; ort.env.wasm.wasmPaths = { wasm: new URL('../lib/ort131/ort-wasm-simd-threaded.wasm', import.meta.url).href }; ort.env.logLevel = 'error';
const hole = async (n, art) => { const r = await fetch((/begriffe/.test(n) ? LIB2 : LIB) + n); if (!r.ok) throw new Error(`Ein Teil der Bilderkennung fehlt (${n}: ${r.status}). Prüfe dein Internet.`); return r[art](); };
let netze = null, abbruch = false;
async function lade(melde) {
  let da = 0; const teil = async (n, art) => { const x = await hole(n, art); melde({ art: 'laden', teil: ++da / 7 }); return x; }, netz = async n => ort.InferenceSession.create(await teil(n, 'arrayBuffer'), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  const [finde, lies, auge, zeichen, liste, werte, ...worte] = await Promise.all([netz('finde.onnx'), netz('lies.onnx'), netz('auge.onnx'), teil('zeichen.txt', 'text'), teil('begriffe.json', 'json'), teil('begriffe.bin', 'arrayBuffer'), hole('worte-de.txt', 'text'), hole('worte-en.txt', 'text')]);
  const rang = new Map(); for (const l of worte) l.split(' ').forEach((w, i) => rang.set(w, Math.min(i, rang.get(w) ?? 1e9))); const z = zeichen.split('\n'), eins = async (n, x, form) => { const r = Object.values(await n.run({ [n.inputNames[0]]: new ort.Tensor('float32', x, form) }))[0]; return r; };
  return { rang, begriffe: { ...liste, werte: new Int8Array(werte) }, zeit: { finde: 0, lies: 0, sieh: 0 },
    async finde(b, lang) { const t = performance.now(), v = O.findeVor(b, lang), r = await eins(finde, v.x, v.form); this.zeit.finde += performance.now() - t; return O.findeNach(r.data, v.form[3], v.form[2], b); },
    async lies(b, kaesten) { const t = performance.now(), aus = []; for (const k of kaesten) { const s = [O.schneideZeile(b, k)], v = O.liesVor(s), r = await eins(lies, v.x, v.form); aus.push({ ...k, ...O.liesNach(r.data, r.dims, s, z)[0], bildchen: s[0] }); } this.zeit.lies += performance.now() - t; return aus; },
    async augeZu() { await auge.release?.(); }, // macht Platz für die Ohren, sonst wird es auf Handys eng
    async sieh(b) { const t = performance.now(), v = O.siehVor(b), r = await eins(auge, v.x, v.form); this.zeit.sieh += performance.now() - t; return O.siehNach(r.data, r.dims); } };
}
// Die Ohren: je Sprache ein Netz (70 MB), geladen erst, wenn im Video wirklich gesprochen wird
const ohren = new Map(), OHR = new URL('../lib/hoeren1/', import.meta.url).href;
const ohr = sprache => { if (!ohren.has(sprache)) { sag({ art: 'stand', text: `Ich mache meine Ohren auf (${sprache === 'de' ? 'Deutsch' : 'Englisch'}, einmalig 70 MB) …` }); ohren.set(sprache, Ohr.lade(ort, sprache, async (n, art) => { const r = await fetch(OHR + n); if (!r.ok) throw new Error(`Spracherkennung fehlt (${r.status})`); return r[art](); }).catch(e => { ohren.delete(sprache); throw e; })); } return ohren.get(sprache); };
const guete = w => { const z = welcheSprache(w.map(x => x.text).join(' ')); return w.length < 3 ? 0 : w.reduce((a, x) => a + x.sicher, 0) / w.length * (0.5 + Math.min(0.5, z.anteil)); };
async function verstehe(ton, r) {
  if (!ton?.d || r.ton.stumm || !r.ton.da) return null; const halt = { abbruch: () => abbruch, melde: t => sag({ art: 'stand', text: `Ich verstehe, was gesagt wird: ${Math.round(t * 100)} %` }) }, imBild = welcheSprache(r.mitschrift.map(m => m.text).join(' ')); let sprache = imBild.klar ? imBild.sprache : null, w = null; sag({ art: 'stand', text: 'Ich höre zu …' });
  if (!sprache) { // Probehören: die 9 lautesten Sekunden in beiden Sprachen
    const n = 16000 * 9; let ab = 0, best = -1; for (let i = 0; i + n / 2 < ton.d.length; i += 16000) { let e = 0; for (let j = i; j < Math.min(ton.d.length, i + n); j += 40) e += Math.abs(ton.d[j]); if (e > best) { best = e; ab = i; } } const stueck = ton.d.slice(ab, ab + n), en = await (await ohr('en')).hoere(stueck, { abbruch: halt.abbruch }), g = guete(en); sprache = 'en'; if (g < 0.72) { const g2 = guete(await (await ohr('de')).hoere(stueck, { abbruch: halt.abbruch })); if (g2 > g) sprache = 'de'; if (Math.max(g, g2) < 0.42) return null; } }
  w = await (await ohr(sprache)).hoere(ton.d, halt); const sicher = w.reduce((a, x) => a + x.sicher, 0) / (w.length || 1); return w.length < 2 || sicher < 0.55 ? null : { sprache, sicher, worte: w.map(x => ({ text: x.text, von: +x.von.toFixed(2), bis: +x.bis.toFixed(2), sicher: +x.sicher.toFixed(2) })) };
}
const sag = (x, mit) => postMessage(x, mit || []);
let ausschnitt = null, leser = null, start = 0, letzte = 0;
async function beginne(info) { netze ||= lade(sag); let n; try { n = await netze; } catch (e) { netze = null; throw e; } start = performance.now(); letzte = 0; leser = new Leser(n, { ...info, ...takt(info.dauer) }); return n; }
// Lange Videos werden etwas gröber gelesen, sonst dauert es zu lange
const takt = dauer => (dauer > 150 ? { tempo: 2, fein: 0.2, clipAlle: 3 } : dauer > 75 ? { tempo: 1.4, fein: 0.134, clipAlle: 2 } : { tempo: 1, fein: 0.1, clipAlle: 1.2 });
async function einBild(t, klein, mittel) { if (abbruch) throw new Error('Abgebrochen.'); await leser.bild(t, klein, mittel); if (performance.now() - letzte > 400) { letzte = performance.now(); const z = leser.lesungen.at(-1)?.zeilen.map(q => q.text).join(' ').slice(0, 60); sag({ art: 'fortschritt', teil: t / leser.dauer, t, text: z || '', schnitte: leser.zonen.length, seit: performance.now() - start }); } }
// Gehört, aber nicht gelesen: diese Stellen Bild für Bild nachlesen
async function nochmal(datei, r) {
  const unter = r.texte.find(t => t.art === 'untertitel'), l = luecken(r.mitschrift, r.sprache.worte); if (!unter || !l.length) return r; const zeiten = []; for (const x of l) for (let t = x.von; t < x.bis; t += 0.085) zeiten.push(+t.toFixed(3)); if (zeiten.length > 260) zeiten.length = 260; const f = leser.mb / leser.breit, z = { y: unter.y * f, h: unter.zh * f }; let n = 0, vor = -9;
  try { for await (const b of (await bilderAus(datei, ausschnitt)).zu(zeiten)) { if (abbruch) throw new Error('Abgebrochen.'); if (b.t - vor > 0.3) { z.g = null; vor = b.t - 0.08; } await leser.nachlesen(b.t, b.mittel(), z, vor); vor = b.t; if (++n % 6 === 0) sag({ art: 'stand', text: `Ich lese schnelle Wörter noch einmal nach: ${Math.round(n / zeiten.length * 100)} %` }); } } catch (e) { if (abbruch) throw e; console.warn('Nachlesen', e); return r; }
  leser.lesungen.sort((a, b) => a.t - b.t); const neu = leser.fertig(); neu.ton = r.ton; neu.sprache = r.sprache; neu.nachgelesen = n; return neu;
}
async function fertig(datei) {
  const n = await netze; netze = null; await n.augeZu(); let r = leser.fertig(); sag({ art: 'stand', text: 'Ich höre mir den Ton an …' }); let ton = null; try { ton = await tonAus(datei); } catch (e) { console.warn('Ton', e); } r.ton = hoere(ton, r); r.sprache = null; try { r.sprache = await verstehe(ton, r); } catch (e) { if (abbruch) throw e; console.warn('Sprache', e); } if (r.sprache) { r = await nochmal(datei, r); if (sammleEin(r, r.sprache.worte) + berichtige(r, r.sprache.worte, n.rang)) r.mitschrift = mitschrift(r.texte.find(t => t.art === 'untertitel')).map(({ text, von, bis }) => ({ text, von, bis })); r.ton.sprache = true; if (!/Stimme/.test(r.ton.wort)) r.ton.wort = r.ton.wort.replace(/^Musik oder Geräusche/, 'Stimme und Musik'); r.gesagt = gesagt(r.sprache.worte); r.saetze = saetzeMitTon(r.mitschrift, r.sprache.worte) || r.saetze; } deute(r, n.begriffe); r.lesezeit = (performance.now() - start) / 1000; r.zeiten = n.zeit; const roh = ton && { d: ton.d, rate: ton.rate }; sag({ art: 'fertig', bericht: r, roh }, roh ? [roh.d.buffer] : []);
}
onmessage = async ({ data }) => {
  try {
    if (data.art === 'stopp') { abbruch = true; return; }
    if (data.art === 'lies') { abbruch = false; let n = 0; ausschnitt = data.aus || null; const q = await bilderAus(data.datei, ausschnitt); await beginne(q.info); sag({ art: 'info', info: q.info }); for await (const b of q.bilder()) { await einBild(b.t, b.klein, b.mittel); n++; } if (!n) throw new Error('kann-nicht'); await fertig(data.datei); }
    // Selbstprüfung: einzelne Ausschnitte des fertigen Videos lesen
    if (data.art === 'pruefe') { netze ||= lade(sag); const n = await netze, texte = []; for (const b of data.bilder) { const l = await n.lies(b, (await n.finde(b, 640)).slice(0, 20)); texte.push(l.sort((x, y) => x.y - y.y || x.x - y.x).map(x => x.text).join(' ')); } sag({ art: 'geprueft', texte }); }
    if (data.art === 'schau') { netze ||= lade(sag); const n = await netze, vektoren = []; for (const b of data.bilder) vektoren.push(await n.sieh(b)); sag({ art: 'gesehen', vektoren }); }
    // Ersatzweg: Die Seite spielt das Video ab und schickt die Bilder
    if (data.art === 'beginne') { abbruch = false; await beginne(data.info); sag({ art: 'bereit' }); }
    if (data.art === 'bild') { await einBild(data.t, data.klein, () => data.mittel); sag({ art: 'weiter' }); }
    if (data.art === 'ende') await fertig(data.datei);
  } catch (e) { sag({ art: 'fehler', text: String(e?.message || e), kannNicht: /kann-nicht/.test(e?.message) }); }
};

// Damit die Leute nicht alle gleich aussehen: jede Person bekommt aus dem Video-Zufall eine eigene Kopfform, Nase, Augen, Brauen, Mund, Statur und ein Merkmal.
// Innerhalb eines Videos wird nichts doppelt vergeben, solange noch etwas frei ist. Ein anderes Thema ergibt eine ganz andere Besetzung.
export const HAUT = ['#f7d3bb', '#efc0a0', '#e6ae86', '#d99b72', '#c6855c', '#ab6d48', '#8d5638', '#6e422d'];
const HAAR = ['#2a1b14', '#4a2c1d', '#6b4023', '#94552a', '#b5482a', '#d9912f', '#e2bd66', '#1b1512'], GRAU = ['#b9b6ae', '#dedad0'];
export const KOPF = ['oval', 'rund', 'kantig', 'lang', 'herz', 'birne'];
export const KOPFMASS = { oval: [0.95, 1.05], rund: [1.13, 0.95], kantig: [1.07, 1], lang: [0.86, 1.17], herz: [1.03, 0.98], birne: [0.93, 1.1] }; // Breite, Höhe
export const NASEN = ['strich', 'knopf', 'lang', 'haken', 'breit', 'spitz'];
const BRAUEN = ['duenn', 'dick', 'gerade', 'bogen'], BART = ['voll', 'schnauz', 'ziege', 'stoppel', 'lang', '', ''];
export const F_HAAR = ['lang', 'zopf', 'dutt', 'locken', 'kurz', 'zoepfe'], M_HAAR = ['kurz', 'seite', 'locken', 'glatze', 'lang', 'tolle'];
const EXTRA = ['sprossen', 'fleck', 'brille', 'narbe', 'wangen', 'augenringe', 'ohrring', '', ''];

export function typen(saat) {
  let z = (saat * 2654435761 + 12345) >>> 0;
  const wuerfel = n => { z = (Math.imul(z ^ (z >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return ((z ^ (z >>> 13)) >>> 0) % n; };
  const weg = new Map(), zieh = (art, liste) => { const w = weg.get(art) || []; let frei = liste.filter(x => !w.includes(x)); if (!frei.length) { w.length = 0; frei = liste; } const x = frei[wuerfel(frei.length)]; w.push(x); weg.set(art, w); return x; };
  return ({ frau = false, alt = false, kind = false } = {}) => ({
    frau, alt, kind, haut: zieh('haut', HAUT), haar: alt ? GRAU[wuerfel(2)] : zieh('haar', HAAR), kopf: zieh('kopf', KOPF), nase: zieh('nase', NASEN),
    frisur: zieh(frau ? 'ff' : 'mf', frau ? F_HAAR : M_HAAR), auge: [0.82, 0.92, 1, 1.1][wuerfel(4)], abstand: [27, 32, 37, 41][wuerfel(4)], braue: zieh('braue', BRAUEN), mund: [0.8, 0.95, 1.1, 1.25][wuerfel(4)],
    breit: zieh('breit', [0.82, 0.92, 1, 1.14, 1.32]), gross: kind ? 0.72 : zieh('gross', [0.9, 0.95, 1, 1.05, 1.11]), bart: !frau && !kind ? zieh('bart', BART) : '', extra: zieh('extra', EXTRA), augenfarbe: ['#4a2f1c', '#2f5a7a', '#3f6a3a', '#2a1a12', '#5a5a62'][wuerfel(5)],
  });
}

// Ganze Personen mit Kleidung für alle anderen Stile: wieder aus dem Video-Zufall, sechs ganz verschiedene je Video.
const FRAUEN_JE = [false, true, false, true, true, false, false, true, false, true];
const OBEN = [['#2f6fed', '#1d4fb8'], ['#ff8a3d', '#d9641c'], ['#12a594', '#0b7a6e'], ['#8b5cf6', '#6a3fd1'], ['#e5432b', '#a82a18'], ['#ffd166', '#d9a32e'], ['#ff7fb0', '#d9548a'], ['#3fae5f', '#2b8246'], ['#58b4ff', '#2d83cc'], ['#d97a4a', '#ad562b'], ['#2b2f3a', '#15171f'], ['#f0ece2', '#c9c2b0']];
const BEINE = ['#3a4160', '#4b6b8f', '#5a3d6b', '#2f4858', '#2f3a56', '#3a6b8f', '#40508f', '#4a3a5a', '#2b2f3a', '#5b4636'], SCHUHE = ['#f7f3ea', '#e5432b', '#ffd166', '#c98b5e', '#ffffff', '#22242c'];
const FRISUR_ALT = { seite: 'kurz', tolle: 'kurz', zoepfe: 'zopf' };
const ablage = new Map();
export function besetzungFuer(saat) {
  if (ablage.has(saat)) return ablage.get(saat);
  const neu = typen(saat + 31), erste = (saat >>> 1) % 2, liste = [];
  for (let n = 0; n < 10; n++) {
    const c = neu({ frau: FRAUEN_JE[(n + erste) % 10], alt: false }), m = (a, x) => a[(saat + n * x) % a.length], [oben, oben2] = OBEN[(saat * 5 + n * 5) % OBEN.length];
    liste.push({ haut: c.haut, wange: '#d9765c', haar: c.haar, frisur: FRISUR_ALT[c.frisur] || c.frisur, oben, oben2, hose: m(BEINE, 3), schuh: m(SCHUHE, 5), jacke: m(['pulli', 'hemd', 'shirt', 'shirt', 'hemd'], 2), ...(c.bart && c.bart !== 'stoppel' && c.bart !== 'ziege' ? { bart: true } : {}), ...(c.extra === 'brille' ? { brille: true } : {}), ...((saat + n * 7) % 9 === 0 ? { hut: 'cap', hutfarbe: oben2 } : {}), typ: c });
  }
  if (ablage.size > 20) ablage.clear(); ablage.set(saat, liste); return liste;
}

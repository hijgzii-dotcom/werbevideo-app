// Damit die Leute nicht alle gleich aussehen: jede Person bekommt aus dem Video-Zufall eine eigene Kopfform, Nase, Augen, Brauen, Mund, Statur und ein Merkmal.
// Innerhalb eines Videos wird nichts doppelt vergeben, solange noch etwas frei ist. Ein anderes Thema ergibt eine ganz andere Besetzung.
export const HAUT = ['#f7d3bb', '#efc0a0', '#e6ae86', '#d99b72', '#c6855c', '#ab6d48', '#8d5638', '#6e422d'];
const HAAR = ['#2a1b14', '#4a2c1d', '#6b4023', '#94552a', '#b5482a', '#d9912f', '#e2bd66', '#1b1512'], GRAU = ['#b9b6ae', '#dedad0'];
export const KOPF = ['oval', 'rund', 'kantig', 'lang', 'herz', 'birne'];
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

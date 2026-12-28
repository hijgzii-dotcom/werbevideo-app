// Was das Video gerade hören lässt. Die Stimme kommt später zurück: dafür hier auf true stellen, der ganze Rest ist noch da.
export const TON = { stimme: false, musik: true, geraeusche: true };

// Ohne Stimme gibt es keine Aufnahme, aus der die App die Zeiten lesen kann. Darum bekommt jeder Satz so viel Zeit, wie man zum Mitlesen braucht.
export const STUMM_RATE = 8000;
export const leseZeit = (s, tempo = 1) => Math.min(9, Math.max(0.7, (0.32 + 0.064 * s.replace(/\s+/g, ' ').length) * tempo));
export function stummeSaetze(saetze, tempo = 1) { // tempo: über 1 = langsamer, damit ein Video genau die gewünschte Länge bekommt
  return saetze.map(s => { const dauer = leseZeit(s, tempo); return new Float32Array(Math.round(dauer * STUMM_RATE)).fill(0.3); });
}

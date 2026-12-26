// Was das Video gerade hören lässt. Stimme und Musik kommen später zurück: dafür hier auf true stellen, der ganze Rest ist noch da.
export const TON = { stimme: false, musik: false, geraeusche: true };

// Ohne Stimme gibt es keine Aufnahme, aus der die App die Zeiten lesen kann. Darum bekommt jeder Satz so viel Zeit, wie man zum Mitlesen braucht.
export const STUMM_RATE = 8000;
export function stummeSaetze(saetze) {
  return saetze.map(s => { const n = s.replace(/\s+/g, ' ').length, dauer = Math.min(9, Math.max(0.7, 0.32 + 0.064 * n)); return new Float32Array(Math.round(dauer * STUMM_RATE)).fill(0.3); });
}

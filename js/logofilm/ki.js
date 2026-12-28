// Mit eigenem KI-Schlüssel schreibt eine KI den Text des Logo-Films passender. Ohne Schlüssel bleibt der Text aus wissen.js.
// Die KI darf nichts erfinden: Leistungen, Preise und Zahlen müssen im Wunsch stehen. Was nicht passt, wird verworfen, dann bleibt der eigene Text stehen.
import { frageKI } from '../ki.js';

const sauber = (x, max) => { const t = String(x ?? '').replace(/[*_#"“”„]/g, '').replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').replace(/\s+/g, ' ').trim(); return t.length <= max ? t : ''; };
const ERFUNDEN = /\b(best|#1|number one|guaranteed?|award|million|thousands?|trusted by|100 ?%|cheapest|fastest|beste[nrs]?|garantiert|testsieger|millionen|tausende|nummer eins|günstigste)\b/i;
export const kannDichten = e => !!(e.schluessel.openrouter || e.schluessel.groq || e.schluessel.mistral || e.schluessel.google && e.googleStimme?.frei);
export function pruefeGedicht(d, wunsch, spez) {
  const zahlen = t => (t.match(/\d+/g) || []), imWunsch = new Set(zahlen(wunsch)), gut = t => t && !ERFUNDEN.test(t) && zahlen(t).every(z => imWunsch.has(z));
  const zeilen = (Array.isArray(d?.zeilen) ? d.zeilen : []).map(z => sauber(z, 78)).filter(gut).map(z => (/[.!?]$/.test(z) ? z : `${z}.`)).slice(0, 6), worte = (Array.isArray(d?.worte) ? d.worte : []).map(w => sauber(w, 14)).filter(w => gut(w) && w.split(' ').length < 3).slice(0, 4), unter = sauber(d?.unter, 44);
  if (zeilen.length < 3 || new Set(zeilen.map(z => z.toLowerCase())).size < zeilen.length) return null; return { zeilen, worte: worte.length > 1 ? worte : spez.worte, unter: gut(unter) ? unter : spez.unter };
}
export async function dichteLogofilm(einst, wunsch, spez) {
  const de = spez.sprache === 'de', auftrag = `A person wants a short logo film. Their wish (mostly German):\n"""${wunsch.slice(0, 1500)}"""\nName: ${spez.name}\nDraft lines:\n${spez.zeilen.join('\n')}\n\nWrite the on-screen text in ${de ? 'German (informal du)' : 'simple English'}. Rules:\n- 3 to 6 lines. One line per thing the wish says it does or sells, in the same order. Do not leave one out.\n- Never invent features, prices, numbers, places or awards. If the wish names nothing concrete, write short lines that are true for any business of this kind.\n- Each line at most 70 characters: first the point in 2 to 5 words, then a comma and the benefit in plain words. No advertising clichés, no exclamation marks.\n- If the wish dictates exact words, use exactly those.\nAnswer as JSON: {"zeilen": ["..."], "worte": ["three single words that sum it up"], "unter": "one short line under the name"}`;
  const { daten } = await frageKI(einst, [{ role: 'system', content: 'You write short on-screen text for motion graphics. You answer only with JSON.' }, { role: 'user', content: auftrag }], { temperatur: 0.5, eilig: true }); return pruefeGedicht(daten, wunsch, spez);
}

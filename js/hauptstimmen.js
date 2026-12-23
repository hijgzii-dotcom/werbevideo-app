// Die Hauptstimmen: bis zu 8 Lieblingsstimmen aus verschiedenen Diensten, die sich von Video zu Video abwechseln.
import { sprichElevenLabs } from './elevenlabs.js';
import { sprichQwen, sprichQwenGratis } from './qwen.js';
import * as S from './speicher.js';

export const HOECHSTENS = 8;
// schluessel: welches Feld in den Einstellungen gebraucht wird. freiwillig: geht auch ohne.
export const DIENSTE = {
  qwen: { name: 'Qwen', sprich: sprichQwen, schluessel: 'openrouter' },
  qwengratis: { name: 'Qwen gratis', sprich: sprichQwenGratis, schluessel: 'huggingface', freiwillig: true },
  elevenlabs: { name: 'ElevenLabs', sprich: sprichElevenLabs, schluessel: 'elevenlabs' },
};
// Spricht ohne Schlüssel und ohne Auswahl, wenn keine Hauptstimme gewählt ist oder keine klappt.
const RESERVE = { dienst: 'qwengratis', id: 'Ryan', name: 'Ryan (männlich, kraftvoll)', reserve: true };
export const kennung = v => `${v.dienst}:${v.id}`;

// Alle Hauptstimmen in der Reihenfolge, in der sie versucht werden: zuerst die gewünschte, dann die am längsten nicht benutzte, zuletzt die Reserve.
export function reihenfolge(sprache, zuerst) {
  const { hauptstimmen, schluessel } = S.ladeEinstellungen(), zeit = S.ladeStimmenZeit();
  const eigene = hauptstimmen.filter(v => DIENSTE[v.dienst] && (!v.sprache || v.sprache === sprache))
    .map(v => ({ ...v, key: schluessel[DIENSTE[v.dienst].schluessel] })).filter(v => v.key || DIENSTE[v.dienst].freiwillig)
    .sort((a, b) => (kennung(b) === zuerst) - (kennung(a) === zuerst) || (zeit[kennung(a)] || 0) - (zeit[kennung(b)] || 0));
  return eigene.some(v => kennung(v) === kennung(RESERVE)) ? eigene : [...eigene, { ...RESERVE, key: schluessel.huggingface }];
}

// Spricht mit der ersten Stimme, die klappt. Ist ein Dienst leer oder gestört, werden seine anderen Stimmen übersprungen.
export async function sprichHauptstimme(saetze, stimmen, optionen) {
  const gestoert = new Set(), gruende = [];
  for (const v of stimmen) {
    if (gestoert.has(v.dienst)) continue;
    try {
      const ton = await DIENSTE[v.dienst].sprich(saetze, { ...optionen, key: v.key, stimme: v.id });
      S.merkeStimmenZeit(kennung(v)); return { ton: { ...ton, stimme: v.dienst, stimmName: v.name, hauptstimme: kennung(v) }, gruende };
    } catch (e) {
      if (optionen.abbruch?.aborted) throw e;
      if (!['stimme', 'plan', 'ton', 'modell'].includes(e.art)) gestoert.add(v.dienst);
      if (!gruende.includes(e.message)) { gruende.push(e.message); optionen.melde?.(e.message); }
    }
  }
  return { ton: null, gruende };
}

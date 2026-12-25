// Der Grafikstil hat viele Unterstile. Der Bot sucht für jedes Video selbst einen aus: passend zum Thema und nie zweimal denselben hintereinander.
import { ladeEinstellungen } from './speicher.js';
import { kannBuehne } from './buehne.js';

export const STIL_NAMEN = {
  buehne: '3D-Bühne (Kamera fliegt durch echtes 3D)', comic: 'Comic (Szenen mit Figuren)', neon: 'Neon (glänzende Dinge, bunte Lichter)', leucht: 'Leucht (weiße Zeichen auf Schwarz)',
  schlicht: 'Schlicht (viel Platz, klare Schrift)', typo: 'Typo (fliegende Riesenwörter)', power: 'Power (Figuren mit riesiger Schrift)',
};
const AUSWAHL = ['buehne', 'comic', 'neon', 'leucht', 'schlicht', 'typo'], MERK = 'wva.stile'; // „Power“ ist der Vorgänger von Comic und kommt nur, wenn man ihn selbst wählt
const PASST = [
  [/\b(money|rich|income|salary|success|habits?|disciplin\w*|motivat\w*|goals?|dreams?|quit|give up|lazy|procrastinat\w*|confiden\w*|geld|reich|einkommen|gehalt|erfolg\w*|gewohnheit\w*|diszipl\w*|ziele?|träume?|aufgeben|faul\w*|mut)\b/i, ['leucht', 'typo']],
  [/\b(phones?|apps?|computers?|ai|robots?|internet|wi-?fi|batter\w*|tech\w*|screens?|cars?|space|rockets?|planets?|games?|handys?|ki|roboter|akkus?|technik|bildschirm\w*|autos?|weltall|raketen?|planeten?|spiele?)\b/i, ['buehne', 'neon', 'schlicht']],
  [/\b(body|brain|sleep|dogs?|cats?|animals?|king|queen|war|ancient|history|girl|boy|mom|dad|friends?|körper|gehirn|schlaf\w*|hunde?|katzen?|tiere?|könig\w*|krieg|geschichte|früher|mädchen|junge|mama|papa|freunde?)\b/i, ['comic']],
];
const ZUR_ART = { geschichte: ['comic'], wahr: ['comic'], motivation: ['leucht', 'typo'] }; // nur ein Vorteil, kein Zwang
const verlauf = () => { try { const v = JSON.parse(localStorage.getItem(MERK)); return Array.isArray(v) ? v : []; } catch { return []; } };

// zufall ist nur für Tests austauschbar
export function waehleStil(skript, zufall = Math.random) {
  const { videoStil } = ladeEinstellungen(); if (STIL_NAMEN[videoStil]) return videoStil;
  const zuletzt = verlauf(), moeglich = AUSWAHL.filter(s => s !== zuletzt[0] && (s !== 'buehne' || kannBuehne())), text = `${skript.thema} ${skript.szenen.map(s => s.text).join(' ')}`.replace(/\*/g, '');
  const leute = skript.szenen.filter(s => ['figur', 'gruppe'].includes(s.bild?.art)).length / skript.szenen.length;
  const punkte = s => { const alt = zuletzt.indexOf(s); return zufall() * 1.6 + (alt < 0 ? 1.5 : alt * 0.45) + PASST.reduce((n, [wort, stile]) => n + (stile.includes(s) ? (wort.test(skript.thema) ? 1 : wort.test(text) ? 0.35 : 0) : 0), 0) + (s === 'comic' ? leute : 0) + (ZUR_ART[skript.art]?.includes(s) ? 0.7 : 0); };
  const neu = moeglich.map(s => [punkte(s), s]).sort((a, b) => b[0] - a[0])[0][1];
  try { localStorage.setItem(MERK, JSON.stringify([neu, ...zuletzt.filter(s => s !== neu)].slice(0, 6))); } catch { /* voller Speicher: dann merkt sich der Bot die Reihenfolge nicht */ }
  return neu;
}

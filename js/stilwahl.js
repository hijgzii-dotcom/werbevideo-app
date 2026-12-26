// Der Grafikstil hat viele Unterstile. Der Bot sucht für jedes Video selbst einen aus: passend zum Thema und nie zweimal denselben hintereinander.
import { ladeEinstellungen } from './speicher.js';
import { kannBuehne } from './buehne.js';

// Nur diese sieben Stile (Wahl des Besitzers vom 26.12.2026): die kann der Bot am besten.
export const STIL_NAMEN = {
  neon: 'Neon (glänzende Dinge, bunte Lichter)', buehne: '3D-Bühne (Kamera fliegt durch ein 3D-Studio)', farbrausch: 'Wort über Bild (Riesenwort, violett und blau)',
  strich: 'Plakat (Strichmännchen in kräftigen Farben)', schlicht: 'Schlicht (viel Platz, klare Schrift)', leucht: 'Leucht (weiße Zeichen auf Schwarz)', schritte: 'Schritt für Schritt (Karten in Grün und Rot)',
};
const AUSWAHL = Object.keys(STIL_NAMEN), MERK = 'wva.stile';
const IN_3D = ['buehne'];
const PASST = [
  [/\b(money|rich|income|salary|success|habits?|disciplin\w*|motivat\w*|goals?|dreams?|quit|give up|lazy|procrastinat\w*|confiden\w*|geld|reich|einkommen|gehalt|erfolg\w*|gewohnheit\w*|diszipl\w*|ziele?|träume?|aufgeben|faul\w*|mut)\b/i, ['leucht', 'strich', 'farbrausch', 'schritte']],
  [/\b(phones?|apps?|computers?|ai|robots?|internet|wi-?fi|batter\w*|tech\w*|screens?|cars?|space|rockets?|planets?|games?|handys?|ki|roboter|akkus?|technik|bildschirm\w*|autos?|weltall|raketen?|planeten?|spiele?)\b/i, ['buehne', 'neon', 'schlicht']],
  [/\b(body|brain|sleep|dogs?|cats?|animals?|körper|gehirn|schlaf\w*|hunde?|katzen?|tiere?)\b/i, ['farbrausch', 'buehne']],
];
// Welche Grafik gehört zu welcher Textart. Locker gemeint: ein klarer Vorteil, aber kein Zwang.
const ZUR_ART = { wahr: ['schlicht', 'buehne', 'neon'], geschichte: ['farbrausch', 'buehne', 'neon'], motivation: ['strich', 'farbrausch', 'leucht', 'schritte'], frei: ['schlicht', 'neon', 'buehne'] };
const verlauf = () => { try { const v = JSON.parse(localStorage.getItem(MERK)); return Array.isArray(v) ? v : []; } catch { return []; } };

// zufall ist nur für Tests austauschbar
export function waehleStil(skript, zufall = Math.random) {
  const { videoStil } = ladeEinstellungen(); if (STIL_NAMEN[videoStil]) return videoStil;
  const zuletzt = verlauf(), art = ZUR_ART[skript.art] ? skript.art : 'frei', eigene = ZUR_ART[art], geht3d = kannBuehne(), moeglich = AUSWAHL.filter(s => s !== zuletzt[0] && (!IN_3D.includes(s) || geht3d)), text = `${skript.thema} ${skript.szenen.map(s => s.text).join(' ')}`.replace(/\*/g, '');
  const punkte = s => { const alt = zuletzt.indexOf(s); return zufall() * 1.6 + (alt < 0 ? 1.5 : alt * 0.45) + PASST.reduce((n, [wort, stile]) => n + (stile.includes(s) ? (wort.test(skript.thema) ? 1 : wort.test(text) ? 0.35 : 0) : 0), 0) + (eigene.includes(s) ? (art === 'frei' ? 0.7 : 2.6) : ['strich', 'farbrausch', 'schritte'].includes(s) ? -0.8 : 0); };
  const neu = moeglich.map(s => [punkte(s), s]).sort((a, b) => b[0] - a[0])[0][1];
  try { localStorage.setItem(MERK, JSON.stringify([neu, ...zuletzt.filter(s => s !== neu)].slice(0, 9))); } catch { /* voller Speicher: dann merkt sich der Bot die Reihenfolge nicht */ }
  return neu;
}

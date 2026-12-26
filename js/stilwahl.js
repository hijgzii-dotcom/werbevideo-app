// Der Grafikstil hat viele Unterstile. Der Bot sucht für jedes Video selbst einen aus: passend zum Thema und nie zweimal denselben hintereinander.
import { ladeEinstellungen } from './speicher.js';
import { kannBuehne } from './buehne.js';

export const STIL_NAMEN = {
  comic: 'Comic (3D-Figuren wie im Trickfilm)', pov: 'Ich-Sicht (3D, durch deine Augen)', chronik: 'Chronik (alte Zeit, Pergament und Karten)',
  strich: 'Plakat (Strichmännchen in kräftigen Farben)', farbrausch: 'Wort über Bild (Riesenwort, violett und blau)', leucht: 'Leucht (weiße Zeichen auf Schwarz)', schritte: 'Schritt für Schritt (Karten in Grün und Rot)',
  buehne: '3D-Bühne (Kamera fliegt durch echtes 3D)', neon: 'Neon (glänzende Dinge, bunte Lichter)', schlicht: 'Schlicht (viel Platz, klare Schrift)', typo: 'Typo (fliegende Riesenwörter)', power: 'Power (Figuren mit riesiger Schrift)',
};
const AUSWAHL = Object.keys(STIL_NAMEN).filter(s => s !== 'power'), MERK = 'wva.stile'; // „Power“ ist der Vorgänger von Comic und kommt nur, wenn man ihn selbst wählt
const IN_3D = ['buehne', 'pov'];
const PASST = [
  [/\b(money|rich|income|salary|success|habits?|disciplin\w*|motivat\w*|goals?|dreams?|quit|give up|lazy|procrastinat\w*|confiden\w*|geld|reich|einkommen|gehalt|erfolg\w*|gewohnheit\w*|diszipl\w*|ziele?|träume?|aufgeben|faul\w*|mut)\b/i, ['leucht', 'strich', 'farbrausch', 'schritte']],
  [/\b(phones?|apps?|computers?|ai|robots?|internet|wi-?fi|batter\w*|tech\w*|screens?|cars?|space|rockets?|planets?|games?|handys?|ki|roboter|akkus?|technik|bildschirm\w*|autos?|weltall|raketen?|planeten?|spiele?)\b/i, ['buehne', 'neon', 'schlicht']],
  [/\b(body|brain|sleep|dogs?|cats?|animals?|king|queen|girl|boy|mom|dad|friends?|körper|gehirn|schlaf\w*|hunde?|katzen?|tiere?|könig\w*|mädchen|junge|mama|papa|freunde?)\b/i, ['comic']],
  [/\b(war|ancient|history|medieval|centur(?:y|ies)|empire|roman|krieg|geschichte|früher|mittelalter|jahrhundert\w*|römer)\b/i, ['chronik', 'chronik']],
];
// Welche Grafik gehört zu welcher Textart. Locker gemeint: ein klarer Vorteil, aber kein Zwang.
const ZUR_ART = { wahr: ['chronik'], geschichte: ['comic', 'pov'], motivation: ['strich', 'farbrausch', 'leucht', 'schritte'], frei: ['schlicht', 'neon', 'buehne'] };
const NUR = { pov: ['geschichte'] }; // Die Ich-Sicht braucht eine Geschichte über „dich“
const verlauf = () => { try { const v = JSON.parse(localStorage.getItem(MERK)); return Array.isArray(v) ? v : []; } catch { return []; } };

// zufall ist nur für Tests austauschbar
export function waehleStil(skript, zufall = Math.random) {
  const { videoStil } = ladeEinstellungen(); if (STIL_NAMEN[videoStil]) return videoStil;
  const zuletzt = verlauf(), art = ZUR_ART[skript.art] ? skript.art : 'frei', eigene = ZUR_ART[art], geht3d = kannBuehne(), moeglich = AUSWAHL.filter(s => (s !== zuletzt[0] || (eigene.length === 1 && eigene[0] === s)) && (!IN_3D.includes(s) || geht3d) && (!NUR[s] || NUR[s].includes(art))), text = `${skript.thema} ${skript.szenen.map(s => s.text).join(' ')}`.replace(/\*/g, '');
  const leute = skript.szenen.filter(s => ['figur', 'gruppe'].includes(s.bild?.art)).length / skript.szenen.length;
  const punkte = s => { const alt = zuletzt.indexOf(s); return zufall() * 1.6 + (alt < 0 ? 1.5 : alt * 0.45) + PASST.reduce((n, [wort, stile]) => n + (stile.includes(s) ? (wort.test(skript.thema) ? 1 : wort.test(text) ? 0.35 : 0) : 0), 0) + (s === 'comic' ? leute : 0) + (eigene.includes(s) ? (art === 'frei' ? 0.7 : eigene.length === 1 ? 3 : 2.6) : ['chronik', 'strich', 'farbrausch', 'schritte'].includes(s) ? -0.8 : 0); };
  const neu = moeglich.map(s => [punkte(s), s]).sort((a, b) => b[0] - a[0])[0][1];
  try { localStorage.setItem(MERK, JSON.stringify([neu, ...zuletzt.filter(s => s !== neu)].slice(0, 9))); } catch { /* voller Speicher: dann merkt sich der Bot die Reihenfolge nicht */ }
  return neu;
}

// Der Grafikstil hat viele Unterstile. Der Bot sucht für jedes Video selbst einen aus: passend zum Thema und nie zweimal denselben hintereinander.
import { ladeEinstellungen } from './speicher.js';
import { stilBonus } from './geschmack.js';

// Sechs Stile aus der Wahl des Besitzers vom 26.12.2026, dazu Wucht und Kugel nach seinen zwei Laptop-Videos vom selben Abend.
export const STIL_NAMEN = {
  neon: 'Neon (glänzende Dinge, bunte Lichter)', farbrausch: 'Wort über Bild (Riesenwort, violett und blau)',
  strich: 'Plakat (Strichmännchen in kräftigen Farben)', schlicht: 'Schlicht (viel Platz, klare Schrift)', leucht: 'Leucht (weiße Zeichen auf Schwarz)', schritte: 'Schritt für Schritt (Karten in Grün und Rot)',
  wucht: 'Wucht (riesige breite Schrift, Rot, Schwarz, Weiß)', kugel: 'Kugel (glänzende Kugel spielt die Hauptrolle)',
  // Hauptstil 2: erklärt mit echten 3D-Gegenständen im Studio
  echt: 'Echte Dinge (3D-Gegenstände im Studio, aufgeschnitten und durchleuchtet)',
  // Hauptstil 2: Zeichentrick mit Figuren, die eine Geschichte spielen
  'film-flach': 'Zeichentrick hell (weiße Rundköpfe, warme Räume)', 'film-bunt': 'Zeichentrick bunt (bunte Köpfe, dicke Linien)', 'film-dunkel': 'Zeichentrick dunkel (gruselig, wenig Licht)',
  // dieselben Geschichten in gebauten 3D-Welten
  'welt-klotz': 'Klötzchen-Figuren (3D, weiches Licht, runde Kanten)', 'welt-wuerfel': 'Würfelwelt (3D, alles aus Blöcken)', 'welt-lowpoly': 'Eckige Köpfe (3D, große Köpfe, helle Farben)',
};
export const istFilm = stil => /^(film|welt)-/.test(stil);
// Erklärtexte gehören in die Grafikstile, Geschichten mit Figuren in den Zeichentrick. Eine erfundene Du-Geschichte kann beides.
export const passendeStile = skript => Object.keys(STIL_NAMEN).filter(s => (skript.art === 'film' ? istFilm(s) : skript.art === 'geschichte' || !istFilm(s)));
const MERK = 'wva.stile';
const PASST = [
  [/\b(money|rich|income|salary|success|habits?|disciplin\w*|motivat\w*|goals?|dreams?|quit|give up|lazy|procrastinat\w*|confiden\w*|geld|reich|einkommen|gehalt|erfolg\w*|gewohnheit\w*|diszipl\w*|ziele?|träume?|aufgeben|faul\w*|mut)\b/i, ['leucht', 'strich', 'farbrausch', 'schritte', 'wucht', 'kugel']],
  [/\b(phones?|apps?|computers?|ai|robots?|internet|wi-?fi|batter\w*|tech\w*|screens?|cars?|space|rockets?|planets?|games?|handys?|ki|roboter|akkus?|technik|bildschirm\w*|autos?|weltall|raketen?|planeten?|spiele?)\b/i, ['neon', 'schlicht', 'wucht', 'echt']],
  [/\b(body|brain|sleep|dogs?|cats?|animals?|körper|gehirn|schlaf\w*|hunde?|katzen?|tiere?)\b/i, ['farbrausch', 'neon', 'kugel', 'echt']],
  // Alles, was man anfassen, essen oder aufschneiden kann, erklärt sich am besten am Ding selbst
  [/\b(milk|eggs?|food|eat\w*|fruits?|chocolate|coffee|water|bottles?|cheese|meat|bread|sugar|salt|cows?|inside|made (of|from)|percent|melt\w*|freez\w*|boil\w*|cook\w*|microwave\w*|milch|eier?|essen|obst|schokolade|kaffee|wasser|flaschen?|käse|fleisch|brot|zucker|salz|kühe?|besteht|prozent|schm[ie]lz\w*|gefrier\w*|koch\w*|mikrowelle\w*)\b/i, ['echt', 'echt']],
];
// Welche Grafik gehört zu welcher Textart. Locker gemeint: ein klarer Vorteil, aber kein Zwang.
const ZUR_ART = { wahr: ['schlicht', 'neon', 'kugel', 'wucht', 'echt'], geschichte: ['farbrausch', 'neon', 'kugel'], motivation: ['strich', 'farbrausch', 'leucht', 'schritte', 'wucht'], frei: ['schlicht', 'neon', 'kugel', 'wucht', 'echt'] };
const GRUSEL = /\b(rule (one|1)|3 am|midnight|haunted|creepy|ghosts?|basement|never (open|answer|look)|regel (eins|1)|3 uhr|mitternacht|spuk\w*|geist\w*|keller|unheimlich\w*|gruselig\w*|stimme hinter)\b/i;
const verlauf = () => { try { const v = JSON.parse(localStorage.getItem(MERK)); return Array.isArray(v) ? v : []; } catch { return []; } };

// zufall ist nur für Tests austauschbar
export function waehleStil(skript, zufall = Math.random) {
  const { videoStil } = ladeEinstellungen(); if (passendeStile(skript).includes(videoStil)) return videoStil;
  const zuletzt = verlauf(), art = ZUR_ART[skript.art] ? skript.art : 'frei', eigene = ZUR_ART[art], moeglich = passendeStile(skript).filter(s => !(s === 'echt' && ['motivation', 'geschichte'].includes(skript.art)) && (skript.art === 'film' || !istFilm(s)) && s !== (skript.art === 'film' ? zuletzt.find(istFilm) : zuletzt[0])), text = `${skript.thema} ${skript.szenen.map(s => s.text).join(' ')}`.replace(/\*/g, '');
  if (skript.art === 'film' && GRUSEL.test(text)) return merke(zuletzt.find(s => ['film-dunkel', 'welt-klotz'].includes(s)) === 'film-dunkel' ? 'welt-klotz' : 'film-dunkel', zuletzt); // Grusel sieht im Hellen lächerlich aus, nachts gehen nur diese zwei
  const punkte = s => { const alt = zuletzt.indexOf(s); return stilBonus(s) + zufall() * 1.6 + (alt < 0 ? 1.5 : alt * 0.45) + PASST.reduce((n, [wort, stile]) => n + (stile.includes(s) ? (wort.test(skript.thema) ? 1 : wort.test(text) ? 0.35 : 0) : 0), 0) + (s === 'film-dunkel' ? (GRUSEL.test(text) ? 4 : -4) : 0) + (eigene.includes(s) ? (art === 'frei' ? 0.7 : 2.6) : ['strich', 'farbrausch', 'schritte'].includes(s) ? -0.8 : 0); };
  const neu = moeglich.map(s => [punkte(s), s]).sort((a, b) => b[0] - a[0])[0][1];
  return merke(neu, zuletzt);
}
function merke(neu, zuletzt) { try { localStorage.setItem(MERK, JSON.stringify([neu, ...zuletzt.filter(s => s !== neu)].slice(0, 16))); } catch { /* voller Speicher: dann merkt sich der Bot die Reihenfolge nicht */ } return neu; }

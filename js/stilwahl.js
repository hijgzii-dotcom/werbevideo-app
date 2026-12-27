// Der Grafikstil hat viele Unterstile. Der Bot sucht für jedes Video selbst einen aus: passend zum Thema und nie zweimal denselben hintereinander.
import { ladeEinstellungen } from './speicher.js';
import { stilBonus } from './geschmack.js';
import { istKrieg } from './film/kriegsregie.js';

// Sechs Stile aus der Wahl des Besitzers vom 26.12.2026, dazu Wucht und Kugel nach seinen zwei Laptop-Videos vom selben Abend.
export const STIL_NAMEN = {
  neon: 'Neon (glänzende Dinge, bunte Lichter)', farbrausch: 'Wort über Bild (Riesenwort, violett und blau)',
  strich: 'Plakat (Strichmännchen in kräftigen Farben)', schlicht: 'Schlicht (viel Platz, klare Schrift)', leucht: 'Leucht (weiße Zeichen auf Schwarz)', schritte: 'Schritt für Schritt (Karten in Grün und Rot)',
  wucht: 'Wucht (riesige breite Schrift, Rot, Schwarz, Weiß)', kugel: 'Kugel (glänzende Kugel spielt die Hauptrolle)',
  // Hauptstil 2: erklärt mit echten 3D-Gegenständen im Studio
  echt: 'Echte Dinge (3D-Gegenstände im Studio, aufgeschnitten und durchleuchtet)',
  // Hauptstil 2: Zeichentrick mit Figuren, die eine Geschichte spielen
  'film-flach': 'Zeichentrick hell (weiße Rundköpfe, warme Räume)', 'film-bunt': 'Zeichentrick bunt (bunte Köpfe, dicke Linien)', 'film-dunkel': 'Zeichentrick dunkel (gruselig, wenig Licht)',
  // Sonderlooks: dieselben Geschichten, aber nur ab und zu, damit sie etwas Besonderes bleiben
  'welt-knete': 'Knete (3D, geknetete Figuren, ruckelt wie echter Trickfilm)', 'film-papier': 'Papier (ausgeschnitten und aufgeklebt)', 'film-pixel': 'Pixel (wie ein altes Videospiel)', 'film-comic': 'Comicheft (Rasterpunkte, dicke Linien)', 'film-kreide': 'Kreide (auf der Schultafel)', 'film-bauplan': 'Bauplan (weiße Linien auf Blau)', 'film-holz': 'Holzschnitt (wie ein altes Buch)', 'film-stumm': 'Stummfilm (schwarz-weiß wie vor 100 Jahren)', 'film-nacht': 'Neonlinien (leuchtender Zeichentrick auf Schwarz)',
  // dieselben Geschichten in gebauten 3D-Welten
  'welt-klotz': 'Klötzchen-Figuren (3D, weiches Licht, runde Kanten)', 'welt-wuerfel': 'Würfelwelt (3D, alles aus Blöcken)', 'welt-lowpoly': 'Eckige Köpfe (3D, große Köpfe, helle Farben)',
};
// Wofür jeder Sonderlook am besten passt. Ohne passendes Thema nimmt der Bot einen, der lange nicht dran war.
const SONDER = {
  'welt-knete': /\b(dogs?|cats?|animals?|kids?|child\w*|cook\w*|cakes?|bak(e|er|ery|ing)|farm\w*|monsters?|toys?|cheese|hunde?|katzen?|tiere?|kind(er)?|kuchen|bäcker\w*|bauer\w*|monster|spielzeug)\b/i,
  'film-papier': /\b(letters?|birds?|gr?and(ma|pa|mother|father)|gardens?|flowers?|bedtime|sea|boats?|kindness|brief\w*|vögel|oma|opa|garten|blumen?|meer|boot)\b/i,
  'film-pixel': /\b(games?|gamers?|levels?|players?|arcade|console|computer|hackers?|spiele?r?|level|konsole|hacker)\b/i,
  'film-comic': /\b(hero(es)?|villains?|fights?|chas(e|es|ed|ing)|robbers?|polic\w*|secret agent|explo\w*|superpower\w*|held(en)?|kampf|verfolg\w*|räuber|polizei|bösewicht)\b/i,
  'film-kreide': /\b(school|teachers?|class(room|mates?)?|students?|homework|exams?|math|lessons?|schule|lehrer\w*|klasse|schüler\w*|hausaufgaben|prüfung)\b/i,
  'film-bauplan': /\b(invent\w*|engineers?|machines?|build(s|ing)?|built|architects?|factory|bridges?|robots?|erfind\w*|erfunden|ingenieur\w*|maschine\w*|bau(t|en)|fabrik|brücke|roboter)\b/i,
  'film-holz': /\b(kings?|queens?|castles?|knights?|villages?|witch\w*|pirates?|legends?|forests?|1[0-8]\d\d|könig\w*|burg|schloss|ritter|dorf|hexe\w*|piraten?|legende|wald)\b/i,
  'film-stumm': /\b(19[0-4]\d|old (movie|hotel|film)|butlers?|theat(er|re)s?|clumsy|waiters?|cinema|butler|theater|kellner|tollpatsch\w*|kino)\b/i,
  'film-nacht': /\b(night ?club|neon|city at night|dj|concert|taxi|aliens?|future|space|dreams?|disco|konzert|zukunft|weltall|träume?)\b/i,
};
const SONDER_GRUSEL = ['film-holz', 'film-stumm', 'film-nacht'], ZAHLER = 'wva.sonder';
export const istSonder = stil => stil in SONDER;
// Ein Sonderlook kommt frühestens nach drei normalen Geschichten und spätestens nach sechs. Passt das Thema, kommt er eher früh.
function sonderDran(text, thema, zuletzt, zufall) {
  let seit = 2; try { seit = JSON.parse(localStorage.getItem(ZAHLER)) ?? 2; } catch { /* von vorn zählen */ }
  const grusel = GRUSEL.test(text), da = Object.keys(SONDER).filter(s => s !== zuletzt.find(istSonder) && stilBonus(s) > -1 && (!grusel || SONDER_GRUSEL.includes(s))), punkte = s => (SONDER[s].test(thema) ? 3 : SONDER[s].test(text) ? 2 : 0) + stilBonus(s) + (zuletzt.includes(s) ? zuletzt.indexOf(s) * 0.08 - 1 : 0.4) + zufall() * 0.9;
  const [bester] = da.map(s => [punkte(s), s]).sort((a, b) => b[0] - a[0]), passt = bester && SONDER[bester[1]].test(`${thema} ${text}`), jetzt = bester && (seit >= 6 || (seit >= 3 && zufall() < (passt ? 0.75 : 0.25)));
  try { localStorage.setItem(ZAHLER, JSON.stringify(jetzt ? 0 : seit + 1)); } catch { /* nicht schlimm */ } return jetzt ? bester[1] : null;
}
export const istFilm = stil => /^(film|welt)-/.test(stil);
// Erklärtexte gehören in die Grafikstile, Geschichten mit Figuren in den Zeichentrick. Eine erfundene Du-Geschichte kann beides.
// Wahre Kriegsgeschichten spielen immer mit Figuren. Flugzeuge, Schiffe und Landkarten gibt es nur gezeichnet, nicht in den 3D-Welten.
export const istKriegsfilm = skript => skript.art === 'wahr' && istKrieg(skript);
const KRIEGSLOOK = ['film-flach', 'film-papier', 'film-comic', 'film-kreide', 'film-holz', 'film-stumm'];
export const passendeStile = skript => Object.keys(STIL_NAMEN).filter(s => (istKriegsfilm(skript) ? KRIEGSLOOK.includes(s) : skript.art === 'film' ? istFilm(s) : skript.art === 'geschichte' || !istFilm(s)));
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
  const { videoStil } = ladeEinstellungen(); if (passendeStile(skript).includes(videoStil)) return videoStil; if (istKriegsfilm(skript)) return 'film-flach'; // so wie im Vorbild des Besitzers vom 27.12.
  const zuletzt = verlauf(), art = ZUR_ART[skript.art] ? skript.art : 'frei', eigene = ZUR_ART[art], moeglich = passendeStile(skript).filter(s => !(s === 'echt' && ['motivation', 'geschichte'].includes(skript.art)) && (skript.art === 'film' || !istFilm(s)) && !istSonder(s) && s !== (skript.art === 'film' ? zuletzt.find(s => istFilm(s) && !istSonder(s)) : zuletzt[0])), text = `${skript.thema} ${skript.szenen.map(s => s.text).join(' ')}`.replace(/\*/g, '');
  if (skript.art === 'film') { const besonders = sonderDran(text, skript.thema || '', zuletzt, zufall); if (besonders) return merke(besonders, zuletzt); }
  if (skript.art === 'film' && GRUSEL.test(text)) return merke(zuletzt.find(s => ['film-dunkel', 'welt-klotz'].includes(s)) === 'film-dunkel' ? 'welt-klotz' : 'film-dunkel', zuletzt); // Grusel sieht im Hellen lächerlich aus, nachts gehen nur diese zwei
  const punkte = s => { const alt = zuletzt.indexOf(s); return stilBonus(s) + zufall() * 1.6 + (alt < 0 ? 1.5 : alt * 0.45) + PASST.reduce((n, [wort, stile]) => n + (stile.includes(s) ? (wort.test(skript.thema) ? 1 : wort.test(text) ? 0.35 : 0) : 0), 0) + (s === 'film-dunkel' ? (GRUSEL.test(text) ? 4 : -4) : 0) + (eigene.includes(s) ? (art === 'frei' ? 0.7 : 2.6) : ['strich', 'farbrausch', 'schritte'].includes(s) ? -0.8 : 0); };
  const neu = moeglich.map(s => [punkte(s), s]).sort((a, b) => b[0] - a[0])[0][1];
  return merke(neu, zuletzt);
}
function merke(neu, zuletzt) { try { localStorage.setItem(MERK, JSON.stringify([neu, ...zuletzt.filter(s => s !== neu)].slice(0, 24))); } catch { /* voller Speicher: dann merkt sich der Bot die Reihenfolge nicht */ } return neu; }

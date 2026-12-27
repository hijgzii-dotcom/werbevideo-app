// Personen im Stil „Echte Dinge“: Aus einem Personen- oder Gesichtszeichen wird eine kleine 3D-Figur mit Haltung und Gefühl statt eines gelben Kopfes.
import { Figur3D } from '../film3d/figur3d.js';
import { erfinde } from '../film/leute.js';

const HAUT = ['#eeb78e', '#d99a68', '#a96a40', '#7d4c2c', '#f0c09c', '#5f3823'];
const nur = e => String(e).replace(/[\uFE0F\u{1F3FB}-\u{1F3FF}]/gu, '');
// Zeichen -> [Haltung, Gefühl]. Diese Personen sind alle dieselbe Hauptfigur des Videos.
const HALTUNG = Object.fromEntries([
  ['😀😃😄😁😊😇🙂😌😋', 'steht', 'froh'], ['😆😅😂🤣', 'jubelt', 'lacht'], ['😍🥰😘🤗', 'umarmt', 'verliebt'], ['😎🤓', 'huefte', 'stolz'], ['🧐🤨', 'verschraenkt', 'misstrauisch'], ['🤔💭', 'denkt', 'misstrauisch'], ['😐😑😶🫥', 'steht', 'gelangweilt'], ['🙄😏', 'huefte', 'gelangweilt'],
  ['😣😖😫😩🤕🤒', 'gesicht', 'traurig'], ['😥😓😰😨😧😦🥵', 'haende', 'angst'], ['🥶', 'betet', 'nervoes'], ['😮😯😲😳😱🤯😵🫨', 'erschrickt', 'schock'], ['🤐🤫', 'steht', 'nervoes'], ['😪😴🥱💤', 'steht', 'schlaeft'], ['😛😜🤪🙃', 'tanzt', 'lacht'], ['😔😕🙁☹😞😟🥺', 'steht', 'traurig'], ['😢😭', 'gesicht', 'weint'],
  ['😤😠😡🤬', 'streitet', 'wuetend'], ['😬🫣', 'versteckt', 'nervoes'], ['🤢🤮🤧', 'beugt', 'angst'], ['🤥😈👿', 'huefte', 'boese'], ['🤷', 'zuckt', 'verwirrt'], ['🙅', 'verschraenkt', 'boese'], ['🙋', 'zeigthoch', 'froh'], ['🤦', 'gesicht', 'gelangweilt'], ['🙆💁', 'redet', 'froh'], ['🙇', 'beugt', 'traurig'],
  ['🏃', 'rennt', 'nervoes'], ['🚶', 'geht', 'neutral'], ['💃🕺', 'tanzt', 'lacht'], ['🧍', 'steht', 'neutral'], ['🧘', 'betet', 'schlaeft'], ['🏋🤸', 'zeigthoch', 'nervoes'], ['🗣', 'redet', 'froh'], ['🏊', 'zeigthoch', 'froh'], ['🧖💇💆', 'steht', 'froh'], ['🙎', 'verschraenkt', 'wuetend'], ['🙍', 'steht', 'traurig'],
].flatMap(([l, p, g]) => [...l].map(e => [e, [p, g]])));
// Eigene Personen: Geschlecht, Alter
const WER = { '👨': ['m'], '👱': ['m'], '🧔': ['m'], '👩': ['w'], '🧕': ['w'], '👰': ['w'], '🤰': ['w'], '👸': ['w'], '🤴': ['m', , 'koenig'], '👦': ['m', 'kind'], '👧': ['w', 'kind'], '🧒': ['m', 'kind'], '👶': ['m', 'kind'], '👴': ['m', 'alt'], '👵': ['w', 'alt'], '🧓': ['m', 'alt'], '🧑': [], '👤': [], '👮': ['m', , 'polizei'], '🕵': ['m', , 'detektiv'], '💂': ['m', , 'soldat'], '👷': ['m', , 'bau'], '🤵': ['m', , 'chef'], '👥': [], '👪': [], '👫': [], '👬': [], '👭': [] };
const BERUF = { '⚕': 'arzt', '🍳': 'koch', '🌾': 'bauer', '🔧': 'bau', '🏭': 'bau', '💼': 'chef', '⚖': 'richter', '🏫': 'lehrer', '🔬': 'forscher', '✈': 'kapitaen', '🎓': 'lehrer', '🚒': 'bau', '💻': 'forscher', '🚀': 'forscher' };

export function mensch(e) { // null = kein Mensch
  const k = nur(e), a = [...k][0], wer = WER[a], h = HALTUNG[a]; if (!wer && !h) return null; if (h) return { wer: 'haupt', pose: h[0], gefuehl: h[1] };
  const beruf = wer[2] || Object.entries(BERUF).find(([z]) => k.includes(z))?.[1]; return { wer: `${wer[0] || 'x'}|${wer[1] || ''}|${beruf || ''}`, geschlecht: wer[0], alter: wer[1], beruf, pose: '', gefuehl: '' };
}
// Was die Person tut, wenn nur „Mann“ oder „Frau“ dasteht: das sagt der Satz
const SAGT = [[/\b(says?|said|tells?|told|asks?|asked|calls?|talks?|sagt|fragt|ruft|erzählt)\b/i, 'redet', 'froh'], [/\b(thinks?|wonders?|believes?|forgets?|denkt|glaubt|überlegt|vergisst)\b/i, 'denkt', 'misstrauisch'], [/\b(scared|afraid|panic\w*|fear|angst|erschr\w*)\b/i, 'erschrickt', 'schock'], [/\b(tired|sleeps?|asleep|müde|schläft)\b/i, 'steht', 'schlaeft'], [/\b(runs?|chas\w*|escap\w*|rennt|flieht)\b/i, 'rennt', 'nervoes'], [/\b(sad|cries|cried|lost|alone|traurig|weint|allein|verlor\w*)\b/i, 'steht', 'traurig'], [/\b(wins?|won|happy|loves?|smiles?|gewinnt|glücklich|liebt|lächelt)\b/i, 'jubelt', 'froh'], [/\b(angry|mad|furious|hates?|wütend|sauer|hasst)\b/i, 'streitet', 'wuetend']];
export function haltungFuer(m, satz) { if (m.pose) return [m.pose, m.gefuehl]; const s = SAGT.find(([r]) => r.test(satz)); return s ? [s[1], s[2]] : ['redet', 'froh']; }

export function person(T, stoff, plan, m) { // je Video sieht jede Person anders aus, dieselbe Person bleibt gleich
  const L = (plan.welt.leute ||= new Map()); if (L.has(m.wer)) return L.get(m.wer); const nr = L.size, da = [...L.values()].flatMap(p => [p.f.haar, p.f.farbe]), f = erfinde(plan.saat + 3 + nr * 4.7, { geschlecht: m.geschlecht, alter: m.alter, beruf: m.beruf, meide: da }); f.haut = HAUT[(plan.saat + nr * 2) % HAUT.length]; f.breit = Math.min(f.breit || 1, 1.08); const F = new Figur3D(T, stoff, 'echt', f, nr); L.set(m.wer, F); return F;
}

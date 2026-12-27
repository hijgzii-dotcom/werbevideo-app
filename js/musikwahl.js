// Der Bot sucht für jedes Video die passende Musik: erst welche Stimmung der Text hat, dann welches Stück dazu passt und zuletzt nicht lief.
import { MUSIK, STIMMUNGEN, hauptStimmung, musikName } from './musikliste.js';
import { musikUrteil } from './geschmack.js';

const MERK = 'wva.musik';
const lies = () => { try { const v = JSON.parse(localStorage.getItem(MERK)); return Array.isArray(v) ? v : []; } catch { return []; } };
export const merkeMusik = id => { try { localStorage.setItem(MERK, JSON.stringify([id, ...lies().filter(x => x !== id)].slice(0, 14))); } catch { /* voller Speicher */ } };

// Woran man die Stimmung im Text erkennt. Jedes verschiedene Wort zählt einmal, im Thema doppelt.
const WORTE = {
  witzig: /\b(funny|silly|weird|crazy|stupid|fart\w*|burp\w*|toilet|butt|pee|poop|smells?|stinks?|haircut|socks?|pants|banana|embarrass\w*|laugh\w*|awkward|tickl\w*|sneez\w*|hiccups?|yawn\w*|lustig\w*|albern|komisch\w*|verrückt\w*|furz\w*|pups\w*|rülps\w*|klo|stink\w*|socken?|banane|peinlich\w*|lach\w*|kitzel\w*|nies\w*|schluckauf|gähn\w*)\b/gi,
  heimlich: /\b(secret\w*|hid(e|es|den|ing)|nobody (knows|called|tells)|sneak\w*|steal\w*|trick\w*|lie[sd]?|lying|curious|mystery|strange|discover\w*|whisper\w*|suddenly|guard|phantom|geheim\w*|versteck\w*|niemand weiß|schleich\w*|stehl\w*|trick\w*|lüg\w*|neugierig|rätsel\w*|seltsam\w*|entdeck\w*|flüster\w*|plötzlich)\b/gi,
  froh: /\b(happy|fun|friends?|party|birthday|summer|smile\w*|play\w*|love[sd]?|cake|ice cream|holiday|sun(ny|shine)?|glücklich\w*|spaß|freunde?|feier\w*|geburtstag|sommer|lächel\w*|spiel\w*|liebt?|kuchen|urlaub|sonne)\b/gi,
  klug: /\b(brain|memory|scientists?|stud(y|ies)|because|works?|step (one|two|three)|how to|percent|number|computers?|phone|app|robots?|ai|data|engineer\w*|invent\w*|muscle|gehirn|gedächtnis|forscher\w*|studien?|weil|funktionier\w*|schritt (eins|zwei|drei)|prozent|zahl(en)?|handy|roboter|ki|daten|erfind\w*|erfund\w*|ingenieur)\b/gi,
  antrieb: /\b(start(ed)?|quit|never give up|better|stronger|every day|push-?ups?|goals?|habits?|winn?(er|ing)?|success|lazy|discipline|train(ing)?|work ?out|run(ning)?|keep going|excuses?|fear|anfang\w*|aufgeb\w*|besser|stärker|jeden tag|liegestütze?|ziele?|gewohnheit\w*|gewinn\w*|erfolg\w*|faul\w*|disziplin|training|lauf\w*|weitermach\w*|ausred\w*|angst)\b/gi,
  gross: /\b(giant|huge|biggest|strongest|fastest|earth|planet|world|war|battle|empire|ocean|storm|volcano|dinosaurs?|sharks?|boxer|punch\w*|power\w*|explod\w*|million|boils?|riesig\w*|größte\w*|stärkste\w*|schnellste\w*|erde|planet|welt|krieg|schlacht|ozean|sturm|vulkan|dinosaurier|haie?|boxer|kraft|explodier\w*)\b/gi,
  spannend: /\b(danger\w*|warning|alarm|scream\w*|escape|police|deadly|risk|run|choose|never|last (message|chance|second)|too late|time is|vanish\w*|disappear\w*|gefahr\w*|gefährlich\w*|warnung|alarm|schrei\w*|flucht|flieh\w*|polizei|tödlich\w*|risiko|wähl\w*|letzte (nachricht|chance|sekunde)|zu spät|verschwind\w*|verschwund\w*)\b/gi,
  grusel: /\b(ghosts?|haunted|dark(ness)?|monsters?|creepy|scary|horror|zombies?|skeleton\w*|blood|nightmare|midnight|dead body|graveyard|geister?|spuk\w*|dunkel\w*|monster|gruselig\w*|horror|zombies?|skelett\w*|blut\w*|albtraum|mitternacht|leiche|friedhof)\b/gi,
  wunder: /\b(magic\w*|moon|stars?|space|dreams?|snow|beautiful|whales?|deep sea|jellyfish|butterfl\w*|rainbow|universe|zauber\w*|magi\w*|mond|sterne?|weltall|träume?|schnee|wunderschön\w*|wale?|tiefsee|quallen?|schmetterling\w*|regenbogen|universum)\b/gi,
  ruhig: /\b(sleep\w*|calm|relax\w*|breath\w*|quiet|tea|slow(ly)?|rest|forest|rain|nature|plants?|schlaf\w*|ruhig|entspann\w*|atm\w*|leise|tee|langsam|ausruh\w*|wald|regen|natur|pflanzen?)\b/gi,
  traurig: /\b(sad|cry|cried|crying|tears?|alone|lonely|goodbye|died|death|funeral|miss(es|ed)? (you|her|him|them|me)|lost (her|his|my|your)|never came back|last time|hospital|sick|traurig\w*|wein\w*|tränen?|allein|einsam\w*|abschied|starb|gestorben|tod|beerdigung|vermiss\w*|verlor\w*|nie wieder|letztes mal|krankenhaus|krank)\b/gi,
  retro: /\b(video ?games?|gaming|pixels?|nintendo|arcade|level up|pac-?man|tetris|videospiel\w*|zocken|pixel|konsole)\b/gi,
  alt: /\b(1[0-8]\d\d|medieval|knights?|castles?|kings?|queens?|ancient|egypt\w*|roman|rome|greek|pyramids?|vikings?|pirates?|centur(y|ies)|mittelalter\w*|ritter|burg|könig\w*|antik\w*|ägypt\w*|römer|griech\w*|pyramiden?|wikinger|piraten?|jahrhundert\w*)\b/gi,
  fest: /\b(christmas|santa|xmas|reindeer|weihnacht\w*|nikolaus|rentiere?|christkind)\b/gi,
  hart: /\b(gym|beast|savage|revenge|enemies|enemy|hate|street|drift\w*|race car|fight\w*|fist|boxer|knock ?out|money|rich|villain|rache|feinde?|hass\w*|straße|driften|rennwagen|kämpf\w*|faust|boxer|geld|reich|bösewicht)\b/gi,
};
// Womit eine Textart von allein anfängt, bevor die Worte zählen
const GRUND = { frei: { klug: 0.9, heimlich: 0.8, witzig: 0.5, froh: 0.4 }, wahr: { klug: 0.7, heimlich: 0.9, spannend: 0.4 }, geschichte: { spannend: 0.9, heimlich: 0.8 }, motivation: { antrieb: 1.4, hart: 1, gross: 0.9 } };
const ZUM_STIL = { wucht: { hart: 1, gross: 0.4, antrieb: 0.3 }, neon: { klug: 0.4, hart: 0.3, antrieb: 0.3 }, leucht: { gross: 0.3, antrieb: 0.3, ruhig: 0.2 }, schlicht: { klug: 0.3, ruhig: 0.4 }, strich: { witzig: 0.4, froh: 0.3 }, farbrausch: { witzig: 0.3, froh: 0.3, heimlich: 0.2 }, schritte: { klug: 0.4, froh: 0.3 }, kugel: { heimlich: 0.3, wunder: 0.3, spannend: 0.2 }, echt: { klug: 0.5, witzig: 0.3, froh: 0.2 } };
// Bei Tod, Krankheit und Gewalt wäre lustige Musik geschmacklos.
const ERNST = /\b(died|death|dying|killed|murder\w*|cancer|suicide|funeral|abuse\w*|war crimes?|holocaust|starb|gestorben|tod|sterben|ermordet|mord\w*|krebs|selbstmord|beerdigung|missbrauch\w*)\b/i;

// Gibt { witzig: 2.1, … } zurück. ki = Stimmung, die die KI beim Schreiben genannt hat: Sie kennt den ganzen Text, darum zählt sie viel.
export function stimmungVon(skript) {
  const text = skript.szenen.map(s => s.text).join(' ').replace(/\*/g, ''), thema = String(skript.thema || ''), art = GRUND[skript.art] ? skript.art : 'frei', aus = { ...GRUND[art] }, plus = (s, n) => { aus[s] = (aus[s] || 0) + n; };
  for (const [s, r] of Object.entries(WORTE)) {
    const oben = new Set((thema.match(r) || []).map(x => x.toLowerCase())), unten = new Set((text.match(r) || []).map(x => x.toLowerCase()).filter(x => !oben.has(x)));
    plus(s, Math.min(2.8, oben.size * 1.1 + unten.size * 0.45));
  }
  for (const [s, n] of Object.entries(ZUM_STIL[skript.stil] || {})) plus(s, n);
  if (STIMMUNGEN[skript.stimmung]) plus(skript.stimmung, 2.2);
  if (ERNST.test(`${thema} ${text}`)) { for (const s of ['witzig', 'froh', 'hart', 'retro', 'fest']) aus[s] = -3; plus('traurig', 0.8); }
  if (!(aus.fest > 1)) aus.fest = -4; // Weihnachtslieder nur in Weihnachtsvideos
  return aus;
}

// wunsch = 'auto', 'aus', ein Stück oder 'art:hart' (nur aus dieser Stimmung). Gibt { id, grund } oder null zurück.
export function waehleMusik(skript, wunsch = 'auto', zufall = Math.random) {
  if (wunsch === 'aus') return null; if (MUSIK[wunsch]) return { id: wunsch, grund: 'von dir ausgesucht' };
  const nur = STIMMUNGEN[wunsch.slice(4)] && wunsch.startsWith('art:') ? wunsch.slice(4) : '', st = stimmungVon(skript), text = `${skript.szenen.map(s => s.text).join(' ')}`.replace(/\*/g, ''), zuletzt = lies(), urteil = musikUrteil();
  // Die stärksten drei Stimmungen entscheiden, sonst gewinnt ein Stück, das zu allem ein bisschen passt
  const oben = Object.entries(st).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 3), hoch = oben[0]?.[1] || 1;
  const punkte = (id, m) => {
    const passt = oben.reduce((n, [s, w]) => n + (m.s[s] || 0) * w / hoch, 0) + Object.entries(m.s).reduce((n, [s, w]) => n + (st[s] < 0 ? st[s] * w : 0), 0), alt = zuletzt.indexOf(id);
    const thema = m.wort ? (m.wort.test(skript.thema || '') ? 0.9 : m.wort.test(text) ? 0.3 : 0) : 0;
    return passt * 2 + thema + m.ruhm * 0.28 - (alt < 0 ? 0 : Math.max(0.6, 3 - alt * 0.2)) + (urteil.stueck[id] || 0) + (urteil.art[hauptStimmung(id)] || 0) + zufall() * 0.5;
  };
  const alle = Object.entries(MUSIK).filter(([, m]) => !nur || Object.keys(m.s)[0] === nur).map(([id, m]) => [punkte(id, m), id]).sort((a, b) => b[0] - a[0]), id = alle[0]?.[1]; if (!id) return null;
  const art = nur || oben.map(([s]) => s).find(s => MUSIK[id].s[s] >= 0.5) || hauptStimmung(id);
  return { id, grund: `passt zur Stimmung „${STIMMUNGEN[art]}“` };
}
export const musikBericht = w => (w ? `Musik: ${musikName(w.id)}, ${w.grund}.` : '');

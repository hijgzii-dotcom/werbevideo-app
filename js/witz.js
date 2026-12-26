// Der Feinschliff: Ein fertiger Text ist richtig, aber oft hölzern. Hier schreibt die KI mehrere Anfänge, Pointen und Schlüsse,
// der Bot wirft die schwachen weg, und eine zweite KI wählt unter den guten aus. Gratis-KIs treffen selten beim ersten Mal, aber oft einmal unter fünf.
import { dinge, haltung } from './bildwoerter.js';
import { verstehe } from './verstehen.js';
import { abgeschrieben } from './vorbild.js';
import { stichworte } from './stellen.js';
import { redetUeberText } from './chef.js';

const kurz = (x, max) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, max), nackt = t => String(t || '').replace(/[*“”„"]/g, '').trim(), anzahl = t => nackt(t).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;

// Wörter für Dinge, die man weder sehen noch anfassen kann, und Sätze, die nur um die Sache herumreden.
const ABSTRAKT = {
  en: /\b(closeness|how close|(get|feel|are|when) close|connect\w*|connections?|bond\w*|link(ed|s)? to|related|emotion\w*|feelings?|experiences?|reactions?|responses?|behaviou?rs?|situations?|importan\w*|effects?|reasons?|ways?|aspects?|natur(al|e)|system|activity|ability|awareness|attention|signals?|excitement|energy|state|level|function|purpose|understand\w*|minds?|sadness|grief|joy|moods?|vibes?|social|empath\w*)\b/i,
  de: /(^|[^\p{L}])(nähe|verbund\w*|verbindung\w*|bindung\w*|zusammenhang|emotion\w*|gefühle?n?|erfahrung\w*|reaktion\w*|reagier\w*|verhalten|situation\w*|wichtig\w*|wirkung\w*|auswirkung\w*|art und weise|natürlich\w*|system\w*|nervensystem|aktivität|fähigkeit|bewusstsein|aufmerksamkeit|signale?|energie|zustand|funktion\w*|zweck|verstehen|trauer|stimmung|sozial\w*|empathie|gedanken|körperlich\w*|automatisch\w*|schützt|schützen)(?!\p{L})/iu,
};
const UMREDEN = {
  en: /^(recall|remember (when|how|that)|imagine that|(and |but |so )?(it|this|that)( i|')s (just |all |really |simply |not (just |only )?)?(about|linked|connected|related|like that|how|because of)|it just means|it shows|we (just |all )?(share|feel|react)|you feel (the|an?|like)|think about|this (happens|shows|means)|that (happens|shows|means))\b/i,
  de: /^((und |aber |also )?(es|das|dabei) (geht|handelt|hängt|liegt|zeigt|bedeutet|regelt|passiert)|das ist (dein|der) körper|wir (alle )?(teilen|fühlen|reagieren)|du (spürst|fühlst|merkst),? (wie|dass)|denk (mal )?(an|darüber)|dadurch|dabei|so (schützen|funktioniert))(?!\p{L})/iu,
};
// 0 = lebendig. Ab 2 sieht und hört man nichts mehr, dann lohnt sich ein Ersatz.
const sichtbar = (t, sprache) => dinge(t, sprache).length > 0 || !!haltung(t, sprache) || [verstehe(t, sprache)].some(v => [v.subjekt, v.zweite].some(x => x && x.art !== 'du'));
export function holz(text, sprache) {
  const t = nackt(text);
  return (ABSTRAKT[sprache].test(t) ? 1.5 : 0) + (UMREDEN[sprache].test(t) ? 1.5 : 0) + (sichtbar(t, sprache) ? 0 : 0.7) + (anzahl(t) > 10 ? 0.5 : 0) - (/\b(you|your|du|dein\w*|dich|dir)\b/i.test(t) ? 0.4 : 0);
}
// Zeilen, die ersetzt werden dürfen: nur die vom Sprecher, nicht der Anfang und nicht die letzten beiden (die Frage und die Bitte).
export const hoelzern = (szenen, sprache, ab) => szenen.map((s, nr) => ({ nr, n: holz(s.text, sprache) })).filter(({ nr, n }) => n >= 1.5 && nr >= ab && nr < szenen.length - 2 && szenen[nr].stimme !== 'frage').sort((a, b) => b.n - a.n).slice(0, 5).map(x => x.nr).sort((a, b) => a - b);

// Die Zeile, die den Grund zuruft, und der ungläubige Zwischenruf danach („The door did that.“ „The door?“).
const kernStelle = szenen => { const i = szenen.findIndex((s, i) => i > 1 && s.stimme === 'frage' && szenen[i - 1].stimme !== 'frage' && szenen[i - 1].stimme !== 'jammern'); return i > 0 && i < szenen.length * 0.55 && !/^(no|nope|nein|nö)(?!\p{L})/iu.test(nackt(szenen[i + 1]?.text)) ? i - 1 : -1; }; // „Is it a stroke?“ „No, it's …“: Da hat der Zuschauer nur falsch geraten, der Grund steht erst danach
// Die Erklärung: alles zwischen „aber warum?“ und dem Schluss.
const erklaerStelle = szenen => { const nr = szenen.findLastIndex((s, i) => i > 3 && i < szenen.length - 4 && s.stimme === 'frage'); return nr < 0 ? null : [nr + 1, szenen.length - 3]; };
const verbotene = (szenen, sprache) => [...new Set(szenen.map(s => nackt(s.text).match(ABSTRAKT[sprache])?.[0]).filter(Boolean).map(w => w.replace(/[^\p{L}\s]/gu, '').trim().toLowerCase()))];

// KIs liefern einen Block aus 3 bis 4 Zeilen mal als Liste, mal als Objekt, mal mit allen Zeilen in einem einzigen Feld. Hier wird daraus immer eine Liste von Blöcken.
const zerlege = x => String(x ?? '').split(/<br\s*\/?>|\n|(?<=[.!?…]\*?)\s+(?=[\p{Lu}*“"„])/u).map(y => y.trim()).filter(Boolean);
const bloecke = roh => (Array.isArray(roh) ? roh : [roh]).flatMap(x => {
  if (!x) return []; if (typeof x === 'string') return [zerlege(x)];
  const w = (Array.isArray(x) ? x : Array.isArray(x.zeilen) ? x.zeilen : Object.values(x)).filter(y => typeof y === 'string');
  return w.filter(y => zerlege(y).length >= 3).length >= 2 ? w.map(zerlege) : [w];
}).filter(x => x.length > 1);
// Auf „My brain?“ folgt „Yes! Your brain!“. Sonst antwortet der Sprecher auf ein Wort, das nicht mehr im Text steht.
const jawohl = (z, sprache) => { const w = z.replace(/[“”„"?!.…]/g, '').trim().replace(/^(wait|hä|was|what|huh),?\s+/i, '').replace(/\bmy\b/i, 'your').replace(/\bmein(?=\p{L}*\b)/iu, 'dein'); if (!/^(your|the|a|dein\p{L}*|der|die|das|ein\p{L}*)\s/iu.test(w)) return sprache === 'en' ? 'Yes! I am *serious!*' : 'Ja! *Wirklich!*'; return `${sprache === 'en' ? 'Yes!' : 'Ja!'} ${w[0].toUpperCase()}${w.slice(1).replace(/(\S+)$/, '*$1!*')}`; };
const zeilenText = szenen => szenen.map((s, i) => `${i + 1}. ${nackt(s.text)}`).join('\n');
const BEISPIEL = {
  en: { anfang: '{"zeile1":"You bite into your *toast.*","zeile2":"It slips out of your *hand.*","zeile3":"And it lands on the *butter* side!"}', pointe: ['Your floor has now had more *breakfast* than you.', 'Congratulations. Your toast hates *you.*', 'Gravity: one. *You:* zero.', 'So eat on the *ceiling.* Problem solved.'], schluss: 'Send this to the person who still eats it off the *floor.*', schlecht: 'It is about the height of the table.', gut: 'The table is too *low.* The toast only gets half a flip!', kern: '{"s":"Blame your *table.*","z":"My *table?*"}', warum: '{"zeile1":"Your table is too *low.*","zeile2":"The toast starts to *flip.*","zeile3":"But halfway round … *splat!*","zeile4":"Like a diver from a *chair.*"}' },
  de: { anfang: '{"zeile1":"Du beißt in dein *Brot.*","zeile2":"Es rutscht dir aus der *Hand.*","zeile3":"Und es landet auf der *Butter!*"}', pointe: ['Dein Boden hatte jetzt mehr *Frühstück* als du.', 'Glückwunsch. Dein Brot *hasst* dich.', 'Schwerkraft: eins. *Du:* null.', 'Also iss einfach an der *Decke.* Problem gelöst.'], schluss: 'Schick das dem, der es trotzdem vom *Boden* isst.', schlecht: 'Es hängt mit der Höhe vom Tisch zusammen.', gut: 'Der Tisch ist zu *niedrig.* Das Brot schafft nur eine halbe Drehung!', kern: '{"s":"Dein *Tisch* ist schuld.","z":"Mein *Tisch?*"}', warum: '{"zeile1":"Dein Tisch ist zu *niedrig.*","zeile2":"Das Brot fängt an, sich zu *drehen.*","zeile3":"Aber auf halbem Weg … *platsch!*","zeile4":"Wie ein Kopfsprung vom *Stuhl.*"}' },
};
// Kleine KIs schreiben gern vom Beispiel ab. Diese Wörter dürfen nur vorkommen, wenn es im Video wirklich um Brot geht.
const TOAST = { en: /\b(toast|butter|breakfast|gravity|ceiling|splat|the floor|jam)\b/i, de: /(brot|butter|frühstück|schwerkraft|decke\b|platsch|kopfsprung|vom boden)/i };
const witzPrompt = (szenen, { schwach, kern, warum, verbot }, stoff, thema, sprache, werbung) => { const b = BEISPIEL[sprache]; return `Dieser TikTok-Text über "${thema}" stimmt, klingt aber hölzern. Du bist der Witzbold im Team und lieferst bessere Zeilen${sprache === 'en' ? ' auf Englisch' : ''}.
TEXT:
${zeilenText(szenen)}

FAKTEN (nichts dazu erfinden): ${kurz(stoff, 900)}

So klingt es richtig, an einem ganz anderen Thema (Toast fällt runter). Übernimm davon nichts, dein Text hat kein Brot:
Anfang: ${b.anfang}
${kern ? `Kern: ${b.kern}\n` : ''}${warum ? `Warum: ${b.warum}\n` : ''}Pointen: ${b.pointe.map(x => `"${x}"`).join(' ')}
Schlecht: "${b.schlecht}" Gut: "${b.gut}"

anfaenge: 4 ganz verschiedene Anfänge aus je 3 kurzen Zeilen. Jemand erkennt sich sofort: ein peinlicher, nerviger oder komischer Moment mit einem Ort oder einem Ding, den genau dieses Thema auslöst. Die erste Zeile hat höchstens 7 Wörter. Die dritte Zeile ist die Überraschung. Verrate den Grund noch nicht. Immer mit ${sprache === 'en' ? '"you"' : '"du"'}, nie mit ${sprache === 'en' ? '"I" oder "my"' : '"ich" oder "mein"'}.${kern ? `
kern: 3 Mal der Grund in höchstens 6 Wörtern (s), wie man ihn einem Freund zuruft. Beginne mit ${sprache === 'en' ? '"Blame the …" oder "The … did that"' : '"Schuld ist …" oder "Das war …"'} und nenn ein Ding, ein Körperteil oder einen Menschen. ${sprache === 'en' ? '"your"' : '"dein"'} nur, wenn es dem Zuschauer wirklich gehört, wie sein Gehirn oder sein Tisch. Dazu der ungläubige Zwischenruf des Freundes (z).` : ''}${warum ? `
warum: 2 verschiedene Erklärungen aus je 4 kurzen Zeilen. Erst, was da genau passiert, als kleine Szene: Wer tut was? Dann ein Vergleich mit einem Ding, das jeder zu Hause hat.` : ''}
pointen: 6 verschiedene lustige Zeilen für kurz vor Schluss, je höchstens 10 Wörter. In jeder kommt etwas aus diesem TEXT vor. Zum Beispiel: frech übertreiben, das Ding oder den Körper reden lassen, einen albernen Rat geben, den Zuschauer necken oder auf den Anfang zurückkommen. Keine Moral, keine Erklärung.
schluss: 3 Bitten, das Video jemandem zu schicken. Beschreib einen Menschen, den jeder kennt und der genau zu diesem Thema passt. Beispiel: "${b.schluss}"${werbung ? '\nKeine Preise, keine erfundene eigene Erfahrung, keine Versprechen.' : ''}${schwach.length ? `\nersatz: Die Zeilen ${schwach.map(n => n + 1).join(', ')} sind langweilig. Schreib zu jeder 2 neue, die dasselbe sagen, aber so, dass man es sehen kann: Wer tut was? 3 bis 9 Wörter. ` : ''}
${verbot.length ? `Diese Wörter sind verboten, man kann sie nicht sehen: ${verbot.join(', ')}. Zeig stattdessen, was jemand tut.\n` : ''}In jeder Zeile steht das wichtigste Wort zwischen Sternchen.
Antworte exakt so: {"anfaenge":[{"zeile1":"...","zeile2":"...","zeile3":"..."},{"zeile1":"...","zeile2":"...","zeile3":"..."},{"zeile1":"...","zeile2":"...","zeile3":"..."}],"pointen":["...", ...],"schluss":["...", ...]${kern ? ',"kern":[{"s":"...","z":"..."},{"s":"...","z":"..."},{"s":"...","z":"..."}]' : ''}${warum ? ',"warum":[{"zeile1":"...","zeile2":"...","zeile3":"...","zeile4":"..."},{"zeile1":"...","zeile2":"...","zeile3":"...","zeile4":"..."}]' : ''}${schwach.length ? `,"ersatz":[${schwach.map(n => `{"nr":${n + 1},"neu":["...","..."]}`).join(',')}]` : ''}}`; };

const richterPrompt = (szenen, wahl, thema, sprache) => `Du bist 16 und scrollst durch TikTok. Du bist schwer zum Lachen zu bringen. Ein Video über "${thema}"${sprache === 'en' ? ' (auf Englisch)' : ''}:
${zeilenText(szenen)}

${wahl.map(w => `${w.name}: ${w.frage}\n${w.liste.map((x, i) => `  ${i + 1}) ${nackt([x].flat().join(' / '))}`).join('\n')}`).join('\n')}

Streng zuerst: Zeilen mit Grammatikfehlern, ohne Sinn oder mit falschen Behauptungen scheiden aus. Wähle dann je Punkt genau eine Nummer. 0, wenn keine übrig bleibt.
Antworte exakt so: {${wahl.map(w => `"${w.name}":1`).join(',')}}`;

const ZEIGEFINGER = /\b(remember|never forget|importan\w*|learn|lesson|special|beautiful|amazing|magic\w*|incredible|denk daran|vergiss nie|wichtig|besonders|wunderschön|magisch|erstaunlich)\b/i;
// „Die Reparatur der Muskelfasern“ ist kein Satz, „Schuld ist die Reparatur der Muskelfasern“ schon.
const NUR_DING = { en: /^(the|a|an|your)( [\w'-]+){1,2}( (of|in) .+)?$/i, de: /^(der|die|das|ein|eine|dein|deine)( \p{L}+)( (der|des|im|in|von|vom) .+)?$/iu };
const alsRuf = (kurzform, sprache) => { const t = nackt(kurzform).replace(/[.!]+$/, ''); if (!t) return ''; if (!NUR_DING[sprache].test(t)) return kurzform; return sprache === 'en' ? (/^\S+ \S+$|( of | in )/.test(t) ? `Blame ${t[0].toLowerCase()}${t.slice(1)}.` : '') : `Schuld ist ${t[0].toLowerCase()}${t.slice(1)}.`; };
// „Taking that first huge bite.“ „Just one cold scoop.“ Das sind Bildunterschriften, so redet keiner. Höchstens eine davon pro Anfang, und nie als erste Zeile.
const SATZ = /\b(you|i|it|they|he|she|we|this|that|there|nobody|everyone)\b(?!\s*[.!?]?$)|\b(your|the|a|an|my|his|her)\b(\s+\w+){1,3}\s+\w+(s|ed)\b|\b(is|are|was|has|have|did|does|won't|can't|went|just)\b/i;
const bruch = (t, sprache) => sprache === 'en' && (/^\w+ing\b(?!\s+(is|has|was|makes|feels))/i.test(nackt(t)) || !SATZ.test(nackt(t).replace(/^(just|that|this)\b/i, '')));
const redetSo = (a, sprache) => !bruch(a[0], sprache) && a.filter(t => bruch(t, sprache)).length < 2;
// Gibt { szenen, getauscht } zurück. „fehler“ zählt die messbaren Mängel eines ganzen Textes: Mehr als vorher dürfen es nie werden.
export async function feinschliff({ szenen, stoff, thema, sprache, werbung = false, frage, baue, fehler, modell }, melde) {
  const erste = szenen.findIndex(s => s.stimme !== 'laut' && s.stimme !== 'leise' && s.stimme !== 'staunt'), kopf = erste >= 2 && erste <= 5 ? erste : 0; // so viele Zeilen gehören zum Anfang
  const k = werbung ? -1 : kernStelle(szenen), w = werbung ? null : erklaerStelle(szenen), mittel = (von, bis) => szenen.slice(von, bis).reduce((n, x) => n + holz(x.text, sprache), 0) / Math.max(1, bis - von);
  const kern = k >= kopf, warum = !!w && w[1] - w[0] >= 2 && mittel(...w) >= 0.7;
  const schwach = hoelzern(szenen, sprache, Math.max(1, kopf)).filter(nr => nr !== k && !(warum && nr >= w[0] && nr < w[1])), fakten = [...(stoff.fakten || []), stoff.grund, stoff.vergleich, stoff.haken].filter(Boolean).join(' ');
  melde('KI sucht bessere Anfänge und Pointen …');
  const d = (await frage(witzPrompt(szenen, { schwach, kern, warum, verbot: verbotene(szenen, sprache) }, fakten, thema, sprache, werbung), { temperatur: 0.95, nichtModell: modell, start: 1 })).daten || {};
  const eigenes = `${thema} ${szenen.map(x => x.text).join(' ')}`;
  const zeile = (x, max = 10) => { const t = kurz(typeof x === 'string' ? x : x?.text, 140); return t && anzahl(t) >= 2 && anzahl(t) <= max && !abgeschrieben(t, sprache) && (!TOAST[sprache].test(t) || TOAST[sprache].test(eigenes)) ? t : ''; };
  const s = (text, stimme = 'laut') => baue(text, stimme), basis = fehler(szenen), prueft = neu => neu.every(Boolean) && fehler(neu) <= basis;
  let jetzt = szenen; const getauscht = [];

  // 1. Hölzerne Zeilen gegen die lebendigere der beiden neuen tauschen.
  for (const e of Array.isArray(d.ersatz) ? d.ersatz : []) {
    const nr = +e?.nr - 1; if (!schwach.includes(nr)) continue;
    const beste = [e.neu].flat().map(x => zeile(x, 11)).filter(t => t && !redetUeberText(t)).map(t => ({ t, n: holz(t, sprache) })).sort((a, b) => a.n - b.n)[0];
    if (!beste || beste.n > 0.8) continue;
    const neu = jetzt.map((x, i) => (i === nr ? s(beste.t, x.stimme) : x)); if (prueft(neu)) { jetzt = neu; getauscht.push(nr); }
  }

  // Der Zuruf des Grundes und der Zwischenruf danach gehören zusammen, sonst fragt der Zuschauer nach einem Wort, das nie gefallen ist.
  const rufe = !kern ? [] : [...(Array.isArray(d.kern) ? d.kern : []), ...(alsRuf(stoff.kurz, sprache) ? [{ s: alsRuf(stoff.kurz, sprache), z: sprache === 'en' ? 'Wait … *what?*' : 'Hä … *was?*' }] : [])].map(x => [zeile(x?.s, 7), kurz(x?.z, 40)]).filter(([a, z]) => a && /\?/.test(z) && !/\?/.test(a) && holz(a, sprache) < 0.7 && sichtbar(a, sprache) && stichworte(a).some(w => !stichworte(thema).includes(w) && stichworte(fakten).includes(w))).slice(0, 3); // „Ihr Gähnen macht dich gähnen“ ist kein Grund
  if (warum) {
    const beste = bloecke(d.warum).map(a => a.map(x => zeile(x, 12)).slice(0, 5)).filter(a => a.length >= 3 && a.every(Boolean)).map(a => ({ a, n: a.reduce((n, t) => n + holz(t, sprache), 0) / a.length })).sort((x, y) => x.n - y.n);
    for (const { a, n } of beste) { const neu = [...jetzt.slice(0, w[0]), ...a.map(t => s(t)), ...jetzt.slice(w[1])]; if (n < mittel(...w) - 0.2 && prueft(neu)) { jetzt = neu; getauscht.push(w[0]); break; } }
  }

  // „But why is closeness the reason?“ fragt keiner. Kurz fragt er besser.
  // „But why does it flip?“ fragt nach etwas anderem als das Video, dann passt die Antwort nicht.
  const amThema = t => stichworte(t).every(k => stichworte(thema).includes(k));
  jetzt = jetzt.map((x, i) => (w && i === w[0] - 1 && (ABSTRAKT[sprache].test(x.text) || !amThema(x.text)) && /\b(why|warum|wieso)\b/i.test(x.text) ? s(sprache === 'en' ? 'Okay … but *why?*' : 'Okay … aber *warum?*', 'frage') : x));

  // 2. Anfang, Pointe und Schluss: Der Bot siebt, die zweite KI wählt.
  const gut = (liste, max) => [...new Set((Array.isArray(liste) ? liste : []).map(x => zeile(x, max)).filter(t => t && !ZEIGEFINGER.test(t)))].sort((a, b) => holz(a, sprache) - holz(b, sprache));
  const anfaenge = !kopf ? [] : bloecke(d.anfaenge).map(a => a.map(x => zeile(x, 11))).filter(a => a.length >= 2 && a.length <= 4 && a.every(Boolean) && anzahl(a[0]) <= 8 && redetSo(a, sprache) && /\b(you|your|du|dein\w*|dich|dir)\b/i.test(a.join(' ')))
    .map(a => ({ a, n: a.reduce((n, t) => n + holz(t, sprache), 0) / a.length })).filter(x => x.n < 1.2).sort((x, y) => x.n - y.n).map(x => x.a).slice(0, 4);
  // „Deine Beine sind im Umbau“ ist kein Witz mehr, wenn gerade „Sie sind nur im Umbau“ kam.
  const schonGesagt = t => jetzt.some((x, i) => { const da = stichworte(`${jetzt[i - 1]?.text || ''} ${x.text}`), w = stichworte(t); const n = w.filter(k => da.includes(k)).length; return n > 0 && n === w.length || n > 1 && n >= w.length * 0.6; });
  const pointen = gut(d.pointen, 11).filter(t => holz(t, sprache) < 1.2 && !/\?$/.test(nackt(t)) && !schonGesagt(t)).slice(0, 5), schluesse = werbung ? [] : gut(d.schluss, 14).filter(t => /\b(send|share|tag|schick\w*|teil\w*)\b/i.test(t)).slice(0, 3);
  const wahl = [
    anfaenge.length && { name: 'anfang', frage: 'Bei welchem Anfang bleibst du hängen?', liste: [...anfaenge, jetzt.slice(0, kopf).map(x => x.text)] },
    rufe.length && { name: 'grund', frage: 'Welcher Zuruf des Grundes ist am klarsten und überrascht am meisten?', liste: [...rufe, [jetzt[k].text, jetzt[k + 1].text]] },
    pointen.length && { name: 'pointe', frage: 'Welche Zeile kurz vor Schluss ist wirklich lustig?', liste: pointen },
    schluesse.length && { name: 'schluss', frage: 'Welche letzte Zeile bringt dich dazu, es zu verschicken?', liste: schluesse },
  ].filter(Boolean);
  let urteil = {};
  if (wahl.length) try { melde('Eine zweite KI wählt das Beste aus …'); urteil = (await frage(richterPrompt(jetzt, wahl, thema, sprache), { temperatur: 0.2, nichtModell: modell, start: 2 })).daten || {}; } catch (e) { melde(`Auswahl übersprungen: ${e.message}`); }
  // Ohne Urteil nimmt der Bot die lebendigste, die steht vorn.
  const nimm = (name, liste, ersatz) => { const n = parseInt(urteil[name], 10); return Number.isNaN(n) ? ersatz : n === 0 ? null : liste[n - 1] ?? ersatz; };
  const versuche = neu => { if (prueft(neu)) { jetzt = neu; return true; } return false; };

  const schluss = schluesse.length && nimm('schluss', schluesse, schluesse[0]), letzte = jetzt.length - 1;
  if (schluss && /\b(send|share|tag|schick\w*|teil\w*)\b/i.test(nackt(jetzt[letzte].text)) && versuche([...jetzt.slice(0, letzte), s(schluss)])) getauscht.push(letzte);
  const pointe = pointen.length && nimm('pointe', pointen, pointen[0]);
  if (pointe) {
    const zuFrage = i => i > 0 && /\?\W*$/.test(nackt(jetzt[i - 1].text)) && jetzt[i - 1].stimme !== 'frage'; // zwei Fragen am Schluss gehören zusammen, dazwischen passt kein Witz
    // Direkt vor der Frage an die Zuschauer. Eine hölzerne Zeile an dieser Stelle macht Platz.
    const vorn = jetzt.findLastIndex((x, i) => i >= jetzt.length - 3 && /\?/.test(x.text) && x.stimme !== 'frage'), roh = vorn > 0 ? vorn : jetzt.length - 2, ort = zuFrage(roh) ? roh - 1 : roh, weg = holz(jetzt[ort - 1].text, sprache) >= 1.2 && jetzt[ort - 1].stimme !== 'frage' ? 1 : 0;
    if (versuche([...jetzt.slice(0, ort - weg), s(pointe), ...jetzt.slice(ort)]) || (weg && versuche([...jetzt.slice(0, ort), s(pointe), ...jetzt.slice(ort)]))) getauscht.push(ort - weg);
    else { // Der Text ist schon voll: Die langweiligste Zeile aus der Mitte macht Platz, aber nie die Antwort auf eine Frage.
      const flau = jetzt.map((x, i) => ({ i, n: holz(x.text, sprache) })).filter(({ i, n }) => n >= 0 && i > kopf + 2 && i < ort - 2 && !(w && i >= w[0]) && jetzt[i].stimme !== 'frage' && jetzt[i - 1].stimme !== 'frage' && !/\d|stud(y|ies)|scientist|research|experiment|forscher|versuch/i.test(jetzt[i].text)).sort((a, b) => b.n - a.n)[0];
      if (flau && versuche([...jetzt.slice(0, flau.i), ...jetzt.slice(flau.i + 1, ort), s(pointe), ...jetzt.slice(ort)])) getauscht.push(ort - 1);
    }
  }
  const ruf = rufe.length && nimm('grund', [...rufe, null], rufe[0]);
  if (ruf && versuche(jetzt.map((x, i) => (i === k ? s(ruf[0]) : i === k + 1 ? s(ruf[1], 'frage') : i === k + 2 && /^(yes|yep|yeah|nope?|ja|doch|nein|nö)(?!\p{L})/iu.test(nackt(x.text)) ? s(jawohl(ruf[1], sprache)) : x)))) getauscht.push(k); // steht vor der Pointe, die Nummern stimmen also noch
  const anfang = anfaenge.length && nimm('anfang', wahl[0].liste, anfaenge[0]);
  if (anfang && anfaenge.includes(anfang) && versuche([...anfang.map(t => s(t)), ...jetzt.slice(kopf)])) getauscht.push(0);
  return { szenen: jetzt, getauscht: getauscht.length, roh: d, urteil };
}

// ---------- Die Sperre: Kein Video geht raus, in dem der Grund aus Wörtern besteht, die niemand sehen kann.
// Der wichtigste Satz („It's your closeness to them.“) entscheidet, ob jemand dranbleibt. Die KI schreibt ihn neu und erfährt jedes Mal, was am letzten Versuch schlecht war.
const RUNDEN = 3;
const sauber = (x, max) => kurz(String(x ?? '').replace(/\((s|z|a)\)/gi, ''), max);
const unsichtbar = (t, sprache) => ABSTRAKT[sprache].test(nackt(t)) || UMREDEN[sprache].test(nackt(t));
// Warum ein Zuruf nicht taugt, als Hinweis für die KI. '' = gut.
export function rufMangel(satz, { sprache, thema, fakten }) {
  const t = nackt(satz), n = anzahl(t), wort = t.match(ABSTRAKT[sprache])?.[0].replace(/[^\p{L}\s]/gu, '').trim();
  if (n < 2 || n > 7 || /\?$/.test(t)) return 'Es muss ein Ausruf mit 2 bis 7 Wörtern sein.';
  if (wort) return `"${wort}" kann man nicht malen.`;
  if (UMREDEN[sprache].test(t)) return 'Das redet nur um die Sache herum.';
  if (!sichtbar(t, sprache)) return 'Darin kommt kein Ding, kein Körperteil und kein Mensch vor.';
  const eigen = stichworte(t).filter(w => !stichworte(thema).includes(w));
  if (!eigen.length) return 'Das wiederholt nur die Frage.';
  if (verstehe(t, sprache).subjekt?.art === 'tier' && !/\b(you|your|me|my|du|dein\w*|dich|dir)\b/i.test(t) && !stichworte(t).some(w => stichworte(thema).includes(w) && verstehe(w, sprache).subjekt?.art === 'tier')) return 'Das erzählt von einem Tier. Der Zuschauer will wissen, warum es IHM passiert.';
  return eigen.some(w => stichworte(fakten).includes(w)) ? '' : 'Das hat nichts mit dem Grund zu tun.';
}
const sperrPrompt = ({ ruf, zeilen, stoff, thema, sprache, schlecht }) => `In einem TikTok-Video über "${thema}" sind Sätze, bei denen man sich nichts vorstellen kann.
GRUND: ${stoff.grund}
FAKTEN: ${kurz((stoff.fakten || []).join(' '), 600)}

Der Test: Kann ein Kind den Satz malen? Schlecht: ${sprache === 'en' ? '"It is the height." Gut: "Blame your *table.*"' : '"Es liegt an der Höhe." Gut: "Schuld ist dein *Tisch.*"'}
wer: 3 Körperteile, Menschen oder Dinge des Zuschauers, die schuld sind. 1 bis 2 Wörter${sprache === 'de' ? ', mit "dein" oder "deine" davor' : ', ohne "your"'}. Nur solche, die oben im GRUND stehen.
${ruf ? `rufe: 4 verschiedene kleine Dialoge. "s" ist der Grund als Zuruf, 2 bis 7 Wörter, jedes Mal mit einem anderen Schuldigen aus "wer". Er erklärt, warum es dem Zuschauer passiert, und spricht ihn an. "z" ist der ungläubige Zwischenruf, höchstens 4 Wörter, mit Fragezeichen. "a" ist die freche Antwort, 2 bis 8 Wörter.\n` : ''}${zeilen.length ? `ersatz: Schreib zu jeder dieser Zeilen 3 neue mit 3 bis 9 Wörtern. Sie sagen dasselbe, aber als Bild: Wer tut was?\n${zeilen.map(z => `${z.nr + 1}. ${nackt(z.text)}`).join('\n')}\n` : ''}${schlecht.length ? `DAS WAR SCHON SCHLECHT, mach es anders:\n${schlecht.slice(-8).join('\n')}\n` : ''}${sprache === 'en' ? 'Alles auf Englisch. ' : ''}Das wichtigste Wort steht zwischen Sternchen. Nichts erfinden.
Antworte exakt so: {"wer":["...","...","..."]${ruf ? ',"rufe":[{"s":"...","z":"...?","a":"..."},{"s":"...","z":"...?","a":"..."},{"s":"...","z":"...?","a":"..."},{"s":"...","z":"...?","a":"..."}]' : ''}${zeilen.length ? `,"ersatz":[${zeilen.map(z => `{"nr":${z.nr + 1},"neu":["...","...","..."]}`).join(',')}]` : ''}}`;

// Trifft die KI keinen guten Zuruf, nennt aber den Schuldigen, baut der Bot den Zuruf selbst: „Blame your friends.“ – „My friends?“
// Körperteile und Dinge müssen im Grund selbst stehen. Bei vertrauten Menschen reicht es, wenn die Fakten von ihnen handeln.
const VERTRAUT = /^(best )?(friends?|family|mom|mum|dad|parents|partner|kids?|boss|ancestors|freunde?|freundin|familie|mama|papa|mutter|vater|eltern|partner|kinder|chef|vorfahren)$/i;
const KOERPER = /^(brain|skin|ears?|nose|eyes?|heart|stomach|gut|muscles?|nerves?|tongue|hands?|fingers?|feet|lungs?|blood|hair|teeth|body|bones?|haut|ohr(en)?|nase|augen?|herz|magen|darm|muskeln?|nerven?|zunge|hände|finger|füße|lunge|blut|haare|zähne|körper|knochen|gehirn)$/i;
function selbstGebaut(wer, sprache, grund, fakten) {
  const klar = STEHT_FUER[sprache].filter(([m, nur]) => m.test(grund) && nur.test(grund)).map(x => x[2]);
  const deins = ding => klar.some(x => x.toLowerCase().endsWith(ding.toLowerCase())) || VERTRAUT.test(ding) || KOERPER.test(ding) || new RegExp(`(your|our|dein|deine|unser|unsere) ${ding.replace(/[^\p{L} ]/gu, '')}(?!\\p{L})`, 'iu').test(grund);
  for (const w of [wer, klar].flat(2).map(x => nackt(x).replace(/[.!?]+$/, '').replace(/^(your|my|the|dein|deine|der|die|das)\s+/i, m => (sprache === 'de' && /^dein/i.test(m) ? m : '')).trim())) {
    const de = w.match(/^(deine?)\s+(.+)$/i), ding = de ? de[2] : w; if (sprache === 'de' && !de || !ding || anzahl(ding) > 2 || unsichtbar(ding, sprache)) continue;
    const wort = stichworte(ding), v = verstehe(sprache === 'en' ? `Your ${ding}` : `${w}`, sprache).subjekt; if (!wort.length || !klar.some(x => x.toLowerCase() === w.toLowerCase()) && !wort.every(x => stichworte(VERTRAUT.test(ding) ? fakten : grund).includes(x)) || v?.art === 'tier' || !sichtbar(ding, sprache)) continue;
    const d = de && de[1].toLowerCase(), k = sprache === 'en' ? ding.toLowerCase() : ding; if (sprache === 'de' && !deins(ding)) continue;
    if (sprache === 'en' && !deins(ding)) return [`Blame the *${k}.*`, `The *${k}?*`, `Yes! *The* ${k}!`]; // „your sun“ sagt niemand
    return sprache === 'en' ? [`Blame your *${k}.*`, `My *${k}?*`, `Yes! *Your* ${k}!`] : [`Schuld? *D${d.slice(1)}* ${k}.`, `*M${d.slice(1)}* ${k}?`, `Ja! *D${d.slice(1)}* ${k}!`];
  }
  return null;
}
// Manche Gründe nennen nur das Gefühl. Dahinter steht immer jemand, den man zeigen kann: Nähe sind die Freunde, Gedächtnis ist das Gehirn.
const STEHT_FUER = {
  en: [[/\b(closeness|(emotional|social)(ly)? (close\w*|bond\w*|connect\w*)|how close|bond(s|ing)?|feel close)\b/i, /\b(emotion\w*|social\w*|feel\w*|friends?|empath\w*|love)\b/i, 'friends'], [/\b(brain|minds?|memory|memories|attention|subconscious\w*)\b/i, /\b(you|your|we|our|us|people|humans?)\b/i, 'brain']],
  de: [[/(?<!\p{L})(nähe|bindung\p{L}*|nahesteh\p{L}*|verbunden\p{L}*|emotional\p{L}* nah)(?!\p{L})/iu, /(gefühl|fühl|emotion|sozial|freund|empathie|lieb)/i, 'deine Freunde'], [/(gehirn|gedächtnis|aufmerksamkeit|unterbewusst|unbewusst)/i, /(?<!\p{L})(du|dein\p{L}*|dir|dich|wir|uns\p{L}*|menschen|man)(?!\p{L})/iu, 'dein Gehirn']],
};
// Nennt die KI nur Affen oder Gefühle, liest der Bot die Schuldigen selbst aus Grund und Fakten: „your nerve …“, „people catch it from friends …“.
function schuldige(stoff, sprache) {
  const grund = `${stoff.grund} ${stoff.kurz || ''}`, saetze = (stoff.fakten || []).filter(f => (sprache === 'en' ? /\b(you|your|people|humans?|we)\b/i : /(^|[^\p{L}])(du|dein\p{L}*|menschen|leute|man|wir)(?!\p{L})/iu).test(f)).join(' ');
  return sprache === 'en' ? [...grund.matchAll(/\byour (\w+)/gi)].map(m => m[1]).concat((`${grund} ${saetze}`.match(/\b(friends|family|parents|mom|dad)\b/gi) || []))
    : [...grund.matchAll(/(?:^|[^\p{L}])([dD]eine? \p{Lu}\p{L}+)/gu)].map(m => m[1]).concat((`${grund} ${saetze}`.match(/(?<!\p{L})(Freunde|Familie|Eltern|Mama)(?=n?(?!\p{L}))/gu) || []).map(w => `deine ${w}`));
}
// Hilft gar nichts, macht der Bot aus dem Zuruf einen Köder. Der stimmt immer, und der Grund kommt dann nach dem Versuch.
const KOEDER = { en: ['And the reason is *weird.*', 'Weird *how?*'], de: ['Und der Grund ist echt *komisch.*', '*Wie* komisch?'] };
export async function sperre({ szenen, stoff, thema, sprache, frage, baue, fehler, modell }, melde) {
  let jetzt = szenen; const k = kernStelle(szenen), fakten = [stoff.grund, stoff.vergleich, ...(stoff.fakten || [])].filter(Boolean).join(' '), pruefe = t => rufMangel(t, { sprache, thema, fakten }), schlecht = [], basis = fehler(szenen);
  const antwort = k >= 0 && /^(yes|yep|ja|doch)\b/i.test(nackt(szenen[k + 2]?.text)), gehoert = i => k >= 0 && (i === k || i === k + 1 || antwort && i === k + 2);
  const s = (text, stimme = 'laut') => baue(text, stimme), taugt = neu => neu.every(Boolean) && fehler(neu) <= basis;
  let ruf = k >= 0 && !!pruefe(szenen[k].text); if (ruf) schlecht.push(`"${nackt(szenen[k].text)}" ${pruefe(szenen[k].text)}`);
  const offen = () => jetzt.map((x, nr) => ({ nr, text: x.text })).filter(({ nr, text }) => nr > 0 && nr < jetzt.length - 2 && !gehoert(nr) && !['frage', 'jammern'].includes(jetzt[nr].stimme) && unsichtbar(text, sprache)).slice(0, 4);
  let anfragen = 0;
  for (let runde = 0; runde < RUNDEN && (ruf || (!runde && offen().length)); runde++) {
    melde(ruf ? `Den Grund kann man sich nicht vorstellen, die KI schreibt ihn neu (Versuch ${runde + 1}) …` : 'Einige Sätze sind zu schwammig, die KI schreibt sie neu …');
    let d; try { anfragen++; d = (await frage(sperrPrompt({ ruf, zeilen: offen(), stoff, thema, sprache, schlecht }), { temperatur: 0.7 + runde * 0.1, nichtModell: runde % 2 ? null : modell, start: runde })).daten || {}; } catch (e) { melde(`Übersprungen: ${e.message}`); break; }
    for (const e of Array.isArray(d.ersatz) ? d.ersatz : []) {
      const nr = +e?.nr - 1; if (!offen().some(z => z.nr === nr)) continue;
      for (const t of [e.neu].flat().map(x => sauber(x, 140))) { if (anzahl(t) < 3 || anzahl(t) > 11 || redetUeberText(t) || unsichtbar(t, sprache) || !sichtbar(nackt(t), sprache) || /\?$/.test(nackt(t))) { if (t) schlecht.push(`"${nackt(t)}"`); continue; } const neu = jetzt.map((x, i) => (i === nr ? s(t, x.stimme) : x)); if (taugt(neu)) { jetzt = neu; break; } }
    }
    if (ruf) for (const x of Array.isArray(d.rufe) ? d.rufe : []) {
      const a = sauber(x?.s, 80), was = pruefe(a); if (was) { if (a) schlecht.push(`"${nackt(a)}" ${was}`); continue; }
      const z = /\?/.test(x.z || '') && anzahl(x.z) <= 5 && !unsichtbar(x.z, sprache) ? sauber(x.z, 40) : sprache === 'en' ? 'Wait … *what?*' : 'Hä … *was?*', r = sauber(x?.a, 80), frech = anzahl(r) > 1 && anzahl(r) < 10 && !unsichtbar(r, sprache) && !/\?$/.test(nackt(r)) ? r : jawohl(z, sprache);
      const neu = jetzt.map((y, i) => (i === k ? s(a) : i === k + 1 ? s(z, 'frage') : antwort && i === k + 2 ? s(frech) : y)); if (taugt(neu)) { jetzt = neu; ruf = false; break; }
    }
    const eigen = ruf && selbstGebaut([d.wer, schuldige(stoff, sprache)].flat(), sprache, `${stoff.grund} ${stoff.kurz || ''}`, `${fakten} ${stoff.kurz || ''}`);
    if (eigen) { const neu = jetzt.map((y, i) => (i === k ? s(eigen[0]) : i === k + 1 ? s(eigen[1], 'frage') : antwort && i === k + 2 ? s(eigen[2]) : y)); if (taugt(neu)) { jetzt = neu; ruf = false; } }
  }
  if (ruf) { const [a, z] = KOEDER[sprache], neu = jetzt.flatMap((y, i) => (i === k ? [s(a)] : i === k + 1 ? [s(z, 'frage')] : antwort && i === k + 2 ? [] : [y])); if (neu.every(Boolean)) { jetzt = neu; } }
  // Was danach noch schwammig ist, fällt weg, solange der Text dadurch nicht schlechter wird.
  for (const { nr } of offen().reverse()) { const neu = jetzt.filter((_, i) => i !== nr); if (fehler(neu) <= basis) jetzt = neu; }
  return { szenen: jetzt, anfragen, koeder: ruf, schlecht };
}

export const _test = { redetSo, kernStelle };

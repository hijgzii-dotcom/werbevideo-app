// Schreibt den gesprochenen Text in kleinen Schritten: Stoff aus den Quellen holen, Text schreiben, streng überarbeiten, Bilder dazu wählen.
// In einem einzigen großen Auftrag vergessen Gratis-KIs die Hälfte der Regeln und schreiben wie im Schulbuch.
import { frageKI } from './ki.js';
import { VORBILD } from './vorbild.js';
import { besteStellen, belegt, stichworte, suchworte } from './stellen.js';
import { feinschliff, sperre } from './witz.js';
import { WERBE_REGELN, bildKatalog, saubererBeat, textMaengel, gesamtMaengel, schlauereBilder, mitDingen } from './skript.js';

// Kurz und ohne Liste von Feldnamen: Sonst füllen kleine KIs irgendwelche Felder aus, statt den Text zu schreiben.
const SYSTEM = {
  de: 'Du bist der beste Autor für kurze TikTok-Videos. Du schreibst einfaches, gesprochenes, fehlerfreies Deutsch und duzt die Zuschauer. Du antwortest nur mit JSON in genau dem Format, das am Ende steht. Du erfindest keine Fakten und keine Zahlen. Keine Gesundheits-, Finanz- oder Rechtstipps, keine echten Personen, keine Marken.',
  en: 'You are the best writer of short TikTok videos. The instructions are in German, but every text for viewers is in simple, natural, spoken American English. You answer only with JSON in exactly the format shown at the end. You never invent facts or numbers. No health, financial or legal advice, no real people, no brands.',
};

const ART = { laut: 'S', leise: 'S', frage: 'Z', jammern: 'G' };
const vorbildZeilen = (art, sprache) => VORBILD[art][sprache].split('\n').map(z => { const [stimme, , text] = z.split(' | '); return `${ART[stimme]}: ${text}`; }).join('\n');
const kurz = (x, max) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

function stoffPrompt(thema, idee, stellen, werbung) {
  return `Du sammelst Stoff für ein kurzes TikTok-Video über: ${thema}
${idee ? `Idee: ${idee}\n` : ''}Lies die Quellen genau. Wörter, die ein Zehnjähriger kennt, keine Einleitung.
"beleg" ist immer der Satz aus den Quellen, der das beweist, Wort für Wort kopiert. Ohne Beleg lässt du es weg.
moment: ${werbung ? 'der nervige Moment, den genau dieses Produkt löst' : 'ein Moment aus dem Alltag, in dem das Thema dem Zuschauer passiert'}. 3 kurze Sätze mit "du": wo bist du, was tust du, was passiert dann?
gegenteil: was fast jeder glaubt, das laut Quellen aber nicht stimmt. Leer, wenn die Quellen dazu nichts sagen.
fakten: ${werbung ? 'die 4 wichtigsten Eigenschaften und Handgriffe: was macht man damit, was passiert dann?' : 'die 4 erstaunlichsten Fakten, am liebsten Versuche: wer hat was gemacht, und was kam heraus?'} Je 1 einfacher Satz.
${werbung ? '' : 'grund: die Antwort auf genau diese Frage, nicht auf eine ähnliche: Was löst es aus, was passiert da genau? 1 bis 2 einfache Sätze, am besten mit "weil". Keine Definition ("das ist eine Art von …") und nicht "Forscher haben es untersucht". Sind die Forscher unsicher, schreib "Forscher vermuten".\n'}${werbung ? 'haken: ein ehrlicher Nachteil oder etwas, worauf man achten muss, laut Quellen (zum Beispiel: muss geladen werden, wird heiß, passt nicht für alles). Es gibt fast immer einen.' : 'vergleich: erklärt genau diesen Grund mit einem Gegenstand, den jeder zu Hause hat.\nmitmachen: was der Zuschauer JETZT beim Zuschauen selbst merken oder tun kann (hinschauen, fühlen, an etwas denken). "" wenn nichts passt.\ntipp: was er laut Quellen später ausprobieren kann, sonst "".'}
Antworte exakt so: {"fakten":[{"text":"...","beleg":"..."},{"text":"...","beleg":"..."}, ...],${werbung ? '' : '"grund":{"text":"...","beleg":"..."},'}"moment":["...","...","..."],"gegenteil":{"text":"...","beleg":"..."},${werbung ? '"haken":{"text":"...","beleg":"..."}' : '"vergleich":"...","mitmachen":"...","tipp":{"text":"...","beleg":"..."}'}}

QUELLEN:
${stellen}`;
}

const nachfassPrompt = (thema, stellen, sprache, werbung, bisher) => `${werbung ? `Such in den Quellen einen ehrlichen Nachteil von "${thema}" oder etwas, worauf man achten muss.` : `Such in den Quellen die Antwort auf genau diese Frage: ${thema}
Achte auf jedes Wort der Frage. Eine Antwort auf eine ähnliche Frage ist falsch.
Was löst es aus, und was passiert da genau? Keine Definition, sondern die Ursache. 1 bis 2 Sätze, die ein Zehnjähriger versteht. Sind die Forscher unsicher, schreib "Forscher vermuten".`}
${bisher ? `Bisherige Antwort: "${bisher}" Beantwortet sie genau die Frage? Dann übernimm sie. Sonst such eine bessere.\n` : ''}"beleg" ist der Satz aus den Quellen, der das beweist, Wort für Wort kopiert. Steht dort nichts dazu, lass beides leer.
${werbung ? 'Antworte exakt so: {"text":"...","beleg":"..."}' : `Nenn nur EINEN Grund, den am besten belegten. Alles Weitere gehört genau zu diesem Grund:
kurz: der Grund, wie man ihn einem Freund zuruft, 3 bis 6 einfache Wörter, kein Fachwort, kein Gefühlswort. Nenn das Ding oder den Menschen, der schuld ist (${sprache === 'en' ? '"The *door* did that"' : '"Das war die *Tür*"'}).
fakten: 2 bis 3 Versuche oder Beobachtungen aus den Quellen, die genau diesen Grund zeigen, mit Beleg.
vergleich: erklärt genau diesen Grund mit etwas, das jeder kennt.
Antworte exakt so: {"text":"...","beleg":"...","kurz":"...","fakten":[{"text":"...","beleg":"..."}, ...],"vergleich":"..."}`}

QUELLEN:
${stellen}`;

// Zwei verschiedene Baupläne, sonst klingt nach drei Videos jedes gleich.
const bauplan = (werbung, mitmachen) => (werbung ? `1. Drei bis vier Zeilen: der nervige Moment. Das Produkt kommt noch nicht vor. Die erste Zeile hat höchstens 7 Wörter.
2. Eine Zeile G: der genervte Gedanke.
3. S zeigt das Ding. Z fragt ungläubig. S antwortet ihm direkt.
4. Zwei bis drei Zeilen: was man damit macht und was dann passiert.
5. Z fragt nach dem Haken. S antwortet ehrlich.
6. Der nervige Moment vom Anfang, jetzt gelöst.
7. Eine leichte Frage für die Kommentare. Danach: Der Link ist hier im Video.
Zusammen 13 bis 16 Zeilen.` : mitmachen ? `1. Zwei bis drei Zeilen: Der Zuschauer macht JETZT mit (siehe "mitmachen" im STOFF). Die erste Zeile hat höchstens 7 Wörter.
2. S zeigt ihm, was gerade passiert ist. Eine Zeile G: sein Gedanke dazu.
3. S sagt in höchstens 6 Wörtern, was dahintersteckt (derselbe Grund wie "grund" im STOFF). Z glaubt es nicht. S antwortet ihm direkt.
4. Zwei bis drei Zeilen: ein Fakt aus dem STOFF, den er sofort bei sich wiederfindet.
5. Z fragt: aber warum?
6. Vier Zeilen: zuerst der echte "grund" aus dem STOFF in einfachen Wörtern, dann der Vergleich.
7. Eine Zeile, die ihn zum Lachen bringt.
8. Eine leichte Frage für die Kommentare. Danach die Bitte, das jemandem zu schicken, zu dem es passt.
Zusammen 17 bis 20 Zeilen.` : `1. Drei bis vier Zeilen: der Moment aus dem Alltag, Schritt für Schritt, bis etwas Komisches passiert. Die erste Zeile hat höchstens 7 Wörter.
2. Eine Zeile G: was der Zuschauer dabei denkt.
3. S sagt den verrückten Grund in höchstens 5 Wörtern, denselben wie "grund" im STOFF, keinen zweiten. Z glaubt es nicht. S antwortet ihm direkt.
4. Vier bis fünf Zeilen: der beste Fakt als kleine Geschichte. Wer hat was gemacht? Was kam heraus?
5. Z fragt: aber warum?
6. Vier Zeilen: zuerst der echte "grund" aus dem STOFF in einfachen Wörtern, dann der Vergleich. Kein Fachwort.
7. Eine Zeile zum Ausprobieren, eine Zeile, die Mut macht oder zum Lachen bringt.
8. Eine leichte Frage für die Kommentare. Danach die Bitte, das jemandem zu schicken, zu dem es passt.
Zusammen 17 bis 20 Zeilen.`);

const regeln = (sprache, werbung) => `So wird geschrieben:
- 2 bis 9 Wörter pro Zeile. Wörter, die ein Zehnjähriger kennt.
- Nie von Gefühlen, Nähe, Verbindung, Signalen oder Reaktionen reden. Zeig, was jemand tut.
- In jeder Zeile tut jemand etwas, oder man sieht ein Ding. Schlecht: "${sprache === 'en' ? 'It shows we care about others.' : 'Es zeigt, dass uns andere wichtig sind.'}" Gut: "${sprache === 'en' ? 'Your best friend yawns. Now *you* yawn.' : 'Deine beste Freundin gähnt. Jetzt gähnst *du.*'}"
- Das wichtigste Wort steht zwischen Sternchen, höchstens eins pro Satz.
- S = Sprecher, ein aufgeregter Freund. Z = der Zuschauer ruft dazwischen (2 bis 3 Mal, 2 bis 6 Wörter). G = sein Gedanke (höchstens 1 Mal).
- Nach Z antwortet S sofort genau darauf.
- Keine leeren Sätze ("${sprache === 'en' ? 'It is amazing.' : 'Das ist spannend.'}"), keine Emojis, keine Überschriften.${werbung ? `\n${WERBE_REGELN}` : ''}`;

const textAntwort = 'Antworte exakt so: {"zeilen":[{"wer":"S","text":"..."},{"wer":"Z","text":"..."}, ...]}';

function textPrompt(thema, hook, stoff, sprache, werbung, mitmachen) {
  return `Schreib den gesprochenen Text für ein TikTok-Video über: ${thema}
${hook ? `Vorschlag für den Anfang: ${hook}\n` : ''}
STOFF (nur diese Fakten benutzen, keine neuen erfinden):
${JSON.stringify(stoff)}

BAUPLAN:
${bauplan(werbung, mitmachen)}

${regeln(sprache, werbung)}

VORBILD zu einem anderen Thema. Genau so soll es klingen, aber übernimm keinen Satz:
${vorbildZeilen(werbung ? 'werbung' : mitmachen ? 'mitmachen' : 'thema', sprache)}

Jetzt dein Text über "${thema}"${sprache === 'en' ? ', auf Englisch' : ''}. ${textAntwort}`;
}

// Kennt weder Stoff noch Bauplan. Nur so merkt er, ob der Text allein verständlich ist.
const zuschauerPrompt = (zeilen, thema, sprache, werbung) => `Du bist 14, scrollst gelangweilt durch TikTok und weißt nichts über "${thema}". Du hörst diesen Text zum ersten Mal, Zeile für Zeile.
${zeilen.map((z, i) => `${i + 1}. ${z.text.replace(/\*/g, '')}`).join('\n')}

antwort: ${werbung ? 'Was kann das Ding, und was ist sein Nachteil?' : 'Warum ist das so? Sag den Grund mit eigenen Worten, nur mit dem, was im Text steht.'} "" wenn der Text es nicht wirklich sagt.
schwach: die 2 bis 4 schwächsten Zeilen. Eine Zeile ist schwach, wenn du sie nicht verstehst, wenn sie nichts Neues sagt, wenn sie nicht zur Zeile davor passt oder wenn niemand so redet. was = was genau stört, höchstens 12 Wörter, auf Deutsch.${sprache === 'en' ? ' "antwort" schreibst du auf Englisch.' : ''}
Sei streng, lob nichts. Antworte exakt so: {"antwort":"...","schwach":[{"nr":4,"was":"..."}]}`;

const lektorPrompt = (zeilen, maengel, thema, stoff, sprache, werbung, mitmachen) => `Du bist ein strenger Lektor für TikTok-Videos. Dieser Text über "${thema}" hat Fehler. Schreib ihn ganz neu und behebe jeden Fehler. Gute Zeilen behältst du.
FEHLER:
${maengel.map(m => `- ${m}`).join('\n')}

STOFF (nur diese Fakten benutzen):
${JSON.stringify(stoff)}

BAUPLAN:
${bauplan(werbung, mitmachen)}

${regeln(sprache, werbung)}

TEXT:
${zeilen.map((z, i) => `${i + 1}. ${ART[z.stimme] || 'S'}: ${z.text}`).join('\n')}

${textAntwort}`;

const stellePrompt = (thema, stoff, sprache, werbung) => `${werbung ? `In einem TikTok-Video über "${thema}" fragt der Zuschauer: "${sprache === 'en' ? 'Okay … what is the catch?' : 'Okay … und wo ist der Haken?'}" Schreib die ehrliche Antwort in 1 bis 2 Zeilen.
NACHTEIL: ${stoff.haken}` : `In einem TikTok-Video über "${thema}" fragt der Zuschauer: "${sprache === 'en' ? 'Okay … but why?' : 'Okay … aber warum?'}" Schreib die Antwort in 4 bis 5 Zeilen, wie zu einem Freund am Küchentisch.
Zuerst der echte Grund: ${stoff.grund}${stoff.sicher ? `\nSicher? ${stoff.sicher}` : ''}
${stoff.vergleich ? `Danach dieser Vergleich: ${stoff.vergleich}` : 'Danach, was das für den Zuschauer bedeutet.'}`}
Pro Zeile 3 bis 9 Wörter und nur ein Gedanke. Kein Fachwort. Das wichtigste Wort steht zwischen Sternchen.${sprache === 'en' ? ' Alles auf Englisch.' : ''}
Antworte exakt so: {"zeilen":[{"wer":"S","text":"..."},{"wer":"S","text":"..."}]}`;

const FRAGT = { grund: /\b(why|how come|warum|wieso|weshalb)\b/i, haken: /catch|downside|problem|haken|nachteil/i }, SCHLUSS = 3;
// Ersetzt alles zwischen der Warum-Frage und dem Schluss, die Zeile direkt vor dem Schluss bleibt stehen.
function setzeEin(szenen, neu, sprache, werbung) {
  const bis = Math.max(1, szenen.length - SCHLUSS), nr = szenen.findLastIndex((s, i) => i < bis && s.stimme === 'frage' && FRAGT[werbung ? 'haken' : 'grund'].test(s.text));
  if (nr >= 0) return [...szenen.slice(0, nr + 1), ...neu, ...szenen.slice(werbung ? nr + 2 : Math.max(nr + 1, bis))];
  const fragt = werbung ? { en: '“Okay … what is the *catch?*”', de: '„Okay … und wo ist der *Haken?*“' } : { en: '“Okay … but *why?*”', de: '„Okay … aber *warum?*“' };
  return [...szenen.slice(0, bis), saubererBeat({ text: fragt[sprache], stimme: 'frage', bild: { art: 'figur', pose: 'wundert' } }), ...neu, ...szenen.slice(bis)];
}

const bildPrompt = (szenen, sprache, werbung) => `Wähle zu jeder Zeile dieses TikTok-Textes ein Bild. Wer nur das Bild sieht, soll verstehen, worum es in der Zeile geht.
${bildKatalog()}
${werbung ? '' : 'Erklären mehrere Zeilen das Warum, zeig es dort einmal als "kette".\n'}Für Zeilen mit Z nimm immer {"art":"figur","pose":"wundert"}.

TEXT:
${szenen.map((s, nr) => `${nr}. ${ART[s.stimme] || 'S'}: ${s.text.replace(/\*/g, '')}`).join('\n')}

Zu jeder Zeile gehört noch "ding": genau 1 Emoji für das Ding, Tier oder Essen, an das man bei dieser Zeile zuerst denkt. Kein Gesicht, keine Person.
Schreib außerdem "beschreibung" (Text für den TikTok-Beitrag, 1 bis 2 Sätze${sprache === 'en' ? ', auf Englisch' : ''}, macht neugierig und verrät nicht alles${werbung ? ', kein Preis' : ''}) und 4 "hashtags", die zum Thema passen.
Antworte exakt so, für jede Nummer: {"bilder":[{"nr":0,"stimme":"laut","bild":{"art":"figur","pose":"sitzt","ort":"wohnzimmer"},"ding":"🛋️"},{"nr":1,"stimme":"laut","bild":{"art":"icon","icon":"🚪","icons":[],"effekt":"stampft"},"ding":"🚪"}, ...],"beschreibung":"...","hashtags":["#...","#..."]}`;

// KIs setzen die Kurve gern irgendwo ein. Sie passt nur, wenn der Satz von mehr oder weniger spricht.
const VERLAUF = /\b(more|less|fewer|grows?|growing|rises?|falls?|drops?|faster|slower|stronger|weaker|better|worse|increas\w*|higher|lower|mehr|weniger|wächst|steigt|sinkt|fällt|schneller|langsamer|stärker|schwächer|besser|schlechter|höher|niedriger)(?!\p{L})/iu;

// Kleine KIs betonen gern Füllwörter wie *the*. Dann bekommt das längste richtige Wort im Satz die Betonung, es steht groß im Bild.
export function betone(text) {
  const w = text.match(/\*([^*]+)\*/); if (!w || suchworte(w[1]) || /\d/.test(w[1])) return text;
  const bester = suchworte(text.replace(w[0], ' ')).split(' ').sort((a, b) => b.length - a.length)[0]; if (!bester) return text;
  return text.replace(w[0], w[1]).replace(bester, `*${bester}*`);
}

const alsSzenen = (d, sprache) => ([d?.zeilen, d, ...Object.values(d || {})].find(x => Array.isArray(x) && x[0]?.text) || []).map(z => {
  let text = kurz(z?.text, 170).replace(/^[SZG]:\s*/, ''); if (!text) return null;
  const wer = String(z.wer || 'S').trim().toUpperCase()[0], stimme = { Z: 'frage', G: 'jammern' }[wer] || (/^["“„].*["“”]$/.test(text) ? (text.includes('?') ? 'frage' : 'jammern') : 'laut'); // ganz in Anführungszeichen spricht nie der Sprecher
  if (stimme !== 'laut') { text = text.replace(/^["„“”']+|["„“”']+$/g, ''); text = sprache === 'en' ? `“${text}”` : `„${text}“`; }
  return saubererBeat({ text: betone(text), stimme, bild: stimme === 'frage' ? { art: 'figur', pose: 'wundert' } : null });
}).filter(Boolean).slice(0, 24);

// Kommt das Wichtigste wirklich im Text vor? Verglichen werden die Wortstämme.
// Wörter aus dem Thema selbst zählen nicht, die stehen sowieso überall.
const kern = (satz, thema) => { const da = stichworte(thema); return stichworte(satz).filter(w => !da.includes(w)); };
const erzaehlt = (satz, text, thema) => { const w = kern(satz, thema), t = new Set(stichworte(text)); return !w.length || w.filter(x => t.has(x)).length >= Math.min(2, w.length); };
const inhaltsMaengel = (szenen, stoff, werbung, thema) => {
  const text = szenen.map(s => s.text).join(' '), muss = werbung ? stoff.haken : stoff.grund; if (!muss) return [];
  if (stoff.sicher && !VORSICHTIG.test(text)) return ['Der Grund ist nur eine Vermutung, der Text sagt ihn als Tatsache. Schreib "scientists think" oder "Forscher vermuten".'];
  if (erzaehlt(muss, text, thema)) {
    if (werbung) return [];
    const warum = szenen.findLastIndex((s, i) => i > 3 && s.stimme === 'frage' && FRAGT.grund.test(s.text)), n = szenen.length - SCHLUSS - warum - 1;
    return warum < 0 ? ['Punkt 5 fehlt: Nach den Fakten ruft Z "aber warum?", und S erklärt es ihm in vier Zeilen.'] : n < 3 ? [`Nach "aber warum?" kommen nur ${Math.max(0, n)} Zeilen Erklärung. Es müssen vier sein: erst der Grund, dann der Vergleich.`] : [];
  }
  return [werbung ? `Der ehrliche Nachteil fehlt. Er muss vorkommen: "${muss}"` : `Der echte Grund fehlt. Nach der Frage "aber warum?" muss er vorkommen: "${muss}"`];
};
const maengelVon = (szenen, sprache, werbung, stoff, thema) => [...zweiteGruende(szenen, stoff, thema).map(nr => `Zeile ${nr + 1} nennt einen zweiten Grund. Im ganzen Text gibt es nur diesen einen: "${stoff.grund}"`), ...inhaltsMaengel(szenen, stoff, werbung, thema), ...gesamtMaengel(szenen, sprache, werbung), ...textMaengel(szenen, sprache, werbung).map(m => `Zeile ${m.nr + 1}: ${m.was}`)];

// Vermutungen darf der Text nicht als Tatsache verkaufen.
const UNSICHER = /\b(may|might|could|theor\w*|suggest\w*|hypothes\w*|believed|thought to|possibl\w*|probabl\w*|vermut\w*|könnte\w*|wahrscheinlich|möglich\w*|hinweis\w*)/i, VORSICHTIG = /\b(think|thinks|may|might|could|maybe|probably|believe|seems?|guess|glauben|vermut\w*|vielleicht|wahrscheinlich|könnte\w*|wohl|denken)\b/i;
// „X ist eine Art von Y“ erklärt nichts.
const DEFINITION = /\b(is|are) (also )?(considered|known|called|described|defined)|\b(is|are) (a|an) (\w+ ){0,3}(type|form|kind|phenomenon|term|example) |(ist|sind|wird|gilt|gelten) .{0,30}(eine? (art|form) (von|der)|bezeichnet|phänomen|genannt)/i;
// Nur was belegt ist, darf in den Text. Der Beleg selbst muss danach nicht mehr mitgeschickt werden.
function nurBelegtes(roh, quellen) {
  const satz = x => (x && typeof x === 'object' && kurz(x.text, 300) && belegt(x.beleg, quellen) ? kurz(x.text, 300) : ''), text = x => (typeof x === 'string' ? kurz(x, 240) : '');
  const grund = satz(roh.grund);
  return { grund: DEFINITION.test(grund) ? '' : grund, fakten: (Array.isArray(roh.fakten) ? roh.fakten : []).map(satz).filter(Boolean).slice(0, 5), haken: satz(roh.haken), moment: (Array.isArray(roh.moment) ? roh.moment : [roh.moment]).map(text).filter(Boolean).slice(0, 4), gegenteil: satz(roh.gegenteil), vergleich: text(roh.vergleich), mitmachen: text(roh.mitmachen), tipp: satz(roh.tipp) };
}
// „Lös ein Puzzle“ geht nicht beim Zuschauen. Als Einstieg taugt nur, was man in einer Sekunde kann.
const SOFORT = /^(now )?(look|feel|close|touch|hold|listen|think of|hum|say|blink|swallow|breathe|press|rub|raise|point)\b|^(schau|fühl|schließ|berühr|fass|halt|hör|denk an|summ|sag|blinzel|schluck|atme|drück|reib|heb|zeig)/i;
const ohneLeeres = ({ verworfen, thema, ...o }) => Object.fromEntries(Object.entries(o).filter(([, v]) => v?.length));

// Ein zweiter Grund daneben verwirrt mehr, als er erklärt. Fakten, die eine andere Ursache nennen, kommen gar nicht erst in den Auftrag,
// und der Bot merkt sie sich, um sie im fertigen Text wiederzuerkennen.
const URSACHE = /\b(because|caus\w*|due to|reason|helps?|makes?|leads?|so that|triggers?|keeps?|serves?|increas\w*|reduc\w*|cools?|weil|wegen|grund|ursache|hilft|helfen|macht|führt|sorgt|löst|dient|damit|erhöh\w*|senkt|kühl\w*)\b/i;
const verwandt = (a, b) => stichworte(a).filter(w => stichworte(b).includes(w)).length;
function nurEinGrund(stoff, grund, neu, kurzform) {
  const passt = x => !URSACHE.test(x) || kern(x, stoff.thema).some(w => kern(grund, stoff.thema).includes(w)), alt = stoff.grund && !kern(stoff.grund, stoff.thema).some(w => kern(grund, stoff.thema).includes(w)) ? stoff.grund : '';
  const alle = [...neu.fakten, ...stoff.fakten].filter((x, i, a) => a.findIndex(y => verwandt(x, y) >= 0.7 * stichworte(x).length) === i);
  stoff.verworfen = [alt, ...alle.filter(x => !passt(x))].filter(Boolean); stoff.fakten = alle.filter(passt).slice(0, 5);
  if (neu.vergleich) stoff.vergleich = neu.vergleich; else if (alt) stoff.vergleich = ''; // der alte Vergleich gehörte zum alten Grund
  if (alt) stoff.mitmachen = '';
  const w = kurzform.split(/\s+/).length; stoff.kurz = w > 1 && w < 8 ? kurzform : '';
}
// Nummern der Zeilen, in denen ein verworfener Grund steht.
const zweiteGruende = (szenen, stoff, thema) => {
  const gut = new Set(stichworte(`${stoff.grund} ${stoff.vergleich} ${stoff.fakten.join(' ')} ${stoff.moment.join(' ')} ${thema}`));
  return (stoff.verworfen || []).length ? szenen.flatMap((s, nr) => (s.stimme !== 'frage' && stoff.verworfen.some(v => { const w = new Set(stichworte(v).filter(x => !gut.has(x))), n = stichworte(s.text).filter(x => w.has(x)).length; return n > 1 || (n && URSACHE.test(s.text)); }) ? [nr] : [])) : [];
};

// Gibt { szenen, beschreibung, hashtags, anbieter, modell, ohneGrund } zurück. Die Fakten prüft danach skript.js mit einer zweiten KI.
// mehrQuellen: sucht noch einmal gezielt nach dem Grund, wenn er in den ersten Quellen fehlt.
// Beim zweiten Versuch oder „Anderen Text schreiben“ muss der Bot nicht alles neu lesen. Das spart 2 Anfragen.
const gemerkt = new Map();
export async function schreibePower(einstellungen, { thema, idee, hook, quellen, suchbegriff = '', zeichen, sprache, werbung = false, mindestens, mehrQuellen = null }, melde) {
  const system = { role: 'system', content: SYSTEM[sprache] }, frage = (text, mehr) => frageKI(einstellungen, [system, { role: 'user', content: text }], mehr);
  const arten = werbung ? ['handgriff', 'haken'] : ['grund', 'versuch'], wonach = `${thema} ${suchbegriff}`, muss = werbung ? 'haken' : 'grund';
  melde('KI sucht das Spannendste aus den Quellen …');
  const merker = `${sprache}|${werbung}|${thema}`; let stoff = gemerkt.get(merker);
  if (!stoff) {
    const roh = (await frage(stoffPrompt(thema, idee, besteStellen(quellen, wonach, zeichen, sprache, arten), werbung), { temperatur: 0.2 })).daten || {};
    stoff = { ...nurBelegtes(roh, quellen), thema };
    let beleg = kurz(roh[muss]?.beleg, 400);
    // Der Grund ist das Herz vom Video, darum prüft ihn die KI immer noch einmal allein. Sonst erklärt sie gern etwas Ähnliches statt der Frage.
    for (let versuch = 0; versuch < 2 && (!stoff[muss] || (!werbung && !versuch)); versuch++) {
      melde(werbung ? 'Suche noch einen ehrlichen Nachteil …' : versuch ? 'Der echte Grund fehlt noch, suche gezielt danach …' : 'KI prüft, ob der Grund wirklich die Frage beantwortet …');
      try {
        if (versuch && mehrQuellen) quellen.push(...await mehrQuellen()); else if (versuch) break;
        const d = (await frage(nachfassPrompt(thema, besteStellen(quellen, wonach, zeichen * 0.6, sprache, werbung ? [muss] : ['grund', 'versuch']), sprache, werbung, stoff[muss]), { temperatur: 0.2, start: 1 })).daten, text = kurz(d?.text, 300);
        if (text && belegt(d.beleg, quellen) && !DEFINITION.test(text)) {
          if (!werbung) nurEinGrund(stoff, text, nurBelegtes(d, quellen), textMaengel([{ text: 'x' }, { text: kurz(d.kurz, 60) }], sprache).length ? '' : kurz(d.kurz, 60));
          stoff[muss] = text; beleg = kurz(d.beleg, 400);
        }
      } catch (e) { melde(`Nachsuche übersprungen: ${e.message}`); }
    }
    if (!werbung && stoff.grund && UNSICHER.test(`${stoff.grund} ${beleg}`)) stoff.sicher = 'Nein, nur eine Vermutung. Sag das im Text ("scientists think" oder "Forscher vermuten").';
    if (stoff[muss]) gemerkt.set(merker, stoff); if (gemerkt.size > 5) gemerkt.delete(gemerkt.keys().next().value);
  }
  const ohneGrund = !werbung && !stoff.grund; if (ohneGrund) stoff.grund = sprache === 'en' ? 'Nobody knows the exact reason yet.' : 'Den genauen Grund kennt noch niemand sicher.';
  const mitmachen = !werbung && SOFORT.test(stoff.mitmachen) && !/\b(when|while|if|next time|wenn|falls|beim)\b/i.test(stoff.mitmachen) && [...thema].reduce((n, c) => n + c.codePointAt(0), 0) % 2 === 0, fuerText = ohneLeeres(stoff);
  melde(werbung ? 'KI schreibt den Werbetext …' : 'KI schreibt das Drehbuch …');
  let szenen = [], r = null;
  for (let versuch = 0; versuch < 2 && szenen.length < mindestens; versuch++) {
    r = await frage(textPrompt(thema, hook, fuerText, sprache, werbung, mitmachen), { temperatur: 0.8, start: versuch });
    szenen = alsSzenen(r.daten, sprache);
  }
  if (szenen.length < mindestens) throw new Error('Die KI hat keinen brauchbaren Text geliefert. Bitte noch einmal versuchen.');

  // Hat der Entwurf schon viele messbare Fehler, wird er sowieso neu geschrieben. Dann spart sich der Bot den Testzuschauer.
  let kritik = [];
  if (maengelVon(szenen, sprache, werbung, stoff, thema).length < 5) try {
    melde('Ein strenger Testzuschauer hört den Text zum ersten Mal …');
    const d = (await frage(zuschauerPrompt(szenen, thema, sprache, werbung), { temperatur: 0.3, nichtModell: r.modell, start: 1 })).daten || {}, antwort = kurz(d.antwort, 200);
    kritik = (Array.isArray(d.schwach) ? d.schwach : []).filter(x => szenen[+x?.nr - 1] && kurz(x.was, 120)).slice(0, 4)
      .map(x => `Zeile ${+x.nr}: ${stichworte(x.was).every(w => stichworte(szenen[+x.nr - 1].text).includes(w)) ? 'langweilt oder klingt unnatürlich' : kurz(x.was, 120)}`);
    if (stoff[muss] && (antwort.length < 8 || !kern(antwort, thema).some(w => stichworte(`${stoff[muss]} ${stoff.vergleich}`).includes(w)))) kritik.unshift(`Der Zuschauer hat ${werbung ? 'den Nachteil' : 'den Grund'} nicht verstanden. Richtig ist: "${stoff[muss]}" Sag es klarer.`);
  } catch (e) { melde(`Testzuschauer übersprungen: ${e.message}`); }

  // Der neue Text ersetzt den alten nur, wenn er nicht mehr messbare Fehler hat.
  for (let runde = 0; runde < 2; runde++) {
    const maengel = maengelVon(szenen, sprache, werbung, stoff, thema), alle = [...(runde ? [] : kritik), ...maengel]; if (alle.length < 1 + 3 * runde) break;
    melde(`Der Entwurf hat ${alle.length} Schwächen, die KI schreibt ihn neu …`);
    try {
      const neu = alsSzenen((await frage(lektorPrompt(szenen, alle, thema, fuerText, sprache, werbung, mitmachen), { temperatur: 0.7, nichtModell: r.modell, start: runde + 1 })).daten, sprache), n = maengelVon(neu, sprache, werbung, stoff, thema).length;
      if (neu.length >= mindestens && (n < maengel.length || (!runde && n === maengel.length))) szenen = neu;
    } catch (e) { melde(`Überarbeitung übersprungen: ${e.message}`); break; }
  }

  // Kleine KIs erzählen oft nur den Vergleich und vergessen den Grund. Dann schreibt die KI genau diese Stelle noch einmal, und nur die.
  if (inhaltsMaengel(szenen, stoff, werbung, thema).length) {
    melde(werbung ? 'Der ehrliche Nachteil fehlt noch …' : 'Die Erklärung ist zu dünn, die KI schreibt sie neu …');
    try {
      const neu = alsSzenen((await frage(stellePrompt(thema, stoff, sprache, werbung), { temperatur: 0.5, start: 1 })).daten, sprache).filter(s => s.stimme !== 'frage').slice(0, werbung ? 2 : 5);
      const mit = neu.length ? setzeEin(szenen, neu, sprache, werbung) : szenen;
      if (!inhaltsMaengel(mit, stoff, werbung, thema).length) szenen = mit;
    } catch (e) { melde(`Übersprungen: ${e.message}`); }
  }

  // Was jetzt noch vom zweiten Grund übrig ist, nimmt der Bot selbst heraus: Die erste Stelle bekommt den richtigen Grund, die anderen fallen weg.
  if (!werbung) {
    const falsch = zweiteGruende(szenen, stoff, thema);
    szenen = szenen.flatMap((s, nr) => (!falsch.includes(nr) ? [s] : nr === falsch[0] && stoff.kurz && !szenen.slice(0, -3).some(x => verwandt(stoff.kurz, x.text) >= stichworte(stoff.kurz).length) ? [saubererBeat({ text: `${stoff.kurz.replace(/[.!]*$/, '')}!`, bild: null })] : [])).filter(Boolean);
  }
  const baue = (text, stimme) => alsSzenen({ zeilen: [{ wer: ART[stimme] || 'S', text }] }, sprache)[0], fehler = x => maengelVon(x, sprache, werbung, stoff, thema).length;
  // Jetzt stimmt der Inhalt. Erst danach wird der Text lustig, sonst schleifen die Prüfungen die Pointen wieder ab.
  try {
    const f = await feinschliff({ szenen, stoff, thema, sprache, werbung, modell: r.modell, frage, baue, fehler }, melde);
    if (f.szenen.length >= mindestens) szenen = f.szenen;
  } catch (e) { melde(`Feinschliff übersprungen: ${e.message}`); }
  if (!werbung && !ohneGrund) try { const f = await sperre({ szenen, stoff, thema, sprache, modell: r.modell, frage, baue, fehler }, melde); if (f.szenen.length >= mindestens) szenen = f.szenen; } catch (e) { melde(`Prüfung übersprungen: ${e.message}`); }
  // Zwei Zwischenrufe direkt hintereinander: Es bleibt der mit dem „warum“.
  szenen = szenen.filter((s, i, a) => { const nah = [a[i - 1], a[i + 1]].map(x => x?.stimme === 'frage'), w = x => FRAGT.grund.test(x.text); return s.stimme !== 'frage' || !(nah[0] && !(w(s) && !w(a[i - 1])) || nah[1] && w(a[i + 1]) && !w(s)); });

  melde('KI wählt passende Bilder …');
  let extra = {};
  try {
    extra = (await frage(bildPrompt(szenen, sprache, werbung), { temperatur: 0.4 })).daten || {};
    const je = new Map((Array.isArray(extra.bilder) ? extra.bilder : []).map(b => [+b?.nr, b]));
    szenen = szenen.map((s, nr) => { const b = je.get(nr); return b?.bild && s.stimme !== 'frage' ? saubererBeat({ text: s.text, stimme: s.stimme === 'jammern' || b.stimme === 'frage' || b.stimme === 'jammern' ? s.stimme : b.stimme, bild: b.bild.art === 'kurve' && !VERLAUF.test(s.text) ? { art: 'figur', pose: 'zeigt' } : b.bild }) : s; });
  } catch (e) { melde(`Bildauswahl übersprungen: ${e.message}`); }
  return { szenen: mitDingen(schlauereBilder(szenen, sprache), new Map((Array.isArray(extra.bilder) ? extra.bilder : []).map(b => [+b?.nr, b?.ding]))), beschreibung: extra.beschreibung, hashtags: extra.hashtags, anbieter: r.anbieter, modell: r.modell, ohneGrund };
}

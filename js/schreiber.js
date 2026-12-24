// Schreibt den gesprochenen Text in kleinen Schritten: Stoff aus den Quellen holen, Text schreiben, streng überarbeiten, Bilder dazu wählen.
// In einem einzigen großen Auftrag vergessen Gratis-KIs die Hälfte der Regeln und schreiben wie im Schulbuch.
import { frageKI } from './ki.js';
import { VORBILD } from './vorbild.js';
import { WERBE_REGELN, quellenText, bildKatalog, saubererBeat, textMaengel, gesamtMaengel } from './skript.js';

// Kurz und ohne Liste von Feldnamen: Sonst füllen kleine KIs irgendwelche Felder aus, statt den Text zu schreiben.
const SYSTEM = {
  de: 'Du bist der beste Autor für kurze TikTok-Videos. Du schreibst einfaches, gesprochenes, fehlerfreies Deutsch und duzt die Zuschauer. Du antwortest nur mit JSON in genau dem Format, das am Ende steht. Du erfindest keine Fakten und keine Zahlen. Keine Gesundheits-, Finanz- oder Rechtstipps, keine echten Personen, keine Marken.',
  en: 'You are the best writer of short TikTok videos. The instructions are in German, but every text for viewers is in simple, natural, spoken American English. You answer only with JSON in exactly the format shown at the end. You never invent facts or numbers. No health, financial or legal advice, no real people, no brands.',
};

const ART = { laut: 'S', leise: 'S', frage: 'Z', jammern: 'G' };
const vorbildZeilen = (art, sprache) => VORBILD[art][sprache].split('\n').map(z => { const [stimme, , text] = z.split(' | '); return `${ART[stimme]}: ${text}`; }).join('\n');
const kurz = (x, max) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

function stoffPrompt(thema, idee, quellen, zeichen, werbung) {
  return `Du sammelst Stoff für ein kurzes TikTok-Video über: ${thema}
${idee ? `Idee: ${idee}\n` : ''}Lies die Quellen und such heraus, was man SEHEN oder sofort nachmachen kann. Wörter, die ein Zehnjähriger kennt, keine Einleitung.
moment: ${werbung ? 'der nervige Moment, den genau dieses Produkt löst' : 'ein Moment aus dem Alltag, in dem das Thema dem Zuschauer passiert'}. 3 kurze Sätze mit "du": wo bist du, was tust du, was passiert dann?
gegenteil: was fast jeder glaubt, das aber nicht stimmt oder nur halb stimmt. "" wenn die Quellen dazu nichts sagen.
fakten: ${werbung ? 'die 4 wichtigsten Eigenschaften und Handgriffe: was macht man damit, was passiert dann?' : 'die 4 erstaunlichsten Fakten, am liebsten Versuche: wer hat was gemacht, und was kam heraus?'} Je 1 einfacher Satz. Nur was wirklich in den Quellen steht.
${werbung ? 'haken: ein ehrlicher Nachteil oder etwas, worauf man achten muss, laut Quellen (zum Beispiel: muss geladen werden, wird heiß, passt nicht für alles).' : 'vergleich: erklärt das Warum mit einem Gegenstand, den jeder zu Hause hat.\ntipp: was der Zuschauer jetzt gleich ausprobieren kann.'}
Antworte exakt so: {"moment":["...","...","..."],"gegenteil":"...","fakten":["...","...","...","..."],${werbung ? '"haken":"..."' : '"vergleich":"...","tipp":"..."'}}

QUELLEN:
${quellenText(quellen, zeichen)}`;
}

const bauplan = werbung => (werbung ? `1. Drei bis vier Zeilen: der nervige Moment. Das Produkt kommt noch nicht vor. Die erste Zeile hat höchstens 7 Wörter.
2. Eine Zeile G: der genervte Gedanke.
3. S zeigt das Ding. Z fragt ungläubig. S antwortet ihm direkt.
4. Zwei bis drei Zeilen: was man damit macht und was dann passiert.
5. Z fragt nach dem Haken. S antwortet ehrlich.
6. Der nervige Moment vom Anfang, jetzt gelöst.
7. Eine leichte Frage für die Kommentare. Danach: Der Link ist hier im Video.
Zusammen 13 bis 16 Zeilen.` : `1. Drei bis vier Zeilen: der Moment aus dem Alltag, Schritt für Schritt, bis etwas Komisches passiert. Die erste Zeile hat höchstens 7 Wörter.
2. Eine Zeile G: was der Zuschauer dabei denkt.
3. S sagt den verrückten Grund in höchstens 5 Wörtern. Z glaubt es nicht. S antwortet ihm direkt.
4. Vier bis fünf Zeilen: der beste Fakt als kleine Geschichte. Wer hat was gemacht? Was kam heraus?
5. Z fragt: aber warum?
6. Drei Zeilen: das Warum mit dem Vergleich. Kein Fachwort.
7. Eine Zeile zum Ausprobieren, eine Zeile, die Mut macht oder zum Lachen bringt.
8. Eine leichte Frage für die Kommentare. Danach die Bitte, das jemandem zu schicken, zu dem es passt.
Zusammen 17 bis 20 Zeilen.`);

const regeln = (sprache, werbung) => `So wird geschrieben:
- 2 bis 9 Wörter pro Zeile. Wörter, die ein Zehnjähriger kennt.
- In jeder Zeile tut jemand etwas, oder man sieht ein Ding. Schlecht: "${sprache === 'en' ? 'It shows we care about others.' : 'Es zeigt, dass uns andere wichtig sind.'}" Gut: "${sprache === 'en' ? 'Your best friend yawns. Now *you* yawn.' : 'Deine beste Freundin gähnt. Jetzt gähnst *du.*'}"
- Das wichtigste Wort steht zwischen Sternchen, höchstens eins pro Satz.
- S = Sprecher, ein aufgeregter Freund. Z = der Zuschauer ruft dazwischen (2 bis 3 Mal, 2 bis 6 Wörter). G = sein Gedanke (höchstens 1 Mal).
- Nach Z antwortet S sofort genau darauf.
- Keine leeren Sätze ("${sprache === 'en' ? 'It is amazing.' : 'Das ist spannend.'}"), keine Emojis, keine Überschriften.${werbung ? `\n${WERBE_REGELN}` : ''}`;

const textAntwort = 'Antworte exakt so: {"zeilen":[{"wer":"S","text":"..."},{"wer":"Z","text":"..."}, ...]}';

function textPrompt(thema, hook, stoff, sprache, werbung) {
  return `Schreib den gesprochenen Text für ein TikTok-Video über: ${thema}
${hook ? `Vorschlag für den Anfang: ${hook}\n` : ''}
STOFF (nur diese Fakten benutzen, keine neuen erfinden):
${JSON.stringify(stoff)}

BAUPLAN:
${bauplan(werbung)}

${regeln(sprache, werbung)}

VORBILD zu einem anderen Thema. Genau so soll es klingen, aber übernimm keinen Satz:
${vorbildZeilen(werbung ? 'werbung' : 'thema', sprache)}

Jetzt dein Text über "${thema}"${sprache === 'en' ? ', auf Englisch' : ''}. ${textAntwort}`;
}

const lektorPrompt = (zeilen, maengel, thema, stoff, sprache, werbung) => `Du bist ein strenger Lektor für TikTok-Videos. Dieser Text über "${thema}" hat Fehler. Schreib ihn ganz neu und behebe jeden Fehler. Gute Zeilen behältst du.
FEHLER:
${maengel.map(m => `- ${m}`).join('\n')}

STOFF (nur diese Fakten benutzen):
${JSON.stringify(stoff)}

BAUPLAN:
${bauplan(werbung)}

${regeln(sprache, werbung)}

TEXT:
${zeilen.map((z, i) => `${i + 1}. ${ART[z.stimme] || 'S'}: ${z.text}`).join('\n')}

${textAntwort}`;

const bildPrompt = (szenen, sprache, werbung) => `Wähle zu jeder Zeile dieses TikTok-Textes ein Bild. Wer nur das Bild sieht, soll verstehen, worum es in der Zeile geht.
${bildKatalog()}
Für Zeilen mit Z nimm immer {"art":"figur","pose":"wundert"}.

TEXT:
${szenen.map((s, nr) => `${nr}. ${ART[s.stimme] || 'S'}: ${s.text.replace(/\*/g, '')}`).join('\n')}

Schreib außerdem "beschreibung" (Text für den TikTok-Beitrag, 1 bis 2 Sätze${sprache === 'en' ? ', auf Englisch' : ''}, macht neugierig und verrät nicht alles${werbung ? ', kein Preis' : ''}) und 4 "hashtags", die zum Thema passen.
Antworte exakt so, für jede Nummer: {"bilder":[{"nr":0,"stimme":"laut","bild":{"art":"figur","pose":"sitzt","ort":"wohnzimmer"}},{"nr":1,"stimme":"laut","bild":{"art":"icon","icon":"🚪","icons":[],"effekt":"stampft"}}, ...],"beschreibung":"...","hashtags":["#...","#..."]}`;

// KIs setzen die Kurve gern irgendwo ein. Sie passt nur, wenn der Satz von mehr oder weniger spricht.
const VERLAUF = /\b(more|less|fewer|grows?|growing|rises?|falls?|drops?|faster|slower|stronger|weaker|better|worse|increas\w*|higher|lower|mehr|weniger|wächst|steigt|sinkt|fällt|schneller|langsamer|stärker|schwächer|besser|schlechter|höher|niedriger)(?!\p{L})/iu;

const alsSzenen = (d, sprache) => ([d?.zeilen, d, ...Object.values(d || {})].find(x => Array.isArray(x) && x[0]?.text) || []).map(z => {
  let text = kurz(z?.text, 170).replace(/^[SZG]:\s*/, ''); if (!text) return null;
  const wer = String(z.wer || 'S').trim().toUpperCase()[0], stimme = { Z: 'frage', G: 'jammern' }[wer] || (/^["“„].*["“”]$/.test(text) ? 'frage' : 'laut'); // ganz in Anführungszeichen spricht nie der Sprecher
  if (stimme !== 'laut') { text = text.replace(/^["„“”']+|["„“”']+$/g, ''); text = sprache === 'en' ? `“${text}”` : `„${text}“`; }
  return saubererBeat({ text, stimme, bild: stimme === 'frage' ? { art: 'figur', pose: 'wundert' } : null });
}).filter(Boolean).slice(0, 24);

const maengelVon = (szenen, sprache, werbung) => [...gesamtMaengel(szenen, sprache, werbung), ...textMaengel(szenen, sprache, werbung).map(m => `Zeile ${m.nr + 1}: ${m.was}`)];

// Gibt { szenen, beschreibung, hashtags, anbieter, modell } zurück. Die Fakten prüft danach skript.js mit einer zweiten KI.
export async function schreibePower(einstellungen, { thema, idee, hook, quellen, zeichen, sprache, werbung = false, mindestens }, melde) {
  const system = { role: 'system', content: SYSTEM[sprache] }, frage = (text, mehr) => frageKI(einstellungen, [system, { role: 'user', content: text }], mehr);
  melde('KI sucht das Spannendste aus den Quellen …');
  const stoff = (await frage(stoffPrompt(thema, idee, quellen, zeichen, werbung), { temperatur: 0.3 })).daten || {};
  melde(werbung ? 'KI schreibt den Werbetext …' : 'KI schreibt das Drehbuch …');
  let szenen = [], r = null;
  for (let versuch = 0; versuch < 2 && szenen.length < mindestens; versuch++) {
    r = await frage(textPrompt(thema, hook, stoff, sprache, werbung), { temperatur: 0.8, start: versuch });
    szenen = alsSzenen(r.daten, sprache);
  }
  if (szenen.length < mindestens) throw new Error('Die KI hat keinen brauchbaren Text geliefert. Bitte noch einmal versuchen.');

  // Der neue Text ersetzt den alten nur, wenn er wirklich weniger Fehler hat.
  for (let runde = 0; runde < 2; runde++) {
    const maengel = maengelVon(szenen, sprache, werbung); if (maengel.length < 2 + runde) break;
    melde(`Der Entwurf hat ${maengel.length} Schwächen, die KI schreibt ihn neu …`);
    try {
      const neu = alsSzenen((await frage(lektorPrompt(szenen, maengel, thema, stoff, sprache, werbung), { temperatur: 0.7, nichtModell: r.modell, start: runde + 1 })).daten, sprache);
      if (neu.length >= mindestens && maengelVon(neu, sprache, werbung).length < maengel.length) szenen = neu;
    } catch (e) { melde(`Überarbeitung übersprungen: ${e.message}`); break; }
  }

  melde('KI wählt passende Bilder …');
  let extra = {};
  try {
    extra = (await frage(bildPrompt(szenen, sprache, werbung), { temperatur: 0.4 })).daten || {};
    const je = new Map((Array.isArray(extra.bilder) ? extra.bilder : []).map(b => [+b?.nr, b]));
    szenen = szenen.map((s, nr) => { const b = je.get(nr); return b?.bild && s.stimme !== 'frage' ? saubererBeat({ text: s.text, stimme: s.stimme === 'jammern' || b.stimme === 'frage' || b.stimme === 'jammern' ? s.stimme : b.stimme, bild: b.bild.art === 'kurve' && !VERLAUF.test(s.text) ? { art: 'figur', pose: 'zeigt' } : b.bild }) : s; });
  } catch (e) { melde(`Bildauswahl übersprungen: ${e.message}`); }
  return { szenen, beschreibung: extra.beschreibung, hashtags: extra.hashtags, anbieter: r.anbieter, modell: r.modell };
}

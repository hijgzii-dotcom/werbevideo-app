// Claude schreibt den Videotext: Die App gibt den fertigen Auftrag mit, der Nutzer bringt die Antwort zurück.
// Eine App darf das Claude-Abo eines Nutzers nicht selbst benutzen, darum gehen Hin- und Rückweg über die Zwischenablage.
import { VORBILD } from './vorbild.js';
import { ORT_NAMEN } from './orte.js';
import { saubererBeat, istEmoji } from './skript.js';
import { TATEN2 } from './taten2.js';
import { ROLLEN_NAMEN } from './leute.js';

const POSEN = `steht, geht, rennt, sitzt, schlaeft, denkt, zeigt, handy, erschrickt, muede, jubelt, schreit, wundert, erklaert, zuckt, fluestert, daumen, tippt, wischt, kocht, putzt (Zähne), oeffnet (Tür), liest, traegt, sucht, lauscht, telefoniert, friert, schwitzt, weint, lacht, niest, gaehnt, ${Object.keys(TATEN2).join(', ')}`;
const MINDESTENS = 9;

export function auftrag(thema, sprache) {
  const de = sprache === 'de';
  return `Schreib den Text für ein TikTok-Erklärvideo von 35 bis 45 Sekunden. Eine App baut daraus automatisch ein Zeichentrickvideo.
${thema ? `THEMA: ${thema}` : 'THEMA: Such selbst eins aus: ein kleines Rätsel aus dem Alltag, das fast jeder kennt und kaum jemand erklären kann.'}
SPRACHE DES VIDEOS: ${de ? 'Deutsch' : 'Englisch, wie Amerikaner reden'}

ZUERST: Such im Internet nach dem echten Grund. Nimm nur, was in einer guten Quelle steht. Ist es nur eine Vermutung, muss der Text das sagen. Findest du nichts Sicheres, schreib das ehrlich, statt etwas zu erfinden.

SO KLINGT DER TEXT:
- Wie ein Freund am Küchentisch, nie wie Werbung oder Schule. Kurze, einfache Wörter.
- Anfang: ein genauer Moment, den der Zuschauer selbst kennt. Höchstens 7 Wörter im ersten Satz.
- 2 bis 3 Zwischenrufe vom Zuschauer in Anführungszeichen (stimme "frage"). Die nächste Zeile antwortet ihm direkt.
- Genau ein Grund, erklärt mit einem Bild aus dem Alltag, und der stärkste Beleg dazu.
- 1 bis 2 echte Witze: überraschend, aus der Szene heraus, nie erklärt.
- Zum Schluss nur eine einzige Bitte (Kommentar oder Weiterschicken). Die letzte Zeile führt so zum ersten Satz zurück, dass das Video von vorn weiterlaufen kann.
- 15 bis 18 Zeilen, zusammen 85 bis 110 Wörter (zähl nach, mehr wird zu lang), höchstens 12 Wörter je Zeile. Keine Marken, keine echten Personen.
- Die App lost aus, ob die Hauptfigur eine Frau oder ein Mann ist. Nenn sie darum nie er, sie, Typ oder Mädchen.
- Das wichtigste Wort jeder Zeile steht zwischen *Sternchen*.

JEDE ZEILE: stimme | bild | text
stimme: laut (normal), staunt, leise (Geheimnis, höchstens einmal), frage (Zuschauer ruft dazwischen), jammern (Gedanke der Hauptfigur)
bild, genau so geschrieben:
- Person geht, kueche   (Haltung: ${POSEN}; danach der Ort: ${ORT_NAMEN.join(', ')})
- Person haelt 🔑, kueche   (genau 1 Emoji in der Hand, genauso: isst 🍕 und trinkt ☕)
- Person koenig lacht, burg   (jemand anderes als du: ${ROLLEN_NAMEN.join(', ')})
- Gruppe forscher untersucht, labor   (viele Leute auf einmal, „freund“ für normale Leute)
- Tier 🐙 schwimmt, unterwasser   (steht, laeuft, springt, schwimmt, fliegt, faellt, schlaeft, frisst, laut, versteckt)
- Gedanke 🍩   (die Person stellt sich etwas vor)
- Uhr   (Zeit vergeht)
- Symbol 🚪   (genau das Ding aus dem Satz; "Symbol nein 🚪" streicht es durch)
- Ablauf 👀 🧠 🗑️   (2 bis 3 Emojis, erst das eine, dann das andere)
- Gegen 🐘 > 🐜   (Zeichen: < > = ≠ vs)
- Zahl 70 %   (nur wenn der Satz diese Zahl sagt)
- Farbtafeln   (nur bei genau 3 ganz kurzen Sätzen)
Die Person ist in mehr als der Hälfte der Zeilen zu sehen und tut, was der Satz sagt, am besten eine echte Handlung statt nur zeigen. Der Ort bleibt gleich, solange die Szene dort spielt. Nie zweimal hintereinander das gleiche Bild.

BEISPIEL FÜR TON UND FORMAT (nicht abschreiben):
${VORBILD.thema[sprache].split('\n').slice(0, 11).join('\n')}

Lies den Text vor der Antwort einmal laut im Kopf. Streich jede Zeile, bei der man weiterwischen würde. Antworte nur mit einem Codeblock, genau in dieser Form:
\`\`\`
THEMA: ${de ? 'die Frage in einem Satz' : 'die Frage in einem Satz, auf Englisch'}
SPRACHE: ${sprache}
TEXT:
stimme | bild | text
BESCHREIBUNG: 1 bis 2 Sätze für den TikTok-Beitrag, in der Sprache des Videos
HASHTAGS: #... #... #...
QUELLEN:
Titel | https://...
\`\`\``;
}

// Alles, was nicht aus der App kommt, geht über https: In der Android-App öffnet sich damit der Browser oder die Claude-App.
export const claudeLink = text => `https://claude.ai/new?q=${encodeURIComponent(text)}`;

const emojis = t => [...new Intl.Segmenter('de', { granularity: 'grapheme' }).segment(t)].map(x => x.segment).filter(istEmoji);
function leseBild(t) {
  const [art, ...rest] = t.trim().split(/\s+/), alles = rest.join(' '), e = emojis(alles);
  switch (art.toLowerCase().replace(/[^a-zäöü]/g, '')) {
    case 'person': case 'gruppe': case 'tier': {
      const [haltung = '', ort = ''] = alles.split(','), wort = x => x.toLowerCase().replace(/ä/g, 'ae').replace(/ü/g, 'ue').replace(/ö/g, 'oe').replace(/ß/g, 'ss').replace(/[^a-z]/g, '');
      const teile = haltung.replace(/[^\p{L}\s]/gu, ' ').trim().split(/\s+/).map(wort), rolle = ROLLEN_NAMEN.includes(teile[0]) ? teile.shift() : null;
      if (/^gruppe/i.test(art)) return { art: 'gruppe', rolle: rolle || 'freund', pose: teile[0], ort: wort(ort) };
      if (/^tier/i.test(art)) return { art: 'tier', icon: e[0], tut: teile[0], ort: wort(ort) };
      return { art: 'figur', pose: teile[0] || 'steht', ...(rolle ? { rolle } : {}), ort: wort(ort), ...(e.length ? { haelt: e[0] } : {}) };
    }
    case 'gedanke': return { art: 'gedanke', icon: e[0], icons: e.slice(1, 3) };
    case 'uhr': return { art: 'uhr' };
    case 'ablauf': return { art: 'kette', icons: e };
    case 'gegen': return { art: 'gegen', icon: e[0], icon2: e[1], zeichen: alles.match(/[<>=≠]/)?.[0] || 'vs' };
    case 'zahl': { const z = alles.match(/(\d[\d.,]*)\s*(.*)/); return z && { art: 'zahl', wert: z[1], einheit: z[2] }; }
    case 'farbtafeln': return { art: 'tafeln' };
    default: return e.length ? { art: 'icon', icon: e[0], icons: e.slice(1, 3), nein: /\bnein\b/i.test(alles) } : { art: 'figur', pose: 'zeigt' };
  }
}

// Liest die Antwort. Text drumherum, Tabellenstriche und Aufzählungszeichen stören nicht, weil jede Zeile für sich erkannt wird.
export function liesAntwort(roh, sprache) {
  const kopf = {}, szenen = [], quellen = []; let teil = '';
  for (const z of String(roh || '').replace(/\r/g, '').split('\n').map(x => x.replace(/^[\s>|]+|[\s|]+$/g, '').replace(/^([-•]|\d+[.)])\s+/, ''))) {
    if (!z || /^```/.test(z)) continue;
    const k = z.match(/^[*#\s]*(THEMA|SPRACHE|TEXT|BESCHREIBUNG|HASHTAGS|QUELLEN)[*\s]*:[*\s]*(.*)$/i);
    if (k) { teil = k[1].toUpperCase(); if (k[2]) kopf[teil] = k[2].trim(); if (teil !== 'QUELLEN' || !k[2]) continue; }
    const zeile = z.match(/^\W*(laut|staunt|leise|frage|jammern)\W*\|([^|]+)\|(.+)$/i);
    if (zeile) { const s = saubererBeat({ stimme: zeile[1].toLowerCase(), bild: leseBild(zeile[2]), text: zeile[3] }); if (s) szenen.push({ ...s, warnung: [] }); continue; }
    const url = z.match(/https:\/\/[^\s|)\]>]+/);
    if (teil === 'QUELLEN' && url) quellen.push({ titel: z.replace(url[0], '').replace(/^QUELLEN:?/i, '').replace(/[|()[\]<>]/g, ' ').replace(/\s+/g, ' ').trim() || url[0], url: url[0] });
    else if (teil === 'BESCHREIBUNG' && !kopf.BESCHREIBUNG) kopf.BESCHREIBUNG = z;
    else if (teil === 'HASHTAGS' && !kopf.HASHTAGS) kopf.HASHTAGS = z;
  }
  if (/stimme \| bild \| text/.test(roh) && szenen.length < MINDESTENS || /^Schreib den Text für ein TikTok/.test(String(roh).trim())) throw new Error('Das ist der Auftrag, nicht die Antwort. Kopiere den Kasten, den Claude geschrieben hat.');
  if (szenen.length < MINDESTENS) throw new Error(szenen.length ? `Es sind nur ${szenen.length} Zeilen angekommen. Kopiere die ganze Antwort von Claude.` : 'Darin ist kein Videotext. Kopiere den ganzen Kasten aus der Antwort von Claude.');
  const sp = /^(en|de)/i.exec(kopf.SPRACHE || '')?.[1].toLowerCase() || sprache, thema = (kopf.THEMA || szenen[0].text).replace(/\*/g, '').slice(0, 160);
  const zahlen = [...new Set(szenen.flatMap(s => s.text.match(/\d[\d.,]*\d|\d/g) || []))];
  return {
    thema, sprache: sp, stil: 'power', szenen, geprueft: true, vonClaude: true, zahlen, quellen,
    beschreibung: (kopf.BESCHREIBUNG || thema).slice(0, 300), hashtags: [...new Set((kopf.HASHTAGS || '').match(/#[\p{L}\p{N}_]+/gu) || [sp === 'en' ? '#facts' : '#wissen'])].slice(0, 6),
    woerter: szenen.reduce((n, s) => n + s.text.split(/\s+/).length, 0),
  };
}

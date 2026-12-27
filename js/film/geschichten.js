// Geschichten mit Figuren (Hauptstil 2): Eine Person, ein Problem, eine Wendung, die man nicht kommen sieht. Alles erfunden, keine echten Personen.
// Mit KI-Schlüssel schreibt die KI nach einem festen Kern und führt danach Regie. Ohne Schlüssel oder bei Ausfall nimmt der Bot eine fertige eigene Geschichte.
import { frageKI, vielFrei } from '../ki.js';
import { gelernt } from '../geschmack.js';
import { betone } from '../schreiber.js';
import { saubererBeat, schlauereBilder, textMaengel } from '../skript.js';
import { ORT_NAMEN } from './orte.js';
import { KRIEGSORT_NAMEN } from './krieg.js';
import { DING_NAMEN } from './dinge.js';
import { HALTUNGEN, GEFUEHLE } from './figur.js';
import { BERUFE } from './leute.js';

const kurz = (x, max) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, max), rein = s => s.replace(/\*/g, '');

// [Name, wer und was ist seltsam, was macht es schlimmer, die Wendung, das letzte Bild]
const KERNE = [
  ['parkbank', 'Ein alter Mann stellt jeden Morgen einen zweiten Kaffee auf die leere Seite einer Parkbank.', 'Ein Junge klaut den Kaffee jeden Tag und lacht darüber. Dann ist der Mann eine Woche lang nicht da.', 'Der Junge findet unter der Bank einen Zettel: Der Kaffee war immer für dich, ich wusste, dass du nichts gefrühstückt hast.', 'Am nächsten Morgen stellt der Junge zwei Becher auf die Bank und wartet.'],
  ['geiziger', 'Alle in der Straße hassen den reichen Nachbarn, weil er nie etwas spendet.', 'Als er wegzieht, winkt keiner. Im selben Monat bekommt der Bäcker keine Brotrechnung mehr bezahlt, und die Suppenküche bleibt leer.', 'Jeder fragt den anderen, wer das bisher bezahlt hat. Im Briefkasten des Nachbarn liegen zwanzig Jahre Quittungen.', 'Die ganze Straße steht vor seiner neuen Tür, und jeder hält ein Brot.'],
  ['nachtschicht', 'Eine Frau putzt nachts in einem Büro, und jeden Abend liegt ein Schokoriegel auf demselben Schreibtisch.', 'Sie glaubt, es ist eine Falle, und lässt ihn liegen. Der Chef sagt, an dem Tisch sitzt seit einem Jahr keiner.', 'Auf der Kamera sieht sie, wer ihn hinlegt: der Wachmann, der seit einem Jahr nicht weiß, wie er sie ansprechen soll.', 'Am nächsten Abend liegen zwei Schokoriegel da, und auf dem Zettel steht eine Uhrzeit.'],
  ['bahnhof', 'Ein Hund sitzt jeden Tag um fünf am Bahnsteig, und ein Mädchen will ihn mit nach Hause nehmen.', 'Der Hund läuft jedes Mal zurück. Der Schaffner sagt, sein Besitzer sei vor einem Jahr weggefahren.', 'Das Mädchen fährt mit dem Hund die Strecke ab, und an der letzten Station bellt er vor einem Krankenhaus.', 'Im Fenster steht ein Mann, der seit einem Jahr seinen Namen nicht mehr weiß. Er sagt zum ersten Mal ein Wort: den Namen des Hundes.'],
  ['pruefer', 'Ein Mann bewirbt sich als Fahrer bei einem Millionär und kommt zu spät, weil er einer alten Frau beim Reifen hilft.', 'Der Portier schickt ihn weg, die Stelle ist vergeben. Der andere Bewerber lacht ihn aus.', 'Die alte Frau steigt vor der Tür aus dem Auto. Sie ist die Chefin, und der Reifen war die Prüfung.', 'Der andere Bewerber ist an ihr vorbeigefahren, und jetzt hält er ihr die Tür auf.'],
  ['zelle', 'Zwei Gefangene teilen sich eine Zelle, und nur einer hat ein Fenster.', 'Er erzählt dem anderen jeden Tag, was draußen passiert: ein See, Kinder, ein roter Ballon. Der andere wird neidisch und will das Bett.', 'Als der Erste entlassen wird, schaut der andere endlich hinaus. Vor dem Fenster ist nur eine Mauer.', 'Am Abend kommt ein neuer Gefangener, und er fängt an zu erzählen: Draußen ist ein See.'],
  ['uhrmacher', 'Ein Uhrmacher repariert die Uhren der Armen umsonst, nur eine Uhr gibt er nie zurück.', 'Eine junge Frau verlangt sie jeden Monat, sie gehört ihrem Vater. Er sagt immer: noch nicht fertig.', 'Als er krank wird, öffnet sie die Uhr. Innen steht: Solange sie kaputt ist, kommt meine Tochter mich besuchen.', 'Sie stellt die Uhr zurück ins Regal und sagt: Ich komme morgen wieder.'],
  ['kartograf', 'Ein Mädchen erbt von ihrem Opa eine Schatzkarte mit einem roten Kreuz.', 'Ihr Bruder verkauft das Haus, um die Suche zu bezahlen, und gräbt drei Wochen lang im falschen Wald.', 'Das Mädchen dreht die Karte um. Es ist der Grundriss des Hauses, und das Kreuz ist unter ihrem alten Kinderbett.', 'Der neue Besitzer öffnet gerade die Dielen, als sie an der Tür klopft.'],
  ['lehrer', 'Ein Lehrer lässt den schlechtesten Schüler jeden Tag nachsitzen.', 'Die Eltern beschweren sich, die Klasse lacht, und der Schüler hasst ihn.', 'Zehn Jahre später erfährt er: Sein Vater war in dem Jahr jeden Nachmittag gefährlich betrunken, und der Lehrer war der Einzige, der es wusste.', 'Der Schüler ist jetzt selbst Lehrer, und ein Junge fragt ihn: Warum muss ich immer hierbleiben?'],
  ['regal', 'Eine Kassiererin sieht, wie ein Mann jeden Freitag eine einzige rote Kerze kauft.', 'Im Winter hat er kein Geld, und sie bezahlt sie heimlich. Der Chef merkt es und wirft sie raus.', 'Auf dem Heimweg geht der Strom in der ganzen Stadt aus. Nur in einem Haus brennen hundert rote Kerzen, und drinnen sitzen alle Kinder der Straße.', 'Der Mann öffnet die Tür und sagt: Wir haben auf Sie gewartet.'],
  ['aufzugfahrer', 'Eine Frau zieht in ein Hochhaus, und der Aufzug hält jede Nacht um drei in ihrer Etage.', 'Die Tür geht auf, und niemand steht darin. Der Hausmeister sagt, sie soll auf keinen Fall einsteigen.', 'In der vierten Nacht liegt ein Kinderschuh im Aufzug. Es ist ihr eigener, aus dem Jahr, in dem sie sich hier als Kind verlaufen hat.', 'Die Anzeige springt auf eine Etage, die es nicht gibt, und eine Stimme sagt: Wir haben dich gefunden.'],
  ['zwilling', 'Ein Mann bekommt jeden Geburtstag eine Karte ohne Namen, und jedes Mal steht darin, was er im letzten Jahr falsch gemacht hat.', 'Er hängt Kameras auf und wechselt die Wohnung. Die Karte kommt trotzdem.', 'Dieses Jahr erkennt er die Schrift. Es ist seine eigene, und sein Arzt sagt, er schlafwandelt.', 'Er schreibt sich selbst eine Antwort und legt sie neben das Bett. Am Morgen ist sie beantwortet.'],
  ['taucher', 'Ein Fischer findet in seinem Netz eine Flasche mit einem Brief an ihn.', 'Darin steht, er soll morgen nicht hinausfahren. Alle im Hafen lachen, also fährt er doch und dreht erst im letzten Moment um.', 'In der Nacht kommt der größte Sturm seit fünfzig Jahren. Auf der Rückseite des Briefs steht das Datum von in dreißig Jahren und sein eigener Name.', 'Dreißig Jahre später wirft ein alter Mann eine Flasche ins Meer.'],
  ['koch', 'Ein Koch wird entlassen, weil er jeden Abend eine Suppe zu viel kocht.', 'Der Chef sagt, das kostet zu viel. Am nächsten Tag stehen die Tische leer.', 'Die Suppe war für den Mann hinter dem Haus, und der hat seit Jahren jedem Gast gesagt, hier ist das beste Essen der Stadt.', 'Der Koch macht einen kleinen Stand auf, und die Schlange geht um den ganzen Block.'],
];
const MERK = 'wva.filmkerne', lies = () => { try { return JSON.parse(localStorage.getItem(MERK)) || []; } catch { return []; } }, merke = id => { try { localStorage.setItem(MERK, JSON.stringify([...lies().filter(x => x !== id), id].slice(-40))); } catch { /* voll */ } };
const naechster = (liste, name, zufall = Math.random) => { const war = lies(), frei = liste.filter(k => !war.includes(name(k))); return frei.length ? frei[Math.floor(zufall() * frei.length)] : [...liste].sort((a, b) => war.indexOf(name(a)) - war.indexOf(name(b)))[0]; };

// ---------- Fertige eigene Geschichten: Vorbild für die KI und Ersatz, wenn keine KI da ist
export const FERTIG = [
  { id: 'walter', regie: { 5: { film: { dingKopf: 'JungeRose' } }, 6: { frueher: true, blick: 'zwei', leute: [{ wer: 'JungeRose', pose: 'redet', gefuehl: 'lacht' }, { wer: 'JungerWalter', pose: 'steht', gefuehl: 'verliebt' }] }, 7: { blick: 'schulter', leute: [{ wer: 'Walter', pose: 'redet', gefuehl: 'traurig' }, { wer: 'Mia', pose: 'steht', gefuehl: 'traurig' }] }, 9: { leute: [{ wer: 'Mia', gefuehl: 'nervoes' }] }, 10: { film: { dingKopf: 'JungeRose' } }, 14: { blick: 'nah', leute: [{ wer: 'Mia', pose: 'erschrickt', gefuehl: 'schock' }] }, 15: { blick: 'detail', ding: 'foto', leute: [{ wer: 'Mia' }], film: { dingKopf: 'JungeRose', kaputt: 1 } },
    17: { blick: 'zwei', leute: [{ wer: 'Rose', pose: 'steht', gefuehl: 'froh' }, { wer: 'Walter', pose: 'gesicht', gefuehl: 'geruehrt' }] } }, titel: { en: 'The empty chair', de: 'Der leere Stuhl' }, leute: { Walter: { alter: 'alt', kleid: 'pulli', haar: 'kranz', bart: 'schnurr', brille: 'rund', farbe: '#4f8ac0' }, Mia: { beruf: 'kellner', haar: 'zopf' }, Rose: { alter: 'alt', geschlecht: 'w', haar: 'dutt', brille: null, kleid: 'kleid', farbe: '#a8506a' }, JungeRose: { geschlecht: 'w', haar: 'dutt', haarfarbe: '#8a4a2a', brille: null, kleid: 'kleid', farbe: '#a8506a', hautWie: 'Rose' }, JungerWalter: { geschlecht: 'm', haar: 'seite', haarfarbe: '#3a2a22', bart: 'schnurr', brille: 'rund', kleid: 'pulli', farbe: '#4f8ac0', hautWie: 'Walter' } },
    en: `Every day, Walter orders *two* coffees.
One for him. One for an *empty* chair.
Mia, the new waitress, thinks he is just *confused.*
So one morning she brings only *one.*
Walter looks up. “Where is *hers?*” he asks.
He pulls out an old *photo.*
“Rose and I met at this *table.*”
“She said she would be back at *noon.*”
That was in *1985.*
Mia takes the photo, but it *slips.*
The glass *breaks.*
And behind it there is a tiny *note.*
“Walter, call me. *Rose.*”
For forty years, he never *saw* it.
But Mia knows that *name.*
It is her *grandmother's* name.
The next day, Walter orders two coffees *again.*
And at noon, somebody *sits down.*`,
    de: `Jeden Tag bestellt Walter *zwei* Kaffee.
Einen für sich. Einen für den *leeren* Stuhl.
Mia, die neue Kellnerin, hält ihn für *verwirrt.*
Also bringt sie eines Morgens nur *einen.*
Walter schaut hoch. „Wo ist *ihrer?*“, fragt er.
Er holt ein altes *Foto* heraus.
„Rose und ich haben uns an diesem Tisch *getroffen.*“
„Sie wollte mittags *zurück* sein.“
Das war *1985.*
Mia nimmt das Foto, aber es *rutscht* ihr weg.
Das Glas *zerbricht.*
Und dahinter steckt ein kleiner *Zettel.*
„Walter, ruf mich an. *Rose.*“
Vierzig Jahre lang hat er ihn nie *gesehen.*
Aber Mia kennt diesen *Namen.*
So heißt ihre *Großmutter.*
Am nächsten Tag bestellt Walter *wieder* zwei Kaffee.
Und um zwölf Uhr setzt sich jemand *dazu.*` },
  { id: 'hotel', regie: { 5: { blick: 'detail', ding: 'telefon', film: { klingelt: 1, zeitText: '3:00', liegt: true, hand: false } }, 11: { blick: 'totale', film: { offen: 1 } }, 13: { frueher: true, leute: [{ wer: 'Eva', pose: 'steht', gefuehl: 'froh' }] }, 17: { blick: 'detail', ding: 'heft' } }, titel: { en: 'The three rules', de: 'Die drei Regeln' }, leute: { Eva: { kleid: 'weste', haar: 'zopf' } },
    en: `Eva takes a night job at an old *hotel.*
At the front she finds a list with three *rules.*
Rule one: Never answer the *red phone.*
Rule two: Room 212 stays *locked.*
Rule three: Never speak to the boy in the *hallway.*
At 3 am, the red phone *rings.*
Eva doesn't answer, but she is *scared.*
Then a little boy stands in the *hallway.*
“Are you *lost?*” she asks.
The boy *smiles.*
He points at room *212.*
Now the door is *open.*
Inside, Eva finds an old *photo.*
It shows Eva in this *hotel.*
And the photo is forty years *old.*
She runs to the *exit.*
But it is *locked.*
And on the list there is a new *rule.*
Rule four: Eva never *leaves.*`,
    de: `Eva arbeitet nachts in einem alten *Hotel.*
Am Empfang findet sie eine Liste mit drei *Regeln.*
Regel eins: Geh nie an das rote *Telefon.*
Regel zwei: Zimmer 212 bleibt *zu.*
Regel drei: Sprich nie mit dem Jungen im *Flur.*
Um 3 Uhr klingelt das rote *Telefon.*
Eva geht nicht ran, aber sie hat *Angst.*
Dann steht ein kleiner Junge im *Flur.*
„Hast du dich *verlaufen?*“, fragt sie.
Der Junge *lächelt.*
Er zeigt auf Zimmer *212.*
Jetzt ist die Tür *offen.*
Drinnen findet Eva ein altes *Foto.*
Darauf ist Eva in diesem *Hotel.*
Und das Foto ist vierzig Jahre *alt.*
Sie rennt zum *Ausgang.*
Aber der ist *zu.*
Und auf der Liste steht eine neue *Regel.*
Regel vier: Eva geht nie *weg.*` },
  { id: 'fenster', regie: { 0: { blick: 'totale', leute: [{ wer: 'Hugo', gefuehl: 'neutral' }, { wer: 'Ben', gefuehl: 'gelangweilt' }] }, 1: { blick: 'halb', leute: [{ wer: 'Hugo', pose: 'schaut', gefuehl: 'froh' }] }, 3: { blick: 'totale', ort: 'see', zeit: 'tag', leute: [{ wer: 'Lilly', pose: 'haelt', gefuehl: 'lacht' }, { wer: 'Theo', pose: 'jubelt', gefuehl: 'lacht' }], film: { auf: null } },
    4: { ort: 'gefaengnis', zeit: 'nacht', blick: 'nah', leute: [{ wer: 'Ben', pose: 'verschraenkt', gefuehl: 'wuetend' }] }, 5: { blick: 'zwei', leute: [{ wer: 'Ben', pose: 'zeigt', gefuehl: 'boese' }, { wer: 'Hugo', pose: 'steht', gefuehl: 'schlaeft' }] }, 6: { leute: [{ wer: 'Hugo', pose: 'beugt', gefuehl: 'angst' }] }, 7: { blick: 'zwei', leute: [{ wer: 'Ben', pose: 'denkt', gefuehl: 'nervoes' }, { wer: 'Hugo', pose: 'beugt', gefuehl: 'angst' }] }, 8: { blick: 'ganznah', leute: [{ wer: 'Ben', pose: 'verschraenkt', gefuehl: 'boese' }] },
    9: { blick: 'totale', film: { imBett: 'Hugo', leute: [] } }, 10: { ort: 'gefaengnis', leute: [{ wer: 'Ben', pose: 'jubelt', gefuehl: 'froh' }] }, 11: { blick: 'ganznah', leute: [{ wer: 'Ben', pose: 'schaut', gefuehl: 'schock' }] }, 12: { ort: 'mauer', blick: 'leer' }, 13: { ort: 'mauer', blick: 'leer', film: { kamera: { x: 0, y: -520, z: 1.5 } } }, 14: { ort: 'gefaengnis', blick: 'zwei', leute: [{ wer: 'Wache', pose: 'redet', gefuehl: 'traurig' }, { wer: 'Ben', pose: 'steht', gefuehl: 'schock' }] }, 15: { blick: 'nah', leute: [{ wer: 'Ben', pose: 'gesicht', gefuehl: 'weint' }] },
    16: { ort: 'gefaengnis', blick: 'zwei', leute: [{ wer: 'Neuer', pose: 'steht', gefuehl: 'traurig' }, { wer: 'Ben', pose: 'schaut', gefuehl: 'neutral' }] }, 17: { blick: 'nah', leute: [{ wer: 'Neuer', pose: 'fragt', gefuehl: 'verwirrt' }] }, 18: { blick: 'ganznah', leute: [{ wer: 'Ben', pose: 'redet', gefuehl: 'geruehrt' }] } }, titel: { en: 'The man with the window', de: 'Der Mann mit dem Fenster' }, leute: { Hugo: { beruf: 'gefangen', alter: 'alt', haar: 'glatze', bart: 'voll', brille: null, haut: '#e8b48c' }, Ben: { beruf: 'gefangen', haar: 'igel', brille: null, bart: null }, Lilly: { alter: 'kind', haar: 'zoepfe', brille: null }, Theo: { alter: 'kind', haar: 'kurz', brille: null }, Wache: { beruf: 'polizei', geschlecht: 'm', bart: 'schnurr', brille: null }, Neuer: { beruf: 'gefangen', geschlecht: 'm', haar: 'tolle', brille: null, bart: null } },
    en: `Two prisoners share one *cell.*
But only Hugo has a *window.*
Every morning, Ben asks: “What do you *see?*”
“A lake,” says Hugo. “And kids with a red *balloon.*”
Ben can't sleep, because he is *jealous.*
He wants that *bed.*
Then one night, Hugo *coughs.*
Ben could call the *guard.*
He *waits.* Just one minute.
In the morning, Hugo is in the *hospital.*
Finally, Ben gets the *window.*
He looks out, and he *freezes.*
There is no *lake.*
There is only a *wall.*
“Hugo is *blind,*” says the guard. “Didn't you know?”
Ben starts to *cry.*
That evening, a new prisoner gets the *other* bed.
“What do you *see?*” he asks.
Ben smiles. “A lake. And a red *balloon.*”`,
    de: `Zwei Gefangene teilen sich eine *Zelle.*
Aber nur Hugo hat ein *Fenster.*
Jeden Morgen fragt Ben: „Was *siehst* du?“
„Einen See“, sagt Hugo. „Und Kinder mit einem roten *Ballon.*“
Ben kann nicht schlafen, weil er *neidisch* ist.
Er will dieses *Bett.*
Dann *hustet* Hugo eines Nachts.
Ben könnte den *Wärter* rufen.
Er *wartet.* Nur eine Minute.
Am Morgen ist Hugo im *Krankenhaus.*
Endlich bekommt Ben das *Fenster.*
Er schaut hinaus und *erstarrt.*
Da ist kein *See.*
Da ist nur eine *Mauer.*
„Hugo ist *blind*“, sagt der Wärter. „Wusstest du das nicht?“
Ben fängt an zu *weinen.*
Am Abend bekommt ein neuer Gefangener das *andere* Bett.
„Was *siehst* du?“, fragt er.
Ben lächelt. „Einen See. Und einen roten *Ballon.*“` },
];

const szenenAus = (zeilen, sprache) => schlauereBilder(zeilen.map(z => ({ ...saubererBeat({ text: betone(z), stimme: 'laut', bild: null }), stimme: 'laut' })), sprache);
export function fertigeGeschichte(sprache, id = null) {
  const g = FERTIG.find(x => x.id === id) || naechster(FERTIG, x => `fertig:${x.id}`), l = sprache === 'de' ? 'de' : 'en'; if (!id) merke(`fertig:${g.id}`);
  return { thema: g.titel[l], art: 'film', sprache, stil: 'film-flach', szenen: szenenAus(g[l].split('\n'), sprache).map((s, i) => (g.regie?.[i] ? { ...s, regie: g.regie[i] } : s)), vorgabe: g.leute, fertig: true, geprueft: true, erfunden: true, beschreibung: '', hashtags: [], quellen: [] };
}

// ---------- Aufträge an die KI
const SYSTEM = sprache => ({ role: 'system', content: sprache === 'en' ? 'You write short animated stories for TikTok that nobody skips. The instructions are in German, but every text for viewers is in simple, natural, spoken American English. You answer only with JSON in exactly the format shown at the end. No real people, no brands.' : 'Du schreibst kurze Zeichentrick-Geschichten für TikTok, die keiner wegwischt. Einfaches, gesprochenes, fehlerfreies Deutsch. Du antwortest nur mit JSON in genau dem Format, das am Ende steht. Keine echten Personen, keine Marken.' });
const REGELN = sprache => `- 14 bis 19 Zeilen, zusammen 80 bis 130 Wörter. 3 bis 11 Wörter pro Zeile. Wörter, die ein Zehnjähriger kennt.
- Erzählt wird in der dritten Person und in der Gegenwart: ein bis drei Figuren, die Hauptfigur hat einen kurzen Vornamen${sprache === 'en' ? ' (Walter, Mia, Ben, Rosa ...)' : ' (Walter, Mia, Ben, Rosa ...)'}. Sag sofort, wer sie ist.
- Jede Zeile zeigt eine Sache, die man sehen kann: jemand tut etwas, ein Ding, ein Ort, ein Gesicht. Keine Gedanken, keine Erklärungen, keine Moral.
- Eine Zeile folgt aus der anderen. Keine Person und kein Ding taucht ohne Grund auf, nichts doppelt.
- Zwei bis fünf Zeilen sind gesprochen, in ${sprache === 'en' ? '“...”' : '„...“'}, kurz, mit "${sprache === 'en' ? 'he says' : 'sagt er'}", wenn sonst nicht klar ist, wer spricht.
- Das wichtigste Wort steht zwischen Sternchen, höchstens eins pro Satz. Keine Emojis.
- Kein Blut, keine Leichen, keine Waffen, nichts Sexuelles, kein Selbstmord, keine verletzten Kinder oder Tiere.${sprache === 'en' ? '\n- Alle Zeilen auf Englisch.' : ''}`;
const schreibPrompt = (thema, sprache, kern, vorbild) => `Schreib eine erfundene Geschichte für ein Zeichentrick-Video. Am Ende soll man einen Moment still sein und es jemandem schicken wollen.
${kern ? `DIE GESCHICHTE steht schon fest. Erzähl genau diese, mit eigenen Worten, und mach jeden Schritt sofort verständlich:\nAnfang: ${kern[1]}\nDruck: ${kern[2]}\nWendung: ${kern[3]}\nLetztes Bild: ${kern[4]}` : `Darum soll es gehen: ${thema}`}

BAUPLAN:
1. Zeile 1: etwas Seltsames, das eine Figur tut oder findet, höchstens 7 Wörter. Man will sofort wissen, warum.
2. Zwei bis vier Zeilen: wer das ist, wo es spielt, was daran nicht stimmt.
3. Vier bis sechs Zeilen: Es wird schlimmer. Jemand macht einen Fehler oder glaubt etwas Falsches.
4. Drei bis fünf Zeilen: die Wendung, Schritt für Schritt. Ein Ding verrät sie (Brief, Foto, Schlüssel, Karte ...). Das Überraschendste kommt zuletzt.
5. Zwei Zeilen: das letzte Bild. Es greift Zeile 1 wieder auf und bedeutet jetzt etwas anderes. Keine Erklärung dazu.

REGELN:
${REGELN(sprache)}
${gelernt(sprache)}
VORBILD mit einer anderen Geschichte. So klar und so knapp soll es sein, aber übernimm keinen Satz, keinen Ort, keinen Namen und kein Ding:
${vorbild}

Füll zuerst "plan" aus, je 1 kurzer Satz: falsch (was glauben alle?), wahr (was stimmt wirklich?), ding (welches Ding verrät es?).
"titel": 2 bis 5 Wörter, verrät die Wendung nicht.
"figuren": alle Figuren mit name (genau wie im Text, bei Figuren ohne Namen das Wort aus dem Text), g ("m" oder "w"), alter ("kind", "normal" oder "alt"), beruf (eins von: ${Object.keys(BERUFE).join(', ')}, oder leer).
Antworte exakt so: {"plan":{"falsch":"...","wahr":"...","ding":"..."},"titel":"...","figuren":[{"name":"...","g":"m","alter":"alt","beruf":""}],"zeilen":["...","..."]}`;
const testPrompt = (texte, sprache) => `Du bist 15 und scrollst gelangweilt durch TikTok. Du hörst ${texte.length > 1 ? 'zwei Geschichten' : 'diese Geschichte'} zum ersten Mal, ohne Vorwissen.
${texte.map((z, i) => `TEXT ${'AB'[i]}:\n${z.map((x, k) => `${k + 1}. ${rein(x)}`).join('\n')}`).join('\n\n')}

${texte.length > 1 ? 'besser: "A" oder "B". Bei welcher verstehst du alles und willst das Ende wissen?\n' : ''}ersatz: die 1 bis 5 schwächsten Zeilen im ${texte.length > 1 ? 'besseren ' : ''}Text, neu geschrieben${sprache === 'en' ? ', auf Englisch' : ''}. Schwach heißt: Man versteht nicht, wer gemeint ist. Man kann es nicht sehen. Es ist unlogisch. Es verrät die Wendung zu früh. Es klingt wie eine Moral. Die neue Zeile passt genau zwischen ihre Nachbarn, hat 3 bis 11 Wörter und ein Wort zwischen Sternchen.
noten: 1 bis 10 für den ${texte.length > 1 ? 'besseren ' : ''}Text. anfang (bleibt man nach Zeile 1 dran?), verstanden (weiß man immer, wer was warum tut?), ende (überrascht die Wendung und passt trotzdem?). 5 ist Durchschnitt, 8 selten.
Sei streng, lob nichts. Antworte exakt so: {${texte.length > 1 ? '"besser":"A",' : ''}"noten":{"anfang":5,"verstanden":5,"ende":5},"ersatz":[{"nr":4,"grund":"...","text":"..."}]}`;
const regiePrompt = (zeilen, figuren) => `Du bist Regisseur eines Zeichentrickfilms. Sag für jede Zeile, was man sieht. Nimm nur Wörter aus den Listen.
FIGUREN: ${figuren.join(', ')}
ort: ${ORT_NAMEN.filter(o => !KRIEGSORT_NAMEN.includes(o)).join(', ')}
zeit: tag, morgen, abend, nacht, regen
tut: ${Object.keys(HALTUNGEN).join(', ')}
gefuehl: ${Object.keys(GEFUEHLE).join(', ')}
ding (nur wenn eins wichtig ist, sonst leer): ${DING_NAMEN.filter(d => !['akte', 'orden', 'ordenstern', 'verwundeter', 'gewehr', 'visum'].includes(d)).join(', ')}
blick: totale (ganzer Raum), zwei (zwei Figuren), halb (eine Figur), nah (Gesicht), detail (nur das Ding, groß), schulter (über die Schulter), karte (Weg auf der Landkarte), leer (nur der Ort)

ZEILEN:
${zeilen.map((z, i) => `${i + 1}. ${rein(z)}`).join('\n')}

REGELN: Der Ort bleibt gleich, bis die Geschichte ihn wechselt. In "leute" steht zuerst, wer in der Zeile handelt oder spricht. Die Gesichter passen zur Zeile und wechseln oft, "neutral" nur selten. Kommt ein wichtiges Ding zum ersten Mal vor, ist der Blick "detail". Nie dreimal hintereinander derselbe Blick. "text" nur, wenn auf dem Ding etwas geschrieben steht, höchstens 6 Wörter. "frueher": true nur bei Rückblicken.
Antworte exakt so, ein Eintrag je Zeile: {"bilder":[{"nr":1,"ort":"cafe","zeit":"morgen","blick":"totale","leute":[{"wer":"Walter","tut":"steht","gefuehl":"froh"}],"ding":"tasse","text":"","frueher":false}]}`;

const BRUTAL = /\b(blood\w*|bleed\w*|gore|corpse|murder\w*|kill\w*|stab\w*|knife|guns?|pistol|rifle|suicide|rape\w*|sex\w*|naked|blut\w*|leiche\w*|mord\w*|ermord\w*|getötet|erstech\w*|messer|pistole\w*|gewehr\w*|waffe\w*|selbstmord|nackt\w*)\b/iu;
export function maengelFilm(zeilen, sprache) {
  const w = zeilen.reduce((n, z) => n + z.split(/\s+/).length, 0), l = []; if (w < 65 || w > 150) l.push('laenge'); if (zeilen.length < 11) l.push('kurz'); if (zeilen[0]?.split(/\s+/).length > 10) l.push('anfang'); if (!zeilen.some(z => /[“„"]/.test(z))) l.push('stumm');
  zeilen.forEach(z => { if (BRUTAL.test(z)) l.push('brutal', 'brutal'); if (z.split(/\s+/).length > 15) l.push('lang'); if (/\b(moral|lesson|remember:|lektion|merk dir)\b/i.test(z)) l.push('moral'); }); return l.concat(textMaengel(zeilen.map(text => ({ text, stimme: 'laut' })), sprache).filter(m => /doppelt|gleich/i.test(m.was)).map(m => m.was));
}
const zeilenAus = d => (Array.isArray(d?.zeilen) ? d.zeilen : []).map(z => kurz(typeof z === 'string' ? z : z?.text, 150).replace(/^\d+[.)]\s*/, '')).filter(z => /\p{L}{2}/u.test(z)).slice(0, 22);

export async function schreibeFilm(einstellungen, thema, sprache, melde) {
  const ohneKI = !Object.values(einstellungen.schluessel || {}).some(Boolean); if (ohneKI && !thema) { melde('Ohne KI-Schlüssel nimmt der Bot eine seiner fertigen Geschichten …'); return fertigeGeschichte(sprache); }
  const frage = (text, mehr) => frageKI(einstellungen, [SYSTEM(sprache), { role: 'user', content: text }], mehr), kern = thema ? null : naechster(KERNE, k => k[0]), l = sprache === 'de' ? 'de' : 'en', entwuerfe = []; let problem = null;
  melde('KI denkt sich eine Geschichte mit Figuren aus …');
  for (let v = 0; v < 3 && entwuerfe.length < (vielFrei(einstellungen) ? 2 : 1); v++) try {
    const a = await frage(schreibPrompt(thema, sprache, kern, FERTIG[(v + (kern ? kern[0].length : thema.length)) % FERTIG.length][l]), { temperatur: 0.9, start: v }), zeilen = zeilenAus(a.daten).filter(z => !BRUTAL.test(z)); if (zeilen.length < 10) continue;
    entwuerfe.push({ zeilen, figuren: Array.isArray(a.daten?.figuren) ? a.daten.figuren : [], titel: rein(kurz(a.daten?.titel, 60)), anbieter: a.anbieter, modell: a.modell, n: maengelFilm(zeilen, sprache).length });
  } catch (e) { problem = e; if (entwuerfe.length) break; }
  if (!entwuerfe.length) { if (thema) throw problem || new Error('Die KI hat keine brauchbare Geschichte geliefert. Bitte noch einmal versuchen.'); melde('Die KI antwortet nicht. Der Bot nimmt eine seiner fertigen Geschichten …'); return fertigeGeschichte(sprache); }
  entwuerfe.sort((a, b) => a.n - b.n); let e = entwuerfe[0], chef = null;
  try {
    melde('Ein strenger Testzuschauer hört die Geschichte zum ersten Mal …'); const d = (await frage(testPrompt(entwuerfe.map(x => x.zeilen), sprache), { temperatur: 0.3, nichtModell: e.modell, start: 1 })).daten || {}; if (entwuerfe[1] && /^\W*b\b/i.test(String(d.besser ?? '')) && entwuerfe[1].n - e.n < 3) e = entwuerfe[1];
    const noten = Object.fromEntries(['anfang', 'verstanden', 'ende'].map(k => [k, Math.round(+d.noten?.[k])]).filter(([, n]) => n >= 1 && n <= 10)); if (Object.keys(noten).length === 3) chef = { noten, offen: [] };
    const neu = [...e.zeilen]; for (const x of (Array.isArray(d.ersatz) ? d.ersatz : []).slice(0, 5)) { const t = kurz(x?.text, 150); if (neu[+x.nr - 1] && t.length > 5 && t.split(/\s+/).length < 15 && !BRUTAL.test(t)) neu[+x.nr - 1] = t; } if (maengelFilm(neu, sprache).length <= e.n) e = { ...e, zeilen: neu };
  } catch (f) { melde(`Testzuschauer übersprungen: ${f.message}`); }
  const vorgabe = {}; for (const f of e.figuren.slice(0, 6)) { const n = kurz(f?.name, 24); if (n) vorgabe[n] = { geschlecht: /^w/i.test(f.g) ? 'w' : 'm', alter: { kind: 'kind', alt: 'alt' }[f.alter] || '', ...(BERUFE[f.beruf] ? { beruf: f.beruf } : {}) }; }
  let szenen = szenenAus(e.zeilen, sprache), extra = {};
  try {
    melde('Die KI führt Regie: Orte, Gesichter und Kamera …'); extra = (await frage(regiePrompt(e.zeilen, Object.keys(vorgabe)), { temperatur: 0.4, start: 1, halb: true })).daten || {};
    const je = new Map((Array.isArray(extra.bilder) ? extra.bilder : []).map(b => [+b?.nr, b])); szenen = szenen.map((s, i) => { const b = je.get(i + 1); return b ? { ...s, regie: { ort: b.ort, zeit: b.zeit, blick: b.blick, ding: b.ding || null, dingText: kurz(b.text, 48) || null, frueher: b.frueher === true, leute: (Array.isArray(b.leute) ? b.leute : []).slice(0, 3).map(x => ({ wer: kurz(x?.wer, 24), pose: x?.tut, gefuehl: x?.gefuehl })) } } : s; });
  } catch (f) { melde(`KI-Regie übersprungen, der Bot führt selbst Regie: ${f.message}`); }
  if (kern) merke(kern[0]);
  return { thema: thema || e.titel || (sprache === 'en' ? 'A short story' : 'Eine kurze Geschichte'), art: 'film', sprache, stil: 'film-flach', szenen, vorgabe, chef, geprueft: true, erfunden: true, beschreibung: e.titel || '', hashtags: [], quellen: [], anbieter: e.anbieter, modell: e.modell };
}
export const anzahlKerne = KERNE.length;

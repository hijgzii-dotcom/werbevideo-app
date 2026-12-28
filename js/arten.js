// Texte, die nichts erklären: erfundene Geschichten über „dich“ mit einer Entscheidung am Ende, und kurze Motivationsreden.
// Beide brauchen keine Quellen. Dafür achtet der Bot auf andere Dinge: nichts Blutiges, keine erfundenen Studien, und am Ende immer eine echte Wahl.
import { chefPruefung, redetUeberText } from './chef.js';
import { frageKI, vielFrei } from './ki.js';
import { gelernt } from './geschmack.js';
import { stichworte } from './stellen.js';
import { alsSzenen, waehleBilder } from './schreiber.js';
import { naechsterKern, merkeKern } from './kerne.js';
import { saubererBeat, textMaengel, strenger } from './skript.js';

export const ARTEN = { erklaerung: 'Erklärung (warum ist das so?)', geschichte: 'Du-Geschichte (erfunden, mit Wahl)', wahr: 'Wahre Geschichte (wirklich passiert)', motivation: 'Motivation (kurze Rede)', film: 'Zeichentrick-Geschichte mit Figuren (erfunden)' };
export const ohneThemaMoeglich = art => art === 'geschichte' || art === 'motivation' || art === 'film' || art === 'wahr'; // wahr ohne Thema = ein Einzelfall aus dem Zweiten Weltkrieg
// „Mach eine Gruselgeschichte“ nennt nur die Sorte, kein Thema: Dafür liegt eine passende fertige Geschichte bereit
const SORTEN = [['hotel', /^(grusel|horror|spuk|geister|schauer|creepy|scary|ghost|spooky)[\s-]*(geschichte|story)$/i], ['walter', /^(liebes?|romantische?|love|romantic)[\s-]*(geschichte|story)$/i], ['fenster', /^(traurige?|rührende?|sad|emotional)[\s-]*(geschichte|story)$/i]];
export const fertigeSorte = thema => SORTEN.find(([, wie]) => wie.test(String(thema || '').trim()))?.[0] || null;
export const fertigVorhanden = art => art === 'film' || art === 'wahr'; // ohne Thema geht es hier sogar ohne Schlüssel

const SYSTEM = sprache => ({ role: 'system', content: sprache === 'en' ? 'You write short TikTok videos that nobody skips. The instructions are in German, but every text for viewers is in simple, natural, spoken American English. You answer only with JSON in exactly the format shown at the end. No real people, no brands.' : 'Du schreibst kurze TikTok-Videos, die keiner wegwischt. Einfaches, gesprochenes, fehlerfreies Deutsch, du duzt die Zuschauer. Du antwortest nur mit JSON in genau dem Format, das am Ende steht. Keine echten Personen, keine Marken.' });
const kurz = (x, max) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, max), rein = s => s.replace(/\*/g, '');

// ---------- Vorbilder (selbst geschrieben)
const VORBILDER = {
  dilemma: {
    en: `S: You find a *phone* in the taxi.
S: It is unlocked, and it is *ringing.*
S: The name on the screen is *yours.*
S: You pick up. Nobody *talks.*
S: Then you open the *photos.*
S: The first one shows your *front door.*
S: The next one shows you, *asleep.*
S: It was taken *last night.*
S: But you live *alone.*
S: Then the driver looks at you in the *mirror.*
S: “Did you find my *phone?*” he asks.
S: The doors are *locked,* and your stop is two minutes away.
S: If you give it back, the *photos* are gone.
S: If you keep it, he *knows* that you know.`,
    de: `S: Du findest im Taxi ein *Handy.*
S: Es ist entsperrt, und es *klingelt.*
S: Auf dem Bildschirm steht *dein* Name.
S: Du gehst ran, aber niemand *spricht.*
S: Dann öffnest du die *Fotos.*
S: Das erste zeigt deine *Haustür.*
S: Das nächste zeigt dich, wie du *schläfst.*
S: Es ist von *gestern Nacht.*
S: Aber du wohnst *allein.*
S: Da schaut dich der Fahrer im *Spiegel* an.
S: „Hast du mein *Handy* gefunden?“, fragt er.
S: Die Türen sind *zu,* und du musst noch zwei Minuten fahren.
S: Gibst du es zurück, sind die *Fotos* weg.
S: Behältst du es, *weiß* er, dass du es weißt.`, wahl: { en: ['Give it back', 'Keep it'], de: ['Zurückgeben', 'Behalten'] },
  },
  uhr: {
    en: `S: The elevator *stops* between two floors.
S: And you are not *alone* in here.
S: A woman with a huge *suitcase* stands next to you.
S: The light goes out, and the suitcase *moves.*
S: “Don't *worry,*” she says. “He does that.”
S: So you press the red *button.*
S: A voice says that help comes in *ten* minutes.
S: Then the zipper opens a tiny *bit.*
S: You hear something *breathing.*
S: While you step back, the woman holds out a *key.*
S: “He only calms down if someone *new* opens it.”
S: The zipper opens a bit *more.*
S: Above you there is a small *hatch.*
S: But you have to stand on the *suitcase* to reach it.`,
    de: `S: Der Aufzug bleibt zwischen zwei Etagen *stehen.*
S: Und du bist hier nicht *allein.*
S: Neben dir steht eine Frau mit einem riesigen *Koffer.*
S: Das Licht geht aus, und der Koffer *bewegt* sich.
S: „Keine *Angst*“, sagt sie. „Das macht er immer.“
S: Also drückst du den roten *Knopf.*
S: Eine Stimme sagt, dass Hilfe in *zehn* Minuten kommt.
S: Dann geht der Reißverschluss ein kleines *Stück* auf.
S: Du hörst etwas *atmen.*
S: Während du zurückweichst, hält sie dir einen *Schlüssel* hin.
S: „Er wird nur ruhig, wenn jemand *Neues* aufmacht.“
S: Der Reißverschluss geht noch ein Stück *weiter* auf.
S: Über dir ist eine kleine *Klappe.*
S: Aber um dranzukommen, musst du auf den *Koffer* steigen.`, wahl: { en: ['Take the key', 'Climb up'], de: ['Schlüssel nehmen', 'Hochklettern'] },
  },
  motivation: [
    {
      en: `S: You say you have no *time.*
S: But your *phone* knows the truth.
S: It counts every *minute* you scroll.
G: “I will start on *Monday.*”
S: You said that *last* Monday.
S: You are not *lazy.*
S: You are waiting until you feel *ready.*
S: Nobody ever feels *ready.*
S: So make it *stupidly* small.
S: One page. One push-up. One *call.*
S: Tomorrow you do it *again.*
S: It looks like nothing, until one day it is a *staircase.*
S: Nobody *claps* for the first step.
S: Take it *anyway.*
S: What is your one step *today?* Write it in the *comments!*
S: Send this to someone who is still *waiting.*`,
      de: `S: Du sagst, du hast keine *Zeit.*
S: Aber dein *Handy* kennt die Wahrheit.
S: Es zählt jede *Minute,* die du scrollst.
G: „Am *Montag* fange ich an.“
S: Das hast du *letzten* Montag auch gesagt.
S: Du bist nicht *faul.*
S: Du wartest, bis du dich *bereit* fühlst.
S: Niemand fühlt sich jemals *bereit.*
S: Also mach es *lächerlich* klein.
S: Eine Seite. Eine Liegestütze. Ein *Anruf.*
S: Morgen machst du es *noch einmal.*
S: Es sieht nach nichts aus, bis es irgendwann eine *Treppe* ist.
S: Für die erste Stufe *klatscht* keiner.
S: Geh sie *trotzdem.*
S: Was ist heute dein *Schritt?* Schreib es in die *Kommentare!*
S: Schick das jemandem, der immer noch *wartet.*`,
    },
    {
      en: `S: They *laughed* when you tried.
S: You heard it, and you *stopped.*
S: That was *years* ago.
S: They don't even *remember* it.
S: But you still *carry* it around.
G: “What if they laugh *again?*”
S: Then they *laugh.*
S: And after ten seconds they look at their *phones* again.
S: Ten seconds of *them* cost you years.
S: The people who laugh sit in the *seats.*
S: You were the one on the *stage.*
S: So go back *up* there.
S: Your voice can *shake.* Your hands can shake.
S: Walk out *anyway.*
S: What did you *stop* because of others? Tell me!
S: Send this to someone who should *sing* again.`,
      de: `S: Sie haben *gelacht,* als du es versucht hast.
S: Du hast es gehört und *aufgehört.*
S: Das ist *Jahre* her.
S: Die wissen das nicht einmal *mehr.*
S: Aber du *trägst* es immer noch mit dir herum.
G: „Was, wenn sie *wieder* lachen?“
S: Dann *lachen* sie eben.
S: Und nach zehn Sekunden schauen sie wieder aufs *Handy.*
S: Zehn Sekunden von *denen* haben dich Jahre gekostet.
S: Wer lacht, sitzt unten auf den *Stühlen.*
S: Du standest oben auf der *Bühne.*
S: Also geh wieder *hoch.*
S: Deine Stimme darf *zittern.* Deine Hände auch.
S: Geh *trotzdem* raus.
S: Womit hast du wegen anderen *aufgehört?* Sag es mir!
S: Schick das jemandem, der wieder *singen* sollte.`,
    },
  ],
};
const eigene = new Set(Object.values(VORBILDER).flat().flatMap(v => ['en', 'de'].flatMap(l => v[l].split('\n').map(z => rein(z.slice(3)).toLowerCase()))));

// ---------- Aufträge
const REGELN = (sprache, art) => `- 3 bis 11 Wörter pro Zeile, mal ganz kurz, mal ein ganzer Satz. Wörter, die ein Zehnjähriger kennt.
${art === 'geschichte' ? '- In jeder Zeile sieht man etwas: ein Ding, einen Ort oder jemand tut etwas. Keine Gefühle benennen, zeig sie.' : '- Du redest den Zuschauer direkt an, wie ein ehrlicher Freund. Der Beweis und der Schritt sind Dinge, die man sehen kann. Beschreib aber keinen Film, der Sinn jeder Zeile ist sofort klar.'}
- Jede Zeile ist für sich ein richtiger, ganzer Satz. ${sprache === 'en' ? '„Because“' : '„Weil“'} steht nur mitten im Satz, nie allein am Anfang.
- Jede Zeile bringt etwas Neues und folgt aus der davor. Nichts doppelt sagen.
- Das wichtigste Wort steht zwischen Sternchen, höchstens eins pro Satz. Keine Emojis, keine Überschriften.${sprache === 'en' ? '\n- Alle Zeilen auf Englisch.' : ''}`;

const geschichtePrompt = (thema, sprache, bau, kern) => `Schreib eine erfundene, spannende Kurzgeschichte für ein TikTok-Video. Der Zuschauer ist selbst die Hauptperson ("${sprache === 'en' ? 'you' : 'du'}"), alles passiert jetzt gerade. Am Ende muss er sich entscheiden.
${kern ? `DIE GESCHICHTE steht schon fest. Erzähl genau diese, ändere nichts am Ablauf, und mach jeden Schritt sofort verständlich:\n${kern.text}` : `Darum soll es gehen: ${thema}`}

BAUPLAN:
${kern ? `1. Zeile 1: der seltsamste Moment aus "Lage", höchstens 7 Wörter. Man will sofort wissen, warum.
2. Zwei bis drei Zeilen: was genau du siehst und hörst.
3. Drei bis vier Zeilen: der "Druck". Wer ist da, was will er, warum gehst du nicht einfach?
4. Drei bis vier Zeilen: die "Wende", Schritt für Schritt, das Überraschendste zuletzt.
5. Genau zwei Zeilen: der Preis der ersten Wahl, dann der Preis der zweiten.
Erfinde keine neuen Dinge, Orte oder Personen dazu. Lieber genauer erzählen, was schon da ist.` : bau === 'uhr' ? `1. Zeile 1: Mitten im Problem, höchstens 7 Wörter. Man will sofort wissen, was passiert.
2. Zwei bis drei Zeilen: Wo bist du, wer ist noch da, was stimmt nicht?
3. Die Zeit läuft: eine Uhr, ein Ton, etwas kommt näher. Es wird in Schritten schlimmer (mindestens drei).
4. Eine Überraschung in der Mitte, die alles ändert.
5. Zwei Auswege. Die letzten zwei Zeilen sagen, was jeder kostet.` : `1. Zeile 1: Etwas Unmögliches oder Verbotenes passiert dir, höchstens 7 Wörter. Man will sofort wissen, warum.
2. Zwei bis drei Zeilen: was genau du siehst, mit einem Ding, das man zeigen kann.
3. Rückblick in zwei bis drei Zeilen: wie es dazu kam. Du bist selbst nicht ganz unschuldig, oder jemand hat dich belogen.
4. Eine Überraschung, die alles umdreht.
5. Zwei Auswege, keiner ist klar richtig. Die letzten zwei Zeilen sagen, was jeder kostet: Wenn du das eine tust, ... Wenn du das andere tust, ...`}
Zusammen 13 bis 16 Zeilen, 80 bis 125 Wörter. Die Frage am Ende schreibst du NICHT als Zeile, die Antworten kommen in "wahl".

REGELN:
${REGELN(sprache, 'geschichte')}
- Nur ein Erzähler, wer = S. Sagt jemand etwas, steht es kurz in Anführungszeichen mit "${sprache === 'en' ? 'he says' : 'sagt er'}".
- Spannend ja, aber kein Blut, keine Leichen, keine Waffen, nichts Sexuelles, kein Selbstmord, keine verletzten Kinder oder Tiere. Sonst sperrt TikTok das Video.
- Kein Traum, keine Auflösung, keine Moral.
- Der Zuschauer versteht beim ersten Hören, WER da ist, WAS derjenige will und WARUM er selbst nicht einfach weggehen kann. Kein Ding und keine Person taucht ohne Grund auf.
- Verbinde die Zeilen, damit es eine Geschichte ist und keine Liste: ${sprache === 'en' ? '„Then“, „But“, „So“, „Because“, „When“' : '„Dann“, „Aber“, „Also“, „Weil“, „Als“'}. Mindestens fünf Zeilen beginnen so oder enthalten so ein Wort, mindestens vier Zeilen haben 8 Wörter oder mehr.
${gelernt(sprache)}
VORBILD mit einer anderen Geschichte. Genau so spannend soll es sein, aber übernimm keinen Satz, keinen Ort und kein Ding:
${VORBILDER[bau][sprache]}
wahl: ${JSON.stringify(VORBILDER[bau].wahl[sprache])}

Füll zuerst "plan" aus, je 1 kurzer Satz: lage (was passiert dir?), wahrheit (was steckt wirklich dahinter?), wende (was dreht alles um?), haken (was kostet Ausweg 1, was kostet Ausweg 2?).
"titel": worum es geht, 3 bis 7 Wörter. "wahl": ${kern ? `genau ${JSON.stringify(kern.wahl)}` : 'genau zwei Antworten, je 1 bis 3 Wörter, die mit einem Tuwort anfangen oder enden'}.
Antworte exakt so: {"plan":{"lage":"...","wahrheit":"...","wende":"...","haken":"..."},"titel":"...","zeilen":[{"wer":"S","text":"..."}, ...],"wahl":["...","..."]}`;

const motivationPrompt = (thema, sprache, nr, kern) => `Schreib eine kurze Motivationsrede für ein TikTok-Video. Sie trifft den Zuschauer, weil sie ehrlich ist. Kein Kalenderspruch.
${kern ? `DER INHALT steht schon fest. Sag genau das, aber mit eigenen, gesprochenen Worten:\n${kern.text}` : `Darum soll es gehen: ${thema}`}

BAUPLAN:
1. Zeile 1: eine unbequeme Wahrheit über den Zuschauer, höchstens 7 Wörter.
2. Zwei bis drei Zeilen: der Beweis aus seinem Alltag, den man sehen kann.
3. Eine Zeile G: seine Ausrede. S antwortet genau darauf.
4. Zwei bis drei Zeilen: die Wende. Es liegt an etwas anderem, als er denkt.
5. Zwei bis drei Zeilen: der kleinste Schritt, den er heute schaffen kann.
6. Ein Bild dafür, was daraus wächst (ein Ding, das jeder kennt).
7. Eine kurze, harte Schlusszeile, die zurück zum Anfang geht.
8. Eine Frage für die Kommentare, danach die Bitte, das jemandem zu schicken, zu dem es passt.
Zusammen 14 bis 17 Zeilen, 75 bis 120 Wörter.

REGELN:
${REGELN(sprache, 'motivation')}
- wer: S = Sprecher, G = die Ausrede im Kopf des Zuschauers (genau 1 Mal).
- Keine Studien, keine Prozente, keine Zitate berühmter Leute, kein Versprechen von Geld oder Erfolg. Nichts davon ist belegt.
- Niemanden beleidigen. Hart zur Ausrede, freundlich zum Menschen.
- Verboten: "${sprache === 'en' ? 'believe in yourself", "never give up", "follow your dreams", "the sky is the limit' : 'glaub an dich", "gib niemals auf", "folge deinen Träumen", "du schaffst das'}".
${gelernt(sprache)}
VORBILD zu einem anderen Thema. So direkt soll es klingen, aber übernimm keinen Satz und kein Bild:
${VORBILDER.motivation[nr % 2][sprache]}

Füll zuerst "plan" aus, je 1 kurzer Satz: schwaeche (was macht er falsch?), wende (woran liegt es wirklich?), schritt (was kann er heute in 2 Minuten tun?), bild (welches Ding steht dafür?).
"titel": worum es geht, 3 bis 7 Wörter.
Antworte exakt so: {"plan":{"schwaeche":"...","wende":"...","schritt":"...","bild":"..."},"titel":"...","zeilen":[{"wer":"S","text":"..."},{"wer":"G","text":"..."}, ...]}`;

const testPrompt = (texte, art) => `Du bist 15 und scrollst gelangweilt durch TikTok. Du hörst ${texte.length > 1 ? 'zwei Texte' : 'diesen Text'} zum ersten Mal.
${texte.map((s, i) => `TEXT ${'AB'[i]}:\n${s.map((z, k) => `${k + 1}. ${rein(z.text)}`).join('\n')}`).join('\n\n')}

${texte.length > 1 ? 'besser: "A" oder "B". Bei welchem bleibst du bis zum Ende dran? Unlogische oder verwirrende Texte verlieren.\n' : ''}schwach: die 2 bis 4 schwächsten Zeilen im ${texte.length > 1 ? 'besseren ' : ''}Text: unverständlich, unlogisch, nichts Neues, ${art === 'geschichte' ? 'nicht spannend' : 'klingt wie ein Kalenderspruch'} oder so redet niemand. was = was genau stört, höchstens 12 Wörter, auf Deutsch.
Sei streng, lob nichts. Antworte exakt so: {${texte.length > 1 ? '"besser":"A",' : ''}"schwach":[{"nr":4,"was":"..."}]}`;

const lektorPrompt = (e, maengel, art, sprache) => `Du bist ein strenger Lektor für TikTok-Videos. ${art === 'geschichte' ? 'Diese erfundene Geschichte' : 'Diese Motivationsrede'} hat Fehler. Tausch nur die Zeilen aus, die einen Fehler haben. Alle anderen Zeilen bleiben Wort für Wort stehen, und deine neuen Zeilen müssen genau dazwischen passen. Der Inhalt der Zeile bleibt, sag ihn nur besser. Jede neue Zeile wird im Video zum Zuschauer gesprochen: Schreib nie, was an der alten Zeile schlecht ist.
FEHLER:
${maengel.map(m => `- ${m}`).join('\n')}

REGELN:
${REGELN(sprache, art)}
- Die erste Zeile hat höchstens 7 Wörter. Ist der Text zu kurz oder abgehackt, mach 3 bis 5 Zeilen länger (8 bis 11 Wörter) oder füg bis zu 3 Zeilen ein. Sonst bleibt "dazu" leer.${art === 'geschichte' ? '\n- Nichts Blutiges, keine Waffen, keine Auflösung. Die Schlussfrage steht nicht in den Zeilen.\n- Es muss eine Geschichte bleiben, in der eine Zeile aus der anderen folgt, keine Liste von Bildern. Mindestens fünf Zeilen enthalten ein Verbindungswort (dann, aber, weil, als, wenn), mindestens vier Zeilen haben 8 Wörter oder mehr. Man versteht, wer da ist, was er will und warum man nicht einfach gehen kann.\n- Die letzten zwei Zeilen sagen, was jede Wahl kostet: Wenn du ..., dann ...' : '\n- Keine Studien, keine Prozente, keine Zitate. Am Ende eine Frage für die Kommentare und die Bitte, es jemandem zu schicken.'}

${art === 'geschichte' ? `DARUM GEHT ES: ${Object.values(e.plan || {}).map(x => kurz(x, 900)).join(' ')}
DER ZUSCHAUER WÄHLT AM ENDE: „${e.wahl.join('“ oder „')}“
Erfinde keine neuen Dinge oder Personen dazu.

` : e.plan?.kern ? `DER INHALT steht fest und bleibt so, auch das Bild:
${e.plan.kern}

` : ''}TEXT:
${e.szenen.map((z, i) => `${i + 1}. ${z.stimme === 'jammern' ? 'G' : 'S'}: ${z.text}`).join('\n')}

Antworte exakt so, höchstens 7 Einträge zusammen: {"ersatz":[{"nr":3,"text":"neue Zeile 3"}, ...],"dazu":[{"nach":5,"text":"neue Zeile zwischen 5 und 6"}]}`;
// Setzt die neuen Zeilen ein. Was der Lektor nicht nennt, bleibt unberührt, sonst schleift er gute Zeilen ab.
// fest: Zeilen mit einem gemessenen Fehler. Steht die Geschichte schon fest (Kern), darf eine bloße Geschmacksfrage den Inhalt einer Zeile nicht austauschen, sonst fehlt später der Grund.
// Eine neue Zeile darf nicht über den Text reden, und „I don't want to be a burden“ bleibt in der Ich-Form, „You laugh in the chat“ beim Zuschauer
const ICH = /\b(i|i'm|me|my|we|us|our|ich|mir|mich|mein\p{L}*|wir|uns|unser\p{L}*)\b/iu;
const passtRein = (alt, neu) => !redetUeberText(neu) && !(alt?.stimme === 'jammern' && ICH.test(alt.text) && !ICH.test(neu)) && !(alt && /^(you|du)\b/i.test(rein(alt.text)) && !DU.test(neu) && !ICH.test(neu));
export function setzeEin(szenen, daten, sprache, fest = null) {
  const bleibt = (nr, neu) => { const da = new Set(stichworte(rein(neu))); return !fest || fest.has(nr) || stichworte(rein(szenen[nr - 1]?.text || '')).some(w => da.has(w)); };
  const text = x => kurz(x?.text, 160), ersatz = new Map((Array.isArray(daten?.ersatz) ? daten.ersatz : []).slice(0, 8).filter(x => text(x).length > 5 && bleibt(+x.nr, text(x)) && passtRein(szenen[+x.nr - 1], text(x))).map(x => [+x.nr, text(x)])), dazu = (Array.isArray(daten?.dazu) ? daten.dazu : []).slice(0, szenen.reduce((n, z) => n + z.text.split(/\s+/).length, 0) < 85 ? 3 : 0).filter(x => text(x).length > 5 && !redetUeberText(text(x)));
  return alsSzenen({ zeilen: szenen.flatMap((s, i) => [{ wer: s.stimme === 'jammern' ? 'G' : 'S', text: ersatz.get(i + 1) || s.text }, ...dazu.filter(x => +x.nach === i + 1).map(x => ({ wer: 'S', text: text(x) }))]) }, sprache);
}

// ---------- Prüfen
const BRUTAL = /\b(blood\w*|bleed\w*|gore|corpse|dead body|murder\w*|kill\w*|stab\w*|knife|knives|guns?|pistol|rifle|suicide|rape\w*|sex\w*|naked|behead\w*|strangl\w*|blut\w*|leiche\w*|mord\w*|ermord\w*|töte\w*|getötet|erstech\w*|messer|pistole\w*|gewehr\w*|waffe\w*|selbstmord|vergewalt\w*|nackt\w*|enthaupt\w*)\b/iu;
const ERFUNDEN = /%|\b(percent|studies|study shows?|scientists?|researchers?|according to|statistics?|prozent|studien?|forscher\w*|wissenschaft\w*|laut einer|statistik\w*)\b/iu, SPRUCH = /believe in yourself|never give up|follow your dreams?|sky is the limit|glaub(e)? an dich|gib niemals auf|folge deinen träumen|du schaffst das/i;
const DU = /\b(you|your|you're|du|dir|dich|dein\p{L}*)\b/iu;
const verbotenes = art => (art === 'geschichte' ? BRUTAL : new RegExp(`${ERFUNDEN.source}|${SPRUCH.source}|${BRUTAL.source}`, 'iu'));
export function maengelArt(szenen, art, sprache) {
  const w = szenen.reduce((n, s) => n + s.text.split(/\s+/).length, 0), liste = textMaengel(szenen, sprache).filter(m => !/Schulbuch|Leerer Satz|sagt nur, wo man ist|Anfang ist langweilig/.test(m.was)).map(m => `Zeile ${m.nr + 1}: ${m.was}`);
  if (w < 70 || w > 135) liste.push(`Der Text hat ${w} Wörter, er soll 75 bis 125 haben.`); if (szenen.length < 12) liste.push(`Der Text hat nur ${szenen.length} Zeilen, es sollen mindestens 13 sein.`);
  if (!DU.test(rein(szenen.slice(0, 3).map(s => s.text).join(' ')))) liste.push('In den ersten 3 Zeilen kommt der Zuschauer nicht vor.');
  szenen.forEach((s, i) => { const t = rein(s.text), v = t.match(verbotenes(art)); if (v) liste.push(`Zeile ${i + 1}: „${v[0]}“ ist nicht erlaubt.`); if (eigene.has(t.toLowerCase())) liste.push(`Zeile ${i + 1} ist aus dem Vorbild abgeschrieben.`); });
  const BINDE = /\b(then|but|so|because|when|until|if|and|while|before|after|dann|aber|also|weil|als|wenn|bis|und|während|bevor|nachdem|denn|doch)\b/i;
  szenen.forEach((s, i) => { if (/^\W*(because|weil)\b[^,]*$/i.test(rein(s.text))) liste.push(`Zeile ${i + 1} ist kein ganzer Satz, sie fängt mit „${s.text.match(/\p{L}+/u)[0]}“ an. Häng sie an die Zeile davor.`); });
  if (art === 'geschichte' && szenen.length > 8 && szenen.filter(s => BINDE.test(rein(s.text))).length < 4) liste.push('Es klingt wie eine Liste. Verbinde mindestens fünf Zeilen mit „dann“, „aber“, „weil“ oder „als“, damit eine Zeile aus der anderen folgt.');
  if (art === 'geschichte' && !szenen.slice(-4).some(s => /\b(if|but|unless|wenn|aber|falls|sonst|gibst|behältst)\b/i.test(rein(s.text)))) liste.push('Am Ende fehlt, was die beiden Auswege kosten. Schreib die letzten zwei Zeilen so: Wenn du das eine tust, passiert ... Wenn du das andere tust, passiert ...');
  if (szenen.length > 8 && szenen.filter(s => s.text.split(/\s+/).length >= 8).length < 2) liste.push('Fast alle Zeilen sind gleich kurz, das klingt abgehackt. Mach mindestens vier Zeilen 8 bis 11 Wörter lang.');
  if (art === 'motivation' && !szenen.slice(-3).some(s => /\?/.test(s.text))) liste.push('Am Ende fehlt die Frage für die Kommentare.');
  return liste;
}
const FRAGE = { en: (a, b) => `What would you do? *${a}* or *${b[0].toLowerCase()}${b.slice(1)}?*`, de: (a, b) => `Was würdest du tun? *${a}* oder *${b[0].toLowerCase()}${b.slice(1)}?*` };
const saubereWahl = w => { const l = (Array.isArray(w) ? w : []).map(x => rein(kurz(x, 40)).replace(/[.!?"“”„]/g, '').replace(/^(or|oder|you|du)\s+/i, '').trim()).filter(x => x && x.length <= 26 && x.split(' ').length <= 4 && !/\b(or|oder)\b|,/i.test(x)); return l.length === 2 && l[0].toLowerCase() !== l[1].toLowerCase() ? l.map(x => x[0].toUpperCase() + x.slice(1)) : null; };

// ---------- Schreiben. Ohne Thema nimmt der Bot einen fertigen Kern, der noch nicht dran war (kerne.js).
export async function schreibeArt(einstellungen, art, thema, sprache, melde) {
  const frage = (text, mehr) => frageKI(einstellungen, [SYSTEM(sprache), { role: 'user', content: text }], mehr), geschichte = art === 'geschichte', entwuerfe = [], kern = thema ? null : naechsterKern(art, sprache), start = [...`${thema}${kern?.id || ''}`].reduce((n, c) => n + c.codePointAt(0), 0); let problem = null;
  melde(geschichte ? 'KI denkt sich eine Geschichte aus …' : 'KI schreibt die Rede …');
  for (let v = 0; v < 3 && entwuerfe.length < (vielFrei(einstellungen) ? 2 : 1); v++) try {
    if (entwuerfe.length) melde('KI schreibt einen zweiten Entwurf zum Vergleich …');
    const a = await frage(geschichte ? geschichtePrompt(thema, sprache, (start + v) % 2 ? 'uhr' : 'dilemma', kern) : motivationPrompt(thema, sprache, start + v, kern), { temperatur: 0.9, start: v }), szenen = alsSzenen(a.daten, sprache), wahl = kern?.wahl || saubereWahl(a.daten?.wahl);
    if (szenen.length < 9 || (geschichte && !wahl)) continue; // Ohne zwei klare Antworten fehlt der Geschichte das Ende
    entwuerfe.push({ szenen, wahl, plan: kern ? { kern: kern.text } : a.daten?.plan, titel: rein(kurz(a.daten?.titel, 80)), anbieter: a.anbieter, modell: a.modell, n: maengelArt(szenen, art, sprache).length });
  } catch (e) { problem = e; if (entwuerfe.length) break; }
  if (!entwuerfe.length) throw problem || new Error('Die KI hat keinen brauchbaren Text geliefert. Bitte noch einmal versuchen.');
  entwuerfe.sort((a, b) => a.n - b.n); let [e] = entwuerfe, kritik = [];
  try {
    melde(entwuerfe.length > 1 ? 'Ein strenger Testzuschauer vergleicht beide Entwürfe …' : 'Ein strenger Testzuschauer hört den Text zum ersten Mal …');
    const d = (await frage(testPrompt(entwuerfe.map(x => x.szenen), art), { temperatur: 0.3, nichtModell: e.modell, start: 1 })).daten || {}; if (entwuerfe[1] && entwuerfe[1].n - e.n < 4 && /^\W*b\b/i.test(String(d.besser ?? ''))) e = entwuerfe[1]; // hält der Zuschauer B für besser, gewinnt B, außer B hat viel mehr Fehler
    if (!entwuerfe[1] || (/^\W*b\b/i.test(String(d.besser ?? '')) ? e === entwuerfe[1] : e === entwuerfe[0])) kritik = (Array.isArray(d.schwach) ? d.schwach : []).filter(x => e.szenen[+x?.nr - 1] && !(geschichte && +x.nr > e.szenen.length - 2) && kurz(x.was, 120)).slice(0, 4).map(x => `Zeile ${+x.nr}: ${kurz(x.was, 120)}`);
  } catch (f) { melde(`Testzuschauer übersprungen: ${f.message}`); }
  for (let runde = 0; runde < 2; runde++) {
    const maengel = maengelArt(e.szenen, art, sprache), alle = [...(runde ? [] : kritik), ...maengel]; if (alle.length < 1 + runde) break;
    melde(`Der Entwurf hat ${alle.length} Schwächen, die KI bessert die Zeilen nach …`);
    try {
      const neu = setzeEin(e.szenen, (await frage(lektorPrompt(e, alle, art, sprache), { temperatur: 0.6, nichtModell: e.modell, start: runde + 1 })).daten, sprache, e.plan?.kern ? new Set(maengel.map(m => +(m.match(/^Zeile (\d+)/) || [])[1])) : null), n = maengelArt(neu, art, sprache).length;
      if (neu.length >= e.szenen.length && n <= maengel.length) e = { ...e, szenen: neu };
    } catch (f) { melde(`Überarbeitung übersprungen: ${f.message}`); break; }
  }
  // Was trotz allem verboten ist, fällt weg. Bleibt zu wenig übrig, ist der Text unbrauchbar.
  let szenen = e.szenen.filter(s => !verbotenes(art).test(rein(s.text))); if (szenen.length < 9) throw new Error('Der Text war zu brutal oder voller erfundener Zahlen. Bitte noch einmal versuchen.');
  if (geschichte) { while (szenen.length > 9 && /\?\W*$/.test(szenen.at(-1).text)) szenen.pop(); szenen.push(saubererBeat({ text: FRAGE[sprache](...e.wahl), stimme: 'laut', bild: { art: 'figur', pose: 'wundert' } })); } // Die Wahl schreibt der Bot, damit sie immer lesbar auf zwei Karten passt
  if (kern) merkeKern(kern.id);
  let chef = null; ({ szenen, chef } = await chefPruefung({ szenen, thema: thema || e.titel || ARTEN[art].split(' (')[0], sprache, art, mindestens: 9, frage: text => frage(text, { temperatur: 0.2, nichtModell: e.modell, start: 1 }), neueBilder: s => s }, melde));
  const b = await waehleBilder(frage, szenen, sprache, false, melde); szenen = strenger(b.szenen, sprache).map(s => ({ ...s, ...(kern?.ort && s.bild ? { bild: { ...s.bild, ort: kern.ort } } : {}), warnung: [] }));
  return { thema: thema || e.titel || ARTEN[art].split(' (')[0], art, sprache, stil: 'power', szenen, geprueft: true, ...(chef ? { chef } : {}), erfunden: geschichte, beschreibung: b.beschreibung, hashtags: b.hashtags, ...(b.stimmung ? { stimmung: b.stimmung } : {}), quellen: [], anbieter: e.anbieter, modell: e.modell };
}

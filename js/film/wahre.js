// Wahre Kriegsgeschichten: Einzelfälle aus dem Zweiten Weltkrieg, jede Angabe mit Quelle geprüft (Stand 27.12.2026). Erzählt werden Menschen, nicht Schlachten.
// Ohne KI-Schlüssel nimmt der Bot eine davon, mit Schlüssel schreibt er danach auch eigene über die Themen aus der Liste.
import { STARK } from './kriegsregie.js';
import { saubererBeat } from '../skript.js';

const wiki = (titel, seite) => ({ titel: `Wikipedia: ${titel}`, url: `https://en.wikipedia.org/wiki/${seite}` });
export const WAHRE = [
  { id: 'stigler', post: { en: "He had one more shot to a medal. He didn't take it.", de: 'Ein Abschuss fehlte ihm bis zum Orden. Er schoss nicht.' }, datei: 'fall-stigler.json', titel: { en: 'The enemy who saved a bomber', de: 'Der Feind, der einen Bomber rettete' }, quellen: [wiki('Charlie Brown and Franz Stigler incident', 'Charlie_Brown_and_Franz_Stigler_incident'), { titel: 'Air & Space Forces Magazine: When an Enemy Was a Friend', url: 'https://www.airandspaceforces.com/article/valor-when-an-enemy-was-a-friend/' }] },
  { id: 'onoda', datei: 'fall-onoda.json', post: { en: 'Nobody could tell him the war was over.', de: 'Niemand konnte ihn überzeugen, dass der Krieg vorbei war.' }, titel: { en: 'The soldier who never heard the war was over', de: 'Der Soldat, der das Kriegsende nicht glaubte' }, quellen: [wiki('Hiroo Onoda', 'Hiroo_Onoda')],
    en: `A Japanese soldier fights World War Two for *twenty-nine* years too long.
His name is *Hiroo Onoda.*
In December 1944, his army sends him to *Lubang,* a small island in the Philippines.
His order: never *surrender.*
Then American troops *land.*
Onoda hides in the jungle with three other *soldiers.*
In 1945, the war is *over.*
Planes drop *leaflets* over the jungle.
Onoda thinks it is a *trick.*
One of his men *gives up.*
The other two are *shot* over the years.
On the island, people say his group killed up to *thirty* villagers.
In the end, he is completely *alone.*
In 1974, a young traveler *finds* him.
But Onoda will only stop if his *commander* orders it.
His old commander sells *books* now.
He flies to *Lubang* and gives him the order.
Onoda puts down his *rifle.*
It still *works.*
He died in 2014. He was *ninety-one.*
When would *you* have given up?`,
    de: `Ein japanischer Soldat kämpft im Zweiten Weltkrieg *neunundzwanzig* Jahre zu lang.
Er heißt *Hiroo Onoda.*
Im Dezember 1944 schickt ihn seine Armee nach *Lubang,* eine kleine Insel auf den Philippinen.
Sein Befehl: niemals *aufgeben.*
Dann landen amerikanische *Truppen.*
Onoda versteckt sich mit drei anderen *Soldaten* im Dschungel.
1945 ist der Krieg *vorbei.*
Flugzeuge werfen *Flugblätter* über dem Dschungel ab.
Onoda hält das für eine *Falle.*
Einer seiner Männer *gibt auf.*
Die anderen zwei werden über die Jahre *erschossen.*
Auf der Insel sagen die Leute, seine Gruppe habe bis zu *dreißig* Dorfbewohner getötet.
Am Ende ist er ganz *allein.*
1974 *findet* ihn ein junger Reisender.
Aber Onoda hört nur auf, wenn sein *Kommandant* es befiehlt.
Der alte Kommandant verkauft jetzt *Bücher.*
Er fliegt nach *Lubang* und gibt ihm den Befehl.
Onoda legt sein Gewehr *nieder.*
Es *funktioniert* noch.
Er starb 2014. Er wurde *einundneunzig.*
Wann hättest *du* aufgegeben?` },
  { id: 'doss', datei: 'fall-doss.json', post: { en: 'They laughed at him because he had no gun. Then came Okinawa.', de: 'Sie verspotteten ihn, weil er keine Waffe trug. Dann kam Okinawa.' }, titel: { en: 'The soldier who refused to carry a gun', de: 'Der Soldat ohne Waffe' }, quellen: [wiki('Desmond Doss', 'Desmond_Doss'), { titel: 'U.S. Army: Pfc. Desmond Doss', url: 'https://www.army.mil/article/183328/pfc_desmond_doss_the_unlikely_hero_behind_hacksaw_ridge' }],
    en: `This soldier goes to war *without* a gun.
His name is *Desmond Doss.* He is an American medic.
The other soldiers throw *shoes* at him while he prays.
They want him *gone.*
In 1945, he lands on *Okinawa.*
His unit climbs a steep *cliff.*
Then the enemy *attacks.*
Everyone *retreats.* Except Doss.
Alone, he carries a wounded man to the *edge.*
He lowers him down on a *rope.*
Then he runs *back* for the next one.
And again. For *hours.*
“Dear God, let me get just *one* more man.”
By nightfall, he has saved *seventy-five* men.
President Truman gives him the *Medal of Honor.*
He *never* carried a weapon.
Would *you* have gone back?`,
    de: `Dieser Soldat zieht *ohne* Waffe in den Krieg.
Er heißt *Desmond Doss.* Er ist ein amerikanischer Sanitäter.
Die anderen Soldaten werfen *Schuhe* nach ihm, während er betet.
Sie wollen ihn *loswerden.*
1945 landet er auf *Okinawa.*
Seine Einheit klettert eine steile *Klippe* hoch.
Dann greift der Feind *an.*
Alle *fliehen.* Nur Doss nicht.
Allein trägt er einen verwundeten Mann bis zur *Kante.*
Er lässt ihn an einem *Seil* hinunter.
Dann rennt er *zurück* und holt den Nächsten.
Und wieder. *Stundenlang.*
„Lieber Gott, lass mich nur *einen* Mann mehr holen.“
Bis zur Nacht hat er *fünfundsiebzig* Männer gerettet.
Präsident Truman gibt ihm den höchsten *Orden* der USA.
Er trug *nie* eine Waffe.
Wärst *du* zurückgegangen?` },
  { id: 'sugihara', datei: 'fall-sugihara.json', post: { en: 'His government said no three times. He picked up his pen anyway.', de: 'Dreimal sagte seine Regierung Nein. Er nahm trotzdem den Stift.' }, titel: { en: 'The man who saved thousands with a pen', de: 'Der Mann, der Tausende mit einem Stift rettete' }, quellen: [wiki('Chiune Sugihara', 'Chiune_Sugihara')],
    en: `One man saves *thousands* of people from the war. With a *pen.*
In 1940, Chiune Sugihara is a Japanese diplomat in *Kaunas,* Lithuania.
Jewish *refugees* stand in long lines at his gate.
They need a *visa* to get out.
Sugihara asks his government *three* times.
Three times, the answer is *no.*
So he sits down and *writes* them anyway.
For *eighteen* hours a day.
Then he has to *leave.*
He even writes at the train *station.*
He throws the last visas out of the train *window.*
“Please *forgive* me. I cannot write anymore.”
After the war, he loses his *job.*
He sells light bulbs from *door* to door.
Then, in 1968, one of the people he saved *finds* him.
Would *you* have broken the rules?`,
    de: `Ein Mann rettet *Tausende* Menschen vor dem Krieg. Mit einem *Stift.*
1940 ist Chiune Sugihara japanischer Diplomat in *Kaunas,* in Litauen.
Jüdische *Flüchtlinge* stehen in langen Schlangen vor seinem Tor.
Sie brauchen ein *Visum,* um rauszukommen.
Sugihara fragt seine Regierung *dreimal.*
Dreimal ist die Antwort *Nein.*
Also setzt er sich hin und *schreibt* sie trotzdem.
*Achtzehn* Stunden am Tag.
Dann muss er *weg.*
Sogar am *Bahnhof* schreibt er weiter.
Die letzten Visa wirft er aus dem *Zugfenster.*
„Bitte *verzeiht* mir. Ich kann nicht mehr schreiben.“
Nach dem Krieg verliert er seine *Arbeit.*
Er verkauft Glühbirnen von *Tür* zu Tür.
Dann, 1968, *findet* ihn einer der Geretteten.
Hättest *du* die Regeln gebrochen?` },
  { id: 'popova', datei: 'fall-popova.json', post: { en: 'Old training planes, no parachutes, only at night.', de: 'Alte Schulflugzeuge, keine Fallschirme, mitten in der Nacht.' }, titel: { en: 'The Night Witches', de: 'Die Nachthexen' }, quellen: [wiki('Nadezhda Popova', 'Nadezhda_Popova'), wiki('Night Witches', 'Night_Witches')],
    en: `In World War Two, German soldiers hear a *whoosh* in the night.
It is an old Soviet biplane. And the pilot is a *woman.*
Her name is *Nadezhda Popova.*
She joins a flying school without telling her *parents.*
At *sixteen,* she flies alone for the first time.
In 1941, her brother is *killed* at the front.
So she goes to *war.*
Her regiment attacks at *night,* in old training planes.
They have no *parachutes.*
Near the target, she turns the engine *down.*
She glides in, almost *silent.*
Then the bombs *fall.*
German flak fires *back.*
Once, her plane comes home full of *holes.* Even her helmet.
In one night, she flies *eighteen* missions.
People say the planes sounded like *broomsticks.*
So the Germans called these women the *Night Witches.*
She becomes a *Hero* of the Soviet Union and gets a medal.
She died in 2013. She was *ninety-one.*
Would *you* have flown without a parachute?`,
    de: `Im Zweiten Weltkrieg hören deutsche Soldaten nachts ein *Rauschen.*
Es ist ein alter sowjetischer Doppeldecker. Und am Steuer sitzt eine *Frau.*
Sie heißt *Nadeschda Popowa.*
Sie geht heimlich in die Flugschule, ohne es ihren *Eltern* zu sagen.
Mit *sechzehn* fliegt sie zum ersten Mal allein.
1941 wird ihr Bruder an der Front *getötet.*
Also zieht sie in den *Krieg.*
Ihr Regiment greift bei *Nacht* an, in alten Schulflugzeugen.
Sie haben keine *Fallschirme.*
Kurz vor dem Ziel dreht sie den Motor *herunter.*
Sie gleitet heran, fast *lautlos.*
Dann fallen die *Bomben.*
Die deutsche Flak schießt *zurück.*
Einmal kommt ihr Flugzeug voller *Löcher* zurück. Sogar in ihrem Helm.
In einer Nacht fliegt sie *achtzehn* Einsätze.
Man sagt, die Flugzeuge klangen wie *Besen.*
Darum nannten die Deutschen diese Frauen *Nachthexen.*
Sie wird *Heldin* der Sowjetunion und bekommt einen Orden.
Sie starb 2013. Sie wurde *einundneunzig.*
Wärst *du* ohne Fallschirm geflogen?` },
];
// Für die KI: echte Einzelfälle mit gutem Wikipedia-Artikel, je eine Person oder ein Tier im Mittelpunkt
export const KRIEGSTHEMEN = [['Wojtek the bear, soldier in the Polish army', 'Wojtek (bear)'], ['Juan Pujol, the double agent Garbo who fooled Germany about D-Day', 'Juan Pujol García'], ['Syndrome K, the fake disease in a Rome hospital', 'Syndrome K'], ['Jack Churchill, the soldier who carried a sword and a longbow', 'Jack Churchill'], ['Virginia Hall, the spy with a wooden leg', 'Virginia Hall'], ['Witold Pilecki, the man who let himself be sent to Auschwitz', 'Witold Pilecki'], ['Joseph Medicine Crow, the last war chief', 'Joseph Medicine Crow'], ['Tsutomu Yamaguchi, who survived both atomic bombs', 'Tsutomu Yamaguchi'], ['Irena Sendler, who smuggled children out of the Warsaw ghetto', 'Irena Sendler'], ['Operation Mincemeat, the dead man who fooled Germany', 'Operation Mincemeat'], ['Nancy Wake, the White Mouse of the French Resistance', 'Nancy Wake'], ['Poon Lim, 133 days alone on a raft', 'Poon Lim']];

const MERK = 'wva.kriegsgeschichten', lies = () => { try { return JSON.parse(localStorage.getItem(MERK)) || []; } catch { return []; } }, merke = id => { try { localStorage.setItem(MERK, JSON.stringify([...lies().filter(x => x !== id), id].slice(-60))); } catch { /* voll */ } };
const naechste = liste => { const war = lies(); return liste.find(x => !war.includes(x)) || [...liste].sort((a, b) => war.indexOf(a) - war.indexOf(b))[0]; };
// Mit KI wechseln sich fertige und selbst geschriebene Geschichten ab, ohne KI kommen nur fertige
export function naechsterKriegsfall(mitKI) { const letzte = lies().at(-1), fertig = WAHRE.map(g => g.id), neu = fertig.find(id => !lies().includes(id)); return mitKI && (!neu || fertig.includes(letzte)) ? (([thema, wiki]) => ({ thema, wiki }))(KRIEGSTHEMEN.find(([t]) => t === naechste(KRIEGSTHEMEN.map(k => k[0])))) : { id: neu || naechste(fertig) }; }
export const merkeKriegsfall = merke;
const WORTE = { stigler: /stigler|charlie brown|feind\w* .*bomber|enemy .*bomber|olde pub/i, onoda: /onoda|lubang/i, doss: /\bdoss\b|hacksaw|(soldat\w*|sanitäter) ohne (waffe|gewehr)|(soldier|medic) (without|who refused) .*(gun|weapon)/i, sugihara: /sugihara/i, popova: /popo[vw]a|night witch\w*|nachthexe\w*/i };
export const bekannterFall = thema => Object.keys(WORTE).find(id => WORTE[id].test(thema)) || null;

// „kriegst du Schluckauf“ und „das war 1518“ sind kein Krieg
const KRIEG = /\b(the war|war (story|stories|hero(es)?)|(civil|great|vietnam|korean) war|ww1|krieg|krieges|kriegs\p{L}{3,}|soldier\w*|soldat\w*|bombers?|night witch\w*)(?!\p{L})/iu, KEIN_KRIEG = /\b(star wars|krieg der sterne|price wars?|preiskrieg|kleinkrieg|krieg (im|in) (de[rnm] )?(kinderzimmer|büro|körper)|spielzeugsoldat\w*|toy soldiers?|soldier ants?|bomber ?jac\w*)\b/i;
export const istWeltkrieg = t => !!t && !KEIN_KRIEG.test(t) && (STARK.test(t) || !!bekannterFall(t));
export const istKriegsthema = t => !!t && !KEIN_KRIEG.test(t) && (STARK.test(t) || KRIEG.test(t) || !!bekannterFall(t));
// „Eine Geschichte aus dem Zweiten Weltkrieg“ nennt keinen Fall, dann sucht der Bot sich einen aus
const FUELL = /(?<!\p{L})(eine?[nrms]?|the|an?|aus|über|about|from|von|vom|in|im|dem|den|der|die|das|zweite[nrs]?|erste[nrs]?|2\.?|ii|second|two|world|war|wars|ww ?2|wwii|weltkrieg\p{L}*|krieg\p{L}*|geschichten?|story|stories|wahre[nrs]?|true|real|echte[nrs]?|passiert\p{L}*|einzelf[aä]ll\p{L}*|einzelne[nrs]?|f[aä]lle?|so|mal|irgend\p{L}*|soldat\p{L}*|soldiers?|video|zeichentrick\p{L}*|strichm[aä]nnchen\p{L}*|mit|with|und|and|of|zeit|time)(?!\p{L})/giu;
export const nurAllgemein = t => !/[\p{L}\d]{2}/u.test(String(t || '').replace(FUELL, ' '));

export async function fertigeWahre(sprache, id = null) {
  const g = WAHRE.find(x => x.id === id) || WAHRE.find(x => x.id === naechsterKriegsfall(false).id), l = sprache === 'de' ? 'de' : 'en'; merke(g.id);
  const alles = { thema: g.titel[l], art: 'wahr', sprache, stil: 'film-flach', fertig: true, geprueft: true, krieg: true, stimmung: 'gross', beschreibung: g.post[l], hashtags: ['ww2', l === 'en' ? 'history' : 'geschichte', l === 'en' ? 'truestory' : 'wahregeschichte'], quellen: g.quellen };
  const r = await fetch(new URL(g.datei, import.meta.url)); if (!r.ok) throw new Error('Die fertige Geschichte konnte nicht geladen werden. Bitte noch einmal versuchen.'); const d = await r.json(), texte = g[l] ? g[l].split('\n') : d.szenen.map(s => s[l]);
  return { ...alles, figuren: d.figuren, szenen: texte.map((text, i) => ({ ...saubererBeat({ text, stimme: 'laut', bild: null }), stimme: 'laut', film: { ...(d.film?.[i] || d.szenen[i].film), ...(l === 'de' ? d.nurDe?.[i] || d.szenen?.[i].nurDe : {}) } })) };
}

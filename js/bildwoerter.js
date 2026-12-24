// Welches Symbol gehört zu welchem Wort? Gratis-KIs greifen oft daneben, darum kennt der Bot die häufigsten Dinge selbst.
// Je Zeile: Symbol, englische Wörter, deutsche Wörter. Nur eindeutige Wörter, sonst zeigt das Bild etwas Falsches.
const LISTE = `🚪|door doors|tür türen
🔑|key keys|schlüssel
🧠|brain brains|gehirn gehirne hirn
👃|nose noses|nase nasen
👂|ear ears|ohr ohren
👀|eyes|augen
👁️|eye|auge
👅|tongue|zunge
🦷|tooth teeth|zahn zähne
🖐️|hand hands fingers|hand hände finger
🦶|foot feet toes|fuß füße zehen
🦴|bone bones|knochen
💪|muscle muscles|muskel muskeln
❤️|heart hearts|herz herzen
🩸|blood|blut
🥱|yawn yawns yawning yawned|gähnen gähnt gähnst gähner
🤧|sneeze sneezes sneezing|niesen niest niest
😂|laugh laughs laughing|lachen lacht lachst
😭|cry crying tears|weinen weint tränen
🎵|song songs tune tunes melody humming hum chorus|lied lieder melodie ohrwurm
🎤|sing singing sings|singen singst singt
📻|radio|radio
🎸|guitar|gitarre
🎧|headphones|kopfhörer
📱|phone phones smartphone|handy handys smartphone
💻|laptop computer computers|laptop computer
⌨️|keyboard typing|tastatur tippen
📺|tv television|fernseher
🔋|battery batteries|akku akkus batterie batterien
🔌|cable plug usb charger|kabel stecker usb ladekabel
💡|lamp bulb|lampe glühbirne
🔦|flashlight|taschenlampe
📷|camera cameras photo photos|kamera foto fotos
⏰|alarm|wecker
⏱️|seconds stopwatch|sekunden stoppuhr
🕐|clock hours|uhr stunden
📅|days weeks|tage wochen
🌙|moon night|mond nacht nachts
☀️|sun sunlight sunshine|sonne sonnenlicht
⭐|star stars|stern sterne
🌍|earth planet|erde planet
🚀|rocket rockets|rakete raketen
🌧️|rain raining|regen regnet
☁️|cloud clouds|wolke wolken
❄️|snow|schnee
🧊|ice|eis eiswürfel
⚡|lightning electricity|blitz blitze strom
🌈|rainbow|regenbogen
🌊|ocean sea wave waves|meer ozean welle wellen
💧|water|wasser
🫧|bubbles bubble foam|blasen bläschen schaum
🔥|fire flame flames|feuer flamme flammen
💨|air wind breath|luft wind atem
🌡️|temperature heat hot warm|temperatur hitze heiß warm
🥶|cold freezing|kalt kälte
🌳|tree trees|baum bäume
🌱|plant plants|pflanze pflanzen
🌹|flower flowers rose|blume blumen rose
🍂|leaves|blätter laub
🐶|dog dogs puppy|hund hunde welpe
🐱|cat cats kitten|katze katzen
🐭|mouse mice|maus mäuse
🐦|bird birds|vogel vögel
🐟|fish|fisch fische
🐝|bee bees|biene bienen
🐜|ant ants|ameise ameisen
🕷️|spider spiders|spinne spinnen
🦟|mosquito mosquitoes mosquitos|mücke mücken
🦋|butterfly butterflies|schmetterling schmetterlinge
🐍|snake snakes|schlange schlangen
🐘|elephant elephants|elefant elefanten
🐴|horse horses|pferd pferde
🐮|cow cows|kuh kühe
🐵|monkey monkeys|affe affen
🐻|bear bears|bär bären
🐙|octopus|oktopus krake
🦠|bacteria germs virus|bakterien keime virus
🍎|apple apples|apfel äpfel
🍌|banana bananas|banane bananen
🍋|lemon lemons|zitrone zitronen
🍓|strawberry strawberries|erdbeere erdbeeren
🍞|bread toast|brot brote toast
🧀|cheese|käse
🍕|pizza|pizza
🍟|fries|pommes
🍪|cookie cookies|keks kekse
🍫|chocolate|schokolade
🍿|popcorn|popcorn
🥔|potato potatoes chips|kartoffel kartoffeln chips
🧅|onion onions|zwiebel zwiebeln
🥕|carrot carrots|karotte karotten möhre
🌶️|chili spicy|chili scharf
🥚|egg eggs|ei eier
🥛|milk|milch
☕|coffee mug|kaffee tasse
🍵|tea|tee
🥤|soda cola drink straw|limo cola getränk strohhalm
🧂|salt|salz
🍬|candy sugar|bonbon bonbons zucker süßigkeiten
🍳|pan stove|pfanne herd
🍴|fork|gabel
🥄|spoon|löffel
🔪|knife|messer
🍽️|dishes plate plates|teller geschirr
🗑️|trash garbage|müll mülleimer
🛍️|bag bags|tüte tüten
📦|box package|kiste paket karton schachtel
🧹|crumbs dust broom|krümel staub besen
🧽|sponge|schwamm
🧼|soap|seife
🚿|shower|dusche
🛁|bath bathtub|bad badewanne
🚽|toilet|toilette klo
🪥|toothbrush|zahnbürste
🪞|mirror mirrors|spiegel
🛏️|bed|bett
🛋️|couch sofa|couch sofa
🪑|chair|stuhl
🪟|window|fenster
🏠|house home|haus zuhause
🏫|school class|schule klasse
📚|books homework|bücher hausaufgaben
📖|book|buch
✏️|pencil|bleistift
🖊️|pen|kugelschreiber
📝|list notes|liste zettel
🗃️|drawer|schublade
🎬|movie movies film scene scenes|film filme szene szenen
🎲|dice game games|würfel spiel spiele
🧩|puzzle|puzzle rätsel
🎈|balloon balloons|ballon luftballon
🎁|gift gifts|geschenk geschenke
💰|money|geld
🪙|coin coins|münze münzen
🚗|car cars driving|auto autos
🚌|bus|bus
🚆|train|zug bahn
🚲|bike bicycle|fahrrad
✈️|plane airplane|flugzeug
🚢|ship boat|schiff boot
🛞|wheel wheels tire|rad räder reifen
👕|shirt clothes|hemd kleidung
👖|pants pocket pockets|hose hosentasche
🧦|sock socks|socke socken
👟|shoe shoes sneakers|schuh schuhe
🧤|gloves|handschuhe
👓|glasses|brille
☂️|umbrella|regenschirm
🔬|scientists researchers study studies experiment lab|forscher wissenschaftler studie studien versuch experiment labor
🔁|loop repeat repeats|schleife wiederholt wiederholung
🔊|loud noise sound sounds|laut lärm geräusch geräusche
🔇|silence quiet silent|stille leise still
🧲|magnet magnets|magnet magnete
🔨|hammer|hammer
✂️|scissors|schere
🪜|ladder|leiter
🧳|suitcase luggage|koffer
🎒|backpack|rucksack
💤|sleep asleep|schlaf schläft schlafen
💭|thought thoughts memory memories|gedanke gedanken erinnerung erinnerungen
💬|comments|kommentare
📲|send share|schick teile`;

const JE = { en: new Map(), de: new Map() };
for (const z of LISTE.split('\n')) { const [e, en, de] = z.split('|'); for (const w of en.split(' ')) JE.en.set(w, e); for (const w of de.split(' ')) JE.de.set(w, e); }

// Alle Dinge in einem Satz, das betonte zuerst: [{ wort, icon }]
export function dinge(text, sprache) {
  const teile = [...String(text).matchAll(/\*([^*]+)\*|([^\s*]+)/g)].flatMap(m => (m[1] ?? m[2]).split(/\s+/).map(w => ({ wort: w.toLowerCase().replace(/[^\p{L}]/gu, ''), betont: m[1] != null })));
  const gefunden = teile.filter(w => JE[sprache].has(w.wort)).map(w => ({ ...w, icon: JE[sprache].get(w.wort) }));
  return [...gefunden.filter(w => w.betont), ...gefunden.filter(w => !w.betont)].filter((w, i, a) => a.findIndex(x => x.icon === w.icon) === i);
}
// Sätze wie „kein Kabel“ oder „It's not the door“: Das Symbol wird durchgestrichen, sonst zeigt das Bild das Gegenteil vom Satz.
export function verneint(text, wort, sprache) {
  const t = text.toLowerCase().replace(/[*’]/g, x => (x === '*' ? '' : "'")), i = t.indexOf(wort); if (i < 0) return false;
  return (sprache === 'en' ? /\b(no|without|not (the|a|an|your|because of the))\s+(\w+\s+)?$/ : /(^|\s)(kein\w*|ohne|nicht (der|die|das|dein\w*|wegen))\s+([\p{L}]+\s+)?$/u).test(t.slice(0, i));
}

// Was tut die Person? Nur wenn der Satz es eindeutig sagt.
const TUN = {
  en: [
    [/\byawn\w*/, 'gaehnt'], [/\bsneez\w*/, 'niest'], [/\b(laugh\w*|giggl\w*)/, 'lacht'], [/\b(cry|cries|crying|cried)\b/, 'weint'], [/\b(shiver\w*|freezing|goosebumps?|(feel|get|are|so) cold)\b/, 'friert'], [/\b(sweat\w*|(feel|get|so) hot)\b/, 'schwitzt'],
    [/\b(brush\w* (your|his|her|their) teeth|toothbrush)\b/, 'putzt'], [/\b(drink|drinks|drinking|drank|sip|sips)\b/, 'trinkt'], [/\b(eat|eats|eating|ate|chew\w*|bite|bites|taste|tastes)\b/, 'isst'], [/\b(cook|cooks|cooking|stir|stirs|stirring)\b/, 'kocht'], [/\b(wipe|wipes|wiping|scrub\w*|clean (up|the|your)|cleaning)\b/, 'wischt'],
    [/\b(typing|you type|email|emails|work on your laptop)\b/, 'tippt'], [/\b(on the phone|phone call|calls? (your|someone)|calling)\b/, 'telefoniert'], [/\bopen(s|ed|ing)? (the|a|your|that|every) (\w+ )?door\b/, 'oeffnet'], [/\b(you|people) (read|reads)\b|\breading\b/, 'liest'], [/\b(carry|carries|carrying|lift|lifts|lifting)\b/, 'traegt'],
    [/\b(look|looks|looking|search|searching) (everywhere|for)\b|\bwhere (is|are) (my|your)\b/, 'sucht'], [/\b(listen|listens|listening|you (also )?hear|hears)\b/, 'lauscht'], [/\b(comment|comments|send this|share this)\b/, 'handy'],
    [/\b(fall|falls|fell|falling) asleep|\b(sleep|sleeps|sleeping|nap)\b/, 'schlaeft'], [/\b(tired|exhausted|sleepy)\b/, 'muede'], [/\b(run|runs|running|sprint)\b(?! out)/, 'rennt'], [/\b(walk|walks|walking)\b/, 'geht'], [/\b(sit|sits|sitting|driving)\b/, 'sitzt'], [/\b(scroll\w*|texting|on your phone)\b/, 'handy'], [/\b(forg[eo]t\w*|wonder\w*|think|thinking|remember)\b/, 'denkt'], [/\b(jump|scared|shock\w*|flinch\w*)\b/, 'erschrickt'], [/\b(yell\w*|shout\w*|scream\w*|sing|singing|out loud)\b/, 'schreit']],
  de: [
    [/gähn/, 'gaehnt'], [/\b(niest|niesen|nieser)\b/, 'niest'], [/\b(lach\w*|kicher\w*)/, 'lacht'], [/\b(weinst|weint|weinen|heulst|heulen)\b/, 'weint'], [/\b(frier\w*|zitterst|gänsehaut|(ist|wird) dir kalt)/, 'friert'], [/\b(schwitz\w*|(ist|wird) dir (heiß|warm))/, 'schwitzt'],
    [/zähne ?putz|putzt? (du |dir )*(die |deine )?zähne|zahnbürste/, 'putzt'], [/\b(trinkst|trinkt|trinken)\b/, 'trinkt'], [/\b(isst|essen|kaust|kauen|beißt|schmeckt)\b/, 'isst'], [/\b(kochst|kocht|kochen|rührst)\b/, 'kocht'], [/\b(wischst|wischt|wischen|schrubb\w*)\b/, 'wischt'],
    [/\b(tippst|tippen|e-?mails?)\b/, 'tippt'], [/\b(telefonier\w*|rufst .* an|am telefon)\b/, 'telefoniert'], [/\bmachst .*tür|öffnest .*tür|tür .*(öffnest|auf\b)/, 'oeffnet'], [/\b(liest|lesen)\b/, 'liest'], [/\b(trägst|schleppst|hebst)/, 'traegt'],
    [/\b(suchst|suchen)\b/, 'sucht'], [/\b(hörst|hören|lauschst)/, 'lauscht'], [/kommentare?\b|schick (das|es)|teile? (das|es)/, 'handy'],
    [/\b(schläfst|schläft|schlafen|einschl\w*)/, 'schlaeft'], [/(müde|erschöpft)/, 'muede'], [/\b(rennst|rennt|rennen)\b/, 'rennt'], [/\b(gehst|geht|läufst) (in|zu|durch|los)/, 'geht'], [/\b(sitzt|sitzen)\b/, 'sitzt'], [/\b(scroll\w*|am handy)\b/, 'handy'], [/\b(vergisst|vergessen|überlegst|denkst|fragst dich)\b/, 'denkt'], [/\b(erschr\w*|zuckst)\b/, 'erschrickt'], [/\b(schreist|schreien|rufst|singst|sing)\b/, 'schreit']],
};
// „Du putzt nicht dein ganzes Zimmer“: Dann zeigt das Bild die Handlung lieber nicht.
const NICHT = { en: /\b(not|never|cannot|without|nobody)\b|n['’]t\b/, de: /(^|\s)(nicht|nie|niemals|ohne|niemand|kein\p{L}*)(?!\p{L})/u };
// „Soap eats fat“: Hier isst kein Mensch. Solche Formen zählen nur nach einer Person.
const DING_TUT = /(?<!\b(someone|everyone|everybody|somebody|anyone|friend|he|she|who)( else)? )\b(eats|drinks|sips|bites|tastes|cooks|stirs|wipes|carries|lifts|hears|cries|laughs|runs|sleeps|walks|sits)\b/g;
const MENSCH = /(^|[^\p{L}])(du|dir|dich|dein\p{L}*|man|jemand\p{L}*|wir|ich|mir|alle|leute|menschen|personen|forscher|freund\p{L}*)(?!\p{L})/u;
export const haltung = (text, sprache) => { const t = text.toLowerCase().replace(/\*/g, '').replace(DING_TUT, ''); if (NICHT[sprache].test(t) || (sprache === 'de' && !MENSCH.test(t) && !/kommentar|schick|teil/.test(t))) return null; return TUN[sprache].find(([m]) => m.test(t))?.[1] || null; };

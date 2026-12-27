// Welches Symbol gehört zu welchem Wort? Gratis-KIs greifen oft daneben, darum kennt der Bot die häufigsten Dinge selbst.
// Je Zeile: Symbol, englische Wörter, deutsche Wörter. Nur eindeutige Wörter, sonst zeigt das Bild etwas Falsches.
import { SELTEN } from './woerterbuch.js';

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
💪|muscle muscles arm arms elbow|muskel muskeln arm arme ellbogen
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
📱|screen display phone phones smartphone|handy handys smartphone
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
⚡|lightning electricity power zap zaps zapped jolt spark sparks buzz|blitz blitze strom
🌈|rainbow|regenbogen
🌊|ripple ripples pond ocean sea wave waves|meer ozean welle wellen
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
🐕|dog dogs puppy|hund hunde welpe
🐈|cat cats kitten|katze katzen
🐁|mouse mice|maus mäuse
🐦|bird birds|vogel vögel
🐟|fish|fisch fische
🐝|bee bees|biene bienen
🐜|ant ants|ameise ameisen
🕷️|spider spiders|spinne spinnen
🦟|mosquito mosquitoes mosquitos|mücke mücken
🦈|shark sharks|hai haie
🐋|whale whales|wal wale
🦁|lion lions|löwe löwen
🐺|wolf wolves|wolf wölfe
🐧|penguin penguins|pinguin pinguine
🐓|rooster hen chickens|huhn hühner hahn
🐖|pig pigs|schwein schweine
🐑|sheep|schaf schafe
🐇|rabbit rabbits bunny|hase hasen
🦉|owl owls|eule eulen
🦋|butterfly butterflies|schmetterling schmetterlinge
🐍|snake snakes|schlange schlangen
🐘|elephant elephants|elefant elefanten
🐎|horse horses|pferd pferde
🐄|cow cows|kuh kühe
🐒|monkey monkeys|affe affen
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
🥛|milk glass|milch trinkglas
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
🫙|jar jars|glas marmeladenglas
🧺|laundry washing|wäsche waschmaschine
🪧|sign|schild plakat
🛡️|shield|schutzschild
🗡️|sword swords|schwert schwerter
🧭|compass north|kompass nadel norden
🪢|rope ropes knot|seil seile knoten
🏰|castle castles|burg burgen schloss
👑|crown|krone
⚓|anchor|anker
🌅|sunset sunrise|sonnenuntergang sonnenaufgang
🥜|nut nuts peanut peanuts|nuss nüsse erdnuss
🍩|donut donuts|donut donuts
🧥|jacket sweater coat|jacke pullover mantel
🩺|stethoscope|stethoskop
💉|needle needles injection vaccine|spritze impfung
🪨|rock rocks stone stones|stein steine felsen
🧪|chemical chemicals gas acid|chemie gas säure
🔭|telescope|teleskop fernrohr
🗺️|map maps|karte landkarte
🏆|trophy prize|pokal preis
⚽|ball soccer football|ball fußball
🕹️|video videogame controller|videospiel controller
🏝️|island islands|insel inseln
🌋|volcano lava|vulkan lava
🏔️|mountain mountains|berg berge gipfel
🌵|cactus desert|kaktus wüste
🧱|wall walls brick bricks|mauer wand wände ziegel
⛄|snowman|schneemann
🪵|wood log|holz
🍄|mushroom mushrooms|pilz pilze
🦵|leg legs knee|bein beine knie
🫁|lung lungs|lunge lungen
💥|explosion explodes boom bang|explosion explodiert bumm peng knall
🌪️|tornado storm|tornado sturm
⚙️|machine machines engine motor|maschine maschinen motor triebwerk
🔧|wrench tool tools|werkzeug
💵|dollar dollars cash million|euro dollar million
💸|broke spend|pleite ausgeben
🏦|bank|bank
📰|newspaper news|zeitung nachrichten
✉️|letter mail|brief briefe
📄|paper|papier
🧻|tissue|taschentuch klopapier
💊|pill pills medicine|tablette tabletten medizin
🛒|cart groceries supermarket|einkaufswagen supermarkt
🕯️|candle candles|kerze kerzen
🧃|juice|saft
🍷|wine|wein
🍺|beer|bier
🥩|meat steak|fleisch
🍗|chicken|hähnchen
🍚|rice|reis
🍝|pasta spaghetti noodles|nudeln spaghetti
🍔|burger burgers hamburger|burger
🌽|corn|mais
🍅|tomato tomatoes|tomate tomaten
🍇|grapes|trauben
🍒|cherry cherries|kirsche kirschen
🥥|coconut|kokosnuss
🍍|pineapple|ananas
🥑|avocado|avocado
🍯|honey|honig
🥣|soup cereal breakfast|suppe müsli frühstück
🧈|butter|butter
🎂|cake birthday|kuchen torte geburtstag
🍦|icecream|eiscreme
🚁|helicopter|hubschrauber
🚑|ambulance|krankenwagen
🚦|traffic|ampel
🌉|bridge|brücke
👗|dress|kleid
🎩|hat|hut
💍|ring diamond|ring diamant
👶|baby babies|baby babys
🥇|gold medal|gold medaille
🛰️|satellite satellites signal|satellit satelliten signal
🤖|robot robots ai|roboter ki
👻|ghost ghosts|geist geister
☄️|asteroid comet meteor|asteroid komet meteorit
🧬|dna genes|dna gene
🔗|chain|kette
📏|inch inches meters feet tall|zentimeter meter
🎨|color colors paint blue red green yellow|farbe farben blau rot grün gelb
🥁|drum drums|trommel
🎹|piano|klavier
🏺|ancient vase|antike vase
🧴|lotion shampoo bottle perfume|flasche shampoo creme parfüm
🧵|thread|faden
🐾|paw paws tail|pfote pfoten schwanz
🕸️|web|netz spinnennetz
🐚|shell shells|muschel muscheln
👣|steps footsteps footprints|schritte spuren fußspuren
🧊|frozen freezes freeze fridge|gefriert gefroren kühlschrank
☁️|steam smoke fog sky|dampf rauch nebel himmel
🌍|world gravity|welt
💨|blows|weht
🩹|wound wounds bandage|wunde pflaster
🍽️|hungry hunger|hunger hungrig
🕳️|hole holes|loch löcher
🛬|landing|landung
💼|job work boss|arbeit job beruf
🎓|university exam|studium prüfung
📐|corner corners angle|ecke ecken winkel
🪙|copper metal|metall kupfer
🍃|grass|gras wiese
🧠|mind|verstand
👋|goodbye hello|tschüss hallo
🎆|fireworks|feuerwerk
🏃|race|rennen wettrennen
🦺|safety|sicherheit
🔒|lock locked|schloss gesperrt
🧣|scarf winter|schal winter
🌼|spring|frühling
🧮|numbers math|zahlen mathe
👄|mouth lips lip|mund lippe lippen
🦷|jaw|kiefer
🐹|hamster hamsters|hamster
🦓|zebra zebras|zebra zebras
🚩|flag flags|fahne flagge
💤|snore snores snoring pillow dream dreams|schnarcht schnarchen kissen traum träume
🤯|forehead headache|stirn kopfschmerzen
🧍|skin body|haut körper
💇|hair haircut|haar haare
🧔|beard|bart
💅|nail nails|nagel fingernagel
🌫️|fog foggy|nebel neblig
🌜|dark evening|dunkel abend abends
🗳️|vote voted votes election|abstimmung wahl gewählt
📦|delivery|lieferung
🥫|can|dose
🪫|energy|energie
🌸|smell scent|duft geruch
🤢|poison toxic|gift giftig
⛏️|mine dig|graben bergwerk
🧟|zombie zombies|zombie zombies
🛸|alien aliens ufo|alien aliens ufo
🪦|grave tomb|grab
🏛️|museum temple law laws|museum tempel gesetz
🏭|factory factories|fabrik fabriken
🏢|building office tower|gebäude büro turm
🏨|hotel|hotel
🛗|elevator|aufzug
🚪|room exit|ausgang
🍼|bottle|babyflasche
🥶|chill|frost
🧂|salty|salzig
🍬|sweet|süß
🍋|sour|sauer
🌶️|hot sauce pepper|pfeffer
🐾|fur|fell
🪶|feather feathers wing wings|feder federn flügel
🥚|nest|nest
🗑️||müllabfuhr
💿|vinyl|schallplatte
⏪|rewind rewinds|spult zurückspulen
🎵|chorus tune|refrain strophe
👏|applause clapping|applaus beifall
🪐|mars planet|mars planet
⛅|weather|wetter
🦶|barefoot|barfuß
🌽|starch kernel kernels|maiskorn
⏳|time slower slow age|zeit langsamer alter
🏎️|fast faster speed|schnell schneller tempo
🧊|cooler|kühler
🪨|heavy weight|schwer gewicht
🔥|burn burns burning|brennt verbrennt
💡|idea light lights|idee licht lichter
📸|picture pictures|bild bilder
🎧|music|musik
👔|tie|krawatte
🎒|student|rucksäcke
🧪|liquid mix|flüssigkeit mischung
📲|send share|schick teile`;

const buch = liste => { const m = { en: new Map(), de: new Map() }; for (const z of liste.split('\n')) { const [e, en, de] = z.split('|'); for (const w of en.split(' ')) if (w && !m.en.has(w)) m.en.set(w, e); for (const w of de.split(' ')) if (w && !m.de.has(w)) m.de.set(w, e); } return m; };
const JE = buch(LISTE), JE2 = buch(SELTEN);
// Steht das Wort nicht in der Liste, helfen die Endung („Bananas“) und im Deutschen der letzte Teil („Kinderzimmertür“).
const FALSCHER_FREUND = /beschwerde|schwester|western|schleier|umkreis|neurose|prognose|überfall|zufall|augenblick|vorhand|allerhand|verstand/;
const suche = (w, sprache, liste = JE) => {
  const m = liste[sprache]; if (m.has(w)) return m.get(w); if (w.length < 4) return null;
  if (liste === JE && JE2[sprache].has(w)) return JE2[sprache].get(w); // „Krankenhaus“ ist kein Haus
  for (const e of sprache === 'en' ? ['s', 'es'] : ['n', 'en', 's', 'e', 'er']) if (w.endsWith(e) && w.length - e.length > (e === 's' && sprache === 'en' ? 2 : 3) && m.has(w.slice(0, -e.length))) return m.get(w.slice(0, -e.length));
  if (sprache === 'de' && w.length > 6 && !FALSCHER_FREUND.test(w)) for (let i = 3; i <= w.length - 4; i++) if (m.has(w.slice(i))) return m.get(w.slice(i));
  return null;
};

// Redewendungen, bei denen das einzelne Wort ein falsches Bild gibt: „the roof of your mouth“ ist kein Haus. Sternchen dürfen überall stehen.
const wendung = l => l.map(([suchen, statt]) => [new RegExp(`(?<![\\p{L}])${suchen.replace(/ /g, '\\*?\\s+\\*?')}${/\(\?=[^)]*\)$/.test(suchen) ? '' : '(?![\\p{L}])'}`, 'giu'), statt]);
const WENDUNG = {
  en: wendung([['roof of (?:your|the|my|our) mouth', 'mouth'], ['ear ?drums?', 'ear'], ['hot ?dogs?', 'sausage'], ['(?:a )?piece of cake', 'easy'], ['raining cats and dogs', 'raining'], ['charley horses?', 'muscle'], ['fast food', 'burger'], ['bridge of (?:your|the|my) nose', 'nose'], ['palms? of (?:your|the|my) hands?', 'hand'], ['mouth of (?:the|a) (?:river|cave)', 'river'],
    ['(?:cell ?)?phones?(?: rings?)?', 'phone'], ['(?:white|red) blood cells?', 'blood'], ['couch potato(?:es)?', 'couch'], ['waves? of (?=pain|heat|fear|panic|cold)', ''], ['(?:the )?key (?=is|to|was|point|part|lies)', ''], ['guinea pigs?', 'hamster'], ['an arm and a leg', 'money'], ['elephant in the room', 'secret'], ['(?:pull\\w*|pulling) (?:your|my) leg', 'joke']]),
  de: wendung([['(?:null|keinen|kein|bock auf) bock', ''], ['schwein gehabt', 'glück'], ['tomaten auf den augen', 'augen'], ['schnee von gestern', ''], ['(?:der )?schlüssel (?=zu|zum|zur|dazu)', ''], ['auf den arm nehmen', 'witz'], ['daumen drücken', 'daumen'], ['kater (?=nach|am|vom)', 'kopfschmerzen ']]),
};
const ohneWendung = (text, sprache) => WENDUNG[sprache].reduce((t, [r, statt]) => t.replace(r, m => (statt && m.includes('*') ? `*${statt}*${(m.match(/\*/g).length % 2) ? '*' : ''}` : statt)), String(text)).replace(/\*\*/g, '');
const VAGES_DING = new Set(['⏳', '🌜', '🏎️', '🎨']);
// Alle Dinge in einem Satz, das betonte zuerst: [{ wort, icon }]
export function dinge(text, sprache) {
  const teile = [...ohneWendung(text, sprache).matchAll(/\*([^*]+)\*|([^\s*]+)/g)].flatMap(m => (m[1] ?? m[2]).split(/\s+/).map(w => ({ wort: w.toLowerCase().replace(/[^\p{L}]/gu, ''), betont: m[1] != null })));
  for (let i = teile.length - 2; i >= 0; i--) if (`${teile[i].wort} ${teile[i + 1].wort}` === 'ice cream') teile.splice(i, 2, { wort: 'icecream', betont: teile[i].betont || teile[i + 1].betont }); // ein Wort, sonst zeigt das Bild einen Eiswürfel
  if (sprache === 'de' && teile.some(w => w.wort === 'haut') && teile.at(-1)?.wort === 'ab') teile.splice(teile.findIndex(w => w.wort === 'haut'), 1); // „haut ab“ ist keine Haut
  for (let i = teile.length - 2; i >= 0; i--) if (sprache === 'en' && teile[i].wort === 'ring' && /^(the|a)$/.test(teile[i + 1].wort)) teile.splice(i, 1); // „ring the bell“ ist kein Schmuck
  if (sprache === 'en') { const k = teile.findIndex((w, i) => w.wort === 'can' && !/^(a|the|tin|trash|soda|this|that|empty|beer)$/.test(teile[i - 1]?.wort || '')); if (k >= 0) teile.splice(k, 1); } // „you can“ ist keine Dose
  let gefunden = teile.map(w => ({ ...w, icon: suche(w.wort, sprache) })).filter(w => w.icon);
  gefunden = [...gefunden, ...teile.filter(w => !gefunden.some(g => g.wort === w.wort)).map(w => ({ ...w, betont: false, icon: suche(w.wort, sprache, JE2) })).filter(w => w.icon)]; // seltene Wörter kommen zuletzt
  // „Check your *toes* next time“: Wörter wie Zeit, dunkel, blau oder schwer sagen wenig, solange ein richtiges Ding im Satz steht.
  const blass = w => VAGES_DING.has(w.icon) && gefunden.some(g => !VAGES_DING.has(g.icon));
  return [...gefunden.filter(w => w.betont && !blass(w)), ...gefunden.filter(w => !w.betont && !blass(w)), ...gefunden.filter(blass)].filter((w, i, a) => a.findIndex(x => x.icon === w.icon) === i);
}
// Sätze wie „kein Kabel“ oder „It's not the door“: Das Symbol wird durchgestrichen, sonst zeigt das Bild das Gegenteil vom Satz.
export function verneint(text, wort, sprache) {
  const t = text.toLowerCase().replace(/[*’]/g, x => (x === '*' ? '' : "'")), i = t.indexOf(wort); if (i < 0) return false;
  return (sprache === 'en' ? /\b(no|without|not (the|a|an|your|because of the))\s+(\w+\s+)?$/ : /(^|\s)(kein\w*|ohne|nicht (der|die|das|dein\w*|wegen))\s+([\p{L}]+\s+)?$/u).test(t.slice(0, i));
}

// Was tut die Person? Nur wenn der Satz es eindeutig sagt. Die Reihenfolge zählt: Genaue Ausdrücke stehen vor kurzen.
const TUN = {
  en: [
    [/\byawn\w*/, 'gaehnt'], [/\b(boring|bored)\b/, 'gaehnt'], [/\b(bad|tough) luck\b/, 'zuckt'], [/\bsneez\w*/, 'niest'], [/\b(fall|falls|falling|fell) in love\b|\b(love|loves|kiss|kisses|kissed) (you|him|her|them|your)\b/, 'verliebt'], [/\b(laugh\w*|giggl\w*)/, 'lacht'], [/\b(cry|cries|crying|cried)\b/, 'weint'], [/\b(shiver\w*|freezing|goosebumps?|(feel|get|are|so) cold)\b/, 'friert'], [/\b(sweat\w*|(feel|get|so) hot)\b/, 'schwitzt'],
    [/\b(brush\w* (your|his|her|their) teeth|toothbrush)\b/, 'putzt'], [/\b(hug|hugs|hugged|hugging)\b/, 'umarmt'], [/\b(argue|argues|argued|arguing|yell at|yells at|shout at|fight with)\b/, 'streitet'], [/\b(fall|falls|fell|falling) asleep|\b(sleep|sleeps|sleeping|slept|nap)\b/, 'schlaeft'], [/\b(trip|trips|tripped|slip|slips|slipped|stumble\w*|fall|falls|fell|falling)\b/, 'faellt'],
    [/\b(climb|climbs|climbed|climbing|go|walk|run) (up |down )?(the |a |some )?(\w+ )?(stairs|steps)\b|\bstairs\b/, 'steigt'], [/\b(climb|climbs|climbed|climbing|ladder)\b/, 'klettert'], [/\b(danc(e|es|ed|ing))\b/, 'tanzt'], [/\b(cycling|cyclist|rid(e|es|ing) (a|your|the) (bike|bicycle)|bike to)\b/, 'radelt'], [/\b(swim|swims|swam|swimming)\b/, 'schwimmt'], [/\b(float|floats|floating|weightless)\b/, 'schwebt'],
    [/\b(sneak\w*|tiptoe\w*)\b/, 'schleicht'], [/\b(hide|hides|hid|hiding)\b/, 'versteckt'], [/\b(pull|pulls|pulled|pulling|drag|drags|dragging)\b/, 'zieht'], [/\b(push|pushes|pushed|pushing|shove)\b/, 'schiebt'], [/\b(throw|throws|threw|throwing|toss\w*)\b/, 'wirft'], [/\b(lie|lies|lying|lay) (in|on|down|back)\b/, 'liegt'], [/\b(dig|digs|dug|digging|bury|buried)\b/, 'graebt'],
    [/\b(shower|bathtub|take a bath|bathe\w*)\b/, 'duscht'], [/\b(buy|buys|bought|shopping|supermarket|groceries)\b/, 'kauft'], [/\b(chop|chops|chopped|chopping|slice|slices|cut|cuts|cutting)\b/, 'schneidet'], [/\b(take|takes|took|taking) (a |some |the )?(photo|picture|selfie)s?\b/, 'fotografiert'], [/\b(knock\w*) (on|at)\b/, 'klopft'], [/\b(hammer\w*|build|builds|built|building a|repair\w*|fix(es|ed)? (the|your|a))\b(?!.*snowman)/, 'haemmert'], [/\b(water|waters|watering) (the|your|a) (\w+ )?plants?\b|\bgardening\b/, 'giesst'],
    [/\b(write|writes|wrote|writing|sign|signs) (it|them|this|a|the|your|down|everything|\w+ down)\b(?! in the comments)/, 'schreibt'], [/\b(paint|paints|painted|painting|draw|draws|drew|drawing)\b/, 'malt'], [/\b(play|plays|playing|played) (a |the |your )?(\w+ )?games?\b|\bgaming\b/, 'spielt'], [/\b(sing|sings|sang|singing|karaoke)\b/, 'singt'], [/\b(wave|waves|waved|waving) (at|back|to|hello|goodbye)\b/, 'winkt'], [/\b(pray|prays|praying|hope|hopes|hoping|wish|wishes)\b/, 'hofft'], [/\b(scratch\w*|itch\w*)\b/, 'kratzt'], [/\b(attack|attacks|fight|fights|fighting|sword|battle|swing|swings|kick|kicks|kicked)\b/, 'kaempft'],
    [/\b(work out|workout|lift(ing)? weights|dumbbells?|exercis\w*)\b/, 'stemmt'], [/\b(jump|jumps|jumped|jumping|hop|hops|bounce|somersaults?|backflips?|(does|did|do|performed|makes?) (a|the) flip)\b/, 'springt'], [/\b(win|wins|won) (a|the|one|\d)|\b(rich|millionaire)\b/, 'reich'], [/\b(it )?hurts?\b|\b(headache|pain|hit your|bump\w*|stub\w*)\b/, 'schmerz'], [/\b(sick|ill|fever|flu|cough\w*|throw up)\b/, 'krank'], [/\b(smells?|stinks?|gross|disgusting|eww?|yuck|spit)\b/, 'ekelt'], [/\b(wait|waits|waiting|waited)\b(?! …|\.\.)/, 'wartet'], [/\b(examine\w*|inspect\w*|look closely|microscope|investigat\w*|stud(y|ies|ied) (the|it|them|this))\b/, 'untersucht'], [/\b(look|looks|looking|stare|stares|staring|gaze|gazes) (up|at the (sky|stars|moon|sun|clouds?))\b/, 'schautauf'], [/\b(give|gives|gave|giving|hand|hands) (it|him|her|them|some|a|your|away|someone)\b/, 'gibt'],
    [/\b(drink|drinks|drinking|drank|sip|sips|swallow\w*)\b/, 'trinkt'], [/\b(eat|eats|eating|ate|chew\w*|taste|tastes)\b|(?<!\b(most|more|many|few|the|of|mosquito|bug|insect|itchy|those|these) )\bbites?\b/, 'isst'], [/\b(mak(e|es|ing) (dinner|lunch|breakfast|soup|pasta|a sandwich)|cook|cooks|cooking|cooked|stir|stirs|stirring|boil\w*|fry|bake|bakes)\b/, 'kocht'], [/\b(wipe|wipes|wiping|scrub\w*|wash your hands|clean (up|the|your)|cleaning)\b/, 'wischt'],
    [/\b(typing|you type|email|emails|work on your laptop|google it)\b/, 'tippt'], [/\b(on the phone|phone call|calls? (your|someone)|calling|answer the phone)\b/, 'telefoniert'], [/\bopen(s|ed|ing)? (the|a|your|that|every) (\w+ )?door\b/, 'oeffnet'], [/\b(you|people) (read|reads)\b|\breading\b/, 'liest'], [/\b(carry|carries|carried|carrying|lift|lifts|lifting|pack|packs|packing)\b/, 'traegt'],
    [/\b(look|looks|looking|search|searching) (everywhere|for)\b|\bwhere (is|are) (my|your)\b/, 'sucht'], [/\b(listen|listens|listening|you (also )?hear|hears)\b/, 'lauscht'], [/\b(comment|comments|send this|share this)\b/, 'handy'], [/\b(late|hurry|rush\w*)\b/, 'rennt'],
    [/\bsnowman\b/, 'jubelt'], [/\bmow\w*/, 'schiebt'], [/\bopen your mouth\b/, 'gaehnt'], [/\b(shakes?|shook) (your|his|her|their) head\b/, 'verneint'], [/\b(nods?|agrees?|vote[sd]?)\b/, 'daumen'], [/\b(and|you|they|people) run\b/, 'rennt'], [/\byou (pet|stroke)\b/, 'zeigt'], [/\bstands?\b/, 'steht'], [/\b(honks?|warns?)\b/, 'schreit'], [/\basks?\b/, 'wundert'], [/\b(spill\w*|drop|drops|dropped)\b/, 'erschrickt'], [/\b(tired|exhausted|sleepy)\b/, 'muede'], [/\b(run|runs|ran|running|sprint|escape\w*|flee)\b(?! out| in the family)/, 'rennt'], [/\b(walk|walks|walked|walking)\b/, 'geht'], [/\b(sit|sits|sat|sitting|driving)\b/, 'sitzt'], [/\b(scroll\w*|texting|on your phone)\b/, 'handy'], [/\b(forg[eo]t\w*|wonder\w*|think|thinking|thought|remember)\b/, 'denkt'], [/\b(scared|shock\w*|flinch\w*|panic\w*|scares?)\b/, 'erschrickt'], [/\b(yell\w*|shout\w*|scream\w*|out loud)\b/, 'schreit'], [/\b(celebrat\w*|cheer\w*)\b/, 'jubelt'], [/\b(explains?|teach\w*|tells? (you|them|him|her))\b/, 'erklaert'], [/\b(watch|watches|watching) (tv|a movie|a show|the)\b/, 'sitzt']],
  de: [
    [/gähn/, 'gaehnt'], [/^falsch\W*$/, 'verneint'], [/langweil/, 'gaehnt'], [/\bpech gehabt\b/, 'zuckt'], [/\bbauch\b.*\b(meldet|knurrt)|\b(meldet|knurrt)\b.*\bbauch\b/, 'schmerz'], [/\b(niest|niesen|nieser)\b/, 'niest'], [/\b(verlieb\w*|küsst|küssen|liebst)\b/, 'verliebt'], [/\b(lach\w*|kicher\w*)/, 'lacht'], [/\b(weinst|weint|weinen|heulst|heulen)\b/, 'weint'], [/\b(frier\w*|zitterst|gänsehaut|(ist|wird) dir kalt)/, 'friert'], [/\b(schwitz\w*|(ist|wird) dir (heiß|warm))/, 'schwitzt'],
    [/zähne ?putz|putzt? (du |dir )*(die |deine )?zähne/, 'putzt'], [/\bumarm\w*/, 'umarmt'], [/\b(streit\w*|schimpf\w*)/, 'streitet'], [/\b(schläfst|schläft|schlafen|einschl[aä]f\w*|schläfchen|nickerchen)|\bschl(ä|ie)fst? .*ein\b/, 'schlaeft'], [/\b(stolper\w*|rutsch\w* aus|ausrutsch\w*|fällst|fällt (hin|um)|hinfallen|stürzt)/, 'faellt'], [/\btreppe\w*/, 'steigt'], [/\b(kletter\w*|leiter)\b/, 'klettert'], [/\btanz\w*/, 'tanzt'], [/fahrrad|radfahren|radelst/, 'radelt'], [/\bschwimm\w*/, 'schwimmt'], [/\b(schweb\w*|schwerelos)/, 'schwebt'],
    [/\b(schleich\w*)/, 'schleicht'], [/\bversteck\w*/, 'versteckt'], [/\b(ziehst|zieht|ziehen|zerr\w*)\b(?! um)/, 'zieht'], [/\b(schieb\w*|drückst|schubs\w*)/, 'schiebt'], [/\b(wirfst|wirft|werfen)\b/, 'wirft'], [/\b(liegst|liegt|liegen)\b/, 'liegt'], [/\b(gräbst|gräbt|graben|vergräb\w*|buddel\w*)\b/, 'graebt'],
    [/\b(dusch\w*|badewanne|badest)\b/, 'duscht'], [/\b(kaufst|kauft|kaufen|einkauf\w*)\b/, 'kauft'], [/\b(schneid\w*|hackst|hackt)\b/, 'schneidet'], [/\b(fotografier\w*|machst .*(foto|selfie))/, 'fotografiert'], [/\bklopf\w*/, 'klopft'], [/\beinschlagen\b|\b(hämmer\w*|bau(st|t|en)|reparier\w*)\b(?!.*schneemann)/, 'haemmert'], [/\bgieß\w*/, 'giesst'],
    [/\b(schreibst|schreibt|schreiben|notier\w*|unterschreib\w*)\b(?!.*kommentar)/, 'schreibt'], [/\b(malst|malt|malen|zeichne\w*)\b/, 'malt'], [/\b(zockst|zocken|videospiel\w*)\b/, 'spielt'], [/\b(singst|singt|singen|sing)\b/, 'singt'], [/\bwink\w*/, 'winkt'], [/\b(bete\w*|betest|hoff\w*|wünschst)\b/, 'hofft'], [/\b(kratz\w*|juck\w*)/, 'kratzt'], [/\b(kämpf\w*|angreif\w*|greifst .* an|schwert)\b/, 'kaempft'],
    [/\b(trainier\w*|hanteln?|krafttraining)\b/, 'stemmt'], [/\b(hüpf\w*|spring(st|t|en)|salto|purzelbaum)\b/, 'springt'], [/\b(reich|gewinnst|gewonnen|millionär\w*)\b/, 'reich'], [/(tut .*weh|weh tut|sticht|zwickt|schmerz\w*|stößt dir)/, 'schmerz'], [/\b(krank|fieber|erkältet|hustest|husten)\b/, 'krank'], [/\b(stinkt|eklig\w*|ekelst|igitt|pfui|spuck\w*)\b/, 'ekelt'], [/\b(wartest|warten|wartet)\b/, 'wartet'], [/\b(untersuch\w*|mikroskop|erforsch\w*)\b/, 'untersucht'], [/\b(schaust|guckst|blickst|siehst) .*(nach oben|himmel|sterne|hoch)\b/, 'schautauf'], [/\b(gibst|schenk\w*)\b/, 'gibt'],
    [/\b(trinkst|trinkt|trinken|schluckst)\b/, 'trinkt'], [/\b(isst|iss|essen|kaust|kauen|beißt|beiß|schmeckt|probierst|knabber\w*|nasch\w*)\b/, 'isst'], [/\b(kochst|kocht|kochen|rührst|backst|brätst|machst .*(essen|mittag|frühstück))\b/, 'kocht'], [/\b(wischst|wischt|wischen|schrubb\w*)\b/, 'wischt'],
    [/\b(tippst|tippen|e-?mails?|googelst)\b/, 'tippt'], [/\b(telefonier\w*|rufst .* an|am telefon)\b/, 'telefoniert'], [/\bmachst .*tür|öffnest .*tür|tür .*(öffnest|auf\b)/, 'oeffnet'], [/\b(liest|lesen)\b/, 'liest'], [/\b(trägst|schleppst|hebst|packst|trägt)\b/, 'traegt'],
    [/\b(suchst|suchen|sucht)\b/, 'sucht'], [/\b(hörst|hören|lauschst)\b/, 'lauscht'], [/kommentare?\b|schick (das|es)|teile? (das|es)/, 'handy'],
    [/schneemann/, 'jubelt'], [/\bmäh\w*/, 'schiebt'], [/\bmund auf\b/, 'gaehnt'], [/\bschüttel\w* den kopf\b/, 'verneint'], [/\b(nickt|stimmt zu)\b/, 'daumen'], [/\b(stupst|schubst)\b/, 'schiebt'], [/\bfragt\b/, 'wundert'], [/\b(verschütte\w*)\b/, 'erschrickt'], [/\bfliegst\b/, 'sitzt'], [/(müde|erschöpft)/, 'muede'], [/\b(rennst|rennt|rennen|beeil\w*|zu spät)\b/, 'rennt'], [/\b(gehst|geht|läufst) (in|zu|zum|zur|durch|los)/, 'geht'], [/\b(sitzt|sitzen|setzt)\b/, 'sitzt'], [/\b(scroll\w*|am handy)\b/, 'handy'], [/\b(vergisst|vergessen|überlegst|denkst|fragst dich)\b/, 'denkt'], [/\b(erschr\w*|zuckst|angst)\b/, 'erschrickt'], [/\b(schreist|schreien|schreit|rufst|brüll\w*)\b/, 'schreit'], [/\b(feier\w*|jubel\w*)\b/, 'jubelt'], [/\b(erklär\w*|erzähl\w*)\b/, 'erklaert'], [/\b(untersucht|forsch\w*)\b/, 'untersucht']],
};
// „Du putzt nicht dein ganzes Zimmer“: Dann zeigt das Bild die Handlung lieber nicht.
const NICHT = { en: /\b(not|never|cannot|without|nobody|stop|stops|stopped)\b|n['’]t\b/, de: /(^|\s)(nicht|nie|niemals|ohne|niemand|kein\p{L}*)(?!\p{L})/u };
// „Soap eats fat“: Hier isst kein Mensch. Solche Formen zählen nur nach einer Person.
const DING_TUT = /(?<!\b(someone|everyone|everybody|somebody|anyone|friend|he|she|who)( else)? )\b(eats|drinks|sips|bites|tastes|cooks|stirs|wipes|carries|lifts|hears|cries|laughs|runs|sleeps|walks|sits|falls|jumps|flies|hides|pulls|pushes|throws|smells|hurts|fights|attacks|swims|floats|climbs|cuts|gives|plays|sings|waits|hits)\b/g;
const MENSCH = /(^|[^\p{L}])(du|dir|dich|dein\p{L}*|man|jemand\p{L}*|wir|ich|mir|alle|leute|menschen|personen|forscher|freund\p{L}*)(?!\p{L})/u;
const rein = text => text.toLowerCase().replace(/[*“”„"]/g, '').replace(/’/g, "'");
// \b kennt keine Umlaute: „hörst“ zählt sonst mitten im Wort
const genau = new Map(), passt = (m, t) => { if (!genau.has(m)) genau.set(m, new RegExp(m.source.replace(/\\b(?=\(|\p{L})/gu, '(?<![\\p{L}])').replace(/\\b/g, '(?![\\p{L}])').replace(/\\w/g, '[\\p{L}\\p{N}]'), 'u')); return genau.get(m).test(t); };
export const verneintSatz = (text, sprache) => NICHT[sprache].test(rein(text));
// „The city never sleeps“: Die Stadt gibt es, nur der Schlaf fehlt. Durchgestrichen wird ein Ding nur, wenn es nach dem „nicht“ kommt.
export function dingVerneint(text, icon, sprache) {
  const t = rein(text), m = t.match(NICHT[sprache]);
  const wort = dinge(text, sprache).find(d => d.icon === icon)?.wort, ort = wort ? t.search(new RegExp(`(?<!\\p{L})${wort}(?!\\p{L})`, 'u')) : -1; if (ort < 0) return false;
  if ((sprache === 'de' ? /(^|\s)(kein\p{L}*|ohne)( \p{L}+)?\s$/u : /\b(no|without)( \w+)?\s$/).test(t.slice(0, ort)) && !/[,.:;!?]/.test(t.slice(0, ort).split(/\s+/).slice(-3).join(' '))) return true; // „no fire“
  return !!m && ort > m.index && !/[,.:;!?]/.test(t.slice(m.index, ort)); // „Without it, Earth wobbles“: Das Komma beendet das Nein. ein Schloss für „du darfst nicht“ steht selbst schon für das Nein
}
// Was geschieht im Satz, egal wer es tut (für Berufe und Gruppen)
export const tutWas = (text, sprache) => { const t = rein(text); return NICHT[sprache].test(t) ? null : TUN[sprache].find(([m]) => (sprache === 'de' ? passt(m, t) : m.test(t)))?.[1] || null; };
export const haltung = (text, sprache) => { const t = rein(text).replace(DING_TUT, ''); if (NICHT[sprache].test(t) || (sprache === 'de' && !MENSCH.test(t) && !/kommentar|schick|teil|^falsch|^pech/.test(t))) return null; return tutWas(t, sprache); };

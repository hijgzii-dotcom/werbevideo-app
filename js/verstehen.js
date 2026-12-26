// Der Bot liest jeden Satz selbst: Wer handelt (du, ein Beruf, ein Tier, viele Leute)? Was tut er? Welche Stimmung hat der Satz?
// So passt das Bild auch dann, wenn die Gratis-KI danebengreift oder gar kein Bild nennt.
import { dinge, haltung, tutWas, verneintSatz } from './bildwoerter.js';

const tabelle = text => { const m = { en: new Map(), de: new Map() }; for (const z of text.trim().split('\n')) { const [was, en, de] = z.split('|'); for (const w of en.split(' ')) if (w) m.en.set(w, was); for (const w of (de || '').split(' ')) if (w) m.de.set(w, was); } return m; };

// Beruf oder Figur | englische Wörter | deutsche Wörter. Mehrzahl steht extra, dann kommen gleich mehrere ins Bild.
const ROLLE = tabelle(`arzt|doctor nurse vet dentist surgeon physician|arzt ärztin zahnarzt tierarzt zahnärztin krankenschwester pfleger
forscher|scientist researcher professor inventor chemist engineer|forscher forscherin wissenschaftler wissenschaftlerin professor erfinder chemiker ingenieur
lehrer|teacher|lehrer lehrerin
koch|chef cook baker|koch köchin bäcker kellner
polizei|cop policeman officer police|polizist polizistin polizei
pilot|pilot|pilot pilotin
kapitaen|captain|kapitän
matrose|sailor|matrose seemann seefahrer
pirat|pirate|pirat
koenig|king emperor|könig kaiser
koenigin|queen princess|königin prinzessin kaiserin
ritter|knight soldier|ritter soldat
wikinger|viking|wikinger
roemer|roman gladiator|römer gladiator
pharao|pharaoh|pharao
bauer|farmer|bauer bäuerin
steinzeit|caveman|steinzeitmensch höhlenmensch neandertaler
astronaut|astronaut|astronaut astronautin
feuerwehr|firefighter fireman|feuerwehrmann
arbeiter|worker builder plumber mechanic|arbeiter handwerker bauarbeiter klempner mechaniker
freund|driver passenger roommate customer|fahrer fahrerin beifahrer kunde kundin
chef|boss manager banker businessman lawyer|chef chefin manager anwalt
sportler|athlete runner boxer swimmer player|sportler läufer boxer schwimmer spieler
musiker|musician singer magician composer|musiker sänger sängerin zauberer komponist
dieb|thief burglar robber|dieb einbrecher räuber
held|hero superhero|held superheld
kind|kid child boy son daughter brother sister student|kind junge mädchen sohn tochter bruder schwester schüler
baby|baby newborn|baby säugling
oma|grandma grandmother granny|oma großmutter
opa|grandpa grandfather|opa großvater
mutter|mom mother mum|mama mutter
vater|dad father|papa vater
freund|friend neighbor neighbour stranger someone somebody partner man woman guy roommate coworker person wife husband girlfriend boyfriend girl|freund freundin nachbar nachbarin jemand partner mann frau typ kollege kollegin fremder`);
const VIELE = tabelle(`arzt|doctors dentists nurses vets surgeons|ärzte zahnärzte tierärzte
forscher|scientists researchers historians experts engineers inventors|wissenschaftler historiker experten erfinder
koch|chefs cooks bakers|köche bäcker
matrose|sailors crew|matrosen seefahrer seeleute mannschaft
pirat|pirates|piraten
koenig|kings emperors|könige kaiser
ritter|knights soldiers army|ritter soldaten armee
wikinger|vikings|wikinger
roemer|romans gladiators|römer gladiatoren
pharao|pharaohs egyptians|pharaonen ägypter
bauer|farmers|bauern
musiker|musicians singers|musiker sänger
arzt|doctors nurses|ärzte
freund|dancers citizens villagers crowds|tänzer bürger dorfbewohner
freund|barber hairdresser|friseure
steinzeit|cavemen ancestors|höhlenmenschen vorfahren steinzeitmenschen neandertaler
astronaut|astronauts|astronauten
arbeiter|workers builders|arbeiter bauarbeiter
sportler|athletes runners players team|sportler läufer spieler mannschaft
kind|kids children students class|kinder schüler klasse
baby|babies|babys
freund|friends people everyone everybody family neighbors crowd audience strangers humans adults men women parents others|freunde leute alle menschen familie nachbarn publikum erwachsene männer frauen eltern gäste`);
// Tiere mit ganzem Körper, dazu das Zuhause.
const TIER = tabelle(`🐕|dog dogs puppy puppies|hund hunde welpe hunden
🐈|cat cats kitten kittens|katze katzen kätzchen kater
🐁|mouse mice rat rats|maus mäuse ratte ratten
🐎|horse horses|pferd pferde
🐄|cow cows|kuh kühe
🐒|monkey monkeys chimp chimps chimpanzee chimpanzees baboon baboons ape apes|affe affen schimpanse schimpansen pavian paviane
🦔|hedgehog hedgehogs|igel
🦈|shark sharks|hai haie
🐋|whale whales|wal wale
🐬|dolphin dolphins|delfin delfine
🦉|owl owls|eule eulen
🐧|penguin penguins|pinguin pinguine
🐪|camel camels|kamel kamele
🦁|lion lions|löwe löwen
🐅|tiger tigers|tiger
🐢|turtle turtles tortoise|schildkröte schildkröten
🐇|rabbit rabbits bunny|hase hasen kaninchen
🐖|pig pigs|schwein schweine
🐑|sheep|schaf schafe
🐓|chicken chickens rooster hen|huhn hühner hahn
🦆|duck ducks|ente enten
🦅|eagle eagles|adler
🦇|bat bats|fledermaus fledermäuse
🐊|crocodile crocodiles alligator|krokodil krokodile
🦒|giraffe giraffes|giraffe giraffen
🦘|kangaroo kangaroos|känguru kängurus
🐌|snail snails|schnecke schnecken
🐺|wolf wolves|wolf wölfe
🦊|fox foxes|fuchs füchse
🐸|frog frogs|frosch frösche
🐝|bee bees|biene bienen
🦟|mosquito mosquitoes mosquitos|mücke mücken stechmücke moskito moskitos
🐜|ant ants|ameise ameisen
🕷️|spider spiders|spinne spinnen
🦟|mosquito mosquitoes mosquitos|mücke mücken
🦋|butterfly butterflies|schmetterling schmetterlinge
🐍|snake snakes|schlange schlangen
🐘|elephant elephants|elefant elefanten
🐙|octopus octopuses|oktopus krake kraken tintenfisch
🐟|fish|fisch fische
🐦|bird birds|vogel vögel
🐻|bear bears|bär bären
🐼|panda pandas|panda pandas
🐨|koala koalas|koala koalas
🦥|sloth sloths|faultier faultiere
🦖|dinosaur dinosaurs|dinosaurier
🐿️|squirrel squirrels|eichhörnchen
🦀|crab crabs|krabbe krabben
🪼|jellyfish|qualle quallen
🦜|parrot parrots|papagei papageien
🦩|flamingo flamingos|flamingo flamingos
🐐|goat goats|ziege ziegen
🦌|deer|reh rehe hirsch
🦓|zebra zebras|zebra zebras
🐹|hamster hamsters|hamster
🪰|fly flies|fliege fliegen
🦎|lizard lizards gecko|eidechse gecko
🦠|bacteria germs virus viruses|bakterien keime virus viren`);
export const TIER_ORT = { '🦈': 'unterwasser', '🐋': 'unterwasser', '🐬': 'unterwasser', '🐙': 'unterwasser', '🐟': 'unterwasser', '🪼': 'unterwasser', '🦀': 'strand', '🐧': 'winter', '🐪': 'wueste', '🐄': 'bauernhof', '🐖': 'bauernhof', '🐑': 'bauernhof', '🐓': 'bauernhof', '🐐': 'bauernhof', '🐎': 'bauernhof', '🦓': 'wueste', '🦁': 'wueste', '🐘': 'wueste', '🦒': 'wueste', '🦉': 'nacht', '🦇': 'nacht', '🐺': 'wald', '🦊': 'wald', '🐻': 'wald', '🦔': 'garten', '🐌': 'garten', '🐝': 'garten', '🦋': 'garten', '🐜': 'garten', '🐿️': 'wald', '🦌': 'wald', '🐒': 'wald', '🐸': 'garten' };
const TIER_TUT = {
  en: [[/\b(sleep\w*|asleep|tired|nap|hibernat\w*|rest)\b/, 'schlaeft'], [/\b(swim\w*|dive\w*|float\w*)\b/, 'schwimmt'], [/\b(fly|flies|flying|flew|glide\w*)\b/, 'fliegt'], [/\b(falls?|fell|drops?|lands?)\b/, 'faellt'], [/\b(jump\w*|leap\w*|hop\w*|bounc\w*)\b/, 'springt'], [/\b(run\w*|chase\w*|hunt\w*|walk\w*|crawl\w*|race\w*|escape\w*)\b/, 'laeuft'], [/\b(eat\w*|ate|bit\w*|chew\w*|feed\w*|drink\w*|lick\w*)\b/, 'frisst'], [/\b(bark\w*|roar\w*|howl\w*|meow\w*|purr\w*|sing\w*|scream\w*|growl\w*|shak\w*|vibrat\w*|buzz\w*)\b/, 'laut'], [/\b(hid\w*|squeez\w*|sneak\w*)\b/, 'versteckt'], [/\b(scared|afraid|panic\w*|hurt|die\w*|dead|sad)\b/, 'zittert'], [/\b(grow\w*|big\w*|huge|giant)\b/, 'waechst']],
  de: [[/\b(schläft|schlafen|müde|ruht|winterschlaf)\b/, 'schlaeft'], [/\b(schwimm\w*|taucht\w*)\b/, 'schwimmt'], [/\b(fliegt|fliegen|flattert)\b/, 'fliegt'], [/\b(fällt|fallen|landet|stürzt|plumpst)\b/, 'faellt'], [/\b(springt|springen|hüpft|wacht)\b/, 'springt'], [/\b(rennt|rennen|läuft|laufen|jagt|jagen|krabbelt|geht|flieht)\b/, 'laeuft'], [/\b(frisst|fressen|isst|beißt|trinkt|leckt|sticht)\b/, 'frisst'], [/(bellt|brüllt|heult|miaut|schnurr\w*|singt|schreit|knurrt|summt|zittert)/, 'laut'], [/(versteckt|schleicht|quetscht)/, 'versteckt'], [/\b(angst|tot|stirbt|verletzt|traurig)\b/, 'zittert'], [/\b(wächst|riesig\w*|groß)\b/, 'waechst']],
};

const STIMMUNG = {
  en: [[/\b(snow\w*|minus|frost|freez\w*|arctic|icy)\b/, 'kalt'], [/\b(broke|lost|loses?|lose|gone|alone|sad|lonely|miss|cry|poor|sorry|dead|dies?|died|failed?)\b/, 'schlecht'], [/\b(hurts?|pain|ouch|headache|ache|aches|crash|injured|burns?)\b/, 'weh'], [/\b(gross|smells?|stinks?|disgusting|rotten|nasty|poop|farts?)\b/, 'eklig'], [/\b(love|loves|crush|kiss|kisses|in love|romantic)\b/, 'liebe'], [/\b(sick|ill|fever|flu|virus|infection|dizzy)\b/, 'krank'], [/\b(rich|money|dollars|euros|million|millionaire|cash|salary|expensive|paid)\b/, 'geld'], [/\b(wait|waiting|late|slowly|minutes|hours|forever|patience)\b/, 'warten'], [/\b(danger\w*|scary|panic|afraid|suddenly|attack|explode\w*|fear|horror)\b/, 'angst'], [/\b(great|best|win|wins|free|finally|happy|amazing|good|yes|works|perfect|easy|safe|proud|heals?|cozy|warm)\b/, 'gut'], [/\b(secret|nobody knows|hidden)\b/, 'geheim'], [/\b(maybe|perhaps|nobody is sure|unknown|mystery|argue|strange|weird)\b/, 'raetsel']],
  de: [[/(schnei\w*|minus|frost|eiskalt|arktis)/, 'kalt'], [/(pleite|verlor\w*|verlier\w*|allein|traurig|einsam|vermisst|\btot\b|stirbt|gestorben|leider)/, 'schlecht'], [/(tut weh|weh tut|schmerz\w*|aua|verletzt|verbrenn\w*)/, 'weh'], [/(eklig|stinkt|riecht|ekel\w*|verfault|furz|pups)/, 'eklig'], [/\b(liebe|liebst|verliebt|kuss|küsst)\b/, 'liebe'], [/\b(krank|fieber|grippe|erkältet|schwindelig|übel)\b/, 'krank'], [/\b(reich|geld|euro|million\w*|gehalt|teuer)\b/, 'geld'], [/\b(warte\w*|spät|langsam|minuten|stunden|ewig|geduld)\b/, 'warten'], [/\b(gefahr|gefährlich|angst|panik|plötzlich|explodiert|gruselig)\b/, 'angst'], [/\b(super|beste\w*|gewinnst|gratis|endlich|glücklich|gut|ja|klappt|einfach|sicher|stolz)\b/, 'gut'], [/(geheim\w*|keiner weiß|niemand weiß)/, 'geheim'], [/\b(vielleicht|rätsel|unbekannt|streiten|seltsam|komisch)\b/, 'raetsel']],
};
const POSE_ZU = { schlecht: ['weint', 'muede'], weh: ['schmerz'], eklig: ['ekelt'], liebe: ['verliebt'], krank: ['krank'], geld: ['reich'], warten: ['wartet'], angst: ['erschrickt', 'versteckt'], gut: ['jubelt', 'daumen', 'springt'], geheim: ['fluestert', 'schleicht'], raetsel: ['zuckt', 'untersucht', 'denkt'], nein: ['verneint', 'zuckt'], frage: ['zuckt', 'denkt'], kalt: ['friert'], leute: ['steht', 'wundert', 'zeigt'], sonst: ['erklaert', 'zeigt', 'steht', 'untersucht'] };
const DENKT_AN = { en: /\b(imagine|think of|think about|picture|remember|dream\w*|you know (it|that|this) from|want|wants|wish)\b/, de: /(stell dir|denk\w* an|erinner\w*|träum\w*|kennst (das|es) von|willst|möchtest|wünschst)/ };
const DAUER = { en: /\b((an?|one|two|three|few|\d+) (seconds?|minutes?|hours?|years?|weeks?|months?|days?)( later)?|in a second|all day|all night|centur(y|ies))\b/, de: /(\d+|ein\p{L}*|zwei|drei|paar) (sekunden?|minuten?|stunden?|jahre?n?|wochen?|monate?n?|tage?n?)( später)?|den ganzen tag|jahrhunderte?/u };
const saeubere = t => t.toLowerCase().replace(/[*“”„"]/g, '').replace(/’/g, "'");
const worte = t => saeubere(t).split(/[^\p{L}\p{N}']+/u).filter(Boolean).map(w => w.replace(/'s$/, ''));
const DU = { en: /^(you|your|you're|yours|i|we)$/, de: /^(du|dir|dich|man|wir|ich)$/ }, ER = { en: /^(it|its|they|he|she)$/, de: /^(es|er|sie|ihr|sein|seine)$/ };

const ZUSEHEN = { en: /^\W*(then |and |suddenly |but )?you (see|watch|notice|spot|meet|hear|look at)\b/, de: /^\W*(dann |und |plötzlich |da )?(du )?(siehst|triffst|hörst|beobachtest|bemerkst)( du)?\b/ };
// vorher = das letzte Tier oder die letzte Figur im Text, damit „It swims backwards“ den Oktopus zeigt
export function verstehe(text, sprache, vorher = null) {
  const t = saeubere(text), w = worte(text), nein = verneintSatz(text, sprache); let subjekt = null, zweite = null, du = false;
  w.forEach((x, i) => {
    const rolle = ROLLE[sprache].get(x), viele = VIELE[sprache].get(x), tier = TIER[sprache].get(x), nach = w[i - 1] || '';
    if (sprache === 'en' && /^(stop|stops)$/.test(nach)) return;
    const eintrag = viele && !(rolle && /^(the|a|an|der|ein|dein|your)$/.test(nach)) ? { art: 'gruppe', rolle: viele } : tier && !(tier === '🪰' && i && !/^(the|a|flies|die|eine|der)$/.test(nach)) ? { art: 'tier', icon: tier } : rolle ? { art: 'rolle', rolle } : null;
    if (DU[sprache].test(x) && !(x === 'your') && !subjekt && !zweite) { du = true; subjekt = { art: 'du' }; return; }
    if (!eintrag) return;
    // „scientists argue about the cat“: Wer zuerst kommt, handelt. Nach „mit“, „for“, „of“ steht nie der Handelnde.
    if (!subjekt && !/^(for|of|with|by|like|to|at|than|für|von|mit|wie|zu|zum|beim|bei|als)$/.test(sprache === 'de' ? (/^(der|die|das|dem|den|ein\w*|dein\w*)$/.test(nach) ? w[i - 2] || '' : nach) : /^(the|a|an|your|my)$/.test(nach) ? w[i - 2] || '' : nach)) subjekt = eintrag; else zweite ||= eintrag;
  });
  // „You see a woman dancing“: Zu sehen ist die Frau, nicht der Zuschauer
  if (subjekt?.art === 'du' && zweite && ZUSEHEN[sprache].test(t)) { subjekt = zweite; zweite = null; du = false; }
  // „It's not about the yawn“, „es geht um“: Hier meint „it“ kein Tier und keine Person
  const unpersoenlich = /^(it s|its|it's|it’s|it is|it was|it has to do|it comes|it takes|it depends|that s|that is|es geht|es liegt|es ist|es hängt|es kommt)\b(?=.*\b(about|linked|because|just|why|how|when|reason|called|depends|takes|um|an|daran|darauf|weil|wie|warum|grund|nur)\b)/.test(t);
  if (!unpersoenlich && (!subjekt || subjekt.art === 'du' && !w.slice(0, 2).some(x => DU[sprache].test(x))) && vorher && (w.slice(0, 2).some(x => ER[sprache].test(x)) || sprache === 'de' && w.slice(2, 5).some(x => /^(er|sie)$/.test(x))) && !/^(it|es|that|das) (is|was|ist|war|sind) (a |an |the |ein\w* )?(\d|ice|normal|not|kein|nicht)/.test(t)) subjekt = vorher;
  const befehl = !subjekt && !nein && (sprache === 'en' ? /^(put|use|wash|eat|give|wave|take|try|stop|drink|open|look|listen|send|write|tell|ask|go|hold|breathe|close|add|keep|turn|move|run|jump|walk|call|clean|cut|throw|push|pull)\b/ : /^(nimm|iss|trink|gib|leg|mach|geh|schau|hör|schreib|sag|frag|halt|atme|fahr|lass|wasch|benutz|probier|dreh|zieh|schick|teil)\b/).test(t);
  if (befehl) subjekt = { art: 'du' };
  const jahr = t.match(sprache === 'en' ? /\b(?:in|it is|year|since|around|from) (1[0-9]{3}|20[0-4]\d)\b/ : /(?:^|\b(?:im jahr|es ist|jahr|seit|um) )(1[0-9]{3}|20[0-4]\d)\b/);
  const mensch = subjekt?.art === 'rolle' || subjekt?.art === 'gruppe', tut = nein ? null : mensch ? tutWas(t.replace(sprache === 'en' ? /(?<=\w{3} )you \w+.*$/ : /$^/, ''), sprache) || tutWas(text, sprache) : haltung(text, sprache) || (befehl ? tutWas(text, sprache) : null);
  const stimmung = STIMMUNG[sprache].find(([m]) => m.test(t))?.[1] || null;
  return { subjekt, zweite, du, tut, nein, jahr: jahr ? +jahr[1] : null, denkt: DENKT_AN[sprache].test(t), dauer: DAUER[sprache].test(t), schnell: /second|sekund/.test(t), tierTut: TIER_TUT[sprache].find(([m]) => m.test(t))?.[1] || 'steht', stimmung, dinge: dinge(text, sprache) };
}
export const poseZu = (v, nr, frage) => { const l = POSE_ZU[v.stimmung && !(v.nein && /^(gut|weh|schlecht|eklig|krank|angst|kalt)$/.test(v.stimmung)) ? v.stimmung : v.nein ? 'nein' : frage ? 'frage' : ['rolle', 'gruppe'].includes(v.subjekt?.art) ? 'leute' : 'sonst']; return l[nr % l.length]; };

// Welches Bild gehört zu dem, was der Satz sagt? null = der Satz verrät zu wenig, dann bleibt das Bild der KI.
export const ESSEN = /[🍎🍏🍌🍕🍔🍟🌭🍫🍪🍿🍦🍋🧅🥕🍇🍓🍒🍉🍊🍍🥭🍑🥑🌶🌽🥔🍞🥐🧀🥚🍳🍗🍝🍜🍰🎂🍩🍬🥜🍅🌮🥪🍄🥥🍯🥣🍚🥩]/u, GETRAENK = /[☕🥛🥤🧃🍵🍺🍷🧋🍼]/u;
const essbar = (tut, icons) => icons.find(e => (tut === 'trinkt' ? GETRAENK.test(e) : tut === 'isst' || tut === 'schneidet' ? ESSEN.test(e) : tut === 'gibt'));
const FEST = new Set(['zahl', 'kalender', 'kurve', 'kette', 'gegen', 'tafeln', 'liste']);
export function bildAusSatz(v, bild, nr) {
  if (FEST.has(bild?.art)) return null;
  const s = v.subjekt, ort = bild?.ort ? { ort: bild.ort } : {}, icons = v.dinge.map(d => d.icon);
  if (v.jahr) return { art: 'jahr', jahr: v.jahr };
  // Mensch und Tier im selben Satz („Scientists watched baboons“, „Dogs copied humans“): Beide stehen im Bild, sonst sieht man nur die Hälfte.
  const paar = [s, v.zweite], tier = paar.find(x => x?.art === 'tier'), mensch = paar.find(x => x?.rolle);
  if (tier && mensch) return { art: 'tier', icon: tier.icon, tut: mensch === s && v.tierTut === 'zittert' ? 'steht' : v.tierTut, rolle: mensch.rolle, pose: mensch.rolle === 'forscher' ? 'untersucht' : mensch === s && v.tierTut === 'zittert' ? 'erschrickt' : mensch === s && !['gaehnt', 'schlaeft', 'muede'].includes(v.tut) && v.tut || 'zeigt', ...ort };
  if (s?.art === 'tier') return { art: 'tier', icon: s.icon, tut: v.tierTut, ...(icons.find(e => !gleichesTier(e, s.icon)) ? { dazu: icons.find(e => !gleichesTier(e, s.icon)) } : {}), ...ort };
  if (s?.art === 'gruppe') return { art: 'gruppe', rolle: s.rolle, pose: v.tut || (v.du && !v.stimmung ? 'zeigt' : poseZu(v, nr)), ...(icons.length && !v.nein ? { dazu: icons[0] } : {}), ...ort };
  if (s?.art === 'rolle') return { art: 'figur', rolle: s.rolle, ...(!v.tut && !v.stimmung && !v.nein && icons.some(e => HANDLICH.has(e)) ? { pose: 'haelt', haelt: icons.find(e => HANDLICH.has(e)) } : { pose: v.tut || (v.du && !v.stimmung ? 'zeigt' : poseZu(v, nr)) }), staerke: 2, ...(essbar(v.tut, icons) ? { haelt: essbar(v.tut, icons) } : {}), ...ort };
  if (v.denkt && icons.length && !v.nein && !v.tut?.match(/^(isst|trinkt)$/)) return { art: 'gedanke', icon: icons[0], icons: icons.slice(1, 3), ...ort };
  if (v.tut === 'kauft' && icons.some(e => GROSS.has(e))) return { art: 'icon', icon: icons.find(e => GROSS.has(e)), pose: 'jubelt', ...ort }; // ein Haus passt nicht in den Einkaufswagen
  if (v.tut && (s?.art === 'du' || !s && !icons.length)) return { art: 'figur', pose: v.tut, staerke: 2, ...(essbar(v.tut, icons) ? { haelt: essbar(v.tut, icons) } : {}), ...(v.zweite?.rolle && ['umarmt', 'streitet', 'gibt', 'kaempft'].includes(v.tut) ? { mit: v.zweite.rolle } : {}), ...ort };
  if (!icons.length && v.dauer && !v.tut) return { art: 'uhr', tempo: v.schnell ? 1 : 3 };
  return null;
}
const HANDLICH = new Set(['📱', '🔑', '☕', '🍎', '🍌', '🍕', '🍔', '🍫', '🍪', '🥛', '🥤', '🍿', '🍦', '✏️', '🖊️', '📖', '🪥', '🔦', '💊', '🪙', '✂️', '🔨', '🎁', '👓', '🧦', '🍋', '🧅', '🥕', '🌶️', '🧊', '📝', '🎈', '🍞', '🥐', '🥪', '🍩', '🍰', '🥚', '🧀', '🌮', '🌭', '🍟', '🍬', '🍭', '🍍', '🍓', '🗝️', '💵', '💰', '✉️', '💌', '📄', '📷', '🎫', '⌚', '🧸', '💍', '🕯️', '🧴', '🎤', '🏆', '🌹', '🗺️']); // passt in eine Hand
const GROSS = new Set(['🏠', '🏡', '🚗', '✈️', '⛵', '🚢', '🏰', '🚲', '🛏️', '🛋️', '🏨', '🏢', '🐕', '🐈']);
const KOPF = { '🐶': '🐕', '🐱': '🐈', '🐭': '🐁', '🐴': '🐎', '🐮': '🐄', '🐵': '🐒' };
const gleichesTier = (a, b) => a === b || KOPF[a] === b || a === '🐀' && b === '🐁' || a === '🐁' && b === '🐀';

// Eine Sammlung fertiger Texte, von denen der Bot lernt. Zu jedem Thema sucht er die zwei, die am besten passen.
// Mit nur einem Vorbild klang jedes Video gleich. Alle Texte sind selbst geschrieben, die Fakten darin sind nachgeprüft.
// S = Sprecher, Z = Zwischenruf vom Zuschauer, G = sein Gedanke. art: worum es geht, danach sucht der Bot aus.
import { stichworte } from './stellen.js';

const TEXTE = [
  { id: 'eis', art: 'koerper essen', wort: 'ice cream cold headache pain brain eis kälte kopfschmerz schmerz',
    en: `S: You take a big bite of *ice cream.*
S: Then someone stabs you in the *forehead.*
S: But nobody is *there.*
G: “Did I break my *brain?*”
S: Blame the *roof* of your mouth.
Z: “My *mouth?* My head hurts!”
S: Yep. Your *head* is innocent.
S: The ice hits the top of your *mouth.*
S: The tiny blood pipes there *shrink.*
S: Then they pop wide *open* again.
Z: “Okay … but why my *forehead?*”
S: Both spots share one *phone line* to your brain.
S: Your mouth is *screaming* into it.
S: And your brain picks the wrong *address.*
S: Like a pizza guy at your *neighbor's* door.
S: So push your warm *tongue* up there.
S: Or eat like a normal *person.*
S: What flavor is worth the *pain?* Tell me!
S: Send this to someone who *bites* ice cream.`,
    de: `S: Du beißt richtig ins *Eis.*
S: Und dann sticht dir jemand in die *Stirn.*
S: Aber da ist *niemand.*
G: „Ist mein *Gehirn* kaputt?“
S: Schuld ist dein *Gaumen.*
Z: „Mein *Gaumen?* Mir tut der Kopf weh!“
S: Ja. Dein Kopf ist *unschuldig.*
S: Das Eis trifft oben in deinem *Mund* auf.
S: Die kleinen *Adern* dort ziehen sich zusammen.
S: Dann springen sie wieder weit *auf.*
Z: „Okay … aber warum tut die *Stirn* weh?“
S: Beide Stellen hängen an derselben *Telefonleitung.*
S: Dein Mund *schreit* rein.
S: Und dein Gehirn notiert die falsche *Adresse.*
S: Wie ein Pizzabote, der beim *Nachbarn* klingelt.
S: Also drück deine warme *Zunge* nach oben.
S: Oder iss wie ein normaler *Mensch.*
S: Welche Sorte ist den *Schmerz* wert? Schreib es mir!
S: Schick das jemandem, der ins Eis *beißt.*` },
  { id: 'flamingo', art: 'tier essen', wort: 'flamingo bird color pink feathers vogel farbe rosa federn zoo',
    en: `S: This baby bird is *gray.*
S: Gray like an old *sock.*
S: Two years later it looks like *bubblegum.*
Z: “Did someone *paint* it?”
S: Nope. It ate too much *shrimp.*
Z: “You turn pink from *shrimp?*”
S: If you are a flamingo, *yes!*
S: Zoos found out the *hard* way.
S: They fed them something *else.*
S: And the birds turned *white.*
S: Now the *color* goes straight into the food.
Z: “Okay … but *how* does that work?”
S: Shrimp are full of *orange* stuff.
S: The same stuff that is in a *carrot.*
S: The belly sends it into the *feathers.*
S: Like a red sock in the *washing machine.*
S: You would need a *truck* full of carrots.
S: What color would *your* lunch make you?
S: Send this to someone who lives on *pizza.*`,
    de: `S: Dieses Vogelbaby ist *grau.*
S: Grau wie eine alte *Socke.*
S: Zwei Jahre später sieht es aus wie *Kaugummi.*
Z: „Hat den jemand *angemalt?*“
S: Nö. Der hat zu viele *Krebse* gegessen.
Z: „Von Krebsen wird man *rosa?*“
S: Wenn du ein Flamingo bist, *ja!*
S: Die Zoos haben das auf die *harte* Tour gelernt.
S: Dort gab es *anderes* Futter.
S: Und die Vögel wurden *weiß.*
S: Heute kommt die *Farbe* gleich mit ins Futter.
Z: „Okay … aber *wie* geht das?“
S: In den Krebsen steckt *Farbe.*
S: Dieselbe wie in einer *Karotte.*
S: Der Bauch schickt sie in die *Federn.*
S: Wie eine rote Socke in der *Waschmaschine.*
S: Du bräuchtest einen *Laster* voll Karotten.
S: Welche Farbe hätte *dein* Mittagessen? Schreib es mir!
S: Schick das jemandem, der nur *Pizza* isst.` },
  { id: 'kitzeln', art: 'kopf koerper', wort: 'tickle touch brain feel laugh kitzeln gehirn fühlen lachen selbst',
    en: `S: Try to *tickle* your own foot.
S: Go on. I will *wait.*
S: *Nothing,* right?
G: “But my brother makes me *scream!*”
S: Your brain *spoils* the surprise.
Z: “My brain is a *snitch?*”
S: The biggest *one* you know.
S: Scientists built a tickle *robot.*
S: You move a stick, the robot tickles your *hand.*
S: Boring. But then they made it a bit *late.*
S: Suddenly people started to *giggle.*
Z: “Why does being *late* matter?”
S: Your brain knows where your *hand* goes.
S: So it turns the feeling *down.*
S: Like when you know the end of a *joke.*
S: Your brother does not send a *warning.*
S: And that is why he *wins.*
S: Where are *you* the most ticklish? Be honest.
S: Send this to your next *victim.*`,
    de: `S: Kitzel mal deinen eigenen *Fuß.*
S: Mach ruhig. Ich *warte.*
S: *Nichts,* oder?
G: „Aber bei meinem Bruder *schreie* ich!“
S: Dein Gehirn *verrät* die Überraschung.
Z: „Mein Gehirn ist eine *Petze?*“
S: Die *größte,* die du kennst.
S: Forscher haben einen Kitzel-*Roboter* gebaut.
S: Du bewegst einen Hebel, er kitzelt deine *Hand.*
S: Langweilig. Dann kam er ein bisschen zu *spät.*
S: Und plötzlich haben die Leute *gekichert.*
Z: „Warum hilft es, wenn er zu *spät* kommt?“
S: Dein Gehirn weiß, wohin deine *Hand* geht.
S: Also dreht es das Gefühl *leiser.*
S: Wie bei einem *Witz,* den du schon kennst.
S: Dein Bruder schickt dir keine *Warnung.*
S: Darum *gewinnt* er.
S: Wo bist *du* am kitzligsten? Sei ehrlich.
S: Schick das deinem nächsten *Opfer.*` },
  { id: 'gans', art: 'tier natur', wort: 'geese birds fly formation wing vögel gänse fliegen flügel herbst himmel',
    en: `S: You look *up.*
S: There is a giant *V* in the sky.
S: Not one of them is out of *line.*
G: “Who *taught* them that?”
S: They are *stealing* from each other.
Z: “Birds are *thieves?*”
S: Of *wind.* Yes.
S: Scientists put tiny *backpacks* on big birds.
S: The backpacks counted every *flap.*
S: Each bird flew exactly behind the next bird's *wing.*
S: And it flapped at just the right *moment.*
Z: “And *why* right there?”
S: A wing pushes air *down.*
S: Next to it the air swings back *up.*
S: That is a free *elevator.*
S: Like riding your bike behind a *bus.*
S: The one in front has the worst *job.*
S: Who is always in front in *your* group?
S: Send this to the friend who just *follows.*`,
    de: `S: Du schaust nach *oben.*
S: Da fliegt ein riesiges *V.*
S: Keiner tanzt aus der *Reihe.*
G: „Wer hat denen das *beigebracht?*“
S: Die *klauen* voneinander.
Z: „Vögel sind *Diebe?*“
S: Sie klauen *Wind.* Ja.
S: Forscher haben Vögeln kleine *Rucksäcke* aufgesetzt.
S: Die haben jeden *Flügelschlag* gezählt.
S: Jeder Vogel flog genau hinter dem *Flügel* vom Vordermann.
S: Und er schlug im richtigen *Moment.*
Z: „Und *warum* genau da?“
S: Ein Flügel drückt die Luft nach *unten.*
S: Daneben schwappt sie wieder *hoch.*
S: Das ist ein kostenloser *Aufzug.*
S: Wie mit dem Fahrrad hinter einem *Bus.*
S: Der ganz vorne hat den blödesten *Job.*
S: Wer fliegt bei *euch* immer vorne? Schreib es mir!
S: Schick das dem, der immer nur *hinterherläuft.*` },
  { id: 'fenster', art: 'ding geschichte', wort: 'airplane window design shape flugzeug fenster form technik bau',
    en: `S: You get the window *seat.*
S: You lean your head on the *glass.*
S: Look at the *corners.*
S: There are *none!*
Z: “So what? It looks *nice.*”
S: Round windows keep you *alive.*
Z: “Wait … a *corner* can kill me?”
S: It did. In *1954.*
S: The first jets had *square* windows.
S: Two of them broke apart in the *air.*
S: Engineers put a whole plane in a *water tank.*
S: They pumped it up again and *again.*
S: And it cracked right at a *corner.*
Z: “But *why* there?”
S: Up there the cabin swells like a *balloon.*
S: The push runs along the *wall.*
S: At a sharp corner it all *piles* up.
S: Like a crowd at one tiny *door.*
S: On a round window it just slides *past.*
S: Window or *aisle?* Choose now.
S: Send this to someone who is flying *soon.*`,
    de: `S: Du hast den Platz am *Fenster.*
S: Du lehnst den Kopf an die *Scheibe.*
S: Schau dir die *Ecken* an.
S: Es gibt *keine!*
Z: „Na und? Sieht halt *schön* aus.“
S: Runde Fenster halten dich am *Leben.*
Z: „Moment … eine *Ecke* kann mich umbringen?“
S: Ist schon passiert. *1954.*
S: Die ersten Düsenflieger hatten *eckige* Fenster.
S: Zwei davon sind in der *Luft* zerbrochen.
S: Ingenieure haben ein ganzes Flugzeug in ein *Wasserbecken* gestellt.
S: Sie haben es immer wieder *aufgepumpt.*
S: Und es riss genau an einer *Ecke.*
Z: „Aber *warum* da?“
S: Oben bläht sich die Kabine auf wie ein *Luftballon.*
S: Der Druck läuft an der *Wand* entlang.
S: An einer Ecke *staut* sich alles.
S: Wie hundert Leute vor einer kleinen *Tür.*
S: Am runden Fenster rutscht er einfach *vorbei.*
S: Fenster oder *Gang?* Entscheide dich.
S: Schick das jemandem, der bald *fliegt.*` },
  { id: 'sterne', art: 'weltall natur', wort: 'stars twinkle sky night light space sterne funkeln himmel nacht licht weltall',
    en: `S: You lie in the *grass.*
S: The stars are *winking* at you.
S: So you wink *back.*
G: “Are they *flirting?*”
S: The stars are not *moving* at all.
Z: “But I can *see* it!”
S: You are looking through *soup.*
S: The *air* above you is the soup.
S: Astronauts have no air *outside.*
S: For them no star *twinkles.* Ever.
S: That is why a big telescope flies up *there.*
Z: “So *why* does air do that?”
S: Warm air and cold air *swirl* around.
S: Each blob bends the light a *bit.*
S: Left, right, left. All *night.*
S: Like a coin at the bottom of a *pool.*
S: So no, they are not into *you.*
S: What do you *wish* for when you see one?
S: Send this to someone you want to lie in the *grass* with.`,
    de: `S: Du liegst im *Gras.*
S: Die Sterne *zwinkern* dir zu.
S: Also zwinkerst du *zurück.*
G: „Flirten die mit *mir?*“
S: Die Sterne *wackeln* gar nicht.
Z: „Aber ich *sehe* es doch!“
S: Du schaust durch *Suppe.*
S: Die *Luft* über dir ist die Suppe.
S: Astronauten haben draußen keine *Luft.*
S: Bei denen *funkelt* kein einziger Stern.
S: Darum fliegt ein großes Fernrohr da *oben* herum.
Z: „Und *warum* macht die Luft das?“
S: Warme und kalte Luft wirbeln *durcheinander.*
S: Jeder Klecks *verbiegt* das Licht ein bisschen.
S: Links, rechts, links. Die ganze *Nacht.*
S: Wie eine Münze unten im *Schwimmbad.*
S: Also nein, die stehen nicht auf *dich.*
S: Was *wünschst* du dir bei einem Stern? Schreib es mir!
S: Schick das jemandem, mit dem du im *Gras* liegen willst.` },
  { id: 'stimme', art: 'koerper ding', wort: 'voice recording sound ear hear stimme aufnahme ton ohr hören klang',
    en: `S: You send a voice *message.*
S: You press *play.*
S: Who is this *squeaky* person?
G: “Do I *really* sound like that?”
S: Sorry. *Yes.*
Z: “For my *whole* life?”
S: Everyone knew. *Except* you.
S: Hold your ears *shut* and talk.
S: Hear that *deep* voice?
S: That one lives only in your *skull.*
Z: “*Why* can nobody else hear it?”
S: Your voice takes *two* roads.
S: One goes through the *air* to your ear.
S: One goes through your *bones.*
S: Bones make it *deep.* Like a big drum.
S: The phone only gets the *air* one.
S: So you were never a *movie* voice.
S: Do you *hate* your own voice too?
S: Send this as a voice *message.* I dare you.`,
    de: `S: Du schickst eine *Sprachnachricht.*
S: Du hörst sie dir *an.*
S: Wer ist diese *Quietsche-Ente?*
G: „Klinge ich *echt* so?“
S: Tut mir leid. *Ja.*
Z: „Mein *ganzes* Leben schon?“
S: Alle wussten es. Nur *du* nicht.
S: Halt dir die *Ohren* zu und rede.
S: Hörst du die *tiefe* Stimme?
S: Die wohnt nur in deinem *Schädel.*
Z: „*Warum* hört die sonst keiner?“
S: Deine Stimme nimmt *zwei* Wege.
S: Einer geht durch die *Luft* ins Ohr.
S: Einer geht durch deine *Knochen.*
S: Knochen machen sie *tief.* Wie eine große Trommel.
S: Das Handy bekommt nur den Weg durch die *Luft.*
S: Du hattest also nie eine *Kinostimme.*
S: Magst *du* deine Stimme? Sei ehrlich.
S: Schick das als *Sprachnachricht.* Trau dich.` },
  { id: 'uhr', art: 'ding geschichte', wort: 'clock direction time sundial history uhr richtung zeit geschichte früher',
    en: `S: Draw a clock in the *air.*
S: Your finger goes to the *right.*
S: But who *decided* that?
Z: “It just goes *clockwise!*”
S: Because of a *stick* in the ground.
Z: “A *stick?*”
S: The oldest *clock* there is.
S: You push it into the *sand.*
S: The sun moves, and the *shadow* moves too.
S: Up here in the *north* it walks to the right.
S: So the first clock makers copied the *shadow.*
Z: “And in *Australia?*”
S: There the shadow walks the *other* way!
S: If they had built the first clock *there …*
S: Yours would run *backwards.*
S: One stick. And the whole world *copied* it.
S: What time is it for *you* right now?
S: Send this to someone who is always *late.*`,
    de: `S: Mal eine Uhr in die *Luft.*
S: Dein Finger geht nach *rechts.*
S: Aber wer hat das *entschieden?*
Z: „Na, im *Uhrzeigersinn* halt!“
S: Schuld ist ein *Stock* im Boden.
Z: „Ein *Stock?*“
S: Die älteste *Uhr* der Welt.
S: Du steckst ihn in den *Sand.*
S: Die Sonne wandert, der *Schatten* wandert mit.
S: Bei uns im *Norden* läuft er rechts herum.
S: Die ersten Uhrmacher haben den *Schatten* nachgemacht.
Z: „Und in *Australien?*“
S: Da läuft der Schatten *andersrum!*
S: Käme die erste Uhr von *dort …*
S: Dann liefe deine *rückwärts.*
S: Ein Stock. Und die ganze Welt macht ihn *nach.*
S: Wie spät ist es gerade bei *dir?* Schreib es mir!
S: Schick das jemandem, der immer zu *spät* kommt.` },
  { id: 'regen', art: 'natur', wort: 'rain smell ground earth weather regen geruch boden erde wetter riechen',
    en: `S: It has been hot for *weeks.*
S: Then the first drop hits the *street.*
S: You take a deep *breath.*
G: “Why does this smell so *good?*”
S: You are smelling *bacteria.*
Z: “Ew! I *like* that smell!”
S: Everybody *does.*
S: Tiny things live in the dry *dirt.*
S: They make a kind of *perfume.*
S: Your nose finds one drop of it in a *swimming pool.*
S: Even a *shark* would be jealous.
Z: “And *why* only when it rains?”
S: Researchers filmed a falling *drop.*
S: It lands and traps little *bubbles.*
S: The bubbles race up and *pop.*
S: Like *soda* in a glass.
S: Every pop throws perfume in your *face.*
S: Rain or *sunshine?* Pick one.
S: Send this to someone who sings in the *rain.*`,
    de: `S: Seit Wochen ist es *heiß.*
S: Dann fällt der erste Tropfen auf die *Straße.*
S: Du atmest tief *ein.*
G: „Warum riecht das so *gut?*“
S: Du riechst *Bakterien.*
Z: „Iih! Ich *mag* den Geruch!“
S: Den mag *jeder.*
S: Winzige Tierchen wohnen im trockenen *Boden.*
S: Die machen eine Art *Parfüm.*
S: Deine Nase findet einen Tropfen davon in einem *Schwimmbad.*
S: Da wird sogar ein *Hai* neidisch.
Z: „Und *warum* nur bei Regen?“
S: Forscher haben einen *Tropfen* gefilmt.
S: Er landet und fängt kleine *Blasen* ein.
S: Die Blasen sausen hoch und *platzen.*
S: Wie *Sprudel* im Glas.
S: Jedes Mal spritzt dir Parfüm ins *Gesicht.*
S: Regen oder *Sonne?* Entscheide dich.
S: Schick das jemandem, der im Regen *singt.*` },
  { id: 'koriander', art: 'essen koerper', wort: 'taste food soap gene herb flavor geschmack essen seife gen kraut schmeckt',
    en: `S: Your friend hands you a *taco.*
S: You take one *bite.*
S: It tastes like *soap!*
G: “Did he wash it with *shampoo?*”
S: Your friend is *innocent.*
S: Your *parents* did this.
Z: “My mom put *soap* in it?”
S: No. She put it in *you.*
S: It is the *green* leaves on top.
S: Thousands of people had to *taste* them.
S: Some said fresh. Some said *dish soap.*
S: Then somebody checked their *spit.*
Z: “And *what* was in there?”
S: One tiny *switch* for your nose.
S: Soap and that leaf share the same *smell.*
S: With the switch *on,* you smell only soap.
S: Like one loud guy in a quiet *bus.*
S: So you are not *picky.* You are built like that.
S: Soap or *yummy?* Tell me now.
S: Send this to whoever *cooks* for you.`,
    de: `S: Dein Freund gibt dir einen *Taco.*
S: Du beißt einmal *rein.*
S: Das schmeckt nach *Seife!*
G: „Hat der den mit *Shampoo* gewaschen?“
S: Dein Freund ist *unschuldig.*
S: Das waren deine *Eltern.*
Z: „Meine Mama hat da *Seife* reingetan?“
S: Nein. Sie hat es in *dich* reingetan.
S: Es sind die *grünen* Blätter oben drauf.
S: Tausende Leute mussten sie *probieren.*
S: Manche sagten lecker. Manche sagten *Spülmittel.*
S: Dann hat jemand ihre *Spucke* untersucht.
Z: „Und *was* war da drin?“
S: Ein winziger *Schalter* für deine Nase.
S: Seife und das Blatt haben denselben *Duft.*
S: Ist der Schalter *an,* riechst du nur noch Seife.
S: Wie ein lauter Typ in einem stillen *Bus.*
S: Du bist also nicht *zickig.* Du bist so gebaut.
S: Seife oder *lecker?* Schreib es mir.
S: Schick das dem, der für dich *kocht.*` },
];

const ARTEN = {
  tier: /\b(cats?|dogs?|birds?|animals?|fish|bees?|mosquito\w*|sharks?|horses?|cows?|octopus|penguins?|snakes?|spiders?|insects?|flies|ants?|bears?|katzen?|hunde?|v[oö]gel\w*|tiere?|fische?|bienen?|mücken?|haie?|pferde?|kühe?|pinguine?|schlangen?|spinnen?|insekten|ameisen|specht\w*)\b/i,
  koerper: /\b(you|your|skin|hair|body|blood|stomach|eyes?|ears?|nose|hands?|fingers?|muscles?|teeth|heart|sleep|yawn|sneeze|hiccups?|haut|haare?|körper|blut|magen|augen?|ohren?|nase|hände|finger|muskel\w*|zähne|herz|schlaf\w*|gähn\w*|nies\w*|schluckauf|man|dein\w*|du)\b/i,
  kopf: /\b(brain|memory|remember|forget|dreams?|feel|think|songs?|deja vu|déjà vu|afraid|fear|gehirn|gedächtnis|erinner\w*|vergess\w*|träum\w*|fühl\w*|denk\w*|lied\w*|ohrwurm|angst)\b/i,
  essen: /\b(food|eat|taste|popcorn|onions?|cheese|bread|sugar|salt\w*|coffee|chocolate|honey|egg|pizza|essen|schmeck\w*|zwiebel\w*|käse|brot|zucker|salz\w*|kaffee|schokolade|honig|eier?)\b/i,
  weltall: /\b(space|moon|sun|stars?|planets?|mars|astronauts?|sky|weltall|mond|sonne|sterne?|planet\w*|himmel)\b/i,
  natur: /\b(rain|ocean|sea|water|snow|ice|trees?|leaves|volcano\w*|lightning|thunder|wind|rainbow|regen\w*|meer|wasser|schnee|eis|bäume|blätter|vulkan\w*|blitz\w*|donner|wolken?)\b/i,
  geschichte: /\b(history|ancient|years ago|medieval|pirates?|kings?|romans?|egypt\w*|pyramids?|war|geschichte|früher|mittelalter|piraten?|könige?|römer|ägypt\w*|krieg)\b/i,
  ding: /\b(phones?|planes?|airplanes?|cars?|clocks?|keyboards?|doors?|windows?|pens?|toilet|microwave|batter\w*|coins?|handy|flugzeug\w*|autos?|uhren?|tastatur|türen?|fenster|stifte?|mikrowelle|akku|münzen?)\b/i,
};
// Die passendsten Texte zum Thema. Geht es um genau dasselbe, bleibt der Text draußen, sonst schreibt die KI ihn ab.
// Welche der gleich guten drankommen, hängt vom Thema ab, damit nicht jedes Video dasselbe Vorbild hat.
export function passendeVorbilder(thema, sprache, n = 2) {
  const w = stichworte(thema), arten = Object.entries(ARTEN).filter(([, m]) => m.test(thema)).map(([a]) => a), wuerfel = id => [...`${thema}${id}`].reduce((h, c) => (h * 31 + c.codePointAt(0)) % 997, 7) / 997;
  return TEXTE.map(t => { const gleich = stichworte(t.wort).filter(x => w.includes(x)).length; return { t, punkte: gleich > 2 ? -9 : gleich * 0.8 + t.art.split(' ').filter(a => arten.includes(a)).length * 1.5 + wuerfel(t.id) }; })
    .sort((a, b) => b.punkte - a.punkte).slice(0, n).map(x => x.t[sprache]);
}
export const VORBILD_SAETZE = Object.fromEntries(['en', 'de'].map(l => [l, TEXTE.flatMap(t => t[l].split('\n').map(z => z.slice(3)))]));

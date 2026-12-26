// Zweites Wörterbuch für seltene Dinge: Symbol|englische Wörter|deutsche Wörter. bildwoerter.js fragt es nur, wenn die eigene Liste im Satz nichts findet.
// Ausgewählt aus emojibase-data 18 (MIT, © Miles Johnson) mit Wörtern aus Unicode CLDR (Unicode License v3), mehrdeutige Wörter sind entfernt.
// Der letzte Teil (nur Englisch) ist über die Oberbegriffe aus WordNet 3.0 (Princeton University) gefunden: Falke -> Vogel, Eiche -> Baum. Von Hand gesiebt.
export const SELTEN = `🍂|autumn oak maple|herbst eiche ahorn laub
💇|comb hairbrush barber haircut|kamm haarbürste friseur haarschnitt locken
🏠|roof ceiling chimney basement attic garage hallway floor stairway porch|dach decke schornstein kamin keller dachboden garage flur fußboden veranda
🪜|ladder stairs steps staircase|leiter treppe treppen stufe stufen
🚧|fence gate barrier|zaun tor schranke absperrung
🪑|bench stool seat|bank hocker sitz stuhl
🛣️|sidewalk pavement path|gehweg bürgersteig weg pfad
⚓|harbor harbour anchor port|hafen anker
📣|whistle|pfeife trillerpfeife
🥅|net goal|netz fußballtor
🪝|hook hanger|haken kleiderbügel
🪤|trap|falle mausefalle
🧺|basket laundry|korb wäsche wäschekorb
🐎|saddle|sattel
🛒|wagon cart shopping supermarket groceries|wagen einkaufswagen einkauf supermarkt
🫙|lid jar|deckel glasdose einmachglas
🍞|toaster crumb crumbs dough flour yeast crust|toaster krümel teig mehl hefe kruste
🥤|blender juice straw lemonade cola|mixer saft strohhalm limonade cola
🍳|oven stove frying|ofen backofen herd bratpfanne
🍽️|dishwasher plate plates lunch dinner breakfast menu napkin|spülmaschine teller mittagessen abendessen frühstück serviette
🥄|spoon spoons|löffel teelöffel
🍴|fork forks|gabel gabeln
🧊|fridge refrigerator freezer ice frozen|kühlschrank gefrierfach gefroren eiswürfel
🪛|drill screwdriver|bohrer bohrmaschine schraubenzieher
🔩|bolt screw screws|schraube schrauben bolzen
⚙️|gear gears engine machine mechanism|zahnrad zahnräder getriebe maschine motor
🚰|faucet tap pump hose sink plumbing|wasserhahn pumpe schlauch waschbecken rohr rohre leitung
🔌|wire socket plug cable charger outlet|draht steckdose stecker kabel ladegerät
🎛️|knob dial controls|regler drehknopf
📎|stapler paperclip|tacker büroklammer
🩹|tape glue bandage plaster sticky wound wounds scratch|klebeband kleber pflaster verband klebrig wunde kratzer
✉️|stamp envelope mail letter letters|briefmarke umschlag post brief briefe
🩷|eraser|radiergummi
🎨|canvas paint painting pigment dye color colors|leinwand farbe farben malen farbstoff
🎭|costume theater mask stage actor|kostüm theater maske bühne schauspieler
💍|earring bracelet jewelry necklace|ohrring armband schmuck halskette
👛|wallet purse|geldbeutel portemonnaie brieftasche
👖|belt pocket zipper|gürtel hosentasche reißverschluss
👕|sleeve collar shirt sweater cotton|ärmel kragen knopf hemd pullover baumwolle
👟|shoelace sneaker sole|schnürsenkel turnschuh sohle
👠|heel heels|absatz stöckelschuh
🦶|ankle foot|knöchel ferse fußsohle
🦵|knee knees thigh leg legs|knie oberschenkel bein beine wade
💪|shoulder elbow muscle muscles arm arms wrist biceps|schulter ellenbogen muskel muskeln arm arme handgelenk
👄|lip lips mouth|lippe lippen mund
👅|tongue taste|zunge geschmack
👂|eardrum earlobe earwax|trommelfell ohrläppchen ohrenschmalz
👁️|pupil retina eyelid iris|pupille netzhaut augenlid iris
👃|nostril snot mucus sniff scent smell smells|nasenloch rotz schleim duft geruch riecht
🩸|vein veins artery arteries vessel vessels|vene venen ader adern arterie blutgefäß
🫁|lung lungs diaphragm breath|lunge lungen zwerchfell atem
🧠|nerve nerves neuron neurons skull mind|nerv nerven nervenzelle schädel verstand
🦴|spine rib ribs skeleton joint joints|wirbelsäule rippe rippen skelett gelenk gelenke knorpel
💧|tear tears drop droplet droplets sweat spit saliva moisture puddle|träne tränen tropfen schweiß spucke speichel feuchtigkeit pfütze
🦷|enamel cavity braces|zahnschmelz karies zahnspange
🫀|pulse heartbeat|puls herzschlag
🧬|dna genes chromosome genetic|dna gene erbgut gen
🦠|germ germs bacteria infection mold microbe microbes|keim keime bakterien infektion schimmel mikrobe
🧫|cell cells tissue|zelle zellen gewebe
🧼|soap detergent shampoo foam bubble bubbles suds|seife spülmittel shampoo schaum blase blasen bläschen
🛁|bath tub bathwater|bad badewanne badewasser
🚿|shower|dusche
🚽|toilet flush|toilette klo spülung
🧻|tissues|klopapier taschentuch taschentücher
🪞|mirror reflection|spiegel spiegelbild
💡|bulb lamp lightbulb flashlight|glühbirne lampe
🕯️|candle wick wax|kerze docht wachs
🔥|flame flames fire campfire spark sparks heat|flamme flammen feuer lagerfeuer funke funken hitze
💨|air breeze gust fart draft steam vapor|luft brise windstoß furz pups luftzug dampf wasserdampf
☁️|fog mist cloud clouds|nebel dunst wolke wolken
⛈️|thunder storm hurricane|donner gewitter sturm
⚡|lightning electricity electric shock voltage|blitz strom elektrisch stromschlag spannung
❄️|snowflake frost winter cold freezing|schneeflocke frost winter kälte
🌈|rainbow prism|regenbogen prisma
🏖️|sand beach dune|sand strand düne
🏔️|cliff glacier summit peak|klippe gletscher gipfel berg
🌋|lava magma eruption|lava magma ausbruch
🕳️|hole crater cave tunnel|loch krater höhle tunnel
🏜️|desert drought|wüste dürre
🏞️|river stream creek waterfall|fluss bach wasserfall ufer
🌊|tide tides coast shore|flut ebbe gezeiten küste
🌙|moonlight midnight nighttime|mondlicht mitternacht
☀️|sunlight sunshine daylight sunburn summer|sonnenlicht sonnenschein tageslicht sonnenbrand sommer
🧴|sunscreen lotion bottle|sonnencreme creme flasche
🌱|sprout seedling root roots stem soil dirt|keimling wurzel wurzeln stängel erde boden dreck
🍃|leaf leaves|blatt blätter
🌻|sunflower pollen petal nectar|sonnenblume pollen blütenblatt nektar blüte blüten
🐝|hive beehive honeycomb|bienenstock wabe waben biene bienen
🍯|honey syrup|honig sirup
🧂|salt salty mineral minerals|salz salzig mineral mineralien
🍬|sugar sweets candy|zucker süßigkeit bonbon
🥚|egg yolk eggshell|ei eier eigelb eierschale
🥩|meat protein beef|fleisch eiweiß protein
🥛|milk cream|milch sahne
🧈|butter fat|butter fett
🫒|oil olive|öl olive
🍋|lemon acid acidic|zitrone säure sauer
🌽|kernel popcorn corn|maiskorn mais
🍿|popcorn cinema movie movies|popcorn kino film
🥔|potato starch|kartoffel stärke
🎬|scene director|szene regisseur
📺|television tv show|fernseher fernsehen sendung
📻|radio|radio
🎮|game games gamer console|spiel spiele konsole
🎲|dice gamble luck odds|würfel glück zufall
🧩|puzzle|puzzle rätsel
🎢|rollercoaster|achterbahn
🎈|balloon|luftballon ballon
🎁|gift present|geschenk
🎂|birthday cake|geburtstag torte kuchen
🏃|runner marathon sprint|läufer marathon sprint
🏋️|gym workout dumbbell training|fitnessstudio hantel training sport
🏊|swimming pool swimmer|schwimmbad schwimmer
🛝|playground slide|spielplatz rutsche
🏫|classroom homework exam teacher|klassenzimmer hausaufgabe prüfung schule
✏️|pencil|bleistift
📐|triangle angle corner corners|dreieck winkel ecke ecken
📏|inch ruler distance length|lineal abstand länge
⚖️|weight scale balance|gewicht waage
🌡️|temperature thermometer fever degrees|temperatur thermometer fieber grad
🧲|magnetic magnet|magnetisch magnet
🧭|navigation|navigation himmelsrichtung
🔭|telescope astronomer|teleskop fernrohr astronom
🔬|microscope lab|mikroskop labor
🧪|liquid experiment chemical chemicals|flüssigkeit experiment chemie versuch
🛰️|orbit satellite|umlaufbahn satellit
🌍|gravity earth planet|schwerkraft erde planet erdkugel
👻|ghost spirit haunted|geist geister gespenst
🧟|zombie undead|zombie untote
🏺|clay ancient pottery|antik krug
⛏️|miner mine mining|bergwerk bergmann
🪙|coin coins copper gold silver|münze münzen kupfer gold silber
🧱|brick cement concrete|ziegel beton zement mauer
🪟|pane windowsill window|fensterscheibe scheibe fensterbank
🚦|traffic|verkehr ampel
🚲|bike pedal wheel wheels|fahrrad pedal rad räder
🛞|tire tires rubber|reifen gummi
🚇|subway metro|ubahn
🧳|suitcase luggage trip vacation travel|koffer gepäck reise urlaub
🎒|backpack|rucksack
🧤|glove gloves|handschuh handschuhe
🧣|scarf|schal
🪖|helmet|helm
🛏️|mattress pillow bedtime nap|matratze kissen bett nickerchen
⏰|alarm morning wakeup snooze|wecker morgens
🔔|bell doorbell|glocke klingel türklingel
📢|loud noise|lärm krach
🔊|echo volume speaker sound sounds|echo lautstärke lautsprecher schall
🎵|melody rhythm song songs tune|melodie rhythmus lied lieder
📷|photo picture camera selfie|foto fotos kamera selfie
🧵|thread fiber needlework yarn wool|faden faser fasern garn wolle
🕸️|cobweb web|spinnennetz spinnwebe
🪶|feather beak nest plumage|feder schnabel gefieder
🐾|paw claw claws tail fur|pfote kralle krallen schwanz fell
🐛|caterpillar larva larvae worm|raupe larve larven wurm
🦟|mosquito mosquitoes mosquitos|mücke mücken stechmücke
🐦|woodpecker|specht spechte
🐟|gill gills fin|kiemen flosse
🦕|dinosaur fossil|dinosaurier fossil
👶|baby newborn|baby neugeborenes säugling
👴|elderly grandpa wrinkles|opa falten
🧒|childhood kid|kindheit kind
💤|sleep asleep sleeping dream dreams|schlaf eingeschlafen traum träume
💣|bomb pressure explosive|bombe druck sprengstoff
🎆|firework|feuerwerk
🏭|factory pollution|fabrik abgase
🚀|launch rocket|rakete
🧱|lego legos|lego legos legostein
🍬|gum|kaugummi kaugummis
🍰|dessert desserts|nachspeise
🍼|babysitter|babysitter
✈️|pilot pilots|pilot piloten
💊|pharmacy|apotheke
🌬️|breaths fan|ventilator
🛁|tub|wanne
🧴|plastic|plastik
📝||klassenarbeit
🤫|whisper|flüstern
🚿|curtain|duschvorhang
🧹|cleans tidy|putzt sauber
🦍|gorilla|gorilla
🦧|orangutan ape|orang
🐶|puppies|
🐩|poodle|pudel
🦊|fox|fuchs
🦝|raccoon|waschbär
🐱|kitty|miau miez miezekatze
🐅|tiger|tiger
🐆|leopard|leopard raubtier
🐎|racehorse|rennpferd
🦄|unicorn|einhorn
🦌|deer|hirsch
🦬|bison wisent|bison herde wisent
🐃|buffalo|wasserbüffel
🥓|bacon|bacon frühstücksspeck speck speckstreifen
🐗|boar|wildschwein eber
🐑|ewe lamb|
🐐|goat|ziege steinbock
🐪|camel dromedary|dromedar
🦙|llama alpaca guanaco vicua|lama alpaca alpaka vicua
🦒|giraffe|giraffe
🦣|mammoth tusk|mammut stoßzahn
🦏|rhinoceros|nashorn rhinozeros
🦛|hippopotamus hippo|nilpferd flusspferd hippo
🐀|rat|ratte
🐿️|chipmunk squirrel|streifenhörnchen
🦫|beaver dam|biber biberschwanz biberzahn damm
🦔|hedgehog|igel
🦇|bat|fledermaus
🐻|grizzly|
🐨|koala|koala koalabär
🐼|panda|panda pandabär
🦥|sloth|faultier
🦦|otter|otter
🦨|skunk|stinktier skunk
🦘|kangaroo|känguru beuteltier hüpfen quokka wallaby
🦡|badger|dachs frechdachs honigdachs ratel
🕊️|dove|taube friedenstaube
🦅|eagle|adler
🦆|duck|ente
🦢|swan cygnet duckling|schwan
🦤|dodo|dodo dronte
🪶|plumage|vogelfeder
🦩|flamingo|flamingo
🦚|peacock peahen|pfau
🦜|parrot pirate|papagei pirat
🐸|frog|frosch
🐊|crocodile|krokodil schnappi
🐢|turtle terrapin tortoise|schildkröte
🦎|lizard reptile|eidechse
🐍|serpent|schlangenträger
🐉|dragon|drache
🦕|sauropod brachiosaurus brontosaurus diplodocus|sauropode brachiosaurus brontosaurus diplodocus
🦖|rex tyrannosaurus|rex
🏖️|beach|strand sonnenschirm
🐬|dolphin flipper|delfin
🐡|blowfish|kugelfisch
🐚|conch|schneckenhaus
🪸|coral reef|koralle korallenriff riff
🦀|crab|krabbe
🦞|lobster bisque|hummer lobster meeresfrüchte meerestier
🦐|shrimp shellfish|garnele krustentier shrimp
🦑|squid|tintenfisch kalmar
🦪|oyster|auster
🐌|snail escargot|schnecke
🏡|garden|garten
🐛||raupe
🐝|honeybee bumblebee|honigbiene hummel
🪲|beetle|käfer wanze
🐞|ladybird ladybug|marienkäfer glückskäfer
🦗|cricket grasshopper|heuschrecke
🪳|cockroach roach|kakerlake küchenschabe
🦂|scorpion|skorpion
🪰|maggot|fliege schmeißfliege
🪱|annelid earthworm parasite|wurm parasit regenwurm ringelwurm
🦠|microbe amoeba cell|mikrobe amöbe bakterie einzeller
💐|bouquet|blumenstrauß bouquet
🪷|lotus|lotusblüte buddhismus lotosblume
🏵️|rosette|rosette
🌺|hibiscus|hibiskus
🌻|sunflower|sonnenblume
🌼|buttercup dandelion|blüte
🌷|tulip|tulpe
🌱|seedling sapling|spross
🎄|christmas|weihnachtsbaum tanne
🌵|drought|dürre trockenzeit
🌾|sheaf|reisähre reispflanze ähre
🌿|herb|kräuter
🍁|leaf maple|ahornblatt ahorn
☘️|shamrock|kleeblatt
🍀|clover|glücksklee klee
🍄|fungus|fliegenpilz
🥝|fruit kiwi|kiwi
🍇|grape|traube
🍈|melon cantaloupe|honigmelone
🍉|watermelon|wassermelone
🍊|tangerine nectarine|mandarine apfelsine orange
🍌|potassium|
🍍|pina|
🥭|mango|mango früchte
🍐|pear|birne
🍑|peach|pfirsich
🫐|blueberries bilberry blueberry|blaubeere heidelbeere
🫒|olive|olive olivenzweig olivenöl zweig
🍆|eggplant aubergine|aubergine
🌽|maize maze|maiskolben
🔔|bell|glocke
🫑|capsicum|paprika gemüsepaprika
🥒|cucumber pickle|gurke
🥬|kale lettuce|blattgemüse grünkohl grünzeug kraut mangold salatblatt spinat
🥗|salad|salat
🥦|broccoli|brokkoli broccoli gemüsekohl
🧄|garlic|knoblauch
🫘|beans|bohne hülsenfrucht kidneybohne
🌰|chestnut almond|kastanie marone
🍞|carbs loaf wheat|brotlaib kohlenhydrate weißbrot
🥐|croissant|croissant frühstückshörnchen
🥖|baguette|baguette
🫓|flatbread arepa gordita lavash naan pita|fladenbrot arepa lavasch naan pita
🥨|pretzel|brezel
🥯|bagel|bagel backwaren brötchen pausenbrot
🥞|hotcake pancake|pfannkuchen crepe eierpfannkuchen
🧇|waffle|waffel
🍗|poultry|hähnchenschenkel hühnerbein
🥩|lambchop porkchop|fleischstück kotelett lammkotelett schnitzel schweinekotelett steak
🍕|pepperoni|pizzastück pizzeria
🌭|frankfurter hotdog sausage|hotdog frankfurter wurst würstchen
🥪|sandwich|sandwich
🌮|taco|taco
🌯|burrito|burrito
🫔|tamale pamonha|tamale streetfood
🧆|falafel chickpea meatball|falafel bällchen fleischbällchen kichererbsen
🥙|gyro|döner
🥘|casserole paella|pfannengericht paella reispfanne
🍲|stew pot|topf eintopf
🫕|fondue|fondue
🥣|congee oatmeal porridge bowl|cerealien reisbrei
🧂|shaker|salzstreuer
🍱|bento|bento
🍘|cracker|reiscracker cracker
🍛|curry|curry
🥢|chopsticks kuaizi|essstäbchen hashi
🍜|noodle pho ramen|eiernudeln
🍝|meatballs|pasta
🍣|sushi|sushi
🍤|prawn tempura|
🍡|dango|dango
🥟|dumpling empanada gyza jiaozi pierogi potsticker|teigtasche empanada gyza jiaozi pierogi
🥡|takeout|
🍩|doughnut|doughnut
🍰|shortcake|kuchenstück tortenstück
🧁|cupcake|cupcake konditorei muffin
🥧|pie|pastete
🍭|lollipop|lutscher lolli
🍮|custard pudding|pudding flan nachtisch
🍯|barrel honeypot|honigtopf
🍼|infant|fläschchen
☕|beverage cafe caffeine chai|heißgetränk cafe
🫖|teapot|teekanne kanne teekrug
🍵|teacup oolong|teetasse henkel oolong
🥤|cup malt|selters
🍶|sake|sake
🍾|cork|korken champagner
🍸|cocktail martini|cocktailglas
🍺|ale oktoberfest stein|bierkrug weizenbier
🍻|mugs|bierkrüge
🥃|tumbler liquor scotch whiskey whisky|trinkglas schnaps whiskey
🧋|boba|taiwan
🍴|cutlery|abendessen mittagessen
🏪|store|minimarkt
🏺|amphora jug|amphore gefäß
🌋|eruption|vulkanausbruch
🏕️|camping|camping
🏟️|stadium|stadion arena
🧱|clay mortar|ziegelstein klinker mauerwerk mörtel
🪨|boulder marble|
🛖|yurt|hütte jurte rundhaus
🏘️|houses|wohnhäuser dorf wohnhaus wohnsiedlung
🏥|hospital|krankenhaus notaufnahme
💒|wedding|hochzeit
⛪|church shrine chapel monastery cathedral|kirche schrein kapelle kloster dom
🕌|mosque|moschee
🕍|synagogue|synagoge
⛲|fountain|springbrunnen brunnen
⛺|tent|zelt campingurlaub zeltplatz
🌆|dusk|abendstimmung
🎠|carousel|karussellpferd karussell
🛝|playground|spielplatzrutsche rutschbahn rutsche spielplatz vergnügungspark
🎡|ferris|riesenrad
🎢|coaster|achterbahn
🎪|circus|zirkuszelt zirkus
🚂|locomotive caboose trains|dampflokomotive dampflok lokomotive schiene
🚞|railway|bergbahn bimmelbahn
🚊|tram|straßenbahn
🚎|trolleybus|oberleitungsbus trolleybus
🚇|metro subway|metro
🚝|monorail|einschienenbahn magnetschwebebahn
🚙|vehicle|wohnmobil
🚐|minibus|kleinbus
🛻|truck flatbed|laster
🚕|taxi|taxi
🚗|automobile|
🚛|lorry|sattelzug
🚜|tractor|traktor trecker
🏍️|motorcycle|motorrad moped motorrennen
🛵|scooter|motorroller motoroller vespa
🦽|wheelchair|rollstuhl
🛺|rickshaw|autorikscha
🛹|skateboard skater|skateboard skater
🛼|skates|rollschuh rollerskate
🚏|busstop|bushaltestelle haltestelle
🛣️|motorway highway road|autobahn schnellstraße
🛢️|oil|ölfass fass
⛽|fuel diesel gasoline|tanksäule benzin tankstelle
🚨|siren|polizeilicht sirene
🛟|buoy lifesaver|rettungsring schwimmring
⛵|sailboat yacht|segelboot
🛶|canoe|kanu wassersport
🚤|speedboat lake|schnellboot yacht
⛴️|ferry|fähre
🛥️|motorboat|motorboot
🪂|parachute parasail|fallschirm fallschirmspringen paragliding skydiving
💺|seat|sitzplatz
🚁|copter|helikopter
🚠|cableway|bergschwebebahn
🚡|tramway ropeway|bergseilbahn gondel seilbahn
🛸|saucer|untertasse außerirdisch
🛎️|bellhop|rezeptionsklingel klingel
⏲️|timer|zeitschaltuhr timer
🌙|ramadan|mondsichel
🌡️|thermometer|thermometer
🪐|saturn|ringplanet gasplanet himmelskörper saturn
⛈️|thunderstorm|
🌪️|whirlwind|wirbelsturm
🌀|cyclone hurricane twister typhoon|
⚡|thunderbolt|hochspannung elektrizität hochspannungszeichen
❄️|snowflake|schneeflocke flocke
💧|droplet sweat|schweiß träne wassertropfen
🎃|lantern|halloweenkürbis halloween kürbis kürbislaterne
🎇|sparkler|wunderkerze
🧨|firecracker dynamite|feuerwerkskörper funken kracher sprengstoff
✨|sparkles|
🎉|popper|konfettibombe böller
🎋|banner|sternenfest
🎎|dolls|puppen
🎏|carp streamer|karpfen
✉️|envelope|briefumschlag
🎀|ribbon|
🎟️|tickets|billet eintrittskarte
🎫|ticket|ticket
🏆|champion champs|champion trophäe
⚽|futbol|
⚾|baseball|baseball
🥎|softball|softball
🥊|glove boxing|boxhandschuh
🏀|basketball hoop|basketball
🏐|volleyball|volleyball
🏉|rugby|rugbyball rugby
🎾|tennis|tennisball tennis
🎳|bowling|bowling bowlingkugel
🏑|hockey|feldhockey
🥍|lacrosse|lacrosse
🏓|paddle pingpong|tischtennis
🏸|badminton shuttlecock|badminton federball
🥋|judo karate taekwondo|kampfsportanzug judo kampfkunst karate taekwondo
⛳|golf|golffahne golfplatz
🤿|mask|tauchmaske sporttauchen
🎿|skis|ski
🛷|sled luge sledge sleigh toboggan|schlitten rodel
🎯|bullseye|dart zielscheibe
🪁|kite|drachen
🔫|pistol gun handgun revolver|wasserpistole pistole revolver
🎱|billiard|billardkugel billard
🔮|crystal|kristallkugel wahrsager
🕹️|joystick|joystick
🎰|casino gambling|spielautomat glücksspiel
🧩|jigsaw|puzzleteil puzzlestück
🧸|teddy plaything|teddybär kuscheltier plüschteddy plüschtier spielwaren stoffbär stofftier teddy
🪅|pinada pinata|piata pinada pinata
🪩|disco|discokugel disco spiegelkugel
🪆|babooshka baboushka babushka|matroschka babuschka matrioschka matrjoschka puppe
♟️|chess pawn|schach
🃏|joker wildcard|jokerkarte joker spielkarte
🀄|mahjong|mahjong
🎭|theater theatre|
🎨|palette|palette
🧵|spool|nähen nähfaden nähgarn spule
🪡|embroidery sutures|nähnadel
🧶|yarn crochet|wollknäuel garn häkeln stricken
🪢|twine|achterknoten schnur schnürsenkel seemansknoten schlauch
👓|eyeglasses|
🕶️|sunglasses|sonnenbrille
🥽|goggles|schutzbrille schweißen schweißerbrille taucherbrille
👔|necktie|kragen schlips
👕|tshirt|shirt
👖|jeans denim trousers|jeans
🧦|stocking|strümpfe
👘|kimono|kimono
🥻|sari|sari
🩱|swimsuit|badeanzug
👙|bikini|bikini
👚|blouse|bluse damenmode oberbekleidung
👛|purse|geldbörse brieftasche portemonnaie
👜|handbag|handtasche
🎒|bookbag rucksack satchel|schulranzen ranzen tornister
🩴|sandal|zehensandale badelatschen flipflops latschen sandalen strandschuh
👟|sneaker|sportschuh sneaker turnschuh
🩰|ballet|ballettschuhe ballett
🥿|slipper|ballerina frauenschuh slipper
👠|stiletto|stöckelschuh absatzschuh highheels pumps
🎩|tophat|zylinder zylinderhut
🎓|graduation|doktorhut abschlussfeier diplom
🪖|helmet|militärhelm armee heer militär schutzhelm soldat soldatin
📿|prayer necklace|gebetskette gebet
💄|lipstick|lippenstift kosmetik schminke
💎|gem|edelstein
📢|loudspeaker|lautsprecher
📣|megaphone|megafon
🎤|microphone karaoke|mikrofon karaoke
🎧|headphone earbud|
🎷|saxophone sax|saxofon
🎺|trumpet|trompete
🪗|accordion concertina squeezebox|akkordeon concertina harmonika quetschkommode schifferklavier ziehharmonika
🎻|violin|geige violine
🪕|banjo|banjo saiteninstrument zupfinstrument
🥁|drumsticks|drumsticks schlägel sticks trommelstöcke
🪘|conga|conga handtrommel
☎️|telephone|telefon festnetz
📞|receiver voip|telefonhörer hörer
📟|pager|pager piepser
📠|fax|faxgerät fax
🖥️|monitor|desktopcomputer desktop
🖨️|printer|drucker
🖲️|trackball|trackball
💽|minidisk|minidisc minidisk
💾|floppy|diskette datenträger
📀|dvd|dvd
🧮|abacus calculator|abakus abaki abakusse berechnung kalkulation mathematik rechenhilfe rechenrahmen rechenschieber rechnen zählrahmen
📽️|projector|filmprojektor
📷|selfie|fotoapparat
📹|camcorder|videokamera videos
📼|videocassette vcr vhs|videokassette video
🔦|torch|
🪔|diya|öllampe
📓|notebook|notizbuch
📒|ledger|spiralblock
📜|scroll|schriftrolle
🔖|bookmark|lesezeichen
🏷️|label|etikett
🪙|treasure|goldesel schatz
💰|moneybag|geldsack sack
🧾|receipt bookkeeping invoice|buchhalter buchhaltung quittung rechnung rechnungswesen schriftstück
📦|parcel|päckchen
📮|postbox|briefkasten
🖊️|ballpoint|
🖌️|paintbrush brush|pinsel
🖍️|crayon|wachsmalstift buntstift filzstift
📝|memo|kurzmitteilung schreibblock
💼|briefcase|aktentasche
📁|folder|ordner
📅|calendar|kalender kalenderblatt
🗒️|notepad|notizblock
📋|clipboard|klemmbrett clipboard
📌|pushpin collage|reißzwecke
📎|paperclip|büroklammer
🖇️|paperclips|büroklammern
📏|ruler straightedge|lineal
🗑️|wastebasket|papierkorb abfalleimer
🔏|ink|füller
🔑|password|passwort
🪓|axe hatchet|axt beil
🗡️|dagger|dolch
💣|bomb|bombe
🪃|boomerang|bumerang aborigines boomerang schleuder
🏹|archery arrow|
🪚|carpentry|handsäge säge tischler
🪛|screwdriver screw|schraubenzieher schraubendreher
⚙️|cogwheel|zahnrad
⚖️|scales|waage
⛓️|chains|ketten eisen
🧰|toolbox|werkzeugkasten handkasten mechaniker werkzeugkiste werkzeugkoffer
🧲|horseshoe|anziehungskraft hufeisen
⚗️|alembic|destillierapparat
🧪|tube chemist|reagenzglas chemikalie chemiker rohr
🧫|biology|petrischale pipette
🧬|genetics|dns genetik
🔬|microscope|mikroskop
📡|antenna|satellitenschüssel antenne satschüssel
💉|syringe flu vaccination|injektion kanüle
🩹|adhesive|heftpflaster
🩼|crutch|krücke beinverletzung fußverletzung gehhilfe gehstütze verletzung
🩻|skeleton skull xray|röntgenbild radiologie rippen röntgenstrahlen skelett
🪠|plunger poop|saugglocke abfluss gummiglocke klempner pömpel pümpel
🪤|mousetrap snare|mausefalle falle mäusefalle käfig
🪒|razor|rasierer klinge rasiermesser
🧴|moisturizer sunscreen|feuchtigkeitscreme feuchtigkeitsmilch haarwaschmittel körpercreme lotion nachtcreme sonnencreme
🧷|diaper|sicherheitsnadel windel
🧺|basket picnic|korb picknick tragekorb wäschekorb
🪣|bucket cask|eimer behälter bottich kübel wassereimer
🧼|lather soapdish|seifenschale seifenstück
🫧|burp|seifenblasen wasserblasen perle
🪥|hygiene|körperpflege mundhygiene
🧯|extinguisher|feuerlöscher
🚬|cigarette|zigarette rauchen rauchersymbol kippe
⚰️|coffin|sarg
🪦|headstone cemetery graveyard tombstone|grabstein friedhof
⚱️|funeral|urne
🧿|amulet|amulett glasperle glücksbringer kügelchen talisman
🪧|placard picket plaque|protestschild mahnwache
👆|fingertip fingerprint|fingerkuppe fingerspitze fingerabdruck
⛄|snowman|schneeflocken schneemann
🦷|tooth|
🪺|nest|
🏊|poolside|
🧻|towel|küchenrolle papierrolle papiertücher toilettenpapier
🗿|statue|statue
🥾|boot|wanderstiefel rucksacktour wandern wanderung stiefel
🌴|palm|palme kokusnuss oase
🫙|container jar|einmachglas einweckglas gewürzglas marmeladeglas schraubglas
🚪|closet|eingang
🔥|heater|heizung
🧊|fridge freezer|eisberg kühlschrank gefrierfach
🤒|fever|fieber
🪜|stairs|holzleiter sprosse
🧹|vacuum|hexenbesen staubsauger
🛏️|blanket|decke
🪟|curtain|fensterrahmen vorhang
🧳|suitcase luggage|gepäck hartschalenkoffer
🚉|station|bahnhof
🕳️|pit hole|loch
🕸️|web spiderweb|spinnennetz
🐵||dschungel
🦮||blindenhund
🐕‍🦺||assistenzhund
🐈‍⬛||kater
🐴||pferdekopf
🦓||streifen
🐂||ochse stier
🐖||sau
🐽||schweinerüssel
🐏||widder
🐫||kamel
🐰||nager
🐻‍❄️||eisbär nordpol
🐾||tatzen pfote
🦃||truthahn pute
🐔||henne
🐤||küken kükenkopf
🐦||vogelkopf
🐧||pinguinkopf
🦉||raubvogel uhu
🦭||seehund robbe seelöwe
🐟||aquarium
🐠||tropenfisch
🦈||haifisch
🦟||insektenbiss insektenstich moskito schnake stechmücke
🌸||kirschblüte
🪴||topfpflanze grünpflanze zimmerpflanze
🌲||nadelbaum tannenbaum
🌳||laubbaum wald
🍋||zitrusfrucht
🥥||colada
🥕||mohrrübe
🌶️||peperoni
🧀||käsestück
🍖||fleischhachse
🍔||hamburger
🍟||fritten
🥚||frühstücksei
🍳||spiegelei bratpfanne
🍚||schüssel
🧈||milchprodukt
🥫||konserve büchse
🍙||reisbällchen
🍠||süßkartoffel
🥮||mondkuchen pinyin yuebing
🎑||mondfest
🥠||glückskeks
🍦||softeis
🍧||wassereis sorbet
🍨||eisbecher eisdiele
🍪||cookie plätchen krümel
🎂||geburtstagskuchen geburtstagstorte
🍫||schokoladentafel
🍷||weinglas
🍹||cocktail
🥂||sektgläser gläser
🧃||trinkpäckchen fruchtsaft obstsaft saftpackung
🔪||küchenmesser
🌎||südamerika
🌐||breitengrad längengrad
🗺️||weltkarte
🧭||himmelsrichtung navigation windrose
🗻||fuji
🏞️||nationalpark fluss schutzgebiet
🏗️||kran
🪵||baumstamm feuerholz holzscheite lagerfeuer pfosten
🏢||bürogebäude hochhaus
🏤||postgebäude
🏩||stundenhotel
🏫||schulgebäude
🏬||kaufhaus
🏭||fabrikgebäude
🏰||märchenschloss
🗼||fernsehturm
🗽||freiheitsstatue
🌃||sternenhimmel
🏙️||skyline
🌄||bergen
🌇||morgenrot
🌉||nachthimmel
💈||barbershop säule friseur herrenfriseur
🚃||eisenbahnwagen wagon
🚋||straßenbahnwagen tramwagen
🚅||hochgeschwindigkeitszug
🚆||eisenbahn
🚌||schulbus
🚒||feuerwehrauto löschfahrzeug
🚓||polizeiwagen
🚘||automobil
🚚||lieferwagen
🏎️||rennauto autorennen
🚲||bmx radeln radler spinning
🛴||tretroller
🛤️||bahngleis gleise schienen
🛞||autorad autoreifen
🚥||verkehrsampel
🛑||stoppschild
🚧||baustellenabsperrung baustelle baustellenschild
⚓||hafen
🛳️||passagierschiff seereise
🚢||dampfer kreuzfahrtschiff
🛩️||privatjet
🛫||abflug
🚟||schwebebahn hängebahn
🛰️||sputnik
⌛||sanduhr
⌚||armbanduhr
🕰️||kaminuhr
🕛||ziffernblatt
🌑||neumond
🌓||halbmond
🌕||vollmond
☀️||sonnenstrahlen
🌞||sonnenschein
🌠||sternschnuppe
🌌||milchstraße galaxie universum
🌦️||regenwolke
🎊||konfettiball
🎍||neujahrsfest
🎐||windspiel bimmel
🧧||umschlag hongbao
🎁||überraschung
🎗️||gedenkschleife
🎖️||militärorden
🏅||sportmedaille
🥇||goldmedaille
🥈||silbermedaille silber
🥉||bronzemedaille
🏈||football
🥏||frisbee
🏏||kricket cricket
🏒||eishockey puck
⛸️||schlittschuh eislauf
🎽||laufshirt schärpe
🥌||curlingstein
📩||pfeil
🪄||zauberstab abrakadabra zauberei zauberin
🎮||gamepad
🎲||spielwürfel casino
🎴||blumenkarte hanafuda
🖼️||gemälde zeichnung
🥼||laborkittel arztkittel labormantel
🦺||sicherheitsweste weste
🩲||unterwäsche
🩳||shorts badebekleidung badehose boxershorts schwimmshorts
👝||clutch kulturbeutel waschtasche
🛍️||einkaufstüten einkaufen shopping
👞||herrenschuh
👡||damensandale sandale
👢||damenstiefel
👒||damenhut
🧢||baseballmütze baseballkappe mütze schirmkappe
⛑️||rettungshelm sanitäter
💍||diamantring schmuck
🔊||dezibel
📯||posthorn
🎼||notenschlüssel partitur violinschlüssel
🎵||musiknote
🎶||musiknoten
🎙️||studiomikrofon
🎚️||schieberegler
🎛️||drehregler bedienknöpfe knöpfe stellknöpfe
🎹||klaviatur piano tasten
📱||mobiltelefon
🔌||netzstecker stromstecker
💻||computermonitor notebook
🖱️||computermaus
🎥||filmkamera
🎞️||filmstreifen filmband
🎬||filmklappe
📺||fernsehen
🏮||papierlaterne
📔||einband
📖||bibliothek
📚||bücherstapel roman
📑||pagemarker
💸||geldschein
💶||euroschein
💳||kreditkarte bankkarte geldkarte
📧||mail
📤||postausgang
📥||posteingang
🗳️||wahlzettel
✒️||federhalter
🖋️||füllhalter füllfederhalter
🗂️||karteireiter karteibahnen karteikarten
📆||abreißkalender
🗓️||spiralkalender
📇||rotationskartei visitenkarten
📈||aufwärtstrend
📉||abwärtstrend
📊||balkendiagramm
📍||stecknadel
📐||geodreieck
🗃️||karteikasten
🗄️||aktenschrank archiv
⛏️||pickel
🔧||schraubenschlüssel
🔩||schraube
🗜️||schraubzwinge
🦯||blindenstock gehstock
🔗||linksymbol kettenglieder verknüpfungssymbol
🪝||angelhaken metallhaken
🩸||blutstropfen blutspende
💊||kapsel arznei pille
🩺||herzschlag
🛗||fahrstuhl
🪞||holzspiegel spiegelbild wandspiegel
🪑||holzstuhl
🚿||duschkopf
🧽||putzmittel
🪬||glückssymbol
🪪||ausweis führerschein personalausweis plakette reisepass
🔨||nagel hammer
🚽|restroom loo lavatory washroom|
🛣️|street alley boulevard driveway roadway parkway shortcut speedway thoroughfare carriageway alleyway freeway expressway beltway|
📄|cardboard parchment confetti decal kleenex|
🚪|cabin lobby nursery salon courtroom ballroom saloon parlor pantry parlour foyer cubicle nurseries lobbies boardroom boudoir vestibule darkroom wheelhouse cupboard|
🏪|shop bakery boutique bookstore bazaar deli bookshop drugstore barbershop bakeries pizzeria commissary bodega|
🪙|iron tin mercury platinum aluminum chrome sodium uranium calcium nickel aluminium zinc lithium titanium magnesium cobalt palladium chromium tungsten manganese beryllium radium thorium iridium molybdenum pds barium wolfram bismuth ags|
🧍|bodies bod scalp cuticle|
🏢|garage chapel capitol cathedral abbey greenhouse observatory courthouse dorm consulate cafeteria clubhouse rink stables skyscraper dormitory dispensary basilica slaughterhouse edifice schoolhouse dispensaries masjid steakhouse tenement dormitories wtc presbytery crematorium eatery rotunda planetarium outbuildings eateries boathouse gazebo guildhall bathhouse observatories outhouse headquarters lighthouse turret spire watchtower steeple|
🔫|shotgun rifle guns firearm musket carbine|
🚀|missile|
🌊|dam pacific atlantic mediterranean seas adriatic aegean|
🌍|universe cosmos globe|
⛽|coal tinder charcoal propane firewood kerosene methanol petrol napalm|
🚗|jeep suv convertible sedan cruiser coupe limo limousine autos minivan hatchback roadster|
🖐️|finger thumb pinky pinkie fist|
🧥|overcoat raincoat blazer parka cardigan sweatshirt|
🤖|android humanoid|
🪢|string bungee tightrope|
🏭|mill foundry|
🧬|gene allele|
👖|jean pyjamas knickers slacks trouser sweatpants pajama breeches|
📦|boxes crate mailbox|
🚞|railroad|
🔬|laboratory labs laboratories|
🚉|depot substation|
🧸|toy playhouse frisbee slingshot trapeze|
🐄|beef cattle bullock oxen holstein longhorn|
🍽️|bistro restaurant dish|
🍂|blade foliage petal greenery|
🌿|moss rosemary spinach sesame parsley dill peppermint thyme cumin fennel coriander cilantro turmeric oregano wasabi soya artichoke cardamom chard catnip plantain salvia turnips anise collard|
🪵|bamboo oaks hardwood mahogany cypress redwood hickory poplar yew eucalyptus wicker rosewood alder blackwood sycamore sawdust teak sequoia firs driftwood sandalwood logs|
🍷|champagne sherry cabernet vino|
🛏️|bedroom beds|
🥃|vodka booze brandy tequila cognac grog|
🥩|ham pork partridge veal mutton venison brisket loin|
🪑|throne armchair chaise|
🎩|hats bonnet fedora stetson busby|
🌳|pine cedar willow arbor coco aspen elm beech acacia mangrove cacao bonsai cottonwood hazelnut palmetto mimosa|
🍗|chick fowl|
🏨|inn motel hostel roadhouse|
🦶|toe|
🎎|doll|
🛒|grocery|
🐀|rats|
🚌|buses busses|
🐟|tuna salmon|
🏠|cottage manor monastery convent farmhouse bungalow chateau monasteries chalet priory guesthouse|
🫘|soybean soy bean|
🚢|barge lifeboat dory steamboat dinghy pontoon houseboat submarine tanker battleship warship shipwreck frigate steamship freighter|
🔧|shovel hoe chainsaw pitchfork tweezers scraper|
🧊|frost|
🗑️|debris rubbish rubble detritus|
⭐|supernova polaris pulsar|
☁️|skies|
🛢️|petroleum oils grease triglycerides|
🪦|crypt mausoleum sepulchre gravestone|
✈️|terminal cockpit bomber airbus aeroplane airliner kamikaze interceptor|
🔪|knives cleaver scalpel|
🏝️|atoll isle islet|
🐎|pony mare mustang ponies stallion steed gelding pacer|
🌹|daisy poppy orchid daisies poppies dahlia aster marigold snapdragon|
🔮|jade jasper opal garnet gemstone|
🐍|python cobra viper anaconda rattlesnake mamba|
🦎|dinosaur cayman gator gecko iguana|
🍲|pots kettle cauldron|
💇|afro mustache eyebrow hairstyle moustache eyelashes ponytail eyelash hairdo|
💎|gems|
👗|gown|
🖊️|pens quill|
🛰️|spacecraft spaceship starship orbiter lem sputnik|
🧳|baggage|
🐦|falcon pigeon finch sparrow vulture raptor moa mockingbird hummingbird bluebird osprey stork waterfowl kingfisher ibis woodpecker seabirds songbird puffin|
🌶️|mayo mayonnaise worcestershire pesto|
🕳️|pits cavity cavities|
💻|workstation mainframe supercomputer|
📱|cellphone handset|
💣|artillery cannon grenade|
🍫|cocoa|
🌵|cacti|
⛺|pavilion marquee cabana|
🌾|silo bale|
🦌|moose elk reindeer caribou roebuck|
🍞|bun biscuit muffin bap scone cornbread loaves rusk|
🪨|pebble|
☀️|suns|
🥧|pies|
🏡|orchard|
🦏|rhino|
🦷|jaws mandible canines molars|
🥜|cashew pistachio walnut cob|
🤯|brow|
🎧|headset earphones earpiece|
🧱|adobe gable parapet|
💧|freshwater seawater saltwater rainwater condensate perspiration|
🤢|nicotine toxin hemlock|
📷|webcam|
🍳|kitchen pans skillet saucepan wok|
📀|dvds|
🦧|apes chimpanzee chimp|
🚆|commuter|
🎻|fiddle|
🚤|lagoon bayou caspian|
🛍️|pouch pouches duffel|
🪱|flea leech leeches|
🦊|foxes|
🪓|axes|
🥣|oat sorghum broth chowder|
☕|espresso latte cappuccino|
🧴|spray flask canteen vial gourd dewar thermos teflon polypropylene|
🐈|cougar bobcat|
🐕|doggy terrier huskies greyhound pug beagle doggie retriever collie corgi spaniel bloodhound dachshund|
🐺|coyote|
🍰|sundae|
🏥|infirmary sanatorium sanitarium|
🐸|toad|
🏟️|ballpark coliseum colosseum stadia|
🍸|margarita|
🐓|hens|
💅|thumbnail fingernail|
🏺|urn jugs|
🦴|vertebrae femur tibia cheekbones collarbone vertebra sternum humerus sacra cranium|
☄️|meteorite|
🐻|grizzlies|
🧣|boa scarves headscarf|
🧀|parmesan mozzarella brie bleu ricotta|
🍵|teas cuppa|
🩸|bloodstream|
⚙️|dynamo magneto alternator|
🍬|marshmallow candies toffee taffy|
🐾|furs|
🏛️|embassy louvre pagoda parthenon|
🪲|firefly fireflies weevil|
💪|biceps|
🍔|cheeseburger|
🍝|lasagna|
👓|spectacles|
🦐|crayfish mussel|
🦠|salmonella bacterium bacillus probiotics staphylococcus phage|
👃|snout|
🕸️|webs|
🛁|bathroom tubs|
🔏|inks|
🧿|talisman|
🍄|truffle candida|
🥤|milkshake chalice|
🌭|mustard salami chorizo|
📡|antennae|
🩱|swimwear|
🎸|ukulele|
🦗|locust|
🧔|whiskers goatee|
🦈|mako|
🎆|firework|
🍪|oreo|
🌉|overpass viaduct|
🫑|paprika cayenne|
🥛|buttermilk|
🗡️|excalibur|
🫧|whitewater froth|
🚜|bulldozer|
🦔|porcupine|
🥁|bongo|
🐑|merino|
🍺|tavern pub bar ales|
⌨️|keypad|
🚛|lorries|
🪟|skylight dormer|
🍭|popsicle|
🎺|cornet|
🦆|mallard|
🫙|beaker|
🥿|booties|
🌽|cassava|
🪣|pail|
⚰️|sarcophagus|
🦁|lioness|
🫐|blackberries blackberry berries berry huckleberry|
🐒|baboon|
🕷️|tarantula|
💡|lightbulb|
🦘|wallabies|
🧷|nappies|
🧈|ghee|
🛷|bobsleigh|
⏲️|chronograph|
🥗|coleslaw|
🚕|taxi cab|
🏚️|barn|
🏫|classroom|
🧖|sauna|
🥦|cauliflower|
🫜|beetroot beet|
🥭|mango papaya|
🚰|sewer pipe|
🃏|card|
🖼️|wallpaper|
🔐|vault|
🌱|mower seed|
🍇|raisin|
🌰|acorn|
🪐|jupiter venus|
🌯|tortilla|
🔥|matchbox|
🪥|toothpick|
🔩|rust|
🍖|grill|
🧨|dynamite gunpowder tnt explosives|
🧪|fertilizer pesticide|
🍽️|belly bellies stomach stomachs tummy gut guts intestine intestines|bauch bäuche magen mägen darm därme
🩹|blister blisters bruise bruises scab scabs scar scars wart warts pimple pimples rash|bluterguss narbe narben schorf warze warzen pickel ausschlag
🌿|branch branches weed weeds seaweed|ast äste zweig zweige unkraut algen
🫧|slime foam|schleim schaum
🛋️|carpet rug|teppich
✏️|chalk|kreide
🫁|chest oxygen lungs|brust brustkorb sauerstoff
🍬|chew chewing|kaugummi
❄️|hail dandruff|hagel
💧|dew urine vinegar thirst|tau urin essig durst
🚰|drain drains|abfluss
🧪|hormone hormones molecule molecules atom atoms|hormon hormone molekül moleküle atom atome
🦠|kidney kidneys liver tonsils|niere nieren leber mandeln
🖐️|knuckle knuckles fist|knöchel faust
👁️|lash lashes lens iris|wimper wimpern linse iris
🍳|microwave microwaves|mikrowelle
🧣|neck|hals nacken
👄|throat throats|kehle rachen
🌍|ozone|ozon
🍌|peel|schale
📡|radar router|radar router
🌑|shadow shadows|schatten
🐝|sting stings wasp wasps|stich stachel wespe wespen
🛢️|tank tanks|tank tanks
💉|tattoo tattoos|tätowierung tattoo tattoos
🎤|voice voices vocal|stimme stimmen
🐱|whisker whiskers|schnurrhaare
🚗|passenger seatbelt seatbelts|sicherheitsgurt anschnallgurt
✈️|runway altitude|startbahn landebahn flughöhe
📱|pixel pixels|pixel
💻|algorithm algorithms|algorithmus algorithmen
😮|hiccup hiccups|schluckauf
🪲|bug bugs|käfer
😱|scare scares scared scary|erschreckt gruselig
✈️|airport flight flights|flughafen flug flüge
💸|bill bills credit debt|rechnung rechnungen kredit schulden
💍|bride wedding|braut hochzeit
🧵|button buttons|knopf knöpfe
⛺|camp camping|camping zeltlager
🍟|chip chips|chips
🔁|circle circles|kreis kreise
🏙️|city cities town towns village villages|stadt städte dorf dörfer
🎤|concert concerts singer|konzert konzerte
📝|contract contracts test tests recipe recipes diary|vertrag verträge prüfung klassenarbeit rezept rezepte tagebuch
⚖️|court judge law lawyer|gericht richter gesetz anwalt
🏗️|crane cranes|kran kräne
🖥️|desk office|schreibtisch büro
🌋|earthquake earthquakes|erdbeben
📧|email emails|email emails mail mails
🌾|farm farms field fields harvest|bauernhof feld felder ernte
🐟|fishing|angeln
🌊|flood floods|flut überschwemmung
🌲|forest forests jungle woods|wald wälder dschungel
🪑|furniture table tables waiter|möbel tisch tische
🏛️|government|regierung
🔬|science|wissenschaft
🌴|hammock vacation tourist|hängematte urlaub
📰|headline headlines|schlagzeile schlagzeilen
🤗|hug hugs|umarmung
🪲|insect insects|insekt insekten
🔒|jail prison|gefängnis knast
👜|leather|leder
📚|library libraries|bibliothek bücherei
🤫|liar|lüge lügen lügner
🎟️|lottery|lotto
🪄|magic witch|magie zauber hexe
🛍️|mall sale|ausverkauf einkaufszentrum
🍽️|meal meals hungry hunger|mahlzeit hunger hungrig
💼|meeting meetings employee|meeting besprechung
🍊|orange oranges|orange orangen
🌳|park yard garden|park garten hof
🎉|party parties|party partys feier
🐾|pet pets|haustier haustiere
👍|promise promises deal|versprechen
🚁|propeller propellers|propeller
🗿|sculpture sculptures statue|skulptur statue
🎿|ski skis skiing|ski skier
🍪|snack snacks|snack snacks
🌶️|spice spices spicy|gewürz gewürze scharf
🔍|spy detective clue|spion detektiv hinweis
🔩|steel|stahl
👔|suit|anzug anzüge
🎢|playground|schaukel
🥕|vegetable vegetables|gemüse
⌚|wristwatch|armbanduhr
🥛|yogurt|joghurt
🦁|zoo|zoo`;

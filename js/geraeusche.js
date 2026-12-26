// Geräusche zu den Bildern: Jedes Ding, jede Haltung und jede Landschaft hat ihren eigenen Klang, dazu macht jede Bewegung ein Geräusch.
// Die Aufnahmen liegen in lib/klang1 (alle CC0 oder selbst erzeugt, siehe lib/LIZENZEN.md). Geladen wird nur, was das Video braucht.
import { zaehlzeit, faellt } from './grafik.js';
import { KLANG } from './klangliste.js';

// ---------- Was macht welches Geräusch? Mehrere Klänge hinter einem Zeichen wechseln sich ab.
const DINGE = {
  '🚪': 'tueroffen klopfen', '🔑': 'schluessel', '🧠': 'strom', '👃': 'atem', '👂': 'klingel', '👀': 'blase', '👁️': 'blase', '👅': 'schluck', '🦷': 'zaehne', '🖐️': 'klatschen', '🦶': 'schritte', '🦴': 'holz', '💪': 'herz', '❤️': 'herz', '❤': 'herz', '🫀': 'herz', '🩸': 'tropfen', '🫁': 'atem', '🦵': 'schritte', '👄': 'staunen', '👣': 'schritte', '🧔': 'summen', '💇': 'schere', '💅': 'pinsel',
  '🥱': 'gaehnen', '🤧': 'niesen', '😂': 'lachen', '😭': 'weinen', '😢': 'weinen', '🥶': 'zittern', '🥵': 'atem', '😱': 'schrei', '🤔': 'frageton', '🤨': 'frageton', '🧐': 'frageton', '🤕': 'schlag', '😴': 'schnarchen', '💤': 'schnarchen', '😋': 'kauen', '👍': 'haken', '👎': 'falsch', '🎉': 'konfetti', '😡': 'knurren', '🫣': 'schreck', '🏋️': 'metall', '🤗': 'herz', '🙅': 'falsch', '🤷': 'luftraus', '🤢': 'blubbern', '🤯': 'explosion', '😮': 'staunen', '😲': 'staunen', '🙌': 'jubel', '👏': 'klatschen', '👋': 'wisch2', '👉': 'wisch1', '👇': 'pfeiferunter', '👆': 'pfeifehoch', '🤸': 'hoepfer', '🕺': 'trommel', '🚶': 'schritte', '🏃': 'schritte', '🧍': 'schritte', '👶': 'baby', '✍️': 'stift',
  '🎵': 'klavier', '🎤': 'jubel', '📻': 'funk', '🎸': 'gitarre', '🎧': 'trommel', '🥁': 'trommel trommelwirbel', '🎹': 'klavier', '🔊': 'trommel', '🔇': 'runterfahren', '💿': 'platte', '⏪': 'spulen', '🎬': 'schnipsen', '🏆': 'applaus', '🥇': 'applaus', '👑': 'fanfare', '🎩': 'glitzer',
  '📱': 'nachricht vibrieren', '📲': 'nachricht', '💻': 'tippen', '⌨️': 'tippen', '📺': 'rauschen', '🔋': 'hochfahren', '🪫': 'runterfahren', '🔌': 'strom', '💡': 'schalter', '🔦': 'schalter', '📷': 'kamera', '📸': 'kamera', '🛰️': 'funk', '🤖': 'roboter', '🕹️': 'rechnen', '📞': 'telefon', '☎️': 'telefonalt', '✉️': 'nachricht', '💬': 'nachricht', '💭': 'blase', '🔍': 'scan', '🔬': 'scan', '🧮': 'rechnen',
  '⏰': 'wecker', '⏱️': 'schnellticken', '🕐': 'ticken', '⏳': 'ticken', '📅': 'blatt', '🌙': 'grillen', '🌜': 'grillen', '🌕': 'heulen', '☀️': 'vogel', '🌞': 'vogel', '🌅': 'hahn', '⭐': 'glitzer', '✨': 'glitzer', '🌍': 'raumklang', '🪐': 'raumklang', '🚀': 'rakete', '☄️': 'explosion', '🛸': 'ufo', '🔭': 'raumklang',
  '🌧️': 'regen', '☁️': 'wind', '⛅': 'wind', '🌫️': 'wind', '❄️': 'schnee', '⛄': 'schnee', '🧊': 'eis', '⚡': 'donner', '🌈': 'glitzer', '🌊': 'meer', '💧': 'tropfen', '🫧': 'blubbern', '🔥': 'feuer', '💨': 'wind', '🌪️': 'wind', '🌡️': 'brutzeln', '☂️': 'regen', '💥': 'explosion', '🎆': 'feuerwerk', '🌋': 'explosion', '🏔️': 'wind', '🏝️': 'meer', '🌵': 'wind',
  '🌳': 'vogel', '🌱': 'wachsen', '🌹': 'glanz', '🌸': 'glanz', '🌼': 'biene', '🍂': 'papier', '🍃': 'wind', '🪵': 'holz', '🍄': 'plopp3',
  '🐕': 'hund', '🐈': 'katze', '🐁': 'maus', '🐹': 'maus', '🐦': 'vogel', '🐟': 'platsch', '🐝': 'biene', '🐜': 'schrubben', '🕷️': 'zittern', '🕸️': 'zittern', '🦟': 'muecke', '🦈': 'platsch', '🐋': 'wal', '🦁': 'bruellen', '🐻': 'bruellen', '🐺': 'heulen', '🐧': 'platsch', '🐓': 'hahn huhn', '🐖': 'schwein', '🐑': 'schaf', '🐇': 'hoepfer', '🦉': 'eule', '🦋': 'glitzer', '🐍': 'schlange', '🐘': 'elefant', '🐎': 'pferd', '🦓': 'pferd', '🐄': 'kuh', '🐒': 'affe', '🐙': 'blubbern', '🦠': 'blubbern', '🐾': 'hund', '🐚': 'meer', '🪶': 'wisch2',
  '🍎': 'kauen', '🍌': 'kauen', '🍋': 'giessen', '🍓': 'kauen', '🍞': 'messer', '🧀': 'messer', '🍕': 'kauen', '🍟': 'brutzeln', '🍪': 'kauen', '🍫': 'schnipsen kauen', '🍿': 'plopp1', '🥔': 'messer', '🧅': 'messer', '🥕': 'kauen', '🌶️': 'feuer', '🥚': 'holz', '🥜': 'kauen', '🍩': 'kauen', '🥩': 'brutzeln', '🍗': 'brutzeln', '🍚': 'besteck', '🍝': 'besteck', '🍔': 'brutzeln', '🌽': 'kauen', '🍅': 'messer', '🍇': 'plopp1', '🍒': 'plopp1', '🥥': 'holz', '🍍': 'messer', '🥑': 'messer', '🍊': 'kauen', '🍯': 'biene', '🥣': 'besteck', '🧈': 'brutzeln', '🎂': 'feuerwerk', '🍦': 'ladenglocke', '🍬': 'tuete',
  '🥛': 'giessen', '☕': 'giessen', '🍵': 'giessen', '🥤': 'dose', '🧃': 'schluck', '🍷': 'giessen anstossen', '🍺': 'anstossen', '🍼': 'baby', '🧂': 'wuerfel', '🍳': 'brutzeln', '🍴': 'besteck', '🥄': 'besteck', '🔪': 'messer', '🍽️': 'geschirr', '🫙': 'tueroffen', '🥫': 'dose', '🏺': 'geschirr',
  '🗑️': 'metall', '🛍️': 'tuete', '📦': 'karton', '🧹': 'fegen', '🧽': 'schrubben', '🧼': 'schrubben', '🚿': 'dusche', '🛁': 'dusche', '🚽': 'klo', '🪥': 'zaehne', '🪞': 'glanzkurz', '🛏️': 'schnarchen', '🛋️': 'stoff', '🪑': 'knarren', '🪟': 'klopfen', '🧺': 'stoff', '🧴': 'spruehen', '🧻': 'reissen', '🕯️': 'feuer', '🪜': 'knarren', '🎒': 'reissen', '🧳': 'rollen', '💼': 'schlossauf', '🪧': 'hieb5', '🧵': 'schere', '🪢': 'stoff', '🔗': 'kette', '⚓': 'kette', '🔒': 'schlossauf', '🛡️': 'metall', '🗡️': 'schwert', '🧭': 'ticken', '🧲': 'metall', '🔨': 'hammer', '✂️': 'schere', '🔧': 'ratsche', '⚙️': 'ratsche', '⛏️': 'stein', '🪨': 'stein', '🧱': 'stein', '📏': 'bleistift', '📐': 'bleistift', '🎨': 'pinsel', '🕳️': 'pfeiferunter',
  '🏠': 'tuerzu', '🏫': 'klingel', '🏰': 'fanfare', '🏦': 'kasse', '🏛️': 'glocken', '🏭': 'waschmaschine', '🏢': 'stadt', '🏨': 'klingel', '🛗': 'ding', '🌉': 'stadt', '🪦': 'geist', '👻': 'geist', '🧟': 'zombie',
  '📚': 'buch', '📖': 'buch', '✏️': 'stift', '🖊️': 'stift', '📝': 'stift', '🗃️': 'karton', '📰': 'papier', '📄': 'papier', '🗺️': 'papier', '📌': 'tack1', '🎓': 'applaus', '🗳️': 'blatt', '🎲': 'wuerfel', '🧩': 'karteleg', '🎈': 'aufblasen', '🎁': 'papier', '⚽': 'ball',
  '💰': 'muenzen', '🪙': 'muenze', '💵': 'scheine', '💸': 'scheine', '🛒': 'kasse', '📈': 'pfeifehoch', '📉': 'pfeiferunter',
  '🚗': 'motor hupe', '🚌': 'motor', '🚆': 'zug', '🚲': 'fahrradklingel', '✈️': 'flugzeug', '🛬': 'flugzeug', '🚢': 'meer', '🛞': 'rollen', '🚁': 'hubschrauber', '🚑': 'sirene', '🚓': 'sirene', '🚦': 'hupe', '🏎️': 'motor', '🦺': 'hammer', '🚩': 'wind',
  '👕': 'stoff', '👖': 'reissen', '🧦': 'stoff', '👟': 'schritte', '🧤': 'stoff', '🧥': 'reissen', '👗': 'stoff', '🧣': 'stoff', '👔': 'stoff', '👓': 'klick', '💍': 'glitzer',
  '🩺': 'herz', '💉': 'pieps', '🧪': 'blubbern', '🧬': 'rechnen', '💊': 'pillen', '🩹': 'klebeband',
  '🔁': 'drehen', '❓': 'frageton', '❗': 'hieb1', '✅': 'haken', '❌': 'falsch', '🎯': 'hieb5', '📢': 'jubel', '📣': 'jubel', '🔔': 'ding', '🎙️': 'jubel', '💎': 'glitzer',
};
// Seltene Dinge aus dem zweiten Wörterbuch, nach Klang geordnet
const SELTEN = {
  hund: '🐶 🐩 🦮 🐕‍🦺 🦊 🦝', katze: '🐱 🐈‍⬛ 🐆', maus: '🐀 🐭 🐿️ 🦇 🦔 🐰 🦡 🦦 🦨 🦫', vogel: '🕊️ 🦜 🐤 🦚 🦩 🦢 🦤 🪺 🌿 🌴 🌲 🏡 🏞️ 🏕️ 🌄 🌻 🌷 🌺 🎋 ☘️ 🍀 🌾 🎍', kraehe: '🦅', huhn: '🐔 🦃 🦆', kuh: '🐮 🐂 🐃 🦬', schwein: '🐽 🐗 🦛', schaf: '🐏 🐐 🦌 🦙', pferd: '🐴 🐪 🐫 🦒 🦄 🎠', affe: '🐵 🦍 🦧', bruellen: '🐅 🦖 🦕 🐉 🐼 🐨 🐻‍❄️ 🦘', elefant: '🦏 🦣', frosch: '🐸', schlange: '🐊 🦎 💢', wal: '🐬 🦭', blubbern: '🐡 🐠 🦑 🪼 🪸 🤿 ⚗️ 🧫 🐢', platsch: '🏊 💦 🦀 🦞 🦐 🦪 🩱 👙 🥽 🛟 🛝', fliege: '🪰 🪲 🐞', grillen: '🦗 🌑 🌃 🌛 🌓 ⛺ 🌠', schrubben: '🐛 🪱 🐌 🪳 🦂 🪒', gaehnen: '🦥 🛌',
  kauen: '🍣 🥦 🍜 🍰 🥐 🥖 🥗 🥪 🍭 🍏 🍲 🌭 🍉 🥭 🍑 🌮 🥝 🍈 🍐 🫐 🫒 🥬 🌰 🥨 🥯 🧇 🌯 🫔 🧆 🥙 🍱 🍘 🍙 🍠 🥮 🍡 🥟 🥡 🧁 🥧 🍮 🥠', messer: '🍆 🫑 🥒 🧄 🫓 🫜', brutzeln: '🥘 🍛 🥞 🫕 🥓 🍤 🍖', eis: '🍧 🍨', besteck: '🥢 🫘', korken: '🍾', anstossen: '🍻 🥂 🥃 🍸 🍹', giessen: '🫖 🍶 🪣', schluck: '🧋', tropfen: '🚰 🪠', meer: '🏖️ ⛵ 🚤 🛶 ⛴️ 🛥️ 🛳️ 🐚',
  regen: '☔ 🌦️ ⛲', donner: '⛈️ 🌩️', wind: '🌬️ 🌀 🪂 🪁 🗻 🏜️ 🎏 🎐 🛷 🎿', papier: '🍁 📜 📑 🗒️ 📃 🧾 🗞️ 🪅', wachsen: '🪴', glanz: '💐 🪷 🏵️ 🏮 🪔 🎑 🖼️ 🧿 🪬 📿', glitzer: '🌟 💫 🔮 🪄 🩷 💄 🎄 🎀 🪩 👛', feuer: '🏕 🚬', raumklang: '🌎 🌏 🌐 🌌', rakete: '🎢', explosion: '💣 🧨', feuerwerk: '🎇 🎆',
  tuerzu: '🏚️ 🏘️ 🛖 🏩 🏤', stadt: '🛣️ 🌆 🌇 🏙️ 🏗️ 🗼 🗽', glocken: '⛪ 🕌 🕍 💒', klingel: '🛎️ 🏪 🏥', kasse: '🏬 💳 🎰 📠', applaus: '🎭 🎖️ 🏅 🥈 🥉 🏟️ 🎗️', jubel: '🎪 🎽', konfetti: '🎊', trommelwirbel: '🎟️ 🎫', geist: '🎃 ⚰️ ⚱️ 👴', fanfare: '🎺 📯 🪖', schwert: '⚔️ 🥋', harfe: '🎻 🎼 🎶 🎷 🪗', gitarre: '🪕', trommel: '🪘 🔉 🔈 🩰',
  ticken: '⏲️ 🕰️ ⌛ ⌚ 🕛', blatt: '📆 🗓️ 📋 📇 🎴 🃏 🀄 🧧', karte: '📁 📂 🗂️ 🗄️ 📥 📤 🪪', buch: '📓 📒 📔 📕 📗 📘 📙 🔖', stift: '✒️ 🖋️ 🖍️ 📎 🖇️', pinsel: '🖌️', schere: '🪡 🧶', nachricht: '📧 📩 📨 📬 📮 🔔', herz: '💌 💔 💘 💖 🩼', tack1: '📍 🏷️ 🧷', scan: '🔎 🕵️ 🩻 📡', kamera: '📹 🎥 📽️ 🤳 🎞️ 📼', tippen: '🖥️ 🖥 🖨️ 🖲️ 📟 💾 📀 💽', klick: '🖱️ 🎛️ 🎚️ 🕶️', rechnen: '🎮 📊',
  zug: '🚇 🚂 🚅 🚞 🚊 🚝 🚉 🚃 🚋 🛤️ 🚟', motor: '🚕 🚙 🚘 🚛 🚚 🚜 🏍️ 🛵 🚐 🛻 🚎 🛺 ⛽ 🛢️', hupe: '🚥 🚏 🛑 🚧', sirene: '🚨 🚒 ⛑️', flugzeug: '🛫 🛩️ 💺', rollen: '🛴 🛹 🛼 🦽 🎳', knarren: '🚠 🚡 🎡 🪤 🦯',
  ratsche: '🧰 🪛 🔩 🛠️ 🗜️', hammer: '⚒️', holz: '🪓 🪃 🏏', saege: '🪚', stein: '🗿', kette: '⛓️', schlossauf: '🔐 🔓 🔏', schluessel: '🗝️', metall: '🪝 ⚖️ 🪆', scheine: '💶 💴 💷', muenzen: '🤑', dusche: '🧯 🧖', schleim: '🍼',
  ball: '⚾ 🏀 🏐 🏉 🏈 🎾 🥎', schlag: '🥊 🏓 🏸 🏑 🏒 🥍', hieb5: '⛳ 🎱', wusch3: '🏹 🥏', wuerfel: '♟️', schnee: '⛸️ 🥌', hieb1: '🔫',
  stoff: '👚 👘 🥻 🩲 🩳 🥼 👒 🧢 🎎 💈 🧸 👜 🥅', schritte: '🥾 👞 👠 👡 👢 👝 🥿 🩴', baby: '🧒', husten: '🤒 😷', atem: '🤫', staunen: '🗣️', frageton: '❔',
};
// Haltungen der gezeichneten Personen
const HALTUNGEN = {
  steht: 'karteleg', wundert: 'frageton', denkt: 'frageton', erschrickt: 'schreck', zeigt: 'wisch1', haelt: 'karteleg', handy: 'nachricht', muede: 'gaehnen', jubelt: 'jubel', geht: 'schritte', rennt: 'schritte', schreit: 'schrei', sitzt: 'knarren', isst: 'kauen', trinkt: 'schluck', tippt: 'tippen', wischt: 'schrubben', kocht: 'brutzeln', putzt: 'schrubben', oeffnet: 'tueroffen', liest: 'buch', traegt: 'karton', sucht: 'papier', lauscht: 'ticken', telefoniert: 'telefon', friert: 'zittern', schwitzt: 'atem', weint: 'weinen', lacht: 'lachen', niest: 'niesen', gaehnt: 'gaehnen', erklaert: 'markiert', zuckt: 'luftraus', fluestert: 'atem', daumen: 'haken', springt: 'hoepfer', faellt: 'pfeiferunter', steigt: 'schritte', klettert: 'schritte', tanzt: 'trommel', radelt: 'fahrradklingel', schwimmt: 'platsch', schwebt: 'glanz', schleicht: 'knarren', zieht: 'kette', schiebt: 'rollen', wirft: 'wusch3', liegt: 'schnarchen', versteckt: 'schreck', schreibt: 'stift', malt: 'pinsel', duscht: 'dusche', kauft: 'kasse', schneidet: 'schere', fotografiert: 'kamera', stemmt: 'metall', klopft: 'klopfen', graebt: 'stein', haemmert: 'hammer', giesst: 'giessen', untersucht: 'scan', spielt: 'wuerfel', singt: 'klavier', verneint: 'falsch', streitet: 'knurren', winkt: 'wisch2', hofft: 'glanz', schmerz: 'schlag', krank: 'husten', ekelt: 'blubbern', verliebt: 'herz', reich: 'muenzen', wartet: 'ticken', schautauf: 'pfeifehoch', kratzt: 'kratzen', kaempft: 'schlag', umarmt: 'herz', gibt: 'papier', schlaeft: 'schnarchen', liegestuetz: 'atem', zittert: 'zittern', wuetend: 'knurren',
};
// Gemalte Welten in „Wort über Bild“: leiser Raumklang unter der ganzen Szene
const WELTEN = { koerper: 'herz', park: 'vogel', bett: 'schnarchen', wach: 'grillen', hoehle: 'feuer', krank: 'herz', schreibtisch: 'tippen', bahn: 'zug', stadt: 'stadt', meer: 'meer', berg: 'wind', wald: 'vogel', weltall: 'raumklang', wueste: 'wind' };
// Szenen, in denen nur Wörter stehen: was der Satz sagt, soll man trotzdem hören. Der erste Treffer zählt.
const SAETZE = [
  ['brutzeln', /\b(hot|heat\w*|fever|warm\w*|heiß\w*|hitze|fieber)\b/i],
  ['spruehen', /\b(spray\w*|sprüh\w*|deo\w*)\b/i],
  ['kratzen', /\b(itch\w*|scratch\w*|juck\w*|kratz\w*)\b/i], ['wecker', /\b(alarms?|snooze|wake|wakes|woke|wecker|aufwach\w*|aufsteh\w*)\b/i], ['schnarchen', /\b(sleep\w*|slept|snor\w*|schlaf\w*|schläf\w*|schlief\w*|schnarch\w*)\b/i], ['gaehnen', /\b(yawn\w*|tired|gähn\w*|müde)\b/i], ['lachen', /\b(laugh\w*|funny|jokes?|lach\w*|lustig|witz\w*)\b/i], ['weinen', /\b(cry|cries|crying|cried|tears?|sad|wein\w*|tränen?|traurig)\b/i], ['schrei', /\b(scream\w*|shout\w*|yell\w*|schrei\w*|brüll\w*)\b/i], ['schreck', /\b(scar(?:y|ed|es)|afraid|fear|shock\w*|suddenly|angst|erschr\w*|plötzlich)\b/i],
  ['kauen', /\b(eat\w*|ate|delicious|taste\w*|tasty|food|hungry|bites?|chew\w*|ess(?:en|t)?|isst|aß|lecker|schmeck\w*|hunger|kau\w*)\b/i], ['schluck', /\b(drink\w*|drank|thirst\w*|swallow\w*|trink\w*|durst\w*|schluck\w*)\b/i], ['kasse', /\b(money|dollars?|euros?|price|cost\w*|buy\w*|bought|sell\w*|sold|paid|pay|geld|preis|kost\w*|kauf\w*|verkauf\w*|bezahl\w*)\b/i], ['applaus', /\b(win|wins|winner|won|contest|champion|prize|gewinn\w*|gewonnen|sieg\w*|wettbewerb)\b/i],
  ['explosion', /\b(explo\w*|boom|bomb|burst\w*|bombe|platz\w*)\b/i], ['feuer', /\b(fire|burn\w*|flames?|feuer|brenn\w*|verbrann\w*)\b/i], ['regen', /\b(rain\w*|wet|regen|regnet|nass)\b/i], ['zittern', /\b(cold|freez\w*|froze|kalt|frier\w*|fror\w*)\b/i], ['atem', /\b(breath\w*|sweat\w*|air|atm\w*|atem|luft|schwitz\w*)\b/i], ['herz', /\b(heart\w*|love\w*|blood|body|herz\w*|lieb\w*|blut|körper)\b/i], ['schritte', /\b(walk\w*|run|runs|running|ran|steps?|lauf\w*|lief\w*|geh(?:en|t)?|ging\w*|renn\w*|schritte?)\b/i], ['telefon', /\b(call\w*|phones?|anruf\w*|telefon\w*|handys?)\b/i], ['geist', /\b(dead|death|died?|dies|dying|ghosts?|tot|tod|sterb\w*|starb\w*|geist\w*)\b/i], ['frageton', /\b(why|how|what|warum|wieso|wie|was)\b.*\?/i],
  ['ticken', /\b(time|minutes?|seconds?|hours?|days?|weeks?|months?|years?|today|tomorrow|zeit|minuten?|sekunden?|stunden?|tage?|wochen?|monate?|jahre?|heute|morgen)\b/i],
];
// Ausdrücklich genannte Geräusche („es klingelt“) hört man immer, egal was sonst im Bild ist
const LAUTES = [['telefonalt', /\b(ring(?:s|ing)?|rang|klingel\w*)\b/i], ['klopfen', /\b(knock\w*|klopf\w*)\b/i], ['ticken', /\b(tick\w*|tock)\b/i], ['hund', /\b(bark\w*|bell(?:t|en|te))\b/i], ['donner', /\b(thunder\w*|donner\w*)\b/i], ['muecke', /\b(buzz\w*|summ(?:t|en|te))\b/i], ['glasbruch', /\b(shatter\w*|smash\w*|zerbr\w*|zerbrach\w*)\b/i], ['klatschen', /\b(clap\w*|applau\w*|klatsch\w*)\b/i], ['explosion', /\b(explod\w*|explosion|explodier\w*)\b/i], ['schnarchen', /\bsn(?:or|arch)\w*\b/i], ['schrei', /\b(scream\w*|schrie\w*|schreit)\b/i], ['platsch', /\bsplash\w*\b/i], ['niesen', /\b(sneez\w*|nies\w*)\b/i], ['husten', /\b(cough\w*|hust\w*)\b/i], ['heulen', /\bhowl\w*\b/i], ['applaus', /\b(cheer\w*|jubel\w*)\b/i]];
const klangSatz = s => SAETZE.find(([, r]) => r.test((s.satz || '').replace(/\*/g, '')))?.[0] || null;
// Schnitte, Wörter und wichtige Wörter klingen in jedem Stil anders, passend zu dem, was man sieht
const STIL = {
  neon: { schnitt: ['wusch1', 'wusch4', 'wusch2', 'wusch5', 'wusch3'], wort: ['tack4', 'tack2'], wichtig: ['hieb2', 'hieb4'], laut: 0.5 },
  schlicht: { schnitt: ['wisch2', 'wisch1', 'wisch4'], wort: ['tack2', 'tack4'], wichtig: ['hieb4', 'hieb5'], laut: 0.42 },
  leucht: { schnitt: ['wusch5', 'wisch2'], wort: ['tack3', 'tack2'], wichtig: ['funkeln', 'glanzkurz'], laut: 0.36 },
  strich: { schnitt: ['blatt', 'riss', 'karteschieb', 'umdrehen'], wort: ['taste1', 'taste2'], wichtig: ['hieb5', 'hieb2'], laut: 0.6 },
  farbrausch: { schnitt: ['reinzoom', 'wusch3', 'zippan', 'wusch4'], wort: ['plopp1', 'plopp4', 'plopp2'], wichtig: ['hieb2', 'hieb4', 'plopp2'], laut: 0.45 },
  schritte: { schnitt: ['wisch3', 'wisch4', 'wisch1'], wort: ['tack1', 'tack4'], wichtig: ['schalter', 'knopf'], laut: 0.45 },
};
export const hatGeraeusche = stil => stil in STIL;
// Diese Zeichen sagen allein wenig (ein Arm, ein Mensch). Nennt der Satz etwas Hörbares, geht das vor.
const VAGE = new Set(['💪', '🧍', '🖐', '🦵', '🦶', '👣', '👄', '👉', '👇', '👆', '🤷', '🌡', '🔁', '❗']);
const ohne = e => e.replace(/\uFE0F/g, ''), FLACH = new Map(Object.entries(DINGE).map(([e, k]) => [ohne(e), k]));
for (const [k, liste] of Object.entries(SELTEN)) for (const e of liste.split(' ')) if (!FLACH.has(ohne(e))) FLACH.set(ohne(e), k);
export const klangFuer = e => FLACH.get(ohne(e || ''))?.split(' ') || null;
export const klangHaltung = p => HALTUNGEN[p] || null;

// ---------- Der Plan: Liste aus { k: Klang, t: Zeitpunkt des Treffers, laut, bis: spätestes Ende, seite: links/rechts, art, nr: Szene }
export function planeGeraeusche(plan) {
  const st = STIL[plan.stil], liste = [], zuletzt = new Map(), ende = plan.dauer; if (!st) return liste; let nr = 0;
  const lege = (k, t, laut, mehr = {}) => { if (k && t < ende - 0.05) liste.push({ k, t: Math.max(0, t), laut, art: 'bewegung', nr, ...mehr }); };
  const reihum = (name, w) => { const i = zuletzt.get(name) ?? plan.saat % w.length; zuletzt.set(name, i + 1); return w[i % w.length]; };
  const ding = (e, t, bis, laut = 1, mehr = {}) => { const genauer = VAGE.has(ohne(e || '')) && !['kette', 'gegen', 'wahl'].includes(plan.szenen[nr].form) && klangSatz(plan.szenen[nr]), w = genauer ? [genauer] : klangFuer(e); if (w) lege(reihum(e, w), t, laut, { bis, art: 'bild', bild: e, ...mehr }); else if (e) lege('plopp2', t, 0.6, { art: 'bild', bild: e }); return !!e; };

  plan.szenen.forEach((s, i) => {
    nr = i; const a = s.start, z = s.ende, d = z - a, e = s.zeichen || [], b = s.bild || {}, stoss = s.stoesse?.[0] ?? a + 0.4, schild = s.schild?.start ?? stoss, kommt = a + 0.08, zahlDa = a + zaehlzeit(s);
    let still = false; // ein durchgehendes Tippen ersetzt die einzelnen Wort-Geräusche
    if (i) lege(reihum('schnitt', st.schnitt), a, st.laut, { seite: i % 2 ? 1 : -1 });

    // ----- Das Bild
    const reihe = (n, schritt, ton, wer = e) => { for (let j = 0; j < n; j++) { const t = a + j * schritt + 0.05; lege(typeof ton === 'function' ? ton(j) : ton, t, 0.45); ding(wer[j], t + 0.04, j < n - 1 ? a + (j + 1) * schritt + 0.25 : z + 0.2, 0.9, { seite: n > 1 ? (j / (n - 1) * 2 - 1) * 0.5 : 0 }); } };
    const nein = t => { lege(plan.stil === 'strich' ? 'stempel' : 'hieb1', t, 0.7); lege('falsch', t + 0.05, 0.6, { art: 'bild', bild: 'nein' }); };
    const einDing = () => { if (s.nein) ding(e[0], kommt, Math.max(kommt + 0.6, stoss + 0.1), 0.9); else ding(e[0], kommt, z + 0.25); };
    switch (s.form) {
      case 'kette': { const n = Math.min(3, e.length), anteil = plan.stil === 'schlicht' ? 0.5 : 0.55, schritt = Math.min(plan.stil === 'leucht' ? 0.7 : plan.stil === 'neon' ? 0.55 : 0.6, d * anteil / n); reihe(n, schritt, plan.stil === 'strich' ? 'hieb5' : 'karteleg'); break; }
      case 'gegen': reihe(2, plan.stil === 'neon' || plan.stil === 'schlicht' ? 0.45 : 0.4, plan.stil === 'strich' ? 'schlag' : 'hieb4'); if (plan.stil === 'strich') lege('ding', a + 0.02, 0.6); if (plan.stil === 'leucht') lege('fuellen', a + 0.3, 0.5); lege('zahlda', Math.max(a + 0.9, stoss), 0.5); break;
      case 'wahl': reihe(2, { neon: 0.28, schlicht: 0.28, leucht: 0.3, farbrausch: 0.2 }[plan.stil] ?? 0.25, j => ['stufe1', 'stufe3'][j], s.wahlBild || []); lege('frageton', Math.max(a + 1, z - 0.9), 0.6, { art: 'bild', bild: 'wahl' }); break;
      case 'zahl': { // Zählwerk läuft, bis die Zahl steht
        const lang = zahlDa - a, k = lang > 1.9 ? 'zaehllang' : lang > 1 ? 'zaehlmittel' : 'zaehlkurz'; lege(plan.stil === 'strich' ? 'ratsche' : k, a + 0.03, 0.65, { bis: zahlDa + 0.05, dehne: lang }); lege('zahlda', zahlDa, 0.8, { art: 'bild', bild: 'zahl' });
        const geld = /[€$£]|euro|dollar|cent|geld|money|price|cost|preis|kost/i.test(`${b.einheit || ''} ${s.satz || ''}`); if (geld) lege(s.stapel ? 'muenzen' : 'kasse', zahlDa + 0.08, 0.9, { art: 'bild', bild: 'geld' }); else if (s.stapel) lege('muenzen', a + 0.1, 0.6); if (e[0]) ding(e[0], zahlDa + 0.3, z + 0.2, 0.7); break; }
      case 'kurve': { const ab = faellt(s), n = 5, schritt = plan.stil === 'neon' ? 0.1 : Math.max(0.7, d * 0.55) / 6; lege(ab ? 'abwaerts' : 'diagramm', a + 0.1, 0.7, { art: 'bild', bild: 'kurve' }); for (let j = 0; j < n; j++) lege(`stufe${ab ? n - j : j + 1}`, a + 0.1 + j * schritt, 0.45); if (plan.stil === 'schlicht') lege('bleistift', a + 0.05, 0.5, { bis: a + d * 0.6 }); if (e[0]) ding(e[0], a + Math.max(0.9, d * 0.6), z + 0.2, 0.7); break; }
      case 'flug': lege('rakete', a + 0.02, 1, { bis: z + 0.1, art: 'bild', bild: 'rakete' }); if (faellt(s)) lege('pfeiferunter', a + 0.3, 0.7); lege('pieps', a + 0.5, 0.4); break;
      case 'uhr': lege('ticken', a, 0.9, { bis: z, art: 'bild', bild: 'uhr' }); if (plan.stil === 'strich') lege('wecker', kommt, 0.8, { bis: z }); break;
      case 'frage': lege('nachricht', kommt, 0.6); lege('frageton', Math.max(a + 0.5, Math.min(z - 0.6, stoss)), 0.8, { art: 'bild', bild: 'frage' }); if (plan.stil === 'schlicht' || plan.stil === 'schritte') { lege('tippen', a + 0.1, 0.45, { bis: s.woerter.at(-1).start + 0.2 }); still = true; } break;
      case 'kommentar': lege('tippen', a + 0.3 * d, 0.7, { bis: a + 0.6 * d, art: 'bild', bild: 'kommentar' }); lege('senden', a + 0.68 * d, 0.8); lege('plopp3', a + 0.8 * d, 0.7); lege('herz', a + 0.82 * d, 0.7, { bis: z }); break;
      // Wort über Bild: die Landschaft klingt die ganze Zeit, und was der Satz nennt, klingt dazu
      case 'welt': lege(WELTEN[s.gemalt] || 'wind', a, 0.55, { bis: z, art: 'bild', bild: s.gemalt }); if (e[0] && klangFuer(e[0])?.[0] !== WELTEN[s.gemalt]) ding(e[0], stoss, z + 0.2, 0.8); else if (HALTUNGEN[b.pose] && b.pose !== 'steht') lege(HALTUNGEN[b.pose], stoss, 0.7, { bis: z + 0.2, art: 'bild', bild: b.pose }); break;
      case 'gruppe': lege('zug', a, 0.6, { bis: z, art: 'bild', bild: 'bahn' }); if (e[0]) ding(e[0], stoss, z + 0.2, 0.7); break;
      case 'gesicht': lege('staunen', kommt, 0.9, { art: 'bild', bild: 'gesicht' }); lege('frageton', Math.max(a + 0.7, z - 0.8), 0.6); break;
      case 'figur': { const p = b.pose; lege('karteleg', kommt, 0.4); if (HALTUNGEN[p] && p !== 'steht') lege(HALTUNGEN[p], kommt + 0.05, 0.95, { bis: z + 0.1, art: 'bild', bild: p }); if (b.haelt) ding(b.haelt, a + 0.45, z + 0.2, 0.7); else if (e[0]) { lege('hieb5', a + 0.24, 0.5); ding(e[0], a + 0.28, z + 0.2, 0.8); } else if (!HALTUNGEN[p] || p === 'steht') lege('schritte', kommt, 0.6, { bis: a + 0.8, art: 'bild', bild: p }); if (s.nacht) lege('grillen', a, 0.4, { bis: z, art: 'bild', bild: 'nacht' }); if (b.art === 'gruppe') lege('staunen', a + 0.3, 0.5, { art: 'bild', bild: 'gruppe' }); break; }
      case 'etiketten': s.etikett.forEach((w, j) => lege(['stempel', 'hieb5', 'hieb4', 'hieb2'][j % 4], w.start + 0.12, 0.75, { art: e[0] ? 'bewegung' : 'bild', bild: 'schild' })); if (e[0]) ding(e[0], a + 0.45, z + 0.2, 0.9); break;
      case 'wort': case 'weg': case 'koerper': if (plan.stil === 'leucht' && s.form === 'weg') { lege('strichzug', a + 0.05, 0.4, { bis: a + 0.9 }); einDing(); break; }
        if (plan.stil === 'schritte') { lege('fortschritt', a + 0.1, 0.6, { art: 'bild', bild: 'weg' }); lege(klangSatz(s), stoss, 0.7, { bis: z, art: 'bild', bild: 'satz' }); break; } lege('bass', stoss - 0.02, 0.85, { art: 'bild', bild: 'wort' }); lege(klangSatz(s), Math.min(stoss + 0.1, a + 0.4), 0.7, { bis: z + 0.1, art: 'bild', bild: 'satz' }); lege(['hieb1', 'hieb3', 'hieb2'][i % 3], stoss, 0.8); break;
      // ----- Ein einzelnes Ding, je Stil anders bewegt
      case 'umlauf': lege('drehen', kommt, 0.5); einDing(); break;
      case 'einzeln': case 'stein': lege(s.form === 'stein' ? 'hieb4' : 'plopp2', kommt, 0.5); einDing(); break;
      case 'fenster': if (plan.stil === 'neon') { lege('tippen', s.woerter[0].start, 0.5, { bis: s.woerter.at(-1).start + 0.15 }); lege('eingabe', s.woerter.at(-1).start + 0.25, 0.7); still = true; ding(e[0], a + 0.2, z + 0.2); } else { lege('plopp1', a + 0.1, 0.5); lege('strichzug', a + 0.35, 0.3, { bis: a + 1.2 }); ding(e[0], a + 0.3, z + 0.2); } break;
      case 'linie': lege(i % 2 ? 'strichzug' : 'bleistift', a + 0.02, 0.55, { bis: a + 0.85 }); lege('schalter', stoss, 0.6); ding(e[0], a + 0.2, z + 0.2); break;
      case 'geraet': lege('hochfahren', a + 0.05, 0.5); ding(e[0], a + 0.3, z + 0.2); break;
      case 'druck': for (let j = 0, n = Math.max(1, Math.round(Math.max(0.9, d * 0.55) / 0.72)); j < n; j++) lege('druckkopf', a + 0.6 + j * 0.72, 0.45); ding(e[0], a + 0.3, z + 0.2); break;
      case 'platine': lege('piepklar', a + 0.1, 0.5); lege('pieps', a + 0.3, 0.45); lege('rechnen', a + 0.15, 0.35); ding(e[0], a + 0.25, z + 0.2); break;
      case 'welle': ding(e[0], kommt, z, 1); break;
      case 'netz': lege('glut', a + 0.05, 0.45); ding(e[0], a + 0.1, z + 0.2); break;
      case 'treppe': for (let j = 0; j < 5; j++) lege(`stufe${j + 1}`, a + 0.1 + j * d * 0.16, 0.45); ding(e[0], a + 0.15, z + 0.2); break;
      case 'punkte': lege('funkeln', a + 0.1, 0.5); lege('glut', a + 0.1, 0.4); ding(e[0], a + 0.2, z + 0.2); break;
      case 'rampe': lege('hochfahren', a + 0.1, 0.55); lege('funkeln', stoss, 0.5); ding(e[0], a + 0.2, z + 0.2); break;
      case 'verboten': ding(e[0], kommt, schild + 0.1, 0.9); nein(schild); break;
      case 'karten': for (let j = 0; j < 3; j++) { lege('karteschieb', a + j * 0.12 + 0.05, 0.4); lege(s.schlecht ? 'fehlschlag' : `stufe${j * 2 + 1}`, schild + j * Math.min(0.35, d * 0.14) + 0.05, s.schlecht ? 0.3 : 0.5); } ding(e[0], a + 0.2, z + 0.2); break;
      case 'gitter': for (let j = 0; j < 6; j++) lege(['plopp4', 'plopp1'][j % 2], a + j * 0.06 + 0.04, 0.35); lege(s.schlecht ? 'fehlschlag' : 'plopp2', schild + 0.12, 0.6); ding(e[0], a + 0.15, z + 0.2); break;
      case 'eine': lege('karteleg', a + 0.12, 0.5); ding(e[0], a + 0.15, s.schlecht ? Math.max(a + 0.7, schild + 0.15) : z + 0.2); if (s.schlecht) nein(schild + 0.05); else lege('haken', schild + 0.08, 0.6); break;
      case 'ding': { // Plakat und „Wort über Bild“
        const k = Math.max(a + 0.45, stoss);
        if (s.tonne) { ding(e[0], kommt, k, 0.8); lege('wusch3', k + 0.05, 0.6); lege('metall', k + 0.36, 0.95, { art: 'bild', bild: 'tonne' }); break; }
        if (s.schrei) { lege('schrei', kommt, 1, { art: 'bild', bild: 'schrei', bis: z }); break; }
        if (s.knopf) { lege('wisch1', k - 0.12, 0.4); lege('knopf', k + 0.05, 1, { art: 'bild', bild: 'knopf' }); lege('ding', k + 0.12, 0.7); break; }
        lege(plan.stil === 'strich' ? 'hieb5' : 'plopp2', kommt, 0.5); einDing(); if (s.laut) lege('vibrieren', a + 0.4, 0.35, { bis: z }); if (s.nein && plan.stil === 'strich') nein(k + 0.05); break; }
      default: einDing();
    }
    if (s.nein && ['einzeln', 'stein', 'umlauf', 'fenster', 'linie', 'geraet', 'druck', 'platine'].includes(s.form) && plan.stil !== 'schritte') nein(Math.max(a + 0.35, stoss) + 0.05);
    if (s.nein && plan.stil === 'farbrausch' && s.form === 'ding') nein(stoss + 0.05);
    // Dauert ein Bild lange, meldet es sich noch einmal, sonst wird es still
    // Entsteht ein Loch von mehr als 0,8 Sekunden, klingt das Bild der Szene mit dem nächsten Wort noch einmal, etwas leiser
    const eigene = liste.filter(x => x.nr === i && x.art === 'bild' && !['wort', 'frage', 'weg', 'nacht', 'nein', 'kurve', 'zahl', 'wahl'].includes(x.bild)); let runde = 0;
    for (let mal = 0; mal < 4 && eigene.length && !s.tonne; mal++) {
      const da = liste.filter(x => x.nr === i && KLANG[x.k]).map(x => [x.t, Math.min(x.bis ?? Infinity, KLANG[x.k][2] ? x.bis ?? x.t + 2 : x.t + KLANG[x.k][0])]).sort((x, y) => x[0] - y[0]); let bis = a, loch = null;
      for (const [von, zu] of [...da, [z, z]]) { if (von - bis > 0.8) { loch = [bis, von]; break; } bis = Math.max(bis, zu); } if (!loch) break;
      const w = s.woerter.find(x => x.start > loch[0] + 0.25 && x.start < loch[1] - 0.35), x = eigene[runde++ % eigene.length], t = w ? w.start : loch[0] + 0.4; lege(x.k, t, Math.max(0.45, x.laut * 0.7), { bis: s.nein ? Math.min(z, loch[1]) : z + 0.2, art: 'bild', bild: x.bild, seite: x.seite });
    }
    const wort = LAUTES.map(([k, r]) => [k, s.woerter.find(w => r.test(w.wort))]).find(([, w]) => w); if (wort && !liste.some(x => x.nr === i && x.k === wort[0])) lege(wort[0], wort[1].start, 0.85, { bis: z + 0.3, art: 'bild', bild: 'laut' });
    // ----- Die Wörter und alles, was sonst noch auftaucht
    if (!still) { let vor = -1; const w = s.gross || s.woerter.map((x, j) => ({ start: x.start, betont: x.betont && !s.woerter[j - 1]?.betont })); for (const x of w) { if (x.start - vor < 0.09) continue; vor = x.start; if (x.betont) lege(reihum('wichtig', st.wichtig), x.start, 0.42, { art: 'wort' }); else lege(reihum('wort', st.wort), x.start, 0.34, { art: 'wort' }); } }
    if (plan.etappen?.some(x => i && x.start === s.start)) { lege('erfolg', a + 0.05, 0.5); }
    if (s.schluss && plan.stil === 'neon' && d > 1.6) { lege('plopp2', z - 1.5, 0.6); lege('klick', z - 0.9, 0.8); lege('haken', z - 0.85, 0.6); }
  });
  // Letztes Bild klingt aus
  lege('glanz', Math.max(0, ende - 1.6), 0.4);
  // Derselbe Klang nicht zweimal kurz hintereinander in einer Szene (Haltung und Zeichen meinen oft dasselbe)
  liste.sort((x, y) => x.t - y.t); const letzter = new Map();
  // Was zum Bild gehört, steht vorn: Bewegungen und Wörter werden leiser, solange es klingt
  for (const x of liste) if (x.art !== 'bild' && liste.some(y => y.art === 'bild' && y.nr === x.nr && KLANG[y.k] && !['wort', 'nein'].includes(y.bild) && x.t > y.t - 0.12 && x.t < (KLANG[y.k][2] ? y.bis ?? y.t + 2 : y.t + KLANG[y.k][0]))) x.laut *= 0.55;
  return liste.filter(x => { if (x.art !== 'bild') return true; const id = `${x.nr} ${x.k}`, vor = letzter.get(id); if (vor != null && x.t - vor < 0.9) return false; letzter.set(id, x.t); return true; });
}

// ---------- Laden und abspielen
const speicher = new Map();
const hole = k => { if (!speicher.has(k)) speicher.set(k, fetch(new URL(`./lib/klang1/${k}.mp3`, import.meta.url)).then(r => { if (!r.ok) throw new Error(`Geräusch ${k} fehlt (${r.status})`); return r.arrayBuffer(); }).catch(e => { speicher.delete(k); throw e; })); return speicher.get(k); };

// k = Tonspur, die gerade gemischt wird. Gibt zurück, was nicht geladen werden konnte: das Video wird trotzdem fertig.
export async function spieleGeraeusche(k, plan, ziel) {
  const liste = planeGeraeusche(plan), puffer = new Map(), fehlt = [];
  await Promise.all([...new Set(liste.map(x => x.k))].map(async n => { try { puffer.set(n, await k.decodeAudioData((await hole(n)).slice(0))); } catch (e) { console.warn(e.message); fehlt.push(n); } }));
  for (const x of liste) {
    const p = puffer.get(x.k); if (!p) continue; const [, treffer, dauernd] = KLANG[x.k];
    // Der laute Moment der Aufnahme soll genau auf dem Bild liegen. Geht der Anlauf vor den Videoanfang, wird er abgeschnitten.
    const vor = dauernd ? 0 : treffer, ab = Math.max(0, x.t - vor), versatz = Math.max(0, vor - x.t), tempo = x.dehne ? Math.min(1.25, Math.max(0.8, p.duration / x.dehne)) : 1;
    const bis = Math.min(plan.dauer, x.bis ?? Infinity, dauernd ? x.bis ?? ab + p.duration : ab + (p.duration - versatz) / tempo), g = k.createGain(), seite = k.createStereoPanner(); if (bis - ab < 0.02) continue;
    seite.pan.value = Math.max(-0.6, Math.min(0.6, (x.seite || 0) * 0.45)); g.connect(seite).connect(ziel);
    const auf = dauernd ? 0.06 : 0.002, zu = Math.min(0.18, (bis - ab) * 0.3); g.gain.setValueAtTime(0.0001, ab); g.gain.linearRampToValueAtTime(x.laut, ab + auf); g.gain.setValueAtTime(x.laut, Math.max(ab + auf, bis - zu)); g.gain.linearRampToValueAtTime(0.0001, bis);
    const starte = (t, von, blende) => { const q = k.createBufferSource(); q.buffer = p; q.playbackRate.value = tempo; if (blende) { const h = k.createGain(), l = p.duration; h.gain.setValueAtTime(t > ab ? 0 : 1, t); h.gain.linearRampToValueAtTime(1, t + blende); h.gain.setValueAtTime(1, t + l - blende); h.gain.linearRampToValueAtTime(0, t + l); q.connect(h).connect(g); } else q.connect(g); q.start(t, von); q.stop(Math.min(bis + 0.01, t + p.duration / tempo)); };
    if (!dauernd) starte(ab, versatz); else { const blende = Math.min(0.3, p.duration / 4); for (let t = ab; t < bis; t += p.duration - blende) starte(t, 0, blende); }
  }
  return fehlt;
}

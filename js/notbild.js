// Notbilder: Nennt ein Satz kein Ding, das der Bot kennt, stand bisher nur Text im Bild. Hier sucht er weiter: Was tut der Satz, wovon spricht er?
// Reihenfolge zählt, das Genauere steht oben. Jede Zeile: Symbol, englisches Muster, deutsches Muster.
const LISTE = [
  ['🛏️', /\b(wake[s]? up|woke|get(s)? up|got up)\b/, /(stehst? (du )?auf|aufsteh|aufgewacht|wachst)/],
  ['🥖', /\b(famine|hunger|hungry|starv\w*|harvests?|crops?)\b/, /(hunger|hungrig|ernte|missernte)/],
  ['🎻', /\b(musicians?|bands?|orchestra)\b/, /(musiker|kapelle|orchester)/],
  ['👮', /\b(thief|thieves|guards?|steal(s|ing)?|stole|fired)\b/, /(dieb|diebe|wache|stiehlt|gestohlen|gefeuert)/],
  ['💥', /\b(break(s|ing)?|broke|broken|crack(s|ed)?|tear(s)?|torn|tiny tears|burst|explode[ds]?|crash(es|ed)?|damage[ds]?|destroy(s|ed)?|suddenly|hit(s)?)\b/, /(bricht|brach|kaputt|risse?|reißt|platzt|explod|zerstör|plötzlich|schaden)/],
  ['🫥', /\b(nothing|nobody|empty|gone|disappear(s|ed)?|vanish(es|ed)?|missing|forget(s)?|forgot)\b/, /(nichts|niemand|leer|verschwind|verschwand|fehlt|vergiss|vergaß)/],
  ['👕', /\b(wear(s|ing)?|wore|shorts|clothes|dressed|shirts?|pants)\b/, /(trägt|tragen|trug|kleidung|hose|hosen|anzieh|angezogen|hemd)/],
  ['😋', /\b(delicious|tasty|yummy|sweetest|flavou?r)\b/, /(lecker|köstlich|geschmack)/],
  ['🏁', /\b(ends?|ended|is over|finally over|stop(s|ped)?)\b/, /(endet?e?|vorbei|fertig|schluss|aufgehört|hört auf)(?!\p{L})/],
  ['⏱️', /\b(\d+|one|two|three|five|ten|twenty|thirty|sixty|few|some) (seconds?|minutes?)\b/, /(sekunden?|minuten?)(?!\p{L})/],
  ['🕐', /\b(hours?|soon|later|early|late|time)\b/, /(stunden?|bald|später|früh|spät|zeit)(?!\p{L})/],
  ['📅', /\b(every (single )?(day|week|year)|days?|weeks?|months?|years?|today|tomorrow|yesterday|daily)\b/, /(jeden tag|tage?n?|wochen?|monate?n?|jahre?n?|heute|morgen|gestern|täglich)(?!\p{L})/],
  ['🤐', /\b(secrets?|quiet|silent|silence|nobody (says|said|told))\b/, /(geheim|still|leise|niemand sagt|schweig)/],
  ['🏆', /\b(wins?|won|winners?|best|champions?|record)\b/, /(gewinn|gewann|sieger|beste[nrs]?|rekord)/],
  ['👥', /\b(people|crowds?|everyone|everybody|they all|humans?|women|men|neighbou?rs?|strangers?|others)\b/, /(leute|menschen|alle|jeder|menge|frauen|männer|nachbarn?|fremde)(?!\p{L})/],
  ['🔄', /\b(turn(s|ed|ing)?|around|spin(s|ning)?|flip(s|ped)?|changes?|changed|switch(es|ed)?)\b/, /(dreht?|umgedreht|wendet|ändert|wechselt|tauscht)/],
  ['👀', /\b(watch(es|ed|ing)?|look(s|ed|ing)?|see(s|n)?|saw|star(e|es|ed|ing)|notice[ds]?|sight|appears?)\b/, /(schaut?|sieht|siehst|sehen|gesehen|blick|starrt|merkst|bemerk|beobacht)/],
  ['🔍', /\b(find(s|ing)?|found|search(es|ed|ing)?|discover(s|ed)?|hidden|hid(e|es|ing)|cause[ds]?|reasons?|why|clues?)\b/, /(finde[tn]?|fand|gefunden|such[et]|entdeck|versteck|ursache|grund|warum|spur)/],
  ['📣', /\b(call(s|ed|ing)?|shout(s|ed)?|yell(s|ed)?|tell(s|ing)?|told|says?|said|announce[ds]?|warn(s|ed|ing)?)\b/, /(ruft|rief|nennt|nannte|schreit|sagt|sagte|erzählt?|verkünde|warnt?e?)/],
  ['🏃', /\b(mov(e|es|ed|ing|ement)|run(s|ning)?|ran|escape[ds]?|chase[ds]?|hurry|rush(es|ed)?|exercise)\b/, /(beweg|renn|läuft|lief|flieh|floh|jagt|eilt|sport)/],
  ['🧍', /\b(stand(s|ing)?|stood|wait(s|ed|ing)?|stay(s|ed)?|still)\b/, /(steh(st|t|en)|stand|warte[tn]?|bleib)/],
  ['📈', /\b(grow(s|ing)?|grew|more|rise[sn]?|rose|bigger|larger|higher|increase[ds]?|spread(s|ing)?|double[ds]?)\b/, /(wächst|wuchs|mehr|steigt|stieg|größer|höher|verbreit|verdoppel)/],
  ['📉', /\b(less|fewer|shrink(s|ing)?|shrank|smaller|drop(s|ped)?|lower|fad(e|es|ed|ing))\b/, /(weniger|schrumpf|kleiner|sinkt|sank|nachlass|schwind)/],
  ['💨', /\b(fast(er|est)?|quick(ly|er)?|speed|wind|air|breath(e|es)?)\b/, /(schnell|tempo|wind|luft|atme)/],
  ['🐌', /\b(slow(ly|er)?|crawl(s|ed)?)\b/, /(langsam|kriech)/],
  ['🔗', /\b(connect(s|ed|ion)?|link(s|ed)?|together|stick(s|ing)?|stuck|attach(ed)?|join(s|ed)?)\b/, /(verbind|zusammen|klebt|hängt|schließt sich an)/],
  ['📦', /\b(keep(s|ing)?|kept|store[ds]?|sav(e|es|ed|ing)|hold(s|ing)?|held|collect(s|ed)?|carry|carries|carried|brings?|brought|get(s)?|gets)\b/, /(behält|bewahr|speicher|spart|hält|hielt|sammelt?|trägst|bringt|brachte|holt)/],
  ['🎁', /\b(gives?|gave|gift|took|receives?|received|offers?|offered)\b/, /(gibt|gab|schenk|nimmt|nimm|nahm|bekommt|bekam|bietet)/],
  ['🔨', /\b(mak(e|es|ing)|made|build(s|ing)?|built|creates?|created|fix(es|ed)?|works?|worked|tries|tried|try|trying)\b/, /(macht?|gemacht|baut?|gebaut|erschaff|repar|arbeite|versuch)/],
  ['🥇', /\b(only|first|single|number one|special)\b/, /(nur|erste[nrs]?|einzige|besonders)(?!\p{L})/],
  ['🧠', /\b(think(s|ing)?|thought|know(s|n)?|knew|remember(s|ed)?|learn(s|ed)?|believe[ds]?|idea|feel(s|ing)?|felt|mind)\b/, /(denk|dachte|weiß|wusste|erinner|lernt?|glaubt?|idee|fühl|kopf)/],
  ['👋', /\b(goodbye|leave[s]?|left|walk(s|ed)? away)\b/, /(tschüss|verlässt|verließ|geht weg)/],
];
const rein = t => t.toLowerCase().replace(/\*/g, '');
// Alle passenden Symbole, das genaueste zuerst
export const notbilder = (text, sprache) => { const t = rein(text), de = sprache === 'de'; return LISTE.filter(([, en, d]) => (de ? new RegExp(`(?<!\\p{L})${d.source}`, 'iu') : en).test(t)).map(x => x[0]); };
export const ALLE_NOTBILDER = LISTE.map(x => x[0]);

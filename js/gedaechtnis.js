// Das Langzeit-Gedächtnis des Bots: Was der Nutzer ihm erzählt, bleibt auf dem Gerät und wirkt überall mit.
// Beim Schreiben (Wünsche), bei der Themenwahl (mag / meidet), bei der Stilwahl und im Gespräch.
import { stichworte } from './stellen.js';
import * as C from './chats.js';

const ORT = 'wva.gedaechtnis', AUFTRAG = 'wva.auftrag', FRUEHER = 'wva.auftraege', HOECHSTENS = 400;
export const ARTEN_GEDAECHTNIS = { name: 'Dein Name', figur: 'Figur', person: 'Über dich', regel: 'Wunsch für jedes Video', mag: 'Themen, die du magst', meidet: 'Themen, die du nicht willst', stil_mag: 'Stil, den du magst', stil_meidet: 'Stil, den du nicht magst' };
export const ladeGedaechtnis = () => { try { const g = JSON.parse(localStorage.getItem(ORT)); return { fakten: Array.isArray(g?.fakten) ? g.fakten : [], get gespraech() { return C.reden(); } }; } catch { return { fakten: [], get gespraech() { return C.reden(); } }; } };
const sichere = g => { try { C.reden(); localStorage.setItem(ORT, JSON.stringify({ fakten: g.fakten })); return true; } catch { return false; } };
export const vergissAlles = () => { C.loescheAlle(); import('./sehen/archiv.js').then(a => a.vergissVideos()).catch(() => {}); try { for (const k of [ORT, AUFTRAG, FRUEHER, 'wva.lehre', 'wva.schirme']) localStorage.removeItem(k); } catch { /* egal */ } };

// \b kennt in JavaScript keine Umlaute („über“ beginnt für ihn nicht am Wortanfang). de() setzt dafür echte Wortgrenzen ein.
const B = '(?:(?<![\\p{L}\\p{N}])(?=[\\p{L}\\p{N}])|(?<=[\\p{L}\\p{N}])(?![\\p{L}\\p{N}]))', fertigeRegeln = new Map();
export function de(r) { const k = `${r}`; if (!fertigeRegeln.has(k)) fertigeRegeln.set(k, new RegExp(r.source.replace(/\\b/g, B).replace(/\\w/g, '[\\p{L}\\p{N}]'), r.flags.replace('u', '') + 'u')); return fertigeRegeln.get(k); }
const klein = t => String(t).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const worte = t => klein(t).split(' ').filter(w => w.length > 2);
// „Bienen“ und „Biene“, „Autos“ und „Auto“ sollen sich finden: verglichen wird der Wortanfang.
const passt = (a, b) => { const n = Math.min(a.length, b.length); return n >= 3 && (a === b || a === `${b}s` || b === `${a}s` || (n >= 4 && Math.abs(a.length - b.length) <= 3 && a.slice(0, Math.max(4, n - 1)) === b.slice(0, Math.max(4, n - 1)))); };
const treffer = (frage, text) => { const f = worte(frage), t = worte(text); return f.filter(x => t.some(y => passt(x, y))).length; };
const GEGENTEIL = { mag: 'meidet', meidet: 'mag', stil_mag: 'stil_meidet', stil_meidet: 'stil_mag' };

// Manches gibt es nur einmal: Wer umzieht oder Geburtstag hat, dessen alte Angabe stimmt nicht mehr.
const SCHUBLADEN = [['alter', /\bich bin \d{1,2}(?: jahre)?(?: alt)?\b/i], ['wohnort', /\bich (?:wohne|lebe)\b|\bbin (?:nach|umgezogen)\b.*\bgezogen\b/i], ['geburtstag', /\b(?:mein geburtstag|ich (?:habe|hab)\b.*\bgeburtstag)\b/i], ['beruf', /\b(?:ich arbeite|mein beruf|ich bin (?:von beruf|schüler|student|azubi|lehrer|arzt|ärztin))/i], ['groesse', /\bich bin \d[,.]\d+ ?m/i], ['handy', /\bmein (?:handy|telefon) ist\b/i]];
function schublade(t) { const f = SCHUBLADEN.find(([, r]) => r.test(t)); if (f) return f[0]; const m = de(/\bmein(?:e|er|em|en)?\s+([\p{L}-]{3,24})\s+(?:hei(?:ß|ss)t|ist|hat|sind|wohnt)\b/iu).exec(t); return m && !/^(?:freund|freundin|kumpel|kollege)/i.test(m[1]) ? `mein ${m[1].toLowerCase()} ${/hei(?:ß|ss)t/i.test(m[0]) ? 'name' : /hat/i.test(m[0]) ? 'hat' : 'ist'}` : ''; }
// Dasselbe zweimal erzählt zählt einmal, ist dann aber sicherer. Das Gegenteil löscht den alten Eintrag: Meinungen ändern sich.
export function merke(art, text) {
  text = String(text || '').replace(/\s+/g, ' ').replace(/^[\s:,.-]+|[\s:,.!-]+$/g, '').slice(0, 240); if (!ARTEN_GEDAECHTNIS[art] || text.length < 2) return null;
  const g = ladeGedaechtnis(), k = klein(text), alt = g.fakten.find(f => f.art === art && klein(f.text) === k), einzeln = art === 'name';
  const fach = art === 'person' ? schublade(text) : ''; const rest = g.fakten.filter(f => f !== alt && !(fach && f.art === 'person' && schublade(f.text) === fach) && !(einzeln && f.art === art) && !(f.art === GEGENTEIL[art] && klein(f.text) === k));
  const neu = { id: alt?.id || `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, art, text, zeit: Date.now(), oft: (alt?.oft || 0) + 1 };
  return sichere({ ...g, fakten: [neu, ...rest].slice(0, HOECHSTENS) }) ? { ...neu, neu: !alt } : null;
}
// ---------- Figuren: Wer einen Namen hat, sieht im nächsten Video wieder genauso aus
export const ladeFigur = name => ladeGedaechtnis().fakten.find(f => f.art === 'figur' && klein(f.name) === klein(name)) || null;
export const alleFiguren = () => ladeGedaechtnis().fakten.filter(f => f.art === 'figur');
// wort(figur) beschreibt die ganze Figur, auch das, was er früher gesagt hat
export function merkeFigur(name, daten, wort = () => '', rolle = '') {
  const g = ladeGedaechtnis(), alt = ladeFigur(name), figur = { ...(alt?.figur || {}), ...daten, ...(rolle && { rolle }) }, satz = [figur.rolle, wort(figur)].filter(Boolean).join(', '), neu = { id: alt?.id || `f${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, art: 'figur', name, figur, text: `${name}${satz ? `: ${satz}` : ''}`.slice(0, 240), zeit: Date.now(), oft: (alt?.oft || 0) + 1 };
  return sichere({ ...g, fakten: [neu, ...g.fakten.filter(f => f !== alt && f.id !== alt?.id)].slice(0, HOECHSTENS) }) ? { ...neu, neu: !alt || alt.text !== neu.text } : null;
}
// ---------- Der laufende Auftrag und alle früheren: „nochmal, aber bei Nacht“, „nimm das mit dem Zombie“
const lies = (k, leer) => { try { return JSON.parse(localStorage.getItem(k)) ?? leer; } catch { return leer; } }, schreib = (k, x) => { try { localStorage.setItem(k, JSON.stringify(x)); } catch { /* voll */ } };
export const ladeAuftrag = () => { const a = lies(AUFTRAG, null); return a?.spec && Date.now() - a.zeit < 14 * 864e5 ? a.spec : null; };
export const merkeAuftrag = spec => schreib(AUFTRAG, spec ? { spec, zeit: Date.now() } : null);
export const fruehere = () => { const l = lies(FRUEHER, []); return Array.isArray(l) ? l : []; };
export const merkeFertig = spec => { const { titel, roh } = spec; schreib(FRUEHER, [{ titel, zeit: Date.now(), spec }, ...fruehere().filter(x => x.spec?.roh !== roh)].slice(0, 40)); };
export function sucheAuftrag(text) { const l = fruehere().map(x => [treffer(text, `${x.titel} ${x.spec.zeilen.map(z => z.text).join(' ')}`), x]).filter(x => x[0]); l.sort((a, b) => b[0] - a[0] || b[1].zeit - a[1].zeit); return l[0]?.[1].spec || null; }
export const vergissFakt = id => { const g = ladeGedaechtnis(); sichere({ ...g, fakten: g.fakten.filter(f => f.id !== id) }); };
// „Vergiss das mit den Hunden“: löscht, was am besten passt. Gibt zurück, was weg ist.
export function vergissText(text) {
  const g = ladeGedaechtnis(), l = g.fakten.map(f => [treffer(text, `${f.text} ${ARTEN_GEDAECHTNIS[f.art]}`), f]).filter(x => x[0]), best = Math.max(0, ...l.map(x => x[0])), weg = l.filter(x => x[0] === best).map(x => x[1]);
  if (weg.length) sichere({ ...g, fakten: g.fakten.filter(f => !weg.includes(f)) }); return weg;
}
export const merkeRede = C.merkeRede;

// Sonderlooks nur mit klarem Hinweis („aus Knete“, „im Pixel-Stil“, „als Stummfilm“), denn ein Video ÜBER Papier ist noch kein Papierfilm
const SONDERWORT = { 'welt-neonwelt': 'neonwelt|cyberpunk', 'welt-karton': 'papp(?:e|karton)|karton', 'welt-origami': 'origami|gefaltete[mn] papier', 'welt-filz': 'filz|stoffpuppen', 'welt-konsole': 'playstation|ps1|alten? konsole|retro.?3d', 'welt-papp': 'papp(?:figuren|aufsteller)|aufstellern', 'welt-rund': 'pixar|disney|runden? (?:puppen|figuren)', 'film-schatten': 'schatten(?:spiel|theater|riss|rissen)', 'film-tafel': 'whiteboard|filzstift', 'film-heft': 'schulheft|karopapier|kugelschreiber', 'film-buch': '(?:bilder|märchen|kinder)buch', 'film-anime': 'anime|manga', 'film-vektor': 'vektor|flat.?design|ohne linien', 'film-grunge': 'grunge', 'film-nacht': 'neon.?(?:zeichentrick|cartoon|linien)|leuchtlinien', 'welt-knete': 'knet(?:e|masse|figuren|gummi)?|claymation', 'film-papier': 'papier|scherenschnitt', 'film-pixel': 'pixel(?:art)?', 'film-comic': 'comic(?:heft|buch)?', 'film-kreide': 'kreide(?:tafel)?|schultafel', 'film-bauplan': 'bauplan|blaupause|blueprint', 'film-holz': 'holzschnitt', 'film-stumm': 'stummfilm|schwarz.?wei(?:ß|ss)' };
const sonder = w => `(?:(?:im|in|aus|als|auf (?:de[mr]|einer)|gemalt mit|mit)\\s+(?:einem?r?\\s+)?(?:${w})e?(?:[- ]?(?:stil|look|optik|film\\w*|figuren|animation|zeichentrick))?|(?:${w})[- ]?(?:stil|look|optik|film\\w*|figuren|animation|zeichentrick))`;
export const SONDERSATZ = de(new RegExp(`[,;]?\\s*\\b${sonder(Object.values(SONDERWORT).join('|'))}\\b`, 'iu'));
export const STILWORTE = { ...Object.fromEntries(Object.entries(SONDERWORT).map(([s, w]) => [s, de(new RegExp(`\\b${sonder(w)}\\b|^\\W*(?:die |den |das )?(?:${w})\\W*$`, 'iu'))])), neon: de(/\bneon\b/i), farbrausch: de(/\b(wort über bild|riesenwort|farbrausch)\b/i), strich: de(/\b(plakat|strichm[äa]nnchen)\b/i), schlicht: de(/\bschlicht\w*/i), leucht: de(/\bleucht\w*/i), schritte: de(/\bschritt\w*( für schritt\w*)?/i), wucht: de(/\b(wucht|rote[rn]? stil|stil rot)\b/i), kugel: de(/\bkugel\b/i), echt: de(/\b(echte\w* (dinge\w*|gegenst[äa]nde\w*|3d)|3d.?(erkl[äa]r\w*|dinge\w*|gegenst[äa]nde\w*|modelle?n?))\b/i), 'welt-klotz': de(/\b(roblox\w*|kl[öo]tzchen\w*|klotzfigur\w*)\b/i), 'welt-wuerfel': de(/\b(minecraft\w*|w[üu]rfelwelt\w*|bl[öo]cke?welt\w*)\b/i), 'welt-lowpoly': de(/\b(low.?poly|eckige\w* k[öo]pfe?n?|gro(ß|ss)e\w* k[öo]pfe?n?)\b/i), 'film-dunkel': de(/\b(zeichentrick|cartoon)\b.*\b(dunkel|grusel\w*|horror)\b|\b(dunkle\w*|grusel\w*|horror)\W*(zeichentrick|cartoon)/i), 'film-bunt': de(/\bbunt\w*\W*(zeichentrick|cartoon)|\b(zeichentrick|cartoon)\W*bunt/i), 'film-flach': de(/\b(zeichentrick|cartoon|film mit figuren)\w*/i) };
export const stilAus = text => Object.keys(STILWORTE).find(s => STILWORTE[s].test(text)) || null;

// Dauerhaftes über den Menschen: Alter, Ort, Beruf, Familie, Hobbys, Termine. Was nur heute gilt („ich bin müde“), bleibt draußen.
const NURJETZT = de(/\b(heute|jetzt|gerade|grad|eben|gleich|momentan|m(?:ü|ue)de|hungrig|satt|durst\w*|fertig|bereit|wieder da|zur(?:ü|ue)ck|unterwegs|sicher|froh|traurig|sauer|gespannt|dran|hier|da|dafür|dagegen|einverstanden|verwirrt|begeistert|dein\w*|dich|dir|du|probleme?|frage|fragen|idee|fehler|vergessen|verstanden|geschrieben|gesagt|gemeint|gedacht|kaputt|leer|voll|weg)\b/i);
const PERSON = [/\bich bin \d{1,2}(?: jahre)?(?: alt)?\b/i, /\bich (?:wohne|lebe|arbeite|studiere|lerne|spiele|sammle|trainiere|jogge|koche|fahre|reite|tanze|singe|zeichne|male|programmiere|angle|züchte|unterrichte)\b/i, /\bich bin (?:[\p{L}-]+ ){0,2}[\p{Lu}][\p{L}-]{3,}(?: (?:bei|in|an|von|aus) .+)?$/u, /\bich (?:vertrage|esse|trinke) (?:kein\w*|nur|nie|vegan|vegetarisch)\b/i, /\bich bin (?:allergisch|vegetarier|veganer|vegan|linkshänder|rechtshänder)\b/i, /\bich (?:habe|hab) (?:eine?n? )?(?:zwei |drei |vier |fünf |\d+ )?(?:[\p{L}]+ )?(?:hunde?|katzen?|kinde?r?|töchter|tochter|sohn|söhne|brüder|bruder|schwestern?|geschwister|auto|motorrad|fahrrad|handy|pferde?|hamster|vogel|aquarium|garten|haus|freundin|freund|frau|mann|geburtstag|allergie\w*)\b/iu, /\bmein(?:e|er|em|en)?\s+[\p{L}-]{3,24}\s+(?:hei(?:ß|ss)t|ist|hat|wohnt|arbeitet|sind)\s+.+/iu, /\bmein(?:e|er|en)?\s+(?:prüfung|klausur|termin|urlaub|hochzeit|umzug|führerschein\w*|geburtstag)\b.*\d/iu, /\bich (?:komme|stamme) aus\b/i, /\bich (?:habe|hab)\b.*\bgeburtstag\b/i].map(de);
const persoenlich = s => s.length < 160 && !NURJETZT.test(s) && !de(/^(?:mach|erstell|bau|schreib|dreh|zeig|nimm|such|gib|wenn|ob|dass|weil)\b/i).test(s) && PERSON.some(r => r.test(s));
// Hört aus einem Satz heraus, was sich zu merken lohnt. Fragen und Aufträge für ein einzelnes Video bleiben draußen.
// Gibt [{ art, text }] zurück und speichert nichts selbst.
export function hoereHeraus(satz) {
  const aus = [], plus = (art, text) => { text = text?.trim().replace(/^(dass|das|bitte|dir|:)\s+/i, '').replace(/\s*(bitte|okay|ok|danke)?[.!\s]*$/i, ''); if (text && text.length > 1 && text.length < 240) aus.push({ art, text }); };
  for (const teil of String(satz).split(/(?<=(?<!\d)[.!?\n])\s+|\n|,?\s+(?:und|aber)\s+(?=(?:ich|mein\w*|mir)\s)/i)) {
    const t = teil.trim(), ausdruecklich = de(/^(bitte\s+)?(merk(e)?\s+(dir|es)|vergiss\s+nicht|denk\s+(immer\s+)?dran)\b[\s:,]*/i).exec(t); let m;
    if (/\?\s*$/.test(t) && !ausdruecklich) continue;
    const s = ausdruecklich ? t.slice(ausdruecklich[0].length).replace(/^dass\s+/i, '') : t;
    if ((m = de(/\b(?:ich hei(?:ß|ss)e|mein name ist|nenne? mich)\s+([\p{L}-]{2,20})/iu).exec(s))) { plus('name', m[1]); continue; }
    if ((m = de(/\bich\s+([\p{Lu}][\p{L}-]{1,19})\s+hei(?:ß|ss)e/u).exec(s))) { plus('name', m[1]); continue; }
    if ((m = de(/\b(?:mein\w*\s+(?:kanal|profil|account|konto|zielgruppe|zuschauer|follower|firma|laden|hund|katze|lieblings\w+)\b.*)/iu).exec(s))) { plus('person', m[0]); continue; }
    if ((m = de(/\bich\s+(?:mag|liebe|will|möchte|finde)\s+(.*)/iu).exec(s)) || (m = de(/\b(?:mir\s+gef(?:ä|ae)llt|mir\s+gefallen)\s+(.*)/iu).exec(s))) {
      const nein = de(/\b(nicht|kein\w*|nie(?:mals)?|doof|schlecht|langweilig|hässlich)\b/i).test(m[1]), stil = stilAus(m[1]), hatStil = stil && (de(/\bstil\b/i).test(m[1]) || worte(m[1]).length <= 3);
      if (hatStil) { plus(nein ? 'stil_meidet' : 'stil_mag', stil); continue; }
      const thema = de(/\b(?:videos?|themen|geschichten?)\s+(?:über|zu|mit|von)\s+(.+)/iu).exec(m[1])?.[1];
      if (/^\s*(will|möchte)/i.test(m[0].replace(/^ich\s+/i, '')) && !nein && !de(/\b(immer|jedes|jeden|nur|mehr|öfter)\b/i).test(s)) { if (ausdruecklich) plus('regel', s); continue; } // „Ich will ein Video über Bienen“ ist ein Auftrag, keine Vorliebe
      if (thema) { plus(nein ? 'meidet' : 'mag', thema.replace(de(/\b(nicht|mehr)\b/gi), '')); continue; }
      if (/^ich\s+(will|möchte)/i.test(m[0])) { plus('regel', s); continue; }
      if (!de(/^(das|es|dich|den|die|dein\w*|alles|dieses?)\b/i).test(m[1])) { plus(nein ? 'meidet' : 'mag', m[1].replace(de(/\b(nicht|kein\w*|sehr|gerne?|am liebsten|total|voll|richtig|doof|schlecht|langweilig|hässlich)\b/gi), '').replace(/\s+/g, ' ')); continue; }
      if (ausdruecklich) plus('person', s); continue;
    }
    if ((m = de(/\bich\s+(?:hasse|will\s+(?:nie|keine?n?)\s+(?:mehr\s+)?(?:videos?|themen)?\s*(?:über|zu|mit)?)\s+(.*)/iu).exec(s))) { plus('meidet', m[1]); continue; }
    if ((m = de(/\b(?:nie(?:mals)?|kein(?:e|en)?)\s+(?:mehr\s+)?(?:videos?|themen|geschichten?)\s+(?:mehr\s+)?(?:über|zu|mit|von)\s+(.+)/iu).exec(s))) { plus('meidet', m[1]); continue; }
    if ((m = de(/\b(?:mehr|öfter|gerne?)\s+(?:videos?\s+)?(?:über|zu|mit)\s+(.+)/iu).exec(s))) { plus('mag', m[1]); continue; }
    if (de(/\b(immer|nie(mals)?|jedes mal|ab jetzt|ab heute|in jedem video|in den videos|in zukunft)\b/i).test(s) && worte(s).length >= 2) { plus('regel', s); continue; }
    if (persoenlich(s)) { plus('person', s); continue; }
    if (ausdruecklich) plus(de(/\b(ich|mein\w*|mir|wir|unser\w*)\b/i).test(s) ? 'person' : 'regel', s);
  }
  return aus;
}

const von = art => ladeGedaechtnis().fakten.filter(f => f.art === art);
export const seinName = () => von('name')[0]?.text || '';
// Für die KI, die den Videotext schreibt. Nur was Texte ändert, nicht der Name.
export function wuensche() {
  const regeln = von('regel').slice(0, 6).map(f => `- ${f.text}`), leute = von('person').filter(f => de(/\b(kanal|zielgruppe|zuschauer|follower)\b/i).test(f.text)).slice(0, 2).map(f => `- ${f.text}`);
  return regeln.length + leute.length ? `DAUERHAFTE WÜNSCHE DES AUFTRAGGEBERS (halte dich daran, solange der Bauplan und die Fakten es erlauben):\n${[...regeln, ...leute].join('\n')}\n` : '';
}
// Themen kommen auf Englisch, gemerkt wird auf Deutsch. Für die häufigsten Gebiete reicht eine kleine Übersetzung, der Rest wird wörtlich verglichen.
const EN = { tier: 'animal animals', tiere: 'animals animal dog cat bird fish insect', hund: 'dog dogs', katze: 'cat cats', katzen: 'cat cats', hunde: 'dog dogs', vögel: 'bird birds', bienen: 'bee bees', spinnen: 'spider spiders', haie: 'shark sharks', essen: 'food eat eating cook', kochen: 'cook cooking food', körper: 'body skin heart blood', gehirn: 'brain mind memory', schlaf: 'sleep sleeping dream', träume: 'dream dreams', weltall: 'space planet star moon', weltraum: 'space planet moon', mond: 'moon', sterne: 'star stars', meer: 'ocean sea', autos: 'car cars', auto: 'car cars', fußball: 'football soccer', sport: 'sport gym workout training', geld: 'money cash rich', handy: 'phone phones battery', handys: 'phone phones', technik: 'phone computer robot battery screen', spiele: 'game games gaming', politik: 'politics president election', religion: 'religion god church', krieg: 'war', geschichte: 'history ancient', wetter: 'weather rain storm lightning', pflanzen: 'plant plants tree', gesundheit: 'health body doctor', krankheiten: 'disease illness sick', angst: 'fear scared', gruselig: 'scary creepy', kinder: 'child children kids baby', schule: 'school teacher', liebe: 'love heart', musik: 'music song', wasser: 'water', eis: 'ice', feuer: 'fire' };
const mitUebersetzung = t => `${t} ${worte(t).map(w => EN[w] || '').join(' ')}`;
// +1 = passt zu dem, was er mag, -1 = davon will er nichts
export function themenNeigung(thema) {
  if (von('meidet').some(f => treffer(mitUebersetzung(f.text), thema))) return -1;
  return von('mag').some(f => treffer(mitUebersetzung(f.text), thema)) ? 1 : 0;
}
export const stilNeigung = stil => (von('stil_meidet').some(f => f.text === stil) ? -4 : 0) + (von('stil_mag').some(f => f.text === stil) ? 1.5 : 0);
// Für das Gespräch: Wer ist er, was passt zur Frage? Kurz, denn jedes Wort kostet die lokale KI Zeit.
export function erinnerungen(frage, hoechstens = 10) {
  const g = ladeGedaechtnis().fakten, wert = f => treffer(frage, `${f.text} ${ARTEN_GEDAECHTNIS[f.art]}`) * 5 + (f.art === 'name' ? 9 : 0) + Math.min(3, f.oft) + (f.art === 'regel' ? 1 : 0) - (Date.now() - f.zeit) / 864e5 / 60;
  return [...g].sort((a, b) => wert(b) - wert(a)).slice(0, hoechstens).map(f => `${ARTEN_GEDAECHTNIS[f.art]}: ${f.text}`);
}
// Themen, die einander fast gleichen, erkennt der Bot auch am Wortstamm (für den Kopf ohne KI)
export const schonGemacht = (thema, logbuch) => logbuch.find(l => { const a = stichworte(thema), b = stichworte(l.name || ''); return a.length && a.filter(w => b.includes(w)).length / Math.min(a.length, b.length || 1) >= 0.6; }) || null;
// ---------- Sichern und zurückholen: Was schon da ist, bleibt, Neues kommt dazu
export const sichereAlles = () => ({ fakten: ladeGedaechtnis().fakten, frueher: lies(FRUEHER, []) });
export function holeAlles(d) { const g = ladeGedaechtnis(), neu = (Array.isArray(d?.fakten) ? d.fakten : []).filter(f => ARTEN_GEDAECHTNIS[f?.art] && typeof f.text === 'string' && !g.fakten.some(x => x.art === f.art && klein(x.text) === klein(f.text))); if (neu.length) sichere({ ...g, fakten: [...g.fakten, ...neu].slice(0, HOECHSTENS) }); const fr = lies(FRUEHER, []); if (Array.isArray(d?.frueher) && Array.isArray(fr)) { const da = new Set(fr.map(x => JSON.stringify(x))); schreib(FRUEHER, [...fr, ...d.frueher.filter(x => !da.has(JSON.stringify(x)))].slice(0, 40)); } return neu.length; }

// „Wie heißt meine Schwester?“, „Wann habe ich Geburtstag?“: Was er selbst erzählt hat, weiß der Bot auch ohne KI.
const FRAGT = de(/\b(?:mein\w*|ich|mir|mich)\b/i), FUELL = new Set('wie wogegen woran womit wohin woher was wer wann wo welche welcher welches wieviele viele heißt heisst habe hab bin ist sind mein meine meinen meiner meinem ich mir mich nochmal noch mal eigentlich denn du weißt weisst dir gesagt erzählt alt'.split(' '));
export function ausGedaechtnis(frage) {
  if (frage.length > 110 || !FRAGT.test(frage) || !de(/^(?:und\s+|sag mal,?\s+|weißt du(?: noch)?,?\s+)?(?:wie|was|wer|wann|wo\w*|welche\w*|in welche\w*|habe ich|bin ich|mag ich)\b/i).test(frage.trim()) || de(/\b(?:soll\w*|kann|könnte|muss|würde|warum|wieso)\b/i).test(frage)) return null;
  const l = ladeGedaechtnis().fakten.filter(f => ['person', 'figur', 'mag', 'meidet'].includes(f.art)), fach = de(/\bwie alt bin ich\b/i).test(frage) ? 'alter' : de(/\bwo (?:wohne|lebe) ich\b/i).test(frage) ? 'wohnort' : de(/\bwann\b.*\bgeburtstag\b/i).test(frage) ? 'geburtstag' : de(/\b(?:wo|als was|was) arbeite ich\b|\bmein beruf\b/i).test(frage) ? 'beruf' : '';
  if (fach) return l.find(f => schublade(f.text) === fach) || null; const w = klein(frage).split(' ').filter(x => x.length > 2 && !FUELL.has(x)); if (!w.length) return null;
  const t = l.map(f => [w.filter(x => worte(f.text).some(y => passt(x, y))).length, f]).filter(x => x[0] === w.length); return t.sort((a, b) => b[1].zeit - a[1].zeit)[0]?.[1] || null;
}

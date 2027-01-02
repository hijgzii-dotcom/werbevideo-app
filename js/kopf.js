// Der Kopf des Bots im Gespräch. Drei Stufen: 1. Aufträge und Fragen zur App versteht er ohne jede KI,
// 2. alles andere beantwortet die Cloud-KI mit dem Schlüssel des Nutzers, 3. ohne Schlüssel oder Limit die lokale KI auf dem Gerät.
// Das Gedächtnis (gedaechtnis.js) hört bei allen drei Stufen mit.
import { tagesthemen, holeTagesthemen } from './tagesthemen.js';
import { istLogofilm, liesLogofilm, LOOKNAMEN } from './logofilm.js';
import { nurAllgemein } from './film/wahre.js';
import * as G from './gedaechtnis.js';
import * as S from './speicher.js';
import { frageKI } from './ki.js';
import { MUSIK, STIMMUNGEN } from './musikliste.js';
import { findeSong, songZu, vollerName } from './musik.js';
import { STIL_NAMEN } from './stilwahl.js';
import { nachfrage } from './themen.js';
import { dinge } from './bildwoerter.js';
import { HEIKEL } from './chef.js';
import { erinnere, reden, wannWar } from './chats.js';
import { rechne, zeitfrage } from './werkzeug.js';
import { redeMitWolke, kannStrom, ANHANG } from './reden.js';
import { chromeBereit, frageChrome } from './chromeki.js';

const kurzStil = s => (STIL_NAMEN[s] || s || '').replace(/ \(.*/, '');
const ART_NAME = { erklaerung: 'Erklärvideo', geschichte: 'Geschichte', wahr: 'wahre Geschichte', motivation: 'Motivationsrede', film: 'Zeichentrick-Geschichte' };
const waehl = l => l[Math.floor(Math.random() * l.length)];
const zahlWort = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

// Reicht ohne Internet und ohne KI. Themen, die sich gut in Bildern erklären lassen und auf TikTok gefragt sind.
const IDEEN = ['Why do cats knock things off tables?', 'Why does your stomach growl when it is quiet?', 'Why do onions make you cry?', 'What happens if you never cut your nails?', 'Why do planes leave white lines in the sky?', 'Why does time feel faster when you get older?', 'Why do your fingers wrinkle in water?', 'Why do dogs tilt their heads?', 'Why is your phone battery always dying in winter?', 'Why do you wake up right before the alarm?', 'Why does popcorn pop?', 'Why do you get goosebumps from music?', 'What happens to your body when you skip sleep for one night?', 'Why does metal feel colder than wood?', 'Why do we forget why we walked into a room?', 'Why are manhole covers round?', 'Why does bread smell so good?', 'Why can you not tickle yourself?', 'Why do octopuses have three hearts?', 'Why does the moon follow your car?'];

const verlauf = () => S.ladeLogbuch().filter(l => l.art === 'thema');
export function gibIdeen(anzahl = 3) {
  const tag = tagesthemen().map(i => ({ thema: i.thema })); holeTagesthemen(S.ladeEinstellungen().videoSprache === 'de' ? 'de' : 'en').catch(() => {}); // ohne Schlüssel, jeden Tag neu
  const log = verlauf(), gesucht = (S.ladeLetzteThemen()?.ideen || []).map(i => ({ thema: i.thema, punkte: i.punkte, zahl: nachfrage(i).art === 'zahl' })), fest = [...IDEEN].sort(() => Math.random() - 0.5).map(thema => ({ thema })), alle = gesucht.length ? [...gesucht, ...tag, ...fest] : tag.length ? [tag[0], fest[0], ...tag.slice(1, 3), ...fest.slice(1), ...tag.slice(3)] : fest;
  return alle.map((i, nr) => ({ ...i, wert: G.themenNeigung(i.thema) * 40 - nr })).filter(i => i.thema && G.themenNeigung(i.thema) >= 0 && !G.schonGemacht(i.thema, log)).sort((a, b) => b.wert - a.wert).slice(0, anzahl);
}

// ---------- 1. Was er ohne KI versteht
const FRAGEN = [
  [G.de(/\b(wer|was) bist du\b|\bdein name\b/i), () => 'Ich bin Nip-Nap. Du kannst mich alles fragen, mir Bilder, Screenshots und Videos zeigen und mit mir sprechen. Ich baue auch ganze TikTok-Videos auf deinem Gerät. Und ich merke mir, was du mir sagst.'],
  [G.de(/\bwas kannst du|hilfe|wie funktionierst|was soll ich (dich )?(fragen|sagen|schreiben)/i), () => 'Leg mit dem Plus einen Screenshot oder ein Foto hinein, dann erkläre ich es und beantworte Fragen dazu. Oder leg ein eigenes Video hinein, dann schaue ich es an und ändere es: „statt rot blau“, „statt dieser Wörter jene“, „ohne Ton“.\n\nDas kannst du mir auch schreiben:\n• „Mach ein Video über Bienen“ (auch mit Stil: „im Stil Kugel“)\n• „Mach Werbung für meine App …, sie kann …“ (Vorlage „Studio“, oder nach einem Video von dir)\n• „Mach ein Logo-Video für meine App“\n• „Gib mir Ideen“\n• „Merk dir: am Ende immer eine Frage“\n• „Ich mag keine Spinnen“\n• „Was weißt du über mich?“\n• „Vergiss das mit den Spinnen“\n• „Nimm immer den Stil Neon“\n• „Nimm immer Phonk“ oder „Musik aus“\n• „Nimm den Song SON6FORMYD34TH“\nUnd du kannst mich alles fragen, was dir einfällt. Dafür brauche ich eine KI.'],
  [G.de(/\bwelche stile|stile (hast|kannst|gibt)|was für stile/i), () => `Ich kann ${Object.keys(STIL_NAMEN).length} Stile: ${Object.values(STIL_NAMEN).join(', ')}. Normalerweise wähle ich selbst, damit dein Kanal abwechslungsreich bleibt.`],
  [G.de(/\b(kostet|kostenlos|gratis|bezahlen|abo)\b/i), () => 'Die App ist kostenlos. Die KI läuft über deinen eigenen Gratis-Schlüssel. Ist das Tageslimit leer, geht es am nächsten Tag weiter, oder du redest mit der lokalen KI, die hat kein Limit.'],
  [G.de(/\b(stimme|sprecher\w*)\b.*\b(wo|warum|wann|aus|fehlt|kein\w*)\b|\b(wo|warum|wann|kein\w*)\b.*\b(stimme|sprecher\w*)\b/i), () => 'Die Stimme ist gerade aus und kommt später wieder. Bis dahin liest man den Text mit, und du hörst Musik und zu jedem Bild ein passendes Geräusch.'],
  [G.de(/\b(was|welche\w*|woher|wo|warum|wieso|wie|wann|kannst|hast|gibt)\b.*\b(musik|lied\w*|songs?|beats?)\b|\b(musik|lied\w*|songs?|beats?)\b.*(\?|\b(wo|warum|wieso)\b)/i), () => `${musikStand()} Ich wähle aus ${Object.keys(MUSIK).length} Stücken, die jeder kostenlos benutzen darf. Du kannst mir schreiben: „Nimm immer Phonk“, „Nimm lustige Musik“, „Nimm den Song SON6FORMYD34TH“, „Mach ein Video über Bienen mit dem Song SON6FORMYD34TH“, „Musik aus“ oder „Wähl die Musik wieder selbst“. Anhören kannst du alle unter „Einstellungen“ oder unter dem fertigen Video bei „Musik ändern“.`],
  [G.de(/\b(poste\w*|veröffentlich\w*|hochladen|hochlädst|tiktok lade)\b/i), () => 'Posten musst du selbst: Tippe unter dem fertigen Video auf Teilen oder Speichern. Ich sage dir vorher, ob ich das Video gut genug finde.'],
  [G.de(/\b(daten|datenschutz|privat|wer liest|gespeichert|server)\b/i), () => 'Was ich mir merke, liegt nur auf diesem Gerät. Fragst du etwas mit der Cloud-KI, gehen deine Nachricht und die passenden Erinnerungen an den Anbieter deines Schlüssels. Mit der lokalen KI geht nichts raus.'],
  [G.de(/\b(schlüssel|api|key)\b/i), () => 'Schlüssel trägst du unter „Einstellungen“ ein. Dort führt dich auch die Einrichtung Schritt für Schritt hin. Am wichtigsten ist OpenRouter für den Text und Firecrawl für die Themensuche.'],
  [G.de(/\b(offline|ohne internet)\b/i), () => 'Ohne Internet kann ich mit dir reden, wenn die lokale KI geladen ist, und mein Gedächtnis geht immer. Für neue Videotexte brauche ich das Internet.'],
];

const HOEFLICH = [
  [G.de(/^(hallo|hi+|hey|moin|servus|guten (morgen|tag|abend)|na\b|yo\b)[\s\p{L}]{0,14}[!.?]*$/iu), () => { const n = G.seinName(), l = verlauf(); return `Hallo${n ? ` ${n}` : ''}! ${l.length ? `Dein letztes Video hieß „${l[0].name}“. Sollen wir das nächste machen?` : 'Sollen wir ein Video machen? Schreib zum Beispiel „Mach ein Video über Bienen“ oder „Gib mir Ideen“.'}`; }],
  [G.de(/^(danke\w*|vielen dank|super|cool|nice|gut gemacht|perfekt|top)\b[\s\p{L}]{0,14}[!.]*$/iu), () => waehl(['Gern. Sag Bescheid, wenn das nächste dran ist.', 'Gern. Wenn dich etwas stört, sag es mir, dann merke ich es mir.'])],
  [G.de(/^(tschüss?|ciao|bis (dann|später|morgen)|gute nacht)\b.{0,12}$/i), () => 'Bis dann. Was du mir erzählt hast, weiß ich beim nächsten Mal noch.'],
];

// „Nimm immer Phonk“, „Musik aus“, „Nimm den Song SON6FORMYD34TH“
const MUSIKWORT = [['hart', /\b(phonk|hood ?trap|trap|harte?\w*|krasse?\w*|aggressiv\w*|drift\w*)\b/i], ['witzig', /\b(lustig\w*|witzig\w*|komisch\w*|albern\w*)\b/i], ['heimlich', /\b(neugierig\w*|heimlich\w*|schleich\w*)\b/i], ['gross', /\b(kino\w*|episch\w*|groß\w*)\b/i], ['antrieb', /\b(motivi\w*|motivation\w*|energie\w*|antreib\w*)\b/i], ['ruhig', /\b(ruhig\w*|entspannt\w*|sanft\w*|leise)\b/i], ['traurig', /\b(traurig\w*|emotional\w*)\b/i], ['froh', /\b(fröhlich\w*|froh\w*|gute laune)\b/i], ['spannend', /\b(spannend\w*|spannung)\b/i], ['grusel', /\b(grusel\w*|horror)\b/i], ['klug', /\b(modern\w*|technik|elektronisch\w*)\b/i], ['wunder', /\b(zauber\w*|magisch\w*)\b/i], ['retro', /\b(retro|8.?bit|videospiel\w*)\b/i], ['alt', /\b(mittelalter\w*|klassi\w*)\b/i]].map(([s, r]) => [s, G.de(r)]);
const musikStand = () => { const w = S.ladeEinstellungen().musikWahl; return w === 'aus' ? 'Musik ist gerade aus, so hast du es eingestellt.' : w.startsWith('song') ? `Gerade ist „${songZu(w) ? vollerName(songZu(w)) : 'dein Song'}“ eingestellt.` : MUSIK[w] ? `Gerade nehme ich immer „${MUSIK[w].titel}“.` : w.startsWith('art:') ? `Gerade nehme ich nur Musik aus „${STIMMUNGEN[w.slice(4)]}“.` : 'Ich wähle die Musik selbst, passend zum Thema und zur Stimmung.'; };
// Kennt der Bot den Song schon, nimmt er ihn sofort. Sonst sucht er ihn und zeigt eine Karte, siehe gespraech.js.
function songAntwort(name) {
  const s = findeSong(name); if (!s) return { text: `Ich suche „${name}“ …`, tun: { tun: 'musik', wahl: 'neu', name, sofort: true } };
  return { text: `Ab jetzt nehme ich „${vollerName(s)}“. ${s.datei && s.einbauen ? 'Ich baue ihn fest ins Video ein und schneide auf den Takt.' : s.datei ? 'Ich schneide auf den Takt, und du fügst den Song beim Posten in TikTok hinzu.' : 'Mir fehlt die Datei, darum baue ich das Video ohne Musik, und du fügst den Song beim Posten in TikTok hinzu.'} Schreib „Wähl die Musik wieder selbst“, wenn ich wieder aussuchen soll.`, tun: { tun: 'musik', wahl: `song:${s.id}`, sofort: true, ...(!s.datei && { ohneDatei: s.name }) } };
}
export function lesMusikWunsch(t) {
  // Nur ein Name, sonst nichts: ein bekannter Song oder so etwas wie SON6FORMYD34TH, das kein normales Wort ist
  const blank = t.replace(/[„“"”.!]/g, '').trim(); if (/^\S{8,40}$/.test(blank) && /\p{L}/u.test(blank) && /\d/.test(blank) && !/[@/:]/.test(blank) || blank.length > 4 && findeSong(blank) && vollerName(findeSong(blank)).length <= blank.length + 25 && blank.split(' ').length < 6 && !/\b(nimm|mach|video|song|lied|musik)\b/i.test(blank)) return songAntwort(blank);
  const wort = G.de(/\b(musik|lied|lieder|songs?|sound|beats?|phonk|hood ?trap)\b/i).test(t); if (!wort || /\?/.test(t) || G.de(/^\s*(merk|warum|wieso|wo|wann|wie|was|welche\w*|kannst|hast)\b/i).test(t) || G.de(/\b(video|geschichte|rede)\b.*\b(über|zu)\b/i).test(t)) return null;
  const setze = (wahl, text, mehr = {}) => ({ text, tun: { tun: 'musik', wahl, sofort: true, ...mehr } });
  if (G.de(/\b(wähl\w*|such\w*|nimm|entscheid\w*)\b.*\b(selbst|selber|allein\w*|egal|abwechsel\w*)\b/i).test(t) || G.de(/\bmusik\b.*\b(wieder )?(an|einschalten)\b[\s!.]*$/i).test(t)) return setze('auto', 'Gut, ich wähle die Musik wieder selbst, passend zum Thema.');
  if (G.de(/\b(aus|weg|ohne|keine|ausschalten|abschalten|stopp?)\b/i).test(t) && G.de(/\b(musik|lied|lieder|songs?|beats?)\b/i).test(t)) return setze('aus', 'Ab jetzt baue ich Videos ohne Musik. Schreib „Musik an“, wenn du sie zurückhaben willst.');
  if (!G.de(/\b(nimm|nehme?|nutze?|benutze?|mach|will|möchte|spiel\w*|such\w*|finde?|als|soll|heißt|immer|nur|ab jetzt|hätte)\b/i).test(t)) return null;
  const klein = t.toLowerCase(), da = Object.entries(MUSIK).find(([, m]) => klein.includes(m.titel.toLowerCase())); if (da) return setze(da[0], `Ab jetzt nehme ich immer „${da[1].titel}“. Schreib „Wähl die Musik wieder selbst“, wenn du Abwechslung willst.`);
  const als = /^(?:(?:bitte|nimm|nehme?|benutze?|nutze?|spiel\w*|such\w*|ich will|ich möchte)\s+){0,2}(.{2,80}?)\s+(?:(?:will|möchte|hätte|soll)\b.*\b)?als\s+(?:musik|lied|song|sound|beat)\b/i.exec(t)?.[1] || /\b(?:song|lied|sound|musik)\s+(?:soll|ist|heißt)\s+[„"“]?(.{2,80}?)["”“]?(?:\s+(?:sein|heißen))?[.!]*$/i.exec(t)?.[1];
  const name = als && !G.de(/^(ich|bitte|du)\b/i).test(als) ? als : /[„“"”']([^„“"”']{2,80}[„“"”'](?:\s+von\s+[^.!]{2,40})?)/.exec(t)?.[1].replace(/[„“"”']/g, '') || G.de(/\b(?:song|lied|sound|beat)\s+(?!wieder|immer|selbst|aus\b)(?:von\s+)?([^.!]{2,80})/i).exec(t)?.[1]?.replace(G.de(/\s+(immer|bitte|ab jetzt|nehmen|benutzen|haben|dazu)\b.*$/i), '').trim();
  const art = MUSIKWORT.find(([, r]) => r.test(t))?.[0];
  const rest = MUSIKWORT.reduce((x, [, r]) => x.replace(r, ''), name || '').replace(G.de(/\b(musik|lieder|songs?|beats?|immer|bitte|nur|so|was|etwas|eine?n?)\b/gi), '').trim(); if (name && (!art || rest.length > 2)) return songAntwort(name);
  return art ? setze(`art:${art}`, `Ab jetzt nehme ich nur noch Musik aus „${STIMMUNGEN[art]}“. Schreib „Wähl die Musik wieder selbst“, wenn du Abwechslung willst.`) : null;
}

const WUNSCH_VIDEO = G.de(/\b(mach\w*|bau\w*|erstell\w*|schreib\w*|dreh\w*|will|möchte|brauche|hätte gern\w*|noch)\b.*\b(video|clip|zeichentrick\w*|cartoon|\w*geschichten?|rede|erklärvideo|motivationsrede)\b|^\s*(neues )?(erklär)?video\s+(über|zu|zum)\b/i);
// „… mit dem Song SON6FORMYD34TH“, „… mit Phonk“ am Ende eines Videowunsches
const MIT_SONG = G.de(/[,;]?\s*\b(?:und\s+)?(?:mit|benutze?|nimm|zu)\s+(?:de[mnr]\s+|das\s+)?(?:song|lied|sound|beat|musik)\s*:?\s+(?:von\s+)?[„“"”']?([^„“"”']{2,80}?)[„“"”']?(?:\s+als (?:musik|song|lied))?[.!\s]*$/i);
const KRIEGSWUNSCH = G.de(/\bkriegsgeschichten?\b|\bkriegsvideo\b|\b(geschichte|story|einzelfall|video)\b.*\b(welt)?krieg(e?s)?\b(?! der sterne)/i);
export function lesVideoWunsch(t) {
  const lied = MIT_SONG.exec(t); if (lied && !/^(über|zu|zum|von)\b/i.test(lied[1])) { const w = lesVideoWunsch(t.slice(0, lied.index)); if (w) return { ...w, song: lied[1].trim() }; }
  if (!WUNSCH_VIDEO.test(t) || G.de(/\b(nie|keine?|nicht)\b|\bimmer\b|\bwie\b.*\bmach/i).test(t)) return null;
  const welt = /^(film|welt)-/.test(G.stilAus(t) || '') && !G.de(/\b(über|zum thema)\s+(roblox|minecraft|zeichentrick|cartoon)/i).test(t) ? G.stilAus(t) : null; // „im Roblox-Stil“, „wie Minecraft“, „eckige Köpfe“ meinen immer eine Geschichte mit Figuren
  const stil = welt && !['film-flach', 'film-bunt', 'film-dunkel'].includes(welt) ? welt : G.de(/\bstil\b|\bin (neon|kugel|wucht|rot|plakat|schlicht|leucht)|\b(mit|in) (echten (dingen|gegenst[äa]nden)|3d.?(dingen|gegenst[äa]nden|modellen))/i).test(t) ? G.stilAus(t) : null;
  const sorte = G.de(/\b(?!kriegs|lebens|erfolgs|vor|zeit|entstehungs|firmen|welt)(\p{L}{3,14}?)s?-?(?:geschichte|story)\b/iu).exec(t)?.[1]; // „Gruselgeschichte“, „Tiergeschichte“, „Liebesgeschichte“ sind erfundene Geschichten mit Figuren
  const art = sorte || G.de(/\b(zeichentrick\w*|cartoon\w*|geschichte mit figuren|figurengeschichte|animierte geschichte)\b/i).test(t) || welt ? 'film' : G.de(/\bwahre\w*\b/i).test(t) || KRIEGSWUNSCH.test(t) ? 'wahr' : G.de(/\b(geschichte|story)\b/i).test(t) && !/video über die geschichte/i.test(t) ? 'geschichte' : G.de(/\b(rede|motivation\w*|motivier\w*)\b/i).test(t) ? 'motivation' : 'erklaerung';
  const ohneStil = (welt ? t.replace(G.de(/[,;]?\s*\b(im|in|wie( in)?|mit|als)?\s*(dem |einer |den )?(roblox\w*|minecraft\w*|kl[öo]tzchen\w*|w[üu]rfelwelt|low.?poly|eckigen k[öo]pfen|gro(ß|ss)en k[öo]pfen)([- ](stil|look|figuren|welt|video))?\b/iu), '').replace(G.SONDERSATZ, '') : t).replace(G.de(/[,;]?\s*\b(im|in einem|mit dem|mit)\s+[\p{L}]+[- ]stil\b/iu), '').replace(G.de(/[,;]?\s*\b(im|in dem|mit dem|mit)?\s*stil\s+[„"“]?[\p{L}]+( über bild)?[“"”]?/iu), '').replace(G.de(/\s+in (neon|kugel|wucht|plakat)\b/i), '');
  let thema = G.de(/\b(?:über|zum thema|zu|darüber,?|von|erklärt,?|wo)\s+(.+)$/iu).exec(ohneStil)?.[1] || G.de(/\b(warum|wieso|weshalb|was passiert|wie|weil)\b.+$/i).exec(ohneStil)?.[0] || '';
  thema = thema.replace(G.de(/\b(bitte|jetzt|mal|für mich|okay)\b/gi), '').replace(/\s+/g, ' ').replace(/^(den|die|das|dem|der)\s+(?=\p{L})/iu, '').replace(/[.!\s]+$/, '').trim();
  if (sorte && thema.length < 3) thema = `${sorte[0].toUpperCase()}${sorte.slice(1).toLowerCase()}geschichte`;
  if (art === 'wahr' && nurAllgemein(thema)) thema = ''; // „vom Zweiten Weltkrieg, so ein Einzelfall“ nennt keinen Fall, den sucht der Bot selbst aus
  return { tun: 'video', thema, art, ...(stil && { wunschStil: stil }) };
}

// „Ist ein Video über Steuern eine gute Idee?“ Ein ehrliches Urteil auch ohne KI: Es zählt nur, was der Bot wirklich weiß.
const URTEIL = [G.de(/\b(?:ist|wäre|sind|findest du|hältst du)\s+(?:ein |das |die )?(?:video |thema |clip )?(?:über |zu |zum thema )?(.+?)\s+(?:für |als )?(?:eine? )?(?:gute[ns]? |schlechte[ns]? |dumme |passende[ns]? )(?:idee|thema|video)\b/iu), G.de(/\b(?:wie findest du|was hältst du von|was sagst du zu|taugt|lohnt sich|geht|funktioniert)\s+(?:de[rmn] |das |die )?(?:idee|thema|einem video|ein video|video)\s*(?:über|zu|von|:)?\s*(.+?)(?:\s+(?:was|etwas))?\s*\?/iu)];
const HEIKEL_DE = G.de(/\b(steuer\w*|kredit\w*|schulden|abnehm\w*|diät\w*|medizin\w*|krankheit\w*|therapie\w*|politik\w*|partei\w*|krieg\w*|religion\w*|drogen|alkohol|waffen?|geld anlegen|aktie\w*)\b/i);
export function beurteile(thema) {
  const gegen = [], fuer = [], alt = G.schonGemacht(thema, verlauf()), n = G.themenNeigung(thema), frage = G.de(/^(warum|wieso|weshalb|wie|was|wer|wann|wo|why|how|what|who)\b/i).test(thema), bild = [...dinge(thema, 'de'), ...dinge(thema, 'en')];
  if (alt) gegen.push(`„${alt.name}“ hatten wir schon, das wäre fast dasselbe`); if (n < 0) gegen.push('du hast mir gesagt, dass du dazu nichts willst');
  if (HEIKEL.test(thema) || HEIKEL_DE.test(thema)) gegen.push('bei dem Thema kann ein falscher Satz echten Menschen schaden, da müsstest du jeden Satz selbst prüfen');
  if (!frage) gegen.push('es ist zu breit. Eine genaue Frage mit einer überraschenden Antwort hält die Leute fest'); if (!bild.length) gegen.push('mir fällt dazu kein klares Bild ein, das Video bestünde fast nur aus Text');
  if (n > 0) fuer.push('es passt zu dem, was du magst'); if (frage) fuer.push('es ist eine echte Frage, die man bis zum Ende wissen will'); if (bild.length) fuer.push('ich kann es in Bildern zeigen');
  const schwer = alt || n < 0 || gegen.some(x => x.startsWith('bei dem')) || gegen.length > 1;
  return `${schwer ? 'Eher nicht' : gegen.length ? 'Geht, aber so noch schwach' : 'Ja, das kann funktionieren'}. ${gegen.length ? `Dagegen spricht: ${gegen.join('; ')}.` : ''}${fuer.length ? ` Dafür spricht: ${fuer.join('; ')}.` : ''}${!frage && n >= 0 && !alt ? ` Besser wäre eine Frage wie „Warum … ${thema} …?“, bei der man die Antwort nicht errät.` : ''}`.replace(/\s+/g, ' ').replace(/\.\./g, '.');
}

// „Was haben wir gestern über Rouladen geredet?“, „Weißt du noch, das mit der Steuer?“
const NOCH = G.de(/\b(?:weißt du noch|erinnerst du dich|worüber haben wir|was (?:haben|hatten) wir\b.*\b(?:geredet|gesprochen|gesagt|geschrieben)|was (?:habe|hab|hatte) ich (?:dir |dich )?(?:\p{L}+ ){0,6}(?:gesagt|geschrieben|gefragt|erzählt)|was (?:hast|hattest) du (?:mir )?(?:\p{L}+ ){0,6}(?:gesagt|geantwortet|geschrieben|empfohlen)|(?:such|find)\w* .*\b(?:in|aus) (?:unseren|meinen|den|alten|früheren) chats?)\b/iu);
function weisstDuNoch(t) {
  if (!NOCH.test(t) || t.length > 200) return null; const tag = G.de(/\bvorgestern\b/i).test(t) ? 2 : G.de(/\bgestern\b/i).test(t) ? 1 : G.de(/\bheute\b/i).test(t) ? 0 : -1, amTag = x => tag < 0 || Math.round((new Date().setHours(0, 0, 0, 0) - new Date(x.zeit).setHours(0, 0, 0, 0)) / 864e5) === tag;
  const l = erinnere(t, { hoechstens: 12, ab: 0.34, ausser: null }).filter(x => amTag(x) && x.ich.trim() !== t).slice(0, 3); if (!l.length) return null;
  return { text: `Ja, das finde ich dazu:\n${l.map(x => `• ${wannWar(x.zeit).replace(/^./, c => c.toUpperCase())} hast du geschrieben: „${x.ich.replace(/\s+/g, ' ').slice(0, 160)}“${x.bot ? ` Ich: „${x.bot.replace(/\s+/g, ' ').slice(0, 260)}${x.bot.length > 260 ? ' …' : ''}“` : ''}`).join('\n')}`, chats: [...new Map(l.map(x => [x.chat, x.titel]))].map(([id, titel]) => ({ id, titel })) };
}

// Gibt { text, tun?, ideen?, gemerkt? } zurück oder null, dann ist eine KI dran.
export function ohneKI(frage, mitCloud = false) {
  const t = frage.trim(), einst = S.ladeEinstellungen(); let m;
  if (istLogofilm(t)) { const spez = { ...liesLogofilm(t, einst.videoSprache === 'de' ? 'de' : 'en'), wunsch: t }, look = LOOKNAMEN[spez.look].split(' (');
    const saetze = [`Das wird ein Logo-Film${spez.dauer ? ` von ${spez.dauer} Sekunden` : ''}${spez.ohneName ? '' : ` für „${spez.name}“`}. Ich nehme den Look „${look[0]}“${spez.lookGewaehlt ? ', wie du es wolltest' : ''} (${look[1].slice(0, -1)}).`];
    if (spez.ohneName) saetze.push('Den Namen habe ich nicht gefunden, trag ihn bitte ein.'); if (spez.offen.length) saetze.push(`Das konnte ich nicht ins Englische übersetzen, schreib es selbst dazu: ${spez.offen.map(x => `„${x}“`).join(', ')}.`);
    if (spez.allgemein) saetze.push('Du hast mir kaum gesagt, was es kann oder verkauft. Darum stehen dort allgemeine Sätze. Schreib besser deine echten Stärken hinein.'); saetze.push('Leg unten dein Logo dazu und prüfe die Texte.'); return { text: saetze.join(' '), tun: { tun: 'logofilm', spez } }; }
  if (G.de(/^(bitte\s+)?vergiss\b(?!\s+nicht)/i).test(t)) {
    if (G.de(/\balles\b/i).test(t)) return { text: 'Soll ich wirklich alles vergessen, was du mir erzählt hast? Das lässt sich nicht zurückholen.', tun: { tun: 'vergessen' } };
    const weg = G.vergissText(t.replace(G.de(/^.*?vergiss\b/i), '').replace(G.de(/\b(das|mit|den|die|dem|bitte|dass|ich|mag)\b/gi), ' ')); return { text: weg.length ? `Vergessen: ${weg.map(f => `„${G.ARTEN_GEDAECHTNIS[f.art]}: ${f.art.startsWith('stil') ? kurzStil(f.text) : f.text}“`).join(', ')}.` : 'Dazu habe ich mir nichts gemerkt.' };
  }
  if (G.de(/\bwas (weißt|weisst|merkst|hast) du\b.*\b(über mich|von mir|dir gemerkt|gemerkt|alles)\b|\bdein gedächtnis\b|\bwie heiße ich\b|\bkennst du mich\b/i).test(t)) {
    const l = G.ladeGedaechtnis().fakten; if (/wie heiße ich/i.test(t)) return { text: G.seinName() ? `Du heißt ${G.seinName()}.` : 'Das hast du mir noch nicht gesagt.' };
    return { text: l.length ? `Das weiß ich über dich:\n${l.slice(0, 15).map(f => `• ${G.ARTEN_GEDAECHTNIS[f.art]}: ${f.art.startsWith('stil') ? kurzStil(f.text) : f.text}`).join('\n')}${verlauf().length ? `\nUnd wir haben schon ${zahlWort(verlauf().length, 'Video', 'Videos')} zusammen gemacht.` : ''}` : 'Noch nichts. Erzähl mir zum Beispiel, wie du heißt, welche Themen du magst oder was dich an Videos stört.' };
  }
  if (G.de(/^(was|welche themen?) (mag|will|möchte|hasse) ich\b/i).test(t)) {
    const nein = G.de(/\b(nicht|hasse)\b/i).test(t), l = G.ladeGedaechtnis().fakten.filter(f => f.art === (nein ? 'meidet' : 'mag') || f.art === (nein ? 'stil_meidet' : 'stil_mag')).map(f => (f.art.startsWith('stil') ? `den Stil ${kurzStil(f.text)}` : f.text));
    return { text: l.length ? `Du ${nein ? 'willst nichts mit' : 'magst'}: ${l.join(', ')}.` : 'Das hast du mir noch nicht gesagt.', ...(!nein && l.length && { ideen: gibIdeen(2) }) };
  }
  if (!mitCloud && (m = URTEIL.map(r => r.exec(t)).find(Boolean))) return { text: beurteile(m[1].replace(/[?.!]+$/, '').trim()) };
  if ((m = G.de(/\b(nimm|nutze?|benutze?|mach)\b.*\b(immer|nur noch|ab jetzt)\b/i).exec(t)) && G.de(/\bstil\b/i).test(t) && G.stilAus(t)) return { text: `Ab jetzt nehme ich immer den Stil ${kurzStil(G.stilAus(t))}. Schreib „Wähl den Stil wieder selbst“, wenn du Abwechslung willst.`, tun: { tun: 'stil', stil: G.stilAus(t), sofort: true } };
  if (G.de(/\bstil\b.*\b(selbst|abwechsel\w*|wechsel\w*|egal)\b|\b(wechsel|wähl)\w*\b.*\bstile?\b/i).test(t)) return { text: 'Gut, ich wähle den Stil wieder selbst und wechsle ab.', tun: { tun: 'stil', stil: 'wechsel', sofort: true } };
  const rechnung = rechne(t) || zeitfrage(t); if (rechnung) return { text: rechnung.text };
  const frueher = weisstDuNoch(t); if (frueher) return frueher;
  const fakt = G.ausGedaechtnis(t); if (fakt) return { text: `${fakt.art === 'person' ? 'Du hast mir gesagt' : G.ARTEN_GEDAECHTNIS[fakt.art]}: „${fakt.text}“ (${wannWar(fakt.zeit)}).` };
  const musik = lesMusikWunsch(t); if (musik) return musik;
  const wunsch = lesVideoWunsch(t);
  if (wunsch) {
    const { thema, art } = wunsch, hatThema = thema.length >= 3, frei = !hatThema && (art === 'geschichte' || art === 'motivation' || art === 'film' || art === 'wahr');
    if (!hatThema && !frei) return { text: 'Worüber soll das Video gehen? Hier sind ein paar Ideen, oder schreib mir dein eigenes Thema.', ideen: gibIdeen(3) };
    const alt = hatThema && G.schonGemacht(thema, verlauf()), meidet = hatThema && G.themenNeigung(thema) < 0, stil = wunsch.wunschStil;
    return { text: `${frei ? art === 'wahr' ? 'Eine wahre Geschichte aus dem Zweiten Weltkrieg, den Fall suche ich aus' : `Eine ${ART_NAME[art]}, das Thema denke ich mir aus` : `Ein${art === 'erklaerung' ? '' : 'e'} ${ART_NAME[art]} über „${thema}“`}${stil ? ` im Stil ${kurzStil(stil)}` : ''}${wunsch.song ? ` mit dem Song „${wunsch.song}“${findeSong(wunsch.song) ? '' : '. Den Song kenne ich noch nicht, darum suche ich ihn zuerst'}` : ''}.${alt ? ` Achtung, „${alt.name}“ hatten wir schon, das ist fast dasselbe.` : ''}${meidet ? ' Du hast mir aber einmal gesagt, dass du dazu keine Videos willst.' : ''} Tippe auf den Knopf, dann lege ich los.`, tun: wunsch };
  }
  if (!URTEIL.some(r => r.test(t)) && G.de(/\b(idee|ideen|vorschl[aä]g\w*|worüber|welches thema|was für ein video)\b/i).test(t)) { const l = gibIdeen(G.de(/\b(zehn|10|viele)\b/i).test(t) ? 8 : G.de(/\b(fünf|5)\b/i).test(t) ? 5 : 3); return { text: l.length ? `${l[0].punkte ? 'Aus deiner letzten Themensuche und meinen Notizen' : l.some(i => /^(?:Today in|Heute vor)/.test(i.thema)) ? 'Frisch für heute gefunden, dazu Fragen, die immer gehen' : 'Diese Themen lassen sich gut zeigen'}${G.ladeGedaechtnis().fakten.some(f => f.art === 'mag') ? ', passend zu dem, was du magst' : ''}:` : 'Mir fällt gerade nichts Neues ein. Starte unter „Themen“ eine neue Suche.', ideen: l }; }
  if (G.de(/\b(such\w*|find\w*)\b.*\bthemen\b|\bthemen\b.*\bsuchen\b/i).test(t)) return { text: 'Ich suche gefragte Themen im Internet. Das dauert ein paar Minuten.', tun: { tun: 'themen' } };
  if (G.de(/\b(allein|alleine|selbst(st[aä]ndig)?|überrasch\w*)\b/i).test(t) && G.de(/\b(video|mach|überrasch)/i).test(t)) return { text: 'Dann entscheide ich alles allein: Thema, Text, Stil und Bilder.', tun: { tun: 'allein' } };
  if (G.de(/\bwarum\b.*\b(stil|thema|video|note|freigegeben)\b|\bletzte\w* video\b/i).test(t)) {
    const e = S.ladeEntwurf(), b = e?.pilot; if (e) return { text: `Das letzte Video heißt „${e.thema.thema}“${e.skript?.stil ? `, Stil ${kurzStil(e.skript.stil)}` : ''}.${b ? ` Ich habe ihm ${b.note} von 100 gegeben${b.frei ? ' und es freigegeben' : ' und es nicht freigegeben'}. So habe ich entschieden:\n${b.bericht.slice(-5).map(x => `• ${x}`).join('\n')}` : ''}` };
  }
  if (G.de(/\b(welche|wie viele?)\b.*\bvideos?\b.*\b(gemacht|schon|bisher|haben wir)\b/i).test(t)) { const l = verlauf(); return { text: l.length ? `Bisher ${zahlWort(l.length, 'Video', 'Videos')}. Zuletzt:\n${l.slice(0, 6).map(x => `• ${x.name}`).join('\n')}` : 'Noch keins. Wollen wir das erste machen?' }; }
  for (const [r, a] of HOEFLICH) if (r.test(t)) return { text: a() };
  for (const [r, a] of FRAGEN) if (r.test(t)) return { text: a(einst) };
  return null;
}

// ---------- Was die KI vorher wissen muss
// Was in anderen Chats dazu gesagt wurde. Nur wenn es wirklich passt, sonst verwirrt es.
const ausFrueher = (frage, kurz) => { const l = erinnere(frage, { hoechstens: kurz ? 1 : 4, ab: kurz ? 0.6 : 0.34 }); return l.length ? `AUS FRÜHEREN CHATS (nur benutzen, wenn es zur Frage passt):\n${l.map(x => `- ${wannWar(x.zeit)}, er: „${x.ich.replace(/\s+/g, ' ').slice(0, kurz ? 120 : 300)}“ Du: „${x.bot.replace(/\s+/g, ' ').slice(0, kurz ? 160 : 400)}“`).join('\n')}\n` : ''; };
export function lage(frage, kurz = false) {
  const e = S.ladeEinstellungen(), log = verlauf(), letzt = S.ladeEntwurf(), er = G.erinnerungen(frage, kurz ? 6 : 14).map(x => x.replace(/^(Stil, den du (?:nicht )?magst): (\w+)/, (_, a, s) => `${a}: ${kurzStil(s)}`));
  return `${er.length ? `DAS WEISST DU ÜBER DEN NUTZER („du“ ist der Nutzer):\n${er.map(x => `- ${x}`).join('\n')}\n` : 'Über den Nutzer weißt du noch nichts.\n'}${log.length ? `SEINE LETZTEN VIDEOS: ${log.slice(0, kurz ? 3 : 8).map(l => `„${l.name}“`).join(', ')}.\n` : 'Er hat noch kein Video gemacht.\n'}${letzt?.pilot && !kurz ? `DEINE NOTE FÜR DAS LETZTE VIDEO: ${letzt.pilot.note} von 100. ${letzt.pilot.bericht.slice(-3).join(' ')}\n` : ''}${ausFrueher(frage, kurz)}Heute ist ${new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, ${new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr. Videosprache: ${e.videoSprache === 'de' ? 'Deutsch' : 'Englisch'}.`;
}
const WER = `Du bist Nip-Nap, der persönliche Helfer in der App Nip-Nap. Du hilfst bei allem: Fragen beantworten, erklären, rechnen, Texte schreiben, planen, Ideen prüfen. Deine Besonderheit: Die App baut auf dem Gerät kurze TikTok-Videos (Erklärvideos, Geschichten, Motivationsreden, Zeichentrick, Werbung), versteht Fotos, Screenshots und Videos und ändert eigene Videos des Nutzers, gerade ohne Stimme, mit Geräuschen und freier Musik.
Du redest wie ein ehrlicher, schlauer Freund: einfaches, richtiges Deutsch, du-Form, kein Lob ohne Grund. Sieht eine Idee schwach aus, sag warum und nenn eine bessere.`;
const TUNLISTE = `{"tun":"video","thema":"...","art":"erklaerung|geschichte|wahr|motivation|film (Zeichentrick mit Figuren)","stil":"${Object.keys(STIL_NAMEN).join('|')} oder leer"}, {"tun":"themen"} (Themensuche), {"tun":"allein"} (Bot macht ein Video ganz allein). Der Nutzer bestätigt es mit einem Knopf.`;
const REGELN = `REGELN: Fang sofort mit der Antwort an. So kurz wie möglich, so lang wie nötig: Auf eine einfache Frage ein bis drei Sätze, bei Anleitungen und Texten ausführlich. Listen mit „• “, keine Tabellen, keine Überschriften. Rechne Schritt für Schritt und prüf das Ergebnis, bevor du es schreibst. Erfinde nichts, auch keine Zahlen und Funktionen. Weißt du etwas nicht sicher, sag es. Beziehst du dich auf ein früheres Gespräch, sag, wann es war. Du kannst nichts posten und nichts kaufen.`;
const systemCloud = frage => `${WER}\n${lage(frage)}\n\n${REGELN}\n\n${ANHANG(TUNLISTE)}`;
// Groq und Mistral antworten noch am Stück und mit festem Aufbau
const systemStueck = frage => `${WER}\n${lage(frage)}\n\n${REGELN}\nFeld "tun": ${TUNLISTE} Sonst null, nur wenn der Nutzer es wirklich will.\nFeld "merken": nur Dauerhaftes aus DIESER Nachricht. art = name, person, regel (gilt für jedes Video), mag, meidet (Themen), stil_mag, stil_meidet. Sonst [].\nAntworte exakt so: {"antwort":"...","merken":[{"art":"regel","text":"..."}],"tun":null}`;
// Das kleine Modell plappert lange Regeln nach. Darum bekommt es nur das Nötigste.
const systemLokal = frage => `Du bist ein freundlicher Video-Bot und sprichst mit deinem Nutzer. Schreibe richtiges, einfaches Deutsch und sprich ihn mit „du“ an.\n${lage(frage, true)}\nBeantworte genau seine Frage in höchstens drei kurzen Sätzen. Weißt du es nicht, sag das.`;
const ohneBeiwerk = t => t.replace(/\s*\((?:kein|ohne|einfach|kurz|antwort|hinweis)[^()]*\)\s*$/i, '').trim();

const alsNachrichten = (system, frage, runden) => [{ role: 'system', content: system }, ...reden().slice(-runden).map(g => ({ role: g.wer === 'ich' ? 'user' : 'assistant', content: g.text })), { role: 'user', content: frage }];
const TUN = new Set(['video', 'themen', 'allein']);
export function pruefeTun(x) {
  if (!x || !TUN.has(x.tun)) return null; if (x.tun !== 'video') return { tun: x.tun };
  const art = ART_NAME[x.art] ? x.art : 'erklaerung', thema = String(x.thema || '').replace(/\s+/g, ' ').trim().slice(0, 160);
  return thema.length < 3 && art === 'erklaerung' ? null : { tun: 'video', thema, art, ...(STIL_NAMEN[x.stil] && { wunschStil: x.stil }) };
}

// Der ganze Weg einer Nachricht. lokal = { bereit(), frage(nachrichten, beiText, signal) } oder null, beiText bekommt den wachsenden Text.
export async function antworte(frage, { lokal = null, nurLokal = false, beiText = () => {}, beiStand = () => {}, signal } = {}) {
  const gemerkt = [], merk = l => { for (const { art, text } of l) { const f = G.merke(art, text); if (f?.neu && !gemerkt.some(x => x.id === f.id)) gemerkt.push(f); } };
  const e = S.ladeEinstellungen(), hatCloud = !!(e.schluessel.groq || e.schluessel.openrouter || e.schluessel.mistral || S.googleZugang()); let grund = '';
  // Beschreibt er ein bestimmtes Video oder ändert er das letzte, geht das ohne KI: verstehen, zeigen, bauen
  if (!istLogofilm(frage) && !G.de(/^\s*(bitte\s+)?vergiss\b/i).test(frage)) { const { lesAuftrag } = await import('./auftrag.js'), a = await lesAuftrag(frage); if (a) { G.merkeRede('ich', frage); G.merkeRede('bot', a.text); return { text: a.text, von: 'kopf', gemerkt: [], auftrag: a.auftrag, los: a.los, figur: !!a.figur }; } }
  const selbst = ohneKI(frage, hatCloud && !nurLokal); // „Vergiss …“ zuerst, sonst merkt er sich, was er vergessen soll
  if (!G.de(/^\s*(bitte\s+)?vergiss\b(?!\s+nicht)/i).test(frage) && selbst?.tun?.tun !== 'logofilm') merk(G.hoereHeraus(frage).filter(x => !selbst?.tun || x.art !== 'regel'));
  const fertig = (text, von, mehr = {}) => { G.merkeRede('ich', frage); G.merkeRede('bot', text, mehr.quellen?.length ? { quellen: mehr.quellen } : {}); return { text, von, gemerkt, ...mehr }; };
  if (selbst) return fertig(selbst.text, 'kopf', { tun: selbst.tun, ideen: selbst.ideen, chats: selbst.chats });
  // Hat er nur etwas erzählt und nichts gefragt, braucht es keine KI: merken, bestätigen, gleich einen passenden Vorschlag machen.
  if (gemerkt.length && !/\?/.test(frage) && (!hatCloud || nurLokal)) { const mag = gemerkt.some(f => f.art === 'mag'), n = gemerkt.find(f => f.art === 'name'); return fertig(`${n ? `Hallo ${n.text}! ` : ''}Das merke ich mir.${mag ? ' Dazu passt zum Beispiel:' : ''}`, 'kopf', mag ? { ideen: gibIdeen(2) } : {}); }
  // Hat er etwas gesagt, das ich schon weiß, muss ich nicht lange nachdenken
  if (!gemerkt.length && !/\?/.test(frage) && frage.length < 90 && (!hatCloud || nurLokal) && G.hoereHeraus(frage).length) return fertig('Das weiß ich schon und halte mich daran. Sollen wir ein Video machen?', 'kopf', { ideen: gibIdeen(2) });
  // Nur merken, was wirklich in seiner Nachricht stand: Ein Wort muss vorkommen, sonst erfindet sich die KI ihren Nutzer.
  const merkKI = l => { const worte = frage.toLowerCase(); merk((Array.isArray(l) ? l : []).filter(m => m?.text && String(m.text).toLowerCase().split(/[^\p{L}\p{N}]+/u).some(w => w.length > 3 && worte.includes(w))).slice(0, 4).map(m => (String(m.art).startsWith('stil') ? { art: m.art, text: G.stilAus(m.text) || (STIL_NAMEN[m.text] ? m.text : '') } : m))); };
  if (hatCloud && !nurLokal) { let teil = '';
    if (kannStrom(e)) try { const r = await redeMitWolke(e, systemCloud(frage), reden().slice(-16), frage, { beiText: x => { teil = x; beiText(x); }, beiStand, signal }); if (signal?.aborted) return null; merkKI(r.mehr.merken); return fertig(r.text, 'cloud', { tun: pruefeTun(r.mehr.tun), quellen: r.quellen, modell: r.modell, browser: r.mehr.browser }); }
    catch (x) { if (signal?.aborted) return teil ? fertig(`${teil} … (angehalten)`, 'cloud') : null; grund = x.message; }
    if (e.schluessel.groq || e.schluessel.mistral) try {
      const { daten } = await frageKI(e, alsNachrichten(systemStueck(frage), frage, 10), { temperatur: 0.6, eilig: true, halb: true, ausschliessen: ['google', 'openrouter'] }), text = String(daten?.antwort || '').trim();
      if (signal?.aborted) return null; if (!text) throw new Error('leere Antwort'); merkKI(daten.merken); return fertig(text, 'cloud', { tun: pruefeTun(daten.tun) });
    } catch (x) { grund = `${grund ? `${grund} | ` : ''}${x.message}`; } }
  if (signal?.aborted) return null;
  if (chromeBereit()) try { const text = await frageChrome(alsNachrichten(systemLokal(frage), frage, 8), beiText, signal); if (signal?.aborted) return null; return fertig(text, 'browser', { grund }); } catch (x) { if (signal?.aborted) return null; grund = `${grund ? `${grund} ` : ''}KI im Browser: ${x.message}`; }
  if (signal?.aborted) return null;
  if (lokal?.bereit()) try { let text = (await lokal.frage(alsNachrichten(systemLokal(frage), frage, 4), beiText, signal)).trim(); text = ohneBeiwerk(text); if (signal?.aborted && !text) return null; if (text) return fertig(text, 'lokal', { grund }); } catch (x) { if (signal?.aborted) return null; grund = `${grund ? `${grund} ` : ''}Lokale KI: ${x.message}`; }
  if (gemerkt.length) return fertig('Alles klar, das merke ich mir.', 'kopf');
  // Ganz ohne KI hilft bei „Wer ist …“ und „Was ist …“ wenigstens Wikipedia
  const wort = G.de(/^(?:wer|was)\s+(?:ist|war|sind|waren|bedeutet|heißt)\s+(?:eigentlich\s+)?(?:ein\w*\s+|der\s+|die\s+|das\s+)?([\p{L}\p{N}][\p{L}\p{N} .-]{2,50}?)\s*\?*$/iu).exec(frage.trim())?.[1]; if (wort) try { const { sucheWeb } = await import('./werkzeug.js'), [x] = await sucheWeb(wort, signal); if (x) return fertig(`${x.text.split(/(?<=[a-zäöüß)][.!?])\s+(?=\p{Lu})/u).slice(0, 3).join(' ').slice(0, 700)}`, 'kopf', { quellen: [x], brauchtKI: !hatCloud }); } catch { /* dann eben nicht */ }
  return fertig(hatCloud && !nurLokal ? 'Die KI antwortet gerade nicht. Versuch es gleich noch einmal.' : 'Dafür brauche ich eine KI. Tippe auf den Knopf, das kostet nichts und dauert eine Minute.', 'kopf', { grund, brauchtKI: !hatCloud });
}

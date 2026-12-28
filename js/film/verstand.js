// Der Regisseur merkt sich, von welchem Tier oder Monster gerade die Rede ist: „Its name is Rex", „Now it waits for him", „Der Drache niest … Bald passt das Tier nicht mehr durch die Tür".
import { WESEN, findeWesen } from './wesen.js';
const NAME_WORT = "\\p{Lu}[\\p{Ll}]{1,14}", KEIN_NAME = /^(The|A|An|It|He|She|They|His|Her|Its|But|And|Then|When|Now|One|Every|Der|Die|Das|Ein|Eine|Es|Er|Sie|Und|Aber|Dann|Als|Im|In)$/;
// Hat ein Tier einen Namen? -> Map Name -> { art, farbe … }
export function tierNamen(texte, sprache) {
  const namen = new Map(); let letztes = null;
  for (const t of texte) {
    const w = findeWesen(t, sprache), nimm = (n, a = w[0] || letztes) => { if (n && a && !KEIN_NAME.test(n)) namen.set(n, { ...a, zahl: 1 }); };
    for (const x of w) { const nach = t.slice(x.von + x.wort.length), vor = t.slice(0, x.von); nimm(nach.match(new RegExp(`^,?\\s+(?:named|called|namens)\\s+(${NAME_WORT})`, 'u'))?.[1], x); if (sprache === 'en') nimm(nach.match(new RegExp(`^,?\\s+(${NAME_WORT})(?!\\p{L})`, 'u'))?.[1], x); nimm(vor.match(new RegExp(`(?<!(?:im|am|in|beim|zum|zur|der|dem|den|einem|einer) )(?<!\\p{L})(${NAME_WORT}),?\\s+(?:is |was |ist |war )?(?:the|a|an|his|her|their|our|my|der|die|das|ein|eine|sein|ihr|mein)\\s+(?:\\p{L}+\\s+){0,2}$`, 'u'))?.[1], x); }
    if (letztes || w.length) nimm(t.match(new RegExp(`(?:(?:[Ii]ts|[Tt]heir|[Ss]ein|[Ii]hr) [Nn]ame (?:is|was|ist|war)|(?:call|calls|called|name|names|named) (?:it|him|her)|(?:nennt|nannte|tauft|nennen) (?:ihn|es|sie)|[Ee]r heißt|[Ee]s heißt)\\s+(${NAME_WORT})`, 'u'))?.[1]);
    if (w.length) letztes = w.at(-1);
  }
  return namen;
}
export const WEIBLICH_TIER = new Set(['katze', 'kuh', 'ziege', 'maus', 'fledermaus', 'eule', 'riesenspinne', 'schlange']), SAECHLICH = new Set(['pferd', 'schaf', 'schwein', 'reh', 'monster', 'huhn']);
const WETTER = /\b(?:it|es)(?:'s|\s+is|\s+was|\s+ist|\s+war|\s+gets|\s+wird)?\s+(?:\p{L}+\s+)?(?:rain\w*|snow\w*|cold|dark|late|early|midnight|morning|night|noon|time|over|quiet|too|not|just|never|only|regnet|schneit|kalt|dunkel|spät|still|vorbei|klopft|klingelt|(?<=(?:is|was|'s)\s)the (?:same|last|first|only))\b/iu;
const TIERWORT = /(?<!\p{L})(?:the|this|that|his|her|their|its|both|poor|little|small|das|dem|sein|ihr|ein|kleine|arme)\s+(?:\p{L}+\s+)?(animals?|creatures?|beasts?|pack|pet|paws?|tail|wings|tiere?s?|rudel|pfoten?|schwanz|flügel|haustier)(?!\p{L})/iu;
const TIERTEIL = /(?<!\p{L})its (?:\p{L}+ )?(?:back|neck|head|ears?|fur|mane|nose|snout|beak|mouth|teeth|belly|legs?|feet|claws|horns?|feathers|collar|saddle|leash|eyes?)(?!\p{L})/iu;
const GROSSES = /\b(?:something|a|the|an)\s+(?:\p{L}+\s+)?(?:huge|enormous|gigantic|giant|massive|big|terrible|dark|ancient)\s*(?:head|eye|claw|tentacle|shape|paw|hand|thing|lives|lifts|rises|moves|swims|waits|crawls|breathes|jumps)?\b|\bsomething (?:huge|enormous|gigantic|big|giant|alive)\b|(?<!\p{L})etwas (?:Riesiges|Großes|Gewaltiges|Lebendiges|Haariges)(?!\p{L})|(?<!\p{L})(?:riesiger|gewaltiger|riesiges|riesige)\s+(?:Kopf|Auge|Klaue|Tentakel|Pfote|Schatten)/iu, GROSS_TEIL = /head|eye|claw|tentacle|shape|paw|thing|lives|lifts|rises|moves|swims|waits|crawls|breathes|jumps|something|etwas|Kopf|Auge|Klaue|Tentakel|Pfote|Schatten/iu;
const AUGENFARBE = [[/\b(red|burning)\b|(?<!\p{L})(rote|glühende)/iu, '#ff3a2a'], [/\bgreen\b|(?<!\p{L})grüne/iu, '#7aff5a'], [/\bblue\b|(?<!\p{L})blaue/iu, '#7ac8ff']];
const AUGEN = /(?:glow\w*|yellow|red|green|burning|pair of) eyes|eyes (?:\w+ )?(?:glow|shine|stare|open|watch|blink)|(?:leuchtende|glühende|gelbe|rote) Augen|Augen (?:leuchten|glühen|starren)/iu;
const einfach = w => ({ art: w.art, ...(w.farbe ? { farbe: w.farbe } : {}), ...(w.zahl > 1 ? { zahl: w.zahl } : {}), ...(w.riesig ? { riesig: 1 } : {}) });

// zustand = { jetzt, alter, namen, sprache, kommt } · ich = { text, maenner, frauen (ausdrücklich genannte), ding, letzterMann }
// Gibt die Wesen des Satzes zurück: [{ art, tut, zahl, farbe, von, bezug }], bezug = 'er' | 'es' | 'name' | 'wort'
export function wesenIm(text, z, { mann = false, frau = false, letzterMann = null, letzteFrau = null, dingZuletzt = false } = {}) {
  const de = z.sprache === 'de', ohneNamen = [...z.namen.keys()].reduce((t, n) => t.replace(new RegExp(`(?<!\\p{L})${n}(?!\\p{L})`, 'gu'), m => ' '.repeat(m.length)), text); let raus = findeWesen(ohneNamen, z.sprache).map(w => ({ ...w, bezug: 'wort' }));
  const tatVon = findeWesen(`${de ? 'Der Hund' : 'The dog'} ${text}`, z.sprache).find(w => w.art === 'hund')?.tut || 'steht', fuege = (w, von, bezug) => { if (!raus.some(r => r.art === w.art)) raus.push({ ...einfach(w), tut: tatVon === 'fliegt' && !WESEN[w.art].fluegel && !['flieger', 'geist'].includes(WESEN[w.art].art) ? 'steht' : tatVon, von, bezug }); };
  for (const [n, w] of z.namen) { const x = text.search(new RegExp(`(?<!\\p{L})${n}(?:s|'s|’s)?(?!\\p{L})`, 'u')); if (x >= 0) fuege(w, x, 'name'); }
  // „The creature", „das Tier": Kam vorher ein bestimmtes Tier vor, ist das gemeint
  const nurAllgemein = raus.length === 1 && raus[0].art === 'monster' && /^(creature|creatures|beast|kreatur|bestie|ungetüm)$/i.test(raus[0].wort || ''); if (nurAllgemein && z.jetzt) raus = [{ ...raus[0], ...einfach(z.jetzt) }]; if (nurAllgemein && !z.jetzt && z.kommt) raus = [{ ...raus[0], ...einfach(z.kommt) }];
  const g = text.match(GROSSES); if (!raus.length && g && GROSS_TEIL.test(g[0]) && !z.fest) fuege(z.jetzt || z.kommt || { art: 'monster' }, g.index, 'wort');
  const augen = text.match(AUGEN); if (!raus.length && augen && !(z.jetzt && z.alter <= 1) && !mann && !frau) { fuege(z.kommt && WESEN[z.kommt.art].boese ? z.kommt : { art: 'schatten' }, augen.index, 'wort'); raus[0].augen = AUGENFARBE.find(([re]) => re.test(text))?.[1] || '#ffd23a'; z.verhuellt = 3; }
  if (!raus.length && z.jetzt && z.alter > 2 && z.alter <= 6 && TIERWORT.test(text)) fuege(z.jetzt, text.search(TIERWORT), 'wort');
  const ohneMann = !de && !mann && !letzterMann && /(?<!\p{L})(he|him)(?!\p{L})/iu.test(text), ohneFrau = !de && !frau && !letzteFrau && /(?<!\p{L})(she|her)(?!\p{L})/iu.test(text) && !mann && !letzterMann;
  if (!raus.length && z.jetzt && (z.alter <= 2 || (ohneMann || ohneFrau) && z.alter <= 4)) {
    const w = z.jetzt, tier = text.match(TIERWORT), name = [...z.namen.values()].some(n => n.art === w.art), geschlecht = de ? (WEIBLICH_TIER.has(w.art) ? 'w' : SAECHLICH.has(w.art) ? 'n' : 'm') : name || ohneMann ? 'm' : ohneFrau ? 'w' : 'n', viele = (w.zahl || 1) > 1, finde = re => text.search(re), er = /(?<!\p{L})(he|er)(?!\p{L})/iu, ihn = /(?<!\p{L})(him|his|ihn|ihm|ihr|ihre|her)(?!\p{L})/iu;
    if (tier) fuege(w, tier.index, 'wort'); else if (!de && TIERTEIL.test(text) && z.alter <= 1) fuege(w, finde(TIERTEIL), 'es'); else if (viele && finde(/(?<!\p{L})(they|them|their|sie|ihnen|ihre)(?!\p{L})/iu) >= 0) fuege(w, finde(/(?<!\p{L})(they|them|their|sie|ihnen|ihre)(?!\p{L})/iu), 'es');
    else if (z.alter <= 1 || name || ohneMann || ohneFrau) {
      if (!WETTER.test(text) && geschlecht === 'n' && finde(de ? /(?<!\p{L})(es|dem Tier)(?!\p{L})/iu : /(?<!\p{L})(it|its|itself)(?!\p{L})/iu) >= 0) { const x = finde(/(?<!\p{L})(es|it|its|itself)(?!\p{L})/iu), davor = text.slice(0, x).trim(), alsSubjekt = !davor || /(?<!\p{L})(lets?|makes?|watches|helps?|follows?|chases?|feeds?|pets?|hugs?|teaches|names?|names|calls?|strokes?|tames?)$/iu.test(davor) || /(,|and|then|now|but|whenever|when|until|soon|suddenly|day|night|evening|morning|slowly|quickly|gently|finally|then|carefully|langsam|vorsichtig|schließlich|dann|jetzt|aber|bald|plötzlich|und)$/iu.test(davor); if (alsSubjekt || !dingZuletzt) fuege(w, x, 'es'); }
      else if (!de && !WETTER.test(text) && name && /(?<!\p{L})(it|its)(?!\p{L})/iu.test(text) && !dingZuletzt) fuege(w, finde(/(?<!\p{L})(it|its)(?!\p{L})/iu), 'es');
      else if (geschlecht === 'm') { const a = finde(er), b = finde(ihn), mensch = mann || letzterMann, s = de && !mensch && !frau ? finde(/(?<!\p{L})sein\p{L}*(?!\p{L})/iu) : -1; if (a >= 0 && !mensch || s >= 0) fuege(w, Math.max(a, s), 'er'); else if (a >= 0 && mann && !(de && dingZuletzt)) fuege(w, a, 'er'); else if (b >= 0 && /(him|ihn|ihm)$/iu.test(text.slice(b).match(ihn)[0]) && (a >= 0 && mensch || mann || frau || !mensch)) fuege(w, b, 'er'); }
      else if (geschlecht === 'w' && !letzteFrau && !frau) { const a = finde(de ? /(?<!\p{L})(sie|ihr|ihre)(?!\p{L})/iu : /(?<!\p{L})(she|her)(?!\p{L})/iu); if (a >= 0) fuege(w, a, 'er'); }
    }
  }
  if (nurAllgemein && z.verhuellt && raus[0]) raus[0].bezug = 'es';
  // Erst nur Augen im Dunkeln: Bis der Text sagt, was es ist, bleibt es verborgen
  if (z.verhuellt && raus.length && !raus[0].augen) { if (raus[0].bezug === 'es' || raus[0].art === 'schatten') { raus[0].augen = z.augen; z.verhuellt--; } else z.verhuellt = 0; } if (raus[0]?.augen) z.augen = raus[0].augen;
  raus.sort((a, b) => a.von - b.von); if (raus.length) { z.jetzt = raus.at(-1); z.alter = 0; } else z.alter++;
  return raus;
}

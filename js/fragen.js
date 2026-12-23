// Echte Fragen, die Leute bei YouTube eintippen: Die Suchvorschläge zeigen nur, was oft gesucht wird.
// Kostet keine Punkte und braucht keinen Schlüssel (gelesen über r.jina.ai, höchstens etwa 20 Anfragen pro Minute).
import { leseSeite } from './suche.js';
import { kommtVor, normName } from './scout.js';

// Geprüft am 23.12.2026: Anfänge wie „why are“ oder „why do i always“ liefern fast nur Liedzeilen und Memes und fehlen darum.
const ANFAENGE = {
  en: ['why do we', 'why do cats', 'why do planes', 'what happens if you', 'why does the moon', 'why do dogs', 'why do humans', 'why does your brain', 'why do onions', 'what if the earth', 'why do people', 'why does your body', 'why do babies', 'what happens when you', 'why does time'],
  de: ['warum müssen wir', 'warum haben katzen', 'warum können', 'was passiert wenn man', 'warum ist der mond', 'warum bellen', 'warum haben menschen', 'warum haben wir', 'warum ist die', 'was passiert wenn die erde', 'warum schlafen', 'warum fliegen', 'warum bekommt man', 'was wäre wenn es', 'warum vergeht die zeit'],
};
// Spiele, Filme, Lieder und Ekliges sind keine Wissensfragen
const MUELL = /\b(gta|ps[45]|roblox|minecraft|fortnite|lyrics|songs?|lied|hörspiel|batman|avengers|marvel|movie|film|meme|poop|kacka?|girlfriend|boyfriend|sex|hate me)\b/i;
export const PRO_TAG = 5;

// Jeden Tag andere Anfänge, nach 3 Tagen beginnt die Reihe von vorn.
export function anfaengeHeute(sprache, tag = new Date()) {
  const alle = ANFAENGE[sprache] || ANFAENGE.en, nr = Math.floor(tag.getTime() / 86400000) % Math.ceil(alle.length / PRO_TAG);
  return alle.slice(nr * PRO_TAG, (nr + 1) * PRO_TAG);
}

// Antwort: ["why do we",["why do we dream","why do we yawn", ...], ...], eventuell mit Text vom Seitenleser davor
export function leseVorschlaege(text) {
  const von = text.indexOf('["'), bis = text.lastIndexOf(']'); if (von < 0 || bis < von) return [];
  try { const d = JSON.parse(text.slice(von, bis + 1)); return (Array.isArray(d[1]) ? d[1] : []).map(x => (Array.isArray(x) ? x[0] : x)).filter(x => typeof x === 'string').map(x => x.trim()).filter(Boolean); } catch { return []; }
}

export async function vorschlaege(anfrage, sprache, land) {
  return leseVorschlaege(await leseSeite(`https://suggestqueries.google.com/complete/search?${new URLSearchParams({ client: 'firefox', ds: 'yt', hl: sprache, gl: land, q: anfrage })}`, 8000));
}

export async function holeFragen(sprache, land, melde = () => {}) {
  melde('Lese echte Suchfragen von YouTube …');
  const listen = await Promise.all(anfaengeHeute(sprache).map(a => vorschlaege(a, sprache, land).catch(() => [])));
  const fragen = new Map(); for (const f of listen.flat()) if (f.split(' ').length >= 4 && !MUELL.test(f)) fragen.set(normName(f), f);
  melde(fragen.size ? `${fragen.size} echte Suchfragen gefunden.` : 'Suchfragen übersprungen: keine Antwort.');
  return [...fragen.values()].slice(0, 45);
}

// Wie viele Vorschläge passen zum Thema? null = nicht messbar, das ist etwas anderes als 0.
export async function messeNachfrage(begriff, sprache, land) {
  try { const v = await vorschlaege(begriff, sprache, land); return { treffer: v.filter(x => kommtVor(begriff, x)).length, beispiel: v.find(x => kommtVor(begriff, x)) || '' }; } catch { return null; }
}
// Höchstens 8 Punkte: Vorschläge beweisen, dass gesucht wird, aber nicht wie oft. 10 gibt es nur mit einer echten Suchzahl.
export const punkteAusNachfrage = n => (n ? (n.treffer >= 6 ? 8 : n.treffer >= 3 ? 7 : n.treffer >= 1 ? 5 : 2) : null);

// Echte Fragen, die Leute bei YouTube eintippen: Die Suchvorschläge zeigen nur, was oft gesucht wird.
// Kostet keine Punkte und braucht keinen Schlüssel (gelesen über r.jina.ai, höchstens etwa 20 Anfragen pro Minute).
import { leseSeite } from './suche.js';
import { kommtVor, normName } from './scout.js';

const ANFAENGE = {
  en: ['why do we', 'why do i always', 'why does my', 'why do cats', 'why do dogs', 'what happens if you', 'what happens when you', 'why is it that', 'why do people', 'why are', 'how do animals', 'why does time', 'what if the earth', 'why do airplanes', 'why does food'],
  de: ['warum müssen wir', 'warum ist', 'warum haben', 'warum machen katzen', 'warum machen hunde', 'was passiert wenn man', 'was passiert wenn', 'warum können', 'warum sind', 'wieso', 'wie können tiere', 'warum vergeht', 'was wäre wenn', 'warum fliegen', 'warum schmeckt'],
};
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
  const fragen = new Map(); for (const f of listen.flat()) if (f.split(' ').length >= 4) fragen.set(normName(f), f);
  melde(fragen.size ? `${fragen.size} echte Suchfragen gefunden.` : 'Suchfragen übersprungen: keine Antwort.');
  return [...fragen.values()].slice(0, 45);
}

// Wie viele Vorschläge passen zum Thema? null = nicht messbar, das ist etwas anderes als 0.
export async function messeNachfrage(begriff, sprache, land) {
  try { const v = await vorschlaege(begriff, sprache, land); return { treffer: v.filter(x => kommtVor(begriff, x)).length, beispiel: v.find(x => kommtVor(begriff, x)) || '' }; } catch { return null; }
}
// Höchstens 8 Punkte: Vorschläge beweisen, dass gesucht wird, aber nicht wie oft. 10 gibt es nur mit einer echten Suchzahl.
export const punkteAusNachfrage = n => (n ? (n.treffer >= 6 ? 8 : n.treffer >= 3 ? 7 : n.treffer >= 1 ? 5 : 2) : null);

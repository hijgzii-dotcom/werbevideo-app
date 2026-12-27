// Der Bot lernt vom Nutzer: gute Texte werden zum Vorbild, Kritik und eigene Änderungen kommen als Regel in den Auftrag.
// Alles bleibt auf dem Gerät. Was hier steht, geht nur an die KI, die ohnehin den Text schreibt.
import { stichworte } from './stellen.js';
import { wuensche, stilNeigung } from './gedaechtnis.js';
import { hauptStimmung } from './musikliste.js';

const ORT = 'wva.geschmack', LEER = { gut: [], schlecht: [], geaendert: [] };
export const ladeGeschmack = () => { try { return { ...LEER, ...JSON.parse(localStorage.getItem(ORT) || '{}') }; } catch { return { ...LEER }; } };
const sichere = g => { try { localStorage.setItem(ORT, JSON.stringify(g)); return true; } catch { return false; } };
export const vergissGeschmack = () => { try { localStorage.removeItem(ORT); localStorage.removeItem(SELBST); } catch { /* egal */ } };

// Was der Nutzer antippen kann, und was die KI daraus lernt. „bilder“ ändert keinen Text, sondern schaltet die Bildprüfung immer ein.
export const GRUENDE = {
  anfang: ['Anfang langweilig', 'Der Anfang war langweilig. Zeile 1 und 2 müssen etwas zeigen, das man nicht glaubt oder das weh tut.'],
  warum: ['Grund nicht verstanden', 'Der Grund war unklar. Sag ihn in einem Satz, den ein Achtjähriger versteht, und zeig ihn dann mit einem Ding aus dem Haushalt.'],
  witz: ['Nicht witzig', 'Es war nicht witzig. Bau zwei freche Antworten ein, die genau zu diesem Thema passen.'],
  sprache: ['Klingt komisch', 'Sätze klangen gestelzt. Schreib nur Sätze, die man wirklich zu einem Freund sagt.'],
  lang: ['Zu lang', 'Es war zu lang. Nimm die kleinste erlaubte Zahl an Zeilen und lass jede Wiederholung weg.'],
  bilder: ['Bilder passen nicht', ''],
  effekte: ['Zu viele Effekte', ''],
  musik: ['Musik passt nicht', ''],
};
const BUCHSTABE = { frage: 'Z', jammern: 'G' }, kennung = s => `${s.sprache}|${s.thema}`;
const zeilenVon = s => s.szenen.filter(x => x.text).map(x => [BUCHSTABE[x.stimme] || 'S', x.text.replace(/\s+/g, ' ').trim()]);

// Ein Video hat immer nur ein Urteil. Wer umentscheidet, ersetzt das alte.
export function merkeUrteil(skript, gut, gruende = []) {
  const g = ladeGeschmack(), id = kennung(skript), weg = l => l.filter(x => x.id !== id), eintrag = { id, thema: skript.thema, sprache: skript.sprache, stil: skript.stil, musik: skript.musik?.id, effekte: [...new Set((skript.effekte?.liste || []).filter(Boolean))] };
  return sichere({ ...g,
    gut: gut ? [{ ...eintrag, werbung: !!skript.werbung, zeilen: zeilenVon(skript) }, ...weg(g.gut)].slice(0, 12) : weg(g.gut),
    schlecht: gut ? weg(g.schlecht) : [{ ...eintrag, gruende: gruende.filter(x => GRUENDE[x]) }, ...weg(g.schlecht)].slice(0, 12) });
}
export const urteilZu = skript => { const g = ladeGeschmack(), id = kennung(skript), s = g.schlecht.find(x => x.id === id); return g.gut.some(x => x.id === id) ? { gut: true, gruende: [] } : s ? { gut: false, gruende: s.gruende } : null; };

// Hat der Nutzer einen Satz selbst umgeschrieben, zeigt das genau, was ihn gestört hat. Kleine Tippfehler zählen nicht.
const buchstaben = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
export function merkeAenderungen(paare, sprache) {
  const neu = paare.map(([vorher, nachher]) => ({ vorher: vorher.trim(), nachher: nachher.trim(), sprache })).filter(p => p.vorher && p.nachher && Math.abs(buchstaben(p.vorher).length - buchstaben(p.nachher).length) + stichworte(p.nachher).filter(w => !stichworte(p.vorher).includes(w)).length * 3 > 3);
  if (!neu.length) return; const g = ladeGeschmack();
  sichere({ ...g, geaendert: [...neu, ...g.geaendert.filter(a => !neu.some(n => n.vorher === a.vorher))].slice(0, 20) });
}

// Ein gelobter Text zu einem anderen Thema. Nur einer, sonst klingt bald jedes Video gleich; er wechselt mit dem Thema.
export function eigenesVorbild(thema, sprache) {
  const w = stichworte(thema), l = ladeGeschmack().gut.filter(x => x.sprache === sprache && !x.werbung && x.zeilen.length >= 10 && !stichworte(x.thema).some(y => w.includes(y)));
  return l.length ? l[[...thema].reduce((n, c) => n + c.codePointAt(0), 0) % l.length].zeilen.map(([wer, t]) => `${wer}: ${t}`).join('\n') : '';
}
export const eigeneSaetze = sprache => ladeGeschmack().gut.filter(x => x.sprache === sprache).flatMap(x => x.zeilen.map(z => z[1]));

// Welcher Stil kommt beim Nutzer an? Lob zählt voll, Kritik nur, wenn die Bilder gestört haben. Höchstens +-1.5, damit nie nur noch ein Stil übrig bleibt.
export const stilBonus = stil => { const g = ladeGeschmack(), n = g.gut.filter(x => x.stil === stil).length * 0.5 - g.schlecht.filter(x => x.stil === stil && x.gruende.includes('bilder')).length; return Math.max(-1.5, Math.min(1.5, n)) + stilNeigung(stil); };

// Kritik zählt nur, solange sie aktuell ist: die letzten 6 Urteile. Was danach gelobt wurde, drängt alte Kritik hinaus.
const letzteKritik = () => { const z = {}; for (const s of ladeGeschmack().schlecht.slice(0, 6)) for (const x of s.gruende) z[x] = (z[x] || 0) + 1; return z; };
// Effekte aus gelobten Videos kommen eher wieder. Zweimal „Zu viele Effekte“ zuletzt heißt: sparsamer, „Zu viele Effekte“ einmal trifft nur die benutzten.
export function effektUrteil() {
  const g = ladeGeschmack(), arten = {}, plus = (l, n) => { for (const x of l) for (const e of x.effekte || []) arten[e] = Math.max(-0.9, Math.min(0.9, (arten[e] || 0) + n)); };
  const klage = g.schlecht.slice(0, 4).filter(x => x.gruende.includes('effekte')); plus(g.gut.slice(0, 6), 0.2); plus(klage, -0.45); return { arten, zuViel: klage.length > 0 };
}
// Lob für ein Video macht seine Musik etwas wahrscheinlicher. „Musik passt nicht“ sperrt das Stück fast und bremst die ganze Stimmung ein wenig.
export function musikUrteil() {
  const g = ladeGeschmack(), stueck = {}, art = {}, plus = (id, a, b) => { if (!id) return; stueck[id] = (stueck[id] || 0) + a; const s = hauptStimmung(id); art[s] = Math.max(-0.9, Math.min(0.6, (art[s] || 0) + b)); };
  for (const x of g.gut.slice(0, 8)) plus(x.musik, 0.3, 0.12); for (const x of g.schlecht) if (x.gruende.includes('musik')) plus(x.musik, -2.5, -0.3); return { stueck, art };
}
export const bilderGestoert = () => !!letzteKritik().bilder;
// Der Bot lernt auch aus den Noten seines eigenen Chef-Prüfers: Was in den letzten Videos immer wieder schwach war, steht beim nächsten im Auftrag.
const SELBST = 'wva.selbst', SCHWACH = { anfang: GRUENDE.anfang[1], verstanden: GRUENDE.warum[1], spass: GRUENDE.witz[1], ende: 'Auf die Schlussfrage wollte niemand antworten. Frag etwas, bei dem sich zwei Freunde streiten.' };
const eigeneNoten = () => { try { const v = JSON.parse(localStorage.getItem(SELBST)); return Array.isArray(v) ? v : []; } catch { return []; } };
export const merkeNoten = noten => { try { localStorage.setItem(SELBST, JSON.stringify([noten, ...eigeneNoten()].slice(0, 6))); } catch { /* voller Speicher */ } };
export function eigeneSchwaeche() {
  const l = eigeneNoten(), schnitt = Object.keys(SCHWACH).map(k => { const n = l.map(x => x?.[k]).filter(Number.isFinite); return [k, n.length >= 3 ? n.reduce((a, b) => a + b, 0) / n.length : 10]; }).sort((a, b) => a[1] - b[1])[0];
  return schnitt[1] < 6.5 ? schnitt[0] : null; // nur die größte Schwäche, sonst schreibt die KI wieder alles auf einmal um
}
export function gelernt(sprache) {
  const kritik = Object.entries(letzteKritik()).filter(([x]) => GRUENDE[x][1]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([x]) => `- ${GRUENDE[x][1]}`), selbst = SCHWACH[eigeneSchwaeche()];
  if (selbst && !kritik.includes(`- ${selbst}`)) kritik.push(`- ${selbst}`);
  const eigene = ladeGeschmack().geaendert.filter(a => a.sprache === sprache).slice(0, 4).map(a => `- Statt "${a.vorher}" wollte er: "${a.nachher}"`);
  return wuensche() + (kritik.length + eigene.length ? `DAS HAT DEN AUFTRAGGEBER BEI FRÜHEREN VIDEOS GESTÖRT (andere Themen, mach es diesmal besser):\n${[...kritik, ...eigene].join('\n')}\n` : '');
}

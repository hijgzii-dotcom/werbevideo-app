// Der Autopilot: Ein Tipp, und der Bot entscheidet alles selbst. Welche Art Video ist dran, welches Thema, ist der Text gut genug?
// Reicht die Note nicht, nimmt er ein anderes Thema. Gibt er nichts frei, sagt er ehrlich, warum.
import { stichworte } from './stellen.js';
import { themenNeigung } from './gedaechtnis.js';
import { aehnlich } from './sinn.js';
import { bewerteSkript } from './chef.js';
import { vielFrei } from './ki.js';
import { bewerteThema } from './themen.js';

export const GUT = 70, NOTFALL = 55; // ab GUT gibt der Bot frei, ab NOTFALL nimmt er den besten Versuch und sagt dazu, was schwach ist
const PECH = 'wva.pech', ALTER = 7 * 864e5;
const lies = () => { try { const v = JSON.parse(localStorage.getItem(PECH)); return Array.isArray(v) ? v.filter(x => Date.now() - x.zeit < ALTER) : []; } catch { return []; } };
export const ladePech = () => lies().map(x => x.thema);
const merkePech = thema => { try { localStorage.setItem(PECH, JSON.stringify([{ thema, zeit: Date.now() }, ...lies().filter(x => x.thema !== thema)].slice(0, 30))); } catch { /* voller Speicher: dann versucht er es vielleicht noch einmal */ } };

// Zwei von vier Videos erklären etwas, dazwischen eine Geschichte und eine Rede. Sonst sieht der Kanal nach fünf Videos gleich aus.
export function naechsteArt(logbuch, mitSuche = true) {
  const arten = logbuch.filter(l => l.art === 'thema').slice(0, 4).map(l => (l.videoart === 'wahr' ? 'erklaerung' : l.videoart === 'film' ? 'geschichte' : l.videoart || 'erklaerung')); // neueste zuerst
  // Geschichten wechseln sich ab: einmal als Zeichentrick mit Figuren, einmal als Du-Geschichte in Schrift
  const erzaehl = logbuch.find(l => l.art === 'thema' && ['film', 'geschichte'].includes(l.videoart))?.videoart === 'film' ? 'geschichte' : 'film';
  if (!mitSuche) return arten[0] === 'geschichte' ? 'motivation' : erzaehl; // ohne Suche kann der Bot nichts nachprüfen
  if (arten[0] !== 'erklaerung') return 'erklaerung'; // auch beim allerersten Video
  return arten.find(a => a !== 'erklaerung') === 'geschichte' ? 'motivation' : erzaehl;
}

const GEBIETE = { tier: /\b(dogs?|cats?|birds?|fish|animals?|insects?|mosquito\w*|bees?|whales?|sharks?|hunde?|katzen?|vögel|tiere?|mücken?|bienen?)\b/i, essen: /\b(food|eat\w*|cook\w*|bread|cheese|coffee|fruit|ice cream|onions?|essen|kochen|brot|käse|kaffee|obst|zwiebeln?)\b/i, koerper: /\b(body|brain|skin|eyes?|sleep\w*|yawn\w*|hair|voice|memory|körper|gehirn|haut|augen?|schlaf\w*|gähn\w*|haare?|stimme)\b/i, technik: /\b(phones?|batter\w*|planes?|cars?|wi-?fi|screens?|internet|handys?|akkus?|flugzeuge?|autos?|bildschirm\w*)\b/i, natur: /\b(ocean|sea|sky|rain|snow|clouds?|moon|sun|stars?|space|water|meer|himmel|regen|schnee|wolken?|mond|sonne|sterne?|weltall|wasser)\b/i };
export const gebiet = t => Object.keys(GEBIETE).find(k => GEBIETE[k].test(t)) || '';
// Sortiert die Ideen so, wie der Bot sie nehmen würde. Nicht nur nach Punkten: Fast dasselbe Thema oder dreimal Tiere hintereinander langweilt.
export function sortiereThemen(ideen, logbuch, pech = []) {
  const frueher = logbuch.filter(l => l.art === 'thema').slice(0, 30), letzte = frueher.slice(0, 2).map(l => gebiet(l.name)).filter(Boolean), weg = new Set(pech);
  const gleich = (a, b) => { const x = stichworte(a), y = stichworte(b), n = x.filter(w => y.includes(w)).length; return n / Math.max(1, Math.min(x.length, y.length)); };
  return ideen.filter(i => i?.thema && !weg.has(i.thema) && !frueher.some(l => l.name === i.thema) && themenNeigung(i.thema) >= 0).map(i => { // was der Nutzer nicht will, kommt nie
    const p = i.punkte ?? bewerteThema(i).punkte, nah = Math.max(0, ...frueher.map(l => gleich(i.thema, l.name))), g = gebiet(`${i.thema} ${i.suchbegriff || ''}`);
    const abzug = (nah >= 0.6 ? 30 : nah >= 0.4 ? 12 : 0) + 8 * letzte.filter(x => x === g).length;
    return { ...i, punkte: p, abzug, wahl: Math.round(p - abzug + 10 * themenNeigung(i.thema)) };
  }).sort((a, b) => b.wahl - a.wahl);
}

// „Why do cats purr“ und „The secret behind why kittens purr“ sind dasselbe Video, auch wenn kaum ein Wort gleich ist. Das Satz-Netz merkt es.
async function nachSinn(ideen, logbuch, einstellungen) {
  if (einstellungen.videoSprache === 'de') return ideen; // das Netz kann nur Englisch
  const oben = ideen.slice(0, 12), nah = await aehnlich(oben.map(i => i.thema), logbuch.filter(l => l.art === 'thema').slice(0, 40).map(l => l.name));
  return [...oben.map((i, k) => { const plus = nah[k] >= 0.78 ? 30 : nah[k] >= 0.62 ? 12 : 0, abzug = Math.max(i.abzug, plus); return { ...i, abzug, wahl: i.wahl + i.abzug - abzug }; }), ...ideen.slice(12)].sort((a, b) => b.wahl - a.wahl);
}

// Kein neuer Versuch hilft, wenn das Limit leer ist, der Schlüssel falsch ist oder das Internet fehlt.
const AUSSICHTSLOS = /Gratis-Limit|Schlüssel|keine Verbindung|Kein KI|verlangt Guthaben/i;

// schreibe(vorgabe, melde) liefert ein Drehbuch, sucheThemen(melde) die Ideen von heute. Beides kommt von außen, damit man es testen kann.
// Gibt { skript, thema, note, frei, bericht } zurück.
export async function autopilot({ einstellungen, logbuch, schreibe, sucheThemen, melde = () => {}, abbruch = () => false }) {
  const bericht = [], sag = t => { bericht.push(t); melde(t); }, mitSuche = !!(einstellungen.schluessel.firecrawl || einstellungen.schluessel.jina), art = naechsteArt(logbuch, mitSuche), versuche = [];
  const NAME = { erklaerung: 'ein Erklärvideo', geschichte: 'eine erfundene Du-Geschichte', film: 'eine Zeichentrick-Geschichte mit Figuren', motivation: 'eine Motivationsrede' };
  const probiere = async vorgabe => {
    try {
      const skript = await schreibe(vorgabe, melde), urteil = bewerteSkript(skript); versuche.push({ skript, thema: vorgabe, ...urteil });
      sag(`Note für ${skript.thema ? `„${skript.thema}“` : 'den Text'}: ${urteil.note} von 100${[...urteil.sperre, ...urteil.gruende].length ? ` (${[...urteil.sperre, ...urteil.gruende].slice(0, 3).join('; ')})` : ''}.`);
      return urteil.note >= GUT && !urteil.sperre.length;
    } catch (e) {
      if (AUSSICHTSLOS.test(e.message)) { if (versuche.length) { sag(`Kein weiterer Versuch möglich: ${e.message}`); return 'stopp'; } throw e; }
      if (vorgabe.thema) merkePech(vorgabe.thema); sag(`${vorgabe.thema ? `„${vorgabe.thema}“` : 'Der Text'} geht nicht: ${e.message}`); return false;
    }
  };
  sag(`Dran ist ${NAME[art]}, damit der Kanal abwechslungsreich bleibt.`);
  let fertig = false, nr = 0;
  if (art === 'erklaerung') {
    let roh = []; try { roh = await sucheThemen(melde); } catch (e) { if (abbruch()) return null; sag(`Die Themensuche ging nicht: ${e.message}`); }
    const ideen = await nachSinn(sortiereThemen(roh, logbuch, ladePech()), logbuch, einstellungen), hoechstens = vielFrei(einstellungen) ? 3 : 2;
    if (!ideen.length) sag('Heute ist kein neues Thema übrig.');
    for (const i of ideen.slice(0, hoechstens)) {
      if (abbruch()) return null;
      sag(`${nr++ ? 'Nächstes Thema' : 'Bestes Thema'}: „${i.thema}“ (${i.punkte} Punkte${i.abzug ? `, ${i.abzug} Abzug, weil es einem früheren Video ähnelt` : ''}${themenNeigung(i.thema) > 0 ? ', passt zu dem, was du magst' : ''}).`);
      fertig = await probiere({ ...i, nurMitGrund: true }); if (fertig) break;
      const v = versuche.at(-1); if (v?.thema.thema === i.thema && v.skript.geprueft) merkePech(i.thema); // eine ausgefallene Prüfung ist nicht die Schuld vom Thema
    }
  } else for (let n = 0; n < 2 && !fertig; n++) { if (abbruch()) return null; fertig = await probiere({ art, thema: '' }); }
  if (abbruch()) return null;
  const bester = () => [...versuche].sort((a, b) => !!a.sperre.length - !!b.sperre.length || b.note - a.note)[0];
  // Kein Erklärvideo war gut genug: Eine Geschichte braucht keine Quellen, damit steht heute trotzdem ein ehrliches Video da.
  if (!fertig && art === 'erklaerung' && !(bester() && !bester().sperre.length && bester().note >= NOTFALL)) { sag('Kein Erklärvideo war gut genug, darum schreibt der Bot heute eine Geschichte.'); await probiere({ art: 'film', thema: '' }); }
  const b = bester(); if (!b) throw new Error('Der Bot hat heute kein Video geschafft, das er selbst posten würde. Such neue Themen oder versuch es später noch einmal.');
  const frei = b.note >= GUT && !b.sperre.length;
  sag(frei ? `Freigegeben mit ${b.note} von 100.` : `Nicht freigegeben (${b.note} von 100): ${[...b.sperre, ...b.gruende].slice(0, 3).join('; ')}. Schau es dir an, bevor du es postest.`);
  return { skript: b.skript, thema: b.thema, note: b.note, frei, bericht };
}

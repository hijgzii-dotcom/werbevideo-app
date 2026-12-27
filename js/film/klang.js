// Geräusche im Figurenfilm: Der Ort klingt leise an, wenn er neu ist. Dazu klingt, was man sieht: Schritte, Türen, Papier, Glas, Gefühle.
const ORTE = { cafe: 'geschirr', strasse: 'stadt', vorort: 'vogel', park: 'vogel', wald: 'vogel', strand: 'meer', meer: 'meer', hafen: 'meer', zug: 'zug', auto: 'motor', flugzeug: 'flugzeug', keller: 'tropfen', labor: 'blubbern', buehne: 'applaus', dorf: 'huhn', friedhof: 'wind', weltall: 'raumklang', werkstatt: 'hammer', bauernhof: 'kuh', baustelle: 'hammer', dach: 'wind', schule: 'klingel', krankenhaus: 'pieps', laden: 'ladenglocke', aufzug: 'ding', bank: 'kasse', gefaengnis: 'kette', gericht: 'hammer', kueche: 'brutzeln', bad: 'tropfen' }, NACHTS = new Set(['wald', 'park', 'vorort', 'dorf', 'bauernhof', 'friedhof']);
const POSEN = { geht: 'schritte', rennt: 'schritte', schleicht: 'knarren', klopft: 'klopfen', oeffnet: 'tueroffen', schiebt: 'rollen', tippt: 'tippen', schreibt: 'stift', liest: 'blatt', trinkt: 'schluck', isst: 'kauen', telefon: 'telefon', jubelt: 'jubel', faellt: 'pfeiferunter', putzt: 'schrubben', tanzt: 'trommel', gibt: 'papier', streitet: 'knurren' };
const GEFUEHLE = { schock: 'schreck', lacht: 'lachen', weint: 'weinen', angst: 'atem', schlaeft: 'schnarchen', muede: 'gaehnen', verliebt: 'herz', geruehrt: 'glanz' };
const DINGE = { brief: 'papier', zettel: 'papier', zeitung: 'papier', karte: 'papier', rechnung: 'papier', kalender: 'blatt', buch: 'buch', heft: 'blatt', handy: 'nachricht', telefon: 'telefonalt', schluessel: 'schluessel', geld: 'scheine', muenze: 'muenze', koffer: 'schlossauf', paket: 'karton', geschenk: 'papier', tasse: 'giessen', flasche: 'korken', wasser: 'giessen', pille: 'pillen', gift: 'blubbern', ring: 'glitzer', uhr: 'ticken', wecker: 'wecker', kamera: 'kamera', taschenlampe: 'schalter', kerze: 'feuer', tasche: 'zippan', computer: 'tippen', radio: 'funk', kiste: 'knarren', tuer: 'tueroffen', auge: 'blase', krone: 'fanfare', pokal: 'applaus', schwert: 'schwert', knochen: 'holz', rakete: 'rakete', gold: 'muenzen', mikrofon: 'jubel', gitarre: 'gitarre', hund: 'hund', katze: 'katze', vogel: 'vogel', maus: 'maus', kuh: 'kuh', messer: 'messer', hammer: 'hammer', lampe: 'schalter', ball: 'ball' };

export function planeFilmklang(plan) {
  const liste = []; let ort = null, letztesGefuehl = -9, nr = -1;
  for (const k of plan.schuesse) {
    const f = k.film, erster = k.start === k.s.start; nr = plan.szenen.indexOf(k.s); const lege = (n, t, laut, mehr = {}) => n && t < plan.dauer - 0.05 && liste.push({ k: n, t: Math.max(0, t), laut, art: 'bild', nr, bild: n, ...mehr }); if (!erster) continue;
    if (k.wischt && k.nr % 2) lege('wusch2', k.start + 0.05, 0.35, { art: 'bewegung' });
    if (f.ort !== ort && k.blick !== 'detail' && k.blick !== 'karte') { const n = f.zeit === 'regen' ? 'regen' : f.zeit === 'nacht' && NACHTS.has(f.ort) ? 'grillen' : ORTE[f.ort]; lege(n, k.start + 0.1, 0.32, { bis: k.start + Math.min(2.6, k.ende - k.start), art: 'ort' }); ort = f.ort; }
    if (f.sturz) { lege('knarren', k.start + 0.05, 0.6, { bis: k.start + 0.75 }); lege('explosion', k.start + 0.77, 0.6, { bis: k.start + 2 }); lege('holz', k.start + 0.8, 0.9); }
    if (f.klang) lege(f.klang, k.start + 0.3, 0.7, { bis: k.ende });
    else if (k.blick === 'detail') { const t = k.start + 0.15; if (f.kaputt === 'dann') lege('glasbruch', k.start + (f.faellt ? 0.45 : 0.55), 0.9); else lege(f.klingelt ? 'telefon' : DINGE[f.ding], t, 0.6, { bis: k.ende }); if (f.faellt && f.kaputt !== 'dann') lege('hieb5', k.start + 0.45, 0.6); }
    else if (k.blick === 'karte') lege('strichzug', k.start + 0.3, 0.45, { bis: k.ende - 0.3 });
    else {
      const l = k.leute.find(x => x.wer === f.auf) || k.leute.find(x => POSEN[x.pose] || x.kommt || x.geht) || k.leute[0]; const p = l && (l.kommt || l.geht ? 'schritte' : POSEN[l.pose]);
      if (p) lege(p, k.start + (l.geht ? (k.ende - k.start) * 0.35 : 0.1), p === 'schritte' ? 0.5 : 0.6, { bis: l.kommt ? k.start + 1.15 : k.ende });
      const g = k.leute.map(x => [x.dann?.gefuehl && GEFUEHLE[x.dann.gefuehl] ? x.dann.gefuehl : x.gefuehl, x.dann?.gefuehl ? k.s.start + (x.dann.ab ?? 0.5) * (k.s.ende - k.s.start) : k.start + 0.2]).find(([n]) => GEFUEHLE[n]); if (g && g[1] - letztesGefuehl > 5) { letztesGefuehl = g[1]; lege(GEFUEHLE[g[0]], g[1], 0.5, { bis: k.ende }); }
    }
    if (f.zeitText) lege('ticken', k.start + 0.1, 0.45, { bis: Math.min(k.ende, k.start + 1.8) }); if (f.schildText) lege('hieb5', k.start + 0.2, 0.6); if (f.effekt === 'frage') lege('frageton', k.start + 0.3, 0.4); if (f.effekt === 'strahlen') lege('funkeln', k.start + 0.1, 0.5); if (f.effekt === 'schreck') lege('hieb2', k.start + 0.02, 0.6);
  }
  return liste.sort((a, b) => a.t - b.t);
}

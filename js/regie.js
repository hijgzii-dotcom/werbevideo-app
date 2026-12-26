// Regie für den Stil „Power": Aus einzelnen Bildern wird eine kleine Geschichte. Die Hauptfigur ist fast immer zu sehen, bleibt an einem Ort,
// hat mit den Dingen zu tun, von denen der Satz spricht, und die Kamera wechselt zwischen Totale und Nahaufnahme.
import { ORT_NAMEN, ortAus } from './orte.js';
import { wer, alsRolle } from './leute.js';
import { TIER_ORT, ESSEN, GETRAENK } from './verstehen.js';
import { haltung } from './bildwoerter.js';
import { BREIT } from './taten.js';

// Dinge, die im Körper sitzen: Dafür öffnet sich ein Blick nach innen mit Beschriftung.
const INNEN = {
  '🧠': ['YOUR BRAIN', 'DEIN GEHIRN'], '🫀': ['YOUR HEART', 'DEIN HERZ'], '❤️': ['YOUR HEART', 'DEIN HERZ'], '🫁': ['YOUR LUNGS', 'DEINE LUNGE'], '🦴': ['YOUR BONES', 'DEINE KNOCHEN'],
  '🦠': ['GERMS', 'KEIME'], '🧬': ['YOUR DNA', 'DEINE DNA'], '🩸': ['YOUR BLOOD', 'DEIN BLUT'],
};
// Diese Dinge passen in eine Hand.
const IN_DIE_HAND = new Set(['📱', '🔑', '☕', '🍎', '🍌', '🍕', '🍔', '🍫', '🍪', '🥛', '🥤', '🍿', '🍦', '✏️', '🖊️', '📖', '🪥', '🔦', '💊', '🪙', '✂️', '🔨', '🎁', '👓', '🧦', '🍋', '🧅', '🥕', '🌶️', '🧊', '📝', '🎈']);
// Symbole mit voller, ruhiger Fläche bekommen Augen und Mund und spielen mit.
export const LEBT = new Set(['🧠', '🫀', '❤️', '🦠', '🍋', '🍎', '🍅', '🥔', '🌞', '🌕', '🎈', '🦷', '🍊', '🥚', '🍞', '☁️', '🩸']);
// Diese Handlungen gehören fest an einen Ort, wenn der Text keinen nennt.
const HEIM = { kocht: 'kueche', schneidet: 'kueche', putzt: 'bad', duscht: 'bad', kauft: 'laden', stemmt: 'gym', schwimmt: 'strand', giesst: 'garten', graebt: 'garten', radelt: 'park' };
const ZU_ZWEIT = new Set(['umarmt', 'streitet', 'gibt', 'kaempft']);
// Wo ein normaler Pulli komisch wäre, trägt die Person das Richtige.
const MODERN = new Set(['strasse', 'park', 'laden', 'buero', 'auto', 'gym', 'bahn', 'flugzeug', 'kino', 'wohnzimmer', 'kueche', 'flur', 'bad', 'schule', 'restaurant']);
const STOFFE = [['#8a6242', '#66452c'], ['#6f7f4f', '#525f38'], ['#8c3f34', '#672a22'], ['#5d6f86', '#435266'], ['#b08a4a', '#86662f']];
// Leute ohne Beruf bekommen Leinen und Wolle statt Kapuzenpulli
const altmodisch = p => { if (!p || p.rolle && !['freund', 'oma', 'opa', 'kind', 'mutter', 'vater', 'lehrer', 'dieb', 'musiker'].includes(p.rolle)) return p; const [oben, oben2] = STOFFE[parseInt(p.haut.slice(3, 5), 16) % STOFFE.length], { hut, hutfarbe, brille, ...rest } = p; return { ...rest, jacke: 'hemd', oben, oben2, hose: '#4a3a2c', schuh: '#3a2a1e' }; };
const passendZum = (ort, p) => (ort === 'weltall' ? { ...p, hut: 'astronaut', jacke: 'raumanzug', oben: '#f4f7fa', oben2: '#9fb0c2', hose: '#f4f7fa', schuh: '#9fb0c2' } : ort === 'unterwasser' ? { ...p, hut: 'astronaut' } : p);
// Das Symbol zeigt dasselbe wie die Handlung, dann reicht die Handlung.
const DOPPELT = { gaehnt: '🥱', niest: '🤧', lacht: '😂', putzt: '🪥', liest: '📖', telefoniert: '📞', friert: '🥶', schwitzt: '🥵', weint: '😢', sucht: '🔍', handy: '💬' };
const TAUSCH = { zeigt: ['erklaert', 'steht'], steht: ['erklaert', 'zuckt'], jubelt: ['daumen', 'erklaert'], denkt: ['zuckt', 'steht'], erklaert: ['zeigt', 'steht'] };
const DRINNEN = new Set(['flur', 'kueche', 'schlafzimmer', 'wohnzimmer', 'bad', 'buero', 'schule', 'laden', 'restaurant', 'gym', 'arzt', 'labor', 'kino', 'bahn', 'flugzeug', 'schiff']); // hier versteckt man sich hinter Kisten, nicht hinter einem Busch
const NAH = new Set(['erschrickt', 'denkt', 'muede', 'steht', 'zeigt', 'gaehnt', 'weint', 'lacht', 'lauscht', 'schmerz', 'krank', 'verliebt', 'ekelt', 'hofft', 'verneint']), START = ['wohnzimmer', 'kueche', 'strasse', 'park'];

const ADEL = /\b(kings?|queens?|princ\w+|emperors?|royal\w*|monarch\w*|majesty|crown\w*|throne|palace|castle|louis|napoleon|tsar|sultan|knights?|könig\w*|kaiser\w*|prinz\w*|krone|thron|palast|schloss|burg|adel\w*|ritter)\b/i;
const FRAU = /\b(girls?|wom[ae]n|she|lady|ladies|wife|sister|girlfriend|frau|frauen|mädchen|schwester|freundin|nachbarin|kollegin)\b/i, MANN = /\b(man|men|guys?|boys?|he|husband|brother|boyfriend|mann|männer|junge|bruder|typ)\b/i, FRAUENHAAR = new Set(['dutt', 'lang', 'bob', 'zopf', 'tuch']);
const ALT_FRAU = /\b(old|elderly) (wom[ae]n|lady)\b|\b(alte[nr]?|ältere[nr]?) (frau|dame)\b/i, ALT_MANN = /\b(old|elderly) (man|guy|gentleman)\b|\b(alte[nr]?|ältere[nr]?) (mann|herr)\b/i;
const NEU = /\b(another|a|an|one|some|ein|eine|einen|andere[rns]?|noch) (\w+ )?(girl|woman|man|guy|boy|lady|stranger|frau|mann|mädchen|junge|typ|dame|fremde[rn]?)\b/i;
const ENTPUPPT = /^\W*(then |and |but |und |aber |da )?(it|he|she|that|es|er|sie|das) (is|was|ist|war)\b.*\b(your|the|my|dein\w*|der|die|das)\b/i;
// Verteilt die Rollen einmal für das ganze Video: Dieselbe Person sieht immer gleich aus, und keiner hat das Gesicht der Hauptfigur oder eines anderen.
function besetzung(saat) {
  const cast = new Map(), letzte = {}, vergeben = new Set([wer(saat).haut, wer(saat, true).haut]); let zuletzt = null;
  return (rolle, text, danach = '') => {
    if (rolle === 'freund') rolle = ALT_FRAU.test(text) ? 'oma' : ALT_MANN.test(text) ? 'opa' : rolle;
    let f = FRAU.test(text), m = MANN.test(text); const gen = f ? 'w' : 'm'; if (rolle !== 'freund' && f === m) { f = /^\W*(she|her|sie|ihre?)\b/i.test(danach); m = /^\W*(he|his|er|seine?)\b/i.test(danach); } // „Your boss … He says“: dann ist der Chef ein Mann
    const art = rolle === 'freund' && f !== m ? `freund ${f ? 'w' : 'm'}` : rolle;
    if (!cast.has(art) && zuletzt?.fremd && zuletzt.art !== art && ENTPUPPT.test(text)) cast.set(art, zuletzt.person); // „It is your old teacher": Die alte Frau von eben bleibt, wie sie ist
    if (rolle === 'freund' && f !== m && letzte[gen] && !NEU.test(text)) { zuletzt = letzte[gen]; return zuletzt.person; } // „the woman“, „she“: Das ist die Frau, die schon da war
    if (!cast.has(art)) {
      let p = null; for (let n = 0; n < 20 && !p; n++) { const q = alsRolle(rolle, saat + n); if (!q) return null; if ((n >= 10 || !vergeben.has(q.haut)) && (f === m || ['oma', 'opa'].includes(rolle) || FRAUENHAAR.has(q.frisur) === f)) p = q; }
      cast.set(art, p || alsRolle(rolle, saat)); vergeben.add(cast.get(art).haut);
    }
    zuletzt = { art, person: cast.get(art), fremd: ['freund', 'oma', 'opa'].includes(rolle) }; if (zuletzt.fremd && (f !== m || rolle !== 'freund')) letzte[rolle === 'oma' ? 'w' : rolle === 'opa' ? 'm' : gen] = zuletzt; return zuletzt.person;
  };
}

const gruppe = (rolle, saat, text) => { const alle = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => alsRolle(rolle, saat + 1 + n * 3)), frauen = rolle === 'freund' && FRAU.test(text) && !MANN.test(text) ? alle.filter(p => FRAUENHAAR.has(p.frisur)) : alle; return frauen.slice(0, 5); };

export function fuehreRegie(plan) {
  const sz = plan.szenen, saat = plan.saat, satz = s => s.woerter.map(w => w.wort).join(' '), sprache = sz.find(s => s.bild?.sprache)?.bild.sprache === 'de' ? 'de' : 'en', de = +(sprache === 'de');
  const adel = ADEL.test(sz.map(satz).join(' '));
  sz.forEach(s => { // Die KI nimmt gern den König aus dem Beispiel, auch wenn keiner vorkommt
    if (!adel && /^koenig/.test(s.bild?.rolle || '')) { const { ort, ...rest } = s.bild; s.bild = { ...rest, rolle: 'freund', ...(ort && ort !== 'burg' ? { ort } : {}) }; }
    if (s.bild?.pose === 'schmerz' && /\b(itch|juck)/i.test(satz(s))) s.bild = { ...s.bild, pose: 'kratzt' };
  });
  // Spielt der Text vor 1860, stehen die Leute im alten Dorf und tragen einfache alte Kleidung
  const jahr = Math.min(...sz.flatMap(s => [s.bild?.jahr, ...(satz(s).match(/\b1[0-8]\d\d\b/g) || [])]).map(Number).filter(j => j > 999), 9999), frueher = plan.frueher = jahr < 1860, alt = o => (frueher && MODERN.has(o) ? 'dorf' : o);
  const genannt = s => (ORT_NAMEN.includes(s.bild?.ort) ? s.bild.ort : ortAus(satz(s))), echte = sz.map(genannt).map(o => (o === 'kopf' ? null : alt(o)));
  sz.forEach((s, i) => { if (s.bild?.art === 'tier' && !echte[i]) echte[i] = TIER_ORT[s.bild.icon] || null; });
  sz.forEach((s, i) => { // Sagt der Satz, was die Person tut, dann tut sie es auch
    const b = s.bild; if (!b || !['figur', 'icon'].includes(b.art) || b.nein || b.art === 'icon' && b.pose || s.stimme === 'frage') return;
    const tut = b.art === 'icon' ? haltung(satz(s), sprache) : b.pose;
    if (b.art === 'icon' && (BREIT.has(tut) || DOPPELT[tut] === b.icon)) s.bild = { art: 'figur', pose: tut, staerke: 2, ort: b.ort, ...(tut === 'isst' && ESSEN.test(b.icon) || tut === 'trinkt' && GETRAENK.test(b.icon) ? { haelt: b.icon } : {}) };
    if (s.bild.pose === 'isst' && !s.bild.haelt) s.bild = { ...s.bild, haelt: ESSEN.test(b.icon || '') ? b.icon : '🍪' };
    if (s.stimme === 'leise' && ['zeigt', 'steht', 'schreit'].includes(s.bild.pose)) s.bild = { ...s.bild, pose: 'fluestert' };
    if (HEIM[s.bild.pose] && (!echte[i] || s.bild.pose === 'kauft')) echte[i] = HEIM[s.bild.pose];
  });
  const besetze = besetzung(saat); let ort = echte.slice(0, 3).find(Boolean) || (frueher ? 'dorf' : START[saat % START.length]), letzteNah = -9, reihe = 0, tiere = 0;
  sz.forEach((s, i) => {
    if (echte[i]) ort = alt(echte[i]); else if (frueher && ['labor', 'arzt'].includes(ort)) ort = 'dorf'; // nach den Forschern geht es zurück in die alte Zeit
    const b = s.bild; if (!b) return;
    const an = p => { const q = passendZum(ort, frueher ? altmodisch(p) : p); return q && DRINNEN.has(ort) ? { ...q, drinnen: true } : q; }, person = an(b.rolle && b.art === 'figur' ? besetze(b.rolle, satz(s), sz[i + 1] ? satz(sz[i + 1]) : '') : wer(saat)), zuschauer = an(wer(saat, true));
    if (b.art === 'tier' && b.rolle) { s.bild = { ...b, ort, person: an(besetze(b.rolle, satz(s), sz[i + 1] ? satz(sz[i + 1]) : '') || wer(saat)) }; return; }
    if (b.art === 'tier') { // Bei mehreren Tierszenen wechseln Richtung, Abstand und Begleitung, sonst sieht jede gleich aus
      const k = tiere++ % 4, ruhig = !['laeuft', 'springt', 'faellt', 'fliegt'].includes(b.tut); s.bild = { ...b, ort, spiegel: k % 2 === 1, gross: k === 2 && ruhig && !b.dazu, ...(k === 3 && !b.dazu && ort !== 'unterwasser' ? { person, pose: 'wundert' } : {}) }; return;
    }
    if (b.art === 'gruppe') { s.bild = { ...b, ort, leute: gruppe(b.rolle, saat, satz(s)).map((p, n) => an(p || wer(saat + 2 + n))) }; return; }
    if (b.art === 'gedanke') { s.bild = { ...b, person, ort: ort === 'auto' ? null : ort }; return; }
    if (!['figur', 'icon'].includes(b.art)) return;
    if (s.stimme === 'frage' && b.art === 'figur') { s.bild = { ...b, person: zuschauer, partner: person, ort }; return; } // zwei Personen reden miteinander
    if (b.art === 'figur' && ZU_ZWEIT.has(b.pose)) { s.bild = { ...b, person, zweite: b.mit ? an(besetze(b.mit, satz(s))) : zuschauer, ort }; return; }
    if (b.art === 'figur') {
      const nah = NAH.has(b.pose) && !b.haelt && i - letzteNah > 2 && i > 0; if (nah) letzteNah = i;
      s.bild = { ...b, person, ort: b.ort === 'kopf' ? 'kopf' : ort, nah }; return;
    }
    if (s.stimme === 'jammern' || s.stimme === 'frage') { s.bild = { art: 'figur', pose: s.stimme === 'frage' ? 'wundert' : 'denkt', staerke: 2, ort, person: s.stimme === 'frage' ? zuschauer : person, ...(s.stimme === 'frage' ? { partner: person } : {}) }; return; } // zur Sprechblase gehört immer jemand, der spricht
    if (b.icon === '📲' || b.icon === '📱' && i >= sz.length - 2) { s.bild = { art: 'figur', pose: 'handy', person, partner: zuschauer, ort, staerke: 2 }; return; } // zeigt es einem Freund
    if (b.nein) { s.bild = { ...b, ort: null }; return; }
    if (ort === 'auto' && b.icon === '🚗') { s.bild = { art: 'figur', pose: 'steht', person, ort, staerke: 2 }; return; } // sie sitzt schon drin
    if (INNEN[b.icon]) { s.bild = { ...b, art: 'innen', person, ort: null, schild: INNEN[b.icon][de] }; return; }
    if (++reihe % 5 === 0) { s.bild = { ...b, ort: null }; return; } // ab und zu das Ding allein und riesig
    const pose = b.pose || haltung(satz(s), sprache);
    if (IN_DIE_HAND.has(b.icon) && (!pose || pose === 'steht') && !b.icons?.length) { s.bild = { art: 'figur', pose: 'haelt', haelt: b.icon, gross: true, staerke: 2, person, ort }; return; }
    const ruft = /!\W*$/.test(satz(s));
    s.bild = { ...b, art: 'mit', person, ort, pose: pose && !['schlaeft', 'rennt', 'geht'].includes(pose) ? pose : ruft ? ['jubelt', 'erschrickt'][reihe % 2] : ['zeigt', 'denkt', 'steht', 'erschrickt'][reihe % 4], staerke: 2 };
  });
  for (const s of sz) if (s.bild?.ort === 'auto' && ['sitzt', 'geht', 'rennt', 'schlaeft', 'tippt', 'wischt', 'kocht', 'oeffnet', 'traegt', ...BREIT].includes(s.bild.pose)) s.bild.pose = s.bild.pose === 'schlaeft' ? 'muede' : 'steht'; // im Auto sitzt sie ohnehin
  // Dieselbe Geste höchstens zweimal im Video. Echte Handlungen bleiben, sie gehören zum Satz.
  const mal = {};
  sz.forEach((s, i) => {
    const b = s.bild, wahl = TAUSCH[b?.pose]; if (!wahl || s.stimme === 'frage' || b.art === 'innen' || b.pose === 'zeigt' && b.haelt) return;
    const daneben = [sz[i - 1], sz[i + 1]].map(x => x?.bild?.pose), n = p => mal[p] || 0;
    if (n(b.pose) >= 2 || daneben[0] === b.pose) b.pose = [...wahl, b.pose].filter(p => p !== daneben[0] && !(p === 'zuckt' && /!\W*$/.test(satz(s)))).sort((x, y) => n(x) - n(y))[0] || b.pose;
    mal[b.pose] = n(b.pose) + 1;
  });
}

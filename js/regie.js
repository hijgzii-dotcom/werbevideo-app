// Regie für den Stil „Power": Aus einzelnen Bildern wird eine kleine Geschichte. Die Hauptfigur ist fast immer zu sehen, bleibt an einem Ort,
// hat mit den Dingen zu tun, von denen der Satz spricht, und die Kamera wechselt zwischen Totale und Nahaufnahme.
import { ORT_NAMEN, ortAus } from './orte.js';
import { wer } from './leute.js';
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
const HEIM = { kocht: 'kueche', putzt: 'bad' };
const ESSEN = /[🍎🍏🍌🍕🍔🍟🌭🍫🍪🍿🍦🍋🧅🥕🍇🍓🍒🍉🍊🍍🥭🍑🥑🌶🌽🥔🍞🥐🧀🥚🍳🍗🍝🍜🍰🎂🍩🍬🥜🍅🌮🥪]/u, GETRAENK = /[☕🥛🥤🧃🍵🍺🍷🧋🍼💧]/u;
// Das Symbol zeigt dasselbe wie die Handlung, dann reicht die Handlung.
const DOPPELT = { gaehnt: '🥱', niest: '🤧', lacht: '😂', putzt: '🪥', liest: '📖', telefoniert: '📞', friert: '🥶', schwitzt: '🥵', weint: '😢', sucht: '🔍', handy: '💬' };
const TAUSCH = { zeigt: ['erklaert', 'steht'], steht: ['erklaert', 'zuckt'], jubelt: ['daumen', 'erklaert'], denkt: ['zuckt', 'steht'], erklaert: ['zeigt', 'steht'] };
const NAH = new Set(['erschrickt', 'denkt', 'muede', 'steht', 'zeigt', 'gaehnt', 'weint', 'lacht', 'lauscht']), START = ['wohnzimmer', 'kueche', 'strasse', 'park'];

export function fuehreRegie(plan) {
  const sz = plan.szenen, saat = plan.saat, satz = s => s.woerter.map(w => w.wort).join(' '), sprache = sz.find(s => s.bild?.sprache)?.bild.sprache === 'de' ? 'de' : 'en', de = +(sprache === 'de');
  const genannt = s => (ORT_NAMEN.includes(s.bild?.ort) ? s.bild.ort : ortAus(satz(s))), echte = sz.map(genannt).map(o => (o === 'kopf' ? null : o));
  sz.forEach((s, i) => { // Sagt der Satz, was die Person tut, dann tut sie es auch
    const b = s.bild; if (!b || !['figur', 'icon'].includes(b.art) || b.nein || s.stimme === 'frage') return;
    const tut = b.art === 'icon' ? haltung(satz(s), sprache) : b.pose;
    if (b.art === 'icon' && (BREIT.has(tut) || DOPPELT[tut] === b.icon)) s.bild = { art: 'figur', pose: tut, staerke: 2, ort: b.ort, ...(tut === 'isst' && ESSEN.test(b.icon) || tut === 'trinkt' && GETRAENK.test(b.icon) ? { haelt: b.icon } : {}) };
    if (s.bild.pose === 'isst' && !s.bild.haelt) s.bild = { ...s.bild, haelt: ESSEN.test(b.icon || '') ? b.icon : '🍪' };
    if (s.stimme === 'leise' && ['zeigt', 'steht', 'schreit'].includes(s.bild.pose)) s.bild = { ...s.bild, pose: 'fluestert' };
    if (HEIM[s.bild.pose] && !echte[i]) echte[i] = HEIM[s.bild.pose];
  });
  let ort = echte.find(Boolean) || START[saat % START.length], letzteNah = -9, reihe = 0;
  sz.forEach((s, i) => {
    if (echte[i]) ort = echte[i];
    const b = s.bild; if (!b || !['figur', 'icon'].includes(b.art)) return;
    const person = wer(saat), zuschauer = wer(saat, true);
    if (s.stimme === 'frage' && b.art === 'figur') { s.bild = { ...b, person: zuschauer, partner: person, ort }; return; } // zwei Personen reden miteinander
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
    const pose = haltung(satz(s), sprache);
    if (IN_DIE_HAND.has(b.icon) && (!pose || pose === 'steht') && !b.icons?.length) { s.bild = { art: 'figur', pose: 'haelt', haelt: b.icon, gross: true, staerke: 2, person, ort }; return; }
    const ruft = /!\W*$/.test(satz(s));
    s.bild = { ...b, art: 'mit', person, ort, pose: pose && !['schlaeft', 'rennt', 'geht'].includes(pose) ? pose : ruft ? ['jubelt', 'erschrickt'][reihe % 2] : ['zeigt', 'denkt', 'steht', 'erschrickt'][reihe % 4], staerke: 2 };
  });
  for (const s of sz) if (s.bild?.ort === 'auto' && ['sitzt', 'geht', 'rennt', 'schlaeft', 'tippt', 'wischt', 'kocht', 'oeffnet', 'traegt'].includes(s.bild.pose)) s.bild.pose = s.bild.pose === 'schlaeft' ? 'muede' : 'steht'; // im Auto sitzt sie ohnehin
  // Dieselbe Geste höchstens zweimal im Video. Echte Handlungen bleiben, sie gehören zum Satz.
  const mal = {};
  sz.forEach((s, i) => {
    const b = s.bild, wahl = TAUSCH[b?.pose]; if (!wahl || s.stimme === 'frage' || b.art === 'innen' || b.pose === 'zeigt' && b.haelt) return;
    const daneben = [sz[i - 1], sz[i + 1]].map(x => x?.bild?.pose), n = p => mal[p] || 0;
    if (n(b.pose) >= 2 || daneben[0] === b.pose) b.pose = [...wahl, b.pose].filter(p => p !== daneben[0] && !(p === 'zuckt' && /!\W*$/.test(satz(s)))).sort((x, y) => n(x) - n(y))[0] || b.pose;
    mal[b.pose] = n(b.pose) + 1;
  });
}

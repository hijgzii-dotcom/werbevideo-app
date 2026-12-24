// Regie für den Stil „Power": Aus einzelnen Bildern wird eine kleine Geschichte. Die Hauptfigur ist fast immer zu sehen, bleibt an einem Ort,
// hat mit den Dingen zu tun, von denen der Satz spricht, und die Kamera wechselt zwischen Totale und Nahaufnahme.
import { ORT_NAMEN, ortAus } from './orte.js';
import { wer } from './leute.js';
import { haltung } from './bildwoerter.js';

// Dinge, die im Körper sitzen: Dafür öffnet sich ein Blick nach innen mit Beschriftung.
const INNEN = {
  '🧠': ['YOUR BRAIN', 'DEIN GEHIRN'], '🫀': ['YOUR HEART', 'DEIN HERZ'], '❤️': ['YOUR HEART', 'DEIN HERZ'], '🫁': ['YOUR LUNGS', 'DEINE LUNGE'], '🦴': ['YOUR BONES', 'DEINE KNOCHEN'],
  '🦠': ['GERMS', 'KEIME'], '🧬': ['YOUR DNA', 'DEINE DNA'], '🩸': ['YOUR BLOOD', 'DEIN BLUT'],
};
// Diese Dinge passen in eine Hand.
const IN_DIE_HAND = new Set(['📱', '🔑', '☕', '🍎', '🍌', '🍕', '🍔', '🍫', '🍪', '🥛', '🥤', '🍿', '🍦', '✏️', '🖊️', '📖', '🪥', '🔦', '💊', '🪙', '✂️', '🔨', '🎁', '👓', '🧦', '🍋', '🧅', '🥕', '🌶️', '🧊', '📝', '🎈']);
// Symbole mit voller, ruhiger Fläche bekommen Augen und Mund und spielen mit.
export const LEBT = new Set(['🧠', '🫀', '❤️', '🦠', '🍋', '🍎', '🍅', '🥔', '🌞', '🌕', '🎈', '🦷', '🍊', '🥚', '🍞', '☁️', '🩸']);
const NAH = new Set(['erschrickt', 'denkt', 'muede', 'steht', 'zeigt']), START = ['wohnzimmer', 'kueche', 'strasse', 'park'];

export function fuehreRegie(plan) {
  const sz = plan.szenen, saat = plan.saat, satz = s => s.woerter.map(w => w.wort).join(' '), sprache = sz.find(s => s.bild?.sprache)?.bild.sprache === 'de' ? 'de' : 'en', de = +(sprache === 'de');
  const genannt = s => (ORT_NAMEN.includes(s.bild?.ort) ? s.bild.ort : ortAus(satz(s))), echte = sz.map(genannt).map(o => (o === 'kopf' ? null : o));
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
  for (const s of sz) if (s.bild?.ort === 'auto' && ['sitzt', 'geht', 'rennt', 'schlaeft'].includes(s.bild.pose)) s.bild.pose = s.bild.pose === 'schlaeft' ? 'muede' : 'steht'; // im Auto sitzt sie ohnehin
}

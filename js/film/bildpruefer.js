// Der Bot schaut sich seine eigenen Bilder an, bevor er das Video baut: Er malt jede Einstellung einmal zur Probe,
// sucht leere, zu dunkle und doppelte Bilder, Menschen außerhalb des Bildes und Text im Gesicht, und verbessert sie selbst.
import { flaeche, klemm } from './stift.js';
import { neuerBlick } from './film.js';

const W = 1080, H = 1920, KLEIN = [54, 96], FEST = new Set(['karte', 'geteilt', 'welt', 'portraet', 'detail', 'luft']), AUSWEG = { totale: ['halb', 'nah'], zwei: ['totale', 'nah'], halb: ['nah', 'totale'], nah: ['halb', 'totale'], ganznah: ['nah', 'halb'], schulter: ['zwei', 'nah'], leer: ['totale'], wesen: ['totale'], detail: ['nah', 'totale'], luft: ['totale', 'leer'] };
// Kleines Bild auswerten: Helligkeit, hellste Stellen, Unterschiede. daten = RGBA
export function werte(daten) {
  const n = daten.length / 4, hell = new Uint8Array(n); let summe = 0; for (let i = 0; i < n; i++) summe += hell[i] = daten[i * 4] * 0.3 + daten[i * 4 + 1] * 0.59 + daten[i * 4 + 2] * 0.11;
  const mittel = summe / n, sortiert = Uint8Array.from(hell).sort(); let streuung = 0, kanten = 0; for (let i = 0; i < n; i++) { streuung += (hell[i] - mittel) ** 2; if (i % KLEIN[0] && Math.abs(hell[i] - hell[i - 1]) > 14) kanten++; }
  return { mittel, spitze: sortiert[Math.floor(n * 0.96)], streuung: Math.sqrt(streuung / n), kanten: kanten / n, bild: daten };
}
export const abweichung = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (a.length / 4 * 3); };
// Wer soll zu sehen sein? Der Genannte, sonst der, der am nächsten an der Bildmitte steht
const hauptkopf = (k, koepfe) => koepfe.find(q => q.wer === k.film.auf) || [...koepfe].sort((a, b) => Math.abs(a.x - W / 2) - Math.abs(b.x - W / 2))[0];
// Was stimmt an dieser Einstellung nicht? koepfe = [{ wer, x, y, r }] in Bildpunkten, text = Höhe der Untertitel
export function maengel(k, m, vor, koepfe, text) {
  const raus = [], haupt = hauptkopf(k, koepfe); if (m.spitze < 58) raus.push('dunkel'); else if (m.kanten < 0.012 && m.streuung < 26 || m.streuung < 5) raus.push('leer');
  if (vor && abweichung(m.bild, vor.bild) < 3.2) raus.push('doppelt');
  if (!FEST.has(k.blick) && k.blick !== 'wesen' && k.blick !== 'leer' && !k.leute.some(l => l.geht || l.kommt || l.liegt) && k.leute.length && !k.film.imBett) { if (!haupt) raus.push('weg'); else if (haupt.x < haupt.r * 0.2 || haupt.x > W - haupt.r * 0.2 || haupt.y < haupt.r * 0.1 || haupt.y > 1500) raus.push('weg'); }
  if (haupt && Math.abs(haupt.y - text) < haupt.r * 0.75 + 34 && Math.abs(haupt.x - W / 2) < 430 + haupt.r * 0.5) raus.push('text'); return raus;
}
const SCHWERE = { leer: 10, weg: 6, doppelt: 4, dunkel: 3, text: 2 }, note = liste => liste.reduce((s, x) => s + SCHWERE[x], 0);
// Malt zur Probe und bessert nach. Höchstens `frist` Millisekunden, danach geht es ohne Prüfung weiter.
export async function pruefeBilder(plan, zeichne, { melde = () => {}, abbruch, frist = 25000 } = {}) {
  const c = flaeche(W, H), g = c.getContext('2d'), k0 = flaeche(...KLEIN), g0 = k0.getContext('2d', { willReadFrequently: true }), anfang = performance.now(), bericht = [], sch = plan.schuesse; let vor = null, geprueft = 0; g0.imageSmoothingQuality = 'high';
  const schau = k => { plan.messe = []; const t = k.start + (k.ende - k.start) * 0.62; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; plan.ohneText = 1; try { zeichne(g, t, plan); } finally { plan.ohneText = 0; } g0.drawImage(c, 0, 0, ...KLEIN); const m = werte(g0.getImageData(0, 0, ...KLEIN).data), koepfe = plan.messe; plan.messe = null; return { m, koepfe }; };
  for (const k of sch) {
    if (abbruch?.aborted || performance.now() - anfang > frist) break; if (geprueft % 4 === 0) { melde(`Der Bot schaut sich seine Bilder an … ${geprueft + 1} von ${sch.length}`); await new Promise(r => setTimeout(r)); } geprueft++;
    const text = () => k.s.film?.textHoehe || plan.look.hoehe || 1470, erst = k.blick, wesen3 = k.wesen; let { m, koepfe } = schau(k), fehler = maengel(k, m, vor, koepfe, text()), best = { fehler, m, blick: k.blick, hell: 0 };
    if (fehler.some(f => f !== 'text' && f !== 'dunkel')) { for (const b of AUSWEG[erst] || []) { if (b === 'zwei' && k.leute.length < 2 || !k.leute.length && !wesen3?.length && b !== 'leer' && b !== 'totale' || k.film.schildText || k.film.dingText) continue; neuerBlick(k, b, plan); const n = schau(k), f = maengel(k, n.m, vor, n.koepfe, text()); if (note(f) < note(best.fehler)) best = { fehler: f, m: n.m, blick: b, hell: 0 }; if (!f.length) break; } if (k.blick !== best.blick) neuerBlick(k, best.blick, plan); }
    if (best.fehler.includes('dunkel')) for (const h of [0.6, 1.2, 2, 3]) { k.hell = h; const n = schau(k); best = { ...best, fehler: maengel(k, n.m, vor, n.koepfe, text()), m: n.m }; if (!best.fehler.includes('dunkel')) break; }
    if (best.fehler.includes('text') && k.s.film) { const ks = schau(k).koepfe, da = hauptkopf(k, ks); if (da) { const platz = [1590, 1470, 1340].map(y => [Math.abs(y - da.y) - da.r, y]).sort((a, b) => b[0] - a[0])[0][1]; k.s.film = { ...k.s.film, textHoehe: platz }; best.fehler = best.fehler.filter(f => f !== 'text'); } }
    const weg = fehler.filter(f => !best.fehler.includes(f)); if (fehler.length) bericht.push({ nr: k.nr, satz: k.s.text, fehler, behoben: weg, blick: erst === best.blick ? undefined : `${erst} -> ${best.blick}` }); vor = best.m;
  }
  return { geprueft, von: sch.length, bericht, behoben: bericht.filter(b => b.behoben.length).length, offen: bericht.filter(b => b.behoben.length < b.fehler.length).length, ms: Math.round(performance.now() - anfang) };
}

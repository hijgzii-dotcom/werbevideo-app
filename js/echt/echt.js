// Stil „Echte Dinge“: Jeder Satz wird mit richtigen 3D-Gegenständen erklärt. Sie stehen auf einem Hocker im Studio oder an ihrem Ort,
// platzen, schmelzen, wachsen, werden durchsichtig und zeigen, was in ihnen steckt. Die Kamera fährt dabei herum. zeichneEcht hängt nur von der Zeit ab.
import { klemm, mische, sanft, aus, feder, streu, flaeche, stift } from '../film/stift.js';
import { untertitel, wortgruppen, ladeSchriftFilm } from '../film/film.js';
import { ansichten, zahlText, zaehlzeit, faellt, namenZu } from '../grafik.js';
import { verschiedene } from '../linienbild.js';
import { kern as film3d, notfalls } from '../film3d/film3d.js';
import { bau } from '../film3d/bau.js';
import { bauart } from '../film3d/welten.js';
import * as M from '../film3d/moebel3d.js';
import { werkstatt } from './ding.js';
import { studio, podest, umgebung, ortFuer, STANDPLATZ } from './buehnen.js';
import { holeDinge, hatDing, kern } from './modell.js';
import { mensch, person, haltungFuer } from './menschen.js';
import { besser, menschModell, taeter, istPerson, istKopf } from './worte.js';

const W = 1080, H = 1920, PI = Math.PI, FOV = 30, LOOK = { welt: 'echt', linie: 6, linienFarbe: '#17141c', schrift: 'WvaFilm', dicke: 900, gross: 88, betont: '#ffd83a', rand: 22, woerter: 3, hoehe: 1420, vignette: 0.16 };
const LAGEN = ['#35b6e6', '#ffd9a0', '#ffc02e', '#f59ad0', '#8be06a', '#b59cff'];

// ---------- Was passiert mit dem Ding? Steht im Satz.
const TATEN = [
  ['platzt', /\b(explod\w*|burst\w*|pops?|blows? up|shatter\w*|smash\w*|bang|platz\w*|explodier\w*|zerbr\w*|zerspring\w*|knall\w*)\b/i], ['halb', /\b(in half|cuts?|slic\w*|splits?|halbier\w*|schneid\w*|zerschnitt\w*)\b/i], ['schmilzt', /\b(melt\w*|dissolv\w*|schm[ie]lz\w*|geschmolz\w*|zerl[aä]uf\w*)\b/i],
  ['weg', /\b(disappear\w*|vanish\w*|gone|runs? out|nothing left|verschwind\w*|verschwunden|futsch)\b/i], ['innen', /\b(inside|made (of|from)|consists?|contains?|full of|hidden in|innen|im inneren|besteht|bestehen|enthält|steckt)\b/i], ['waechst', /\b(grow\w*|bigger|swell\w*|expand\w*|huge|giant|wächst|wachsen|größer|riesig\w*|schwillt)\b/i], ['schrumpft', /\b(shrink\w*|smaller|tiny|schrumpf\w*|kleiner|winzig\w*)\b/i],
  ['zittert', /\b(shak\w*|vibrat\w*|buzz\w*|trembl\w*|wobbl\w*|shiver\w*|scared|zitter\w*|wackel\w*|vibrier\w*|summt)\b/i], ['heiss', /\b(hot|heat\w*|warm\w*|burn\w*|boil\w*|heiß\w*|hitze|brenn\w*|kocht?|glüh\w*)\b/i], ['kalt', /\b(cold|freez\w*|frozen|icy|chill\w*|kalt\w*|frier\w*|gefror\w*|eiskalt)\b/i],
  ['dreht', /\b(spin\w*|turns? around|rotat\w*|circl\w*|orbit\w*|dreht|kreist)\b/i], ['schwebt', /\b(fly|flies|flying|floats?|floating|hover\w*|fliegt|fliegen|schwebt)\b/i], ['springt', /\b(jump\w*|hops?|bounc\w*|spring\w*|hüpf\w*)\b/i], ['faellt', /\b(falls?|fell|drops?|crash\w*|fällt|stürzt)\b/i],
  ['viele', /\b(many|thousands?|millions?|billions?|hundreds?|lots|dozens|viele|tausende?|millionen|hunderte?|dutzende)\b/i], ['schwer', /\b(heavy|weighs?|slams?|hits?|punch\w*|schwer|wiegt|schlägt)\b/i],
];
export const tatVon = satz => TATEN.find(([, r]) => r.test(satz))?.[0] || '';
const EFFEKT = { '💥': 'splitter', '🔥': 'feuer', '⚡': 'funken', '✨': 'funken', '🌟': 'funken', '💫': 'funken', '💧': 'tropfen', '💦': 'tropfen', '🌧': 'tropfen', '❄': 'flocke', '💨': 'wolke', '🌬': 'wolke', '☁': 'wolke', '🎉': 'funken' };
const INNEN = /^(#(anatomical|human|realistic)|\u{1F9CD}|[\u{1F330}-\u{1F37F}\u{1F950}-\u{1F96F}\u{1F9C0}-\u{1F9CB}\u{1FAD0}-\u{1FADB}]|[🌍🌎🌏🌑🌕🪐☄🌋🌳🌲🌴🌵🥚🪨🔋💊🦴🧠🫀🫁👁🌡])/u;
const HAND = /^(👍|👎|👋|✋|🖐|👏|🙌|🤝|👉|👆|👇|☝|🫶|👌|✌|💬|💭|❓|❗|✅|❌|⚠)/u; // sagt allein nichts, ein Ding ist besser

// ---------- Schichten: „90 % water, 5 % lactose“ steht im Satz, sonst zählt die Zahl der Szene
function schichtenVon(s) {
  const satz = s.satz.replace(/\*/g, ''), l = [...satz.matchAll(/(\d+(?:[.,]\d+)?)\s?(?:%|percent|per cent|prozent)\s+(?:of\s+|aus\s+)?(\p{L}+)?/giu)].map(m => ({ wert: +m[1].replace(',', '.'), name: m[2] && !/^(of|the|your|der|die|das|deine?s?|aller?|more|less|mehr|weniger|better|besser|faster)$/i.test(m[2]) ? m[2] : '' })).filter(x => x.wert > 0 && x.wert <= 100);
  if (!l.length && s.bild?.art === 'zahl' && s.bild.einheit === '%' && s.bild.wert <= 100) l.push({ wert: s.bild.wert, name: '' }); if (!l.length) return null; const sum = l.reduce((n, x) => n + x.wert, 0); if (sum > 101) l.splice(1);
  // Dünne Schichten werden etwas dicker gezeichnet, damit die Schrift hineinpasst. Die echte Zahl steht dabei.
  const breit = l.map(x => Math.max(0.1, x.wert / 100)), zuviel = breit.reduce((a, b) => a + b, 0) - Math.min(0.97, Math.max(sum / 100, l.length > 1 ? 0.9 : 0)); if (l.length > 1 && zuviel > 0) breit[breit.indexOf(Math.max(...breit))] -= zuviel;
  return l.map((x, i) => ({ text: `${String(x.wert).replace('.', s.sprache === 'de' ? ',' : '.')} %${x.name ? ` ${x.name[0].toUpperCase()}${x.name.slice(1)}` : ''}`.replace(' %', '%'), anteil: l.length > 1 ? breit[i] : x.wert / 100, farbe: LAGEN[i % LAGEN.length] }));
}

export function gestalteEcht(plan) {
  ansichten(plan); const sz = plan.szenen, saat = plan.saat, schuesse = [], F = {}; let haupt = sz.flatMap(s => s.zeichen).find(e => !HAND.test(e) && !EFFEKT[kern(e)]) || sz.flatMap(s => s.zeichen)[0] || '📦', welt = 0, eintritt = saat, zuletzt = -9;
  sz.forEach((s, i) => {
    const alle = verschiedene(besser(s.zeichen, s)).filter(e => kern(e) !== '📅' || s.bild?.icon === e || /\b(calendar|days|weeks?|months?|years?|date|kalender|tagen?|wochen?|monaten?|jahren?|datum)\b/i.test(s.satz)), ohne = alle.filter(e => !EFFEKT[kern(e)]), dinge = ohne.filter(e => !HAND.test(e)).filter((e, k, l) => !mensch(e) || l.findIndex(x => mensch(x)?.wer === mensch(e).wer) === k); s.fx = alle.map(e => EFFEKT[kern(e)]).find(Boolean) || ''; s.dinge = (dinge.length ? dinge : ohne.length ? ohne : [haupt]).slice(0, 3); /* nur ein Knall oder Feuer: das passiert mit dem Ding von eben */
    if (s.ansicht === 'zahl' && !Number.isFinite(+s.bild?.wert)) s.ansicht = 'ding'; s.schichten = schichtenVon(s); s.tat = tatVon(s.satz); s.form = s.schichten ? 'anteil' : s.ansicht === 'kette' && (s.dinge.length < 2 || s.dinge.length < 3 && !['kette', 'tafeln', 'liste'].includes(s.bild?.art)) ? 'ding' : ['wort', 'ding'].includes(s.ansicht) ? 'ding' : s.ansicht; if (s.form === 'gegen' && s.dinge.length < 2) s.form = 'ding'; if (s.ansicht === 'wort') s.dinge = [haupt]; if (['ding', 'anteil', 'zahl'].includes(s.form) && s.dinge[0]) haupt = s.dinge[0];
    s.statt = {}; if (!s.schichten) s.dinge = s.dinge.map(e => { const n = menschModell(e, s.satz, plan, s.dinge.length === 1 && s.form === 'ding'); if (n) s.statt[n] = e; return n || e; }); // echte Menschen, fehlt das Modell, springt die gebaute Figur ein
    if (s.dinge.some(istPerson) || s.dinge.some(istKopf)) zuletzt = i; else if (s.form === 'ding' && !s.tat && i - zuletzt > 2) { const p = taeter(s.satz, plan); if (p) { s.dinge = [p, s.dinge[0]]; s.statt[p] = '🧍'; zuletzt = i; } }
    const o = s.form === 'ding' ? ortFuer(s.dinge[0]) : null, vor = sz[i - 1]; s.ort = o && (i === 0 || welt < 2 && vor?.ort !== 'studio' && vor?.ort === o || vor?.ort === 'studio' && i % 3 !== 1) && !['innen', 'halb'].includes(s.tat) ? o : 'studio'; welt = s.ort === 'studio' ? 0 : welt + 1; s.zeit = /\b(night|midnight|dark|evening|nachts?|dunkel\w*|mitternacht)\b/i.test(s.satz) ? 'nacht' : 'tag';
    s.neu = i === 0 || kern(vor.dinge[0]) !== kern(s.dinge[0]) || vor.ort !== s.ort; s.ein = s.tat === 'faellt' ? 0 : [0, 1, 2, 1][eintritt++ % 4]; s.gruppen = wortgruppen(s.woerter, LOOK.woerter); s.stufe = Math.min(0.75, (s.ende - s.start) * 0.62 / Math.max(1, s.dinge.length)); s.namen = namenZu(s, 3);
    // Schnitte: lange Szenen bekommen einen zweiten Blick, möglichst auf dem wichtigen Wort
    const d = s.ende - s.start, w = s.woerter.find(x => x.betont && x.start - s.start > 0.85 && s.ende - x.start > 0.6)?.start; const schnitt = d > 1.9 && ['ding', 'zahl', 'anteil', 'gegen'].includes(s.form) && !(s.form === 'ding' && ['weg', 'platzt'].includes(s.tat)) ? (w ? w - 0.05 : s.start + d * 0.52) : null; const z = schnitt ? [s.start, schnitt, s.ende] : [s.start, s.ende]; if (d > 4.4 && schnitt && s.ende - schnitt > 2.6) z.splice(2, 0, schnitt + (s.ende - schnitt) * 0.5);
    for (let k = 0; k + 1 < z.length; k++) schuesse.push({ s, start: z[k], ende: z[k + 1], nr: schuesse.length, blick: k, letzter: k + 2 === z.length });
  });
  sz.forEach(s => s.dinge.forEach(e => (F[kern(e)] = 1))); return { ...plan, look: LOOK, schuesse, studioNr: saat % 6, welt: {} };
}
export const ladeSchriftEcht = ladeSchriftFilm;
export async function ladeEcht(plan) {
  await holeDinge(plan.szenen.flatMap(s => [...s.dinge, ...(s.wahlBild || [])].filter(Boolean))); for (const s of plan.szenen) { const d = s.dinge.map(e => (hatDing(e) ? e : s.statt?.[e])).filter(e => e && hatDing(e)); s.dinge = d.length ? d : [plan.szenen.flatMap(x => x.dinge).find(hatDing) || '📦']; }
  await film3d.starte(plan, zeichneEcht, () => { const k = plan.schuesse.find(x => x.s.ort !== 'studio') || plan.schuesse[0]; return (k.start + k.ende) / 2; }, () => { plan.welt = {}; }); return {};
}

// ---------- Schauplatz holen
function buehne(plan, s) {
  const w = plan.welt, { T, B } = film3d; w.stil ||= { ...plan }; w.werk ||= werkstatt(T); w.umgebung ||= umgebung(T, B.r); B.r.localClippingEnabled = true;
  let o; if (s.ort === 'studio') { const nr = plan.studioNr + (s.kapitel || 0), dunkel = s.zeit === 'nacht', k = `studio${nr % 6}${dunkel}`; o = (w[k] ||= studio(T, film3d.stoffVon('echt'), nr, dunkel)); o.podeste.clear(); } else o = film3d.schauplatz(plan, s.ort, { zeit: s.zeit });
  o.szene.environment = w.umgebung; o.szene.environmentIntensity = s.zeit === 'nacht' ? 0.35 : s.ort === 'studio' ? 0.55 : 0.4; o.leute.clear(); return o;
}
const podestVon = (plan, o, i = 0) => { const w = plan.welt, k = `p${o.farben[4]}${o.farben[1]}${i}`; if (!w[k]) { w[k] = podest(film3d.T, o.farben[4], o.farben); if (w[k].userData.bau) w[k].add(w[k].userData.bau.netz(o.st.fest)); } w[k].position.set(0, 0, 0); w[k].scale.set(1, 1, 1); return w[k]; };

// ---------- Ein Ding hinstellen. Gibt den Kasten zurück, den die Kamera zeigen soll.
function stelle(plan, o, e, x, y, z, gross, { u = 9, neu, ein = 0, tat = '', k = -1, t = 0, dreh = 0.35, zweck = '', schichten, blass = 0, dauer = 2 } = {}) {
  const wer = !schichten && mensch(e); if (wer) return stellePerson(plan, o, wer, x, y, z, gross, { u, neu, ein, tat, k, t, dreh }); const D = plan.welt.werk.ding(wer === false && mensch(e) ? '🧍' : e, zweck); if (!D) return null; if (istPerson(e)) gross *= 1.22; if ((istPerson(e) || istKopf(e)) && ['platzt', 'halb', 'schmilzt', 'innen'].includes(tat)) tat = ''; /* mit Menschen passiert so etwas nicht */ const g = D.wurzel, m = gross / Math.max(D.hoch, D.breite * 0.86, D.tief * 0.6); let sx = m, sy = m, px = x, py = y, pz = z, ry = dreh + 0.3 * Math.sin(t * 0.55 + x), rx = 0, rz = 0; const q = klemm(k / 0.55), Z = {};
  if (neu) { if (ein === 0) { const f = u / 0.32; if (f < 1) py += 2.2 * (1 - f * f) * gross; else { const h = Math.exp(-(u - 0.32) * 7) * Math.sin((u - 0.32) * 19); sy *= 1 - 0.2 * h; sx *= 1 + 0.13 * h; } } else if (ein === 1) { const f = feder(u / 0.45); sx *= Math.max(0.01, f); sy *= Math.max(0.01, f); ry += (1 - aus(u / 0.6)) * 5; } else { const f = aus(u / 0.45); px += (1 - f) * 2.6 * gross; rz = -(1 - f) * 0.7; } }
  switch (tat) {
    case 'platzt': if (k > 0) Z.platzt = 1.25 * aus(k / 1.1); else { const w = klemm(1 + k / 0.5); px += 0.015 * w * Math.sin(t * 70); sx *= 1 + 0.07 * w; } break;
    case 'halb': Z.schnitt = k > 0 ? feder(k / 0.5) : 0; if (k > 0) ry = 0.1; break; case 'schmilzt': { const p = sanft(k / 1.1); sy *= 1 - 0.72 * p; sx *= 1 + 0.42 * p; Z.hitze = 0.35 * klemm(1 + k) * (1 - 0.4 * p); break; }
    case 'weg': Z.blass = klemm(k / 0.35); if (k > 0.35) { const p = klemm((k - 0.35) / 0.3); sx *= 1 - p; sy *= 1 - p; } break; case 'innen': if (!INNEN.test(kern(e))) { Z.blass = 0.8 * klemm(k / 0.5) * klemm((dauer * 0.9 - u) / 0.3); break; } /* Geräte und Möbel werden nur durchsichtig */ Z.blass = klemm(k / 0.5); Z.schichten = { liste: (D.innen ||= [{ anteil: 0.62, farbe: LAGEN[0] }, { anteil: 0.18, farbe: LAGEN[2] }, { anteil: 0.12, farbe: LAGEN[3] }]), stand: klemm((k - 0.2) / 1.0) * 3 }; break;
    case 'waechst': { const p = 0.62 + 0.5 * feder(k > 0 ? k / 0.6 : 0); sx *= p; sy *= p; break; } case 'schrumpft': { const p = 1 - 0.6 * (k > 0 ? feder(k / 0.5) : 0); sx *= p; sy *= p; break; } case 'zittert': { const w = 0.35 + 0.65 * klemm(k * 5 + 1); px += 0.018 * w * Math.sin(t * 61); rz += 0.05 * w * Math.sin(t * 53); break; }
    case 'heiss': Z.hitze = 0.25 + 0.55 * klemm(k / 0.8) * (0.85 + 0.15 * Math.sin(t * 9)); break; case 'kalt': Z.kaelte = klemm(0.2 + k / 0.8); px += 0.008 * Math.sin(t * 66) * q; break; case 'dreht': ry = dreh + (D.relief ? 0.55 * Math.sin(t * 5) : u * 3.6); break; case 'schwebt': py += (0.2 + 0.06 * Math.sin(t * 2.4)) * gross; rz += 0.07 * Math.sin(t * 1.7); break;
    case 'springt': { const f = (u % 0.62) / 0.62, h = 4 * f * (1 - f); py += 0.34 * h * gross; sy *= 1 - 0.14 * Math.exp(-((f < 0.5 ? f : 1 - f) * 12)); break; } case 'schwer': { const h = k > 0 ? Math.exp(-k * 7) * Math.cos(k * 22) : 0; sy *= 1 - 0.18 * h; sx *= 1 + 0.12 * h; break; }
  }
  if (D.relief) ry = klemm(ry, -0.5, 0.5); else if (D.laengs && tat !== 'dreht') ry += dreh < 0 ? -0.75 : 0.75; /* Tiere und Autos zeigen ihre Seite, nicht nur die Nase */ if (schichten && D.laengs) ry = 1.35; if (schichten) Z.schichten = schichten; if (blass) Z.blass = blass; g.position.set(px, py, pz); g.rotation.set(rx, ry, rz); g.scale.set(sx, sy, sx); o.leute.add(g); D.zeige(Z); return { D, x, y: y + D.hoch * m / 2, z, b: Math.max(D.breite, D.tief * (D.laengs ? 0.9 : 0.7)) * m, h: D.hoch * m, m, oben: y + D.hoch * m };
}
// Eine Person steht auf dem Podest, spielt mit und zeigt ihr Gefühl
function stellePerson(plan, o, wer, x, y, z, gross, { u, neu, ein, tat, k, t, dreh }) {
  const F = person(film3d.T, film3d.stoffVon('echt'), plan, wer), m = gross * 1.2 / 2, [pose, gef] = haltungFuer(wer, plan.satz || ''), heiss = tat === 'heiss', kalt = tat === 'kalt', knall = tat === 'platzt' && k > 0; let f = 1, py = y, px = x; if (neu) { if (ein === 0) { const q = u / 0.32; if (q < 1) py += 2.2 * (1 - q * q) * gross; } else f = Math.max(0.01, feder(u / 0.4)); } if (tat === 'weg') f *= Math.max(0.001, 1 - klemm(k / 0.4)); if (tat === 'waechst') f *= 0.7 + 0.5 * feder(k > 0 ? k / 0.6 : 0); if (tat === 'schrumpft') f *= 1 - 0.55 * (k > 0 ? feder(k / 0.5) : 0); if (tat === 'schwebt') py += (0.22 + 0.05 * Math.sin(t * 2.4)) * gross; if (tat === 'springt') py += 0.3 * gross * Math.abs(Math.sin(t * 5)); if (tat === 'zittert' || kalt) px += 0.012 * Math.sin(t * 66);
  F.stelle({ x: px, y: py, z, dreh: tat === 'dreht' ? u * 3.6 : dreh * 0.6, pose: knall ? 'erschrickt' : tat === 'halb' ? 'steht' : pose, gefuehl: knall ? 'schock' : heiss ? 'nervoes' : kalt ? 'angst' : gef, t, u: neu ? Math.max(0, u - 0.25) : u + 1, redet: pose === 'redet' && !plan.stumm }); const gr = F.gr * m / 1; F.wurzel.scale.setScalar(gr * f); o.leute.add(F.wurzel); const h = F.hoehe * m, b = 0.95 * m; return { D: F, x, y: y + h / 2, z, b, h, m, oben: y + h, mensch: true };
}
const zeichenMatrix = (n, i, x, y, z, r, T) => { const m = (n.userData.m ||= new T.Matrix4()); m.makeScale(r, r, r); m.setPosition(x, y, z); n.setMatrixAt(i, m); };
function wirbel(plan, o, art, k, t, B, dauer) { // Funken, Tropfen, Schnee, Rauch und Feuer um das Ding herum
  if (!art || !B) return; const { T } = film3d, R = Math.max(B.b, B.h) * 0.62; if (art === 'feuer') { const w = plan.welt, s = Math.floor(t * 9) % 3, n = (w[`feuer${s}`] ||= (() => { const b = bau(T, 'echt'); for (let i = 0; i < 7; i++) { const a = i * 0.9 + s * 0.35, r = 0.36; M.feuer(b, Math.cos(a) * r, 0, Math.sin(a) * r, 0.42 + 0.2 * streu(i + s * 3)); } b.lampen.length = 0; return b.netz(o.st.fest, { wirft: false }); })()); n.position.set(B.x, B.y - B.h / 2, B.z); n.scale.setScalar(Math.max(0.01, R * 1.7 * aus(k / 0.3))); o.leute.add(n); return; }
  const zahl = 46, n = plan.welt.werk.teilchen(art, zahl); for (let i = 0; i < zahl; i++) { const a = i * 2.4, s = streu(i * 1.7), v = streu(i * 3.1 + 1); let x, y, z, r = 0;
    if (art === 'splitter' || art === 'funken') { const u = k - 0.02 * (i % 5); if (u > 0 && u < 1.4) { const w = R * (0.7 + 1.5 * aus(u / 0.8) * (0.4 + v)); x = Math.cos(a) * w; y = Math.sin(a) * w * 0.8 + 0.2 - 0.5 * u * u; z = (s - 0.4) * w; r = (art === 'funken' ? 0.02 : 0.034) * (0.5 + v) * klemm((1.4 - u) * 2); } }
    else if (art === 'wolke') { const u = (t * 0.5 + s) % 1; x = -R * 1.5 + u * R * 3; y = (v - 0.4) * R * 1.3; z = (streu(i + 9) - 0.3) * R; r = i % 3 ? 0 : 0.09 * R * 2 * Math.sin(u * PI) * klemm(k * 3); }
    else { const u = (t * (art === 'flocke' ? 0.28 : 0.75) + s) % 1; x = Math.cos(a) * R * (0.3 + 1.6 * v) + (art === 'flocke' ? 0.06 * Math.sin(t * 2 + i) : 0); y = R * 1.9 - u * R * 3; z = Math.sin(a) * R * (0.3 + 1.2 * v); r = (art === 'flocke' ? 0.018 : 0.026) * (0.6 + 0.8 * s) * klemm(k * 4 + 1); if (y < -B.h / 2) r = 0; }
    zeichenMatrix(n, i, B.x + (x || 0), B.y + (y || 0), B.z + (z || 0), Math.max(1e-5, r), T); } n.instanceMatrix.needsUpdate = true; o.leute.add(n);
}
const text3d = (plan, o, text, x, y, z, hoehe, farbe = '#ffffff', seite = '#1d2333', p = 1, ry = 0) => { const S = plan.welt.werk.schrift(text, farbe, seite); if (p <= 0.01) return S; S.wurzel.position.set(x, y, z); S.wurzel.rotation.set(0, ry, 0); S.wurzel.scale.setScalar(hoehe * p); o.leute.add(S.wurzel); return S; };
const kasten = (...l) => { const q = l.filter(Boolean), x0 = Math.min(...q.map(k => k.x - k.b / 2)), x1 = Math.max(...q.map(k => k.x + k.b / 2)), y0 = Math.min(...q.map(k => k.y - k.h / 2)), y1 = Math.max(...q.map(k => k.y + k.h / 2)); return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: q[0].z, b: x1 - x0, h: y1 - y0 }; };

// ---------- Was in der Szene steht. Gibt { ziel, nah, az, hoehe, drauf } zurück.
const FORM = {
  ding(plan, o, s, u, k, t, K) {
    const P = o.studio ? null : STANDPLATZ[s.ort] || (o.O.tisch ? [o.O.tisch[0], o.O.tisch[1] + 0.02, o.O.tisch[2] + 0.1, 0.6] : [0, 0, 1, 1]); let x = 0, y = 0, z = 0, gr = 0.92; if (P) [x, y, z, gr] = P; else { const p = podestVon(plan, o); o.podeste.add(p); y = p.userData.h; } if (s.ort === 'weltall') y += 0.05 * Math.sin(t * 1.3); const e = s.dinge[0], zwei = s.dinge[1], einzeln = !zwei || s.tat === 'halb' || s.tat === 'platzt';
    const D = stelle(plan, o, e, x - (einzeln ? 0 : 0.17 * gr), y, z, gr * (s.dinge.length > 1 && !einzeln ? 0.88 : 1), { u, neu: s.neu, ein: s.ein, tat: s.tat, k, t, dauer: s.ende - s.start }); if (!D) return { ziel: { x, y: y + 0.4, z, b: 1, h: 1 } }; let ziel = D;
    if (!einzeln) { const M2 = istPerson(zwei) && !istPerson(e) || /skeleton|figure|system/.test(zwei); /* ein Mensch neben einem Ding ist kein Zwerg */ const N = stelle(plan, o, zwei, x + (M2 ? 0.5 : 0.44) * gr, y, z + (M2 ? 0.05 : 0.3) * gr, gr * (M2 ? 0.74 : 0.46), { u: u - 0.35, neu: true, ein: 1, t: t + 2, dreh: -0.3, zweck: 'neben' }); if (N) ziel = kasten(D, N); }
    if (s.tat === 'viele') { const n = 9; for (let i = 0; i < n; i++) { const q = u - 0.25 - i * 0.09; if (q <= 0) continue; const a = i / n * 2 * PI + 0.3, r = (o.studio ? 1.25 : 1.1) * gr * (1 + 0.35 * (i % 2)); stelle(plan, o, e, x + Math.cos(a) * r, o.studio ? 0 : y > 0.5 ? y : 0, z - 0.35 * gr + Math.sin(a) * r * 0.7, gr * 0.62, { u: q, neu: true, ein: 0, t: t + i, dreh: a, zweck: `viel${i}` }); } ziel = { ...ziel, b: ziel.b * 1.7, h: ziel.h * 1.25 }; }
    if (s.tat === 'platzt') wirbel(plan, o, 'splitter', k, t, D); else if (s.fx && !(s.fx === 'feuer' && s.nein)) wirbel(plan, o, s.fx, s.fx === 'splitter' || s.fx === 'funken' ? k : u, t, D); else if (s.tat === 'kalt') wirbel(plan, o, 'flocke', u, t, D); return { ziel, haupt: D, frei: s.tat === 'platzt' ? 1.25 : 1 };
  },
  kette(plan, o, s, u, k, t) { // Podeste nebeneinander, die Kamera fährt mit
    const n = s.dinge.length, d = s.stufe, PL = n === 2 ? [[-0.44, 1, 0.3], [0.5, 1.9, -0.4]] : [[-0.62, 1, 0.35], [0.64, 1.55, 0], [-0.1, 3.0, -0.9]], ende = s.ende - s.start - n * d > 0.45 ? sanft((u - n * d) / 0.4) : 0; // schräg hintereinander gestaffelt, das füllt das Hochformat
    const K = s.dinge.map((e, i) => { const p = podestVon(plan, o, i), [x, hoch, z] = PL[i], q = u - i * d + 0.1; p.position.set(x, 0, z); p.scale.set(0.8, hoch, 0.8); o.podeste.add(p); const y = p.userData.h * hoch, B = { x, y: y + 0.4, z, b: 0.85, h: 0.85 }; return q < 0 ? B : stelle(plan, o, e, x, y, z, 0.86, { u: q, neu: true, ein: i % 2, t: t + i, zweck: `kette${i}` }) || B; });
    let nah = { ...K[0] }; for (let i = 1; i < n; i++) { const f = sanft((u - i * d + 0.16) / 0.34); for (const a of ['x', 'y', 'z']) nah[a] = mische(nah[a], K[i][a], f); } const alle = kasten(...K); return { ziel: { x: mische(nah.x, alle.x, ende), y: mische(nah.y, alle.y, ende), z: mische(nah.z, 0, ende), b: mische(1.12, alle.b * 1.2, ende), h: mische(0.95, alle.h * 0.86, ende) }, az: 0.1, hoehe: 0.13, fest: true };
  },
  gegen(plan, o, s, u, k, t) {
    const v = s.bild?.zeichen, p1 = podestVon(plan, o, 0), p2 = podestVon(plan, o, 1), hebt = sanft((k - 0.1) / 0.5) * 0.34; [p1, p2].forEach((p, i) => { p.position.set(i ? 0.62 : -0.62, v === (i ? '<' : '>') ? hebt : v === '<' || v === '>' ? -hebt * 0.6 : 0, 0); p.scale.set(0.8, 1, 0.8); o.podeste.add(p); }); const A = stelle(plan, o, s.dinge[0], -0.62, p1.userData.h + p1.position.y, 0, 0.84, { u, neu: true, ein: 0, t, dreh: 0.35, zweck: 'g0' }), B = stelle(plan, o, s.dinge[1], 0.62, p2.userData.h + p2.position.y, 0, 0.84, { u: u - 0.18, neu: true, ein: 0, t: t + 1, dreh: -0.35, zweck: 'g1' }); const q = feder((u - 0.45) / 0.3); text3d(plan, o, v && v !== 'vs' && v.length === 1 ? v : 'VS', 0, 1.72, 0.2, 0.36, '#ffffff', '#e0342a', q); return { ziel: { x: 0, y: 1.3, z: 0, b: 2.06, h: 1.4 }, az: 0.0, fest: true };
  },
  zahl(plan, o, s, u, k, t) {
    const p = podestVon(plan, o); o.podeste.add(p); const y = p.userData.h, z = klemm(u / zaehlzeit(s)), voll = zahlText(s, 1), text = z >= 1 ? voll : zahlText(s, sanft(z)), e = s.dinge[0], D = stelle(plan, o, e, 0, y, 0, 0.62, { u, neu: s.neu, ein: s.ein, tat: s.tat === 'viele' ? '' : s.tat, k, t }), gr = Math.min(0.62, 1.75 / (Math.max(2, voll.length) * 0.62)), stoss = z >= 1 ? 1 + 0.16 * Math.exp(-(u - zaehlzeit(s)) * 7) : 1; const S = text3d(plan, o, text, 0, y + (D?.h || 0.6) + 0.12, -0.1, gr, '#ffffff', '#ff8a1e', feder(u / 0.3) * stoss); const e2 = s.bild.einheit && !/^(%|\$|€|£|x|dollars?|euros?|usd|eur)$/i.test(s.bild.einheit) ? s.bild.einheit : ''; if (z >= 1 && !plan.stumm && e2) { /* die Einheit steht schon im Untertitel */ }
    const N = { x: 0, y: y + (D?.h || 0.6) + 0.12 + gr / 2, z: 0, b: S.breite * gr, h: gr }; return { ziel: kasten(D || N, N), az: 0.16, ganz: N.b };
  },
  anteil(plan, o, s, u, k, t) { // Die Hülle wird durchsichtig, innen steigen die Schichten
    const p = podestVon(plan, o); o.podeste.add(p); const l = s.schichten, d = s.ende - s.start, ab = 0.35, dauer = Math.max(0.8, d - ab - 0.7), stand = klemm((u - ab) / dauer) * l.length, y = p.userData.h, D = stelle(plan, o, s.dinge[0], 0, y, 0, 1.02, { u, neu: s.neu, ein: s.ein, t, dreh: 0.2, blass: klemm((u - 0.15) / 0.35), schichten: { liste: l, stand }, zweck: 'schicht' }); if (!D) return FORM.zahl(plan, o, s, u, k, t);
    return { ziel: { ...D, b: Math.max(D.b, 0.8) }, az: 0.1, drauf: (g, zeigt) => { let vor = -1e9; l.forEach((x, i) => { if (!(x.da > 0)) return; const Q = D.D.quer(x.mitte), W0 = new film3d.T.Vector3(Q[0], Q[1], Q[2]).applyMatrix4(D.D.wurzel.matrixWorld), [px, py] = zeigt([W0.x, W0.y, W0.z]), h = Math.abs(zeigt([0, y + x.anteil * D.h, 0])[1] - zeigt([0, y, 0])[1]), q = feder(x.da); let gr = klemm(h * 0.52, 44, 108); const yy = py; vor = yy; const innen = h > 62, ry = Math.abs(D.D.wurzel.rotation.y), quer = (Q[3] * Math.abs(Math.cos(ry)) + Q[4] * Math.abs(Math.sin(ry))) * D.m, b = Math.abs(zeigt([quer / 2, y, 0])[0] - zeigt([-quer / 2, y, 0])[0]); g.save(); g.font = `900 ${gr}px WvaFilm, sans-serif`; g.textBaseline = 'middle'; let w = g.measureText(x.text).width; if (innen && w > b * 0.9 && gr * b * 0.9 / w >= 58) { gr *= b * 0.9 / w; w = b * 0.9; g.font = `900 ${gr}px WvaFilm, sans-serif`; } const passt = innen && w < b * 0.94; const seite = px > W / 2 + 90 ? -1 : px < W / 2 - 90 ? 1 : i % 2 ? -1 : 1; const platz = seite > 0 ? W - px : px; g.translate(passt ? px : px + seite * (b / 2 + 36), yy); g.scale(q, q); g.textAlign = passt ? 'center' : seite > 0 ? 'left' : 'right'; const kk = passt ? 1 : Math.min(1, Math.max(0.3, (platz - b / 2 - 70) / w)); g.scale(kk, kk); g.lineJoin = 'round'; g.lineWidth = gr * 0.2; g.strokeStyle = 'rgba(12,16,28,.88)'; g.strokeText(x.text, 0, 0); g.fillStyle = passt ? '#fff' : x.farbe; g.fillText(x.text, 0, 0); g.restore(); }); } };
  },
  kurve(plan, o, s, u, k, t) { // Balken wachsen aus dem Boden, das Ding steht auf dem letzten
    const { T } = film3d, w = plan.welt, ab = faellt(s), n = 5, flach = s.bild?.form === 'abflachend', hoch = i => { const q = (i + 1) / n; return 0.18 + 1.35 * (ab ? (1 - i / (n - 1)) ** 1.5 : flach ? 1 - (1 - q) ** 2.4 : q ** 1.8); }, G = (w.balken ||= Array.from({ length: n }, (_, i) => { const m = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 1, 40), new T.MeshStandardMaterial({ roughness: 0.3 })); m.castShadow = m.receiveShadow = true; return m; })), d = Math.max(0.7, (s.ende - s.start) * 0.55); let letzte = 0; G.forEach((m, i) => { const p = feder((u - 0.1 - i * d / 6) / 0.4), h = Math.max(0.01, hoch(i) * p); m.scale.set(1, h, 1); m.position.set((i - (n - 1) / 2) * 0.45, h / 2, 0); m.material.color.set(i === n - 1 ? (ab ? '#f0483e' : '#ffd23a') : o.farben[0]); o.leute.add(m); if (i === n - 1) letzte = h; });
    const D = stelle(plan, o, s.dinge[0], (n - 1) / 2 * 0.45, letzte, 0, 0.5, { u: u - 0.1 - (n - 1) * d / 6, neu: true, ein: 1, t, zweck: 'kurve' }); return { ziel: { x: 0, y: 0.95, z: 0, b: 2.35, h: 1.9 }, az: -0.18, hoehe: 0.16, fest: true };
  },
  uhr(plan, o, s, u, k, t) {
    const { T } = film3d, w = plan.welt, U = (w.uhr ||= (() => { const g = new T.Group(), S = (f, G, r = 0.35) => { const m = new T.Mesh(G, new T.MeshStandardMaterial({ color: f, roughness: r })); m.castShadow = true; g.add(m); return m; }; const rand = S('#e2452f', new T.TorusGeometry(0.62, 0.075, 20, 64), 0.25), blatt = S('#fffaf0', new T.CylinderGeometry(0.6, 0.6, 0.06, 64), 0.6); blatt.rotation.x = PI / 2; for (let i = 0; i < 12; i++) { const m = S('#20242f', new T.BoxGeometry(i % 3 ? 0.022 : 0.04, i % 3 ? 0.07 : 0.12, 0.02)), a = i * PI / 6; m.position.set(Math.sin(a) * 0.5, Math.cos(a) * 0.5, 0.04); m.rotation.z = -a; } const z = (l, d, f) => { const G = new T.BoxGeometry(d, l, 0.02); G.translate(0, l / 2 - 0.05, 0); const m = S(f, G); m.position.z = 0.06; return m; }; const std = z(0.33, 0.05, '#20242f'), min = z(0.47, 0.034, '#20242f'); S('#e2452f', new T.SphereGeometry(0.05, 20, 14)).position.z = 0.07; g.userData = { std, min }; return g; })()), p = podestVon(plan, o); o.podeste.add(p); const y = p.userData.h + 0.68, q = u * 2.6; U.position.set(0, y, 0); U.rotation.set(0, 0.25 * Math.sin(t * 0.8), 0); U.scale.setScalar(Math.max(0.01, feder(u / 0.4))); U.userData.min.rotation.z = -q * 2; U.userData.std.rotation.z = -1 - q / 6; o.leute.add(U); return { ziel: { x: 0, y, z: 0, b: 1.35, h: 1.35 }, az: 0.2 };
  },
  frage(plan, o, s, u, k, t) {
    const p = podestVon(plan, o); o.podeste.add(p); const D = stelle(plan, o, s.dinge[0], -0.16, p.userData.h, -0.1, 0.72, { u, neu: s.neu, ein: s.ein, t }), q = feder((u - 0.12) / 0.4); text3d(plan, o, '?', 0.38, p.userData.h + 0.02 + 0.05 * Math.abs(Math.sin(t * 3)), 0.28, 0.72, '#ffd83a', '#e8622a', q, -0.25 + 0.35 * Math.sin(t * 2.2)); return { ziel: { x: 0.06, y: p.userData.h + 0.45, z: 0, b: 1.35, h: 1 }, az: -0.22, hoehe: 0.02 };
  },
  wahl(plan, o, s, u, k, t) {
    s.wahl.forEach((w, i) => { const p = podestVon(plan, o, i), x = i ? 0.62 : -0.62; p.position.set(x, 0, 0); p.scale.set(0.8, 1, 0.8); o.podeste.add(p); const e = s.wahlBild?.[i], q = u - 0.05 - i * 0.22; if (e && hatDing(e)) stelle(plan, o, e, x, p.userData.h, 0, 0.72, { u: q, neu: true, ein: 0, t: t + i, dreh: i ? -0.3 : 0.3, zweck: `w${i}` }); else text3d(plan, o, 'AB'[i], x, p.userData.h, 0, 0.72, '#ffffff', i ? '#e0342a' : '#2f7fe0', feder(q / 0.35)); const T3 = plan.welt.werk.schrift(w.toUpperCase(), '#ffffff', i ? '#e0342a' : '#2f7fe0'); text3d(plan, o, w.toUpperCase(), x, p.userData.h + 0.86, 0, Math.min(0.27, 1.06 / T3.breite), '#ffffff', i ? '#e0342a' : '#2f7fe0', feder((q - 0.15) / 0.3)); }); return { ziel: { x: 0, y: 1.2, z: 0, b: 2.3, h: 1.3 }, az: 0, fest: true };
  },
};
function verbot(plan, o, B, p, kam) { // rotes Kreuz schlägt vor dem Ding ein
  if (p <= 0 || !B) return; const { T } = film3d, X = (plan.welt.kreuz ||= (() => { const b = bau(T, 'echt'); for (const s of [-1, 1]) b.bei(0, 0, 0, [0, 0, s * PI / 4], () => b.kiste(0, -0.62, 0, 0.2, 1.24, 0.14, '#ff2a2a', { rund: 0.05 })); return b.netz(o.st.fest); })()), r = Math.min(Math.max(B.b, B.h) * 0.62, 0.7) * (1 + 1.6 * (1 - aus(p / 0.18))); X.position.set(B.x, B.y, B.z).lerp(kam.position, 0.2); X.quaternion.copy(kam.quaternion); X.scale.setScalar(r * 0.8); o.leute.add(X);
}

// ---------- Kamera
function richte(kam, c, k, t, plan, stoss) {
  const p = klemm((t - k.start) / (k.ende - k.start)), hy = film3d.B.linse(FOV), hx = hy * W / H, Z = c.ziel, nah = c.fest ? 1 : [1, k.s.form === 'ding' && k.s.dinge.length > 1 ? 0.86 : 0.68, 0.84][k.blick % 3], nr = k.nr + plan.saat; let d = Math.max(Z.b / 2 / hx / (c.fest ? 0.94 : 0.74), Z.h / 2 / hy / 0.42) * (c.frei || 1); d = Math.max(d, 1.7) * nah; if (c.ganz) d = Math.max(d, c.ganz / 2 / hx / 0.86); d += (Z.b || 0) * 0.25; d *= mische(1.07, 0.95, sanft(p)) * stoss;
  const seite = [0.34, -0.3, 0.12, -0.42, 0.26, -0.14][nr % 6], az = (c.az ?? 0) + (c.fest ? seite * 0.3 : seite) + (k.nr % 2 ? 1 : -1) * 0.09 * (p - 0.5) * 2, h = c.hoehe ?? (k.s.ort === 'studio' ? [0.2, 0.09, 0.32, 0.14][nr % 4] : [0.1, 0.03, 0.17][nr % 3]), y = Z.y - d * hy * 0.17, wx = 0.004 * d * Math.sin(t * 1.1); kam.position.set(Z.x + Math.sin(az) * Math.cos(h) * d + wx, Math.max(0.12, Z.y + Math.sin(h) * d), Z.z + Math.cos(az) * Math.cos(h) * d); kam.lookAt(Z.x, y, Z.z); return d;
}
function einstellung(g, k, t, plan) {
  const s = k.s, o = buehne(plan, s), { B, T } = film3d, stoss0 = s.stoesse[0] ?? s.start + 0.5, u = t - s.start + 0.04, kk = t - Math.max(stoss0, s.start + 0.45), c = (plan.satz = s.satz, FORM[s.form] || FORM.ding)(plan, o, s, u, kk, t, k), ruck = kk > 0 ? Math.exp(-kk * 8) : 0; const d = richte(B.kam, c, k, t, plan, 1 - 0.03 * ruck); if (o.raum) { B.kam.position.x = klemm(B.kam.position.x, 0.3 - o.raum.w, o.raum.w - 0.3); }
  if (s.nein && ['ding', 'zahl'].includes(s.form)) verbot(plan, o, c.haupt || c.ziel, kk - 0.05, B.kam); film3d.licht(o, B.kam, t, [c.ziel.x, 0, c.ziel.z]); if (o.studio) o.sonne.target.position.set(c.ziel.x, 0.6, 0); B.kam.updateMatrixWorld(true);
  g.drawImage(B.zeichne(o.szene, B.kam, 'echt', { scharf: d + (c.ziel.b || 1) * 0.55, weich: o.studio ? 0.55 : 1 }), 0, 0, W, H); if (c.drauf) { const v = new T.Vector3(); c.drauf(g, q => { v.set(...q).project(B.kam); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2]; }); }
}
let alt = null, altFuer = null;
export function zeichneEcht(g, t, plan) { notfalls(() => male(g, t, plan), () => { plan.welt = {}; altFuer = null; }); }
function male(g, t, plan) {
  bauart.v = '';
  const sch = plan.schuesse; let nr = sch.findIndex(k => t < k.ende); if (nr < 0) nr = sch.length - 1; const k = sch[nr], v = sch[nr - 1], dauer = 0.22, p = (t - k.start) / dauer; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // Neue Szene an einem anderen Ort: das alte Bild wird weggewischt oder die Kamera taucht hindurch. Innerhalb einer Szene gibt es harte Schnitte.
  if (v && p < 1 && k.s !== v.s && (k.s.ort !== v.s.ort || k.nr % 3 === 0)) { if (altFuer !== v) { alt ||= flaeche(W / 2, H / 2); const h = alt.getContext('2d'); h.setTransform(0.5, 0, 0, 0.5, 0, 0); einstellung(h, v, v.ende - 0.01, plan); altFuer = v; } einstellung(g, k, t, plan); const q = sanft(p); g.save(); if (k.nr % 2) { const z = 1 + 2.2 * q * q; g.globalAlpha = 1 - q; g.drawImage(alt, W / 2 - W * z / 2, 820 - 820 * z, W * z, H * z); } else for (let i = 0; i < 5; i++) { g.globalAlpha = (1 - q) / (i + 1); g.drawImage(alt, 0, -H * q * 1.04 - i * 46 * Math.sin(p * PI), W, H); } g.restore(); } else einstellung(g, k, t, plan);
  untertitel(g, stift(g, plan.look), k.s, t, plan.look);
}

// Die Schauspieler im Figurenfilm: runder Kopf, dünne Glieder, viele Gesichter, Frisuren, Hüte und Kleider.
// Eine Figur ist nur eine kleine Beschreibung ({ haar, haarfarbe, kleid, farbe … }), darum sieht sie in jeder Einstellung gleich aus.
import { klemm, mische, sanft, aus, feder, ton, pfad, eck, rund, vieleck, linie, kurve, rissStift } from './stift.js';

export const R = 112; const HALS = -396, KOPF = -500, SCHULTER = -372, HUEFTE = -192; // Maße eines Erwachsenen, Füße bei 0, oben ist minus

// ---------- Gefühle: Brauen (innen, außen, Höhe), Lider (oben, unten), Pupille, Mund
export const GEFUEHLE = {
  neutral: { b: [0, 0], lid: 0.12, mund: 'strich' }, froh: { b: [-6, 0], lid: 0.05, mund: 'laecheln', wange: 1 }, lacht: { b: [-10, -4], lid: 1, bogen: 1, mund: 'lach', wange: 1 }, stolz: { b: [-6, -10], lid: 0.45, mund: 'grins' },
  traurig: { b: [-16, 10], lid: 0.28, mund: 'traurig' }, weint: { b: [-20, 10], lid: 0.45, mund: 'wein', traene: 1 }, wuetend: { b: [16, -10], lid: 0.3, mund: 'zaehne', rot: 1 }, boese: { b: [16, -12], lid: 0.4, mund: 'grins' },
  angst: { b: [-18, 6], lid: 0, pup: 0.7, mund: 'wellig', schweiss: 1 }, schock: { b: [-22, -18], lid: -0.15, pup: 0.6, mund: 'offen' }, misstrauisch: { b: [10, -6], lid: 0.5, unten: 0.2, mund: 'schief' }, muede: { b: [-4, 6], lid: 0.62, mund: 'klein' },
  geruehrt: { b: [-16, 4], lid: 1, bogen: 1, mund: 'laecheln', traene: 1, wange: 1 }, verliebt: { b: [-10, -4], lid: 0.1, mund: 'laecheln', herz: 1, wange: 1 }, verwirrt: { b: [-14, 8], einBraue: 1, lid: 0.12, mund: 'schief' }, schlaeft: { b: [0, 4], lid: 1, mund: 'klein' }, nervoes: { b: [-14, 4], lid: 0.05, pup: 0.85, mund: 'zaehne', schweiss: 1 }, gelangweilt: { b: [2, 2], lid: 0.55, mund: 'strich' },
};
// ---------- Haltungen. Zurück kommen Handziele (links, rechts vom Zuschauer), Neigung, Kopf und Beine. u = Sekunden seit Beginn, t = Zeit im Video
const RUHE = [[-92, -206], [92, -206]], w = Math.sin, wippe = (t, v, a) => a * Math.sin(t * v);
export const HALTUNGEN = {
  steht: (t) => ({ l: [-92, -206 + wippe(t, 2, 4)], r: [92, -206 + wippe(t, 2.3, 4)], kopf: 0.045 * w(t * 1.1) * Math.abs(w(t * 0.7 + 1)), kopfY: 3 * w(t * 2.1), schulter: 2 * w(t * 2.1) }),
  redet: (t) => ({ l: [-104 - 14 * w(t * 3.1), -240 - 26 * Math.abs(w(t * 2.3))], r: [128 + 12 * w(t * 4.2), -300 - 34 * w(t * 3.4)], kopf: wippe(t, 4.4, 0.035) }),
  fragt: (t) => ({ l: [-150, -300 + wippe(t, 3, 8)], r: [150, -300 + wippe(t, 3, 8)], kopf: 0.09, schulter: -10 }),
  zuckt: (t, u) => ({ l: [-150, -318], r: [150, -318], schulter: -22 * feder(u / 0.3), kopf: 0.12 }),
  zeigt: (t, u) => ({ l: RUHE[0], r: [214, -352 + wippe(t, 5, 5)], finger: 'r', neig: 0.03 }),
  zeigthoch: (t) => ({ l: RUHE[0], r: [126, -560 + wippe(t, 5, 7)], finger: 'r' }),
  winkt: (t) => ({ l: RUHE[0], r: [150 + 34 * w(t * 11), -520], kopf: 0.05 }),
  jubelt: (t) => ({ l: [-138 + 12 * w(t * 9), -606], r: [138 + 12 * w(t * 9), -606], hops: -46 * Math.abs(w(t * 7)), vorn: false }),
  haende: (t) => ({ l: [-128, -500 + wippe(t, 7, 4)], r: [128, -500 + wippe(t, 7, 4)], neig: -0.03 }), // Hände hoch, ergibt sich
  erschrickt: (t, u) => ({ l: [-96, -470], r: [96, -470], vorn: true, neig: -0.05 * feder(u / 0.2), zitter: 2.5 }),
  gesicht: (t) => ({ l: [-46, -492 + wippe(t, 9, 3)], r: [46, -492 + wippe(t, 9, 3)], vorn: true, kopfY: 14, neig: 0.03, schulter: 8 }), // verbirgt das Gesicht, weint
  denkt: (t) => ({ l: [-20, -258], r: [36, -408 + wippe(t, 2.6, 3)], vorn: true, kopf: 0.1 }),
  verschraenkt: (t) => ({ l: [54, -292 + wippe(t, 2, 2)], r: [-54, -276 + wippe(t, 2, 2)], ellbogen: 1 }),
  huefte: () => ({ l: [-72, -214], r: [72, -214], weit: 1 }),
  haelt: (t) => ({ l: [-38, -292], r: [38, -292 + wippe(t, 2.2, 3)], ding: [0, -318], ellbogen: 1, kopfY: 6 }),
  beschirmt: (t) => ({ l: RUHE[0], r: [176, -470 + wippe(t, 2, 3)], ding: [120, -700 + wippe(t, 2, 3)], gross: 4.4, dingDreh: -0.2, kopf: 0.03 }), // offener Schirm über dem Kopf
  zeigtdas: (t) => ({ l: RUHE[0], r: [150, -372 + wippe(t, 3, 4)], ding: [156, -430] }),
  traegt: (t) => ({ l: [-78, -286], r: [78, -286], ding: [0, -330], gross: 1.5, neig: -0.04, zitter: 0.6 }),
  gibt: (t, u) => { const p = sanft(u / 0.6); return { l: RUHE[0], r: [mische(80, 206, p), -316], ding: [mische(90, 222, p), -346], neig: 0.05 * p }; },
  nimmt: (t, u) => { const p = sanft((u - 0.35) / 0.5); return { l: RUHE[0], r: [mische(214, 70, p), mische(-318, -296, p)], ding: p > 0.05 ? [mische(226, 74, p), mische(-346, -330, p)] : null }; },
  liest: (t) => ({ l: [-62, -300], r: [62, -300 + wippe(t, 2, 2)], ding: [0, -312], gross: 1.35, kopfY: 10, runter: 1 }),
  schreibt: (t) => ({ l: [-66, -240], r: [52 + 14 * w(t * 9), -236 + 5 * w(t * 13)], neig: 0.05, kopfY: 12, runter: 1 }),
  tippt: (t) => ({ l: [-44, -244 + 6 * w(t * 17)], r: [44, -244 + 6 * w(t * 19 + 1)], neig: 0.02, runter: 0.5 }),
  telefon: (t) => ({ l: RUHE[0], r: [104, -470 + wippe(t, 3, 2)], ding: [116, -486], klein: 0.62, vorn: true, kopf: 0.07 }),
  handy: (t) => ({ l: RUHE[0], r: [48, -300], ding: [54, -330], klein: 0.62, runter: 1, kopfY: 10 }),
  trinkt: (t, u) => { const p = sanft((u - 0.2) / 0.5) * (1 - sanft((u - 1.9) / 0.5)); return { l: RUHE[0], r: [mische(70, 46, p), mische(-292, -424, p)], ding: [mische(76, 40, p), mische(-310, -446, p)], klein: 0.7, dingDreh: -0.5 * p, vorn: true, kopf: -0.08 * p }; },
  isst: (t) => { const p = (w(t * 5) + 1) / 2; return { l: [-60, -240], r: [mische(66, 38, p), mische(-270, -414, p)], ding: [mische(70, 36, p), mische(-292, -432, p)], klein: 0.5, vorn: true }; },
  klopft: (t) => ({ l: RUHE[0], r: [186 + 16 * w(t * 22), -384], neig: 0.06 }),
  oeffnet: (t, u) => ({ l: RUHE[0], r: [mische(196, 130, sanft((u - 0.4) / 0.6)), -276], neig: 0.05 }),
  schiebt: (t) => ({ l: [168, -300], r: [190, -262], neig: 0.24, geht: 0.6, zitter: 0.8 }),
  beugt: (t, u) => ({ l: [40, -110], r: [96, -96], neig: 0.55 * sanft(u / 0.4), kopfY: 6, runter: 1 }),
  schaut: (t, u) => ({ l: [-60, -214], r: [84, -210], neig: 0.17 * sanft(u / 0.4), kopf: 0.05 }), // beugt sich neugierig vor
  schleicht: (t) => ({ l: [60 + 10 * w(t * 4), -300], r: [104 + 10 * w(t * 4 + 2), -290], neig: 0.16, geht: 0.45, hops: 24, schulter: -10 }),
  geht: (t) => ({ l: [-52 - 58 * w(t * 7.5), -226], r: [52 + 58 * w(t * 7.5), -226], geht: 1, neig: 0.04 }),
  rennt: (t) => ({ l: [-20 - 110 * w(t * 13), -300], r: [20 + 110 * w(t * 13), -300], geht: 1.8, neig: 0.2, ellbogen: 1 }),
  faellt: (t, u) => ({ l: [-150, -520 + 20 * w(t * 20)], r: [150, -520 + 20 * w(t * 20 + 1)], neig: -0.3 - 0.9 * aus(u / 0.9), hops: 0, beine: 'zappelt' }),
  kniet: (t) => ({ l: [-30, -300], r: [30, -296 + wippe(t, 3, 3)], beine: 'kniet' }),
  streitet: (t) => ({ l: [-128 + 16 * w(t * 9), -330 - 34 * w(t * 8)], r: [160 + 18 * w(t * 11), -370 + 30 * w(t * 9)], neig: 0.09, kopf: wippe(t, 9, 0.05), finger: 'r' }),
  umarmt: () => ({ l: [96, -300], r: [128, -340], neig: 0.07, kopf: 0.12, vornArm: 1 }),
  troestet: () => ({ l: RUHE[0], r: [186, -386], neig: 0.05, kopf: 0.1 }),
  haendchen: () => ({ l: RUHE[0], r: [128, -214], kopf: 0.05 }),
  tanzt: (t) => ({ l: [-130, -330 - 130 * Math.max(0, w(t * 6))], r: [130, -330 - 130 * Math.max(0, -w(t * 6))], neig: 0.13 * w(t * 6), hops: -26 * Math.abs(w(t * 6)), kopf: wippe(t, 6, 0.1) }),
  betet: () => ({ l: [-9, -330], r: [11, -330], runter: 1, kopfY: 8 }),
  versteckt: (t) => ({ l: [-60, -400], r: [60, -400], zitter: 1.4, schulter: -14, tief: 40 }),
  putzt: (t) => ({ l: [-40, -270], r: [70 + 60 * w(t * 7), -300 + 24 * w(t * 14)], ding: [76 + 60 * w(t * 7), -320 + 24 * w(t * 14)], klein: 0.6 }),
  wirft: (t, u) => { const aus_ = sanft(u / 0.4), los = sanft((u - 0.5) / 0.16), v = Math.max(0, u - 0.6), r = [mische(mische(92, 6, aus_), 214, los), mische(mische(-206, -566, aus_), -392, los)]; return { l: [mische(-92, 120, aus_ * (1 - los)), mische(-206, -400, aus_ * (1 - los))], r, ding: v > 1.3 ? null : v ? [222 + 940 * v, -420 - 420 * v + 760 * v * v] : [r[0] + 4, r[1] - 34], dingDreh: v * 8, neig: mische(-0.16 * aus_, 0.2, los) }; },
  hackt: (t, u) => { const c = (u * 1.25) % 1, a = c < 0.55 ? sanft(c / 0.55) : 1 - sanft((c - 0.55) / 0.13), d = mische(1.75, -0.35, a), r = [mische(158, 78, a), mische(-222, -548, a)]; return { l: [r[0] - 62, r[1] + mische(-26, 34, a)], r, ding: [r[0] + Math.sin(d) * 58, r[1] - Math.cos(d) * 58], dingDreh: d, gross: 1.1, neig: mische(0.3, -0.1, a), ellbogen: 1 }; },
  graebt: (t, u) => { const a = 0.5 + 0.5 * w(u * 4.2); return { l: [mische(40, 70, a), mische(-262, -300, a)], r: [mische(104, 140, a), mische(-150, -232, a)], ding: [mische(118, 176, a), mische(-128, -206, a)], dingDreh: mische(-0.35, -0.95, a), gross: 1.15, neig: mische(0.44, 0.2, a), runter: 1 }; },
  springt: (t, u) => { const c = (u * 0.95) % 1, p = 4 * c * (1 - c); return { l: [-150, mische(-300, -590, p)], r: [150, mische(-300, -590, p)], hops: -250 * p, neig: 0.08, beine: p > 0.2 ? 'springt' : undefined }; },
  jongliert: (t) => ({ l: [-164, -284 + 26 * w(t * 7.4)], r: [164, -284 - 26 * w(t * 7.4)], kopf: -0.05 + 0.05 * w(t * 3.7), kopfY: -4, baelle: 3 }), // drei Bälle im Bogen, siehe wurfbahn
  kriecht: (t) => ({ l: [150, -150 + 14 * w(t * 5)], r: [196, -150 - 14 * w(t * 5)], neig: 0.92, kopf: -0.62, beine: 'kniet', ellbogen: 1, hops: 0 }),
  klettert: (t) => { const a = w(t * 4); return { l: [-34, -520 + 78 * a], r: [34, -520 - 78 * a], hops: -150 - 16 * Math.abs(a), beine: 'klettert', kopf: -0.06, neig: 0.03 * a, schulter: 5 * a }; },
  schwimmt: (t) => ({ l: [-150 + 40 * Math.cos(t * 5), -330 + 90 * w(t * 5)], r: [150 + 40 * Math.cos(t * 5 + 3), -330 + 90 * w(t * 5 + 3)], hops: 10 * w(t * 2.6), neig: 0.07 * w(t * 5) }),
  spielt: (t) => ({ l: [-104, -372 + wippe(t, 3, 6)], r: [44 + 18 * w(t * 11), -272 + 20 * w(t * 11)], ding: [-6, -306], gross: 1.7, dingDreh: -0.75, neig: 0.05 * w(t * 2.8), kopf: 0.09 * w(t * 2.8), kopfY: 6, runter: 0.6 }),
  reitet: (t) => ({ l: [38, -276 + wippe(t, 9, 7)], r: [84, -270 + wippe(t, 9, 7)], neig: 0.07 + 0.03 * w(t * 9), kopf: 0.02 * w(t * 9) }),
  salutiert: (t, u) => ({ l: [-88, -536 + 60 * (1 - feder(u / 0.3))], r: RUHE[1], vorn: true }),
};
// Ellbogen zeigen nach außen und unten, bei erhobenen Händen nach außen
const knick = (d, [ax, ay], [zx, zy]) => { const w = Math.atan2(zy - ay, zx - ax); let k = d; const probe = v => Math.cos(w + v * 0.8) * d * 0.8 + Math.sin(w + v * 0.8) * 0.6; k = probe(1) > probe(-1) ? 1 : -1; return k; };

// Handgelenk, Ellbogen: zwei gleich lange Knochen, das Gelenk knickt nach außen
function gelenk([ax, ay], [bx, by], a, b, seite) {
  const dx = bx - ax, dy = by - ay, d = klemm(Math.hypot(dx, dy), 12, a + b - 1), e = Math.atan2(dy, dx), k = Math.acos(klemm((a * a + d * d - b * b) / (2 * a * d), -1, 1)) * seite;
  return { mitte: [ax + Math.cos(e + k) * a, ay + Math.sin(e + k) * a], ende: [ax + Math.cos(e) * d, ay + Math.sin(e) * d] };
}

// ---------- Haare: hinten (vor dem Kopf gemalt) und vorn
const kappe = (rand, aus = 8) => pfad(p => { p.arc(0, 0, R + aus, Math.PI - 0.12 + (rand.tief || 0), 0.12 - (rand.tief || 0)); rand.pk.forEach(q => p.lineTo(...q)); p.closePath(); }); // Haar liegt wie eine Kappe auf dem Kopf
const weich = (pk, von = Math.PI + 0.02, bis = -0.02, r = R + 9) => pfad(p => { p.arc(0, 0, r, von, bis); let vor = [r, 0]; pk.forEach((q, i) => { const n = pk[i + 1]; if (n) p.quadraticCurveTo(q[0], q[1], (q[0] + n[0]) / 2, (q[1] + n[1]) / 2); else p.lineTo(...q); vor = q; }); p.closePath(); });
const HAARE = {
  glatze: {}, kurz: { vorn: v => weich([[104, -34], [70 + v, -62], [0 + v, -66], [-70 + v, -62], [-104, -34]]) },
  seite: { vorn: v => weich([[106, -20], [92 + v, -66], [10 + v, -40], [-58 + v, -78], [-92, -50], [-106, -16]]) },
  tolle: { vorn: v => pfad(p => { p.moveTo(-R - 4, -14); p.quadraticCurveTo(-R - 20, -110, -40, -R - 26); p.quadraticCurveTo(70, -R - 62, 112, -R + 14); p.quadraticCurveTo(R + 22, -60, R + 4, -14); p.quadraticCurveTo(92 + v, -58, 60 + v, -62); p.quadraticCurveTo(0 + v, -40, -66 + v, -66); p.quadraticCurveTo(-96, -48, -R - 4, -14); p.closePath(); }) },
  igel: { vorn: v => pfad(p => { p.moveTo(-R - 2, -16); for (let i = 0; i <= 8; i++) { const a = Math.PI + 0.12 + i / 8 * (Math.PI - 0.24), b = a + 0.16; p.lineTo(Math.cos(a) * (R + 40), Math.sin(a) * (R + 40)); if (i < 8) p.lineTo(Math.cos(b) * (R + 10), Math.sin(b) * (R + 10)); } p.lineTo(R + 2, -16); p.quadraticCurveTo(70 + v, -70, v, -64); p.quadraticCurveTo(-70 + v, -70, -R - 2, -16); p.closePath(); }) },
  locken: { hinten: () => kurve(Array.from({ length: 13 }, (_, i) => { const a = Math.PI * 0.86 + i / 12 * Math.PI * 1.28, r = R + (i % 2 ? 40 : 24); return [Math.cos(a) * r, Math.sin(a) * r]; }), true), vorn: v => pfad(p => { const pk = [[-100, -30], [-84, -70], [-50, -58], [-18, -80], [14, -60], [48, -80], [80, -58], [102, -30]]; p.moveTo(-R - 12, -10); p.arc(0, 0, R + 16, Math.PI + 0.1, -0.1); for (let i = pk.length - 1; i > 0; i--) { const a = pk[i], b = pk[i - 1]; p.quadraticCurveTo(a[0] + v, a[1] + 34, (a[0] + b[0]) / 2 + v, (a[1] + b[1]) / 2); } p.closePath(); }) },
  afro: { hinten: () => rund(0, -34, R + 62, R + 50), vorn: v => weich([[108, -36], [60 + v, -74], [v, -80], [-60 + v, -74], [-108, -36]], Math.PI + 0.1, -0.1, R + 14) },
  lang: { hinten: () => pfad(p => { p.moveTo(-R - 14, -10); p.arc(0, 0, R + 16, Math.PI, 0); p.quadraticCurveTo(R + 34, 120, R + 6, 178); p.quadraticCurveTo(0, 204, -R - 6, 178); p.quadraticCurveTo(-R - 34, 120, -R - 16, 0); p.closePath(); }), vorn: v => weich([[110, 34], [84 + v, -30], [40 + v, -80], [-6 + v, -92], [-52 + v, -70], [-92 + v, -24], [-110, 34]], Math.PI - 0.24, 0.24) },
  bob: { hinten: () => pfad(p => { p.moveTo(-R - 14, 0); p.arc(0, 0, R + 18, Math.PI, 0); p.quadraticCurveTo(R + 30, 78, R - 6, 96); p.lineTo(-R + 6, 96); p.quadraticCurveTo(-R - 30, 78, -R - 18, 0); p.closePath(); }), vorn: v => weich([[112, 26], [98 + v, -46], [60 + v, -48], [-60 + v, -48], [-98 + v, -46], [-112, 26]], Math.PI - 0.2, 0.2) },
  zopf: { hinten: () => pfad(p => { p.ellipse(R + 40, -10, 34, 78, 0.35, 0, 7); }), vorn: v => weich([[106, -18], [80 + v, -70], [10 + v, -58], [-50 + v, -84], [-106, -18]]) },
  zoepfe: { hinten: () => pfad(p => { p.ellipse(R + 26, 50, 30, 70, -0.18, 0, 7); p.moveTo(-R + 4, 50); p.ellipse(-R - 26, 50, 30, 70, 0.18, 0, 7); }), vorn: v => weich([[108, 0], [96 + v, -60], [0 + v, -96], [-96 + v, -60], [-108, 0]], Math.PI - 0.05, 0.05) },
  dutt: { hinten: () => rund(0, -R - 34, 50, 44), vorn: v => weich([[108, -10], [84 + v, -66], [0 + v, -88], [-84 + v, -66], [-108, -10]]) },
  kranz: { hinten: () => pfad(p => { for (const d of [-1, 1]) for (const [x, y, r] of [[R - 14, -44, 20], [R + 2, -22, 24], [R + 6, 14, 24], [R - 6, 46, 20]]) { p.moveTo(d * x + r, y); p.arc(d * x, y, r, 0, 7); } }) },
  tuch: { ganz: 1 },
};
export const HAAR_ARTEN = Object.keys(HAARE);

const HUETE = {
  muetze(s, f, v) { s.form(pfad(p => { p.moveTo(-R - 8, -46); p.quadraticCurveTo(-R + 4, -R - 48, 0, -R - 52); p.quadraticCurveTo(R - 4, -R - 48, R + 8, -46); p.closePath(); }), f, 1, [-R, -170, 2 * R, 130]); for (let i = -3; i <= 3; i++) s.strich(linie([i * 30 + v * 0.4, -88], [i * 22, -146]), 0.35, ton(f, -0.3)); s.form(eck(-R - 14, -80, 2 * R + 28, 42, 18), ton(f, 0.16), 1); s.form(rund(0, -R - 58, 24), ton(f, 0.3), 1); },
  kappe(s, f, v) { const d = v >= 0 ? 1 : -1; s.form(pfad(p => { p.moveTo(-R - 4, -36); p.quadraticCurveTo(-R + 6, -R - 34, 0, -R - 34); p.quadraticCurveTo(R - 6, -R - 34, R + 4, -36); p.closePath(); }), f, 1, [-R, -150, 2 * R, 110]); s.form(pfad(p => { p.moveTo(d * -20, -54); p.quadraticCurveTo(d * 110, -76, d * (R + 74), -34); p.quadraticCurveTo(d * 90, -20, d * -30, -34); p.closePath(); }), ton(f, -0.2), 1); s.form(rund(0, -R - 34, 11, 8), ton(f, 0.2), 0.8); },
  hut(s, f) { s.form(pfad(p => { p.moveTo(-78, -60); p.lineTo(-68, -158); p.quadraticCurveTo(-34, -186, 0, -166); p.quadraticCurveTo(34, -186, 68, -158); p.lineTo(78, -60); p.closePath(); }), f, 1, [-78, -180, 156, 120]); s.form(eck(-77, -92, 154, 26), ton(f, -0.45), 0.8); s.form(rund(0, -58, R + 58, 24), ton(f, 0.08), 1); },
  stroh(s) { HUETE.hut(s, '#e8c56a'); }, zylinder(s, f) { s.form(eck(-72, -232, 144, 176, 8), f, 1, [-72, -232, 144, 170]); s.form(eck(-72, -96, 144, 26), '#a3303f', 0.8); s.form(rund(0, -58, R + 34, 20), f, 1); },
  polizei(s, f) { s.form(pfad(p => { p.moveTo(-R + 4, -74); p.quadraticCurveTo(-R - 46, -132, -70, -158); p.quadraticCurveTo(0, -186, 70, -158); p.quadraticCurveTo(R + 46, -132, R - 4, -74); p.closePath(); }), f, 1, [-R - 30, -170, 2 * R + 60, 110]); s.form(eck(-R + 2, -88, 2 * R - 4, 32, 10), ton(f, -0.4), 1); s.form(pfad(p => { p.moveTo(-84, -58); p.quadraticCurveTo(0, -22, 84, -58); p.closePath(); }), '#1c1b24', 1); s.form(vieleck([0, -150], [18, -138], [14, -112], [0, -102], [-14, -112], [-18, -138]), '#f2c14b', 0.8); },
  kapitaen(s) { HUETE.polizei(s, '#f4f4f2'); }, koch(s) { s.form(pfad(p => { p.moveTo(-74, -66); p.lineTo(-78, -140); p.arc(-70, -176, 44, 2.2, -0.9); p.arc(0, -206, 50, 3.6, -0.4); p.arc(70, -176, 44, -2.2, 0.9); p.lineTo(74, -66); p.closePath(); }), '#ffffff', 1, [-110, -240, 220, 180]); s.form(eck(-78, -98, 156, 36, 6), '#efeff2', 1); },
  // Ritterhelm: offenes Visier, Wangenklappen, Federbusch
  ritter(s, f) { f = f || '#aeb7c4'; s.form(pfad(p => { p.moveTo(8, -150); p.bezierCurveTo(-30, -250, -150, -230, -168, -120); p.bezierCurveTo(-130, -160, -70, -170, 8, -150); p.closePath(); }), '#c8303c', 1); for (const d of [-1, 1]) s.form(vieleck([d * (R + 12), -44], [d * (R - 20), -44], [d * (R - 26), 46], [d * (R - 2), 74], [d * (R + 14), 30]), ton(f, -0.1), 1); s.form(pfad(p => { p.moveTo(-R - 14, -40); p.arc(0, -40, R + 14, Math.PI, 0); p.closePath(); }), f, 1, [-R, -170, 2 * R, 130]); s.form(pfad(p => { p.moveTo(-R - 22, -56); p.quadraticCurveTo(0, -20, R + 22, -56); p.quadraticCurveTo(R + 10, -112, 0, -118); p.quadraticCurveTo(-R - 10, -112, -R - 22, -56); p.closePath(); }), ton(f, 0.14), 1); for (const x of [-46, -16, 16, 46]) s.strich(linie([x, -94], [x * 1.12, -62]), 1); s.form(rund(-R - 6, -52, 10), '#f2c14b', 0.6); s.form(rund(R + 6, -52, 10), '#f2c14b', 0.6); },
  helm(s, f) { s.form(pfad(p => { p.moveTo(-R - 12, -44); p.arc(0, -40, R + 12, Math.PI, 0); p.closePath(); }), f, 1, [-R, -170, 2 * R, 130]); s.form(eck(-R - 26, -58, 2 * R + 52, 24, 12), ton(f, -0.12), 1); s.form(eck(-18, -164, 36, 108, 12), ton(f, 0.25), 0.8); },
  // Fliegerhaube aus Leder, Brille auf der Stirn
  flieger(s, f, v) { f = f || '#6b4a32'; const p = pfad(q => { q.moveTo(-R - 6, 52); q.quadraticCurveTo(-R - 26, -20, -R - 4, -64); q.quadraticCurveTo(-60, -R - 26, 0, -R - 26); q.quadraticCurveTo(60, -R - 26, R + 4, -64); q.quadraticCurveTo(R + 26, -20, R + 6, 52); q.quadraticCurveTo(R - 4, 66, R - 14, 44); q.quadraticCurveTo(R - 6, -20, 66, -56); q.quadraticCurveTo(0, -74, -66, -56); q.quadraticCurveTo(-R + 6, -20, -R + 14, 44); q.quadraticCurveTo(-R + 4, 66, -R - 6, 52); q.closePath(); }); s.form(p, f, 1, [-R, -140, 2 * R, 190]); s.strich(pfad(q => { q.moveTo(0, -R - 26); q.lineTo(v * 0.3, -70); }), 0.5, ton(f, -0.4)); for (const d of [-1, 1]) { s.form(rund(d * (R + 4), 8, 22, 30), ton(f, -0.18), 0.8); s.form(rund(d * (R + 4), 8, 10, 14), ton(f, -0.4), 0.4); } s.strich(pfad(q => { q.moveTo(-R - 2, -64); q.quadraticCurveTo(0, -R - 6, R + 2, -64); }), 2.2, '#2b2530'); for (const d of [-1, 1]) { s.form(rund(d * 40 + v * 0.6, -92, 37, 25, d * 0.16), '#c9a86a', 0.9); s.form(rund(d * 40 + v * 0.6, -92, 27, 17, d * 0.16), '#9cc3cf', 0.6); s.strich(pfad(q => { q.moveTo(d * 40 + v * 0.6 - 14, -88); q.lineTo(d * 40 + v * 0.6 - 2, -102); }), 0.5, '#ffffff'); } },
  schiff(s, f) { s.form(pfad(p => { p.moveTo(-R - 2, -52); p.quadraticCurveTo(-60, -R - 44, 34, -R - 46); p.quadraticCurveTo(R + 8, -R - 14, R + 2, -52); p.quadraticCurveTo(0, -84, -R - 2, -52); p.closePath(); }), f, 1, [-R, -160, 2 * R, 110]); s.strich(pfad(p => { p.moveTo(-R + 6, -66); p.quadraticCurveTo(10, -128, R - 4, -70); }), 0.7, ton(f, -0.35)); },
  verband(s, f, v) { s.form(pfad(p => { p.moveTo(-R - 2, -30); p.quadraticCurveTo(-R + 2, -R + 6, -84, -84); p.quadraticCurveTo(0, -R - 20, 84, -84); p.quadraticCurveTo(R - 2, -R + 6, R + 2, -30); p.quadraticCurveTo(0, -72, -R - 2, -30); p.closePath(); }), '#f7f3ea', 0.9); s.strich(pfad(p => { p.moveTo(-R + 4, -52); p.quadraticCurveTo(0, -98, R - 4, -52); }), 0.4, '#b9b2a4'); s.form(rund(44 + v * 0.5, -84, 19, 13, 0.3), '#c23b38', 0); },
  krone(s) { s.form(vieleck([-86, -62], [-98, -164], [-48, -118], [0, -182], [48, -118], [98, -164], [86, -62]), '#f5c542', 1, [-90, -180, 180, 120]); for (const x of [-50, 0, 50]) s.form(rund(x, -86, 10), x ? '#e5435a' : '#4aa8ff', 0.6); },
  tuch(s, f) { s.form(pfad(p => { p.arc(0, 0, R + 24, 0, 7); p.moveTo(84, 6); p.ellipse(0, 6, 84, 90, 0, 0, 7, true); }), null, 0); }, // wird als eigene Schicht gemalt
  party(s, f) { s.form(vieleck([-54, -86], [8, -236], [58, -82]), f, 1, [-54, -230, 110, 140]); s.form(rund(8, -238, 18), '#ffd23f', 0.8); }, kopfhoerer(s, f) { s.strich(pfad(p => p.arc(0, -4, R + 16, Math.PI * 1.02, -0.06)), 3.2); s.strich(pfad(p => p.arc(0, -4, R + 16, Math.PI * 1.02, -0.06)), 1.6, f); for (const d of [-1, 1]) s.form(eck(d * (R + 8) - 22, -34, 44, 74, 18), f, 1); },
  matrose(s) { s.form(eck(-82, -128, 164, 58, 18), '#ffffff', 1); s.form(eck(-82, -88, 164, 18, 6), '#2f5fa8', 0.7); },
};
export const HUT_ARTEN = Object.keys(HUETE);

// ---------- Gesicht
function mund(s, art, x, y, redet, t, alt) {
  const g = s.g, k = s.look.mundGr || 1, F = s.look.linienFarbe; g.save(); g.translate(x, y); g.scale(k, k);
  if (redet > 0.12) { // der Mund geht beim Reden auf und zu
    const h = 8 + 24 * redet, br = art === 'laecheln' || art === 'lach' || art === 'grins' ? 34 : 25, p = pfad(q => { q.moveTo(-br, -4); q.quadraticCurveTo(0, art === 'traurig' || art === 'wein' ? -16 : -2, br, -4); q.quadraticCurveTo(br * 0.9, h, 0, h + 4); q.quadraticCurveTo(-br * 0.9, h, -br, -4); q.closePath(); });
    s.form(p, '#6b1a2c', 0.75); s.in(p, () => { g.fillStyle = '#fff'; g.fillRect(-br, -14, 2 * br, 15); g.fillStyle = '#f0788a'; g.beginPath(); g.ellipse(0, h + 6, br * 0.7, h * 0.45, 0, 0, 7); g.fill(); }); s.strich(p, 0.75); g.restore(); return;
  }
  if (art === 'strich') s.strich(linie([-19, 0], [19, 0]), 0.85); else if (art === 'klein') s.strich(linie([-10, 0], [10, 1]), 0.85);
  else if (art === 'laecheln') s.strich(pfad(p => { p.moveTo(-28, -6); p.quadraticCurveTo(0, 20, 28, -6); }), 0.85); else if (art === 'traurig') s.strich(pfad(p => { p.moveTo(-26, 10); p.quadraticCurveTo(0, -14, 26, 10); }), 0.85);
  else if (art === 'schief') s.strich(pfad(p => { p.moveTo(-24, 6); p.quadraticCurveTo(4, 6, 24, -7); }), 0.85); else if (art === 'wellig') s.strich(pfad(p => { p.moveTo(-28, 2); for (let i = 0; i < 4; i++) p.quadraticCurveTo(-21 + i * 14, i % 2 ? 11 : -9, -14 + i * 14, 2); }), 0.85);
  else if (art === 'grins') { const p = pfad(q => { q.moveTo(-34, -10); q.quadraticCurveTo(0, 6, 36, -14); q.quadraticCurveTo(26, 22, -2, 20); q.quadraticCurveTo(-28, 16, -34, -10); q.closePath(); }); s.form(p, '#fff', 0.8); s.strich(linie([-26, 5], [30, 2]), 0.35); }
  else if (art === 'zaehne') { const p = eck(-30, -13, 60, 27, 11); s.form(p, '#fff', 0.8); s.strich(linie([-30, 0], [30, 0]), 0.4); for (const d of [-15, 0, 15]) s.strich(linie([d, -12], [d, 13]), 0.4); }
  else if (art === 'lach' || art === 'wein') { const p = art === 'lach' ? pfad(q => { q.moveTo(-40, -14); q.quadraticCurveTo(0, -2, 40, -14); q.quadraticCurveTo(38, 36, 0, 38); q.quadraticCurveTo(-38, 36, -40, -14); q.closePath(); }) : pfad(q => { q.moveTo(-32, 20); q.quadraticCurveTo(-30, -14, 0, -14); q.quadraticCurveTo(30, -14, 32, 20); q.quadraticCurveTo(0, 6, -32, 20); q.closePath(); }); s.form(p, '#6b1a2c', 0.8); s.in(p, () => { g.fillStyle = '#fff'; if (art === 'lach') g.fillRect(-40, -18, 80, 20); g.fillStyle = '#f0788a'; g.beginPath(); g.ellipse(0, 38, 24, 14, 0, 0, 7); g.fill(); }); s.strich(p, 0.8); }
  else if (art === 'offen') s.form(rund(0, 8, 16, 22), '#6b1a2c', 0.8);
  g.restore();
}
const blinzelt = (t, n) => { const x = (t + n * 1.37) % (2.7 + n % 1.3); return x < 0.13 ? 1 : 0; };

// Hohe glänzende Augen mit farbiger Iris und dickem Wimpernbogen
const IRIS = ['#3f7fd8', '#8a4fd0', '#2f9a72', '#b8602c', '#c23a5c', '#4a5a78'];
function animeAuge(s, f, m, x, y, d, bx, by, lid, nr) {
  const g = s.g, b = 25, h = 36 * (f.alter === 'kind' ? 1.12 : 1), auf = 1 - klemm(lid - 0.1) * 0.8, H2 = h * auf, p = pfad(q => { q.moveTo(x - b, y - H2 * 0.3); q.bezierCurveTo(x - b * 0.8, y - H2 * 1.12, x + b * 0.8, y - H2 * 1.12, x + b, y - H2 * 0.3); q.bezierCurveTo(x + b * 0.95, y + h * 0.75, x + b * 0.5, y + h, x, y + h); q.bezierCurveTo(x - b * 0.5, y + h, x - b * 0.95, y + h * 0.75, x - b, y - H2 * 0.3); q.closePath(); });
  g.fillStyle = '#fff'; g.fill(p); s.in(p, () => { const c = f.auge || IRIS[nr % IRIS.length], ix = x + bx * 7, iy = y + 5 + by * 7, r = m.pup ? 0.7 : 1, v = g.createLinearGradient(0, iy - 30, 0, iy + 30); v.addColorStop(0, ton(c, -0.55)); v.addColorStop(0.55, c); v.addColorStop(1, ton(c, 0.55)); if (m.herz) { s.form(herzPfad(ix, iy, 20), '#ff4d6d', 0); return; } g.fillStyle = v; g.beginPath(); g.ellipse(ix, iy, 18 * r, 28 * r, 0, 0, 7); g.fill(); g.strokeStyle = ton(c, -0.65); g.lineWidth = 3; g.stroke(); g.fillStyle = '#17101c'; g.beginPath(); g.ellipse(ix, iy - 1, 8 * r, 14 * r, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - 7, iy - 13, 7, 8.5, 0, 0, 7); g.fill(); g.beginPath(); g.arc(ix + 7, iy + 12, 4, 0, 7); g.fill(); g.fillStyle = 'rgba(40,20,60,.22)'; g.fillRect(x - 40, y - 60, 80, 60 - H2 * 0.42); });
  s.strich(pfad(q => { q.moveTo(x - b - (d < 0 ? 5 : 0), y - H2 * 0.24); q.bezierCurveTo(x - b * 0.8, y - H2 * 1.16, x + b * 0.8, y - H2 * 1.16, x + b + (d > 0 ? 5 : 0), y - H2 * 0.24); }), f.wimpern ? 2.6 : 2); s.strich(pfad(q => { q.moveTo(x - 9, y + h + 1); q.lineTo(x + 9, y + h + 1); }), 0.8);
}
export function gesicht(s, f, st, m, nr) {
  const { g, look } = s, t = st.t, F = look.linienFarbe, v = st.dreh * 40, hy = (st.runter || 0) * 14 + (st.hoch || 0) * -12, art = look.augen, bx = klemm(st.blick?.[0] ?? st.dreh * 0.8, -1, 1), by = klemm((st.blick?.[1] ?? 0) + (st.runter || 0) * 0.8, -1, 1), alt = f.alter === 'alt';
  const ab = art === 'anime' ? 47 : art === 'gross' ? 37 : art === 'punkt' ? 38 : 41, rr = (art === 'gross' ? 36 : 27) * (f.alter === 'kind' ? 1.1 : 1), ay = -8 + hy;
  if (m.wange || f.wangen) for (const d of [-1, 1]) { g.fillStyle = `rgba(255,120,120,${m.wange ? 0.42 : 0.24})`; g.beginPath(); g.ellipse(d * 66 + v * 0.7, 32 + hy, 17, 10, 0, 0, 7); g.fill(); }
  if (m.rot) { g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip(); const q = g.createLinearGradient(0, -R, 0, R * 0.8), a = 0.5 * aus((st.u ?? 1) / 0.6); q.addColorStop(0, `rgba(232,40,30,${a})`); q.addColorStop(1, 'rgba(232,40,30,0)'); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); }
  const zu = m.lid < 1 && m.mund !== 'offen' && blinzelt(t, nr);
  for (const d of [-1, 1]) {
    const x = d * ab + v, lid = zu ? 1 : m.lid;
    if (lid >= 1) s.strich(pfad(p => { p.moveTo(x - rr * 0.8, ay + (m.bogen ? 6 : 0)); p.quadraticCurveTo(x, ay + (m.bogen ? -22 : 14), x + rr * 0.8, ay + (m.bogen ? 6 : 0)); }), 0.9);
    else if (art === 'anime') animeAuge(s, f, m, x, ay, d, bx, by, lid, nr);
    else if (m.herz) s.form(herzPfad(x, ay + 2, 24), '#ff4d6d', 0.6);
    else if (art === 'punkt') { const hx = 13 * (m.pup ? 0.9 : 1), hh = 19 * (1 - klemm(m.lid - 0.12) * 0.9); if (m.pup) { s.form(rund(x, ay, 24, 25), '#fff', 0.8); g.fillStyle = F; g.beginPath(); g.arc(x + bx * 6, ay + by * 6, 8, 0, 7); g.fill(); } else { g.fillStyle = F; g.beginPath(); g.ellipse(x + bx * 9, ay + by * 7 + (19 - hh), hx, Math.max(4, hh), 0, 0, 7); g.fill(); if (m.lid > 0.25) s.strich(linie([x + bx * 9 - 20, ay + by * 7 - hh * 0.6 + 6], [x + bx * 9 + 20, ay + by * 7 - hh * 0.6 + 6]), 0.8); } }
    else {
      const p = rund(x, ay, rr, rr * 1.06); g.fillStyle = look.augenWeiss || '#fff'; g.fill(p);
      s.in(p, () => { const pr = rr * 0.42 * (m.pup || 1), px = x + bx * rr * 0.46, py = ay + by * rr * 0.42; g.fillStyle = F; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px + pr * 0.35, py - pr * 0.4, pr * 0.32, 0, 7); g.fill();
        if (lid > 0) { g.fillStyle = ton(f.haut, look.haut === 'weiss' ? -0.1 : -0.12); g.fillRect(x - rr - 4, ay - rr - 8, 2 * rr + 8, 8 + 2 * rr * lid); s.strich(linie([x - rr, ay - rr + 2 * rr * lid], [x + rr, ay - rr + 2 * rr * lid]), 0.7); } if (m.unten) { g.fillStyle = ton(f.haut, -0.1); g.fillRect(x - rr - 4, ay + rr - 2 * rr * m.unten, 2 * rr + 8, 60); s.strich(linie([x - rr, ay + rr - 2 * rr * m.unten], [x + rr, ay + rr - 2 * rr * m.unten]), 0.7); } });
      s.strich(p, 0.8);
    }
    if (f.wimpern && lid < 1) for (const k of [0, 1]) s.strich(linie([x + d * rr * (0.78 - 0.3 * k), ay - rr * (0.62 + 0.24 * k)], [x + d * rr * (1.25 - 0.42 * k), ay - rr * (0.98 + 0.28 * k)]), 0.6);
    if (alt) s.strich(pfad(p => { p.moveTo(x - 18, ay + rr + 9); p.quadraticCurveTo(x, ay + rr + 17, x + 18, ay + rr + 9); }), 0.35);
    const [innen, aussen] = m.b, hoch = ay - rr - 17 - (m.einBraue && d > 0 ? 16 : 0), bf = f.haar === 'glatze' && !f.haarfarbe ? F : ton(f.haarfarbe || '#3a2a22', alt ? 0 : -0.15);
    const br = pfad(p => { p.moveTo(x - d * 23, hoch + innen); p.quadraticCurveTo(x + d * 2, hoch + (innen + aussen) / 2 - 7, x + d * 25, hoch + aussen); }); g.lineCap = 'round'; s.strich(br, look.brauen || 1.25, look.haut === 'weiss' ? F : bf);
  }
  if (f.nase === 'rot') { g.save(); g.globalAlpha *= 0.9; g.fillStyle = '#fdfaf4'; g.beginPath(); g.ellipse(v, 58 + hy, 50, 27, 0, 0, 7); g.fill(); g.restore(); s.form(rund(v * 1.35, 24 + hy, 21), '#e0242c', 0.8); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(v * 1.35 - 7, 16 + hy, 6, 4.5, -0.6, 0, 7); g.fill(); }
  else if (look.nase === 'klein') s.strich(linie([v * 1.2 + 2, 26 + hy], [v * 1.2 + 6, 31 + hy]), 0.7, ton(f.haut, -0.45)); else if (look.nase) s.strich(pfad(p => { p.moveTo(v * 1.2 - 5, 20 + hy); p.quadraticCurveTo(v * 1.2 + 9, 30 + hy, v * 1.2 - 4, 33 + hy); }), 0.5, ton(f.haut, -0.4));
  const my = 58 + hy, redet = (st.redet || 0) * (0.45 + 0.55 * Math.abs(Math.sin(t * 13) * Math.sin(t * 7.3 + 1)));
  if (f.bart === 'stoppeln') { g.fillStyle = ton('#3a3a44', 0.1); for (let i = 0; i < 26; i++) { const a = 0.35 + (i % 13) / 12 * 2.44, r = R * (0.72 + 0.17 * (i > 12 ? 1 : 0)); g.beginPath(); g.arc(Math.cos(a) * r + v * 0.35, Math.sin(a) * r, 2.3, 0, 7); g.fill(); } }
  if (f.bart === 'voll' || f.bart === 'lang') { const tief = f.bart === 'lang' ? 215 : R + 26, p = pfad(q => { q.moveTo(-R + 1, 12); if (f.bart === 'lang') { q.quadraticCurveTo(-R - 6, 96, -44, tief - 14); q.quadraticCurveTo(0, tief + 14, 44, tief - 14); q.quadraticCurveTo(R + 6, 96, R - 1, 12); } else for (let i = 1; i <= 7; i++) { const a = Math.PI - 0.12 - i * (Math.PI - 0.24) / 7, am = a + (Math.PI - 0.24) / 14; q.quadraticCurveTo(Math.cos(am) * (R + 30), 4 + Math.sin(am) * (R + 34), Math.cos(a) * (R + 2), 4 + Math.sin(a) * (R + 10)); } q.quadraticCurveTo(80 + v * 0.5, 34, 56 + v * 0.8, 66 + hy); q.quadraticCurveTo(v, 100 + hy, -56 + v * 0.8, 66 + hy); q.quadraticCurveTo(-80 + v * 0.5, 34, -R + 1, 12); q.closePath(); }); s.form(p, f.haarfarbe, 1, [-R, 0, 2 * R, tief]); }
  if (f.bart === 'spitz') s.form(pfad(p => { p.moveTo(-20 + v, 84 + hy); p.quadraticCurveTo(v, 78 + hy, 20 + v, 84 + hy); p.quadraticCurveTo(14 + v, 126 + hy, v, 134 + hy); p.quadraticCurveTo(-14 + v, 126 + hy, -20 + v, 84 + hy); p.closePath(); }), f.haarfarbe, 0.7);
  mund(s, m.mund, v * 1.05, my, redet, t, alt);
  if (['schnurr', 'spitz', 'lang'].includes(f.bart)) s.form(pfad(p => { const y = my - 20; p.moveTo(v, y - 4); p.quadraticCurveTo(v + 26, y - 18, v + 46, y + 9); p.quadraticCurveTo(v + 24, y + 13, v, y + 6); p.quadraticCurveTo(v - 24, y + 13, v - 46, y + 9); p.quadraticCurveTo(v - 26, y - 18, v, y - 4); p.closePath(); }), ton(f.haarfarbe || '#2a2026', -0.05), 0.7);
  if (f.brille) { const e = f.brille, gl = e === 'sonne' ? 'rgba(20,20,34,.92)' : 'rgba(190,225,255,.22)'; for (const d of [-1, 1]) { const x = d * (ab + 1) + v, p = e === 'rund' ? rund(x, ay, rr + 9) : eck(x - rr - 9, ay - rr - 3, 2 * rr + 18, 2 * rr + 8, 12); s.form(p, gl, 0.9); s.strich(linie([x + d * (rr + 9), ay - 4], [d * (R - 2), ay - 12]), 0.7); } s.strich(linie([v - ab + rr + 6, ay - 4], [v + ab - rr - 6, ay - 4]), 0.7); }
  if (m.traene || st.traene) for (const d of [-1, 1]) { const q = (t * 0.9 + (d > 0 ? 0.5 : 0)) % 1, x = d * (ab + 6) + v, y = ay + rr + 60 * q; g.globalAlpha = 1 - q * 0.6; s.form(tropfen(x, y, 11), '#6cc7ff', 0.5); g.globalAlpha = 1; }
  if (m.schweiss) { const q = (t * 0.55) % 1; g.globalAlpha = 1 - q * q; s.form(tropfen(v * 0.3 + (st.dreh > 0 ? -1 : 1) * 84, -62 + 56 * q, 13), '#8fd8ff', 0.6); g.globalAlpha = 1; }
}
const tropfen = (x, y, r) => pfad(p => { p.moveTo(x, y - r * 1.7); p.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x + r, y + r * 0.3); p.arc(x, y + r * 0.3, r, 0, Math.PI); p.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.7); p.closePath(); });
export const herzPfad = (x, y, r) => pfad(p => { p.moveTo(x, y + r); p.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.9, y - r * 1.25, x, y - r * 0.4); p.bezierCurveTo(x + r * 0.9, y - r * 1.25, x + r * 1.7, y - r * 0.1, x, y + r); p.closePath(); });

export function maleKopf(s, f, st, nr = 0) {
  if (s.look.riss) s = rissStift(s);
  const { g } = s, h = HAARE[f.haar] || HAARE.glatze, hf = f.haarfarbe || '#3a2a22', m = GEFUEHLE[st.gefuehl] || GEFUEHLE.neutral, v = st.dreh * 20, tuch = f.haar === 'tuch' || f.hut === 'tuch', unterHut = f.hut && !['party', 'krone', 'kopfhoerer', 'tuch'].includes(f.hut);
  if (tuch) s.form(rund(0, 8, R + 26, R + 34), f.hutfarbe || f.farbe2 || '#d8c9b4', 1, [-R - 26, -R, 2 * R + 52, 2 * R + 60]);
  if (h.hinten && !(unterHut && ['dutt', 'afro'].includes(f.haar))) s.form(h.hinten(), ton(hf, -0.12), 1);
  if (!tuch) for (const d of [-1, 1]) { const x = d * (R - 4) - v * 0.5; if (st.ruecken || d * st.dreh < 0.5) s.form(rund(x, 8, 17, 24), f.haut, 0.9); } // Ohren
  const kinn = s.look.kinn && !tuch && !st.ruecken, schale = kinn ? pfad(p => { const c = v * 0.7; p.moveTo(-R + 4, -14); p.arc(0, -10, R - 4, Math.PI, 0); p.bezierCurveTo(R - 4, 46, 62 + c, 92, 20 + c, 118); p.quadraticCurveTo(c, 126, -20 + c, 118); p.bezierCurveTo(-62 + c, 92, -R + 4, 46, -R + 4, -14); p.closePath(); }) : rund(0, 0, tuch ? R - 14 : R); s.form(schale, f.haut, 1.12, [-R, -R, 2 * R, 2 * R]);
  if (f.ohrring) for (const d of [-1, 1]) s.form(rund(d * (R + 2) - v * 0.5, 44, 8), '#f5c542', 0.5);
  if (st.ruecken) { if (f.haar === 'kranz') s.form(pfad(p => { p.moveTo(-R - 6, -8); p.quadraticCurveTo(0, 26, R + 6, -8); p.quadraticCurveTo(R, 84, 0, 88); p.quadraticCurveTo(-R, 84, -R - 6, -8); p.closePath(); }), hf, 1, [-R, -R, 2 * R, 2 * R]); if (f.haar !== 'glatze' && f.haar !== 'kranz' && !tuch) { s.form(pfad(p => { p.arc(0, 0, R + 6, Math.PI * 0.93, Math.PI * 0.07); p.quadraticCurveTo(60, 74, 0, 70); p.quadraticCurveTo(-60, 74, -R, 20); p.closePath(); }), hf, 1, [-R, -R, 2 * R, 2 * R]); if (h.hinten && ['lang', 'bob'].includes(f.haar)) s.form(h.hinten(), hf, 1, [-R, -R, 2 * R, 3 * R]); } }
  else {
    gesicht(s.licht || s, s.licht ? { ...f, haut: '#050303', brille: f.brille === 'sonne' ? 'rund' : f.brille } : f, st, m, nr);
    if (h.vorn) { s.form(h.vorn(v), hf, 1, [-R, -R - 20, 2 * R, R]); if (!unterHut && s.look.haarlinien !== 0) { g.save(); g.clip(h.vorn(v)); for (let i = -2; i <= 2; i++) s.strich(pfad(p => { p.moveTo(i * 34 + v, -R - 6); p.quadraticCurveTo(i * 44 + v, -84, i * 40 + v * 1.4, -58); }), 0.3, ton(hf, -0.35)); if (s.look.kinn) { s.strich(pfad(p => { p.moveTo(-74 + v, -78); p.quadraticCurveTo(v, -112, 74 + v, -78); }), 3, ton(hf, 0.42)); s.strich(pfad(p => { p.moveTo(-52 + v, -92); p.quadraticCurveTo(v - 6, -112, 30 + v, -100); }), 1, ton(hf, 0.75)); } g.restore(); if (s.look.kinn) for (const [a, b, c] of [[-62, 26, 30], [-22, 30, 44], [20, 28, 34], [58, 22, 22]]) s.form(pfad(p => { p.moveTo(a - b + v, -76); p.quadraticCurveTo(a + v, -52, a + 8 + v * 1.4, -46 + c * 0.7); p.quadraticCurveTo(a + b * 0.8 + v, -50, a + b + v, -78); p.closePath(); }), hf, 0.7); } }
  }
  if (f.hut && HUETE[f.hut]) { g.save(); g.translate(v * 0.25, -8); HUETE[f.hut](s, f.hutfarbe || '#c8323c', v); if (s.look.gewebe && f.hut === 'muetze') s.in(eck(-R - 6, -168, 2 * R + 12, 124, 40), () => { g.globalCompositeOperation = 'source-atop'; strick(g, 0.9); }); g.restore(); }
}

// Bohnenkörper ohne Hals und das gestrickte Muster für die Aufsteller (Look papp)
const bohne = (o, u, br, lang) => { const a = 58 * br, b = (lang ? 92 : 80) * br, m = (o + u) / 2; return pfad(q => { q.moveTo(0, o - 26); q.bezierCurveTo(a * 0.8, o - 26, a * 1.1, o + 20, b * 0.96, m); q.bezierCurveTo(b * 1.08, u - 46, b * 0.86, u, 0, u); q.bezierCurveTo(-b * 0.86, u, -b * 1.08, u - 46, -b * 0.96, m); q.bezierCurveTo(-a * 1.1, o + 20, -a * 0.8, o - 26, 0, o - 26); q.closePath(); }); };
let strickBild = null; function strick(g, staerke = 1) { if (!strickBild) { strickBild = document.createElement('canvas'); strickBild.width = 40; strickBild.height = 36; const h = strickBild.getContext('2d'); h.lineCap = h.lineJoin = 'round'; for (const [f, d] of [['rgba(12,4,20,.42)', 0], ['rgba(255,255,255,.30)', 4]]) { h.strokeStyle = f; h.lineWidth = 3.2; for (const y of [-18, 0, 18, 36]) { h.beginPath(); h.moveTo(-20, y + d); h.lineTo(0, y + 13 + d); h.lineTo(20, y + d); h.lineTo(40, y + 13 + d); h.lineTo(60, y + d); h.stroke(); } } } const m = g.createPattern(strickBild, 'repeat'); m.setTransform(new DOMMatrix([0.5, 0, 0, 0.5, 0, 0])); g.save(); g.globalAlpha *= staerke; g.fillStyle = m; g.fillRect(-300, -760, 600, 900); g.restore(); }
// ---------- Kleidung auf dem Oberkörper
function kleidung(s, f, st, br) {
  const { g } = s, F = f.farbe, zwei = f.farbe2 || ton(F, -0.35), art = f.kleid, lang = { kleid: -84, mantel: -104, kittel: -112, umhang: -70, nachthemd: -60 }[art], o = SCHULTER - 24 + (st.schulter || 0), unten = lang ?? HUEFTE + 10, sb = 66 * br, ub = (lang ? (art === 'kleid' ? 104 : 82) : 62) * br;
  const p = pfad(q => { q.moveTo(-34 * br, o); q.lineTo(34 * br, o); q.quadraticCurveTo(sb + 6, o + 2, sb + 6, o + 34); if (art === 'kleid') { q.quadraticCurveTo(48 * br, -270, 56 * br, -238); q.quadraticCurveTo(70 * br, -160, ub, unten); q.quadraticCurveTo(0, unten + 16, -ub, unten); q.quadraticCurveTo(-70 * br, -160, -56 * br, -238); q.quadraticCurveTo(-48 * br, -270, -sb - 6, o + 34); } else { q.lineTo(ub, unten - 8); q.quadraticCurveTo(ub, unten, ub - 10, unten); q.lineTo(-ub + 10, unten); q.quadraticCurveTo(-ub, unten, -ub, unten - 8); q.lineTo(-sb - 6, o + 34); } q.quadraticCurveTo(-sb - 6, o + 2, -34 * br, o); q.closePath(); });
  const rumpf = s.look.bohne && !['kleid', 'umhang', 'nachthemd'].includes(art) ? bohne(o, lang ? unten : HUEFTE + 38, br, lang) : p; s.form(rumpf, F, 0, [-sb, o, 2 * sb, unten - o]);
  s.in(rumpf, () => {
    const kragen = (farbe, tief = 36) => s.form(vieleck([-34, o - 6], [34, o - 6], [0, o + tief]), farbe, 0.8), knoepfe = (n, x = 0, farbe = zwei) => { for (let i = 0; i < n; i++) s.form(rund(x, o + 62 + i * 42, 6), farbe, 0.5); };
    if (st.ruecken) { if (art === 'streifen') for (let y = o + 18; y < unten; y += 44) { g.fillStyle = zwei; g.fillRect(-120, y, 240, 22); } return; }
    if (art === 'hemd') { kragen(f.haut, 20); s.strich(linie([0, o + 20], [0, unten]), 0.5); knoepfe(4); s.form(vieleck([-34, o - 6], [-4, o + 20], [-26, o + 38]), ton(F, 0.35), 0.7); s.form(vieleck([34, o - 6], [4, o + 20], [26, o + 38]), ton(F, 0.35), 0.7); if (f.krawatte) s.form(vieleck([-9, o + 18], [9, o + 18], [15, o + 116], [0, o + 136], [-15, o + 116]), f.krawatte, 0.7); }
    else if (art === 'anzug' || art === 'weste') { kragen('#fbfbf8', 104); if (f.fliege) s.form(pfad(q => { q.moveTo(0, o + 18); q.lineTo(-24, o + 4); q.lineTo(-24, o + 32); q.closePath(); q.moveTo(0, o + 18); q.lineTo(24, o + 4); q.lineTo(24, o + 32); q.closePath(); }), f.krawatte || '#b3202e', 0.7); else s.form(vieleck([-9, o + 8], [9, o + 8], [14, o + 78], [0, o + 100], [-14, o + 78]), f.krawatte || '#b3202e', 0.7); for (const d of [-1, 1]) s.form(vieleck([d * 34, o - 6], [d * 58, o + 34], [d * 44, o + 44], [d * 2, o + 106], [d * 22, o + 20]), ton(F, 0.14), 0.7); s.strich(linie([0, o + 104], [0, unten]), 0.6); knoepfe(2, 12); s.form(eck(34, o + 54, 24, 8), '#fff', 0.4); }
    else if (art === 'hoodie') { s.form(pfad(q => { q.moveTo(-46, o - 8); q.quadraticCurveTo(0, o + 46, 46, o - 8); }), ton(F, -0.15), 0.8); for (const d of [-13, 13]) s.strich(linie([d, o + 20], [d * 1.1, o + 62]), 0.55, '#fff'); s.form(pfad(q => { q.moveTo(-34, unten - 62); q.lineTo(34, unten - 62); q.lineTo(48, unten - 14); q.lineTo(-48, unten - 14); q.closePath(); }), ton(F, -0.08), 0.6); }
    else if (art === 'streifen') { for (let y = o + 18; y < unten; y += 44) { g.fillStyle = zwei; g.fillRect(-120, y, 240, 22); } s.strich(pfad(q => { q.moveTo(-30, o); q.quadraticCurveTo(0, o + 24, 30, o); }), 0.8); }
    else if (art === 'ruestung') { for (const y of [o + 40, o + 92, o + 140]) s.strich(pfad(q => { q.moveTo(-120, y); q.quadraticCurveTo(0, y + 26, 120, y); }), 0.8, ton(F, -0.35)); s.form(vieleck([-56, o - 8], [56, o - 8], [48, unten + 40], [-48, unten + 40]), zwei, 0.9); s.form(eck(-9, o + 34, 18, 104, 3), '#f2e6c0', 0.5); s.form(eck(-34, o + 62, 68, 18, 3), '#f2e6c0', 0.5); s.form(eck(-120, unten - 30, 240, 20), '#5a3a26', 0.7); s.form(eck(-14, unten - 33, 28, 26, 4), '#f2c14b', 0.6); for (const d of [-1, 1]) s.form(rund(d * 92, o + 18, 34, 26), ton(F, 0.16), 0.9); }
    else if (art === 'uniform' && f.truppe) { kragen(ton(F, 0.12), 34); s.strich(linie([0, o + 30], [0, unten - 30]), 0.7); for (const d of [-1, 1]) { s.form(eck(d * 42 - 24, o + 52, 48, 44, 4), ton(F, -0.07), 0.6); s.form(vieleck([d * 42 - 26, o + 48], [d * 42 + 26, o + 48], [d * 42 + 26, o + 62], [d * 42, o + 70], [d * 42 - 26, o + 62]), ton(F, 0.06), 0.6); } s.strich(linie([-62, o + 4], [58, unten - 26]), 2.2); s.strich(linie([-62, o + 4], [58, unten - 26]), 1.3, '#6a5238'); s.form(eck(-120, unten - 30, 240, 22), '#5a4632', 0.7); s.form(eck(-14, unten - 33, 28, 28, 4), '#c9b27a', 0.6); }
    else if (art === 'uniform') { kragen('#f5f5f5', 30); s.form(vieleck([-8, o + 8], [8, o + 8], [12, o + 84], [0, o + 98], [-12, o + 84]), ton(F, -0.55), 0.6); s.form(vieleck([34, o + 46], [50, o + 52], [48, o + 72], [34, o + 82], [20, o + 72], [18, o + 52]), '#f2c14b', 0.6); s.strich(linie([-54, o + 60], [-22, o + 60]), 0.6); s.form(eck(-120, unten - 30, 240, 22), '#1e1c26', 0.7); s.form(eck(-14, unten - 33, 28, 28, 4), '#d8d8de', 0.6); }
    else if (art === 'flieger') { // Lederjacke mit Fellkragen, Gurte
      s.strich(linie([0, o + 30], [0, unten]), 1.1, '#d8c98f'); s.strich(linie([0, o + 30], [0, unten]), 0.5); s.form(eck(-120, unten - 26, 240, 30), ton(F, -0.28), 0.7); for (const d of [-1, 1]) { s.strich(linie([d * 44, o - 6], [d * 30, unten - 20]), 2.6); s.strich(linie([d * 44, o - 6], [d * 30, unten - 20]), 1.5, '#cbb98a'); } s.form(pfad(q => { q.moveTo(-70, o - 14); q.quadraticCurveTo(-62, o + 40, -10, o + 46); q.quadraticCurveTo(0, o + 22, 10, o + 46); q.quadraticCurveTo(62, o + 40, 70, o - 14); q.closePath(); }), zwei, 0.9); if (f.abzeichen === 'stern') s.form(rund(-42, o + 74, 9), '#f2f0e8', 0.5); }
    else if (art === 'kittel') { kragen(zwei, 66); s.strich(linie([0, o + 62], [0, unten]), 0.7); for (const d of [-1, 1]) { s.form(vieleck([d * 34, o - 6], [d * 50, o + 40], [d * 2, o + 72], [d * 18, o + 10]), '#fff', 0.7); s.form(eck(d * 36 - 20, unten - 88, 40, 34, 4), ton(F, -0.06), 0.6); } knoepfe(3, 12, '#c9ccd6'); }
    else if (art === 'mantel') { kragen(zwei, 60); s.strich(linie([0, o + 56], [0, unten]), 0.8); for (const d of [-1, 1]) s.form(vieleck([d * 30, o - 6], [d * 72, o + 24], [d * 50, o + 62], [d * 4, o + 64]), ton(F, 0.14), 0.8); knoepfe(3, -22); knoepfe(3, 22); s.form(eck(-120, HUEFTE - 26, 240, 24), ton(F, -0.3), 0.7); }
    else if (art === 'schuerze') { s.strich(pfad(q => { q.moveTo(-30, o); q.quadraticCurveTo(0, o + 24, 30, o); }), 0.8); s.form(eck(-42, o + 46, 84, 200, 10), f.schuerze || '#fff', 0.8); s.strich(linie([-40, o + 48], [-34, o - 6]), 0.7); s.strich(linie([40, o + 48], [34, o - 6]), 0.7); s.form(eck(-24, o + 118, 48, 34, 6), ton(f.schuerze || '#ffffff', -0.1), 0.6); }
    else if (art === 'latz') { s.form(eck(-44, o + 58, 88, 200, 8), zwei, 0.8); for (const d of [-1, 1]) { s.strich(linie([d * 38, o + 62], [d * 40, o - 8]), 2.4); s.strich(linie([d * 38, o + 62], [d * 40, o - 8]), 1.2, zwei); s.form(rund(d * 36, o + 70, 7), '#f2c14b', 0.5); } }
    else if (art === 'pulli') { s.strich(pfad(q => { q.moveTo(-32, o); q.quadraticCurveTo(0, o + 28, 32, o); }), 0.9); g.strokeStyle = zwei; g.lineWidth = 9; for (const y of [o + 74, o + 104]) { g.beginPath(); for (let x = -90; x <= 90; x += 18) g.lineTo(x, y + ((x / 18) % 2 ? 9 : -9)); g.stroke(); } s.strich(linie([-90, unten - 20], [90, unten - 20]), 0.6); }
    else if (art === 'kleid') { s.strich(pfad(q => { q.moveTo(-30, o); q.quadraticCurveTo(0, o + 40, 30, o); }), 0.8); s.form(eck(-90, -252, 180, 18), zwei, 0.7); if (f.muster === 'punkte') { g.fillStyle = zwei; for (let i = 0; i < 22; i++) { g.beginPath(); g.arc(-90 + (i % 6) * 36 + (Math.floor(i / 6) % 2) * 18, -210 + Math.floor(i / 6) * 34, 6, 0, 7); g.fill(); } } if (f.kette) for (let i = -4; i <= 4; i++) s.form(rund(i * 9, o + 26 - i * i * 1.2, 6), '#fff', 0.45); }
    else if (art === 'warnweste') { s.strich(linie([0, o], [0, unten]), 0.7); for (const y of [o + 84, o + 132]) { g.fillStyle = '#f4f4ea'; g.fillRect(-120, y, 240, 18); } }
    else { s.strich(pfad(q => { q.moveTo(-32, o); q.quadraticCurveTo(0, o + 28, 32, o); }), 0.8); if (f.motiv === 'herz') s.form(herzPfad(0, o + 92, 22), zwei, 0.6); else if (f.motiv === 'balken') s.form(eck(-34, o + 74, 68, 32, 6), zwei, 0.7); }
    if (s.look.gewebe) { const glatt = ['anzug', 'uniform', 'kittel', 'mantel', 'flieger'].includes(art); strick(g, glatt ? 0.3 : 0.85); if (!lang && art !== 'kleid') { const y = HUEFTE - 16; s.form(eck(-120, y, 240, 19), '#2e2a38', 0.7); s.form(eck(-15, y - 5, 30, 29, 5), '#f0c34a', 0.7); s.form(eck(-6, y + 3, 12, 13, 2), '#2e2a38', 0.3); } g.save(); g.setLineDash([9, 8]); g.lineWidth = 2.6; g.strokeStyle = 'rgba(16,8,24,.75)'; g.translate(0, (o + unten) / 2); g.scale(0.86, 0.93); g.translate(0, -(o + unten) / 2); g.stroke(rumpf); g.restore(); }
  });
  if (!s.look.papier) s.strich(rumpf, 1);
}

// ---------- Ganze Figur. st: { pose, gefuehl, dreh -1..1, blick, redet, t, u, sitzt, ruecken, ding(s, x, y, größe, dreh) }
export function maleFigur(s, f, st, x, y, gr = 1, nr = 0) {
  if (s.look.riss) s = rissStift(s);
  const { g } = s, t = st.t + nr * 0.61, kind = f.alter === 'kind', k = gr * (kind ? 0.64 : f.alter === 'alt' ? 0.95 : f.gross || 1), kg = (kind ? 1.3 : 1) * (s.look.kopfGr || 1), br = f.breit || 1;
  const spiegel = st.dreh < -0.05 && ZIELT.has(st.pose) ? -1 : 1, dreh = st.dreh * spiegel, h = HALTUNGEN[st.pose] ? st.pose : 'steht', q = feder((st.u ?? 9) / 0.32), ruhe = HALTUNGEN.steht(t), z = HALTUNGEN[h](t, st.u ?? 9), m = GEFUEHLE[st.gefuehl] || GEFUEHLE.neutral;
  // Niemand steht wie ein Brett: atmen, Gewicht verlagern, bei jeder neuen Haltung kurz einfedern
  const still = !z.geht && !z.hops && !z.beine && h !== 'umarmt', federt = st.sitzt ? 0 : Math.exp(-(st.u ?? 9) * 7) * Math.sin(Math.min(st.u ?? 9, 1) * 16);
  if (st.sitzt && ['steht', 'huefte'].includes(h)) { z.l = [-66 * br, -190]; z.r = [66 * br, -190]; z.weit = 1; } // Hände auf die Knie
  if (still) { z.neig = (z.neig || 0) + 0.022 * w(t * 1.35); z.kopf = (z.kopf || 0) + 0.03 * w(t * 0.9 + 2) * Math.abs(w(t * 0.53)); z.schulter = (z.schulter || 0) + 2.5 * w(t * 2.1); }
  const l = [mische(ruhe.l[0], z.l[0], q), mische(ruhe.l[1], z.l[1], q)], r = [mische(ruhe.r[0], z.r[0], q), mische(ruhe.r[1], z.r[1], q)], zitter = (z.zitter || 0) * Math.sin(t * 47);
  const sitz = st.sitzt ? 74 : z.tief || 0, geht = st.sitzt ? 0 : z.geht || 0, auf = geht ? -10 * Math.abs(Math.sin(t * 7.5 * (geht > 1.2 ? 1.75 : 1))) : 0, arm = (s.look.arm || 27), bein = (s.look.bein || 33) * (f.kleid === 'kleid' ? 0.8 : 1), rock = f.kleid === 'kleid' || f.kleid === 'nachthemd';
  g.save(); g.translate(x + zitter, y); g.scale(k * spiegel * (1 + 0.07 * federt), k * (1 - 0.09 * federt)); if (!st.ohneBoden && z.beine !== 'zappelt') s.boden(0, 4, 104 * br * (1 + (z.hops || 0) / 400));
  g.translate(0, (z.hops || 0) + auf); const hf = f.hose || '#3d3a4a', sf = f.schuhe || '#2b2320', bf = s.look.strichGlieder ? s.look.linienFarbe : rock ? f.haut : hf;
  // Beine
  const schuh = (px, py, d) => s.form(pfad(p => { p.moveTo(px - 21 * d, py + 5); p.quadraticCurveTo(px - 24 * d, py - 20, px, py - 21); p.quadraticCurveTo(px + 30 * d, py - 18, px + 33 * d, py + 5); p.closePath(); }), sf, 0.9);
  for (const d of [-1, 1]) {
    if (st.sitzt) { const kx = d * (rock ? 44 : 66) * br, ky = HUEFTE + sitz + 14, fx = d * (rock ? 40 : 56) * br; // Knie nach außen, Oberschenkel auf uns zu: So sieht man sofort, dass jemand sitzt
      s.schlauch(linie([d * 20 * br, HUEFTE + sitz + 2], [kx, ky]), bein * 1.28, bf); s.schlauch(linie([kx, ky], [fx, -16]), bein, bf); if (!s.look.strichGlieder && !rock) s.form(rund(kx, ky - 2, bein * 0.6), ton(bf, 0.1), 0.6); schuh(fx, 0, d); continue; }
    if (z.beine === 'kniet') { s.schlauch(linie([d * 28, HUEFTE + 96], [d * 34, -20], [d * 74, -14]), bein, bf); continue; }
    if (z.beine === 'zappelt') { const a = Math.sin(t * 16 + d) * 30; s.schlauch(linie([d * 28, HUEFTE], [d * 60, -120 + a], [d * 46 + a, -30]), bein, bf); schuh(d * 46 + a, -18, d); continue; }
    if (z.beine === 'springt') { s.schlauch(linie([d * 28, HUEFTE], [d * 78, -122], [d * 44, -38]), bein, bf); schuh(d * 44, -22, d); continue; }
    if (z.beine === 'klettert') { const a = Math.sin(t * 4) * d * 34; s.schlauch(linie([d * 24, HUEFTE], [d * 66, -112 + a], [d * 22, -22 + a]), bein, bf); schuh(d * 20, -8 + a, d); continue; }
    if (geht) { const ph = t * 7.5 * (geht > 1.2 ? 1.75 : 1) + (d > 0 ? Math.PI : 0), fx = Math.cos(ph) * 74 * Math.min(1.35, geht) * (geht < 0.8 ? 0.8 : 1), fy = -Math.max(0, -Math.sin(ph)) * 44 * Math.min(1.5, geht) - (z.hops || 0), e = gelenk([d * 10, HUEFTE], [fx, -16 + fy], 94, 94, -1); s.schlauch(linie([d * 10, HUEFTE], e.mitte, e.ende), bein, d < 0 ? ton(bf, -0.12) : bf); schuh(e.ende[0], e.ende[1] + 14, 1); continue; }
    const by = -(z.hops || 0) * 0; s.schlauch(linie([d * 28 * br, HUEFTE], [d * 31 * br, -92 + by], [d * 31 * br, -16 + by]), bein, bf); schuh(d * 31 * br, by, d);
  }
  // Oberkörper kippt um die Hüfte
  g.translate(0, HUEFTE + sitz + (z.beine === 'kniet' ? 92 : 0)); g.rotate((z.neig || 0) * q); g.translate(0, -HUEFTE);
  const schmal = geht ? 0.86 : 1, sch = z.schulter || 0, armFarbe = s.look.strichGlieder && f.kleid !== 'streifen' ? s.look.linienFarbe : f.kleid === 'streifen' ? f.farbe : f.kleid === 'weste' ? '#ffffff' : f.farbe, kurz = !s.look.strichGlieder && (f.aermel === 'kurz' || f.kleid === 'latz' && f.aermel === 'kurz');
  const male = (d, ziel) => {
    const an = [d * 62 * br * schmal, SCHULTER + 6 + sch], e = gelenk(an, ziel, 92, 92, knick(d, an, ziel)), p = pfad(c => { c.moveTo(...an); c.quadraticCurveTo(...e.mitte, ...e.ende); }), hart = linie(an, e.mitte, e.ende), weg = s.look.weicheArme ? p : hart;
    if (kurz) { s.schlauch(weg, arm * 0.86, f.haut); s.schlauch(linie(an, [mische(an[0], e.mitte[0], 0.8), mische(an[1], e.mitte[1], 0.8)]), arm * 1.1, armFarbe); } else s.schlauch(weg, arm, armFarbe);
    if (f.kleid === 'streifen') { g.save(); g.setLineDash([15, 26]); g.lineCap = 'butt'; g.strokeStyle = f.farbe2 || '#222'; g.lineWidth = arm; g.stroke(weg); g.restore(); }
    hand(s, f, e.ende, z.finger === (d < 0 ? 'l' : 'r') ? Math.atan2(e.ende[1] - e.mitte[1], e.ende[0] - e.mitte[0]) : null); return e.ende;
  };
  const kopf = () => { g.save(); g.translate(0, HALS + sch * 0.4 + 6); g.rotate((z.kopf || 0) - (z.neig || 0) * q * 0.65 + (st.kopf || 0) + (m.traene ? 0.02 * Math.sin(t * 11) : 0)); g.translate(0, KOPF - HALS + (z.kopfY || 0) * 0.6 - (kg - 1) * 66); g.scale(kg, kg); maleKopf(s, f, { ...st, t, dreh, blick: st.blick && [st.blick[0] * spiegel, st.blick[1]], runter: st.runter ?? z.runter ?? 0, gefuehl: st.gefuehl }, nr); g.restore(); };
  g.save(); g.scale(schmal, 1); if (!s.look.bohne) s.form(eck(-19, HALS - 20, 38, 50), ton(f.haut, -0.1), 0.8); if (f.kleid === 'umhang') s.form(vieleck([-60, SCHULTER - 14], [60, SCHULTER - 14], [124, -40], [-124, -40]), f.farbe2 || '#a02030', 1); kleidung(s, f, { ...st, schulter: sch }, br); g.restore();
  const ding = (hinten) => { if (st.ding && z.ding !== null) { const [dx, dy] = z.ding || [r[0] + 8, r[1] - 30]; st.ding(s, dx, dy, (z.gross || 1) * (z.klein || 1), z.dingDreh || 0); } };
  if (z.vorn) { kopf(); male(-1, l); ding(); male(1, r); } else if (h === 'liest' || h === 'haelt' || h === 'traegt' || h === 'spielt') { kopf(); ding(); male(-1, l); male(1, r); } else { male(-1, l); if (z.vornArm) { kopf(); male(1, r); } else { ding(); male(1, r); kopf(); } }
  if (z.baelle) for (let i = 0; i < z.baelle; i++) { const [bx, by] = wurfbahn(t, i, z.baelle); s.form(rund(bx * 172, -318 - 440 * by, 27), BALLFARBE[i % 4], 0.8); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(bx * 172 - 8, -327 - 440 * by, 7, 0, 7); g.fill(); }
  g.restore();
}
// Wo Ball i gerade ist: von Hand zu Hand im Bogen. Zurück: [-1 links bis 1 rechts, 0 Hand bis 1 höchster Punkt]
export const wurfbahn = (t, i, n = 3) => { const p = ((t * 0.59 + i / n) % 1) * 2, hin = p < 1, a = hin ? p : p - 1; return [(hin ? -1 : 1) * Math.cos(Math.PI * a), Math.sin(Math.PI * a)]; };
const BALLFARBE = ['#e23b3b', '#2f7fe0', '#f5c022', '#3aa35a'];
const ZIELT = new Set(['kriecht', 'zeigt', 'gibt', 'nimmt', 'klopft', 'oeffnet', 'schiebt', 'beugt', 'schaut', 'schleicht', 'geht', 'rennt', 'streitet', 'umarmt', 'troestet', 'haendchen', 'zeigtdas', 'winkt', 'wirft', 'hackt', 'graebt', 'reitet', 'spielt']); // diese Haltungen haben eine Richtung und werden nach links gespiegelt
function hand(s, f, [x, y], finger) {
  const g = s.g, r = s.look.hand || 18, c = s.look.handFarbe || f.handschuh || f.haut;
  if (finger != null) { g.save(); g.translate(x, y); g.rotate(finger); s.schlauch(linie([4, -2], [38, -2]), 9, c); g.restore(); }
  s.form(rund(x, y, r), c, 0.95);
}
export const HOEHE = 612; // so groß ist ein Erwachsener bei gr = 1

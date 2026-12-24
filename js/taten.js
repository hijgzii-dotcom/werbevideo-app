// Was die Figur alles tun kann: essen, tippen, Türen öffnen, niesen ... Jede Handlung bringt ihre Dinge selbst mit.
// Gleiche Gelenkpunkte wie in leute.js, Ursprung = Boden unter der Figur. t = Zeit, u = Sekunden seit Beginn der Szene.
// hinten = hinter der Figur, vorArm = vor dem Körper, aber unter den Händen, nachArm = ganz vorn.
import { klemm, mische, aus } from './bewegung.js';
import { TATEN2, BREIT2 } from './taten2.js';

const HOLZ = '#a9714a', HOLZ2 = '#7d5033', STAHL = '#c3ccd6', PAPIER = '#fdf8ec', WASSER = '#6cc7ff', DUNKEL = '#22242c';
const hebt = (t, tempo) => klemm(0.5 - 0.75 * Math.cos(t * tempo)); // hin und her mit kurzer Pause an beiden Enden
const paar = (a, b, k) => [mische(a[0], b[0], k), mische(a[1], b[1], k)];
const platte = m => { m.form(HOLZ2, g => { g.rect(-262, -226, 34, 226); g.rect(228, -226, 34, 226); }); m.form(HOLZ, g => g.roundRect(-300, -250, 600, 34, 10)); };
const tropfen = (g, x, y, r, farbe = WASSER) => { g.fillStyle = farbe; g.beginPath(); g.moveTo(x, y - r * 1.9); g.quadraticCurveTo(x + r * 1.1, y - r * 0.3, x + r * 0.9, y + r * 0.2); g.arc(x, y + r * 0.2, r * 0.9, 0, Math.PI); g.quadraticCurveTo(x - r * 1.1, y - r * 0.3, x, y - r * 1.9); g.fill(); g.lineWidth = 5; g.strokeStyle = '#17131a'; g.stroke(); };
const steht = { hals: [0, -452], huefte: [0, -250], fuesse: [[-56, 0], [56, 0]] }, RUHT = [-128, -212];

export const TATEN = {
  isst: t => {
    const k = hebt(t, 3.6), h = paar([168, -330], [86, -446], k);
    return { ...steht, haende: [RUHT, h], gesicht: k > 0.85 ? 'beisst' : 'kaut', blick: 0.15, auge: [0.3, mische(0.7, 0.2, k)], kopf: 0.05 * k, vorn: true, vorArm() {}, nachArm: (m, ding) => m.innen(() => ding?.(h[0] - mische(6, 52, k), h[1] - mische(46, 40, k), mische(170, 135, k), -0.35 * k)) };
  },
  trinkt: t => {
    const k = hebt(t, 2.3), h = paar([170, -330], [96, -452], k), w = -1.0 * k;
    return { ...steht, haende: [RUHT, h], gesicht: k > 0.8 ? 'schluckt' : 'neutral', blick: 0.15, auge: [0.4, k > 0.8 ? -0.6 : 0.5], kopf: -0.12 * k, vorn: true, vorArm() {}, nachArm: (m, ding) => (ding ? m.innen(() => ding(h[0] - mische(4, 50, k), h[1] - mische(46, 34, k), mische(170, 140, k), 0.55 * w)) : m.innen(g => {
      g.translate(h[0] - mische(4, 40, k), h[1] - mische(46, 26, k)); g.rotate(w); g.scale(0.82, 0.82); const glas = () => { g.beginPath(); g.moveTo(-44, -66); g.lineTo(44, -66); g.lineTo(34, 60); g.lineTo(-34, 60); g.closePath(); };
      glas(); g.strokeStyle = '#ffffff'; g.lineWidth = 26; g.stroke(); g.fillStyle = '#e9f6ff'; g.fill(); g.save(); g.clip(); g.rotate(-w); g.fillStyle = WASSER; g.fillRect(-120, mische(-30, 0, k), 240, 200); g.restore(); glas(); g.strokeStyle = '#17131a'; g.lineWidth = 8; g.stroke();
    })) };
  },
  tippt: t => ({ hals: [-34, -352 + 3 * Math.sin(t * 3)], huefte: [-56, -158], haende: [[136, -276 - 13 * Math.abs(Math.sin(t * 17))], [166, -276 - 13 * Math.abs(Math.cos(t * 15))]], fuesse: [[80, 0], [122, 0]], gesicht: 'redet', blick: 0.7, auge: [0.8, 0.5], stuhl: true, kopf: 0.06,
    vorArm: m => {
      m.form(HOLZ2, g => g.rect(292, -226, 30, 226)); m.form(HOLZ, g => g.roundRect(60, -248, 290, 30, 10)); m.form('#8f98a3', g => g.roundRect(96, -264, 150, 16, 6)); m.linie('#8f98a3', 14, [240, -262], [286, -400]);
      m.innen(g => { g.globalAlpha *= 0.3 + 0.08 * Math.sin(t * 9); g.fillStyle = '#9fe0ff'; g.beginPath(); g.moveTo(232, -270); g.lineTo(274, -396); g.lineTo(120, -420); g.lineTo(110, -290); g.fill(); });
      m.innen(g => { for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(q * Math.PI); g.fillStyle = '#ffffff'; g.strokeStyle = '#17131a'; g.lineWidth = 6; g.beginPath(); g.roundRect(170 + 50 * i - 20, -330 - 190 * q, 44, 40, 9); g.fill(); g.stroke(); g.fillStyle = '#17131a'; g.font = '900 28px Arial'; g.textAlign = 'center'; g.fillText('AKE'[i], 172 + 50 * i, -300 - 190 * q); g.restore(); } });
    } }),
  wischt: t => {
    const x = 150 * Math.sin(t * 5.5), h = [x + 20, -282];
    return { ...steht, hals: [x * 0.12, -440], haende: [[-190, -272], h], gesicht: 'neutral', blick: x / 260, auge: [x / 170, 0.9], kopf: x / 1600, vorArm: m => {
      platte(m); m.innen(g => { for (let i = 0; i < 9; i++) { const kx = -230 + i * 57 + 22 * Math.sin(t * 5.5 - 0.5) * (Math.abs(-230 + i * 57 - x) < 90 ? 1 : 0); g.fillStyle = i % 2 ? '#e0a34e' : '#8a4f22'; g.beginPath(); g.arc(kx, -258 - (i % 3) * 4, 8, 0, 7); g.fill(); } });
      m.form('#ffd84d', g => g.roundRect(x - 48, -272, 128, 24, 10));
    } };
  },
  kocht: t => {
    const w = t * 5, h = [96 + 42 * Math.cos(w), -372 + 8 * Math.sin(w)];
    return { ...steht, haende: [[-150, -300], h], gesicht: 'neutral', blick: 0.2, auge: [0.3, 0.9], kopf: 0.06, vorArm: m => {
      platte(m); m.linie(HOLZ, 15, [h[0], h[1]], [44 + 26 * Math.cos(w), -300]); m.form('#e5432b', g => g.roundRect(-70, -338, 200, 90, 18)); m.linie('#17131a', 13, [-70, -306], [-96, -306]); m.linie('#17131a', 13, [130, -306], [156, -306]);
      m.innen(g => { g.strokeStyle = '#ffffff'; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i / 3) % 1; g.save(); g.globalAlpha *= 0.85 * Math.sin(q * Math.PI); g.lineWidth = 16; g.beginPath(); for (let k = 0; k < 8; k++) g.lineTo(190 + i * 34 + 14 * Math.sin(k * 0.9 + t * 4), -340 - 170 * q - k * 13); g.stroke(); g.restore(); } });
    } };
  },
  putzt: t => {
    const z = 15 * Math.sin(t * 26), h = [104 + z, -472];
    return { ...steht, haende: [RUHT, h], gesicht: 'zaehne', auge: [0, 0.2], kopf: 0.02 * Math.sin(t * 26), vorn: true, vorArm: m => {
      m.linie('#12a594', 13, h, [22 + z, -500]); m.form('#ffffff', g => g.roundRect(6 + z, -524, 40, 20, 5));
      m.innen(g => { g.fillStyle = '#ffffff'; g.strokeStyle = '#9ad9ee'; g.lineWidth = 3; for (const [x, y, r] of [[-20, -478, 13], [2, -470, 16], [24, -480, 12]]) { g.beginPath(); g.arc(x + z * 0.2, y + 3 * Math.sin(t * 9 + x), r, 0, 7); g.fill(); g.stroke(); } });
    } };
  },
  oeffnet: (t, u) => { // Die Tür geht rechts auf, dahinter ist Licht
    const q = aus((u - 0.35) / 0.6), b = mische(230, 62, q), h = [mische(104, 128, q), -300], x = -150;
    return { ...steht, dx: x, haende: [RUHT, h], gesicht: q > 0.6 ? 'staunt' : 'neutral', blick: 0.8, auge: [0.8, 0], hinten: m => {
      m.form('#f7f3ea', g => g.roundRect(112, -664, 284, 664, 8)); m.innen(g => { const l = g.createLinearGradient(140, 0, 370, 0); l.addColorStop(0, '#fff3c4'); l.addColorStop(1, '#ffd257'); g.fillStyle = l; g.fillRect(138, -640, 232, 640); g.globalAlpha *= 0.5 * q; g.fillStyle = '#fff3c4'; g.beginPath(); g.moveTo(140, 0); g.lineTo(370, 0); g.lineTo(300, 110); g.lineTo(-40, 110); g.fill(); });
      m.innen(g => { const s = 30 * q; g.fillStyle = HOLZ; g.strokeStyle = '#17131a'; g.lineWidth = 9; g.beginPath(); g.moveTo(370, -640); g.lineTo(370 - b, -640 - s); g.lineTo(370 - b, s); g.lineTo(370, 0); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = HOLZ2; g.lineWidth = 8; for (const y of [-580, -290]) { g.beginPath(); g.moveTo(370 - b * 0.18, y); g.lineTo(370 - b * 0.82, y - s * 0.6); g.lineTo(370 - b * 0.82, y + 230 + s * 0.2); g.lineTo(370 - b * 0.18, y + 230); g.closePath(); g.stroke(); } g.fillStyle = '#ffd84d'; g.strokeStyle = '#17131a'; g.lineWidth = 6; g.beginPath(); g.arc(370 - b * 0.9, -305, 15, 0, 7); g.fill(); g.stroke(); });
    } };
  },
  liest: t => {
    const z = 4 * Math.sin(t * 2), blatt = (t * 0.55) % 1, q = klemm((blatt - 0.7) / 0.3);
    return { ...steht, haende: [[-112, -330 + z], [112, -330 + z]], gesicht: 'neutral', auge: [0.75 * Math.sin(t * 3.2), 0.9], kopf: 0.05, vorArm: m => {
      m.form('#2f6fed', g => { g.moveTo(0, -322 + z); g.lineTo(-126, -350 + z); g.lineTo(-126, -222 + z); g.lineTo(0, -194 + z); g.lineTo(126, -222 + z); g.lineTo(126, -350 + z); g.closePath(); }, 10);
      m.innen(g => { g.translate(0, z); g.fillStyle = PAPIER; g.strokeStyle = '#17131a'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -330); g.quadraticCurveTo(s * 60, -372, s * 116, -354); g.lineTo(s * 116, -364); g.quadraticCurveTo(s * 60, -384, 0, -336); g.fill(); g.stroke(); } if (q > 0) { const w = Math.PI * q; g.beginPath(); g.moveTo(0, -330); g.quadraticCurveTo(Math.cos(w) * 60, -350 - 90 * Math.sin(w), Math.cos(w) * 112, -352 - 70 * Math.sin(w)); g.lineWidth = 9; g.stroke(); g.strokeStyle = PAPIER; g.lineWidth = 5; g.stroke(); } g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-92, -308, 62, 14, 4); g.roundRect(-92, -284, 42, 14, 4); g.fill(); });
    } };
  },
  traegt: t => {
    const s = 6 * Math.sin(t * 8);
    return { ...steht, hals: [-10, -444 + s * 0.5], huefte: [0, -240], haende: [[-112, -262 + s], [118, -262 + s]], fuesse: [[-66 - 10 * Math.sin(t * 8), -10 * klemm(Math.sin(t * 8))], [66, -10 * klemm(-Math.sin(t * 8))]], gesicht: 'streng', auge: [0, 0.6], vorArm: m => {
      m.form('#c99561', g => g.roundRect(-122, -392 + s, 246, 152, 8)); m.innen(g => { g.translate(0, s); g.fillStyle = '#e8c79b'; g.fillRect(-18, -388, 38, 144); g.strokeStyle = '#8a5a34'; g.lineWidth = 6; g.strokeRect(-104, -290, 58, 30); });
    }, nachArm: m => m.innen(g => { for (const [x, i] of [[-112, 0], [112, 1]]) { const q = (t * 0.9 + i * 0.5) % 1; g.save(); g.globalAlpha *= 1 - q; tropfen(g, x * (1 + 0.3 * q), -600 + 90 * q, 13); g.restore(); } }) };
  },
  sucht: t => {
    const k = Math.sin(t * 1.9), b = klemm(k * 1.6, -1, 1);
    return { ...steht, hals: [b * 14, -446], haende: [[-150, -230], [118, -590]], gesicht: 'denkt', blick: b * 0.8, auge: [b * 0.9, 0.1], kopf: 0.1 * b, vorn: true };
  },
  lauscht: t => ({ ...steht, hals: [16, -446], haende: [RUHT, [136, -540 + 4 * Math.sin(t * 6)]], gesicht: 'denkt', blick: -0.3, auge: [0.9, -0.2], kopf: 0.16 + 0.03 * Math.sin(t * 3), vorn: true, nachArm: m => m.innen(g => { g.strokeStyle = '#ffffff'; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = (t * 1.1 + i / 3) % 1, r = 200 - 130 * q; g.save(); g.globalAlpha *= Math.sin(q * Math.PI); g.strokeStyle = '#17131a'; g.lineWidth = 21; g.beginPath(); g.arc(120, -560, r, -0.5, 0.5); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 11; g.stroke(); g.restore(); } }) }),
  telefoniert: t => {
    const h = [112, -506];
    return { ...steht, haende: [[-190, -350 + 24 * Math.sin(t * 5)], h], gesicht: 'redet', blick: -0.2, auge: [-0.5, -0.2], kopf: 0.12 + 0.03 * Math.sin(t * 4), vorn: true, vorArm: m => m.innen(g => { g.translate(96, -540); g.rotate(0.2); g.fillStyle = DUNKEL; g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.beginPath(); g.roundRect(-22, -66, 44, 124, 12); g.stroke(); g.fill(); }) };
  },
  friert: t => {
    const z = 5 * Math.sin(t * 52);
    return { ...steht, hals: [z, -434], huefte: [z * 0.4, -242], haende: [[78 + z, -352], [-78 + z, -330]], fuesse: [[-34, 0], [34, 0]], gesicht: 'klappert', auge: [0, 0.3], nachArm: m => m.innen(g => { g.strokeStyle = '#ffffff'; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const q = (t * 0.35 + i * 0.17) % 1, x = (i % 2 ? 1 : -1) * (150 + 26 * (i % 3)) + 14 * Math.sin(t * 2 + i), y = -680 + 560 * q; g.save(); g.globalAlpha *= Math.sin(q * Math.PI); g.translate(x, y); g.rotate(t + i); for (const [f, b] of [['#2f8fd6', 13], ['#e6f7ff', 7]]) { g.strokeStyle = f; g.lineWidth = b; for (let k = 0; k < 3; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-22, 0); g.lineTo(22, 0); g.stroke(); } } g.restore(); } }) };
  },
  schwitzt: t => ({ ...steht, hals: [0, -440 + 4 * Math.sin(t * 3)], huefte: [0, -244], haende: [[-140, -216], [150 + 34 * Math.sin(t * 15), -486]], gesicht: 'muede', kopf: -0.08, nachArm: m => m.innen(g => { for (let i = 0; i < 5; i++) { const q = (t * 0.8 + i * 0.21) % 1, x = [-104, 100, -70, 78, -118][i]; g.save(); g.globalAlpha *= klemm(3 * (1 - q)); tropfen(g, x * (1 + 0.25 * q), -640 + 40 * (i % 2) + 210 * q * q, 15); g.restore(); } }) }),
  weint: t => ({ ...steht, hals: [8, -432 + 5 * Math.sin(t * 9)], huefte: [0, -242], haende: [[-60, -200], [92, -474 + 8 * Math.sin(t * 6)]], gesicht: 'traurig', auge: [0, 0.6], kopf: 0.14, vorn: true, nachArm: m => m.innen(g => { for (let i = 0; i < 4; i++) { const q = (t * 1.1 + i * 0.25) % 1, s = i % 2 ? 1 : -1; g.save(); g.globalAlpha *= klemm(4 * (1 - q)); tropfen(g, 20 + s * (44 + 26 * q), -512 + 190 * q * q, 14); g.restore(); } }) }),
  lacht: t => { const z = Math.abs(Math.sin(t * 9)); return { ...steht, hals: [-10, -430 - 12 * z], huefte: [0, -240], haende: [[-46, -300], [60, -290]], fuesse: [[-70, 0], [70, 0]], gesicht: 'freude', kopf: -0.16 + 0.07 * Math.sin(t * 18), nachArm: m => m.innen(g => { for (const s of [-1, 1]) { const q = (t * 1.3 + (s > 0 ? 0.5 : 0)) % 1; g.save(); g.globalAlpha *= 1 - q; tropfen(g, -26 + s * (92 + 60 * q), -560 + 60 * q * q - 40 * q, 12); g.restore(); } }) }; },
  niest: (t, u) => { // erst holt sie Luft, dann platzt es heraus
    const v = u % 1.9, holt = klemm(v / 0.8) * (v < 0.95 ? 1 : 0), raus = v >= 0.95 ? Math.exp(-3.2 * (v - 0.95)) : 0;
    return { ...steht, hals: [-22 * holt + 62 * raus, -452 - 8 * holt + 62 * raus], haende: [RUHT, [mische(120, 118, raus), mische(-430, -440, raus)]], gesicht: raus > 0.08 ? 'presst' : 'schluckt', kopf: -0.24 * holt + 0.42 * raus, blick: 0.2, auge: [0, -0.8], nachArm: m => m.innen(g => { if (raus <= 0.03) return; const q = 1 - raus; for (let i = 0; i < 12; i++) { const w = -0.25 + 0.075 * i, r = 90 + (230 + 14 * (i * 5 % 7)) * aus(q * 1.4); g.save(); g.globalAlpha *= klemm(raus * 2.2); g.fillStyle = i % 3 ? '#bfe8ff' : '#ffffff'; g.strokeStyle = '#17131a'; g.lineWidth = 4; g.beginPath(); g.arc(90 + Math.cos(w) * r, -420 + Math.sin(w) * r, 8 + 5 * (i % 3), 0, 7); g.fill(); g.stroke(); g.restore(); } }) };
  },
  gaehnt: t => { const k = hebt(t, 1.7); return { ...steht, hals: [0, -446 - 8 * k], haende: [[mische(-128, -196, k), mische(-212, -560, k)], [92, mische(-400, -436, k)]], gesicht: k > 0.35 ? 'gaehnt' : 'muede', offen: k, kopf: -0.14 * k, vorn: false }; },
  erklaert: t => ({ ...steht, hals: [0, -452 + 3 * Math.sin(t * 3)], haende: [[-168 - 22 * Math.sin(t * 5), -364 - 18 * Math.sin(t * 7)], [168 + 22 * Math.sin(t * 5 + 0.6), -364 - 18 * Math.sin(t * 7 + 0.9)]], gesicht: 'redet', kopf: 0.05 * Math.sin(t * 3.5) }),
  zuckt: t => { const k = 0.5 + 0.5 * Math.sin(t * 4); return { ...steht, hals: [0, -442 + 12 * k], haende: [[-206, -398 - 26 * k], [206, -398 - 26 * k]], gesicht: 'denkt', auge: [0, -0.7], kopf: 0.12 }; },
  fluestert: t => ({ ...steht, hals: [34, -440], haende: [RUHT, [150, -470]], gesicht: 'redet', blick: 0.7, auge: [0.8, 0.1], kopf: 0.12 + 0.02 * Math.sin(t * 5), fuesse: [[-60, 0], [64, 0]] }),
  daumen: t => { const h = [178, -440 - 12 * Math.abs(Math.sin(t * 6))]; return { ...steht, haende: [RUHT, h], gesicht: 'freude', kopf: 0.05 * Math.sin(t * 6), vorArm: (m, ding, p) => m.linie(p.haut, 20, [h[0] - 4, h[1] - 8], [h[0] - 8, h[1] - 50]) }; },
};
// Diese Handlungen brauchen Platz für Möbel oder das Ding in der Hand, neben ihnen passt kein großes Symbol mehr.
export const BREIT = new Set(['isst', 'trinkt', 'tippt', 'wischt', 'kocht', 'oeffnet', 'traegt', ...BREIT2]);
export const ZEIGT_TAT = new Set(['isst', 'trinkt', 'tippt', 'wischt', 'kocht', 'putzt', 'oeffnet', 'liest', 'traegt', 'sucht', 'lauscht', 'telefoniert', 'friert', 'schwitzt', 'weint', 'lacht', 'niest', 'gaehnt', ...Object.keys(TATEN2)]);

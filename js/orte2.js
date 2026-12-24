// Zweiter Teil der Schauplätze: Natur, Reisen, Arbeit, alte Zeiten. Aufbau wie in orte.js, die Hilfsteile kommen von dort.
import { streu, DUNKEL } from './bewegung.js';

export const orte2 = ({ mix, boden, buecher, wolke, baum }) => {
  const tanne = (s, f, x, y, z, farbe, schnee) => { s.r(f.holz2, x - 14 * z, y - 60 * z, 28 * z, 60 * z); for (let i = 0; i < 3; i++) { const b = (130 - 30 * i) * z, o = y - (50 + i * 100) * z; s.v(farbe, [x - b, o], [x + b, o], [x, o - 170 * z]); if (schnee) s.v('#ffffff', [x - b * 0.42, o - 100 * z], [x + b * 0.42, o - 100 * z], [x, o - 170 * z]); } };
  const berg = (s, x, b, h, farbe, kuppe) => { s.v(farbe, [x - b, -40], [x, -h], [x + b, -40]); s.v(kuppe, [x - b * 0.26, -h * 0.76], [x, -h], [x + b * 0.26, -h * 0.76], [x + b * 0.1, -h * 0.7], [x, -h * 0.78], [x - b * 0.12, -h * 0.69]); };
  const zinnen = (s, farbe, x, y, b, h, n) => { s.r(farbe, x, y, b, h); const q = b / (2 * n - 1); for (let i = 0; i < n; i++) s.r(farbe, x + i * 2 * q, y - 46, q, 48); };
  return {
    wald(g, s, f, t) {
      for (let i = 0; i < 9; i++) s.r(f.zart, -760 + i * 190 + 40 * streu(i), -1500, 50, 1470); s.k(f.matt, 0, 0, 1300, 260);
      for (const [x, z] of [[-620, 1.7], [620, 1.6], [-360, 1.25], [390, 1.2]]) tanne(s, f, x + 5 * Math.sin(t + x), -40, z * 1.25, z > 1.4 ? f.blatt2 : f.blatt);
      s.r(f.blatt2, -1200, -52, 2400, 1700); s.v(f.holz, [-100, -52], [110, -52], [460, 900], [-500, 900]);
      for (const x of [-420, 330, 520]) { s.r('#f4ecdf', x - 14, -76, 28, 50, 8); s.k('#e5432b', x, -82, 48, 30); for (const v of [-20, 6, 24]) s.k('#ffffff', x + v, -88 + (v % 5), 7); }
    },
    garten(g, s, f, t) {
      s.k(f.licht, -360, -1000, 90); wolke(s, f.hell, 240 + t * 10, -960, 1.1); s.r(f.hell, 120, -560, 560, 520); s.v(f.akzent, [60, -550], [740, -550], [640, -780], [170, -780]); s.r(f.holz2, 330, -300, 130, 260, 6); s.k(f.licht, 440, -170, 9); s.r(f.glas, 180, -440, 110, 110, 6); s.r(f.glas, 500, -440, 110, 110, 6);
      for (let i = 0; i < 9; i++) { const x = -770 + i * 100; s.v(f.hell, [x, -40], [x, -230], [x + 34, -268], [x + 68, -230], [x + 68, -40]); } s.r(f.hell, -800, -190, 900, 26); s.r(f.hell, -800, -100, 900, 26);
      s.r(f.blatt, -1200, -52, 2400, 1700); for (let i = 0; i < 14; i++) { const x = -640 + i * 100, y = 30 + 120 * streu(i + 5), v = 6 * Math.sin(t * 2 + i); if (Math.abs(x) < 190) continue; s.l(f.blatt2, 9, [x, y], [x + v, y - 62]); for (let k = 0; k < 5; k++) s.k([f.akzent, '#ffffff', '#ff7fb0'][i % 3], x + v + 15 * Math.cos(k * 1.256), y - 66 + 15 * Math.sin(k * 1.256), 12); s.k(f.licht, x + v, y - 66, 9); }
    },
    winter(g, s, f, t) {
      const eis = mix(f.wand, '#e9f4ff', 0.82); berg(s, -420, 520, 780, f.zart, eis); berg(s, 420, 600, 660, f.matt, eis); tanne(s, f, -520, -30, 1.7, f.blatt2, true); tanne(s, f, 540, -30, 1.4, f.blatt2, true); s.k(eis, -300, 40, 900, 130); s.k(eis, 500, 30, 900, 110); s.r(eis, -1200, 20, 2400, 1700);
      s.k('#ffffff', 350, -70, 100); s.k('#ffffff', 350, -216, 72); s.k('#ffffff', 350, -320, 52); for (const x of [334, 366]) s.k(DUNKEL, x, -330, 7); s.v('#ff8a3d', [350, -318], [350, -304], [296, -306]); s.r(DUNKEL, 312, -412, 76, 52, 4); s.r(DUNKEL, 290, -370, 120, 14, 4); s.l(f.akzent, 20, [308, -276], [392, -276]); for (const v of [-1, 1]) s.l(f.holz2, 9, [350 + v * 66, -220], [350 + v * 150, -280]);
      for (let i = 0; i < 34; i++) { const y = -1450 + ((t * (110 + 60 * streu(i)) + 1700 * streu(i + 9)) % 1700); s.k(f.hell, -720 + 1440 * streu(i + 70) + 26 * Math.sin(t * 1.5 + i), y, 6 + 7 * streu(i + 3)); }
    },
    regen(g, s, f, t) {
      for (let i = 0; i < 4; i++) wolke(s, i % 2 ? f.zart : f.holz, -480 + i * 320 + 20 * Math.sin(t * 0.6 + i), -1010 + (i % 2) * 60, 2); s.k(f.matt, 0, 0, 1300, 230); s.r(f.boden, -1200, -46, 2400, 1700); baum(s, f, -500, -40, 1, t);
      for (let i = 0; i < 40; i++) { const q = (t * 1.7 + streu(i)) % 1, x = -740 + 1480 * streu(i + 50) - 60 * q; s.l(f.glas, 7, [x, -960 + 950 * q], [x - 6, -905 + 950 * q]); }
      for (const [x, y, r] of [[-320, 60, 150], [300, 110, 190], [30, 220, 130]]) { s.k(f.glas, x, y, r, r * 0.22); const q = (t * 1.4 + x) % 1; g.save(); g.globalAlpha *= 1 - Math.abs(q); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, r * 0.7 * Math.abs(q), r * 0.16 * Math.abs(q), 0, 0, 7); g.stroke(); g.restore(); }
    },
    nacht(g, s, f, t) {
      s.r('#141a3c', -1400, -2400, 2800, 4600); for (let i = 0; i < 60; i++) { g.save(); g.globalAlpha *= 0.5 + 0.45 * Math.sin(t * 1.7 + i); s.k('#ffffff', -760 + 1520 * streu(i), -1700 + 1500 * streu(i + 60), 3 + 4 * streu(i + 20)); g.restore(); }
      s.k('#ffe9a8', 370, -960, 104); s.k('#141a3c', 412, -990, 90); const q = (t * 0.3) % 1; s.l('rgba(255,255,255,.75)', 7, [600 - 1300 * q, -1150 + 420 * q], [680 - 1300 * q, -1176 + 420 * q]);
      s.k('#1d2752', -460, 0, 800, 330); s.k('#222e60', 480, 20, 800, 260); s.r('#26356b', -1200, -40, 2400, 1700); s.v('#1b2449', [-560, -40], [-330, -40], [-445, -300]); s.v('#ffc42e', [-476, -40], [-414, -40], [-445, -140]); const z = 16 * Math.sin(t * 13); s.v('#ff8a3d', [360, 30], [460, 30], [410 + z * 0.4, -110 - z]); s.v('#ffe08a', [385, 30], [435, 30], [410, -40 - z]); s.l('#7d5033', 20, [350, 40], [470, 20]); s.l('#7d5033', 20, [350, 20], [470, 40]);
    },
    unterwasser(g, s, f, t) {
      const blau = mix(f.wand, '#1583c4', 0.72), tief = mix(f.wand, '#0d5f96', 0.75); s.r(blau, -1400, -2400, 2800, 4600); for (let i = 0; i < 5; i++) { g.save(); g.globalAlpha *= 0.12; const x = -500 + i * 260 + 40 * Math.sin(t * 0.7 + i); s.v('#ffffff', [x, -1900], [x + 90, -1900], [x - 60, 0], [x - 300, 0]); g.restore(); }
      s.k(tief, -480, 0, 520, 300); s.k(tief, 520, 10, 460, 230); const sand = mix(f.wand, '#ffe2a1', 0.7); s.k(sand, 0, 60, 1300, 120); s.r(sand, -1200, 50, 2400, 1600);
      for (const [x, n, h] of [[-560, 4, 420], [-400, 3, 290], [470, 4, 380], [610, 3, 460]]) for (let i = 0; i < n; i++) { g.strokeStyle = i % 2 ? f.blatt : f.blatt2; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(x + i * 38 + 24 * Math.sin(t * 1.8 + k * 0.7 + i) * k / 8, 10 - (h - i * 30) * k / 8); g.stroke(); }
      for (const [x, y] of [[-250, 20], [330, 40]]) for (const w of [-0.7, 0, 0.7]) s.l('#ff7fa5', 26, [x, y], [x + 110 * Math.sin(w), y - 110 * Math.cos(w)]);
      for (let i = 0; i < 3; i++) { const v = i % 2 ? 1 : -1, x = v * (((t * (70 + 26 * i) + i * 500) % 1600) - 800), y = -880 + i * 170 + 14 * Math.sin(t * 2 + i), c = ['#ffc42e', '#ff8a3d', '#ff7fb0'][i]; s.v(c, [x - v * 48, y], [x - v * 98, y - 34], [x - v * 98, y + 34]); s.k(c, x, y, 60, 36); s.k('#ffffff', x + v * 30, y - 8, 11); s.k(DUNKEL, x + v * 33, y - 8, 6); }
      for (let i = 0; i < 14; i++) { const q = (t * 0.25 + streu(i)) % 1; g.save(); g.globalAlpha *= 0.7; g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.arc(-600 + 1200 * streu(i + 5) + 16 * Math.sin(t * 3 + i), 60 - 1300 * q, 9 + 14 * streu(i + 8), 0, 7); g.stroke(); g.restore(); }
    },
    schiff(g, s, f, t) {
      const meer = mix(f.wand, '#2787c4', 0.75), wie = 0.03 * Math.sin(t * 1.4); s.k(f.licht, 380, -980, 84); wolke(s, f.hell, -300 + t * 10, -1010, 1.2); s.r(meer, -1200, -420, 2400, 480); for (let i = 0; i < 4; i++) for (let x = -7; x < 8; x++) s.l(f.hell, 7, [x * 190 + 40 * Math.sin(t * 1.4 + i) + i * 50, -370 + i * 74], [x * 190 + 40 * Math.sin(t * 1.4 + i) + i * 50 + 64, -370 + i * 74]);
      g.save(); g.rotate(wie); s.l(f.holz2, 40, [-300, -30], [-300, -1500]); s.l(f.holz2, 22, [-620, -900], [30, -900]); s.v('#f6efe4', [-590, -890], [0, -890], [30, -480 + 14 * Math.sin(t * 2)], [-290, -430], [-610, -480 + 14 * Math.sin(t * 2)]); s.v(f.akzent, [-592, -790], [6, -790], [16, -680], [-600, -680]); for (const x of [-700, 60]) s.l(f.kante, 8, [-300, -1300], [x, -60]);
      s.r(f.holz, -1300, -50, 2600, 1700); for (let i = 0; i < 6; i++) s.l(f.holz2, 6, [-1300, -10 + i * 40 + i * i * 9], [1300, -10 + i * 40 + i * i * 9]); s.r(f.holz2, -1300, -230, 2600, 26, 8); for (let i = -8; i < 9; i++) s.r(f.holz2, i * 150 - 11, -220, 22, 190, 4); s.r(f.holz2, 400, -190, 170, 190, 22); s.r(f.kante, 396, -150, 178, 16); s.r(f.kante, 396, -60, 178, 16); g.restore();
    },
    flugzeug(g, s, f, t) {
      s.r(f.matt, -1400, -2000, 2800, 2000); s.r(f.zart, -1400, -900, 2800, 26); for (let i = 0; i < 4; i++) { s.r(f.holz, -760 + i * 400, -1130, 370, 190, 26); s.l(f.hell, 10, [-620 + i * 400, -980], [-530 + i * 400, -980]); }
      for (let i = 0; i < 4; i++) { const x = -640 + i * 400; s.r(f.hell, x, -800, 210, 280, 90); s.r(f.glas, x + 22, -778, 166, 236, 70); g.save(); g.beginPath(); g.roundRect(x + 22, -778, 166, 236, 70); g.clip(); wolke(s, '#ffffff', x + 260 - ((t * 120 + i * 90) % 360), -620, 0.9); if (i === 2) s.v(f.kante, [x + 20, -580], [x + 190, -640], [x + 190, -600], [x + 20, -540]); g.restore(); }
      boden(s, f, false); s.v(f.akzent2, [-170, -40], [170, -40], [420, 900], [-420, 900]); for (const x of [-560, 400]) { s.r(f.akzent2, x - 20, -470, 200, 430, 50); s.r(f.akzent, x, -450, 160, 250, 40); s.r(f.hell, x + 16, -440, 128, 80, 24); s.r(f.akzent, x - 34, -210, 230, 90, 26); s.r(f.kante, x - 40, -290, 30, 130, 12); s.r(f.kante, x + 170, -290, 30, 130, 12); }
    },
    bahn(g, s, f, t) {
      s.r(f.matt, -1400, -1500, 2800, 1500); for (let i = 0; i < 3; i++) { const x = -700 + i * 490; s.r(f.kante, x, -900, 440, 400, 30); s.r(f.glas, x + 18, -882, 404, 364, 20); g.save(); g.beginPath(); g.roundRect(x + 18, -882, 404, 364, 20); g.clip(); for (let k = 0; k < 5; k++) { const hx = x + 460 - ((t * 420 + k * 190 + i * 70) % 900), h = 120 + 130 * streu(k + i); s.r(f.zart, hx, -518 - h, 130, h); s.r(f.licht, hx + 24, -500 - h, 24, 34); s.r(f.licht, hx + 74, -460 - h, 24, 34); } g.restore(); }
      s.l(f.kante, 16, [-1200, -1010], [1200, -1010]); for (let i = -3; i < 4; i++) { const w = 12 * Math.sin(t * 2.4 + i); s.l(f.kante, 9, [i * 220, -1010], [i * 220 + w, -930]); g.strokeStyle = f.akzent; g.lineWidth = 14; g.beginPath(); g.arc(i * 220 + w, -900, 32, 0, 7); g.stroke(); }
      boden(s, f, false); for (const x of [-660, 340]) { s.r(f.akzent2, x, -430, 320, 230, 26); s.r(f.akzent, x, -230, 320, 90, 22); s.r(f.kante, x + 30, -140, 260, 26); for (const v of [40, 256]) s.r(f.kante, x + v, -120, 24, 80); }
    },
    arzt(g, s, f, t) {
      s.r(f.matt, -1400, -470, 2800, 420); s.r(f.akzent, -1400, -492, 2800, 14); boden(s, f, false); s.r(f.kante, 210, -930, 330, 400, 12); s.r('#ffffff', 224, -916, 302, 372, 6); [['E', 120], ['F P', 74], ['T O Z', 52], ['L P E D', 38]].reduce((y, [z, gr]) => { g.fillStyle = DUNKEL; g.font = `900 ${gr}px Arial`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(z, 375, y); return y + gr * 1.05; }, -900);
      s.r('#ffffff', -500, -900, 190, 190, 24); s.r('#e5432b', -430, -876, 50, 142, 6); s.r('#e5432b', -476, -830, 142, 50, 6); s.r(f.kante, -650, -170, 470, 26, 8); for (const x of [-630, -220]) s.r(f.kante, x, -150, 22, 110); s.r(f.hell, -660, -240, 490, 74, 22); s.r('#ffffff', -650, -300, 150, 70, 30);
      s.r(f.kante, 250, -330, 200, 20, 6); s.r(f.kante, 262, -320, 14, 280); s.r(f.kante, 424, -320, 14, 280); s.r(f.kante, 250, -440, 190, 116, 14); s.r('#12352a', 262, -428, 166, 92, 6); g.strokeStyle = '#49dc9a'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i < 34; i++) { const p = (i / 33 * 2 + t * 0.9) % 1; g.lineTo(268 + i * 4.6, -382 - (p > 0.4 && p < 0.5 ? 34 : p >= 0.5 && p < 0.58 ? -22 : 0)); } g.stroke();
    },
    labor(g, s, f, t) {
      for (let y = 0; y < 6; y++) for (let x = -7; x < 7; x++) if ((x + y) % 2) s.r(f.matt, x * 120, -770 + y * 120, 116, 116, 6); boden(s, f, false); s.r(f.holz, -640, -860, 470, 26, 6); s.r(f.holz, 190, -860, 450, 26, 6);
      const kolben = (x, y, c, z) => { s.v(f.glas, [x - 18 * z, y - 130 * z], [x + 18 * z, y - 130 * z], [x + 18 * z, y - 82 * z], [x + 62 * z, y], [x - 62 * z, y], [x - 18 * z, y - 82 * z]); s.v(c, [x - 34 * z, y - 50 * z], [x + 34 * z, y - 50 * z], [x + 60 * z, y - 4], [x - 60 * z, y - 4]); s.r(f.hell, x - 26 * z, y - 142 * z, 52 * z, 16 * z, 6); for (let i = 0; i < 3; i++) { const q = (t * 0.7 + i / 3 + x) % 1; g.save(); g.globalAlpha *= 1 - Math.abs(q); s.k(c, x + 12 * Math.sin(i * 3 + t * 3), y - 150 * z - 120 * Math.abs(q), 9 + 5 * i); g.restore(); } };
      kolben(-540, -860, '#49dc9a', 0.8); kolben(-390, -860, '#ff7fb0', 0.7); s.r('#58b4ff', -290, -940, 34, 80, 8); s.r('#ffc42e', -240, -920, 34, 60, 8); buecher(s, f, 220, -860, 6, 2); kolben(560, -860, '#ffc42e', 0.7);
      s.r(f.hell, -800, -340, 1600, 40, 8); s.r(f.holz, -780, -300, 1560, 260); for (let i = 0; i < 5; i++) { s.r(f.holz2, -750 + i * 310, -270, 270, 200, 8); s.l(f.hell, 9, [-650 + i * 310, -240], [-580 + i * 310, -240]); }
      kolben(-520, -340, '#58b4ff', 1.2); s.l(f.kante, 26, [420, -350], [540, -350]); s.l(f.kante, 26, [520, -360], [530, -480], [470, -540]); s.l(DUNKEL, 38, [410, -560], [462, -440]); s.r(f.kante, 420, -400, 90, 14, 4);
    },
    burg(g, s, f, t) { // Halle in einer Burg
      for (let y = 0; y < 13; y++) for (let x = -5; x < 6; x++) s.r((x * 7 + y * 3) % 4 ? f.matt : f.zart, x * 180 + (y % 2) * 90, -1420 + y * 106, 172, 98, 10); boden(s, f, false); for (let i = -6; i < 7; i++) s.l(f.fuge, 5, [i * 150, -44], [i * 330, 400]);
      for (const x of [-560, 380]) { s.r(f.kante, x - 12, -880, 184, 400, 90); s.r(f.glas, x, -868, 160, 380, 80); s.l(f.kante, 12, [x + 80, -868], [x + 80, -488]); s.l(f.kante, 12, [x, -690], [x + 160, -690]); }
      for (const x of [-250, 170]) { s.v('#a8243c', [x, -960], [x + 130, -960], [x + 130, -600], [x + 65, -540], [x, -600]); s.v('#ffc42e', [x + 30, -800], [x + 30, -870], [x + 48, -835], [x + 65, -880], [x + 82, -835], [x + 100, -870], [x + 100, -800]); }
      for (const x of [-340, 330]) { s.l(f.holz2, 22, [x, -420], [x, -540]); const z = 14 * Math.sin(t * 13 + x); s.k(f.licht, x, -580, 54, 60); s.v('#ff8a3d', [x - 34, -545], [x + 34, -545], [x + z * 0.5, -650 - z]); s.v('#ffe08a', [x - 17, -548], [x + 17, -548], [x, -600 - z]); } s.v('#a8243c', [-120, -46], [120, -46], [420, 900], [-420, 900]);
    },
    dorf(g, s, f, t) { // alte Zeit: Fachwerkhäuser, dahinter eine Burg
      wolke(s, f.zart, -260 + t * 10, -1040, 1.3); zinnen(s, f.zart, -190, -760, 380, 700, 5); zinnen(s, f.zart, -270, -900, 130, 850, 3); zinnen(s, f.zart, 150, -900, 130, 850, 3); s.l(f.kante, 9, [-205, -940], [-205, -1080]); s.v(f.akzent, [-205, -1080], [-90, -1048 + 8 * Math.sin(t * 5)], [-205, -1010]);
      for (const [x, b, h] of [[-720, 420, 480], [330, 430, 440]]) { s.r(f.hell, x, -h, b, h - 40); s.v(f.akzent2, [x - 50, -h + 6], [x + b + 50, -h + 6], [x + b / 2, -h - 260]); for (const v of [0, 0.33, 0.67, 1]) s.r(f.holz2, x + v * (b - 24), -h, 24, h - 40); s.r(f.holz2, x, -h * 0.52, b, 22); s.l(f.holz2, 20, [x + 12, -h * 0.5], [x + b * 0.33, -h + 10]); s.l(f.holz2, 20, [x + b - 12, -h * 0.5], [x + b * 0.67, -h + 10]); s.r(f.licht, x + b * 0.42, -h * 0.86, 76, 90, 4); s.r(f.holz, x + b * 0.4, -200, 100, 160, 40); }
      s.r(f.boden, -1200, -46, 2400, 1700); for (let i = 0; i < 26; i++) s.k(f.fuge, -700 + 1400 * streu(i), 0 + 330 * streu(i + 40), 46, 15);
    },
    wueste(g, s, f, t) {
      const sand = mix(f.wand, '#f2c069', 0.72), sand2 = mix(f.wand, '#d99c45', 0.72); s.k(f.licht, 320, -970, 110); s.v(sand2, [-640, -40], [-250, -40], [-440, -480]); s.v(sand, [-640, -40], [-400, -40], [-440, -480]); s.v(sand2, [-300, -40], [-40, -40], [-170, -300]); s.v(sand, [-300, -40], [-140, -40], [-170, -300]); s.k(sand2, 520, 30, 760, 200); s.k(sand, -400, 60, 900, 130); s.r(sand, -1200, 30, 2400, 1700);
      s.l(f.blatt2, 74, [440, 10], [440, -360]); s.l(f.blatt2, 48, [440, -160], [340, -160], [340, -260]); s.l(f.blatt2, 48, [440, -210], [540, -210], [540, -310]); for (let i = 0; i < 6; i++) s.l(f.hell, 5, [430 + (i % 2) * 20, -40 - i * 54], [430 + (i % 2) * 20, -56 - i * 54]); for (let i = 0; i < 4; i++) { g.strokeStyle = sand2; g.lineWidth = 8; g.beginPath(); for (let k = 0; k < 12; k++) g.lineTo(-560 + i * 260 + k * 24, 130 + i * 60 + 10 * Math.sin(k * 0.9)); g.stroke(); }
    },
    berg(g, s, f, t) {
      const eis = f.hell; wolke(s, f.zart, 260 + t * 12, -1060, 1.2); berg(s, -340, 640, 980, f.zart, eis); berg(s, 380, 700, 840, f.holz, eis); berg(s, 40, 460, 560, f.holz2, eis); for (const [x, z] of [[-560, 1], [-430, 0.8], [520, 1.05]]) tanne(s, f, x, -30, z, f.blatt2); s.k(f.blatt, 0, 40, 1300, 110); s.r(f.blatt, -1200, 30, 2400, 1700);
      for (let i = 0; i < 3; i++) { const x = -500 + ((t * 60 + i * 380) % 1200), y = -930 + i * 60 + 10 * Math.sin(t * 3 + i), v = 14 * Math.sin(t * 9 + i); s.l(f.kante, 8, [x - 34, y - v], [x, y], [x + 34, y - v]); }
    },
    bauernhof(g, s, f, t) {
      s.k(f.licht, -380, -990, 86); wolke(s, f.hell, 200 + t * 9, -1010, 1.1); s.k(f.matt, -500, 0, 760, 260); s.r('#c9402c', 190, -500, 480, 460); s.v('#a8301f', [150, -490], [710, -490], [640, -680], [430, -780], [220, -680]); s.r('#ffffff', 330, -290, 200, 250); s.r('#c9402c', 346, -274, 168, 234); s.l('#ffffff', 14, [346, -274], [514, -40]); s.l('#ffffff', 14, [514, -274], [346, -40]); s.r('#ffffff', 390, -600, 80, 90, 4); s.r(f.kante, 402, -588, 56, 66);
      s.r(f.blatt, -1200, -52, 2400, 1700); for (let i = 0; i < 6; i++) s.r(f.holz2, -780 + i * 170, -190, 22, 170, 4); s.r(f.holz2, -780, -170, 900, 20, 4); s.r(f.holz2, -780, -100, 900, 20, 4); s.k(f.licht, -470, 30, 90, 84); s.k(f.holz, -470, 30, 54, 50); s.k(f.licht, -470, 30, 24, 22);
    },
    kino(g, s, f, t) {
      s.r('#1c1420', -1400, -2400, 2800, 4600); s.r('#ffffff', -430, -980, 860, 470, 10); const k = Math.floor(t * 0.7) % 3; g.save(); g.beginPath(); g.rect(-414, -964, 828, 438); g.clip(); s.r(['#58b4ff', '#ffc42e', '#49dc9a'][k], -414, -964, 828, 438); s.k('#ffffff', -200 + 60 * Math.sin(t), -800, 70); s.v('#0e0e11', [-414, -526], [-160, -720], [60, -526]); s.v('#22242c', [-100, -526], [180, -780], [430, -526]); g.restore();
      for (const v of [-1, 1]) for (let i = 0; i < 4; i++) s.v(i % 2 ? '#a8243c' : '#7a1528', [v * (450 + i * 75), -1100], [v * (525 + i * 75), -1100], [v * (525 + i * 75), -120], [v * (450 + i * 75 + 6 * Math.sin(t + i)), -120]);
      s.r('#2a1d30', -1200, -60, 2400, 1700); for (let r = 0; r < 2; r++) for (let i = -4; i < 5; i++) { if (Math.abs(i * 180 + r * 90) < 130) continue; s.r('#a8243c', i * 180 - 70 + r * 90, -300 + r * 130, 150, 260, 34); s.r('#7a1528', i * 180 - 70 + r * 90, -110 + r * 130, 150, 70, 20); }
    },
    buehne(g, s, f, t) {
      s.r(f.tief, -1400, -2000, 2800, 2000); for (let i = -8; i < 9; i++) s.r(i % 2 ? '#a8243c' : '#8c1c31', i * 95 - 48, -1500, 96, 1460); for (const [x, w] of [[-360, 0.16], [360, -0.16]]) { g.save(); g.globalAlpha *= 0.28; g.translate(x, -1300); g.rotate(w + 0.09 * Math.sin(t * 1.4 + x)); s.v('#fff3c4', [-40, 0], [40, 0], [260, 1500], [-260, 1500]); g.restore(); }
      s.r(f.holz, -1200, -60, 2400, 1700); s.r(f.holz2, -1200, -60, 2400, 18); s.k('rgba(255,243,196,.45)', 0, 20, 420, 60); for (let i = 0; i < 9; i++) { const x = -640 + i * 160; s.k(f.akzent2, x, 210 + (i % 2) * 40, 64); s.r(f.akzent2, x - 80, 250 + (i % 2) * 40, 160, 400, 60); }
    },
  };
};
export const WOERTER2 = [
  ['unterwasser', /\b(underwater|deep sea|coral|reef|octopus|sharks?|jellyfish|dolphins?|whales?|dives?|diving|swims?|unter wasser|tiefsee|korallen?|riff|oktopus|krake|haie?|qualle|delfine?|wale?|taucht|tauchen|schwimmt)\b/i],
  ['schiff', /\b(ships?|sailors?|captain|crew|pirates?|overboard|lost at sea|sailing|schiff|schiffe|seefahrer|matrosen?|kapitän|piraten?|über bord|segeln)\b/i],
  ['flugzeug', /\b(planes?|airplanes?|flights?|cabin|pilot|airport|flugzeuge?|flug|fliegst|piloten?|kabine|flughafen)\b/i],
  ['bahn', /\b(trains?|subway|metro|bus|commute|zug|züge|bahn|u-bahn|bus|straßenbahn)\b/i],
  ['arzt', /\b(doctors?|hospital|nurse|surgery|vet|dentist|clinic|arzt|ärzte|ärztin|krankenhaus|zahnarzt|tierarzt|praxis|spritze)\b/i],
  ['labor', /\b(lab|laboratory|scientists?|researchers?|experiments?|studies|study|labor|forscher|wissenschaftler|experimente?|versuch|studien?)\b/i],
  ['burg', /\b(castles?|knights?|kings?|queens?|throne|crown|sword|burg|schloss|ritter|könig|königin|thron|schwert)\b/i],
  ['dorf', /\b(middle ages|medieval|village|mittelalter|dorf|früher|vor (hunderten|tausend) jahren|centuries ago|hundreds of years ago)\b/i],
  ['wueste', /\b(deserts?|pyramids?|egypt|egyptians?|pharaohs?|camels?|sand dunes?|wüste|pyramiden?|ägypten|ägypter|pharao|kamele?)\b/i],
  ['berg', /\b(mountains?|everest|summit|cliff|volcano|berg|berge|gipfel|alpen|vulkan)\b/i],
  ['winter', /\b(snow|snows|snowing|winter|snowman|icy|blizzard|arctic|penguins?|schnee|schneit|winter|schneemann|eisbären?|pinguine?|arktis)\b/i],
  ['regen', /\b(rains?|raining|storm|thunder|umbrella|puddles?|regnet|regen|gewitter|sturm|donner|regenschirm|pfützen?)\b/i],
  ['wald', /\b(forest|woods|jungle|wolf|wolves|bears?|owls?|hedgehog|wald|dschungel|wolf|wölfe|bär|bären|eulen?|igel|laub)\b/i],
  ['bauernhof', /\b(farms?|farmers?|barn|cows?|pigs?|sheep|chickens?|bauernhof|bauern?|stall|kuh|kühe|schweine?|schafe?|hühner|huhn)\b/i],
  ['garten', /\b(gardens?|grass|lawn|flowers?|bees?|backyard|garten|rasen|gras|wiese|blumen?|bienen?|beet)\b/i],
  ['nacht', /\b(night sky|stars?|tonight|campfire|midnight|constellations?|sternenhimmel|sterne?|mitternacht|lagerfeuer)\b/i],
  ['kino', /\b(movies?|cinema|films?|popcorn|hollywood|kino|filme?)\b/i],
  ['buehne', /\b(stage|concerts?|audience|applause|bands?|theat(er|re)|bühne|konzerte?|publikum|applaus|theater)\b/i],
];

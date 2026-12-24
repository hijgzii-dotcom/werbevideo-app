// Gezeichnete Schauplätze für den Stil „Power". Ursprung = Boden in der Bildmitte, y nach oben negativ, Breite mindestens -760 bis 760.
// Die Farben entstehen aus der Farbe der Szene, darum bleibt die Schrift lesbar und jeder Farbwechsel geht mit.
import { orte2, WOERTER2 } from './orte2.js';
import { W, H, klemm, aus, mische, streu, DUNKEL, HELL } from './bewegung.js';

const zahlen = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, p) => { const x = zahlen(a), y = zahlen(b); return `#${x.map((v, i) => Math.round(mische(v, y[i], p)).toString(16).padStart(2, '0')).join('')}`; };
const farben = new Map();
function farbenVon(l) {
  const key = l.grund + l.tinte + l.akzent; if (farben.has(key)) return farben.get(key);
  const dunkel = l.grund === DUNKEL, t = p => mix(l.grund, l.tinte, p), f = {
    wand: l.grund, matt: t(dunkel ? 0.07 : 0.06), boden: t(dunkel ? 0.13 : 0.14), fuge: t(dunkel ? 0.2 : 0.21), zart: t(dunkel ? 0.17 : 0.13), holz: t(dunkel ? 0.26 : 0.26), holz2: t(dunkel ? 0.36 : 0.38), tief: t(dunkel ? 0.03 : 0.62), kante: t(dunkel ? 0.5 : 0.8),
    hell: mix(l.grund, HELL, dunkel ? 0.62 : 0.72), glas: mix(mix(l.grund, '#8fd3ff', 0.55), HELL, dunkel ? 0 : 0.3), akzent: l.akzent, akzent2: mix(l.akzent, DUNKEL, 0.3), blatt: mix(l.grund, '#2f9e5b', 0.72), blatt2: mix(l.grund, '#1f7a45', 0.8), licht: mix(l.grund, '#ffd977', dunkel ? 0.75 : 0.6),
  };
  farben.set(key, f); return f;
}

function stift(g) {
  const s = {
    r: (farbe, x, y, b, h, rund = 0) => { g.fillStyle = farbe; g.beginPath(); g.roundRect(x, y, b, h, rund); g.fill(); },
    k: (farbe, x, y, r, r2 = r) => { g.fillStyle = farbe; g.beginPath(); g.ellipse(x, y, r, r2, 0, 0, 7); g.fill(); },
    l: (farbe, dick, ...p) => { g.strokeStyle = farbe; g.lineWidth = dick; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.stroke(); },
    v: (farbe, ...p) => { g.fillStyle = farbe; g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.closePath(); g.fill(); },
  };
  return s;
}

// ---------- Wiederkehrende Teile
const boden = (s, f, dielen = true) => { s.r(f.boden, -1200, -46, 2400, 1700); if (dielen) for (let i = 0; i < 7; i++) s.l(f.fuge, 5, [-1200, -46 + 26 * i + 14 * i * i], [1200, -46 + 26 * i + 14 * i * i]); s.r(f.holz, -1200, -66, 2400, 22); };
const pflanze = (s, f, x, y, z, t) => { for (let i = 0; i < 7; i++) { const w = -1.57 + (i - 3) * 0.36 + 0.035 * Math.sin(t * 1.7 + i), r = (190 - 16 * Math.abs(i - 3)) * z; s.l(i % 2 ? f.blatt2 : f.blatt, 30 * z, [x, y - 80 * z], [x + Math.cos(w) * r, y - 80 * z + Math.sin(w) * r]); } s.v(f.akzent, [x - 58 * z, y - 104 * z], [x + 58 * z, y - 104 * z], [x + 42 * z, y], [x - 42 * z, y]); s.r(f.akzent2, x - 64 * z, y - 112 * z, 128 * z, 22 * z, 6); };
const lampe = (s, f, g, x, oben, t) => { s.l(f.fuge, 6, [x, -1700], [x, oben]); g.save(); g.globalAlpha *= 0.3; s.v(f.licht, [x - 70, oben + 60], [x + 70, oben + 60], [x + 240, oben + 520], [x - 240, oben + 520]); g.restore(); s.v(f.akzent, [x - 34, oben], [x + 34, oben], [x + 84, oben + 66], [x - 84, oben + 66]); s.k(f.licht, x, oben + 70, 26, 14); };
const fenster = (s, f, g, x, y, b, h, t, nacht = false) => {
  s.r(f.kante, x - 12, y - 12, b + 24, h + 24, 10); s.r(nacht ? '#1d2b55' : f.glas, x, y, b, h, 4); g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip();
  if (nacht) { s.k('#ffe9a8', x + b * 0.7, y + h * 0.3, 34); s.k('#1d2b55', x + b * 0.7 + 16, y + h * 0.3 - 10, 28); for (let i = 0; i < 9; i++) s.k('#ffffff', x + b * streu(i + 3), y + h * streu(i + 30), 3 + 2 * Math.sin(t * 2 + i)); }
  else for (let i = 0; i < 2; i++) { const wx = x - 90 + ((t * 26 + i * (b / 2 + 90)) % (b + 180)), wy = y + h * (0.28 + 0.3 * i); s.k(f.hell, wx, wy, 44, 20); s.k(f.hell, wx + 30, wy - 14, 30, 22); }
  g.restore(); s.l(f.kante, 10, [x + b / 2, y], [x + b / 2, y + h]); s.l(f.kante, 10, [x, y + h / 2], [x + b, y + h / 2]); s.r(f.hell, x - 26, y + h + 10, b + 52, 20, 6);
};
const bild = (s, f, x, y, b, h, art) => { s.r(f.holz2, x, y, b, h, 6); s.r(f.hell, x + 14, y + 14, b - 28, h - 28); if (art) s.v(f.akzent, [x + 20, y + h - 18], [x + b * 0.45, y + h * 0.4], [x + b * 0.7, y + h - 18]); s.k(art ? f.licht : f.akzent, x + b * 0.68, y + h * 0.36, b * 0.12); };
const uhr = (s, f, x, y, r, t) => { s.k(f.kante, x, y, r + 10); s.k(f.hell, x, y, r); s.l(DUNKEL, 9, [x, y], [x + Math.cos(t * 0.5 - 1) * r * 0.5, y + Math.sin(t * 0.5 - 1) * r * 0.5]); s.l(DUNKEL, 6, [x, y], [x + Math.cos(t * 3) * r * 0.76, y + Math.sin(t * 3) * r * 0.76]); s.k(DUNKEL, x, y, 8); };
const buecher = (s, f, x, y, n, saat) => { for (let i = 0, bx = x; i < n; i++) { const b = 20 + 14 * streu(i + saat), h = 74 + 40 * streu(i * 3 + saat); s.r([f.akzent, f.hell, f.kante, f.blatt, f.holz2][(i + saat) % 5], bx, y - h, b, h, 3); bx += b + 4; } };
const wolke = (s, farbe, x, y, z) => { s.k(farbe, x, y, 90 * z, 34 * z); s.k(farbe, x - 40 * z, y - 24 * z, 46 * z, 38 * z); s.k(farbe, x + 26 * z, y - 36 * z, 56 * z, 48 * z); };
const baum = (s, f, x, y, z, t) => { const v = 8 * Math.sin(t * 1.3 + x); s.l(f.holz2, 46 * z, [x, y], [x + v * 0.3, y - 300 * z]); s.l(f.holz2, 20 * z, [x, y - 200 * z], [x + 74 * z, y - 300 * z]); for (const [a, b, r, n] of [[-86, -360, 112, 1], [92, -372, 118, 1], [0, -470, 142, 0], [-44, -396, 104, 0], [60, -410, 92, 0]]) s.k(n ? f.blatt2 : f.blatt, x + a * z + v, y + b * z, r * z, r * z * 0.92); };

// ---------- Die Orte. u = Sekunden seit Beginn der Szene
const ORTE = {
  flur(g, s, f, t, u) { // die Tür geht auf, dahinter ist Licht
    for (let i = -8; i < 9; i++) s.r(f.matt, i * 150, -1400, 74, 1340); boden(s, f); bild(s, f, -470, -760, 170, 210, 1); bild(s, f, -270, -700, 120, 140, 0);
    s.v(f.zart, [-300, 40], [200, 40], [270, 120], [-380, 120]); pflanze(s, f, -450, -40, 1.05, t);
    const auf = aus((u - 0.15) / 0.7), x = 140, b = 330, h = 860; s.r(f.kante, x - 26, -h - 80, b + 52, h + 34, 6); s.r(f.licht, x, -h - 54, b, h + 8);
    g.save(); g.globalAlpha *= 0.35 * auf; s.v(f.licht, [x, -46], [x + b, -46], [x + b - 40, 230], [x - 260, 230]); g.restore();
    const br = b * (1 - 0.74 * auf), sch = 70 * auf; s.v(f.akzent, [x + b, -h - 54], [x + b - br, -h - 54 - sch * 0.5], [x + b - br, -46 + sch], [x + b, -46]);
    for (const [o, un] of [[0.08, 0.44], [0.54, 0.9]]) { const p = (q, z) => [x + b - br * q, mische(-h - 54 - sch * 0.5 * q, -46 + sch * q, z)]; s.v(f.akzent2, p(0.2, o), p(0.82, o), p(0.82, un), p(0.2, un)); } s.k(f.licht, x + b - br * 0.9, -420, 9 + 8 * (1 - auf), 16);
  },
  kueche(g, s, f, t) {
    for (let y = 0; y < 5; y++) for (let x = 0; x < 13; x++) if ((x + y) % 2) s.r(f.zart, -260 + x * 82, -760 + y * 82, 78, 78, 6);
    boden(s, f); fenster(s, f, g, -190, -850, 290, 300, t);
    for (const x of [190, 384]) { s.r(f.holz, x, -930, 186, 250, 8); s.r(f.holz2, x + 16, -914, 154, 218, 6); s.l(f.hell, 9, [x + (x < 300 ? 146 : 40), -780], [x + (x < 300 ? 146 : 40), -735]); }
    s.r(f.kante, 270, -676, 230, 36, 6); // Dunstabzug
    s.r(f.holz, -240, -370, 1000, 340); s.r(f.tief, -240, -50, 1000, 24); s.r(f.hell, -256, -396, 1040, 34, 8);
    for (let i = 0; i < 2; i++) { s.r(f.holz2, -222 + i * 220, -340, 200, 74, 8); s.r(f.holz2, -222 + i * 220, -252, 200, 190, 8); s.l(f.hell, 9, [-150 + i * 220, -303], [-94 + i * 220, -303]); s.l(f.hell, 9, [-122 + i * 220, -220], [-122 + i * 220, -180]); }
    s.r(f.kante, 250, -346, 270, 296, 8); s.r(f.tief === DUNKEL ? f.tief : DUNKEL, 276, -252, 218, 150, 8); g.save(); g.globalAlpha *= 0.55; s.r(f.licht, 290, -238, 190, 122, 6); g.restore(); for (let i = 0; i < 4; i++) s.k(f.hell, 292 + i * 62, -302, 15);
    s.r(f.akzent, 310, -500, 160, 104, 14); s.r(f.akzent2, 298, -510, 184, 20, 8); s.k(f.kante, 390, -520, 16); s.l(f.akzent2, 16, [298, -460], [276, -460]); s.l(f.akzent2, 16, [482, -460], [504, -460]);
    for (let i = 0; i < 4; i++) { const q = (t * 0.6 + i / 4) % 1; g.save(); g.globalAlpha *= 0.55 * Math.sin(q * Math.PI); s.k(f.hell, 360 + i * 20 + 22 * Math.sin(t * 2 + i), -540 - 170 * q, 18 + 34 * q); g.restore(); }
    s.r(f.kante, -560, -800, 270, 760, 26); s.r(f.hell, -548, -788, 246, 736, 20); s.l(f.holz2, 8, [-548, -530], [-302, -530]); s.l(f.kante, 14, [-332, -690], [-332, -580]); s.l(f.kante, 14, [-332, -480], [-332, -330]); s.r(f.akzent, -510, -720, 66, 66, 6); s.r(f.licht, -424, -690, 50, 50, 6); s.k(f.blatt, -480, -600, 20);
    s.k(f.akzent, 120, -424, 28); s.k(f.licht, 164, -420, 26); s.v(f.kante, [84, -412], [208, -412], [180, -390], [112, -390]);
  },
  schlafzimmer(g, s, f, t, u, pose) {
    for (let i = -9; i < 10; i++) s.l(f.matt, 26, [i * 130, -1500], [i * 130, -60]); boden(s, f); fenster(s, f, g, 180, -880, 300, 340, t, true);
    for (const v of [-1, 1]) s.v(f.akzent, [330 + v * 210, -920], [330 + v * 120, -920], [330 + v * (150 + 8 * Math.sin(t)), -480], [330 + v * 220, -480]); s.l(f.kante, 14, [80, -922], [580, -922]);
    if (pose !== 'schlaeft') { g.save(); g.translate(110, 0); s.r(f.holz, -700, -480, 34, 440, 10); s.r(f.holz2, -680, -520, 60, 480, 20); s.r(f.holz, -640, -190, 480, 140, 10); s.r(f.hell, -640, -262, 476, 96, 30); s.r('#ffffff', -622, -334, 190, 92, 36); s.r(f.akzent, -420, -276, 268, 160, 30); s.l(f.akzent2, 8, [-330, -270], [-340, -124]); s.l(f.akzent2, 8, [-240, -270], [-250, -124]); g.restore(); }
    s.r(f.holz, 300, -240, 220, 200, 12); s.r(f.holz2, 318, -216, 184, 70, 8); s.k(f.hell, 410, -180, 10); s.l(f.kante, 12, [410, -240], [410, -330]); g.save(); g.globalAlpha *= 0.25; s.k(f.licht, 410, -350, 170, 150); g.restore(); s.v(f.licht, [370, -420], [450, -420], [486, -322], [334, -322]); bild(s, f, -500, -800, 220, 170, 1);
  },
  wohnzimmer(g, s, f, t) {
    s.r(f.matt, -1200, -420, 2400, 370); s.r(f.zart, -1200, -436, 2400, 16); boden(s, f); lampe(s, f, g, -330, -1010, t); bild(s, f, -130, -860, 260, 190, 1); bild(s, f, 160, -800, 130, 130, 0);
    s.k(f.zart, 0, 60, 640, 66); s.r(f.holz, 350, -780, 250, 740, 8); for (let i = 0; i < 4; i++) { s.r(f.wand, 366, -764 + i * 180, 218, 160, 4); buecher(s, f, 372, -604 + i * 180, 5 + i % 2, i + 2); }
    s.r(f.akzent2, -620, -400, 880, 250, 50); for (let i = 0; i < 3; i++) s.r(f.akzent, -590 + i * 274, -386, 266, 190, 34); s.r(f.akzent, -600, -220, 840, 120, 28); for (const x of [-660, 210]) s.r(f.akzent2, x, -310, 100, 220, 36); for (const x of [-590, 200]) s.r(f.kante, x, -96, 24, 52); s.r(f.licht, -560, -330, 120, 110, 22);
  },
  bad(g, s, f, t) {
    for (let y = 0; y < 8; y++) for (let x = -8; x < 8; x++) s.r(f.matt, x * 104, -110 - y * 104, 98, 98, 6); boden(s, f, false); for (let i = -6; i < 7; i++) s.l(f.fuge, 5, [i * 130, -44], [i * 300, 400]); s.l(f.fuge, 5, [-1200, 60], [1200, 60]);
    s.r(f.kante, 180, -930, 330, 400, 40); s.r(f.glas, 196, -914, 298, 368, 30); g.save(); g.globalAlpha *= 0.5; s.v(f.hell, [230, -600], [330, -880], [390, -880], [290, -600]); g.restore();
    s.r(f.holz, 190, -330, 310, 290, 10); s.l(f.holz2, 8, [345, -310], [345, -50]); s.r(f.hell, 160, -380, 370, 62, 28); s.l(f.kante, 20, [345, -384], [345, -450], [300, -450], [300, -430]); const q = (t * 1.6) % 1; s.k(f.glas, 300, -420 + 40 * q * q, 8, 11); s.r(f.akzent, 440, -450, 46, 74, 10); s.l(f.blatt, 9, [456, -450], [448, -510]); s.l(f.hell, 9, [470, -450], [480, -505]);
    s.r(f.hell, -680, -270, 470, 210, 70); s.r(f.kante, -700, -290, 510, 34, 16); for (let i = 0; i < 9; i++) s.k('#ffffff', -640 + i * 48, -300 - 18 * Math.abs(Math.sin(i * 2 + t)), 34 + 10 * streu(i)); s.v(f.akzent, [-470, -340], [-400, -340], [-420, -380], [-450, -380]); s.r(f.akzent, -460, -860, 210, 24, 8); s.r(f.akzent2, -430, -846, 150, 210, 8);
  },
  buero(g, s, f, t) {
    boden(s, f); fenster(s, f, g, -520, -900, 330, 360, t); uhr(s, f, 0, -850, 66, t); s.r(f.holz, 200, -880, 330, 24, 6); buecher(s, f, 214, -880, 7, 1); s.r(f.holz, 250, -700, 280, 24, 6); buecher(s, f, 262, -700, 4, 5); pflanze(s, f, 470, -700, 0.5, t);
    s.r(f.kante, 226, -590, 290, 190, 16); s.r(f.glas, 242, -574, 258, 152, 6); s.r(f.kante, 352, -404, 36, 50); for (let i = 0; i < 5; i++) s.r(i % 2 ? f.akzent : f.kante, 258, -558 + i * 28, 60 + 150 * klemm((t * 0.5 + i * 0.2) % 1.4), 12, 6);
    s.r(f.holz2, 110, -360, 520, 32, 8); for (const x of [130, 580]) s.r(f.holz2, x, -330, 28, 290); s.r(f.holz, 440, -328, 130, 200, 8); s.k(f.hell, 505, -270, 9); s.r(f.hell, 150, -412, 52, 54, 8); s.l(f.hell, 9, [150, -396], [134, -388], [150, -374]);
    pflanze(s, f, -480, -40, 1.2, t);
  },
  schule(g, s, f, t) {
    s.r(f.matt, -1200, -330, 2400, 280); boden(s, f); s.r(f.holz2, -470, -930, 940, 480, 10); s.r('#23493b', -450, -910, 900, 440, 4); const k = 'rgba(255,255,255,.75)';
    s.l(k, 8, [-400, -840], [-290, -840]); s.l(k, 8, [-400, -800], [-220, -800]); s.l(k, 8, [-400, -760], [-260, -760]); g.strokeStyle = k; g.lineWidth = 8; g.beginPath(); g.arc(330, -790, 66, 0, 7); g.stroke(); s.l(k, 8, [330, -790], [330, -856]); s.l(k, 8, [330, -790], [380, -750]); s.v(k, [-390, -520], [-330, -620], [-270, -520]); s.r(f.hell, -120, -470, 80, 16, 4); s.r(f.licht, 60, -472, 40, 14, 4);
    s.r(f.holz, 250, -330, 420, 34, 8); s.r(f.holz2, 276, -300, 370, 256, 4); s.r(f.holz, 300, -276, 322, 90, 6); buecher(s, f, 470, -330, 4, 3); s.k(f.akzent, 320, -358, 28, 27); s.l(f.blatt2, 8, [320, -382], [330, -402]);
    s.r(f.holz, -650, -300, 300, 28, 6); for (const x of [-630, -384]) s.l(f.kante, 14, [x, -272], [x, -40]); s.r(f.akzent, -560, -330, 110, 28, 4); uhr(s, f, -560, -780, 50, t);
  },
  laden(g, s, f, t) {
    boden(s, f, false); for (let i = -6; i < 7; i++) s.l(f.fuge, 5, [i * 130, -44], [i * 300, 400]); s.r(f.akzent, -1200, -1010, 2400, 60); for (let i = -9; i < 10; i++) { s.r(i % 2 ? f.akzent : f.hell, i * 84, -950, 84, 60); s.k(i % 2 ? f.akzent : f.hell, i * 84 + 42, -890, 42, 26); }
    for (const x of [-660, 190]) { s.r(f.holz, x, -810, 470, 770, 8); for (let i = 0; i < 4; i++) { s.r(f.matt, x + 16, -794 + i * 188, 438, 160); for (let j = 0; j < 6; j++) { const q = (j + i * 2 + (x > 0 ? 1 : 0)) % 4, px = x + 34 + j * 70, py = -634 + i * 188, c = [f.akzent, f.hell, f.blatt, f.licht, f.kante][(j * 2 + i) % 5]; if (q === 0) { s.r(c, px, py - 96, 40, 96, 8); s.r(c, px + 12, py - 122, 16, 30, 4); } else if (q === 1) s.r(c, px - 4, py - 112, 56, 112, 4); else if (q === 2) { s.r(c, px, py - 66, 48, 66, 10); s.r(f.kante, px, py - 74, 48, 12, 4); } else { s.k(c, px + 22, py - 27, 27); s.k(c, px + 10, py - 70, 22); } } s.r(f.holz2, x, -634 + i * 188, 470, 28); } }
  },
  restaurant(g, s, f, t) {
    s.r(f.matt, -1200, -470, 2400, 420); s.r(f.zart, -1200, -486, 2400, 18); boden(s, f); lampe(s, f, g, -380, -960, t); lampe(s, f, g, 380, -960, t); s.r(f.kante, -170, -880, 340, 240, 12); s.r('#23493b', -156, -866, 312, 212, 6); for (let i = 0; i < 4; i++) { s.l('rgba(255,255,255,.7)', 7, [-120, -820 + i * 44], [20 - i * 16, -820 + i * 44]); s.l('rgba(255,255,255,.7)', 7, [90, -820 + i * 44], [120, -820 + i * 44]); }
    for (const x of [-440, 440]) { s.k(f.akzent, x, -330, 210, 36); s.v(f.akzent2, [x - 206, -326], [x + 206, -326], [x + 190, -210], [x + 60, -240], [x - 60, -206], [x - 194, -240]); s.r(f.kante, x - 14, -220, 28, 180); s.k(f.kante, x, -44, 90, 16); s.k(f.hell, x - 20, -350, 92, 17); s.k(f.licht, x - 20, -366, 56, 24); s.k(f.blatt, x - 40, -380, 18); s.r(f.glas, x + 100, -420, 46, 76, 8); }
  },
  strasse(g, s, f, t, u) {
    wolke(s, f.zart, -300 + t * 14, -1080, 1.5); wolke(s, f.zart, 360 + t * 9, -980, 1.1);
    for (let i = 0; i < 7; i++) { const x = -800 + i * 235, h = 520 + 330 * streu(i + 4), c = [f.zart, f.holz, f.matt][i % 3]; s.r(c, x, -h, 222, h); for (let y = 0; y < Math.floor((h - 160) / 92); y++) for (let k = 0; k < 3; k++) s.r(streu(i * 40 + y * 3 + k) > 0.55 ? f.licht : f.fuge, x + 26 + k * 62, -h + 36 + y * 92, 42, 54, 4); }
    s.r(f.hell, 210, -300, 330, 256); s.r(f.glas, 236, -250, 170, 150, 6); s.r(f.holz2, 430, -240, 86, 196, 4); for (let i = 0; i < 6; i++) s.r(i % 2 ? f.hell : f.akzent, 196 + i * 60, -346, 60, 74, 8);
    s.r(f.boden, -1200, -46, 2400, 90); s.r(f.fuge, -1200, 40, 2400, 16); s.r(f.holz2, -1200, 56, 2400, 1500); for (let i = -6; i < 7; i++) s.r(f.hell, i * 240, 210, 140, 20, 4);
    s.l(f.kante, 20, [-420, -46], [-420, -720], [-330, -760]); s.k(f.licht, -310, -752, 44, 22); s.r(f.kante, -444, -80, 48, 40, 6);
    const ax = 1250 - (u * 900 + 500) % 3200; s.r(f.akzent, ax - 230, 84, 460, 110, 34); s.v(f.akzent, [ax - 150, 92], [ax - 100, 8], [ax + 90, 8], [ax + 160, 92]); s.v(f.glas, [ax - 118, 86], [ax - 84, 26], [ax - 10, 26], [ax - 10, 86]); s.v(f.glas, [ax + 8, 86], [ax + 8, 26], [ax + 78, 26], [ax + 122, 86]); for (const v of [-130, 140]) { s.k(DUNKEL, ax + v, 196, 48); s.k(f.hell, ax + v, 196, 20); }
  },
  auto(g, s, f, t) { // im Auto: Draußen zieht die Landschaft vorbei. Tür und Lenkrad liegen vor der Person, siehe maleVorn
    s.r(f.glas, -1200, -1500, 2400, 1100); s.k(f.licht, 330, -1010, 76); wolke(s, f.hell, 620 - (t * 60) % 1500, -960, 1.1);
    for (let i = 0; i < 4; i++) s.k(f.blatt2, 1050 - ((t * 120 + i * 560) % 2240), -400, 330, 210);
    for (let i = 0; i < 5; i++) { const x = 1100 - ((t * 620 + i * 450) % 2250); s.l(f.holz2, 26, [x, -400], [x, -640]); s.k(f.blatt, x, -700, 100, 120); }
    s.r(f.boden, -1200, -430, 2400, 2200); for (const x of [-1, 1]) s.v(f.kante, [x * 560, -1500], [x * 660, -1500], [x * 760, -380], [x * 640, -380]);
    s.r(f.akzent2, -190, -600, 380, 640, 80); s.r(f.akzent2, -95, -690, 190, 130, 46);
  },
  park(g, s, f, t) {
    s.k(f.licht, 380, -1000, 90); wolke(s, f.hell, -330 + t * 12, -1010, 1.2); wolke(s, f.hell, 160 + t * 8, -900, 0.8); s.k(f.zart, -420, -40, 700, 330); s.k(f.matt, 500, -20, 760, 250);
    baum(s, f, -420, -40, 1.25, t); baum(s, f, 480, -60, 0.95, t); s.r(f.blatt, -1200, -52, 2400, 1700); s.v(f.licht, [-120, -52], [120, -52], [520, 900], [-520, 900]); for (let i = 0; i < 26; i++) { const x = -700 + i * 56, y = 10 + 150 * streu(i + 8); if (Math.abs(x) < 190 + y * 0.5) continue; s.l(f.blatt2, 8, [x - 10, y - 26], [x, y], [x + 12, y - 28]); if (i % 4 === 0) { s.k('#ffffff', x + 14, y - 34, 11); s.k(f.akzent, x + 14, y - 34, 6); } }
    s.r(f.holz2, 180, -190, 330, 26, 8); s.r(f.holz2, 180, -270, 330, 24, 8); s.r(f.holz2, 180, -310, 330, 24, 8); for (const x of [212, 468]) s.l(f.kante, 14, [x, -310], [x, -40]);
  },
  strand(g, s, f, t) {
    const meer = mix(f.wand, '#2aa7d8', 0.7), sand = mix(f.wand, '#ffe2a1', 0.75); s.k(f.licht, -330, -960, 110); wolke(s, f.hell, 260 + t * 12, -980, 1.2); s.r(meer, -1200, -420, 2400, 380); for (let i = 0; i < 4; i++) { const v = 34 * Math.sin(t * 1.3 + i); for (let x = -8; x < 8; x++) s.l(f.hell, 7, [x * 170 + v + i * 40, -370 + i * 70], [x * 170 + v + i * 40 + 70, -370 + i * 70]); }
    const bx = -120 + 40 * Math.sin(t * 0.5); s.v(f.hell, [bx, -620], [bx, -440], [bx + 110, -440]); s.v(f.akzent, [bx - 90, -430], [bx + 130, -430], [bx + 90, -390], [bx - 60, -390]);
    s.k(sand, 0, 30, 1300, 110); s.r(sand, -1200, 20, 2400, 1600); s.l(f.holz2, 18, [410, 20], [350, -640]); g.save(); g.translate(350, -620); g.rotate(-0.1); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? f.hell : f.akzent; g.beginPath(); g.moveTo(0, -120); g.lineTo(-300 + i * 100, 40); g.quadraticCurveTo(-250 + i * 100, 10, -200 + i * 100, 40); g.closePath(); g.fill(); } g.restore();
    s.v(f.akzent2, [-560, 20], [-320, 20], [-260, 90], [-600, 90]); s.k(f.licht, -430, -6, 46); s.v(f.akzent, [-430, -52], [-400, -6], [-430, 40], [-456, -6]);
  },
  gym(g, s, f, t) {
    s.r(f.kante, -560, -910, 1120, 500, 10); s.r(f.glas, -546, -896, 1092, 472, 4); g.save(); g.globalAlpha *= 0.35; for (const x of [-420, 60, 330]) s.v(f.hell, [x, -430], [x + 150, -890], [x + 230, -890], [x + 80, -430]); g.restore(); boden(s, f, false); s.r(f.tief, -1200, -20, 2400, 1600); for (let i = -7; i < 8; i++) s.l(f.boden, 5, [i * 130, -20], [i * 280, 400]);
    s.l(f.kante, 20, [180, -190], [640, -190]); s.l(f.kante, 20, [180, -320], [640, -320]); for (const x of [210, 610]) s.l(f.kante, 22, [x, -350], [x, -36]); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const x = 260 + i * 130, y = -224 - j * 130; s.r(f.hell, x - 30, y - 8, 80, 16, 6); s.r(i % 2 ? f.akzent : f.kante, x - 44, y - 34, 32, 68, 8); s.r(i % 2 ? f.akzent : f.kante, x + 32, y - 34, 32, 68, 8); }
    s.l(f.kante, 10, [-470, -1400], [-470, -760]); const w = 0.05 * Math.sin(t * 2); g.save(); g.translate(-470, -770); g.rotate(w); s.r(f.akzent, -66, 0, 132, 420, 44); s.r(f.akzent2, -66, 60, 132, 22); s.r(f.akzent2, -66, 330, 132, 22); g.restore(); s.k(f.akzent, -500, -62, 52); s.k(f.akzent2, -500, -62, 22);
  },
  kopf(g, s, f, t) { // im Inneren des Gehirns: Windungen und Nervenzellen, durch die Funken laufen
    const rosa = mix(f.wand, '#ff7fa5', 0.5), rosa2 = mix(f.wand, '#d94f7d', 0.55); s.k(mix(f.wand, '#ff7fa5', 0.16), 0, -560, 980, 900);
    for (const v of [-1, 1]) for (let i = 0; i < 6; i++) { const y = -1020 + i * 190, x = v * (640 - 60 * Math.sin(i * 1.1)), r = 170 + 5 * Math.sin(t * 2 + i); s.k(rosa2, x, y + 14, r, 118); s.k(rosa, x, y, r, 112); g.strokeStyle = rosa2; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.arc(x - v * 30, y, 74, v > 0 ? 1.9 : -1.2, v > 0 ? 4.4 : 1.3); g.stroke(); }
    const n = [[-330, -860], [-60, -930], [260, -820], [-390, -480], [370, -470], [-300, -190], [310, -170]], kab = [[0, 1], [1, 2], [0, 3], [2, 4], [3, 5], [4, 6], [1, 3], [1, 4]];
    for (const [a, b] of kab) s.l(f.holz, 13, n[a], n[b]); kab.forEach(([a, b], i) => { const q = (t * 0.9 + i * 0.37) % 1; s.k(f.licht, mische(n[a][0], n[b][0], q), mische(n[a][1], n[b][1], q), 15); });
    n.forEach(([x, y], i) => { for (let j = 0; j < 6; j++) { const w = j * 1.05 + i; s.l(f.holz2, 11, [x, y], [x + Math.cos(w) * 72, y + Math.sin(w) * 72]); } s.k(f.holz2, x, y, 38); s.k(f.akzent, x, y, 20 + 5 * Math.sin(t * 5 + i * 2)); });
    s.k(rosa2, 0, 210, 1300, 270); s.k(rosa, 0, 236, 1300, 270); for (let i = -4; i < 5; i++) { g.strokeStyle = rosa2; g.lineWidth = 14; g.beginPath(); g.arc(i * 190, 90 + 12 * Math.abs(i), 70, Math.PI + 0.4, -0.4); g.stroke(); }
  },
  weltall(g, s, f, t) {
    s.r('#14173a', -1400, -2200, 2800, 4400); for (let i = 0; i < 70; i++) { g.save(); g.globalAlpha *= 0.45 + 0.4 * Math.sin(t * 1.5 + i); s.k('#ffffff', -760 + 1520 * streu(i), -1600 + 1900 * streu(i + 90), 3 + 5 * streu(i + 44)); g.restore(); }
    s.k('#e08a4f', -360, -760, 130); s.k('#c9713a', -330, -730, 60, 24); s.k('#f0b27d', -400, -810, 40, 18); g.strokeStyle = '#f6d9a8'; g.lineWidth = 20; g.beginPath(); g.ellipse(-360, -760, 220, 50, -0.3, -0.35, Math.PI + 0.35); g.stroke(); s.k('#3d8bd9', 380, -560, 86); s.k('#4fb56b', 356, -590, 38, 26); s.k('#4fb56b', 414, -530, 30, 34);
    const q = (t * 0.22) % 1; s.l('rgba(255,255,255,.7)', 8, [700 - 1500 * q, -1200 + 500 * q], [790 - 1500 * q, -1230 + 500 * q]); s.k('#8f93a8', 0, 560, 1500, 620); for (const [x, y, r] of [[-430, 60, 90], [340, 90, 120], [-60, 180, 70], [560, 20, 50]]) { s.k('#6f7389', x, y, r, r * 0.3); s.k('#7c8096', x, y + 6, r * 0.84, r * 0.22); }
  },
};
Object.assign(ORTE, orte2({ mix, boden, buecher, wolke, baum }));
export const ORT_NAMEN = Object.keys(ORTE);

// Malt den Ort. boden = Höhe der Füße im Bild, zoom passt zur Größe der Figur, fahrt = seitlicher Weg beim Laufen.
export function maleOrt(g, name, l, t, u, boden, zoom, fahrt = 0, pose = '') {
  const z = mische(0.86, 1.06, klemm((zoom - 0.55) / 0.75)); g.save(); g.translate(W / 2 + fahrt, boden); g.scale(z, z); ORTE[name](g, stift(g), farbenVon(l), t, u, pose); g.restore();
}
// Teile, die vor der Person liegen
const VORN = {
  auto(g, s, f, t, lenkrad) {
    s.r(f.holz, -1200, -250, 2400, 1900, 40); s.r(f.kante, -1200, -262, 2400, 30, 14); s.r(f.holz2, -430, -150, 860, 190, 40); for (let i = 0; i < 4; i++) s.r(f.kante, -390 + i * 60, -118, 34, 110, 8); s.r(f.glas, -110, -120, 270, 120, 16); for (let i = 0; i < 6; i++) { const h = 24 + 50 * Math.abs(Math.sin(t * 6 + i * 1.3)); s.r(f.akzent, -84 + i * 38, -16 - h, 24, h, 4); }
    if (!lenkrad) return; // dort liegt gerade das Ding, um das es geht
    g.save(); g.translate(236, -290); g.rotate(0.12 * Math.sin(t * 1.7)); g.strokeStyle = DUNKEL; g.lineWidth = 56; g.beginPath(); g.ellipse(0, 0, 118, 132, 0, 0, 7); g.stroke(); g.strokeStyle = f.kante; g.lineWidth = 34; g.stroke(); s.l(f.kante, 30, [-110, 0], [110, 0]); s.l(f.kante, 30, [0, 0], [0, 120]); s.k(f.akzent, 0, 0, 40); g.restore();
  },
};
export function maleVorn(g, name, l, t, boden, zoom, lenkrad = true) {
  if (!VORN[name]) return; const z = mische(0.86, 1.06, klemm((zoom - 0.55) / 0.75)); g.save(); g.translate(W / 2, boden); g.scale(z, z); VORN[name](g, stift(g), farbenVon(l), t, lenkrad); g.restore();
}
// Im Weltall ist der Hintergrund immer dunkel, dort braucht die Schrift helle Farben.
export const IMMER_DUNKEL = new Set(['weltall', 'nacht', 'kino', 'buehne']);

// Nennt die KI keinen Ort, verraten ihn oft die Wörter des Satzes (Deutsch und Englisch).
const WOERTER = [
  ...WOERTER2,
  ['kueche', /\b(küche|kühlschrank|herd|kochen|kochst|backofen|spüle|kitchen|fridge|refrigerator|stove|oven|cook|cooking|sink)\b/i],
  ['schlafzimmer', /\b(schlafzimmer|bett|kissen|schläfst|schlafen|einschlafen|aufwachen|wachst|bedroom|bed|pillow|sleep|sleeping|asleep|wake|alarm clock)\b/i],
  ['bad', /\b(badezimmer|dusche|duschen|zähne|zahnbürste|badewanne|toilette|bathroom|shower|bathtub|toothbrush|toilet|brush your teeth)\b/i],
  ['wohnzimmer', /\b(wohnzimmer|sofa|couch|fernseher|zu hause|zuhause|living room|tv|at home)\b/i],
  ['buero', /\b(büro|schreibtisch|chef|meeting|laptop|computer|office|desk|boss)\b/i],
  ['schule', /\b(schule|schulklasse|lehrer|klasse|unterricht|prüfung|school|the (whole )?class|teacher|classroom|exam|homework|students?)\b/i],
  ['laden', /\b(supermarkt|laden|regal|kasse|einkaufen|supermarket|grocery|shopping|checkout|shelf|shelves)\b/i],
  ['restaurant', /\b(restaurant|café|kellner|cafe|waiter|menu|diner)\b/i],
  ['auto', /\b(autos?|autofahren|lenkrad|cars?|driving|steering wheel|road trip)\b/i],
  ['strasse', /\b(straße|stadt|ampel|bürgersteig|street|city|traffic|sidewalk|road)\b/i],
  ['park', /\b(park|wald|baum|bäume|wiese|spaziergang|forest|trees?|garden|outside|hike)\b/i],
  ['strand', /\b(strand|meer|ozean|urlaub|wellen|beach|ocean|sea|vacation|waves)\b/i],
  ['gym', /\b(fitnessstudio|training|trainierst|liegestütze?|hanteln?|gym|workout|push-?ups?|dumbbells?)\b/i],
  ['weltall', /\b(weltall|planet|mars|planeten|mond|galaxie|astronauten?|outer space|planets?|in space|moon|galaxy|astronauts?|universe)\b/i],
  ['kopf', /\b(gehirn|gedächtnis|erinnerung|erinnerungen|nervenzellen|brain|brains|memory|memories|neurons?)\b/i],
  ['flur', /\b(tür|türen|flur|raum|räume|zimmer|haus|door|doors|doorway|hallway|room|rooms|house)\b/i],
];
export const ortAus = text => { const t = String(text).replace(/\*/g, ''); return WOERTER.find(([, w]) => new RegExp(w.source.replace(/^\\b/, '(?<![\\p{L}])').replace(/\\b$/, '(?![\\p{L}])'), 'iu').test(t))?.[0] || null; };

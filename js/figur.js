// Gezeichnete Figur, die Liegestütze macht. staerke 0..10 lässt Brust und Arme wachsen.
const HAUT = '#f0b48a', HAUT_DUNKEL = '#cf8f66', KONTUR = '#b87a54', HAAR = '#3b2418', SCHUH = '#f4f4f6';

// Lage von Ellbogen oder Knie zwischen zwei Punkten bei fester Länge der beiden Teile.
function gelenk(a, b, l1, l2, seite) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * seite;
  return { x: a.x + (dx * m - dy * h) / d, y: a.y + (dy * m + dx * h) / d };
}
function glied(g, a, b, dickeA, dickeB, farbe) { // Arm oder Bein: vorne und hinten verschieden dick
  const w = Math.atan2(b.y - a.y, b.x - a.x);
  g.fillStyle = farbe; g.beginPath(); g.arc(a.x, a.y, dickeA / 2, w + Math.PI / 2, w - Math.PI / 2); g.arc(b.x, b.y, dickeB / 2, w - Math.PI / 2, w + Math.PI / 2); g.closePath(); g.fill();
}

// x, y = Mitte der Bodenlinie. Eine Wiederholung dauert `takt` Sekunden.
export function zeichneLiegestuetz(g, look, t, x, y, { staerke = 3, takt = 1.7, betont = true, zoom = 1 } = {}) {
  const k = staerke / 10, tief = 0.5 - 0.5 * Math.cos((t / takt) * 2 * Math.PI), L = 600, ARM = 138;
  const deck = g.globalAlpha; // beim Szenenwechsel blendet die ganze Figur mit
  g.save(); g.translate(x, y); g.scale(zoom, zoom);
  // Boden und Schatten
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, 14, 430, 26, 0, 0, 7); g.fill();
  const fuss = { x: 335, y: -34 }, hoehe = 262 - 150 * tief, w = Math.asin((hoehe - 34) / L);
  const schulter = { x: fuss.x - L * Math.cos(w), y: -hoehe }, hand = { x: -218, y: -14 };
  const auf = f => ({ x: fuss.x + (schulter.x - fuss.x) * f, y: fuss.y + (schulter.y - fuss.y) * f });
  const huefte = auf(0.53), knie = auf(0.27), ellbogen = gelenk(schulter, hand, ARM, ARM, -1);
  const arm = (dx, farbe) => {
    const s = { x: schulter.x + dx, y: schulter.y }, e = { x: ellbogen.x + dx, y: ellbogen.y }, h = { x: hand.x + dx, y: hand.y };
    // Erst dunkler und etwas größer, dann hell: So hebt sich der Arm vom Körper ab.
    for (const [rand, ton] of [[14, KONTUR], [0, farbe]]) {
      glied(g, e, h, 42 + 28 * k + rand, 32 + 8 * k + rand, ton); glied(g, s, e, 62 + 52 * k + rand, 42 + 24 * k + rand, ton);
      if (k > 0.3) { const m = { x: s.x * 0.45 + e.x * 0.55, y: s.y * 0.45 + e.y * 0.55 }; g.beginPath(); g.ellipse(m.x, m.y, 50 + 12 * k + rand / 2, 26 + 38 * k + rand / 2, Math.atan2(e.y - s.y, e.x - s.x), 0, 7); g.fill(); }
      g.beginPath(); g.ellipse(h.x - 12, h.y + 6, 34 + rand / 2, 16 + rand / 2, 0, 0, 7); g.fill();
    }
    if (k > 0.3 && farbe === HAUT) { // Schultermuskel
      g.strokeStyle = KONTUR; g.lineWidth = 6; g.lineCap = 'round'; g.globalAlpha = deck * Math.min(1, (k - 0.3) * 2.5); const w = Math.atan2(e.y - s.y, e.x - s.x);
      g.beginPath(); g.arc(s.x, s.y, 36 + 24 * k, w - 0.95, w + 0.95); g.stroke(); g.globalAlpha = deck;
    }
  };
  arm(34, HAUT_DUNKEL);
  // Beine
  glied(g, { x: knie.x, y: knie.y + 6 }, { x: fuss.x, y: fuss.y + 2 }, 54, 34, HAUT_DUNKEL);
  glied(g, knie, fuss, 62, 36, HAUT); glied(g, huefte, knie, 88 + 10 * k, 62, HAUT);
  g.save(); g.translate(fuss.x + 10, fuss.y + 12); g.rotate(-0.35); g.fillStyle = SCHUH; g.beginPath(); g.roundRect(-30, -38, 48, 78, 20); g.fill(); g.fillStyle = look.akzent; g.fillRect(-30, 4, 48, 12); g.restore();
  // Rumpf: Brust wächst mit der Stärke
  g.save(); g.translate(huefte.x, huefte.y); g.rotate(Math.atan2(schulter.y - huefte.y, schulter.x - huefte.x) + Math.PI);
  const r = Math.hypot(schulter.x - huefte.x, schulter.y - huefte.y), brust = 56 + 34 * k;
  g.fillStyle = HAUT; g.beginPath(); g.moveTo(18, -40); g.bezierCurveTo(-r * 0.45, -44, -r * 0.7, -46 - 40 * k, -r - 14, -36 - 30 * k);
  g.bezierCurveTo(-r - 52, -8, -r - 26, brust * 0.72, -r * 0.8, brust); g.bezierCurveTo(-r * 0.55, brust * 0.92, -r * 0.42, 40 - 10 * k, 18, 40); g.closePath(); g.fill();
  if (k > 0.35) { // Bauchmuskeln und Brustlinie
    g.strokeStyle = HAUT_DUNKEL; g.lineWidth = 6; g.lineCap = 'round'; g.globalAlpha = deck * Math.min(1, (k - 0.35) * 2.2);
    for (let i = 0; i < 3; i++) { const bx = -r * (0.24 + i * 0.13); g.beginPath(); g.moveTo(bx, 26); g.lineTo(bx - 4, 40 + i * 3); g.stroke(); }
    g.beginPath(); g.arc(-r * 0.78, brust * 0.52, 30 + 14 * k, 0.1, 1.5); g.stroke(); g.globalAlpha = deck;
  }
  g.restore();
  glied(g, { x: huefte.x - 26, y: huefte.y }, { x: (huefte.x + knie.x) / 2 + 16, y: (huefte.y + knie.y) / 2 }, 92, 74, look.akzent); // Hose
  // Kopf
  const wk = Math.atan2(schulter.y - huefte.y, schulter.x - huefte.x), kopf = { x: schulter.x + Math.cos(wk) * 92, y: schulter.y + Math.sin(wk) * 92 - 22 };
  glied(g, schulter, kopf, 54 + 44 * k, 46 + 10 * k, HAUT);
  g.save(); g.translate(kopf.x, kopf.y); g.rotate(-0.12);
  g.fillStyle = HAUT; g.beginPath(); g.ellipse(0, 0, 54, 58, 0, 0, 7); g.fill();
  g.fillStyle = HAAR; g.beginPath(); g.arc(4, -8, 58, -2.75, 0.75); g.quadraticCurveTo(24, -6, 6, -22); g.quadraticCurveTo(-24, -34, -50, -30); g.closePath(); g.fill();
  g.fillStyle = HAUT_DUNKEL; g.beginPath(); g.ellipse(22, 6, 10, 14, 0, 0, 7); g.fill();
  g.fillStyle = HAUT; g.beginPath(); g.ellipse(-54, 8, 11, 9, 0, 0, 7); g.fill();
  g.strokeStyle = HAAR; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-42, -14); g.lineTo(-24, -12); g.moveTo(-36, 32); g.lineTo(-22, 30 + 4 * tief); g.stroke();
  g.fillStyle = HAAR; g.beginPath(); g.arc(-34, 0, 5, 0, 7); g.fill(); g.restore();
  arm(0, HAUT);
  if (betont) { // arbeitende Muskeln glühen beim Hochdrücken
    const glut = 0.22 + 0.3 * tief;
    for (const [px, py, gr] of [[schulter.x + 46, schulter.y + 44 + 14 * k, 60], [(schulter.x + ellbogen.x) / 2 + 4, (schulter.y + ellbogen.y) / 2, 58]]) {
      const f = g.createRadialGradient(px, py, 0, px, py, gr + 20 * k); f.addColorStop(0, `rgba(255,60,20,${glut})`); f.addColorStop(1, 'rgba(255,60,20,0)');
      g.fillStyle = f; g.beginPath(); g.arc(px, py, gr + 20 * k, 0, 7); g.fill();
    }
  }
  // Schweißtropfen
  for (let i = 0; i < 2; i++) { const z = (t * 0.8 + i * 0.5) % 1; g.globalAlpha = deck * (1 - z); g.fillStyle = '#8fd6ff'; g.beginPath(); g.ellipse(kopf.x + 40 + i * 34, kopf.y - 70 - Math.sin(z * 3) * 46 + z * 30, 7, 11, 0, 0, 7); g.fill(); }
  g.restore();
}

// Videostil „3D-Bühne": ein Film wie aus einem 3D-Studio. Die Kamera fliegt über einen dunklen Glanzboden von Aufbau zu Aufbau, je Satz einer:
// Goldmünzen, Medaillen, Bildschirm, Karten, Tasten, Tonspuren, Kachel-Ring, großer Knopf, dazwischen schwarze Texttafeln. Keine Figuren, keine Emojis.
// zeichneBuehne(g, t, plan, welt) hängt nur von der Zeit ab, darum ist jedes Video wiederholbar.
import { W, H, klemm, aus, beide, feder, mische, streu, flaeche } from './bewegung.js';
import { INTER, ansichten, textBreite, setzeTitel, zahlText, zaehlzeit, faellt, rein, istFuell, schildVon } from './grafik.js';
import { linienbild, ladeLinien } from './linienbild.js';
import { werkstatt, lichtsatz } from './puppen.js';
import { dinge, gebaut } from './requisiten.js';
import { ladeSchriftComic3d } from './comic3d.js';

const VOR = 0.3, NACH = 0.26, ABSTAND = 13, BLICK = 16.5, KL = 3; // KL: so viel kleiner wird der Hintergrund gemalt, das macht ihn unscharf
// Je Kapitel eine Farbwelt: tiefe Farbe, Licht, helle Kante
const TON = [['#07655f', '#14c2ae', '#6ff5e4'], ['#8a4600', '#f08c14', '#ffd166'], ['#700c22', '#d81f43', '#ff7a5c'], ['#0c2577', '#2557e8', '#86b4ff'], ['#14551f', '#35a32b', '#b6f56a'], ['#3f1470', '#8b35d6', '#d9a8ff']];
const TON_ZEICHEN = /[\u{1F3A4}\u{1F399}\u{1F3B5}\u{1F3B6}\u{1F3A7}\u{1F50A}\u{1F4E2}\u{1F4E3}\u{1F5E3}]/u;
// Nur diese gebauten Dinge sehen in groß gut aus. Alles andere wird zur Metallmedaille mit Zeichen oder läuft über den Bildschirm.
const SCHOEN = ['muecke', 'thermometer', 'virus', 'rakete', 'pokal', 'magnet', 'tropfen', 'lupe', 'zahnrad', 'mikrofon', 'monitor', 'filmrolle', 'diamant', 'kalender', 'globus', 'handy', 'paket', 'geschenk', 'geld', 'muenze', 'schluessel', 'buch', 'tasse', 'flasche', 'koffer', 'rucksack', 'wecker', 'bombe', 'zielscheibe', 'note', 'lautsprecher', 'blitz', 'stern', 'mond', 'sonne', 'feuer', 'wolke', 'auto'];
const gross1 = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
let T = null, r3 = null, defekt = false;

export const kannBuehne = () => { try { return !defekt && !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

// ---------- Vorbereitung am Plan: welcher Aufbau zu welchem Satz, welche Überschrift
function haeppchen(woerter, max = 24) {
  const k = []; let l = [];
  for (const w of woerter) { const lang = [...l, w].map(x => x.wort).join(' ').length; if (l.length && (lang > max || /[.!?;:]["”“]?$/.test(l.at(-1).wort) || /,$/.test(l.at(-1).wort) && lang > 14)) { k.push(l); l = []; } l.push(w); }
  const vor = k.at(-1); while (vor?.length > 2 && l.map(w => w.wort).join(' ').length < 9 && !/[.!?]$/.test(vor.at(-1).wort)) l.unshift(vor.pop());
  k.push(l); return k;
}
// Die wichtigsten Wörter eines Satzes, für Karten und Knopf
const LEER = new Set('every single some them they then than your you not have has had will would with into more most just like also very one two what why how who when this that there here over only even ever never much many such because about after before again still jeder jede jedes einmal dein deine dich nicht haben wird mehr sehr auch noch dann denn weil'.split(' '));
function stichworte(woerter, n) {
  const alle = woerter.map((w, i) => ({ i, w, t: rein(w.wort) })).filter(x => x.t.length > 2 && !istFuell(x.t) && !LEER.has(x.t.toLowerCase()) && !/[’']/.test(x.t));
  const beste = [...alle].sort((a, b) => (b.w.betont ? 20 : 0) + b.t.length - ((a.w.betont ? 20 : 0) + a.t.length)).slice(0, n).sort((a, b) => a.i - b.i);
  return beste.map(x => ({ text: gross1(x.t), start: x.w.start }));
}
export function gestalteBuehne(plan) {
  ansichten(plan); const sz = plan.szenen; let dingNr = 0, reihe = 0, wortNr = 0, tafelAlt = -9;
  sz.forEach((s, i) => {
    s.ton = TON[(s.kapitel * 2 + plan.saat) % TON.length]; if (i && sz[i - 1].kapitel === s.kapitel && i % 3 === 0) s.ton = TON[(TON.indexOf(sz[i - 1].ton) + 1) % TON.length]; else if (i && i % 3) s.ton = sz[i - 1].ton;
    s.x = i * ABSTAND; s.z = [0, -4, 1.5, -2.5][(i + plan.saat) % 4]; s.dreh = streu(i + plan.saat) > 0.5 ? 1 : -1;
    const n = s.woerter.length, kurz = n <= 3 && s.woerter.map(w => w.wort).join(' ').length <= 16, a = s.ansicht, z = s.zeichen[0];
    let art;
    if (a === 'frage') art = 'tafel';
    else if (a === 'wahl') art = 'wahl';
    else if (i === sz.length - 1 && i) art = 'knopf';
    else if (a === 'zahl') art = 'muenzen';
    else if (a === 'kurve') art = 'stapel';
    else if (a === 'uhr') art = 'uhr';
    else if (z && TON_ZEICHEN.test(z)) art = 'spur';
    else if (a === 'gegen') art = 'gegen';
    else if (a === 'kette') art = reihe++ % 2 ? 'karten' : 'ring';
    else if (i && kurz && i - tafelAlt > 2) art = 'zettel';
    else if (a === 'ding') art = SCHOEN.includes(gebaut(z)) ? 'ding' : ['medaille', 'schirm'][(dingNr++ + plan.saat) % 2];
    else art = i ? ['tasten', 'tafel', 'karten', 'schirm'][(wortNr++ + plan.saat) % 4] : 'ring';
    if (art === 'tafel' && a !== 'frage' && (i - tafelAlt < 3 || !i)) art = 'tasten';
    if (art === 'karten' && stichworte(s.woerter, 3).length < 2) art = 'tasten';
    if (art === 'schirm' && !z) art = 'tasten';
    if (art === 'tasten' && (n > 9 || s.woerter.reduce((m, w) => m + w.wort.length, 0) > 44)) art = z ? 'schirm' : 'tafel';
    if (art === 'tafel' || art === 'zettel') tafelAlt = i;
    s.art3 = art;
    s.titel = art === 'tafel' ? setzeTitel(s.woerter, 920, 700, 136, 800) : null;
    s.kopf = ['tafel', 'zettel', 'tasten', 'wahl'].includes(art) ? [] : haeppchen(s.woerter).map(ws => ({ von: ws[0].start, titel: setzeTitel(ws, 930, 330, 112, 800) }));
  });
  return plan;
}

// ---------- Bausteine
const farbe = f => new T.Color(f), leucht = (f, mehr = {}) => new T.MeshBasicMaterial({ color: farbe(f), toneMapped: false, ...mehr });
const textur = c => { const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; return x; };
const netz = (geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); return m; };
const PX = 150; // Bildpunkte je Einheit in Schrifttexturen
function rundEcke(b, h, r) { const f = new T.Shape(), x = -b / 2, y = -h / 2; f.moveTo(x + r, y); f.lineTo(x + b - r, y); f.absarc(x + b - r, y + r, r, -Math.PI / 2, 0); f.lineTo(x + b, y + h - r); f.absarc(x + b - r, y + h - r, r, 0, Math.PI / 2); f.lineTo(x + r, y + h); f.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); f.lineTo(x, y + r); f.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return f; }
const quader = (b, h, t, r = 0.12, fase = 0.04) => { const g = new T.ExtrudeGeometry(rundEcke(b - fase * 2, h - fase * 2, r), { depth: Math.max(0.01, t - fase * 2), bevelEnabled: true, bevelSize: fase, bevelThickness: fase, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -(t - fase * 2) / 2); return g; };
// Ein gemaltes Schild als Fläche, rund ausgeschnitten
function schild(b, h, male, r = 0.14) { const c = flaeche(Math.ceil(b * PX), Math.ceil(h * PX)), g = c.getContext('2d'); g.beginPath(); g.roundRect(0, 0, c.width, c.height, r * PX); g.clip(); male(g, c.width, c.height); return netz(new T.PlaneGeometry(b, h), leucht('#ffffff', { map: textur(c), alphaTest: 0.5 })); }
function schreibe(g, text, x, y, gr, max, farbeT = '#fff', dicke = 800) { g.font = `${dicke} ${gr}px ${INTER}`; const b = g.measureText(text).width; if (b > max) g.font = `${dicke} ${gr * max / b}px ${INTER}`; g.fillStyle = farbeT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y); }
const rahmen = (b, h, r, f, dicke = 0.045) => { const p = rundEcke(b, h, r).getPoints(10).map(v => new T.Vector3(v.x, v.y, 0)); const q = p.filter((v, i) => !i || v.distanceTo(p[i - 1]) > 0.01); if (q.at(-1).distanceTo(q[0]) < 0.01) q.pop(); return netz(new T.TubeGeometry(new T.CatmullRomCurve3(q, true, 'catmullrom', 0.05), 160, dicke, 8, true), leucht(f)); };
// Dunkle Karte mit leuchtendem Rand
function karte(welt, b, h, rand, male) {
  const g = new T.Group(), vorn = schild(b - 0.1, h - 0.1, (c, w, ho) => { const v = c.createLinearGradient(0, 0, 0, ho); v.addColorStop(0, '#171a26'); v.addColorStop(1, '#07090f'); c.fillStyle = v; c.fillRect(0, 0, w, ho); male(c, w, ho); }, 0.24);
  vorn.position.z = 0.13; const r = rahmen(b, h, 0.28, rand); r.position.z = 0.1; g.add(netz(quader(b, h, 0.22, 0.28), welt.dunkel), vorn, r); return g;
}
const sockel = (welt, ton, r = 2.3) => { const s = new T.Group(); s.add(netz(new T.CylinderGeometry(r, r * 1.06, 0.3, 64), welt.dunkel, 0, 0.15, 0)); const ring = netz(new T.TorusGeometry(r * 1.01, 0.03, 6, 80), leucht(ton[2]), 0, 0.3, 0); ring.rotation.x = Math.PI / 2; s.add(ring); const schein = netz(new T.PlaneGeometry(r * 4.2, r * 4.2), leucht(ton[1], { map: welt.schein, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0.65 }), 0, 0.02, 0); schein.rotation.x = -Math.PI / 2; s.add(schein); return s; };
const da = (u, ab = 0, d = 0.5) => Math.max(0.001, feder((u - ab + 0.15) / d));

// Medaille aus Metall: dicke Scheibe mit Randkerben, vorn das Zeichen in Emaille
function medaille(welt, e, ton, r = 2) {
  const g = new T.Group(), m = welt.gold;
  const scheibe = netz(new T.CylinderGeometry(r, r, 0.5, 72), m); scheibe.rotation.x = Math.PI / 2; g.add(scheibe);
  const kerbe = new T.BoxGeometry(0.07, 0.2, 0.52); for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, k = netz(kerbe, m, Math.sin(a) * r, Math.cos(a) * r, 0); k.rotation.z = -a; g.add(k); }
  for (const z of [0.26, -0.26]) { g.add(netz(new T.TorusGeometry(r * 0.9, r * 0.065, 12, 80), m, 0, 0, z), netz(new T.TorusGeometry(r * 0.74, r * 0.022, 8, 80), m, 0, 0, z)); }
  const bild = schild(r * 1.44, r * 1.44, (c, w) => { const v = c.createRadialGradient(w * 0.4, w * 0.3, 10, w / 2, w / 2, w * 0.62); v.addColorStop(0, ton[1]); v.addColorStop(1, ton[0]); c.fillStyle = v; c.fillRect(0, 0, w, w); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 10; linienbild(c, e, w / 2, w / 2, w * 0.62, { farbe: '#ffffff', dicke: w * 0.052 }); }, r * 0.72);
  bild.position.z = 0.27; const hinten = bild.clone(); hinten.position.z = -0.27; hinten.rotation.y = Math.PI; g.add(bild, hinten); return g;
}
// App-Kachel wie aus Glas: farbige Fläche mit weißem Zeichen oder einer Zahl
function kachel(welt, inhalt, ton, gr = 1.2) {
  const g = new T.Group(), vorn = schild(gr * 0.86, gr * 0.86, (c, w) => { const v = c.createLinearGradient(0, 0, w, w); v.addColorStop(0, ton[1]); v.addColorStop(1, ton[0]); c.fillStyle = v; c.fillRect(0, 0, w, w); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(w * 0.3, 0, w * 0.8, w * 0.38, -0.2, 0, Math.PI * 2); c.fill(); if (/^\d$/.test(inhalt)) schreibe(c, inhalt, w / 2, w * 0.54, w * 0.62, w, '#fff', 900); else linienbild(c, inhalt, w / 2, w / 2, w * 0.66, { farbe: '#ffffff', dicke: w * 0.065 }); }, gr * 0.18);
  vorn.position.z = gr * 0.13 + 0.005; g.add(netz(quader(gr, gr, gr * 0.26, gr * 0.24, gr * 0.05), welt.glas), vorn); return g;
}
function uhr(welt, r = 1.6) {
  const g = new T.Group(), blatt = new T.MeshStandardMaterial({ color: 0xf7f0c4, emissive: 0xe8da8a, emissiveIntensity: 0.25, roughness: 0.45 });
  g.add(netz(new T.CylinderGeometry(r, r, 0.34, 64), welt.chrom).rotateX(Math.PI / 2), netz(new T.CylinderGeometry(r * 0.92, r * 0.92, 0.36, 64), blatt).rotateX(Math.PI / 2), netz(new T.TorusGeometry(r * 0.96, r * 0.07, 12, 80), welt.chrom, 0, 0, 0.18));
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = netz(new T.BoxGeometry(r * (i % 3 ? 0.035 : 0.06), r * (i % 3 ? 0.11 : 0.2), 0.04), leucht('#23242c'), Math.sin(a) * r * 0.76, Math.cos(a) * r * 0.76, 0.2); q.rotation.z = -a; g.add(q); }
  const zeiger = (l, b, f) => { const z = new T.Group(); z.add(netz(new T.BoxGeometry(b, l, 0.06), leucht(f), 0, l / 2 - 0.1, 0)); z.position.z = 0.26; g.add(z); return z; };
  g.userData.zeiger = [zeiger(r * 0.74, r * 0.055, '#23242c'), zeiger(r * 0.5, r * 0.085, '#ff5a1f')]; return g;
}
const gehe = (g, u) => { const [a, b] = g.userData.zeiger; a.rotation.z = -u * 5; b.rotation.z = -u * 5 / 12 - 1; };
function muenzstapel(welt, n, r = 1.3, h = 0.23) {
  const g = new T.Group(), rund = new T.CylinderGeometry(r, r, h * 0.8, 56), rand = new T.TorusGeometry(r, h * 0.13, 8, 64), innen = new T.TorusGeometry(r * 0.7, h * 0.08, 6, 56), teile = [];
  for (let i = 0; i < n; i++) { const m = new T.Group(); m.add(netz(rund, welt.gold)); for (const [geo, y] of [[rand, h * 0.36], [rand, -h * 0.36], [innen, h * 0.42]]) { const q = netz(geo, welt.gold, 0, y, 0); q.rotation.x = Math.PI / 2; m.add(q); } m.position.set((streu(i + 3) - 0.5) * r * 0.14, h / 2 + i * h, (streu(i + 8) - 0.5) * r * 0.14); g.add(m); teile.push(m); }
  g.userData.fall = (u, dauer) => teile.forEach((m, i) => { const q = klemm((u - i / n * dauer + 0.2) / 0.3); m.visible = q > 0; m.position.y = h / 2 + i * h + 4 * (1 - aus(q)); }); return g;
}
function sanduhr(welt) {
  const g = new T.Group(), holz = welt.gold, glas = new T.MeshStandardMaterial({ color: 0xbfe9ff, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.35, depthWrite: false }), sand = new T.MeshStandardMaterial({ color: 0x6fd8ff, emissive: 0x2aa8d8, emissiveIntensity: 0.4, roughness: 0.6 });
  for (const y of [0.05, 1.35]) g.add(netz(new T.CylinderGeometry(0.46, 0.46, 0.1, 32), holz, 0, y, 0));
  for (const x of [-0.36, 0.36]) g.add(netz(new T.CylinderGeometry(0.035, 0.035, 1.3, 10), holz, x, 0.7, 0));
  g.add(netz(new T.CylinderGeometry(0.04, 0.3, 0.6, 28), glas, 0, 1.0, 0), netz(new T.CylinderGeometry(0.3, 0.04, 0.6, 28), glas, 0, 0.4, 0), netz(new T.CylinderGeometry(0.02, 0.24, 0.3, 24), sand, 0, 0.25, 0)); return g;
}
function tischlampe(welt, ton) {
  const g = new T.Group(), m = welt.chrom, stab = (a, b) => { const v = new T.Vector3(...b).sub(new T.Vector3(...a)), s = netz(new T.CylinderGeometry(0.05, 0.05, v.length(), 8), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); s.rotation.z = -Math.atan2(v.x, v.y); return s; };
  g.add(netz(new T.CylinderGeometry(0.45, 0.5, 0.12, 32), m, 0, 0.06, 0), stab([0, 0.1, 0], [-0.4, 1.3, 0]), stab([-0.4, 1.3, 0], [0.3, 2.2, 0]));
  const schirm = netz(new T.CylinderGeometry(0.18, 0.5, 0.55, 28), welt.dunkel, 0.5, 2.1, 0); schirm.rotation.z = 0.7; const birne = netz(new T.PlaneGeometry(2.4, 2.4), leucht('#ffdf9e', { map: welt.schein, transparent: true, depthWrite: false, blending: T.AdditiveBlending }), 0.68, 1.9, 0.3); g.add(schirm, birne); return g;
}

// ---------- Je Szene ein Aufbau. Zurück kommt bewege(u, t): u = Sekunden seit Szenenbeginn. Die Mitte liegt bei y = 2.9.
const BAU = {
  ding(s, w, gr) { // ein großes gebautes Ding dreht sich auf dem Podest, klein daneben die Uhr oder eine Kachel
    const o = new T.Group(); o.add(w.gebautes(s.zeichen[0])); const p = sockel(w, s.ton), k = kachel(w, s.zeichen[1] || s.zeichen[0], s.ton, 1.15); gr.add(p, o, k); const x = s.nein ? kreuz() : null; if (x) gr.add(x);
    return (u, t) => { o.scale.setScalar(3.9 * da(u)); o.position.y = 2.95 + 4 * (1 - aus((u + 0.2) / 0.45)) + 0.1 * Math.sin(t * 2.1); o.rotation.y = s.dreh * (0.5 * Math.sin(t * 1.1) + 4 * (1 - aus((u + 0.2) / 0.9))); k.position.set(-s.dreh * 2.35, 4.9 + 0.15 * Math.sin(t * 1.7), -0.6); k.rotation.y = s.dreh * 0.45; k.scale.setScalar(da(u, 0.35)); nein(x, s, u); };
  },
  medaille(s, w, gr) {
    const m = medaille(w, s.zeichen[0], s.ton, 2.05), p = sockel(w, s.ton), kl = [0, 1].map(i => kachel(w, s.zeichen[(i + 1) % s.zeichen.length], TON[(TON.indexOf(s.ton) + 2 + i) % TON.length], 0.95)); gr.add(p, m, ...kl); const x = s.nein ? kreuz() : null; if (x) gr.add(x);
    return (u, t) => { m.scale.setScalar(da(u, 0, 0.6)); m.position.y = 2.75 + 0.08 * Math.sin(t * 2); m.rotation.y = s.dreh * (0.38 * Math.sin(t * 1.2) + 6.28 * (1 - aus((u + 0.2) / 1))); kl.forEach((k, i) => { const v = i ? 1 : -1; k.position.set(v * 2.55, (i ? 5.0 : 0.85) + 0.15 * Math.sin(t * 1.9 + i * 2), i ? -1 : 1.2); k.rotation.set(0, -v * 0.45, v * 0.12); k.scale.setScalar(da(u, 0.3 + i * 0.25)); }); nein(x, s, u); };
  },
  schirm(s, w, gr) { // Bildschirm auf dem Tisch mit Leuchtrahmen
    const g = new T.Group(), sch = schildVon(s.woerter, 16).text, wort = LEER.has(sch.toLowerCase()) || istFuell(sch) ? '' : gross1(sch);
    const bild = schild(4.5, 3.3, (c, b, h) => { const v = c.createRadialGradient(b / 2, h * 0.4, 20, b / 2, h / 2, b * 0.7); v.addColorStop(0, s.ton[1]); v.addColorStop(1, '#090a12'); c.fillStyle = v; c.fillRect(0, 0, b, h); c.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 30; y < h; y += 34) c.fillRect(0, y, b, 2); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, b, 46); ['#ff5f57', '#febc2e', '#28c840'].forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.arc(30 + i * 34, 23, 10, 0, 7); c.fill(); }); linienbild(c, s.zeichen[0], b / 2, h * 0.45, h * 0.46, { farbe: '#ffffff', dicke: 20 }); schreibe(c, wort, b / 2, h * 0.84, 70, b - 60); }, 0.08);
    bild.position.z = 0.14; const r = rahmen(4.95, 3.75, 0.3, '#6ff2ff', 0.035); g.add(netz(quader(4.7, 3.5, 0.24, 0.1), w.dunkel), bild, r); gr.add(g, netz(new T.CylinderGeometry(0.16, 0.2, 1.1, 16), w.chrom, 0, 0.55, -0.1), netz(new T.CylinderGeometry(1.05, 1.15, 0.12, 40), w.chrom, 0, 0.06, 0));
    const tasse = new T.Group(); tasse.add(w.gebautes('☕')); tasse.scale.setScalar(1.05); tasse.position.set(-s.dreh * 2.4, 0.55, 1.4); gr.add(tasse);
    return (u, t) => { g.position.y = 2.85 + 0.04 * Math.sin(t * 1.8); g.scale.setScalar(0.7 + 0.3 * da(u, 0, 0.55)); g.rotation.y = s.dreh * (0.3 - 0.14 * u); r.visible = u > 0.15; };
  },
  muenzen(s, w, gr) { // die Zahl: Goldmünzen stapeln sich, daneben läuft die Uhr
    const stapel = muenzstapel(w, 15), u0 = uhr(w, 1.15), sand = sanduhr(w), bis = zaehlzeit(s); stapel.position.set(-0.55, 0, 0); gr.add(stapel, u0, sand);
    const voll = zahlText(s, 1), c = flaeche(720, 250), g = c.getContext('2d'), z = netz(new T.PlaneGeometry(4.6, 1.6), leucht('#ffffff', { map: textur(c), transparent: true, depthWrite: false })); gr.add(z); let alt = '';
    return (u, t) => { const p = beide((u + 0.1) / bis), x = zahlText(s, p) || voll; if (x !== alt) { alt = x; g.clearRect(0, 0, 720, 250); g.fillStyle = '#0b0c12e6'; g.beginPath(); g.roundRect(6, 6, 708, 238, 56); g.fill(); g.strokeStyle = '#ffc83d'; g.lineWidth = 10; g.stroke(); schreibe(g, x, 360, 134, 170, 640, '#fff', 900); z.material.map.needsUpdate = true; } stapel.userData.fall(u, bis); stapel.rotation.y = 0.2 * Math.sin(t * 0.8); u0.position.set(1.9, 2.3 + 0.08 * Math.sin(t * 2), 0.4); u0.rotation.y = -0.3; u0.scale.setScalar(da(u, 0.2)); gehe(u0, u); sand.position.set(-2.55, 0.0, 1.2); sand.scale.setScalar(da(u, 0.3)); z.position.set(0.45, 4.75, 0.9); z.scale.setScalar(da(u, 0.05) * (1 + 0.08 * Math.sin(klemm((u - bis) / 0.3) * Math.PI))); };
  },
  stapel(s, w, gr) { // Kurve: drei Münzstapel, steigend oder fallend
    const hoch = faellt(s) ? [16, 10, 5] : [5, 10, 16], st = hoch.map((n, i) => { const m = muenzstapel(w, n, 0.8, 0.22); m.position.set((i - 1) * 1.85, 0, (i - 1) * -0.2); gr.add(m); return m; });
    const k = s.zeichen[0] ? kachel(w, s.zeichen[0], s.ton, 1.3) : null; if (k) gr.add(k);
    return (u, t) => { st.forEach((m, i) => m.userData.fall(u - i * 0.3, 0.8)); if (k) { k.position.set(faellt(s) ? 1.6 : -1.6, 4.5 + 0.12 * Math.sin(t * 2), 0); k.rotation.y = 0.4 * Math.sin(t * 1.4); k.scale.setScalar(da(u, 0.3)); } gr.rotation.y = -0.22 + 0.09 * u; };
  },
  uhr(s, w, gr) {
    const g = uhr(w, 2.25), sand = sanduhr(w); sand.scale.setScalar(1.25); gr.add(sockel(w, s.ton), g, sand);
    return (u, t) => { g.position.y = 3 + 0.06 * Math.sin(t * 2); g.scale.setScalar(da(u)); g.rotation.y = 0.3 * Math.sin(t * 1.1); gehe(g, u); sand.position.set(-s.dreh * 2.45, 0.1, 1.5); };
  },
  gegen(s, w, gr) { // zwei Stapel mit je einem Zeichen obenauf, die stärkere Seite höher
    const v = { '>': [15, 6], '<': [6, 15] }[s.bild.zeichen] || [10, 10], teile = [0, 1].map(i => { const m = muenzstapel(w, v[i], 0.95, 0.2), k = kachel(w, s.zeichen[i], TON[i ? 2 : 3], 1.6); m.position.x = k.position.x = i ? 1.55 : -1.55; gr.add(m, k); return { m, k, h: v[i] * 0.2 }; });
    return (u, t) => teile.forEach(({ m, k, h }, i) => { m.userData.fall(u - i * 0.35, 0.7); k.position.y = h + 1.25 + 0.08 * Math.sin(t * 2 + i); k.scale.setScalar(da(u, i * 0.35 + 0.3)); k.rotation.y = (i ? -1 : 1) * 0.35; });
  },
  ring(s, w, gr) { // Kacheln im Kreis auf leuchtenden Bahnen
    const icons = [...new Set(s.zeichen)].slice(0, 4), n = 7, kl = Array.from({ length: n }, (_, i) => kachel(w, i < icons.length ? icons[i] : String(i - icons.length + 1), TON[(TON.indexOf(s.ton) + i) % TON.length], i < icons.length ? 1.3 : 1.05)); gr.add(...kl);
    for (const [r, o] of [[2.75, 0], [2.0, 0.5]]) { const m = netz(new T.TorusGeometry(r, 0.025, 6, 96), leucht('#6ff2ff'), 0, 0.3 + o * 0.1, 0); m.rotation.x = Math.PI / 2; gr.add(m); }
    const mitte = icons[0] ? medaille(w, icons[0], s.ton, 1.15) : null; if (mitte) gr.add(mitte); gr.add(sockel(w, s.ton, 1.3));
    return (u, t) => { kl.forEach((m, i) => { const q = da(u, i * 0.09), a = -i / n * Math.PI * 2 + 0.25 * t * s.dreh; m.position.set(Math.sin(a) * 2.75 * q, 1.45 + 0.9 * (1 - Math.cos(a)) + 0.08 * Math.sin(t * 2 + i), Math.cos(a) * 1.9); m.rotation.y = Math.sin(a) * 0.35; m.scale.setScalar(q); }); if (mitte) { mitte.position.y = 4.1 + 0.08 * Math.sin(t * 1.8); mitte.rotation.y = 0.5 * Math.sin(t * 1.3); mitte.scale.setScalar(da(u, 0.4)); } };
  },
  karten(s, w, gr) { // drei Karten mit den wichtigsten Wörtern fahren herein
    const worte = stichworte(s.woerter, 3), n = worte.length, k = worte.map((x, i) => { const icon = s.zeichen[i]; const m = karte(w, 4.6, 1.45, ['#ff5a2a', '#ffc83d', '#6ff2ff'][i], (c, b, h) => { const links = icon ? h : 40; if (icon) linienbild(c, icon, h * 0.55, h / 2, h * 0.6, { farbe: '#ffffff', dicke: 12 }); else schreibe(c, String(i + 1), h * 0.5, h / 2, 90, h, ['#ff5a2a', '#ffc83d', '#6ff2ff'][i], 900); schreibe(c, x.text, (b + (icon ? links : h * 0.8)) / 2, h / 2 + 4, 98, b - (icon ? links : h * 0.8) - 50); }); gr.add(m); return m; });
    return (u, t) => k.forEach((m, i) => { const ab = Math.min(i * 0.45, Math.max(0, worte[i].start - s.start - 0.1)), p = aus((u - ab + 0.15) / 0.5), v = i % 2 ? -1 : 1; m.visible = p > 0; m.position.set(v * 7 * (1 - p), 2.9 + ((n - 1) / 2 - i) * 1.75 + 0.05 * Math.sin(t * 2 + i), 0.3 * i - 0.3); m.rotation.set(0, -v * 0.1 + 0.05 * Math.sin(t * 1.2 + i), 0); });
  },
  spur(s, w, gr) { // drei Tonspuren mit Goldrand
    const F = ['#86c5ff', '#c58cff', '#ff8cc6'], reihen = F.map((f, i) => { const m = karte(w, 4.9, 1.3, '#ffc83d', (c, b, h) => schreibe(c, `${i + 1}`, 75, h / 2, 84, 100, '#ffffff', 900)), geo = new T.BoxGeometry(0.075, 1, 0.075), mat = leucht(f), b = Array.from({ length: 24 }, (_, k) => netz(geo, mat, -1.55 + k * 0.155, 0, 0.2)); m.add(...b); gr.add(m); return { m, b }; });
    return (u, t) => reihen.forEach(({ m, b }, i) => { const p = aus((u - i * 0.25 + 0.15) / 0.45); m.visible = p > 0; m.position.set((i % 2 ? 1 : -1) * 7 * (1 - p), 4.5 - i * 1.6, 0.2 * i); b.forEach((x, k) => { x.scale.y = 0.08 + 0.85 * Math.abs(Math.sin(k * 1.7 + i * 3 + t * 8) * Math.sin(k * 0.55 - t * 3.3 + i)); }); m.rotation.y = 0.06 * Math.sin(t * 1.3 + i); });
  },
  tasten(s, w, gr) { // jedes Wort ist eine weiße Taste, die auf die Schiene fällt
    const g0 = 0.66, zeilen = [[]]; let br = 0; for (const x of s.woerter) { const b = Math.max(0.9, textBreite(x.wort, 800) * g0 + 0.44); if (br + b > 5.5 && zeilen.at(-1).length) { zeilen.push([]); br = 0; } zeilen.at(-1).push({ x, b }); br += b + 0.1; }
    const tasten = [], hoch = g0 * 1.85, unten = 2.9 - zeilen.length * (hoch + 0.2) / 2;
    zeilen.forEach((z, nr) => { const ganz = z.reduce((a, e) => a + e.b + 0.1, -0.1); let x0 = -ganz / 2; for (const e of z) { const k = new T.Group(), deckel = schild(e.b - 0.12, hoch - 0.12, (c, b, h) => { const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, e.x.betont ? '#ffd27a' : '#ffffff'); v.addColorStop(1, e.x.betont ? '#ff8a2a' : '#dfe2ec'); c.fillStyle = v; c.fillRect(0, 0, b, h); schreibe(c, e.x.wort, b / 2, h / 2 + 4, g0 * PX, b - 16, '#0b0c12'); }, 0.12); deckel.position.z = 0.33; k.add(netz(quader(e.b, hoch, 0.62, 0.16, 0.06), w.weiss), deckel); const x = x0 + e.b / 2, y = unten + (zeilen.length - 1 - nr) * (hoch + 0.2) + hoch / 2; x0 += e.b + 0.1; k.position.set(x, y, 0); gr.add(k); tasten.push({ k, y, wort: e.x }); } });
    const leiste = netz(quader(6.8, 0.3, 1.6, 0.08), w.dunkel, 0, unten - 0.3, 0), licht = netz(new T.BoxGeometry(6.6, 0.05, 0.05), leucht(s.ton[2]), 0, unten - 0.3, 0.83); gr.add(leiste, licht);
    return (u, t) => { tasten.forEach(({ k, y, wort }, i) => { const q = (t - wort.start + 0.08) / 0.3; k.visible = q > 0; k.position.y = y + 2.6 * (1 - aus(q)); k.rotation.x = -1.1 * (1 - feder(q)) - 0.12; k.position.z = wort.betont ? 0.3 : 0; k.rotation.z = 0.012 * Math.sin(t * 2 + i); }); gr.rotation.y = s.dreh * (0.17 - 0.09 * u); };
  },
  knopf(s, w, gr) { // ein großer Knopf wird gedrückt
    const worte = stichworte(s.woerter, 8), text = /comment|kommentar|write|schreib/i.test(s.satz) ? (s.sprache === 'de' ? 'Kommentieren' : 'Comment') : /follow|folg/i.test(s.satz) ? (s.sprache === 'de' ? 'Folgen' : 'Follow') : /send|share|teil|schick/i.test(s.satz) ? (s.sprache === 'de' ? 'Teilen' : 'Share') : worte.at(-1)?.text || 'OK';
    const deckel = schild(4.5, 2.6, (c, b, h) => { const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#4a5066'); v.addColorStop(1, '#232736'); c.fillStyle = v; c.fillRect(0, 0, b, h); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 16; c.shadowOffsetY = 8; schreibe(c, text, b / 2, h / 2, 130, b - 70); }, 0.3);
    const kopf = new T.Group(); deckel.position.z = 0.36; kopf.add(netz(quader(4.75, 2.85, 0.66, 0.34, 0.07), w.dunkel), deckel); const sitz = netz(quader(5.4, 3.5, 0.4, 0.42), w.chrom, 0, 0, -0.5), licht = rahmen(5.15, 3.25, 0.45, s.ton[2], 0.05); licht.position.z = -0.27; const g = new T.Group(); g.add(sitz, licht, kopf); gr.add(g);
    const finger = netz(new T.PlaneGeometry(1.5, 1.5), leucht('#ffffff', { map: w.hand, transparent: true, depthWrite: false })); gr.add(finger);
    return (u, t) => { const druck = Math.max(0, (s.stoesse[0] ?? s.start + 0.8) - s.start), d = Math.exp(-((u - druck) ** 2) / 0.012); g.position.y = 2.7; g.rotation.set(-0.3, s.dreh * (0.2 - 0.06 * u), 0); g.scale.setScalar(da(u, 0, 0.55)); kopf.position.z = -0.3 * d; const q = aus((u - druck + 0.5) / 0.5); finger.visible = u > druck - 0.5; finger.position.set(1.5 + 1.6 * (1 - q), 1.55 - 1.2 * (1 - q) + 0.06 * Math.sin(t * 3), 1.3); finger.scale.setScalar(1 - 0.18 * d); };
  },
  zettel(s, w, gr) { // ein heller Zettel mit dem einen Wort, dahinter eine orange Linie
    const text = s.woerter.map(x => x.wort).join(' '), b = Math.min(5.6, textBreite(text, 800) * 1.15 + 1.1), k = new T.Group(), papier = schild(b, 2.1, (c, wb, h) => { c.fillStyle = '#f6f3ea'; c.fillRect(0, 0, wb, h); schreibe(c, text, wb / 2, h / 2 + 6, 165, wb - 80, '#14141a'); }, 0.04);
    k.add(papier); const linie = netz(new T.BoxGeometry(9, 0.05, 0.05), leucht('#ff5a2a'), 0, 2.5, -0.1), punkt = netz(new T.SphereGeometry(0.14, 16, 12), leucht('#ff5a2a'), 0, 2.5, -0.1); gr.add(linie, k, punkt);
    return (u, t) => { const q = da(u, 0, 0.45); k.position.set(0, 2.9 + 3 * (1 - aus((u + 0.15) / 0.35)), 0.2); k.rotation.z = -0.05 + 0.25 * (1 - q); k.scale.setScalar(0.6 + 0.4 * q); punkt.position.x = -4 + ((u * 3.2) % 8); };
  },
  wahl(s, w, gr) { // A oder B
    const k = s.wahl.map((text, i) => { const m = karte(w, 3.05, 4.4, i ? '#ff5a2a' : '#6ff2ff', (c, b, h) => { schreibe(c, 'AB'[i], 70, 80, 84, 100, i ? '#ff5a2a' : '#6ff2ff', 900); if (s.wahlBild[i]) linienbild(c, s.wahlBild[i], b / 2, h * 0.4, b * 0.56, { farbe: '#ffffff', dicke: 20 }); const ws = gross1(text).split(' ').map(wort => ({ wort, start: 0 })), te = setzeTitel(ws, b - 50, h * (s.wahlBild[i] ? 0.28 : 0.5), s.wahlBild[i] ? 70 : 120, 800); te.zeilen.forEach((z, j) => schreibe(c, z.w.map(x => x.wort).join(' '), b / 2, h * (s.wahlBild[i] ? 0.77 : 0.5) + (j - (te.zeilen.length - 1) / 2) * te.gr * 1.12, te.gr, b - 40)); }); gr.add(m); return m; });
    return (u, t) => k.forEach((x, i) => { const p = aus((u - i * 0.3 + 0.15) / 0.5), v = i ? 1 : -1; x.position.set(v * (1.63 + 5 * (1 - p)), 2.9 + 0.07 * Math.sin(t * 2 + i * 2), 0.2); x.rotation.set(0, -v * 0.22 + v * 0.05 * Math.sin(t * 1.4), 0); });
  },
  tafel: () => () => {},
};
function kreuz() { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: 0xff2742, emissive: 0xff1535, emissiveIntensity: 0.6, roughness: 0.25 }); for (const v of [1, -1]) { const b = netz(quader(5, 0.55, 0.45, 0.2), m); b.rotation.z = v * Math.PI / 4; g.add(b); } return g; }
function nein(x, s, u) { if (!x) return; const p = u - Math.max(0.35, (s.stoesse[0] ?? s.start) - s.start); x.visible = p > 0; x.position.set(1.35, 1.7, 2.2); x.scale.setScalar(0.42 * (p < 0.18 ? 2.4 - 1.4 * aus(p / 0.18) : 1)); }

// Kleine Sachen vorn auf dem Boden, wie auf einem Schreibtisch: immer eine andere Zusammenstellung
function vordergrund(welt, gr, n) {
  const art = n % 4, v = n % 2 ? 1 : -1, stelle = (o, x, z, k = 1) => { o.position.set(x, o.position.y * k, z); o.scale.setScalar(k); gr.add(o); };
  const ding = (e, hoch) => { const o = new T.Group(), q = welt.gebautes(e); q.position.y = hoch / 2; o.add(q); q.scale.setScalar(hoch); o.rotation.y = -v * 0.4; return o; };
  stelle([() => muenzstapel(welt, 4, 0.5, 0.13), () => sanduhr(welt), () => ding('☕', 0.9), () => ding('📚', 0.8)][art](), v * 2.35, 2.3, art === 1 ? 0.85 : 1);
  stelle([() => ding('📅', 1), () => muenzstapel(welt, 7, 0.42, 0.12), () => sanduhr(welt), () => ding('🎬', 1.1)][art](), -v * 2.5, 1.2, art === 2 ? 0.8 : 1);
}

// ---------- Welt aufbauen
export async function ladeBuehne(plan) {
  T ||= await import('./lib/three-auswahl-2.min.mjs'); await ladeSchriftComic3d().catch(() => {}); // Schrift auf den gebauten Dingen
  await ladeLinien(plan.szenen.flatMap(s => [...s.zeichen, ...(s.wahlBild || [])]).filter(Boolean));
  if (r3) { r3.dispose(); r3.forceContextLoss(); } // der Speicher vom letzten Video wird frei
  const leinwand = flaeche(W, H); r3 = new T.WebGLRenderer({ canvas: leinwand, alpha: true, antialias: true, powerPreference: 'high-performance' }); r3.setSize(W, H, false); r3.autoClear = false; r3.setClearColor(0, 0); r3.toneMapping = T.ACESFilmicToneMapping; r3.toneMappingExposure = 1.15;
  const welt = { verloren: false, lauf: [] }; leinwand.addEventListener('webglcontextlost', () => { welt.verloren = true; });
  // Spiegelungen: ein Raum mit hellen und farbigen Leuchtflächen, damit Metall wirklich glänzt
  const raum = new T.Scene(), lampe = (x, y, z, b, h, f, k) => { const m = netz(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ color: farbe(f).multiplyScalar(k), side: T.DoubleSide }), x, y, z); m.lookAt(0, 0, 0); raum.add(m); };
  raum.add(netz(new T.SphereGeometry(30, 24, 16), new T.MeshBasicMaterial({ color: 0x14161f, side: T.BackSide }))); lampe(0, 13, 6, 16, 6, '#ffffff', 6); lampe(-12, 3, 5, 2.5, 14, '#bfe0ff', 6); lampe(12, 5, 3, 2.5, 14, '#ffd9a8', 5); lampe(0, -6, 9, 14, 1.2, '#ff8a3d', 2.5); lampe(7, 2, 11, 1, 9, '#ffffff', 3); lampe(-5, 7, -10, 9, 2, '#5df0ff', 3);
  const pm = new T.PMREMGenerator(r3), umgebung = pm.fromScene(raum, 0.02).texture; pm.dispose();
  const vorn = welt.vorn = new T.Scene(), hinten = welt.hinten = new T.Scene(); vorn.environment = hinten.environment = umgebung; vorn.environmentIntensity = 0.95; hinten.environmentIntensity = 0.5;
  vorn.add(new T.HemisphereLight(0xffffff, 0x1a1c2c, 0.55)); const sonne = new T.DirectionalLight(0xfff2e0, 1.7); sonne.position.set(5, 9, 9); vorn.add(sonne); welt.kante = [new T.PointLight(0xffffff, 70, 15), new T.PointLight(0xffffff, 70, 15)]; vorn.add(...welt.kante);
  hinten.add(new T.HemisphereLight(0xffffff, 0x222233, 0.8));
  const punkt = flaeche(128, 128), pg = punkt.getContext('2d'), pv = pg.createRadialGradient(64, 64, 0, 64, 64, 64); pv.addColorStop(0, '#fff'); pv.addColorStop(0.3, 'rgba(255,255,255,.4)'); pv.addColorStop(1, 'rgba(255,255,255,0)'); pg.fillStyle = pv; pg.fillRect(0, 0, 128, 128); welt.schein = textur(punkt);
  const hand = flaeche(256, 256), hg = hand.getContext('2d'); hg.shadowColor = 'rgba(0,0,0,.55)'; hg.shadowBlur = 16; hg.fillStyle = '#fff'; hg.strokeStyle = '#15161e'; hg.lineWidth = 10; hg.lineJoin = 'round'; hg.beginPath(); [[40, 30], [200, 132], [128, 142], [166, 214], [128, 232], [94, 160], [44, 206]].forEach(([x, y], i) => (i ? hg.lineTo(x, y) : hg.moveTo(x, y))); hg.closePath(); hg.fill(); hg.stroke(); welt.hand = textur(hand);
  welt.dunkel = new T.MeshStandardMaterial({ color: 0x141826, roughness: 0.18, metalness: 0.7 });
  welt.gold = new T.MeshStandardMaterial({ color: 0xffc43a, roughness: 0.2, metalness: 1, emissive: 0x3a2400, emissiveIntensity: 0.5 });
  welt.chrom = new T.MeshStandardMaterial({ color: 0xc8ced9, roughness: 0.14, metalness: 0.95 });
  welt.weiss = new T.MeshStandardMaterial({ color: 0xeef0f6, roughness: 0.22, metalness: 0.05, emissive: 0xffffff, emissiveIntensity: 0.08 });
  welt.glas = new T.MeshStandardMaterial({ color: 0xdfe6f5, roughness: 0.06, metalness: 0.65, transparent: true, opacity: 0.55 });
  // Die gebauten Dinge, hier ohne Umriss und mit echtem Glanz
  const V = werkstatt(T, lichtsatz(T)), stoffe = new Map(), stoff = (f, { bild, durch = 1 } = {}) => { const k = bild ? null : `${f}|${durch}`; if (k && stoffe.has(k)) return stoffe.get(k); const m = new T.MeshStandardMaterial({ color: f, roughness: 0.24, metalness: 0.2, emissive: farbe(bild ? '#ffffff' : f), emissiveIntensity: 0.07, side: T.DoubleSide, ...(bild ? { map: bild, emissiveMap: bild, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : {}), ...(durch < 1 ? { transparent: true, opacity: durch, depthWrite: false } : {}) }); if (k) stoffe.set(k, m); return m; };
  const bau = dinge({ ...V, stoff, glatt: x => x, teil: (form, f, [x, y, z] = [0, 0, 0], gr = 1, { rot, stoff: st } = {}) => { const m = netz(typeof form === 'string' ? V.F[form] : form, st || stoff(f), x, y, z); Array.isArray(gr) ? m.scale.set(...gr) : m.scale.setScalar(gr); if (rot) m.rotation.set(...rot); return m; } }, { de: plan.sprache === 'de' || plan.szenen[0]?.sprache === 'de', bilder: new Map() });
  let nrB = 0;
  welt.gebautes = e => { const d = bau(e, `b${nrB++}`), f = 1 / Math.max(d.b, d.h), g = new T.Group(); d.g.visible = true; d.g.scale.setScalar(f); d.g.position.set(0, -d.h * f / 2, 0); if (d.g.userData.lauf) welt.lauf.push(d.g.userData.lauf); g.add(d.g); return g; };
  // Boden: dunkler Glanz mit Linienraster
  const bo = flaeche(1024, 1024), bg = bo.getContext('2d'), bv = bg.createRadialGradient(512, 512, 60, 512, 512, 512); bv.addColorStop(0, 'rgba(34,40,60,.9)'); bv.addColorStop(0.6, 'rgba(14,17,30,.9)'); bv.addColorStop(1, 'rgba(6,8,16,0)'); bg.fillStyle = bv; bg.fillRect(0, 0, 1024, 1024);
  bg.globalCompositeOperation = 'source-atop'; bg.strokeStyle = 'rgba(120,220,255,.2)'; bg.lineWidth = 2.5; for (let p = 0; p <= 1024; p += 42) { bg.beginPath(); bg.moveTo(p, 0); bg.lineTo(p, 1024); bg.moveTo(0, p * 1.4); bg.lineTo(1024, p * 1.4); bg.stroke(); }
  welt.boden = netz(new T.PlaneGeometry(42, 30), leucht('#ffffff', { map: textur(bo), transparent: true, depthWrite: false })); welt.boden.rotation.x = -Math.PI / 2; vorn.add(welt.boden);
  // Hintergrund: viele kleine Arbeitsplätze auf Leuchtbrettern, weit weg und unscharf
  const LED = ['#38ff9c', '#b56bff', '#ffd23d', '#ff6a2e', '#37c8ff', '#ff4d7a'], mat = new Map(), m = f => mat.get(f) || mat.set(f, leucht(f)).get(f), kasten = new T.BoxGeometry(1, 1, 1), stueck = (g, f, x, y, z, b, h, t) => { const q = netz(kasten, typeof f === 'string' ? m(f) : f, x, y, z); q.scale.set(b, h, t); g.add(q); return q; };
  const matt = new T.MeshStandardMaterial({ color: 0x232839, roughness: 0.35, metalness: 0.5 }), ganz = plan.szenen.length * ABSTAND + 36, anzahl = Math.ceil(ganz / 2.3);
  for (let i = 0; i < anzahl; i++) {
    const g = new T.Group(), f = LED[Math.floor(streu(i * 7 + 1) * LED.length)], b = 2 + 2.6 * streu(i + 0.2), art = Math.floor(streu(i * 3 + 5) * 4);
    stueck(g, matt, 0, 0, 0, b, 0.24, 1.6); stueck(g, f, 0, -0.06, 0.82, b, 0.12, 0.05);
    if (art === 0) { stueck(g, matt, 0, 1, 0, 1.7, 1.15, 0.1); stueck(g, ['#2b6cff', '#12b8a6', '#ff5a2a'][i % 3], 0, 1, 0.07, 1.5, 0.95, 0.02); stueck(g, matt, 0, 0.3, 0, 0.14, 0.4, 0.14); }
    else if (art === 1) { stueck(g, matt, -0.4, 0.8, 0, 0.1, 1.5, 0.1); stueck(g, matt, -0.05, 1.55, 0, 0.8, 0.1, 0.1); stueck(g, '#ffe2a8', 0.35, 1.4, 0, 0.5, 0.3, 0.4); }
    else for (let k = 0; k < 3; k++) { const h = 0.3 + 0.9 * streu(i * 5 + k); stueck(g, k === art - 2 ? f : matt, (k - 1) * 0.62, 0.12 + h / 2, 0, 0.46, h, 0.46); }
    g.position.set(-18 + i * 2.3 + 2 * streu(i), -0.6 + 9.6 * streu(i * 2 + 9), -14 - 19 * streu(i * 11 + 2)); g.rotation.y = 0.7 * (streu(i + 1) - 0.5); hinten.add(g);
  }
  // Hinter jedem Aufbau ein Tisch mit Leuchtkante und zwei Sachen: das gibt Tiefe
  plan.szenen.forEach((s, i) => {
    if (s.art3 === 'tafel') return; const a = (i + plan.saat) % 3, x = s.x, z = s.z, tisch = new T.Group(); stueck(tisch, welt.dunkel, x, 0.15, z - 6.4, 10.5, 0.3, 2.6); stueck(tisch, s.ton[2], x, 0.3, z - 5.07, 10.5, 0.05, 0.05); hinten.add(tisch);
    const l = tischlampe(welt, s.ton); l.position.set(x + (a - 1 || 1.4) * -2.6, 0.3, z - 6.4); hinten.add(l);
    const o = welt.gebautes(['📅', '📚', '🎬'][a]); o.scale.setScalar([1.9, 2, 2.1][a]); o.position.set(x + [2.6, -2.5, 2.8][a], 0.3 + [0.95, 0.7, 1.05][a], z - 6.2); o.rotation.y = [-0.35, 0.4, -0.3][a]; hinten.add(o);
  });
  welt.stationen = plan.szenen.map((s, i) => { const g = new T.Group(), bewege = BAU[s.art3](s, welt, g), h = new T.Group(); if (!['tafel', 'wahl', 'karten', 'spur', 'muenzen', 'gegen', 'stapel'].includes(s.art3)) vordergrund(welt, g, i + plan.saat); h.add(g); h.position.set(s.x, 0, s.z); vorn.add(h); return { h, bewege }; });
  // Lichtfaden, der alle Aufbauten verbindet
  const punkte = plan.szenen.flatMap((s, i) => [[s.x - 5, 0.5 + 0.6 * streu(i), s.z - 1], [s.x, [0.45, 5.9, 0.5, 6.3][i % 4], s.z - 2.4], [s.x + 4.5, 1 + 2.2 * streu(i + 4), s.z - 1.5]]).map(p => new T.Vector3(...p)); welt.bahn = new T.CatmullRomCurve3(punkte); welt.bahn.arcLengthDivisions = 600; const seg = plan.szenen.length * 40;
  welt.faden = [[0.032, 1], [0.12, 0.22]].map(([r, o]) => { const q = netz(new T.TubeGeometry(welt.bahn, seg, r, 6), leucht(o < 1 ? '#37c8ff' : '#c9f4ff', { transparent: o < 1, opacity: o, blending: o < 1 ? T.AdditiveBlending : 1, depthWrite: o === 1 })); q.userData.seg = seg; vorn.add(q); return q; });
  welt.kopf = netz(new T.PlaneGeometry(1.8, 1.8), leucht('#9fe9ff', { map: welt.schein, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); vorn.add(welt.kopf);
  welt.kamera = new T.PerspectiveCamera(39, W / H, 0.1, 90); welt.glut = flaeche(W / 8, H / 8); return welt;
}

// ---------- Ein Bild
// Zwischen zwei Szenen fliegt die Kamera los, bevor der Satz endet, und kommt kurz nach dem Schnitt an.
function flug(sz, nr, t) {
  const s = sz[nr], n = sz[nr + 1], v = nr ? sz[nr - 1] : null;
  if (n && t > s.ende - VOR) return [s, n, beide((t - n.start + VOR) / (VOR + NACH))]; if (v && t < s.start + NACH) return [v, s, beide((t - s.start + VOR) / (VOR + NACH))]; return [s, s, 0];
}
const stand = (s, t) => { const u = t - s.start, art = s.nr % 4, ruhig = ['tasten', 'wahl', 'karten', 'spur', 'zettel'].includes(s.art3) ? 0.3 : 1; return { a: [0.16, -0.3, 0.34, -0.12][art] * ruhig + s.dreh * 0.075 * u, d: BLICK - 0.3 * u - (art === 1 ? 0.6 : 0), h: [3.6, 2.2, 5.6, 1.9][art] }; };
function stelle(welt, plan, nr, t) {
  const k = welt.kamera, [a, b, p] = flug(plan.szenen, nr, t), [q, w] = [stand(a, t), stand(b, t)], win = mische(q.a, w.a, p), d = mische(q.d, w.d, p) + 3.5 * Math.sin(p * Math.PI), x = mische(a.x, b.x, p), z = mische(a.z, b.z, p);
  k.position.set(x + Math.sin(win) * d, mische(q.h, w.h, p) + 1.6 * Math.sin(p * Math.PI) + 0.06 * Math.sin(t * 1.3), z + Math.cos(win) * d); k.lookAt(x, 3.05, z); k.rotateZ(-0.1 * Math.sin(p * Math.PI)); k.updateMatrixWorld(); return { a, b, p };
}
const misch = (x, y, p) => { const a = parseInt(x.slice(1), 16), b = parseInt(y.slice(1), 16), k = s => Math.round(mische(a >> s & 255, b >> s & 255, p)); return `${k(16)},${k(8)},${k(0)}`; };
// Die farbige Wand mit Lichtkegel, direkt gemalt
function himmel(g, a, b, p, puls) {
  const tief = misch(a.ton[0], b.ton[0], p), licht = misch(a.ton[1], b.ton[1], p); g.fillStyle = '#05060d'; g.fillRect(0, 0, W, H);
  let v = g.createRadialGradient(W / 2, 900, 40, W / 2, 900, 1150); v.addColorStop(0, `rgba(${licht},${0.95 + 0.05 * puls})`); v.addColorStop(0.45, `rgba(${tief},.92)`); v.addColorStop(1, `rgba(${tief},0)`); g.fillStyle = v; g.fillRect(0, 0, W, H);
  v = g.createRadialGradient(W * 0.95, 1420, 10, W * 0.95, 1420, 700); v.addColorStop(0, 'rgba(46,60,255,.45)'); v.addColorStop(1, 'rgba(46,60,255,0)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
function bild(g, welt, plan, nr, t, fein = 1) {
  const sz = plan.szenen, { a, b, p } = stelle(welt, plan, nr, t), k = welt.kamera, schlag = plan.puls?.[Math.min(plan.puls.length - 1, Math.floor(t * 30))] || 0;
  for (const f of welt.lauf) f(t);
  welt.stationen.forEach(({ h, bewege }, i) => { const dabei = sz[i] === a || sz[i] === b; h.visible = dabei; if (dabei) { bewege(t - sz[i].start, t); h.scale.setScalar(1 + 0.012 * schlag); } });
  himmel(g, a, b, p, schlag);
  r3.setScissorTest(true); r3.setViewport(0, 0, W / KL, H / KL); r3.setScissor(0, 0, W / KL, H / KL); r3.setClearColor(0, 0); r3.clear(); r3.render(welt.hinten, k); g.imageSmoothingQuality = 'high'; g.drawImage(r3.domElement, 0, H - H / KL, W / KL, H / KL, 0, 0, W, H); r3.setScissorTest(false);
  const nah = p > 0.5 ? b : a; welt.kante.forEach((l, i) => { l.color.set(nah.ton[2]); l.position.set(mische(a.x, b.x, p) + (i ? 4.6 : -4.6), 4.6, mische(a.z, b.z, p) - 2.2); }); welt.boden.position.set(k.position.x, 0, -2);
  const ziel = klemm((sz.indexOf(a) + 0.36 + p * 0.55 + 0.45 * klemm((t - a.start) / (a.ende - a.start))) / sz.length, 0, 1); welt.kopf.position.copy(welt.bahn.getPoint(ziel)); welt.kopf.quaternion.copy(k.quaternion); const n = Math.floor((ziel - 2.2 / sz.length) * welt.faden[0].userData.seg), ende = Math.floor(ziel * welt.faden[0].userData.seg); welt.faden.forEach(m => m.geometry.setDrawRange(Math.max(0, n) * 36, (ende - Math.max(0, n)) * 36));
  r3.setViewport(0, 0, W * fein, H * fein); r3.setClearColor(0, 0); r3.clear(); welt.boden.visible = false; welt.vorn.scale.y = -1; r3.render(welt.vorn, k); r3.clearDepth(); // erst das Spiegelbild, darüber der Boden, dann die Dinge selbst
  welt.vorn.scale.y = 1; welt.boden.visible = true; r3.render(welt.vorn, k); g.drawImage(r3.domElement, 0, H - H * fein, W * fein, H * fein, 0, 0, W, H);
  // Glühen: das 3D-Bild sehr klein und noch einmal groß darüber
  const q = welt.glut.getContext('2d'); q.clearRect(0, 0, W / 8, H / 8); q.drawImage(r3.domElement, 0, H - H * fein, W * fein, H * fein, 0, 0, W / 8, H / 8); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.3; g.drawImage(welt.glut, 0, 0, W, H); g.restore();
  // Ränder abdunkeln
  const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(3,4,9,.8)'); v.addColorStop(0.3, 'rgba(3,4,9,0)'); v.addColorStop(0.8, 'rgba(3,4,9,0)'); v.addColorStop(1, 'rgba(3,4,9,.7)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
// Schrift tippt sich ein, Buchstabe für Buchstabe, wenn das Wort gesprochen wird
function tippe(g, titel, y, t, f = '#ffffff') {
  g.save(); g.font = `${titel.dicke} ${titel.gr}px ${INTER}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = f; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 24; g.shadowOffsetY = 6;
  titel.zeilen.forEach((z, nr) => { for (const w of z.w) { const q = (t - w.start + 0.05) / Math.min(0.22, 0.04 * w.wort.length + 0.06); if (q <= 0) continue; const n = Math.max(1, Math.ceil(klemm(q) * w.wort.length)); g.fillText(w.wort.slice(0, n), W / 2 - z.b / 2 + w.x, y + titel.gr * (0.86 + nr * 1.12)); } });
  g.restore();
}
// Schwarze Tafel: nur der Satz, oben klein das Thema und die Nummer
function tafel(g, plan, s, nr, t) {
  g.fillStyle = '#05060c'; g.fillRect(0, 0, W, H);
  const v = g.createRadialGradient(W * 0.7, H * 1.02, 30, W * 0.7, H * 1.02, 900); v.addColorStop(0, 'rgba(30,52,220,.6)'); v.addColorStop(1, 'rgba(30,52,220,0)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.save(); g.font = `700 30px ${INTER}`; g.textBaseline = 'middle'; g.fillStyle = '#c9ccd8'; let thema = String(plan.thema || '').toUpperCase(); while (thema.length > 4 && g.measureText(thema).width > 780) thema = `${thema.slice(0, -2).trimEnd()}…`; g.fillText(thema, 64, 170); g.textAlign = 'right'; g.fillStyle = '#ff6a2a'; g.fillText(String(nr + 1).padStart(2, '0'), W - 64, 170); g.restore();
  const y = 930 - s.titel.hoehe / 2; tippe(g, s.titel, y, t);
  const q = klemm((t - s.start) / Math.max(0.6, s.ende - s.start - 0.4)); g.fillStyle = '#ff6a2a'; g.fillRect(W / 2 - 240 * q, y + s.titel.hoehe + 80, 480 * q, 8);
}
// Oben links: wie weit das Video ist
function schritte(g, plan, nr) {
  const sz = plan.szenen, n = Math.min(7, sz.length), akt = Math.min(n - 1, Math.floor(nr * n / sz.length)); g.save(); g.font = `700 34px ${INTER}`; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8;
  const txt = `${sz[0].sprache === 'de' ? 'Schritt' : 'Step'} ${akt + 1} / ${n}`; g.fillText(txt, 64, 170); const x0 = 90 + g.measureText(txt).width; for (let i = 0; i < n; i++) { g.fillStyle = i < akt ? '#ffffff' : i === akt ? sz[nr].ton[2] : 'rgba(255,255,255,.22)'; g.beginPath(); g.roundRect(x0 + i * 52, 166, 42, 8, 4); g.fill(); } g.restore();
}
let puffer = null;
export function zeichneBuehne(g, t, plan, welt) {
  if (welt.verloren || r3.getContext().isContextLost()) { defekt = true; throw new Error('3D-VERLOREN'); }
  const sz = plan.szenen; let nr = sz.findIndex(s => t < s.ende); if (nr < 0) nr = sz.length - 1; g.globalAlpha = 1;
  const [a, b, p] = flug(sz, nr, t), s = sz[nr];
  if (a === b && s.art3 === 'tafel') { tafel(g, plan, s, nr, t); return; }
  if (p > 0.12 && p < 0.88) { // Bewegungsunschärfe: mehrere Zwischenbilder in halber Größe übereinander
    puffer ||= flaeche(W / 2, H / 2); const k = puffer.getContext('2d'); k.setTransform(0.5, 0, 0, 0.5, 0, 0);
    for (let i = 0; i < 4; i++) { bild(k, welt, plan, nr, t + (i - 1.5) / 120, 0.5); g.globalAlpha = 1 / (i + 1); g.drawImage(puffer, 0, 0, W, H); } g.globalAlpha = 1;
  }
  else bild(g, welt, plan, nr, t);
  // Von und zu einer Tafel wird weich überblendet
  if (a !== b) for (const [x, sicht] of [[a, klemm(1 - p * 2)], [b, klemm(p * 2 - 1)]]) if (x.art3 === 'tafel' && sicht > 0) { g.save(); g.globalAlpha = sicht; tafel(g, plan, x, sz.indexOf(x), t); g.restore(); }
  const jetzt = p < 0.5 ? a : b, sicht = a === b ? 1 : klemm(Math.abs(p - 0.5) * 4 - 0.6);
  if (jetzt.art3 !== 'tafel' && sicht > 0) { g.save(); g.globalAlpha = sicht; schritte(g, plan, sz.indexOf(jetzt)); const h = jetzt.kopf.findLast(x => t >= x.von - 0.06) || jetzt.kopf[0]; if (h) tippe(g, h.titel, 390 - h.titel.hoehe / 2, t); g.restore(); }
}

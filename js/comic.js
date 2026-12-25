// Videostil „Comic": Das Bild erzählt. Bildfüllende Szenen mit Licht, Schatten und unscharfem Hintergrund, Kamera zwischen weit und ganz nah,
// kleine Untertitel unten. Nutzt dieselben Figuren, Orte und dieselbe Regie wie „Power". Alles hängt nur von der Zeit ab.
import { W, H, klemm, aus, beide, feder, flaeche, mische, streu, konfetti } from './bewegung.js';
import { malart, liegt } from './leute.js';
import { maleOrt } from './orte.js';
import { fuehreRegie } from './regie.js';
import { BILDER, fussTiefe } from './power.js';

const SCHRIFT = 'WvaBreit, "Arial Black", sans-serif', TEXT_Y = 1395, WISCH = 0.26;

// ---------- Stimmung: Farben des Ortes und das Licht darüber
const licht = (grund, tinte, akzent, oben, unten, lampe) => ({ look: { grund, tinte, akzent, kasten: '#17131a', kastenText: '#ffffff' }, oben, unten, lampe });
const STIMMUNG = {
  abend: licht('#5f3d86', '#1d1240', '#ff8f4a', 'rgba(255,150,80,.26)', 'rgba(38,10,70,.55)', [0.82, 0.1]),
  tag: licht('#a9d8ea', '#34506b', '#ff7d3a', 'rgba(255,236,180,.34)', 'rgba(20,40,90,.34)', [0.2, 0.05]),
  gold: licht('#efc58a', '#5e3426', '#d3502f', 'rgba(255,214,130,.40)', 'rgba(90,24,40,.42)', [0.8, 0.12]),
  kuehl: licht('#a8c4cc', '#2d4857', '#e2574a', 'rgba(225,250,255,.32)', 'rgba(10,40,70,.46)', [0.5, 0]),
  nacht: licht('#232a5c', '#8fa2ea', '#ffb84a', 'rgba(130,150,255,.24)', 'rgba(6,6,40,.62)', [0.75, 0.08]),
};
const KUEHL = /krankenhaus|labor|bad|schule|buero|arzt/, NACHT = /weltall|nacht|kino|buehne|hoehle|kopf/, DRAUSSEN = /park|strasse|strand|garten|wald|wueste|berg|feld|bauernhof|spielplatz/;
const stimmungZu = (ort, saat) => (NACHT.test(ort) ? 'nacht' : KUEHL.test(ort) ? 'kuehl' : DRAUSSEN.test(ort) ? ['tag', 'gold', 'abend'][saat % 3] : ['abend', 'gold'][saat % 2]);

// ---------- Einstellungen der Kamera: z = Größe der Figur, kopf = Höhe des Kopfes im Bild, scharf = wie scharf der Hintergrund ist
const SHOT = { weit: { z: 1.2, kopf: 640, scharf: 0.5 }, halb: { z: 2.35, kopf: 700, scharf: 0.1 }, nah: { z: 3.5, kopf: 790, scharf: 0.05 }, augen: { z: 5.4, kopf: 860, scharf: 0.04 } };
const GANZ = new Set(['geht', 'rennt', 'springt', 'jubelt', 'faellt', 'liegt', 'schlaeft', 'schwimmt', 'radelt', 'schiebt', 'kauft', 'malt', 'klopft', 'stemmt', 'reich', 'versteckt', 'liegestuetz', 'zittert', 'tanzt', 'sitzt', 'tippt', 'putzt', 'kocht', 'oeffnet', 'traegt', 'sucht', 'duscht', 'klettert', 'wirft', 'fegt']);
const GEFUEHL = new Set(['erschrickt', 'muede', 'weint', 'lacht', 'krank', 'verliebt', 'ekelt', 'hofft', 'gaehnt', 'verneint', 'schreit', 'schwitzt', 'niest', 'lauscht', 'denkt', 'schmerz']);
const FEST = { mit: 1.36, tier: 1.5, gruppe: 1.32, gedanke: 1.14, innen: 1.14 }; // breite Bilder passen nur so ins Hochformat
function waehleShots(s, i, davor) {
  const b = s.bild; if (b?.person && (b.art === 'mit' || b.art === 'tier' || b.zweite)) return ['fest', 'solo'];
  if (b?.art !== 'figur') return ['fest'];
  if (b.partner) return i % 2 ? ['solo', 'fest'] : ['fest', 'solo'];
  if (b.haelt && b.pose === 'haelt') return ['halb', 'ding'];
  if (GANZ.has(b.pose) || liegt(b.pose)) return ['weit', 'weit2'];
  if (GEFUEHL.has(b.pose)) return davor === 'nah' ? ['halb', 'augen'] : b.pose === 'erschrickt' ? ['augen', 'halb'] : ['nah', 'halb'];
  return [['weit', 'halb'], ['halb', 'nah'], ['nah', 'weit']][i % 3];
}

// ---------- „A oder B?": Steht die Wahl im Satz, zeigt das Bild zwei Karten
const EINLEITUNG = /^(so,? |okay,? |also,? |und |and |now |jetzt )?(what would you (do|pick|choose)|would you|are you|do you|is it|be honest|which one|was würdest du (tun|machen)|bist du|würdest du|ist es|machst du|sei ehrlich)\W*/i;
export function wahlAus(text) {
  const satz = String(text).replace(/\*/g, '').split(/(?<=[.!?…])\s+/).find(x => /\?$/.test(x) && /\b(or|oder)\b/i.test(x)); if (!satz) return null;
  const [a, b, mehr] = satz.replace(EINLEITUNG, '').replace(/[“”„"?]/g, '').split(/,?\s+(?:or|oder)\s+/i).map(x => x.trim().replace(/^(an?|the|der|die|das|eine?r?)\s+/i, ''));
  return !mehr && !/,/.test(a) && a && b && [a, b].every(x => x.length <= 26 && x.split(/\s+/).length <= 4) && a.toLowerCase() !== b.toLowerCase() ? [a, b] : null;
}

// ---------- Untertitel: kurze Stücke, nie über das Satzende hinaus
function untertitel(woerter) {
  const teile = []; let teil = [];
  const zu = () => { if (teil.length) teile.push(teil); teil = []; };
  for (const w of woerter) {
    const lang = [...teil, w].map(x => x.wort).join(' ').length; if (teil.length && (lang > 19 || teil[0].satz !== w.satz)) zu();
    teil.push(w); if (/[.,!?…:;]["“”]?$/.test(w.wort)) zu();
  }
  zu();
  for (let i = teile.length - 1; i > 0; i--) { // ein einzelnes kurzes Wort hängt sich an
    const a = teile[i - 1], b = teile[i]; if (a[0].satz === b[0].satz && (b.length === 1 || a.length === 1) && [...a, ...b].map(x => x.wort).join(' ').length <= 23) teile.splice(i - 1, 2, [...a, ...b]);
  }
  return teile.map((w, i) => ({ w, start: w[0].start, ende: teile[i + 1]?.[0].start ?? Infinity }));
}
function maleUntertitel(g, s, t) {
  const u = s.unter.find(x => t >= x.start - 0.05 && t < x.ende - 0.05); if (!u) return;
  const zitat = s.stimme === 'jammern' || s.stimme === 'frage', p = feder((t - u.start + 0.05) / 0.16), worte = u.w.map(w => w.wort);
  g.save(); g.font = `100px ${SCHRIFT}`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
  const gr = Math.min(76, 900 / g.measureText(worte.join(' ')).width * 100); g.font = `${gr}px ${SCHRIFT}`;
  const leer = g.measureText(' ').width, breit = worte.map(w => g.measureText(w).width), ganz = breit.reduce((a, b) => a + b, 0) + leer * (worte.length - 1);
  g.translate(W / 2, TEXT_Y); g.scale(mische(0.82, 1, p), mische(0.82, 1, p)); let x = -ganz / 2;
  u.w.forEach((w, i) => { g.save(); g.translate(x, 0); g.strokeStyle = '#120c18'; g.lineWidth = gr * 0.27; g.strokeText(worte[i], 0, 6); g.strokeText(worte[i], 0, 0); g.fillStyle = w.betont ? '#ffd93b' : zitat ? '#a9f0c4' : '#ffffff'; g.fillText(worte[i], 0, 0); g.restore(); x += breit[i] + leer; });
  g.restore();
}

// ---------- Szene
let HG = null, KLEIN = null, A = null, B = null; const lager = new Map();
const allein = (b, k) => (k.name === 'solo' ? { art: 'figur', pose: b.pose, staerke: 2, person: b.person } : b.dazu === '🧍' ? { ...b, dazu: undefined } : b);
const mitMalart = f => { const alt = { ...malart }; malart.rand = false; malart.weich = true; try { return f(); } finally { Object.assign(malart, alt); } };
function lichtschicht(name) { // Lichtschein und dunkler Rand, einmal in voller Größe vorgemalt: Das spart auf dem Handy viel Zeit
  if (lager.has(name)) return lager.get(name);
  const m = STIMMUNG[name], c = flaeche(W, H), g = c.getContext('2d'), klar = m.unten.replace(/[\d.]+\)$/, '0)');
  const male = (v, ...farben) => { farben.forEach((f, i) => v.addColorStop(i, f)); g.fillStyle = v; g.fillRect(0, 0, W, H); };
  male(g.createRadialGradient(m.lampe[0] * W, m.lampe[1] * H, 0, m.lampe[0] * W, m.lampe[1] * H, H * 0.6), m.oben, m.oben.replace(/[\d.]+\)$/, '0)'));
  male(g.createRadialGradient(W / 2, H * 0.42, H * 0.3, W / 2, H * 0.46, H * 0.78), klar, m.unten); male(g.createLinearGradient(0, H * 0.66, 0, H), klar, m.unten); lager.set(name, c); return c;
}

function kamera(s, t) { // welcher Ausschnitt gerade zu sehen ist
  const nr = t >= s.schnitt ? 1 : 0, von = nr ? s.schnitt : s.start, bis = nr ? s.ende : Math.min(s.schnitt, s.ende), name = s.shots[nr] || s.shots[0], q = klemm((t - von) / Math.max(0.5, bis - von)), b = s.bild;
  let z, boden, scharf, x = 0;
  if (name === 'fest' || !b) { z = b?.partner ? 1.42 : b?.zweite ? 1.3 : b?.art === 'tier' && !b.person && !b.dazu ? (b.gross ? 1.45 : 1.75) : b?.art === 'tier' && b.person ? 1.2 : FEST[b?.art] || 1.12; if (nr) z *= b?.art === 'tier' && !b.person && !b.dazu ? 1.4 : 1.07; /* das Tier ganz nah */ if (b?.art === 'gedanke') x = -55; boden = b?.art === 'gedanke' ? 1390 : b?.art === 'innen' ? 1210 : 1470; scharf = b?.art === 'gruppe' ? 0.3 : 0.17; if (b?.zweite || b?.partner || b?.art === 'mit') boden = 1530; }
  else if (name === 'ding') { z = 2.5; boden = 800 + 480 * z; x = -190 * z; scharf = 0.05; }
  else { const h = SHOT[{ weit2: 'weit', solo: 'nah' }[name] || name], flach = liegt(b.pose), klein = b.person?.klein || 1; z = name === 'weit2' ? h.z * 1.16 : h.z; if (flach) z = Math.min(z, 1.12); if (b.haelt && name === 'halb') { z = 1.9; x = -95; } if (klein < 1) z = Math.min(z / klein * 0.9, 3.4); boden = flach || name.startsWith('weit') ? 1500 : h.kopf + 545 * z * klein; scharf = h.scharf; }
  const zoom = mische(1, ['nah', 'solo', 'augen'].includes(name) ? 1.09 : 1.055, s.raus ? 1 - q : q);
  return { z, boden, x, scharf, zoom, name, q };
}

function maleSzene(g, plan, nr, t, bilder) {
  const s = plan.szenen[nr], u = t - s.start + (nr ? 0.05 : 0.35), d = s.ende - s.start, laut = plan.huelle[klemm(Math.round(t * 30), 0, plan.huelle.length - 1)] || 0, m = STIMMUNG[s.stimmung], k = kamera(s, t), l = m.look, b = s.bild && allein(s.bild, k);
  let stoss = 0; for (const x of s.stoesse) { const q = t - x; if (q >= 0 && q < 0.35) stoss = Math.max(stoss, (1 - q / 0.35) ** 2); }
  const wx = 9 * Math.sin(t * 0.9 + nr) + 12 * stoss * Math.sin(t * 70), wy = 7 * Math.sin(t * 1.3 + nr * 2) + 12 * stoss * Math.cos(t * 61), dreh = 0.006 * Math.sin(t * 0.7 + nr) + s.schraeg * (0.4 + 0.6 * k.q);
  const zoom = k.zoom * (1 + 0.02 * stoss);
  // Hintergrund: weiter weg, darum bewegt er sich weniger und ist unscharf. Unscharf heißt: klein malen und groß ziehen.
  HG ||= flaeche(W, H); KLEIN ||= flaeche(360, 640); const f = Math.min(1, k.scharf * 1.4), hb = Math.max(24, Math.round(W * f)), hh = Math.round(H * hb / W), h = HG.getContext('2d'), hz = 1.06 + (k.z - 1) * 0.3;
  h.setTransform(1, 0, 0, 1, 0, 0); const mal = Math.max(0.3, f), mb = Math.round(W * mal), mh = Math.round(H * mal); h.fillStyle = l.grund; h.fillRect(0, 0, mb + 2, mh + 2);
  h.setTransform(mal, 0, 0, mal, 0, 0); h.save(); h.translate(W / 2 + wx * 0.4 + k.x * 0.3, H / 2 + wy * 0.4); h.rotate(dreh); h.scale(hz * mische(1, zoom, 0.5), hz * mische(1, zoom, 0.5)); h.translate(-W / 2, -H / 2);
  if (s.ort) mitMalart(() => maleOrt(h, s.ort, l, t, u, mische(1420, k.boden, k.z > 3 ? 0.2 : 0.35), 1.2, mische(14, -14, klemm(u / d)) + (b?.pose === 'rennt' ? mische(200, -200, klemm(u / d)) : 0), b?.pose || '')); h.restore();
  const nah = k.scharf < 0.09, trueb = (c, bb, hh, wie) => { c.globalAlpha = wie; c.fillStyle = l.tinte; c.fillRect(0, 0, bb, hh); c.globalAlpha = 1; };
  const art = b && (b.art === 'wahl' ? 'figur' : b.art), frei = b && !['figur', 'tier', 'gruppe', 'mit', 'gedanke', 'innen'].includes(art); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low';
  if (mal > f * 1.2) { // zweimal verkleinern, dann ist der Rand weich und nicht eckig
    const n = KLEIN.getContext('2d'); n.imageSmoothingEnabled = true; n.imageSmoothingQuality = 'medium'; n.drawImage(HG, 0, 0, mb, mh, 0, 0, hb, hh); if (nah || frei) trueb(n, hb, hh, frei ? 0.42 : 0.28); g.drawImage(KLEIN, 1, 1, hb - 2, hh - 2, 0, 0, W, H);
  } else { if (frei) { h.setTransform(1, 0, 0, 1, 0, 0); trueb(h, mb, mh, 0.42); } g.drawImage(HG, 0, 0, mb, mh, 0, 0, W, H); }
  if (b) {
    const c = g; c.save(); c.translate(W / 2 + wx, H / 2 + wy); c.rotate(dreh); c.scale(zoom, zoom); c.translate(0, -H / 2);
    const y = frei ? 790 : k.boden - (art === 'gedanke' ? 400 : 330) * k.z, hell = frei ? { ...l, tinte: '#ffffff', grund: l.tinte, akzent: '#ffd93b' } : l;
    mitMalart(() => BILDER[art](c, { ...b, art, ort: art === 'innen' ? null : s.ort }, hell, u, d, bilder, t, laut, k.x, art === 'figur' ? k.boden - fussTiefe(b) * k.z : y, frei ? 1.14 : k.z)); c.restore();
    if (b.pose === 'jubelt') konfetti(g, u - 0.15, ['#ffd93b', '#ff7d3a', '#58b4ff', '#ffffff'], 26);
  }
  g.drawImage(lichtschicht(s.stimmung), 0, 0);
  for (let i = 0; i < 16; i++) { const a = streu(i + nr * 7), px = (a * W + t * (12 + 20 * streu(i + 40))) % W, py = (streu(i + 90) * H - t * 16 + 40 * H) % H; g.save(); g.globalAlpha = 0.16 + 0.2 * Math.sin(t * 1.4 + i) ** 2; g.fillStyle = '#fff2cf'; g.beginPath(); g.arc(px, py, 2 + 4 * a, 0, 7); g.fill(); g.restore(); } // Staub im Licht
  if (s.wahl) maleWahl(g, s, t);
  maleUntertitel(g, s, t);
}

function maleWahl(g, s, t) {
  s.wahl.forEach((text, i) => {
    const p = feder((t - s.wahlStart[i]) / 0.24); if (p <= 0) return; const y = 215 + i * 215, x = W / 2, f = i ? '#2d74d6' : '#df3f35', w = 0.012 * Math.sin(t * 2.4 + i * 2);
    g.save(); g.translate(x + (i ? 1 : -1) * 700 * (1 - Math.min(1, p)), y); g.rotate(w); g.scale(mische(0.8, 1, p), mische(0.8, 1, p)); g.fillStyle = 'rgba(18,12,24,.45)'; g.beginPath(); g.roundRect(-410, -76, 820, 172, 34); g.fill(); g.fillStyle = f; g.beginPath(); g.roundRect(-410, -86, 820, 172, 34); g.fill(); g.lineWidth = 9; g.strokeStyle = '#ffffff'; g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-318, 0, 56, 0, 7); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `68px ${SCHRIFT}`; g.fillStyle = f; g.fillText('AB'[i], -318, 5); g.fillStyle = '#ffffff'; const gross = text.toUpperCase(); g.font = `100px ${SCHRIFT}`; const gr = Math.min(70, 570 / g.measureText(gross).width * 100); g.font = `${gr}px ${SCHRIFT}`; g.fillText(gross, 72, 4); g.restore();
  });
}

export function gestalteComic(plan) {
  fuehreRegie(plan); const gemerkt = {}; let ort = plan.szenen.find(s => s.bild?.ort)?.bild.ort || 'wohnzimmer', davor = '', lang0 = 0, stimmung = gemerkt[ort] = stimmungZu(ort, plan.saat);
  plan.szenen.forEach((s, i) => {
    s.neuerOrt = false; if (s.bild?.ort && s.bild.ort !== ort) { s.neuerOrt = i > 0; ort = s.bild.ort; stimmung = gemerkt[ort] ||= stimmungZu(ort, plan.saat + i); }
    lang0 = s.neuerOrt ? 0 : lang0 + 1; if (lang0 > 6 && s.stimme === 'frage') { const m = NACHT.test(ort) ? ['nacht', 'abend'] : KUEHL.test(ort) ? ['kuehl', 'abend'] : ['gold', 'abend', ...(DRAUSSEN.test(ort) ? ['tag'] : [])]; stimmung = gemerkt[ort] = m[(m.indexOf(stimmung) + 1) % m.length]; lang0 = 0; } // zu lange dasselbe Licht: mit der Zwischenfrage wechselt es
    s.ort = ort; s.stimmung = stimmung; const text = s.woerter.map(w => w.wort).join(' ');
    const wahl = i >= plan.szenen.length - 3 && s.stimme !== 'frage' ? wahlAus(text) : null;
    if (['tafeln', 'liste'].includes(s.bild?.art) || !s.bild) s.bild = { art: 'figur', pose: 'zeigt', staerke: 2, person: plan.szenen.find(x => x.bild?.person)?.bild.person, ort }; // jede Szene zeigt jemanden
    if (!s.bild.person && s.bild.art === 'figur') s.bild = { art: 'icon', icon: '💬', icons: [], effekt: 'puls' };
    if (wahl) { const wo = x => (s.woerter.find(w => w.wort.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '') === x.split(/\s+/)[0].toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')) || s.woerter[0]).start; s.wahl = wahl; s.wahlStart = [wo(wahl[0]) - 0.05, Math.max(wo(wahl[1]), wo(wahl[0]) + 0.25) - 0.05]; const person = s.bild.person || plan.szenen.find(x => x.bild?.person)?.bild.person; if (person) s.bild = { art: 'figur', pose: 'denkt', staerke: 2, person, ort }; }
    s.shots = s.wahl ? ['wahl'] : waehleShots(s, i + plan.saat, davor); s.stoesse = s.woerter.filter((w, k) => w.betont && !s.woerter[k - 1]?.betont).map(w => w.start);
    // Lange Szenen bekommen einen Schnitt, am liebsten kurz vor dem betonten Wort
    const lang = s.ende - s.start, bei = s.stoesse.map(x => x - 0.05).find(x => x - s.start > 0.9 && s.ende - x > 0.8); s.schnitt = s.shots.length > 1 && lang > 1.8 ? bei ?? (lang > 2.3 ? s.start + lang * 0.52 : Infinity) : s.shots[0] === 'fest' && lang > 2.8 ? s.start + lang * 0.55 : Infinity;
    davor = (s.schnitt < Infinity ? s.shots[1] : s.shots[0]) || ''; s.raus = i % 3 === 2; s.schraeg = ['erschrickt', 'schreit', 'streitet', 'kaempft', 'rennt'].includes(s.bild.pose) ? (i % 2 ? 0.05 : -0.05) : 0;
    s.unter = untertitel(s.woerter);
  });
  return plan;
}
SHOT.wahl = { z: 1.75, kopf: 900, scharf: 0.1 };

// Harter Schnitt wie im Film. Nur wenn der Ort wechselt, reißt die Kamera herum.
export function zeichneComic(g, t, plan, bilder) {
  let nr = plan.szenen.findIndex(s => t < s.ende); if (nr < 0) nr = plan.szenen.length - 1; g.globalAlpha = 1;
  const naechste = nr + 1 < plan.szenen.length && plan.szenen[nr].ende - t < WISCH / 2 ? nr + 1 : 0, wechsel = naechste || (nr && t - plan.szenen[nr].start < WISCH / 2 ? nr : 0);
  if (!wechsel || !plan.szenen[wechsel].neuerOrt) { maleSzene(g, plan, nr, t, bilder); return; }
  A ||= flaeche(W, H); B ||= flaeche(W, H); const p = beide(klemm((t - plan.szenen[wechsel].start) / WISCH + 0.5)); maleSzene(A.getContext('2d'), plan, wechsel - 1, t, bilder); maleSzene(B.getContext('2d'), plan, wechsel, t, bilder);
  const n = 5, kraft = Math.sin(p * Math.PI) * 170; for (let i = 0; i < n; i++) { g.globalAlpha = 1 / (i + 1); const x = -W * p + (i / (n - 1) - 0.5) * kraft; g.drawImage(A, x, 0); g.drawImage(B, x + W, 0); if (x > 0) g.drawImage(B, x - W, 0); if (x < -W) g.drawImage(A, x + 2 * W, 0); } g.globalAlpha = 1;
}

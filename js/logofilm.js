// Logo-Film: ein kurzer Vorstellungsfilm für eine App, einen Laden oder eine Marke, etwa 8 bis 14 Sekunden, ganz ohne KI.
// logofilm/wissen.js versteht den Wunsch und schreibt den Text, hier entstehen Zeitplan, Ton und Selbstprüfung, jeder Look malt für sich.
import { KLANG } from './klangliste.js';
import { istLeer } from './videopruefung.js';
import { dinge } from './bildwoerter.js';
import { ladeDinge } from './ding3d.js';
import { W, H, klemm, flaeche, hex, rgb, kontrast, ladeSchriften, teile, lesezeit, logoArt, kachelfarbe, saatAus } from './logofilm/basis.js';
import { denkeLogofilm, bildZu, findeArt, LOOKNAMEN } from './logofilm/wissen.js';
import * as licht from './logofilm/licht.js';
import * as karten from './logofilm/karten.js';
import * as wucht from './logofilm/wucht.js';
import * as papier from './logofilm/papier.js';
import * as bunt from './logofilm/bunt.js';

const TON_RATE = 48000, LOOKS = { licht, karten, wucht, papier, bunt }, EINZELN = new Set(['wucht', 'bunt']); // EINZELN: immer nur ein Punkt im Bild, der braucht seine volle Lesezeit
export { LOOKNAMEN };
export const VORGABE = { name: 'Nip-Nap', endname: '', logo: null, farben: ['#00f2ff', '#ff0a50'], look: 'licht', dauer: 0,
  zeilen: ['Nip-Nap posts your content automatically, so you don’t have to.', 'It shares your stories, so your followers stay up to date.', 'It creates polls, so your followers can vote and join in.', 'It replies to comments, so nobody is left waiting.', 'It generates your videos, from the first idea to the final cut.', 'It plans your topics, so you always know what comes next.'],
  worte: ['Planning', 'Generating', 'Posting'], claim: 'It’s free', unter: 'Your social media agent' };

// ---------- Wunsch erkennen und verstehen
const VORN = String.raw`(?<!\p{L})`, HINTEN = String.raw`(?!\p{L})`, wort = x => new RegExp(`${VORN}(?:${x})${HINTEN}`, 'iu');
const KEIN_FILM = [new RegExp(`${VORN}(über|warum|wieso|weshalb|bedeutet)${HINTEN}[^.!?]*${VORN}logos?${HINTEN}`, 'iu'), /^\s*(vergiss|merk|warum|wieso|ich (mag|hasse)|was (ist|kostet))(?!\p{L})/iu]; // „Video über das Logo von Apple“ ist ein Erklärvideo
const LOGO_WORT = wort('(logo|vorstellungs|launch|intro|image|marken|werbe)[- ]?(film|video|clip|trailer|spot|intro)s?'), FILM = wort('videos?|film|clip|intro|trailer|teaser|spot'), LOGO = wort('(app-?)?logo'), EIGEN = wort('(über|für|von|zu|for|about) (unser|mein|my|our)\\p{L}* (\\p{L}+ )?(app|projekt|marke|firma|bot|laden|shop|spiel|restaurant|café|salon|studio|verein|kanal|brand|company|business|store|game|podcast)');
export const istLogofilm = t => !KEIN_FILM.some(r => r.test(t)) && (LOGO_WORT.test(t) || FILM.test(t) && (LOGO.test(t) || EIGEN.test(t)));
const ZULETZT = 'wva.logolook', letzterLook = () => { try { return localStorage.getItem(ZULETZT) || ''; } catch { return ''; } };
export function liesLogofilm(t, sprache = 'en') {
  const d = denkeLogofilm(t, { sprache, zuletzt: letzterLook() }); // „vorne steht NIP AI, am Ende Nip-Nap“: zwei Schreibweisen desselben Namens
  const zweiter = [...t.matchAll(/(?<![\p{L}-])([A-Z][a-z]+-[A-Z][a-z]+|[A-Z]{2,}(?: [A-Z]{2,})?)(?![\p{L}-])/gu)].map(m => m[1]).find(n => n !== d.name && !d.name.includes(n) && !d.ohneName && n.slice(0, 3).toLowerCase() === d.name.slice(0, 3).toLowerCase() && !/-(Video|Film|Clip|Logo|Farben|Trailer)$/.test(n));
  return { ...VORGABE, ...d, endname: zweiter || '' };
}

// Logo freistellen: Ein Screenshot oder ein Bild mit einfarbigem Rand wird zugeschnitten, der Hintergrund wird durchsichtig.
export async function machLogo(datei) {
  const bild = await createImageBitmap(datei), f = Math.min(1, 1200 / Math.max(bild.width, bild.height)), c = flaeche(Math.round(bild.width * f), Math.round(bild.height * f)), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bild, 0, 0, c.width, c.height);
  let { width: b, height: h } = c, d = g.getImageData(0, 0, b, h), p = d.data; const hell = i => Math.max(p[i], p[i + 1], p[i + 2]);
  let hat = false; for (let i = 3; i < p.length; i += 97 * 4) if (p[i] < 250) { hat = true; break; }
  if (!hat) { // Farbe in den Ecken der Mitte: Auf Schwarz zählt die Helligkeit als Deckkraft, auf jeder anderen Farbe der Abstand
    const probe = [[0.5, 0.08], [0.08, 0.5], [0.92, 0.5], [0.5, 0.92]].map(([x, y]) => 4 * (Math.floor(y * h) * b + Math.floor(x * b))), g0 = [0, 1, 2].map(k => probe.map(i => p[i + k]).sort((x, y) => x - y)[1]), schwarz = Math.max(...g0) < 40;
    // Weiße Ecken um ein schwarzes, rundes App-Symbol gehören nicht zum Logo: vom Rand her füllen
    if (schwarz) { const weg = new Uint8Array(b * h), stapel = []; for (let x = 0; x < b; x++) stapel.push(x, (h - 1) * b + x); for (let y = 0; y < h; y++) stapel.push(y * b, y * b + b - 1); while (stapel.length) { const i = stapel.pop(); if (weg[i] || hell(i * 4) < 60) continue; weg[i] = 1; const x = i % b; if (x) stapel.push(i - 1); if (x < b - 1) stapel.push(i + 1); if (i >= b) stapel.push(i - b); if (i < b * (h - 1)) stapel.push(i + b); } for (let i = 0; i < weg.length; i++) if (weg[i]) for (const n of [i, i - 1, i + 1, i - b, i + b, i - 2, i + 2, i - 2 * b, i + 2 * b]) if (n >= 0 && n < weg.length) p[n * 4] = p[n * 4 + 1] = p[n * 4 + 2] = 0; }
    for (let i = 0; i < p.length; i += 4) { const a = schwarz ? klemm((hell(i) - 14) / 231) : klemm((Math.hypot(p[i] - g0[0], p[i + 1] - g0[1], p[i + 2] - g0[2]) - 18) / 70); if (a > 0.02) for (let k = 0; k < 3; k++) p[i + k] = klemm((p[i + k] - g0[k] * (1 - a)) / a, 0, 255); p[i + 3] = a * 255; }
    g.putImageData(d, 0, 0);
  }
  // Auf einem Bildschirmfoto stehen auch Uhr, Akku und Knöpfe: nur das größte Stück zählt, dazu alles, was dicht daneben steht
  const k = Math.max(4, Math.round(Math.max(b, h) / 150)), kb = Math.ceil(b / k), kh = Math.ceil(h / k), voll = new Uint32Array(kb * kh), gesehen = new Uint8Array(kb * kh), stuecke = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (p[4 * (y * b + x) + 3] > 40) voll[Math.floor(y / k) * kb + Math.floor(x / k)]++;
  for (let i = 0; i < voll.length; i++) { if (!voll[i] || gesehen[i]) continue; const st = { n: 0, x0: kb, y0: kh, x1: 0, y1: 0 }, offen = [i]; gesehen[i] = 1; while (offen.length) { const q = offen.pop(), x = q % kb, y = Math.floor(q / kb); st.n += voll[q]; st.x0 = Math.min(st.x0, x); st.x1 = Math.max(st.x1, x); st.y0 = Math.min(st.y0, y); st.y1 = Math.max(st.y1, y); for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const u = x + dx, v = y + dy, n = v * kb + u; if (u >= 0 && v >= 0 && u < kb && v < kh && voll[n] && !gesehen[n]) { gesehen[n] = 1; offen.push(n); } } } stuecke.push(st); }
  const kern = stuecke.sort((x, y) => y.n - x.n).shift() || { x0: 0, y0: 0, x1: 0, y1: 0 }, nah = 0.16 * Math.max(kern.x1 - kern.x0, kern.y1 - kern.y0) + 1;
  for (let neu = true; neu;) { neu = false; for (const st of stuecke) if (!st.drin && st.n > 12 && Math.max(st.x0 - kern.x1, kern.x0 - st.x1) <= nah && Math.max(st.y0 - kern.y1, kern.y0 - st.y1) <= nah) { st.drin = neu = true; kern.x0 = Math.min(kern.x0, st.x0); kern.x1 = Math.max(kern.x1, st.x1); kern.y0 = Math.min(kern.y0, st.y0); kern.y1 = Math.max(kern.y1, st.y1); } }
  let x0 = b, y0 = h, x1 = 0, y1 = 0; for (let y = kern.y0 * k; y < Math.min(h, (kern.y1 + 1) * k); y++) for (let x = kern.x0 * k; x < Math.min(b, (kern.x1 + 1) * k); x++) if (p[4 * (y * b + x) + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 - x0 < 20 || y1 - y0 < 20) throw new Error('In dem Bild finde ich kein Logo. Nimm ein Bild mit einfarbigem Hintergrund.');
  const zb = x1 - x0 + 1, zh = y1 - y0 + 1, m = Math.min(1, 640 / Math.max(zb, zh)), z = flaeche(Math.round(zb * m), Math.round(zh * m)), zg = z.getContext('2d'); zg.imageSmoothingQuality = 'high'; zg.drawImage(c, x0, y0, zb, zh, 0, 0, z.width, z.height); return z.toDataURL('image/png');
}
// Zwei kräftige Farben aus dem Logo, damit der Film zur Marke passt. null, wenn das Logo nur schwarz, weiß oder grau ist.
export async function farbenAusLogo(url) {
  const i = new Image(); i.src = url; await i.decode(); const c = flaeche(64, 64), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, 64, 64); const d = g.getImageData(0, 0, 64, 64).data, topf = new Map(); let alle = 0;
  for (let k = 0; k < d.length; k += 4) { if (d[k + 3] < 160) continue; alle++; const [r, gr, b] = [d[k], d[k + 1], d[k + 2]], mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), s = mx ? (mx - mn) / mx : 0; if (s < 0.45 || mx < 70) continue; const w = mx === r ? ((gr - b) / (mx - mn) + 6) % 6 : mx === gr ? (b - r) / (mx - mn) + 2 : (r - gr) / (mx - mn) + 4, n = Math.floor(w * 4) % 24, x = topf.get(n) || [0, 0, 0, 0, w * 60]; x[0] += r * s; x[1] += gr * s; x[2] += b * s; x[3] += s; topf.set(n, x); }
  const l = [...topf.values()].filter(x => x[3] > alle * 0.015).sort((a, b) => b[3] - a[3]); if (!l.length) return null; const eins = l[0], zwei = l.find(x => { const w = Math.abs(x[4] - eins[4]); return Math.min(w, 360 - w) > 40; }), farbe = x => hex([x[0] / x[3], x[1] / x[3], x[2] / x[3]]); return [farbe(eins), zwei ? farbe(zwei) : null];
}

// ---------- Zeitplan: So lang, dass man alles lesen kann. Nennt der Nutzer eine Länge, gilt die, und der Bot sagt ehrlich, wenn es zu schnell wird.
function plane(plan) {
  const { s, look } = plan, n = s.worte.length, schluss = 0.3 + n * 0.6 + 0.75, fest = s.dauer || 0, punkte = s.zeilen.map(z => ({ ...teile(z, s.name), bild: bildZu(z) || dinge(z, 'en')[0]?.icon || dinge(z, 'de')[0]?.icon || '' })), hinweise = [];
  if (look === 'licht') { const zeichen = s.zeilen.join('').length, raus = 5.35 - 2.75, ende = fest ? Math.max(4.6, fest - schluss + 0.2) : 2.75 + klemm(zeichen / 60, raus, 5); plan.z = { ring: -0.3, auf: 0.06, los: 1.75, text: 2.75, ende, wort: ende + 0.29, je: 0.6, claim: ende + 0.6, unter: ende + 0.9 }; plan.dauer = Math.max(fest || 8, Math.ceil((ende + schluss - 0.25) * 2) / 2);
    if (zeichen / (ende - 2.75) > 75) hinweise.push(`Der Text ist nur ${(ende - 2.75).toFixed(1).replace('.', ',')} Sekunden zu sehen, ganz lesen kann ihn so niemand. Kürze ihn oder nimm eine längere Dauer.`); }
  else {
    const kurz = punkte.map(p => lesezeit(p.kurz)), lang = punkte.map(p => lesezeit(`${p.kurz} ${p.rest}`)), einzeln = EINZELN.has(look), summe = l => l.reduce((a, b) => a + b, 0) * (einzeln ? 1 : 0.8), start = 1.6;
    let zeit = fest ? Math.max(punkte.length * 0.5, fest - start - schluss - (einzeln ? 0 : 0.4)) : klemm(summe(einzeln ? kurz : lang), 3, 8); // Der graue Zusatz kommt nur dazu, wenn dafür Zeit ist
    if (summe(lang) > zeit * 1.35) { for (const p of punkte) p.rest = ''; if (!fest) zeit = klemm(summe(kurz) * 1.1, 3, zeit); } if (summe(kurz) > zeit * 1.35) hinweise.push('In der gewünschten Länge kann man die Punkte kaum lesen. Nimm weniger Punkte oder mehr Sekunden.');
    const l = punkte.map(p => lesezeit(`${p.kurz} ${p.rest}`)), alle = l.reduce((a, b) => a + b, 0), punkt = []; let t = start; for (const x of l) { punkt.push(t); t += x / alle * zeit; } const ende = t + (einzeln ? 0 : 0.4); plan.dauer = fest ? Math.max(fest, ende + schluss) : Math.max(7, ende + schluss);
    plan.z = { text: start, punkt, je: zeit / punkte.length, ende, worte: s.worte.map((_, i) => ende + 0.3 + i * 0.6), claim: ende + 0.62, unter: ende + 0.92 };
  }
  plan.punkte = punkte; plan.hinweise = hinweise;
}
export async function planeLogofilm(spez) {
  const s = { ...VORGABE, ...spez }, look = LOOKS[s.look] ? s.look : 'licht', L = LOOKS[look]; s.farben = s.farben.map(f => (/^#[0-9a-f]{6}$/i.test(f) ? f : '#00f2ff')); await ladeSchriften(L.schriften);
  let logo = null; if (s.logo) { const i = new Image(); i.src = s.logo; await i.decode(); logo = i; } const art = logo ? logoArt(logo) : { hell: 0, dunkel: 0 };
  const plan = { stil: 'logofilm', bps: 60, rate: 12e6, szenen: [], s, look, logo, art, kachel: kachelfarbe(art), endname: s.endname || s.name, saat: s.saat ?? saatAus(s.name) }; plane(plan); L.vorbereiten?.(plan); L.plane(plan); if (L.bilder) await ladeDinge(L.bilder(plan)); return plan;
}
export function zeichneLogofilm(g, t, plan) { g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.shadowColor = 'transparent'; g.save(); LOOKS[plan.look].zeichne(g, t, plan); g.restore(); }

// Der Bot schaut seinen Film an, bevor er ihn baut: leere Bilder, Stillstand, winzige Schrift. Gibt Sätze für den Nutzer zurück und ob der Look taugt.
export function pruefeLogofilm(plan) {
  const voll = flaeche(W, H), g = voll.getContext('2d', { alpha: false }), klein = flaeche(90, 160), k = klein.getContext('2d', { willReadFrequently: true }), bilder = [], { z, dauer } = plan;
  for (const t of [1.3, (z.text + z.ende) / 2, z.ende - 0.3, dauer - 0.9, dauer - 0.05]) { zeichneLogofilm(g, t, plan); k.drawImage(voll, 0, 0, 90, 160); const d = k.getImageData(0, 0, 90, 160).data, hell = []; for (let i = 0; i < d.length; i += 4) hell.push(d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11); bilder.push({ t, hell }); }
  const leer = bilder.filter(b => istLeer(b.hell)), worte = [...plan.hinweise]; const kleinste = Math.min(...[...(plan.karten || []).map(p => p.titel.gr * (plan.mass || 1)), ...(plan.zeilen || []).map(p => p.t?.gr || plan.zg), ...(plan.tafeln || []).map(p => (p.gross || p.t).gr)]);
  if (kleinste < 40) worte.push('Die Schrift im Mittelteil wird auf dem Handy klein. Weniger oder kürzere Zeilen sehen besser aus.');
  if (!plan.logo) worte.push('Es ist kein Logo dabei, darum steht nur der Name da.'); if (kontrast(...plan.s.farben) < 1.25 && rgb(plan.s.farben[0]).every((v, i) => Math.abs(v - rgb(plan.s.farben[1])[i]) < 60)) worte.push('Deine zwei Farben sind fast gleich, dadurch wirkt der Film flach.');
  return { gut: !leer.length, leer: leer.map(b => b.t), hinweise: worte };
}
export const andererLook = look => Object.keys(LOOKS)[(Object.keys(LOOKS).indexOf(look) + 1) % 5];
export const merkeLook = look => { try { localStorage.setItem(ZULETZT, look); } catch { /* ohne Speicher wechselt der Look eben nicht */ } };

// ---------- Ton: keine Stimme, keine Musik, nur leise Bewegungsgeräusche
export async function mischeLogofilm(plan) {
  const k = new OfflineAudioContext(2, Math.ceil(plan.dauer * TON_RATE), TON_RATE), ziel = k.createGain(); ziel.gain.value = 1.3; ziel.connect(k.destination);
  const liste = LOOKS[plan.look].toene(plan);
  const puffer = new Map(); await Promise.all([...new Set(liste.map(l => l[0]))].map(async n => { try { const r = await fetch(new URL(`./lib/klang1/${n}.mp3`, import.meta.url)); if (r.ok) puffer.set(n, await k.decodeAudioData(await r.arrayBuffer())); } catch { /* dann ohne dieses Geräusch */ } }));
  for (const [n, t, laut, seite = 0] of liste) { const p = puffer.get(n); if (!p) continue; const vor = KLANG[n]?.[1] || 0, ab = Math.max(0, t - vor), q = k.createBufferSource(), l = k.createGain(), pan = k.createStereoPanner(), ende = Math.min(plan.dauer, ab + p.duration); q.buffer = p; pan.pan.value = klemm(seite * 0.5, -0.6, 0.6); l.gain.setValueAtTime(laut, ab); l.gain.setValueAtTime(laut, Math.max(ab, ende - 0.15)); l.gain.linearRampToValueAtTime(0.0001, ende); q.connect(l).connect(pan).connect(ziel); q.start(ab, Math.max(0, vor - t)); q.stop(ende); }
  return k.startRendering();
}

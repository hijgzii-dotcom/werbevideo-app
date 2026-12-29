// Studio-Werbung: aus Produkt und Ablauf wird ein Plan, den mal.js zeichnet. Dazu Selbstprüfung und Ton. Ganz ohne KI und auf dem Gerät.
import { W, H, klemm, rgb, kontrast, helligkeit, heller, flaeche, ladeSchriften, logoArt } from '../logofilm/basis.js';
import { ladeLinien } from '../linienbild.js';
import { KLANG } from '../klangliste.js';
import { istLeer } from '../videopruefung.js';
import { farbenAusLogo } from '../logofilm.js';
import { lege, zeichneStudio, maleSzene, toene, liesText } from './mal.js';
import { STUDIO } from './ablauf.js';

const TON_RATE = 48000;
export const FORMEN = { zahl: 'Große Zahl', satz: 'Nur Schrift', wucht: 'Riesige Wörter', geraet: 'Gerät mit Logo', foto: 'Logo oder Produktbild groß', welle: 'Tonwelle', balken: 'Säulen', blase: 'Getippte Nachricht', symbol: 'Zeichen (Umriss)', symbolan: 'Zeichen (in Farbe)', platte: 'Kleines und großes Gerät', druck: 'Wächst Schicht für Schicht', bilder: 'Bildfolge', code: 'Code-Fenster', schnitt: 'Schnittfenster', liste: 'Liste mit Haken', frage: 'Frage mit Antworten', kommentar: 'Kommentar und Marke' };
// So lange braucht eine Szene mindestens, damit man sie lesen kann. Die Wörter kommen nacheinander, darum reicht wenig
const mindest = s => { const n = liesText(s.text).flat().length, d = s.daten || {}; return s.form === 'kommentar' ? 2.8 : s.form === 'frage' ? 1.2 + n * 0.12 + (d.chips?.length || 0) * 0.13 : s.form === 'symbolan' ? 0.8 : s.form === 'platte' ? 1.6 + n * 0.09 : s.form === 'liste' ? 0.8 + (d.zeilen?.length || 0) * 0.28 : s.form === 'zahl' ? 1.05 : 0.38 + n * 0.17 + (s.form === 'geraet' ? 0.6 : s.form === 'wucht' ? 0.3 : 0); };
const akzentAus = (farben, logoFarben) => [...(farben || []), ...(logoFarben || [])].find(f => /^#[0-9a-f]{6}$/i.test(f) && Math.max(...rgb(f)) > 90 && Math.max(...rgb(f)) - Math.min(...rgb(f)) > 50) || '#ffc400';

export async function planeStudio(spez) {
  const s = { tempo: 1, farben: [], claim: '', ...spez }; await ladeSchriften(['LfApp']); let logo = null, lf = null; if (s.logo) { const i = new Image(); i.src = s.logo; await i.decode(); logo = i; if (!s.farben?.length) lf = await farbenAusLogo(s.logo).catch(() => null); }
  const akzent = akzentAus(s.farben, lf), zweite = [...(s.farben || []).slice(1), ...(lf || [])].find(f => f && Math.hypot(...rgb(f).map((v, i) => v - rgb(akzent)[i])) > 110) || heller(akzent, 0.5), plan = { stil: 'studio', zweite, bps: 60, rate: 12e6, s, name: s.name || 'Name', claim: s.claim, logo, art: logo ? logoArt(logo) : { hell: 0, dunkel: 0 }, akzent, akzentHell: helligkeit(akzent) < 0.18 ? heller(akzent, 0.4) : akzent, hinweise: [] };
  let t = 0; plan.szenen = s.szenen.filter(x => liesText(x.text).length || x.form === 'kommentar').map(x => { const dauer = Math.max((x.dauer || 1.5) / s.tempo, mindest(x) / Math.min(1.25, Math.max(1, s.tempo))), r = { ...x, daten: { ...x.daten }, von: +t.toFixed(3), dauer: +dauer.toFixed(3) }; t += r.dauer; return r; });
  if (!plan.szenen.length) throw new Error('Es ist keine Szene mit Text übrig.'); plan.szenen.forEach((x, i) => { lege(x); if (x.form === 'symbolan' && plan.szenen[i - 1]?.form === 'symbol') x.zeilen.forEach(z => z.w.forEach(w => { w.von = Math.max(x.von, w.von - 0.02); })); }); plan.dauer = t;
  await ladeLinien(['❤️', ...plan.szenen.flatMap(x => [x.daten.bild, x.daten.klein, x.daten.gross])].filter(e => e && !/^[a-z]+$/.test(e)));
  return plan;
}

// Der Bot sieht sich jede Szene an, bevor er baut: leer, zu klein, zu schnell, über den Rand?
export function pruefeStudio(plan) {
  const voll = flaeche(W, H), g = voll.getContext('2d', { alpha: false }), klein = flaeche(90, 160), k = klein.getContext('2d', { willReadFrequently: true }), leer = [], hinweise = [];
  plan.szenen.forEach((s, i) => { g.setTransform(1, 0, 0, 1, 0, 0); maleSzene(g, s, s.von + s.dauer - 0.06, plan); k.drawImage(voll, 0, 0, 90, 160); const d = k.getImageData(0, 0, 90, 160).data, hell = []; for (let j = 0; j < d.length; j += 4) hell.push(d[j] * 0.3 + d[j + 1] * 0.59 + d[j + 2] * 0.11); if (istLeer(hell)) leer.push(i + 1);
    if (s.zeilen.some(z => z.b > 1040)) hinweise.push(`Szene ${i + 1}: Ein Wort ist zu lang für das Bild.`); else if (s.kleinste < 58 || s.zeilen.length > 5) hinweise.push(`Szene ${i + 1} hat zu viel Text, die Schrift wird klein. Kürze sie.`); if (s.fertig > s.von + s.dauer + 0.05) hinweise.push(`Szene ${i + 1} ist zu kurz für ihren Text.`); });
  if (!plan.logo) hinweise.push('Es fehlt dein Logo. Der erste Buchstabe des Namens steht dafür da, das sieht nach Platzhalter aus.'); if (plan.dauer > 34) hinweise.push(`${Math.round(plan.dauer)} Sekunden sind lang für diese Machart. Unter 25 schauen mehr Leute bis zum Ende.`); if (!plan.szenen.some(s => s.form === 'geraet' || s.form === 'foto' || liesText(s.text).flat().some(w => w.wort.toLowerCase().includes(plan.name.toLowerCase().split(' ')[0])))) hinweise.push('Der Name kommt erst ganz am Ende vor.');
  if (kontrast(plan.akzent, '#f3f3f5') < 1.15) hinweise.push('Deine Farbe geht auf dem hellen Grund fast unter.'); return { gut: !leer.length, leer, hinweise };
}
export async function mischeStudio(plan) { // keine Stimme und keine Musik, nur leise Geräusche zu den Bewegungen
  const k = new OfflineAudioContext(2, Math.ceil(plan.dauer * TON_RATE), TON_RATE), ziel = k.createGain(); ziel.gain.value = 1.5; ziel.connect(k.destination); const liste = toene(plan), puffer = new Map();
  await Promise.all([...new Set(liste.map(l => l[0]))].map(async n => { try { const r = await fetch(new URL(`../lib/klang1/${n}.mp3`, import.meta.url)); if (r.ok) puffer.set(n, await k.decodeAudioData(await r.arrayBuffer())); } catch { /* dann ohne dieses Geräusch */ } }));
  for (const [n, t, laut] of liste) { const p = puffer.get(n); if (!p || t >= plan.dauer) continue; const s = plan.szenen.findLast(x => t >= x.von - 0.01), vor = KLANG[n]?.[1] || 0, ab = Math.max(0, t - vor), ende = Math.min(plan.dauer, ab + p.duration, (s ? s.von + s.dauer : plan.dauer) + 0.25), q = k.createBufferSource(), l = k.createGain(); if (ende - ab < 0.02) continue; q.buffer = p; l.gain.setValueAtTime(laut, ab); l.gain.setValueAtTime(laut, Math.max(ab, ende - 0.12)); l.gain.linearRampToValueAtTime(0.0001, ende); q.connect(l).connect(ziel); q.start(ab, Math.max(0, vor - t)); q.stop(ende); }
  return k.startRendering();
}
export { zeichneStudio, STUDIO, klemm };

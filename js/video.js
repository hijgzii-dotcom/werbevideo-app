// Baut aus dem Drehbuch das fertige Video: Stimme, Musik, Bilder, MP4. Alles auf dem Gerät, nichts wird hochgeladen.
import { lokalSchliessen } from './lokal.js';
import { sprich, stimmeSchliessen, saetzeAus } from './stimme.js';
import { sprechbar } from './skript.js';
import { sprichGoogle } from './googlestimme.js';
import { sprichHauptstimme } from './hauptstimmen.js';
import { tonAusDatei } from './eigenerton.js';
import { zerlege, saetzeVon, gewicht } from './sprechtext.js';
import { gestalte, zeichnePower, ladePower, ladeSchriftPower } from './power.js';
import { gestalteTypo, zeichneTypo, ladeSchriftTypo } from './typo.js';
import { gestalteComic, zeichneComic } from './comic.js';
import { gestalteComic3d, zeichneComic3d, ladeComic3d, ladeSchriftComic3d } from './comic3d.js';
import { gestalteChronik, zeichneChronik, ladeChronik, ladeSchriftChronik } from './chronik.js';
import { gestalteFarbrausch, zeichneFarbrausch, ladeFarbrausch } from './farbrausch.js';
import { gestalteWucht, zeichneWucht, ladeWucht, ladeSchriftWucht } from './wucht.js';
import { gestalteKugel, zeichneKugel, ladeKugel, ladeSchriftKugel } from './kugel.js';
import { gestalteSchritte, zeichneSchritte, ladeSchritte } from './schritte.js';
import { gestaltePov, zeichnePov, ladePov } from './pov.js';
import { gestalteStrich, zeichneStrich, ladeStrich } from './strich.js';
import { gestalteBuehne, zeichneBuehne, ladeBuehne, kannBuehne } from './buehne.js';
import { gestalteLeucht, zeichneLeucht, ladeLeucht } from './leucht.js';
import { gestalteNeon, zeichneNeon, ladeNeon } from './neon.js';
import { verfilme } from './film/drehbuch.js';
import { gestalteFilm, zeichneFilm, ladeFilm, ladeSchriftFilm } from './film/film.js';
import { gestalteWelt, zeichneWelt, ladeWelt, ladeSchriftWelt } from './film3d/film3d.js';
import { gestalteEcht, zeichneEcht, ladeEcht, ladeSchriftEcht } from './echt/echt.js';
import { gestalteSchlicht, zeichneSchlicht, ladeSchlicht } from './schlicht.js';
import { planeEffekte, legeEffekte, mehrZeit, setzeWisch, effektFuer } from './effektwahl.js';
import { ladeEffekte } from './effekte.js';
import { mitSinn, mitRegieNetz } from './sinn.js';
import { pruefeBilder } from './film/bildpruefer.js';
import { planeStudio, zeichneWerbung, mischeStudio, pruefeStudio } from './studio/studio.js';
import { planeLogofilm, zeichneLogofilm, mischeLogofilm, pruefeLogofilm, andererLook } from './logofilm.js';
import { mischePower, EIGENER_TAKT } from './powerton.js';
import { TON, STUMM_RATE, stummeSaetze } from './tonwahl.js';
import { legeAuf } from './takt.js';
import { W, H, LOOKS, zeichne, ladeBilder, ladeSchrift, untertitelGruppen, saatAus } from './szenen.js';

const BPS = 30, TON_RATE = 48000, VORLAUF = 0.15, SATZ_PAUSE = 0.12, SZENEN_PAUSE = 0.24, NACHLAUF = 1.1, PAUSE_POWER = 0.26;
// Die Stile im Takt: gestalte = Szenen aufteilen, zeichne = ein Bild malen, schrift und bilder = was vorher geladen wird
export const SONDER = ['pixel', 'comic', 'kreide', 'bauplan', 'papier', 'holz', 'stumm', 'nacht', 'schatten', 'tafel', 'heft', 'buch', 'anime', 'vektor', 'grunge'].map(n => `film-${n}`); // nur manchmal, siehe stilwahl.js
export const SONDER3D = ['knete', 'filz', 'origami', 'karton', 'neonwelt', 'konsole'].map(n => `welt-${n}`);
const STILE = {
  comic: { gestalte: gestalteComic3d, zeichne: zeichneComic3d, schrift: ladeSchriftComic3d, bilder: ladeComic3d },
  comic2d: { gestalte: gestalteComic, zeichne: zeichneComic, schrift: ladeSchriftPower, bilder: p => ladePower(p.szenen) }, // nur für Geräte ohne 3D-Grafik
  power: { gestalte, zeichne: zeichnePower, schrift: ladeSchriftPower, bilder: p => ladePower(p.szenen) },
  typo: { gestalte: gestalteTypo, zeichne: zeichneTypo, schrift: ladeSchriftTypo, bilder: p => ladePower(p.szenen.map(s => ({ bild: { icons: s.zeichen } }))) },
  chronik: { gestalte: gestalteChronik, zeichne: zeichneChronik, schrift: ladeSchriftChronik, bilder: ladeChronik },
  farbrausch: { gestalte: gestalteFarbrausch, zeichne: zeichneFarbrausch, schrift: ladeSchrift, bilder: ladeFarbrausch },
  schritte: { gestalte: gestalteSchritte, zeichne: zeichneSchritte, schrift: ladeSchrift, bilder: ladeSchritte },
  wucht: { gestalte: gestalteWucht, zeichne: zeichneWucht, schrift: stil => Promise.all([ladeSchrift(stil), ladeSchriftWucht()]), bilder: ladeWucht },
  kugel: { gestalte: gestalteKugel, zeichne: zeichneKugel, schrift: stil => Promise.all([ladeSchrift(stil), ladeSchriftKugel()]), bilder: ladeKugel },
  pov: { gestalte: gestaltePov, zeichne: zeichnePov, schrift: ladeSchrift, bilder: ladePov },
  strich: { gestalte: gestalteStrich, zeichne: zeichneStrich, schrift: ladeSchrift, bilder: ladeStrich },
  buehne: { gestalte: gestalteBuehne, zeichne: zeichneBuehne, schrift: ladeSchrift, bilder: ladeBuehne },
  leucht: { gestalte: gestalteLeucht, zeichne: zeichneLeucht, schrift: ladeSchrift, bilder: ladeLeucht },
  neon: { gestalte: gestalteNeon, zeichne: zeichneNeon, schrift: ladeSchrift, bilder: ladeNeon },
  echt: { gestalte: gestalteEcht, zeichne: zeichneEcht, schrift: ladeSchriftEcht, bilder: ladeEcht }, // echte Dinge in 3D, Schichten, Querschnitte
  schlicht: { gestalte: gestalteSchlicht, zeichne: zeichneSchlicht, schrift: ladeSchrift, bilder: ladeSchlicht },
  ...Object.fromEntries(['film-flach', 'film-bunt', 'film-dunkel', ...SONDER].map(n => [n, { gestalte: gestalteFilm, zeichne: zeichneFilm, schrift: ladeSchriftFilm, bilder: ladeFilm }])), // Hauptstil 2: Geschichten mit Figuren
  ...Object.fromEntries(['welt-klotz', 'welt-wuerfel', 'welt-lowpoly', 'welt-rund', 'welt-papp', ...SONDER3D].map(n => [n, { gestalte: gestalteWelt, zeichne: zeichneWelt, schrift: ladeSchriftWelt, bilder: ladeWelt }])), // dieselben Geschichten in gebauten 3D-Welten
};
const MIT_EFFEKTEN = new Set(['neon', 'farbrausch', 'strich', 'schlicht', 'leucht', 'schritte', 'wucht', 'kugel']), MIT_SINN = new Set([...MIT_EFFEKTEN, 'echt']), ERSTE = new Set(['raum', 'licht', 'wisch']); // ERSTE = Effekte, die schon vor dem Zeitplan feststehen
const OHNE_3D = { echt: 'neon', buehne: 'neon', pov: 'comic2d', comic: 'comic2d', 'welt-klotz': 'film-bunt', 'welt-wuerfel': 'film-flach', 'welt-lowpoly': 'film-flach', 'welt-knete': 'film-papier', 'welt-rund': 'film-flach', 'welt-papp': 'film-flach', 'welt-filz': 'film-papier', 'welt-origami': 'film-papier', 'welt-karton': 'film-papier', 'welt-neonwelt': 'film-nacht', 'welt-konsole': 'film-pixel' }; // so sieht es ohne 3D-Grafik am ähnlichsten aus
export const imTakt = stil => stil in STILE; // diese Stile haben Betonung, Beat und Schnitte auf dem Takt
const lade = () => import('./lib/mediabunny.min.mjs');

// ---------- Zeitplan
// Wo beginnt und endet die Stimme wirklich (ohne die Stille am Rand)?
function sprechbereich(ton, rate) {
  let a = 0, b = ton.length - 1; while (a < b && Math.abs(ton[a]) < 0.012) a++; while (b > a && Math.abs(ton[b]) < 0.012) b--;
  return [a / rate, (b + 1) / rate];
}

export function baueZeitplan(skript, saetzeJeSzene, ton, rate) {
  let t = VORLAUF, nr = 0; const szenen = [], stuecke = [], woerter = [];
  skript.szenen.forEach((s, i) => {
    const start = i ? t : 0;
    for (const satz of saetzeJeSzene[i]) {
      const x = ton[nr++], [a, b] = sprechbereich(x, rate), ws = satz.split(' '), summe = ws.reduce((n, w) => n + gewicht(w), 0);
      stuecke.push({ ton: x, zeit: t }); let p = t + a;
      for (const w of ws) { const d = (b - a) * gewicht(w) / summe; woerter.push({ wort: w, start: p, ende: p + d }); p += d; }
      t += x.length / rate + SATZ_PAUSE;
    }
    t += SZENEN_PAUSE; szenen.push({ ...s, sprache: skript.sprache, start, ende: t });
  });
  const dauer = Math.ceil((t + NACHLAUF) * BPS) / BPS; szenen.at(-1).ende = dauer;
  const saat = saatAus(skript.thema + (skript.variante || 0));
  return { szenen, stuecke, gruppen: untertitelGruppen(woerter), dauer, saat, look: LOOKS[saat % LOOKS.length] };
}

// Zeitplan für den Stil „Power": jedes Wort bekommt seinen Moment, dazu die Lautstärke der Stimme für jedes Bild.
// musik: { song, takt, einbauen } oder nichts. Alle Schnitte liegen auf dem Takt, der Drop auf einer Antwort.
export function bauePowerplan(skript, ton, rate, laute = [], musik = null) {
  const saat = saatAus(skript.thema + (skript.variante || 0)), LANG = 180;
  const lege = ab => (musik ? legeAuf(musik.takt, musik.song.duration, ab, LANG) : EIGENER_TAKT(saat, LANG));
  // Welcher Satz welchen Effekt bekommt, steht vor dem Zeitplan fest: Manche brauchen etwas mehr Zeit zum Lesen
  // Wird dasselbe Video noch einmal gebaut, bleibt die Wahl gleich (skript.effekte)
  const fest = skript.effekte?.fuer === effektFuer(skript) ? skript.effekte.liste : null, effekte = !MIT_EFFEKTEN.has(skript.stil) ? null : fest ? fest.map(e => (ERSTE.has(e) ? e : null)) : planeEffekte(skript, saat);
  let takt = lege(0), plan = legeSzenen(skript, ton, rate, laute, takt, effekte);
  // Die stärkste Stelle gehört auf eine Szene im ersten Drittel, am besten auf die Antwort nach einem Zwischenruf.
  const ziele = plan.szenen.map((s, i) => ({ i, start: s.start, wert: -Math.abs(s.start / plan.dauer - 0.3) + (plan.szenen[i - 1]?.stimme === 'frage' ? 0.2 : 0) })).filter(z => z.start > 3 && z.start < plan.dauer * 0.6).sort((a, b) => b.wert - a.wert);
  if (musik?.takt.drop != null && musik.einbauen) {
    const ziel = ziele.find(z => z.start <= musik.takt.drop + 0.05);
    for (let k = 0; ziel && k < 3; k++) { takt = lege(Math.max(0, musik.takt.drop - plan.szenen[ziel.i].start)); plan = legeSzenen(skript, ton, rate, laute, takt, effekte); }
  }
  if (takt.drop > plan.dauer - 2 || !musik) takt.drop = null; // ohne Musik gibt es keinen Drop
  const puls = new Float32Array(plan.huelle.length); let j = -1;
  for (let i = 0; i < puls.length; i++) { const t = (i + 0.5) / BPS; while (takt.schlaege[j + 1] <= t) j++; if (j >= 0 && musik) puls[i] = takt.staerke[j] * Math.exp(-(t - takt.schlaege[j]) / 0.12); }
  effekte?.forEach((e, i) => { if (e === 'wisch') setzeWisch(plan.szenen[i]); });
  const fertig = (STILE[skript.stil] || STILE.power).gestalte({ stil: imTakt(skript.stil) ? skript.stil : 'power', thema: skript.thema, figuren: skript.figuren, stumm: !TON.stimme, ...plan, saat, takt, puls, drop: takt.drop, musik: musik && { ...musik, teile: takt.teile } });
  return effekte ? legeEffekte(fertig, effekte, fest) : fertig;
}
// Schnitte dürfen auch auf halben Schlägen liegen, sonst entstehen zu lange Pausen.
function aufTakt(t, { schlaege }) {
  let i = schlaege.findIndex(s => s >= t - 0.04); if (i <= 0) return t;
  const halb = (schlaege[i - 1] + schlaege[i]) / 2; return halb >= t - 0.04 ? halb : schlaege[i];
}
function legeSzenen(skript, ton, rate, laute, takt, effekte = null) {
  let t = VORLAUF, nr = 0; const szenen = [], stuecke = [];
  skript.szenen.forEach((s, i) => {
    const start = i ? t - 0.1 : 0, woerter = zerlege(s.text), anzahl = woerter.at(-1).satz + 1;
    for (let k = 0; k < anzahl; k++) {
      const x = s.stimme === 'frage' ? hoeher(ton[nr], 1.17) : ton[nr], [a, b] = sprechbereich(x, rate), ws = woerter.filter(w => w.satz === k), n = laute[nr]?.length === ws.length ? laute[nr] : ws.map(w => gewicht(w.wort)), summe = n.reduce((p, q) => p + q, 0);
      stuecke.push({ ton: x, zeit: t - a, von: t, bis: t + b - a, stimme: s.stimme }); let p = 0;
      ws.forEach((w, j) => { w.start = t + (j ? leiseStelle(x, rate, a + (b - a) * p / summe) - a : 0); p += n[j]; });
      t += b - a + (k < anzahl - 1 ? 0.16 : 0); nr++;
    }
    t += effekte?.[i] ? mehrZeit(effekte[i]) : 0; t += i < skript.szenen.length - 1 ? aufTakt(t + PAUSE_POWER - 0.16, takt) - t + 0.1 : PAUSE_POWER; szenen.push({ ...s, bild: s.bild && { ...s.bild, sprache: skript.sprache }, woerter, start, ende: t - 0.1 });
  });
  const dauer = Math.ceil((t + 0.9) * BPS) / BPS, huelle = new Float32Array(Math.ceil(dauer * BPS) + 1); szenen.at(-1).ende = dauer;
  if (TON.stimme) for (const s of stuecke) {
    const w = rate / BPS, werte = Array.from({ length: Math.floor(s.ton.length / w) }, (_, i) => { let q = 0; for (let j = Math.floor(i * w); j < (i + 1) * w; j++) q += (s.ton[j] || 0) ** 2; return Math.sqrt(q / w); }), max = Math.max(0.01, ...werte);
    werte.forEach((v, i) => { const j = Math.round(s.zeit * BPS) + i; if (j >= 0 && j < huelle.length) huelle[j] = Math.max(huelle[j], v / max); });
  }
  return { szenen, stuecke, huelle, dauer };
}
// Der Zuschauer im Video klingt heller und schneller als der Sprecher. So hört man zwei Personen, auch wenn nur eine Stimme spricht.
function hoeher(ton, faktor) {
  const neu = new Float32Array(Math.floor(ton.length / faktor));
  for (let i = 0; i < neu.length; i++) { const p = i * faktor, j = Math.floor(p), r = p - j; neu[i] = ton[j] * (1 - r) + (ton[j + 1] ?? 0) * r; }
  return neu;
}
// Wortgrenze auf die leiseste Stelle in der Nähe schieben
function leiseStelle(ton, rate, zeit) {
  let beste = zeit, min = Infinity; const w = Math.round(rate * 0.012);
  for (let d = -0.07; d <= 0.07; d += 0.01) { const a = Math.max(0, Math.round((zeit + d) * rate)); let q = 0; for (let i = a; i < a + w && i < ton.length; i++) q += ton[i] ** 2; q *= 1 + Math.abs(d) * 6; if (q < min) { min = q; beste = zeit + d; } }
  return beste;
}

// ---------- Ton: Stimme plus leise, selbst erzeugte Musik (dadurch gibt es keine fremden Rechte)
const AKKORDE = [[[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]], [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], [[62, 65, 69], [58, 62, 65], [53, 57, 60], [60, 64, 67]]];
const hz = n => 440 * 2 ** ((n - 69) / 12);

export async function mischeTon(plan, rate) {
  const k = new OfflineAudioContext(2, Math.ceil(plan.dauer * TON_RATE), TON_RATE);
  const ausgang = k.createDynamicsCompressor(); ausgang.threshold.value = -10; ausgang.ratio.value = 6; ausgang.attack.value = 0.003; ausgang.release.value = 0.15; ausgang.connect(k.destination);
  let spitze = 0.05; for (const s of plan.stuecke) for (let i = 0; i < s.ton.length; i += 4) spitze = Math.max(spitze, Math.abs(s.ton[i]));
  const stimme = k.createGain(); stimme.gain.value = 0.95 / spitze; stimme.connect(ausgang);
  if (TON.stimme) for (const s of plan.stuecke) { const b = k.createBuffer(1, s.ton.length, rate); b.copyToChannel(s.ton, 0); const q = k.createBufferSource(); q.buffer = b; q.connect(stimme); q.start(s.zeit); }

  const musik = k.createGain(); musik.gain.setValueAtTime(0.0001, 0); musik.gain.linearRampToValueAtTime(0.16, 0.6); musik.gain.setValueAtTime(0.16, plan.dauer - 1); musik.gain.linearRampToValueAtTime(0.0001, plan.dauer); musik.connect(ausgang);
  const ton = (f, t, d, art, laut, ziel = musik) => { const o = k.createOscillator(), g = k.createGain(); o.type = art; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(ziel); o.start(t); o.stop(t + d + 0.02); };
  const folge = AKKORDE[plan.saat % AKKORDE.length], schlag = 60 / (96 + plan.saat % 17);
  if (TON.musik) for (let t = 0, n = 0; t < plan.dauer - 0.3; t += schlag / 2, n++) {
    const akkord = folge[Math.floor(n / 8) % 4];
    ton(hz(akkord[[0, 1, 2, 1, 2, 0, 1, 2][n % 8]] + 12), t, 0.42, 'triangle', 0.32);
    if (n % 8 === 0) for (const x of akkord) ton(hz(x), t, schlag * 4, 'sine', 0.22);
    if (n % 2 === 0) { // weicher Bassschlag
      const o = k.createOscillator(), g = k.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g).connect(musik); o.start(t); o.stop(t + 0.25);
    }
  }
  // Wischgeräusch bei jedem Szenenwechsel
  const rausch = k.createBuffer(1, TON_RATE / 2, TON_RATE), d = rausch.getChannelData(0); for (let i = 0, z = plan.saat || 1; i < d.length; i++) { z = (z * 16807) % 2147483647; d[i] = z / 1073741823 - 1; }
  for (const s of plan.szenen.slice(1)) {
    const q = k.createBufferSource(), f = k.createBiquadFilter(), g = k.createGain(), t = Math.max(0, s.start - 0.08); q.buffer = rausch; f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(3800, t + 0.3); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.13, t + 0.14); g.gain.linearRampToValueAtTime(0.0001, t + 0.36);
    q.connect(f).connect(g).connect(ausgang); q.start(t); q.stop(t + 0.4);
  }
  return k.startRendering();
}

function stueck(puffer, von, bis) {
  const a = Math.round(von * puffer.sampleRate), n = Math.min(puffer.length, Math.round(bis * puffer.sampleRate)) - a; if (n <= 0) return null;
  const b = new AudioBuffer({ length: n, numberOfChannels: puffer.numberOfChannels, sampleRate: puffer.sampleRate });
  for (let c = 0; c < puffer.numberOfChannels; c++) b.copyToChannel(puffer.getChannelData(c).subarray(a, a + n), c);
  return b;
}

// ---------- MP4
// Erst Full HD, dann kleiner: nicht jedes Handy kann große Videos bauen.
async function waehleFormat(mb) {
  for (const [codec, faktor, bitrate] of [['avc', 1, 7e6], ['avc', 2 / 3, 4e6], ['vp9', 2 / 3, 4e6]])
    if (await mb.canEncodeVideo(codec, { width: W * faktor, height: H * faktor, bitrate }).catch(() => false)) return { codec, faktor, bitrate };
  throw new Error('Dieser Browser kann keine Videos bauen. Bitte nimm Chrome in der neuesten Version.');
}

// Freie Musik ist kostenlos, solange der Musiker genannt wird. Falls der Nutzer die Zeile im Beitrag vergisst, steht der Name klein in den letzten Sekunden im Bild.
function zeigeNennung(g, text, sicht, stil) {
  const y = ['neon', 'farbrausch'].includes(stil) ? 1720 : 1545; // diese zwei Stile haben ihren Satz weiter unten
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0); g.globalAlpha = sicht * 0.85; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.font = '500 25px system-ui,"Segoe UI",Roboto,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const b = Math.min(W - 80, g.measureText(text).width + 36); g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.roundRect(W / 2 - b / 2, y - 22, b, 44, 22); g.fill(); g.globalAlpha = sicht; g.fillStyle = '#fff'; g.fillText(text, W / 2, y + 1, W - 116); g.restore();
}
async function baueMp4(plan, bilder, ton, melde, abbruch) {
  const bps = plan.bps || BPS, mb = await lade(), { codec, faktor, bitrate } = await waehleFormat(mb);
  if (!await mb.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: TON_RATE, bitrate: 128000 }).catch(() => false)) (await import('./lib/mediabunny-aac-encoder.min.mjs')).registerAacEncoder();
  const flaeche = document.createElement('canvas'); flaeche.width = W * faktor; flaeche.height = H * faktor;
  const g = flaeche.getContext('2d', { alpha: false }); g.setTransform(faktor, 0, 0, faktor, 0, 0);
  const ausgabe = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() });
  const bild = new mb.CanvasSource(flaeche, { codec, bitrate: passendeRate(faktor === 1 && plan.rate || bitrate, plan.dauer) }), audio = new mb.AudioBufferSource({ codec: 'aac', bitrate: 128000 });
  ausgabe.addVideoTrack(bild, { frameRate: bps }); ausgabe.addAudioTrack(audio);
  await ausgabe.start();
  const male = plan.zeichne || STILE[plan.stil]?.zeichne || zeichne, gesamt = Math.round(plan.dauer * bps), nenne = plan.musik?.einbauen && plan.musik.kurz; let zuletzt = -1;
  try {
    for (let i = 0; i < gesamt; i++) {
      if (abbruch?.aborted) throw new Error('Abgebrochen.');
      if (i % bps === 0) { const b = stueck(ton, i / bps, i / bps + 1); if (b) await audio.add(b); await new Promise(r => setTimeout(r)); } // kurz Luft für die Anzeige
      male(g, i / bps, plan, bilder); if (nenne && i / bps > plan.dauer - 3) zeigeNennung(g, nenne, Math.min(1, (i / bps - plan.dauer + 3) / 0.4), plan.stil);
      await bild.add(i / bps, 1 / bps);
      const pct = Math.floor(100 * i / gesamt); if (pct >= zuletzt + 2) { zuletzt = pct; melde(`Video wird gebaut: ${pct} %`); }
    }
    bild.close(); audio.close(); await ausgabe.finalize();
  } catch (e) { await ausgabe.cancel().catch(() => {}); throw e; }
  return { blob: new Blob([ausgabe.target.buffer], { type: 'video/mp4' }), breite: flaeche.width, hoehe: flaeche.height, codec };
}

// Google betont GROSS geschriebene Wörter. Kurze Wörter bleiben klein, sonst werden sie buchstabiert.
const mitBetonung = text => { const s = []; for (const w of zerlege(text)) (s[w.satz] ||= []).push(w.betont && /\p{L}{4}/u.test(w.wort) && !/\d/.test(w.wort) ? w.wort.toUpperCase() : w.wort); return s.filter(Boolean).map(x => x.join(' ')); };

// Die Sätze, wie sie gesprochen werden, je Szene
const saetzeJe = skript => skript.szenen.map(s => (imTakt(skript.stil) ? saetzeVon(s.text) : saetzeAus(s.text)));
export const sprechtext = skript => saetzeJe(skript).flat().map(s => sprechbar(s, skript.sprache)).join('\n');

// datei: fertige Aufnahme aus einer anderen App.
// Sonst zuerst die Hauptstimmen (Liste aus hauptstimmen.js), im Notfall google: { key, stimme }. Klappt es nirgends, spricht die Stimme auf dem Gerät und der Grund steht in „hinweis".
async function spricheAlles(skript, gesprochen, stimmen, power, { hauptstimmen = [], google, datei, melde, abbruch }) {
  if (!TON.stimme) return { ton: stummeSaetze(gesprochen, skript.tempo || 1), rate: STUMM_RATE, laute: [], stimme: 'aus', hinweis: '' };
  if (datei) return { ...await tonAusDatei(datei, gesprochen), stimme: 'datei' };
  const texte = power ? skript.szenen.flatMap(s => mitBetonung(s.text)).map(s => sprechbar(s, skript.sprache)) : gesprochen;
  const optionen = { stimmen, art: power ? 'power' : 'ruhig', sprache: skript.sprache, melde, abbruch };
  const { ton, gruende } = await sprichHauptstimme(texte, hauptstimmen, optionen);
  if (ton) return { ...ton, hinweis: gruende.join(' ') };
  if (google) try { return { ...await sprichGoogle(texte, { ...google, ...optionen }), stimme: 'google', hinweis: gruende.join(' ') }; } // nur im Notfall
  catch (e) { if (abbruch?.aborted) throw e; gruende.push(e.message); melde(e.message); }
  return { ...await sprich(gesprochen, { stimmen, melde, sprache: skript.sprache }), stimme: 'geraet', hinweis: gruende.join(' ') };
}

// Höchstens etwa 25 MB, sonst nehmen Chats und Vorschauen das Video nicht an. TikTok rechnet es ohnehin noch einmal klein.
const passendeRate = (bitrate, dauer) => Math.round(Math.min(bitrate, 25 * 8e6 / dauer - 128000));

// Der Logo-Film braucht weder Drehbuch noch KI: Alles steht im Formular.
export async function baueLogofilm(spez, melde = () => {}, abbruch) {
  melde('Logo, Schrift und Geräusche werden vorbereitet …'); let plan = await planeLogofilm(spez), urteil = pruefeLogofilm(plan);
  if (!urteil.gut) { melde('Der Bot hat sich den Film angesehen: Ein Bild war leer. Er nimmt einen anderen Look …'); plan = await planeLogofilm({ ...spez, look: andererLook(plan.look) }); urteil = pruefeLogofilm(plan); }
  plan.zeichne = zeichneLogofilm; const ton = await mischeLogofilm(plan); return { ...await baueMp4(plan, null, ton, melde, abbruch), dauer: plan.dauer, look: plan.look, hinweise: urteil.hinweise };
}

// Studio-Werbung: großer Text im Ablauf einer Vorlage, siehe studio/
export async function baueStudio(spez, melde = () => {}, abbruch) {
  melde('Schrift, Zeichnungen und Geräusche werden vorbereitet …'); const plan = await planeStudio(spez), urteil = pruefeStudio(plan); if (urteil.leer.length) throw new Error(`Szene ${urteil.leer.join(', ')} ist leer. Gib ihr einen Text oder lösche sie.`);
  plan.zeichne = zeichneWerbung; const ton = await mischeStudio(plan); return { ...await baueMp4(plan, null, ton, melde, abbruch), dauer: plan.dauer, hinweise: urteil.hinweise };
}

export async function baueVideo(skript, melde = () => {}, abbruch, { hauptstimmen, google, datei, musik } = {}) {
  if (OHNE_3D[skript.stil] && !kannBuehne()) skript = { ...skript, stil: OHNE_3D[skript.stil] }; // Handys ohne 3D-Grafik bekommen den ähnlichsten Stil
  const power = imTakt(skript.stil), saetze = saetzeJe(skript), gesprochen = saetze.flat().map(s => sprechbar(s, skript.sprache));
  if (!gesprochen.length || gesprochen.some(s => !/[\p{L}\p{N}]/u.test(s))) throw new Error('Eine Szene hat keinen Text.');
  melde(TON.stimme ? 'Stimme wird vorbereitet …' : 'Szenen werden geplant …'); if (!TON.musik || musik?.nurName) musik = null;
  lokalSchliessen(); // die lokale KI belegt über 1 GB Arbeitsspeicher, den braucht jetzt das Video
  const gestoppt = new Promise((_, nein) => abbruch?.addEventListener('abort', () => nein(new Error('Abgebrochen.')), { once: true }));
  gestoppt.catch(() => {});
  const stimmen = skript.szenen.flatMap((s, i) => saetze[i].map(() => (power ? s.stimme || 'laut' : 'ruhig')));
  const { ton, rate, laute, ...wer } = await Promise.race([spricheAlles(skript, gesprochen, stimmen, power, { hauptstimmen, google, datei, melde, abbruch }), gestoppt]).finally(stimmeSchliessen);
  if (power) await STILE[skript.stil].schrift(skript.stil); // Zeilenumbruch braucht die echte Schrift
  try { return await baueBilder(skript, saetze, { ton, rate, laute, musik, wer }, melde, abbruch); }
  catch (e) { // Handy nimmt der App die 3D-Grafik weg (zum Beispiel im Hintergrund): Stimme behalten, im ähnlichsten Stil neu malen
    if (!OHNE_3D[skript.stil] || abbruch?.aborted) throw e; console.warn('3D abgebrochen', e); melde(`3D klappt auf diesem Gerät gerade nicht, das Video wird im Stil „${{ neon: 'Neon', 'film-bunt': 'Zeichentrick bunt', 'film-flach': 'Zeichentrick hell', 'film-papier': 'Papier', 'film-nacht': 'Neonlinien', 'film-pixel': 'Pixel' }[OHNE_3D[skript.stil]] || 'Comic, flach gezeichnet'}“ gebaut …`);
    return baueBilder({ ...skript, stil: OHNE_3D[skript.stil] }, saetze, { ton, rate, laute, musik, wer }, melde, abbruch);
  }
}
async function baueBilder(skript, saetze, { ton, rate, laute, musik, wer }, melde, abbruch) {
  const power = imTakt(skript.stil); if (MIT_SINN.has(skript.stil)) { melde('Der Bot liest jeden Satz und sucht passende Bilder …'); skript = await mitSinn(skript); }
  if (/^(film|welt)-/.test(skript.stil)) { if (!skript.szenen.every(s => s.film)) { melde('Der Bot liest die Geschichte und plant jedes Bild …'); skript = await mitRegieNetz(skript); } skript = verfilme(skript); } // Regie: wer, wo, was, wie steht die Kamera
  const plan = power ? bauePowerplan(skript, ton, rate, laute, musik) : baueZeitplan(skript, saetze, ton, rate);
  melde('Bilder und Ton werden vorbereitet …');
  const [bilder, puffer] = await Promise.all(power ? [STILE[skript.stil].bilder(plan), mischePower(plan, rate), ladeEffekte(plan)] : [ladeBilder(plan.szenen), mischeTon(plan, rate), ladeSchrift()]);
  let pruefung = null; if (/^(film|welt)-/.test(skript.stil)) try { pruefung = await pruefeBilder(plan, STILE[skript.stil].zeichne, { melde, abbruch }); console.info('Bildprüfung', pruefung); } catch (e) { if (String(e.message).includes('3D-VERLOREN')) throw e; console.warn('Bildprüfung', e); }
  return { ...await baueMp4(plan, bilder, puffer, melde, abbruch), pruefung, dauer: plan.dauer, stil: skript.stil, effekte: plan.effekte || [], ...(plan.takt ? { bpm: musik?.takt.bpm, drop: plan.drop, songAb: plan.musik?.teile[0]?.von, geraeuscheFehlen: plan.fehlt?.length || 0 } : {}), ...wer };
}

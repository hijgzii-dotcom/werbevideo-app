// Ton für den Stil „Power": kräftige Stimme, treibender Beat, Einschläge auf betonten Wörtern und Wischgeräusche.
// Beat und Einschläge werden hier selbst erzeugt, dadurch gibt es keine fremden Musikrechte. Die echten Geräusche kommen aus geraeusche.js.
import { TON } from './tonwahl.js';
import { hatGeraeusche, spieleGeraeusche } from './geraeusche.js';
const RATE = 48000;
const hz = n => 440 * 2 ** ((n - 69) / 12);
const FOLGEN = [[45, 45, 41, 43], [43, 43, 39, 41], [40, 43, 45, 38]]; // Grundtöne, je 1 Takt
const LEISER = 0.4, LAUTER = 0.8, SONG_PEGEL = 0.22; // Musik beim Sprechen und in den Pausen

const _ = null, MELODIEN = [ // 2 Takte in Sechzehnteln, Abstand zum Grundton
  [0, _, _, 0, _, _, 3, _, 0, _, _, 7, _, _, 5, _, 0, _, _, 0, _, _, 3, _, 7, _, 5, _, 3, _, _, _],
  [0, _, 7, _, _, 5, _, _, 3, _, _, 5, _, _, 3, _, 0, _, 7, _, _, 8, _, _, 7, _, _, 5, _, 3, _, _],
  [12, _, _, 7, _, _, 8, _, _, _, 7, _, 5, _, _, _, 12, _, _, 7, _, _, 3, _, _, _, 5, _, 7, _, _, _],
];
const viertelVon = saat => 60 / (132 + saat % 13);
export const EIGENER_TAKT = (saat, dauer) => { const v = viertelVon(saat), n = Math.floor(dauer / v); return { schlaege: Array.from({ length: n }, (_, i) => i * v), staerke: Array.from({ length: n }, (_, i) => (i % 2 ? 1 : 0.75)), drop: null }; };

// Spielt den Song des Nutzers, auf dieselbe Lautstärke gebracht wie der eigene Beat.
function spieleSong(k, { song, teile }, ziel, ende) {
  let q = 0, n = 0; for (let c = 0; c < song.numberOfChannels; c++) { const x = song.getChannelData(c); for (let i = 0; i < x.length; i += 7) { q += x[i] * x[i]; n++; } }
  const g = k.createGain(); g.gain.value = Math.min(4, SONG_PEGEL / Math.sqrt(q / Math.max(1, n) + 1e-9)); g.connect(ziel);
  for (const t of teile) if (t.bei < ende) { const x = k.createBufferSource(); x.buffer = song; x.connect(g); x.start(t.bei, t.von, Math.min(t.dauer, ende - t.bei)); }
}

export async function mischePower(plan, rate) {
  const k = new OfflineAudioContext(2, Math.ceil(plan.dauer * RATE), RATE), ende = plan.dauer;
  const ausgang = k.createDynamicsCompressor(); ausgang.threshold.value = -7; ausgang.ratio.value = 12; ausgang.attack.value = 0.002; ausgang.release.value = 0.12; ausgang.connect(k.destination);

  // ---------- Stimme: Rumpeln weg, mehr Biss, zusammendrücken, leicht anrauen
  const hoch = k.createBiquadFilter(), koerper = k.createBiquadFilter(), biss = k.createBiquadFilter(), presse = k.createDynamicsCompressor(), rau = k.createWaveShaper(), stimme = k.createGain();
  hoch.type = 'highpass'; hoch.frequency.value = 85; koerper.type = 'peaking'; koerper.frequency.value = 190; koerper.gain.value = 2.5; biss.type = 'peaking'; biss.frequency.value = 3200; biss.Q.value = 0.8; biss.gain.value = 4.5;
  presse.threshold.value = -20; presse.ratio.value = 4; presse.attack.value = 0.004; presse.release.value = 0.09;
  rau.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 1.7) / Math.tanh(1.7)); rau.oversample = '2x'; stimme.gain.value = 0.92;
  hoch.connect(koerper).connect(biss).connect(presse).connect(rau).connect(stimme).connect(ausgang);
  if (!plan.stumm) for (const s of plan.stuecke) { // jeder Satz gleich laut, egal mit welchem Gefühl gesprochen
    let q = 0, n = 0, max = 0.01; for (let i = 0; i < s.ton.length; i += 3) { const v = Math.abs(s.ton[i]); if (v > 0.02) { q += v * v; n++; } if (v > max) max = v; }
    const b = k.createBuffer(1, s.ton.length, rate), x = k.createBufferSource(), g = k.createGain(); b.copyToChannel(s.ton, 0); x.buffer = b;
    g.gain.value = Math.min(0.98 / max, 0.24 / Math.sqrt(q / Math.max(1, n))); x.connect(g).connect(hoch); x.start(Math.max(0, s.zeit), Math.max(0, -s.zeit));
  }

  // ---------- Musik: wird leiser, sobald gesprochen wird, und dumpf, wenn gejammert oder geflüstert wird
  const musik = k.createGain(), dumpf = k.createBiquadFilter(), lauter = k.createGain(); dumpf.type = 'lowpass'; dumpf.frequency.value = 16000; musik.connect(dumpf).connect(lauter).connect(ausgang);
  lauter.gain.setValueAtTime(LAUTER, 0);
  for (const s of plan.stuecke) { lauter.gain.setTargetAtTime(LEISER, Math.max(0, s.von - 0.05), 0.03); lauter.gain.setTargetAtTime(LAUTER, s.bis, 0.07); }
  lauter.gain.setTargetAtTime(0.0001, ende - 0.45, 0.13);
  for (const s of plan.szenen) if (['jammern', 'leise'].includes(s.stimme)) { dumpf.frequency.setTargetAtTime(260, Math.max(0, s.start), 0.04); dumpf.frequency.setTargetAtTime(16000, s.ende - 0.12, 0.03); }

  const rausch = k.createBuffer(1, RATE, RATE), d = rausch.getChannelData(0); for (let i = 0, z = plan.saat || 1; i < d.length; i++) { z = (z * 16807) % 2147483647; d[i] = z / 1073741823 - 1; }
  const effekte = k.createGain(); effekte.gain.value = 0.62; effekte.connect(ausgang);
  const huelle = (t, laut, dauer, ziel) => { const g = k.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); g.connect(ziel); return g; };
  const zisch = (t, art, f, laut, dauer, ziel = musik, q = 0.8) => { if (t < 0 || t >= ende) return; const x = k.createBufferSource(), y = k.createBiquadFilter(); x.buffer = rausch; y.type = art; y.frequency.value = f; y.Q.value = q; x.connect(y).connect(huelle(t, laut, dauer, ziel)); x.start(t, (t * 7.3) % 0.4); x.stop(t + dauer + 0.02); };
  const bumm = (t, von, bis, laut, dauer, ziel = musik) => { if (t < 0 || t >= ende) return; const o = k.createOscillator(); o.frequency.setValueAtTime(von, t); o.frequency.exponentialRampToValueAtTime(bis, t + 0.09); o.connect(huelle(t, laut, dauer, ziel)); o.start(t); o.stop(t + dauer + 0.02); };
  const piep = (t, f, laut, dauer, art = 'square') => { if (t < 0 || t >= ende) return; const o = k.createOscillator(); o.type = art; o.frequency.value = f; o.connect(huelle(t, laut, dauer, effekte)); o.start(t); o.stop(t + dauer + 0.02); };
  const klang = (n, t, dauer, art, laut, filter) => { if (t >= ende) return; const o = k.createOscillator(), y = k.createBiquadFilter(); o.type = art; o.frequency.value = hz(n); y.type = 'lowpass'; y.frequency.setValueAtTime(filter, t); y.frequency.exponentialRampToValueAtTime(filter / 5, t + dauer); o.connect(y).connect(huelle(t, laut, dauer, musik)); o.start(t); o.stop(t + dauer + 0.02); };
  if (!TON.musik) { /* Musik ist gerade aus, siehe tonwahl.js */ }
  else if (plan.musik) { if (plan.musik.einbauen) spieleSong(k, plan.musik, musik, ende); }
  else {
    // Eigener Beat im Phonk-Stil: gedämpfter Anfang, Anlauf, dann der Drop mit Glocken-Melodie.
    const folge = FOLGEN[plan.saat % FOLGEN.length], melodie = MELODIEN[plan.saat % MELODIEN.length], sechz = viertelVon(plan.saat) / 4, drop = plan.drop ?? 0;
    const glocke = (n, t, laut) => { const g = huelle(t, laut, 0.26, musik), y = k.createBiquadFilter(); y.type = 'bandpass'; y.frequency.value = hz(n) * 1.6; y.Q.value = 0.9; y.connect(g); for (const f of [1, 1.504]) { const o = k.createOscillator(); o.type = 'square'; o.frequency.value = hz(n) * f; o.connect(y); o.start(t); o.stop(t + 0.3); } };
    for (let n = 0; n * sechz < ende; n++) {
      const t = n * sechz, i = n % 16, takt = Math.floor(n / 16), grund = folge[takt % 4], voll = t >= drop - 0.01, pause = !voll && t > drop - 4 * sechz - 0.01; if (pause) continue; // ein Schlag Stille vor dem Drop
      if ([0, 4, 8, 12].includes(i) || (voll && [10, 15].includes(i) && takt % 2)) bumm(t, 165, 46, voll ? 1 : 0.7, 0.24);
      if (voll && (i === 4 || i === 12)) { zisch(t, 'bandpass', 1900, 0.75, 0.17); zisch(t + 0.012, 'highpass', 3500, 0.3, 0.12); }
      if (i % 2 === 0 || (voll && takt % 2 && i > 11)) zisch(t, 'highpass', 8500, i % 4 === 2 ? 0.26 : 0.12, 0.05);
      if ([0, 3, 6, 10, 13].includes(i)) klang(grund - 12, t, 0.3, 'sawtooth', voll ? 0.5 : 0.3, voll ? 700 : 260);
      const ton = melodie[(n % 32)]; if (ton != null && t + 0.3 < ende) glocke(grund + 24 + ton, t, voll ? 0.5 : 0.2);
    }
    if (drop > 2) { zisch(drop, 'highpass', 4200, 0.55, 1.3); const x = k.createBufferSource(), f = k.createBiquadFilter(), g = k.createGain(), von = drop - 8 * sechz; x.buffer = rausch; x.loop = true; f.type = 'bandpass'; f.frequency.setValueAtTime(400, von); f.frequency.exponentialRampToValueAtTime(7000, drop); g.gain.setValueAtTime(0.0001, von); g.gain.exponentialRampToValueAtTime(0.5, drop - 0.03); g.gain.linearRampToValueAtTime(0.0001, drop); x.connect(f).connect(g).connect(musik); x.start(von); x.stop(drop); }
  }

  // ---------- Geräusche: die sechs Hauptstile bekommen echte Aufnahmen passend zum Bild, die anderen die erzeugten Einschläge und Wischer
  let letzter = -1; const echt = TON.geraeusche && hatGeraeusche(plan.stil);
  if (echt) { // ohne Stimme dürfen die Geräusche den Platz füllen
    const laut = k.createGain(); laut.gain.value = plan.stumm ? 3.4 : 0.4; laut.connect(ausgang); plan.fehlt = await spieleGeraeusche(k, plan, laut);
  } else erzeugte();
  function erzeugte() {
  for (const s of plan.szenen) for (const t of s.stoesse) { if (t - letzter < 0.4) continue; letzter = t; bumm(t - 0.02, 120, 36, 0.85, 0.5, effekte); zisch(t - 0.02, 'lowpass', 1300, 0.4, 0.16, effekte); }
  for (const s of plan.szenen.slice(1)) {
    const t = Math.max(0, s.start - 0.19), x = k.createBufferSource(), f = k.createBiquadFilter(), g = k.createGain(), seite = k.createStereoPanner(), r = { links: 1, rechts: -1 }[s.wisch] || 0;
    x.buffer = rausch; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(350, t); f.frequency.exponentialRampToValueAtTime(5200, t + 0.2); f.frequency.exponentialRampToValueAtTime(900, t + 0.36);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.75, t + 0.18); g.gain.linearRampToValueAtTime(0.0001, t + 0.38); seite.pan.setValueAtTime(0.7 * r, t); seite.pan.linearRampToValueAtTime(-0.7 * r, t + 0.36);
    x.connect(f).connect(g).connect(seite).connect(effekte); x.start(t); x.stop(t + 0.4);
    // Jeder Übergang bekommt dazu sein eigenes Geräusch
    const w = s.start - 0.15;
    if (s.wisch === 'kacheln') for (let i = 0; i < 6; i++) zisch(w + i * 0.045, 'bandpass', 2300 + i * 350, 0.7, 0.03, effekte, 3);
    else if (s.wisch === 'glitch') for (let i = 0; i < 5; i++) piep(w + i * 0.052, [900, 240, 1500, 420, 1900][i], 0.2, 0.035);
    else if (s.wisch === 'riss') for (let i = 0; i < 9; i++) zisch(w + i * 0.022, 'highpass', 2600 + 500 * (i % 3), 0.5, 0.035, effekte);
    else if (s.wisch === 'kreis') bumm(w + 0.05, 260, 760, 0.42, 0.16, effekte);
    else if (s.wisch === 'farben') for (let i = 0; i < 3; i++) zisch(w + i * 0.06, 'bandpass', 900 + i * 900, 0.6, 0.1, effekte);
  }
  for (const s of plan.szenen) if (s.bild?.sprung != null) bumm(s.start + s.bild.sprung, 340, 620, 0.34, 0.13, effekte); // Grafik springt nach vorn
  if (plan.drop != null) for (let i = 0; i < 7; i++) piep(plan.drop + 0.12 + i * 0.07, hz(84 + [0, 3, 7, 10, 12, 15, 19][i]), 0.09, 0.16, 'sine'); // Konfetti glitzert
  }
  const fertig = await k.startRendering(); let max = 0.01; // Lautstärke angleichen, nichts übersteuert
  for (let c = 0; c < 2; c++) for (const v of fertig.getChannelData(c)) if (v > max || -v > max) max = Math.abs(v);
  // Ohne Stimme feste Lautstärke (25 % leiser als in Version 71), sonst würde das Angleichen leise Videos wieder laut ziehen
  const faktor = plan.stumm && echt ? Math.min(0.31, 0.89 / max) : (plan.stumm ? 0.89 : 0.8) / max;
  for (let c = 0; c < 2; c++) { const x = fertig.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] *= faktor; }
  return fertig;
}

// Ton für den Stil „Power": kräftige Stimme, treibender Beat, Einschläge auf betonten Wörtern und Wischgeräusche.
// Alles wird hier selbst erzeugt, dadurch gibt es keine fremden Musikrechte.
const RATE = 48000;
const hz = n => 440 * 2 ** ((n - 69) / 12);
const FOLGEN = [[45, 45, 41, 43], [43, 43, 39, 41], [40, 43, 45, 38]]; // Grundtöne, je 1 Takt

export async function mischePower(plan, rate) {
  const k = new OfflineAudioContext(2, Math.ceil(plan.dauer * RATE), RATE), ende = plan.dauer;
  const ausgang = k.createDynamicsCompressor(); ausgang.threshold.value = -7; ausgang.ratio.value = 12; ausgang.attack.value = 0.002; ausgang.release.value = 0.12; ausgang.connect(k.destination);

  // ---------- Stimme: Rumpeln weg, mehr Biss, zusammendrücken, leicht anrauen
  const hoch = k.createBiquadFilter(), koerper = k.createBiquadFilter(), biss = k.createBiquadFilter(), presse = k.createDynamicsCompressor(), rau = k.createWaveShaper(), stimme = k.createGain();
  hoch.type = 'highpass'; hoch.frequency.value = 85; koerper.type = 'peaking'; koerper.frequency.value = 190; koerper.gain.value = 2.5; biss.type = 'peaking'; biss.frequency.value = 3200; biss.Q.value = 0.8; biss.gain.value = 4.5;
  presse.threshold.value = -20; presse.ratio.value = 4; presse.attack.value = 0.004; presse.release.value = 0.09;
  rau.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 1.7) / Math.tanh(1.7)); rau.oversample = '2x'; stimme.gain.value = 0.92;
  hoch.connect(koerper).connect(biss).connect(presse).connect(rau).connect(stimme).connect(ausgang);
  for (const s of plan.stuecke) { // jeder Satz gleich laut, egal mit welchem Gefühl gesprochen
    let q = 0, n = 0, max = 0.01; for (let i = 0; i < s.ton.length; i += 3) { const v = Math.abs(s.ton[i]); if (v > 0.02) { q += v * v; n++; } if (v > max) max = v; }
    const b = k.createBuffer(1, s.ton.length, rate), x = k.createBufferSource(), g = k.createGain(); b.copyToChannel(s.ton, 0); x.buffer = b;
    g.gain.value = Math.min(0.98 / max, 0.24 / Math.sqrt(q / Math.max(1, n))); x.connect(g).connect(hoch); x.start(Math.max(0, s.zeit), Math.max(0, -s.zeit));
  }

  // ---------- Musik: wird leiser, sobald gesprochen wird, und dumpf, wenn gejammert oder geflüstert wird
  const musik = k.createGain(), dumpf = k.createBiquadFilter(), lauter = k.createGain(); dumpf.type = 'lowpass'; dumpf.frequency.value = 16000; musik.connect(dumpf).connect(lauter).connect(ausgang);
  lauter.gain.setValueAtTime(0.5, 0);
  for (const s of plan.stuecke) { lauter.gain.setTargetAtTime(0.2, Math.max(0, s.von - 0.05), 0.03); lauter.gain.setTargetAtTime(0.5, s.bis, 0.07); }
  lauter.gain.setTargetAtTime(0.0001, ende - 0.45, 0.13);
  for (const s of plan.szenen) if (['jammern', 'leise'].includes(s.stimme)) { dumpf.frequency.setTargetAtTime(260, Math.max(0, s.start), 0.04); dumpf.frequency.setTargetAtTime(16000, s.ende - 0.12, 0.03); }

  const rausch = k.createBuffer(1, RATE, RATE), d = rausch.getChannelData(0); for (let i = 0, z = plan.saat || 1; i < d.length; i++) { z = (z * 16807) % 2147483647; d[i] = z / 1073741823 - 1; }
  const huelle = (t, laut, dauer, ziel) => { const g = k.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); g.connect(ziel); return g; };
  const zisch = (t, art, f, laut, dauer, ziel = musik, q = 0.8) => { if (t < 0 || t >= ende) return; const x = k.createBufferSource(), y = k.createBiquadFilter(); x.buffer = rausch; y.type = art; y.frequency.value = f; y.Q.value = q; x.connect(y).connect(huelle(t, laut, dauer, ziel)); x.start(t, (t * 7.3) % 0.4); x.stop(t + dauer + 0.02); };
  const bumm = (t, von, bis, laut, dauer, ziel = musik) => { if (t < 0 || t >= ende) return; const o = k.createOscillator(); o.frequency.setValueAtTime(von, t); o.frequency.exponentialRampToValueAtTime(bis, t + 0.09); o.connect(huelle(t, laut, dauer, ziel)); o.start(t); o.stop(t + dauer + 0.02); };
  const klang = (n, t, dauer, art, laut, filter) => { if (t >= ende) return; const o = k.createOscillator(), y = k.createBiquadFilter(); o.type = art; o.frequency.value = hz(n); y.type = 'lowpass'; y.frequency.setValueAtTime(filter, t); y.frequency.exponentialRampToValueAtTime(filter / 5, t + dauer); o.connect(y).connect(huelle(t, laut, dauer, musik)); o.start(t); o.stop(t + dauer + 0.02); };
  const folge = FOLGEN[plan.saat % FOLGEN.length], viertel = 60 / (132 + plan.saat % 13), sechz = viertel / 4;
  for (let n = 0; n * sechz < ende; n++) {
    const t = n * sechz, i = n % 16, takt = Math.floor(n / 16), grund = folge[takt % 4];
    if ([0, 6, 10].includes(i) || (i === 15 && takt % 2)) bumm(t, 165, 46, 0.95, 0.24);
    if (i === 4 || i === 12) { zisch(t, 'bandpass', 1900, 0.75, 0.17); zisch(t + 0.012, 'highpass', 3500, 0.3, 0.12); }
    if (i % 2 === 0 || (takt % 2 && i > 11)) zisch(t, 'highpass', 8500, i % 4 === 2 ? 0.26 : 0.14, 0.05);
    if ([0, 3, 6, 10, 13].includes(i)) klang(grund - 12, t, 0.3, 'sawtooth', 0.42, 620);
    if (i % 4 === 2 || i === 7) for (const x of [12, 15, 19]) klang(grund + x + (grund % 5 === 1 && x === 15 ? 1 : 0), t, 0.17, 'square', 0.075, 2600);
  }

  // ---------- Einschläge auf betonten Wörtern, Wischer bei jedem Szenenwechsel
  const effekte = k.createGain(); effekte.gain.value = 0.62; effekte.connect(ausgang); let letzter = -1;
  for (const s of plan.szenen) for (const t of s.stoesse) { if (t - letzter < 0.4) continue; letzter = t; bumm(t - 0.02, 120, 36, 0.85, 0.5, effekte); zisch(t - 0.02, 'lowpass', 1300, 0.4, 0.16, effekte); }
  for (const s of plan.szenen.slice(1)) {
    const t = Math.max(0, s.start - 0.19), x = k.createBufferSource(), f = k.createBiquadFilter(), g = k.createGain(), seite = k.createStereoPanner(), r = { links: 1, rechts: -1 }[s.wisch] || 0;
    x.buffer = rausch; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(350, t); f.frequency.exponentialRampToValueAtTime(5200, t + 0.2); f.frequency.exponentialRampToValueAtTime(900, t + 0.36);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.75, t + 0.18); g.gain.linearRampToValueAtTime(0.0001, t + 0.38); seite.pan.setValueAtTime(0.7 * r, t); seite.pan.linearRampToValueAtTime(-0.7 * r, t + 0.36);
    x.connect(f).connect(g).connect(seite).connect(effekte); x.start(t); x.stop(t + 0.4);
  }
  const fertig = await k.startRendering(); let max = 0.01; // Lautstärke angleichen, nichts übersteuert
  for (let c = 0; c < 2; c++) for (const v of fertig.getChannelData(c)) if (v > max || -v > max) max = Math.abs(v);
  for (let c = 0; c < 2; c++) { const x = fertig.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] *= 0.8 / max; }
  return fertig;
}

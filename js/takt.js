// Hört sich einen Song an und findet Tempo, Schläge und die stärkste Stelle („Drop"). Rechnet nur auf dem Gerät, nichts wird hochgeladen.
const HOP = 0.01; // Sekunden je Messwert
const STRENG = 400; // wie fest die Schläge im Tempo bleiben müssen

// Zerlegt den Ton in fünf Lagen von Bass bis Becken und misst, wo sie plötzlich lauter werden. So zählt nicht nur der Bass.
const GRENZEN = [150, 400, 1000, 2500];
function tiefpass(x, f, rate) { // Butterworth, zweite Ordnung
  const w = Math.tan(Math.PI * f / rate), q = Math.SQRT2, n = 1 / (1 + q * w + w * w), b0 = w * w * n, a1 = 2 * (w * w - 1) * n, a2 = (1 - q * w + w * w) * n, y = new Float32Array(x.length);
  for (let i = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0; i < x.length; i++) { const v = b0 * (x[i] + 2 * x1 + x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y[i] = v; }
  return y;
}
function anstiege(ganz, rate) {
  const w = Math.round(rate * HOP), n = Math.floor(ganz.length / w), pegel = x => Float32Array.from({ length: n }, (_, i) => { let q = 0; for (let j = i * w; j < (i + 1) * w; j++) q += x[j] * x[j]; return Math.sqrt(q / w); });
  const tief = GRENZEN.map(f => tiefpass(ganz, f, rate)), lagen = [...tief, ganz].map((x, i) => (i ? x.map((v, j) => v - tief[i - 1][j]) : x)), steil = new Float32Array(n), start = new Float32Array(n);
  for (const lage of lagen) {
    const p = pegel(lage), max = p.reduce((a, b) => Math.max(a, b), 1e-6), l = p.map(v => Math.log1p(100 * v / max));
    for (let i = 2; i < n; i++) { start[i] += Math.max(0, l[i] - l[i - 2]); steil[i] += l[i] - l[i - 1]; }
  }
  const mittel = new Float32Array(n), r = 50;
  for (let i = 0, summe = 0; i < n + r; i++) { summe += (start[i] || 0) - (start[i - 2 * r - 1] || 0); if (i >= r) mittel[i - r] = summe / (2 * r + 1); } // gleitender Schnitt
  // Der Anstieg wird erst kurz nach dem Schlag am größten: auf die steilste Stelle davor zurückgehen.
  const fuss = i => { let k = i, hoch = -1; for (let j = Math.max(1, i - 5); j <= Math.min(n - 1, i + 4); j++) if (steil[j] > hoch) { hoch = steil[j]; k = j; } return k; };
  return { start: start.map((v, i) => Math.max(0, v - mittel[i])), laut: pegel(ganz), fuss };
}

function tempoAus(roh) { // Wie weit muss man das Signal verschieben, bis die Schläge wieder aufeinander liegen? Ein echtes Tempo passt auch nach 2, 4 und 8 Schlägen noch.
  const n = roh.length, schnitt = roh.reduce((p, q) => p + q, 0) / n, start = roh.map(v => v - schnitt), wert = lag => { let s = 0; const a = Math.floor(lag), r = lag - a; for (let i = a + 1; i < n; i++) s += start[i] * (start[i - a] * (1 - r) + start[i - a - 1] * r); return s / n; };
  let beste = 0, lag = 50;
  for (let bpm = 70; bpm <= 180; bpm += 0.5) {
    const l = 60 / bpm / HOP, v = (wert(l) + wert(2 * l) + 0.5 * wert(3 * l) + wert(4 * l) + wert(8 * l)) * Math.exp(-0.5 * (Math.log2(bpm / 122) / 0.7) ** 2); // mittlere Tempi sind wahrscheinlicher
    if (v > beste) { beste = v; lag = l; }
  }
  return lag;
}

function schlaegeAus(start, lag) { // beste Kette von Schlägen, die ungefähr im Tempo bleibt
  const n = start.length, punkte = new Float32Array(n), vor = new Int32Array(n).fill(-1), schnitt = start.reduce((p, q) => p + q, 0) / n || 1;
  for (let i = 0; i < n; i++) {
    let best = 0, woher = -1;
    for (let j = Math.max(0, Math.round(i - lag * 1.25)); j <= i - lag * 0.8; j++) { const v = punkte[j] - STRENG * Math.log((i - j) / lag) ** 2; if (v > best) { best = v; woher = j; } }
    punkte[i] = start[i] / schnitt + best; vor[i] = woher;
  }
  let i = n - 1; for (let j = Math.max(0, Math.floor(n - lag * 1.3)); j < n; j++) if (punkte[j] > punkte[i]) i = j;
  const kette = []; for (; i >= 0; i = vor[i]) kette.push(i); return kette.reverse();
}

export function findeTakt(ganz, rate) {
  const { start, laut, fuss } = anstiege(ganz, rate); if (start.length < 400 || !start.some(v => v > 0)) return null;
  const lag = tempoAus(start), roh = schlaegeAus(start, lag), spitze = i => Math.max(...start.subarray(Math.max(0, i - 3), i + 4)), rohe = roh.map(spitze), kette = roh.map(fuss); if (kette.length < 8) return null;
  const oben = [...rohe].sort((a, b) => a - b)[Math.floor(rohe.length * 0.9)] || 1;
  const staerke = rohe.map(v => Math.min(1, v / oben));
  // Drop: 8 Schläge danach sind viel lauter als die 8 davor. Steht er ganz am Anfang oder gibt es keinen Sprung, zählt er nicht.
  const mittel = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += laut[i]; return s / Math.max(1, b - a); }; let drop = null, sprung = 1.35;
  for (let k = 8; k + 8 < kette.length; k++) { const v = mittel(kette[k], kette[k + 8]) / (mittel(kette[k - 8], kette[k]) + 1e-4) * (0.6 + 0.4 * staerke[k]); if (v > sprung) { sprung = v; drop = kette[k] * HOP; } }
  const schritte = kette.slice(1).map((v, i) => v - kette[i]).sort((a, b) => a - b), mitte = schritte.slice(Math.floor(schritte.length / 4), Math.ceil(schritte.length * 3 / 4)), je = mitte.reduce((p, q) => p + q, 0) / mitte.length * HOP;
  return { bpm: Math.round(60 / je * 10) / 10, schlag: je, schlaege: kette.map(i => i * HOP), staerke, drop };
}

// Legt den Song auf das Video: ab = Sekunde im Song, an der das Video beginnt. Zu kurze Songs laufen in ganzen Schlägen noch einmal.
export function legeAuf({ schlaege, staerke, drop }, songDauer, ab, dauer) {
  const erg = { schlaege: [], staerke: [], drop: drop != null && drop >= ab ? drop - ab : null, teile: [] }, von = schlaege[0], bis = schlaege.at(-1);
  for (let bei = 0, start = ab, runde = 0; bei < dauer && runde < 60; runde++) {
    const nochmal = songDauer - start < dauer - bei, stopp = nochmal ? bis : songDauer; if (stopp <= start) { start = von; continue; }
    schlaege.forEach((s, i) => { if (s >= start - 0.001 && s < stopp - 0.001 && bei + s - start < dauer) { erg.schlaege.push(bei + s - start); erg.staerke.push(staerke[i]); } });
    erg.teile.push({ von: start, bei, dauer: Math.min(stopp - start, dauer - bei) }); bei += stopp - start; start = von;
  }
  return erg;
}

export async function hoereSong(datei) {
  const RATE = 10000; let song; // 100 Werte je Messschritt, geht genau auf
  try { song = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(await datei.arrayBuffer()); }
  catch { throw new Error('Diese Datei lässt sich nicht als Musik lesen. Nimm eine MP3-Datei.'); }
  if (song.duration < 6) throw new Error('Der Song ist zu kurz. Er muss mindestens 6 Sekunden lang sein.');
  const k = new OfflineAudioContext(1, Math.ceil(Math.min(song.duration, 240) * RATE), RATE), x = k.createBufferSource(); x.buffer = song; x.connect(k.destination); x.start();
  const takt = findeTakt((await k.startRendering()).getChannelData(0), RATE);
  if (!takt) throw new Error('In diesem Song finde ich keinen klaren Takt. Nimm einen Song mit deutlichem Beat.');
  return { song, takt };
}

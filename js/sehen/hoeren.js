// Was hört man? Lautstärke, Takt, starke Schläge, Pausen und ob eher gesprochen wird oder Musik läuft. Reine Rechnung.
export function hoere(ton, bericht = null) {
  if (!ton) return { da: false, wort: 'kein Ton' }; if (ton.unlesbar) return { da: true, unlesbar: true, wort: 'Ton, den dieses Gerät nicht lesen kann' };
  const { d, rate } = ton, w = Math.round(rate / 50), n = Math.floor(d.length / w), laut = new Float32Array(n), hoch = new Float32Array(n); // 50 Messungen pro Sekunde
  for (let i = 0; i < n; i++) { let q = 0, h = 0; for (let j = i * w; j < (i + 1) * w; j++) { q += d[j] ** 2; const e = d[j] - (d[j - 1] || 0); h += e * e; } laut[i] = Math.sqrt(q / w); hoch[i] = Math.sqrt(h / w); }
  const spitze = Math.max(...laut), mittel = laut.reduce((a, b) => a + b, 0) / n; if (spitze < 0.004) return { da: true, stumm: true, wort: 'Tonspur, aber still' };
  // Anschläge: wo es plötzlich lauter wird
  const an = new Float32Array(n); for (let i = 1; i < n; i++) an[i] = Math.max(0, Math.log(laut[i] + spitze * 0.01) - Math.log(laut[i - 1] + spitze * 0.01)) + 0.7 * Math.max(0, Math.log(hoch[i] + spitze * 0.004) - Math.log(hoch[i - 1] + spitze * 0.004)); const m = an.reduce((a, b) => a + b, 0) / n; for (let i = 0; i < n; i++) an[i] -= m;
  let best = 0, bpm = 0, null0 = an.reduce((a, b) => a + b * b, 0) || 1; for (let b = 70; b <= 180; b += 0.5) { const l = 3000 / b; let s = 0; for (const k of [1, 2, 4]) { const v = l * k, a = Math.floor(v), f = v - a; let z = 0; for (let i = a + 1; i < n; i++) z += an[i] * (an[i - a] * (1 - f) + an[i - a - 1] * f); s += z / null0 / (k === 1 ? 1 : 1.3); } s *= 1 - Math.abs(Math.log2(b / 118)) * 0.18; if (s > best) { best = s; bpm = b; } }
  const pausen = []; let ab = -1; for (let i = 0; i <= n; i++) { const still = i < n && laut[i] < spitze * 0.03; if (still && ab < 0) ab = i; if (!still && ab >= 0) { if (i - ab > 12) pausen.push([ab / 50, i / 50]); ab = -1; } }
  // Sprache geht drei- bis sechsmal pro Sekunde rauf und runter und macht dazwischen kurze Pausen, Musik läuft gleichmäßig durch
  const leise = laut.filter(x => x < mittel * 0.35).length / n, anteil = Math.min(1, leise * 2.6), takt = best > 0.42, untertitel = (bericht?.mitschrift?.length || 0) > 5, sprache = untertitel || (anteil > 0.45 && !takt) || anteil > 0.62;
  const schlaege = []; for (let i = 2; i < n - 2; i++) if (an[i] > 0.55 && an[i] >= an[i - 1] && an[i] > an[i + 1] && laut[i] > spitze * 0.3 && (!schlaege.length || i / 50 - schlaege.at(-1) > 0.18)) schlaege.push(i / 50);
  const aufSchnitt = bericht?.szenen?.length > 3 ? bericht.szenen.slice(1).filter(s => schlaege.some(t => Math.abs(t - s.von) < 0.08)).length / (bericht.szenen.length - 1) : 0;
  return { da: true, sprache, takt, bpm: takt ? Math.round(bpm) : null, staerke: best, leise, pausen, schlaege, aufSchnitt, laut: mittel, wort: [sprache ? 'Stimme' : 'Musik oder Geräusche', takt ? `Takt etwa ${Math.round(bpm)} Schläge pro Minute` : '', aufSchnitt > 0.5 ? 'Schnitte liegen auf dem Takt' : ''].filter(Boolean).join(', ') };
}

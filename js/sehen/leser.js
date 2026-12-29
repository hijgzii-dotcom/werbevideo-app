// Der Leser schaut sich Bild für Bild an und schreibt mit. Er bekommt Bilder (woher, ist ihm egal) und Augen (die Netze) und gibt am Ende einen Bericht.
import { verkleinere } from './ocr.js';
import { Schnitte, grau, kamera, kameraWort, abstand } from './bild.js';
import { palette, mischePaletten, schriftfarbe, trenne, luecken, ausHex } from './farben.js';
import { zustaende, spuren, mitschrift, saetze, taugt } from './spuren.js';

const GB = 72, GH = 128, median = l => { const s = [...l].sort((a, b) => a - b); return s[Math.floor(s.length / 2)] ?? 0; };
export class Leser {
  // augen: { finde(bild, lang) -> Kästen, lies(bild, kästen) -> Zeilen, sieh(bild) -> Vektor }. tempo: Sekunden zwischen zwei vollen Textsuchen.
  constructor(augen, { dauer, breit, hoch, tempo = 1, fein = 0.1, lang = 832, clipAlle = 1.2 }) { Object.assign(this, { augen, dauer, breit, hoch, tempo, fein, lang, clipAlle }); this.schnitte = new Schnitte(); this.lesungen = []; this.proben = []; this.kam = []; this.zonen = []; this.vektoren = []; this.letzteVoll = -9; this.letzteFein = -9; this.unruhe = 0; }
  // klein: jedes Bild (36 x 64). mittel(): gibt bei Bedarf dasselbe Bild etwa 540 breit.
  async bild(t, klein, mittel) {
    const g = grau(klein); if (this.vorKlein && abstand(g, this.vorKlein) > 22) { this.neu = t; this.vorKamera = null; } this.vorKlein = g; this.schnitte.dazu(t, klein);
    if (t - this.letzteFein < this.fein - 0.012) return; const vorT = this.letzteFein; this.letzteFein = t; const m = mittel(); this.mb = m.b; this.mh = m.h;
    const k = verkleinere(m, GB, GH), kg = grau(k); if (this.vorKamera) this.kam.push({ t, ...kamera(this.vorKamera, kg, GB, GH) }); this.vorKamera = kg;
    if (!this.proben.length || t - this.proben.at(-1).t >= 0.5) this.proben.push({ t, p: palette(k, 10, 2) });
    const frisch = this.neu != null && t - this.neu >= 0.16 && t - this.neu < 1; const dicht = !this.zonen.some(z => t - z.t < 1.2) && t - this.letzteVoll >= 0.28 && (!this.vollG || abstand(kg, this.vollG) > 0.9); // noch keine Schrift gefunden: öfter hinsehen, sonst fehlt der erste Satz
    if (t - this.letzteVoll >= this.tempo || dicht || (frisch && this.letzteVoll < this.neu)) { this.vollG = kg; await this.voll(t, m); if (frisch) this.neu = null; } else for (const z of this.zonen) if (t - z.t < 4) await this.zone(t, m, z, vorT);
    const letzter = this.vektoren.at(-1); if (this.augen.sieh && (!letzter || t - letzter.t >= this.clipAlle || (this.siehNeu != null && t - this.siehNeu > 0.25))) { this.siehNeu = null; this.vektoren.push({ t, v: await this.augen.sieh(m) }); } if (this.neu === t) this.siehNeu = t;
  }
  farben(m, z) { const f = schriftfarbe(z.bildchen); if (!f) return z; z.f = f; // jedes Wort einzeln: Ist eins anders gefärbt?
    const w = []; let i = 0; for (const wort of z.text.split(/(\s+)/)) { if (wort.trim()) { const a = z.orte[i], e = z.orte[i + wort.length - 1]; if (a != null && e != null) w.push({ wort, a, e }); } i += wort.length; }
    z.worte = w.map(({ wort, a, e }) => { const r = 0.6 / Math.max(4, z.text.length), b = z.bildchen, x0 = Math.max(0, Math.floor((a - r) * b.b)), x1 = Math.min(b.b, Math.ceil((e + r) * b.b)), n = x1 - x0; let q = null; if (w.length > 1 && n > 8) { const d = new Uint8ClampedArray(n * b.h * 4); for (let y = 0; y < b.h; y++) d.set(b.d.subarray((y * b.b + x0) * 4, (y * b.b + x1) * 4), y * n * 4); q = schriftfarbe({ d, b: n, h: b.h }); } return { wort, a, e, farbe: q?.farbe || f.farbe, n: wort.length }; }); // die häufigste Wortfarbe ist die Farbe der Zeile
    if (z.worte.length > 2) { const g = []; for (const x of z.worte) { const c = ausHex(x.farbe), da = g.find(q => Math.hypot(...q.c.map((v, i) => v - c[i])) < 70); if (da) da.n += x.n; else g.push({ c, n: x.n, farbe: x.farbe }); } z.f = { ...f, farbe: g.sort((p, q) => q.n - p.n)[0].farbe }; } return z; }
  async lies(m, kaesten) { if (!kaesten.length) return []; const l = (await this.augen.lies(m, kaesten)).filter(taugt); for (const z of l) { this.farben(m, z); const neu = trenne(z.text, this.augen.rang, luecken(z)); if (neu !== z.text) { const o = []; let i = 0; for (const c of neu) { if (c === z.text[i]) o.push(z.orte[i++]); else o.push(((z.orte[i - 1] ?? 0) + (z.orte[i] ?? 1)) / 2); } z.text = neu; z.orte = o; this.farben(m, z); } delete z.bildchen; delete z.orte; } return l; }
  async voll(t, m) {
    const vor = this.letzteVoll; this.letzteVoll = t; const l = await this.lies(m, (await this.augen.finde(m, this.lang)).filter(k => k.h > m.h * 0.009).slice(0, 60)); this.lesungen.push({ t, von: vor < 0 ? null : Math.max(vor, this.letzteZone ?? vor), zone: null, zeilen: l });
    for (const z of l) { if (z.h < m.h * 0.02 || Math.abs(z.w) > 0.1 || Math.abs(z.x - m.b / 2) > m.b * 0.2) continue; const da = this.zonen.find(q => z.y > q.y0 && z.y < q.y1); if (da) { da.t = t; da.zahl++; da.y = z.y; da.h = Math.max(da.h * 0.9, z.h); } else this.zonen.push({ y: z.y, h: z.h, t, zahl: 1, g: null }); }
    for (const q of this.zonen) { q.y0 = Math.max(0, q.y - q.h * 1.7); q.y1 = Math.min(m.h, q.y + q.h * 1.7); } this.zonen.sort((a, b) => b.t - a.t || b.zahl - a.zahl); this.zonen.length = Math.min(3, this.zonen.length);
    for (const q of this.zonen) q.g = this.muster(m, q);
  }
  muster(m, z) { const y0 = Math.round(z.y0), h = Math.round(z.y1) - y0, d = m.d.subarray(y0 * m.b * 4, (y0 + h) * m.b * 4); return grau(verkleinere({ d, b: m.b, h }, 96, 20)); }
  async zone(t, m, z, vorT) {
    const g = this.muster(m, z); if ((z.g && abstand(g, z.g) < 2.2) || t < (z.ruhe || 0)) return; z.g = g; this.letzteZone = t;
    const y0 = Math.round(z.y0), h = Math.round(z.y1) - y0, s = { d: m.d.subarray(y0 * m.b * 4, (y0 + h) * m.b * 4), b: m.b, h }, such = async lang => this.lies(s, (await this.augen.finde(s, lang)).filter(k => k.h > m.h * 0.014)), gut = l => l.reduce((p, x) => p + x.sicher ** 3 * x.text.length, 0); let l = await such(z.h > m.h * 0.05 ? 480 : 544);
    if (!l.length || Math.min(...l.map(x => x.sicher)) < 0.88) { const n = await such(z.h > m.h * 0.05 ? 288 : 416); if (gut(n) > gut(l)) l = n; } // manche Schriften findet das Netz nur in einer anderen Größe
    for (const x of l) x.y += y0;
    if (l.length) z.t = t; const text = l.map(x => x.text).join(); if (text === z.text) { if (++z.gleich > 7) z.ruhe = t + 0.28; } else { z.text = text; z.gleich = 0; z.ruhe = 0; } // steht der Text schon lange, genügt ein seltenerer Blick
    this.lesungen.push({ t, von: vorT, zone: [z.y0 + z.h * 0.3, z.y1 - z.h * 0.3], zeilen: l.filter(x => x.y > z.y0 + z.h * 0.3 && x.y < z.y1 - z.h * 0.3) });
  }
  // Zweiter Blick auf eine Stelle, an der etwas gesagt, aber nichts gelesen wurde. zone: { y, h } in Bildpunkten des mittleren Bildes
  async nachlesen(t, m, z, vorT) {
    const y0 = Math.max(0, Math.round(z.y - z.h * 1.8)), y1 = Math.min(m.h, Math.round(z.y + z.h * 1.8)), h = y1 - y0, s = { d: m.d.subarray(y0 * m.b * 4, y1 * m.b * 4), b: m.b, h }, g = grau(verkleinere(s, 96, 20)); if (z.g && abstand(g, z.g) < 1.6) return false; z.g = g;
    let l = [], best = -1; for (const lang of z.h > m.h * 0.05 ? [480, 288] : [544, 416, 736]) { const n = await this.lies(s, (await this.augen.finde(s, lang)).filter(k => k.h > m.h * 0.014)), w = n.reduce((p, x) => p + x.sicher ** 3 * x.text.length, 0); if (w > best) { best = w; l = n; } if (l.length && Math.min(...l.map(x => x.sicher)) > 0.9) break; } for (const x of l) x.y += y0;
    this.lesungen.push({ t, von: vorT, zone: [z.y - z.h * 1.2, z.y + z.h * 1.2], zeilen: l.filter(x => Math.abs(x.y - z.y) < z.h * 1.2) }); return l.length > 0;
  }
  fertig() {
    const dauer = this.dauer, sch = this.schnitte.fertig(), grenzen = [0, ...sch.map(s => s.t).filter(t => t > 0.2 && t < dauer - 0.2), dauer], f = this.breit / this.mb;
    const zu = zustaende(this.lesungen, dauer, this.mh), sp = spuren(zu, { dauer, breit: this.mb, hoch: this.mh, schnitte: sch.map(s => s.t) }), masz = z => ({ text: z.text, von: +z.von.toFixed(3), bis: +z.bis.toFixed(3), x: z.x * f, y: z.y * f, b: z.b * f, h: z.h * f, zh: z.zh * f, w: z.w, oft: z.oft, sicher: z.sicher, verlauf: z.verlauf, zeilen: z.zeilen.map(q => ({ text: q.text.trim(), x: q.x * f, y: q.y * f, b: q.b * f, h: q.h * f, w: q.w || 0, f: q.f || null, worte: (q.worte || []).map(w => ({ wort: w.wort, farbe: w.farbe, a: w.a, e: w.e })) })) });
    const texte = sp.map((s, i) => einheitlich({ id: i, art: s.art, y: s.y * f, zh: s.zh * f, l: s.l.map(masz) })), unter = texte.filter(s => s.art === 'untertitel').sort((a, b) => b.l.length - a.l.length)[0], mit = mitschrift(unter);
    const szenen = grenzen.slice(0, -1).map((von, i) => { const bis = grenzen[i + 1], pr = this.proben.filter(p => p.t >= von && p.t < bis), k = this.kam.filter(x => x.t > von + 0.08 && x.t < bis - 0.04); return { nr: i, von, bis, art: i ? sch.find(s => s.t === von)?.art || 'hart' : 'anfang', farben: mischePaletten((pr.length ? pr : this.proben.filter(p => Math.abs(p.t - (von + bis) / 2) < 1)).map(p => p.p), 6), kamera: kameraWort(k, bis - von) }; });
    return { dauer, breit: this.breit, hoch: this.hoch, szenen, farben: mischePaletten(this.proben.map(p => p.p), 8), texte, mitschrift: mit.map(({ text, von, bis }) => ({ text, von, bis })), saetze: saetze(mit), vektoren: this.vektoren, schnittTempo: grenzen.length > 2 ? median(szenen.map(s => s.bis - s.von)) : dauer };
  }
}

// Eine Untertitelspur hat eine Grundfarbe und höchstens zwei Betonungsfarben. Wurde bei einzelnen Wörtern die Umrandung für die Schrift gehalten, wird das hier berichtigt.
function einheitlich(s) {
  if (s.art !== 'untertitel') { for (const z of s.l) delete z.verlauf; return s; } const w = s.l.flatMap(z => z.zeilen.flatMap(q => (q.worte.length ? q.worte : [{ wort: q.text, farbe: q.f?.farbe }]))).filter(x => x.farbe), hell = c => { const [r, g, b] = ausHex(c); return r * 0.3 + g * 0.59 + b * 0.11; }, bunt = c => { const v = ausHex(c); return Math.max(...v) - Math.min(...v) > 70 && Math.max(...v) > 120; };
  const g = [], ges = w.reduce((n, x) => n + x.wort.length, 0) || 1; for (const x of w) { const c = ausHex(x.farbe), da = g.find(q => Math.hypot(...q.c.map((v, i) => v - c[i])) < (bunt(x.farbe) ? 95 : 80)); if (da) { da.n += x.wort.length; da.l.push(x); } else g.push({ c, n: x.wort.length, l: [x] }); }
  g.sort((a, b) => b.n - a.n); for (const q of g) { const m = [0, 1, 2].map(i => q.l.map(x => ausHex(x.farbe)[i]).sort((a, b) => a - b)[Math.floor(q.l.length / 2)]); q.farbe = `#${m.map(v => v.toString(16).padStart(2, '0')).join('')}`; }
  const helle = g.filter(q => hell(q.farbe) > 170 && !bunt(q.farbe)).sort((a, b) => b.n - a.n)[0], dunkle = g.filter(q => hell(q.farbe) < 75).reduce((n, q) => n + q.n, 0), grund = helle && helle.n > ges * 0.2 ? helle : g[0]; if (!grund) return s;
  const randIstDunkel = grund === helle && dunkle > 0 && dunkle < ges * 0.75, betont = g.filter(q => q !== grund && bunt(q.farbe) && q.n > ges * 0.03).slice(0, 2);
  const zu = c => { const v = ausHex(c); if (randIstDunkel && hell(c) < 75) return null; const nah = [grund, ...betont].map(q => [Math.hypot(...ausHex(q.farbe).map((x, i) => x - v[i])), q.farbe]).sort((a, b) => a[0] - b[0])[0]; return nah[0] < 150 ? nah[1] : grund.farbe; };
  const raender = s.l.flatMap(z => z.zeilen.map(q => q.f?.rand)).filter(Boolean), dunkelRand = randIstDunkel || raender.filter(c => hell(c) < 110).length > s.l.length * 0.2;
  for (const z of s.l) for (const q of z.zeilen) { for (const x of q.worte) x.farbe = zu(x.farbe) || (q.worte.some(y => betont.some(b => zu(y.farbe) === b.farbe)) && q.worte.length === 1 ? betont[0].farbe : grund.farbe); if (q.f) { q.f.farbe = zu(q.f.farbe) || grund.farbe; if (dunkelRand && hell(grund.farbe) > 120) q.f.rand = '#000000'; } }
  // Läuft die Betonung wie beim Karaoke über die Wörter? Dann merken, wann welches Wort dran ist.
  for (const z of s.l) { const n = z.zeilen.flatMap(q => q.worte).length, v = (z.verlauf || []).filter(q => q.f.length === n).map(q => ({ t: q.t, w: q.f.map(c => { const f = zu(c); return f && f !== grund.farbe ? betont.findIndex(b => b.farbe === f) + 1 : 0; }) })); z.verlauf = v.filter((q, i) => !i || q.w.join() !== v[i - 1].w.join()); if (z.verlauf.length < 2) delete z.verlauf; }
  s.farbe = grund.farbe; s.betont = betont.map(q => q.farbe); s.rand = dunkelRand && hell(grund.farbe) > 120 ? '#000000' : raender.length > s.l.length * 0.5 ? raender[Math.floor(raender.length / 2)] : null; return s;
}

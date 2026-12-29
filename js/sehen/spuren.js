// Aus vielen einzelnen Lesungen werden Textspuren: Welcher Text steht wann wo, in welcher Farbe, und ist er Untertitel, Titel oder ein Schild im Bild?
export const glatt = t => String(t).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '');
export function aehnlich(a, b) { // 1 = gleich, 0 = nichts gemeinsam
  a = glatt(a); b = glatt(b); if (a === b) return 1; const n = a.length, m = b.length; if (!n || !m) return 0; let v = Array.from({ length: m + 1 }, (_, i) => i);
  for (let i = 1; i <= n; i++) { const w = [i]; for (let j = 1; j <= m; j++) w[j] = Math.min(v[j] + 1, w[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = w; } return 1 - v[m] / Math.max(n, m);
}
const median = l => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const latein = t => { const l = (t.match(/\p{L}/gu) || []).length, r = (t.match(/\p{Script=Latin}/gu) || []).length; return !l || r / l > 0.6; };
export const taugt = z => { const t = z.text.trim(), n = (t.match(/[\p{L}\p{N}]/gu) || []).length; return n > 0 && z.sicher > (n === 1 ? 0.93 : 0.78) && !(n === 1 && !/[\p{Lu}\p{N}aIi]/u.test(t)) && (latein(t) || (z.sicher > 0.95 && n > 1)); };

// Zeilen, die zusammengehören (untereinander, gleich groß, höchstens drei), werden ein Block
export function reihen_(zeilen) {
  const l = [...zeilen].sort((a, b) => a.y - b.y || a.x - b.x), reihen = [];
  for (const z of l) { // nebeneinander: dieselbe Zeile in zwei Stücken („ERSTE   ZWEITE“)
    const r = reihen.find(q => Math.abs(q.y - z.y) < Math.min(q.h, z.h) * 0.35 && Math.max(q.h, z.h) / Math.min(q.h, z.h) < 1.3 && Math.abs(q.w || 0) < 0.03 && Math.abs(z.w || 0) < 0.03 && Math.max(q.x - q.b / 2, z.x - z.b / 2) - Math.min(q.x + q.b / 2, z.x + z.b / 2) < Math.min(q.h, z.h) * 0.6);
    if (!r) { reihen.push({ ...z, teile: [z] }); continue; } r.teile.push(z); r.teile.sort((a, b) => a.x - b.x); const x0 = Math.min(...r.teile.map(t => t.x - t.b / 2)), x1 = Math.max(...r.teile.map(t => t.x + t.b / 2)); r.x = (x0 + x1) / 2; r.b = x1 - x0; r.text = r.teile.map(t => t.text.trim()).join(' '); r.worte = r.teile.flatMap(t => t.worte || []); r.sicher = Math.min(...r.teile.map(t => t.sicher)); r.h = Math.max(...r.teile.map(t => t.h));
  }
  return reihen.map(z => ({ ...z, text: z.text.trim(), zh: z.h, w: z.w || 0, zeilen: [z] }));
}
// Zustände, die gleichzeitig verschwinden, untereinander stehen und gleich groß sind, gehören zusammen (zweizeilige Untertitel)
function zuBloecken(l) {
  const aus = [], x0 = z => z.x - z.b / 2, x1 = z => z.x + z.b / 2;
  for (const z of [...l].sort((p, q) => p.y - q.y || p.von - q.von)) {
    const b = aus.find(q => { const u = q.unten; return z !== u && Math.max(u.zh, z.zh) / Math.min(u.zh, z.zh) < 1.35 && z.y - u.y > u.zh * 0.4 && z.y - u.y < (u.zh + z.zh) * 0.85 && Math.abs(u.w - z.w) < 0.05 && Math.abs(q.bis - z.bis) < 0.16 && Math.min(q.bis, z.bis) - Math.max(q.von, z.von) > 0.5 * Math.min(q.bis - q.von, z.bis - z.von) && Math.min(x1(u), x1(z)) - Math.max(x0(u), x0(z)) > Math.min(u.b, z.b) * 0.5 && (Math.abs(u.x - z.x) < Math.max(u.b, z.b) * 0.1 + 6 || Math.abs(x0(u) - x0(z)) < u.zh * 0.4); });
    if (b) { b.teile.push(z); b.unten = z; b.von = Math.min(b.von, z.von); b.bis = Math.max(b.bis, z.bis); } else aus.push({ teile: [z], unten: z, von: z.von, bis: z.bis });
  }
  return aus.flatMap(b => (b.teile.length > 3 ? b.teile.map(z => ({ teile: [z] })) : [b])).map(({ teile }) => { if (teile.length === 1) return teile[0]; const l0 = Math.min(...teile.map(x0)), l1 = Math.max(...teile.map(x1)), y0 = Math.min(...teile.map(z => z.y - z.h / 2)), y1 = Math.max(...teile.map(z => z.y + z.h / 2)); return { ...teile[0], text: teile.map(z => z.text).join('\n'), von: Math.min(...teile.map(z => z.von)), bis: Math.max(...teile.map(z => z.bis)), x: (l0 + l1) / 2, y: (y0 + y1) / 2, b: l1 - l0, h: y1 - y0, zh: median(teile.map(z => z.zh)), oft: Math.max(...teile.map(z => z.oft)), sicher: Math.min(...teile.map(z => z.sicher)), verlauf: null, zeilen: teile.map(z => ({ ...z.zeilen[0], von: z.von })) }; });
}

// lesungen: [{ t, von, zone: [y0, y1] | null, zeilen }] nach Zeit. von = Zeit der Lesung davor in diesem Bereich. Gibt Zustände { text, von, bis, x, y, b, h, … } zurück.
export function zustaende(lesungen, dauer, hoch) {
  const offen = [], fertig = [];
  for (const l of lesungen) {
    const bl = reihen_(l.zeilen.filter(taugt)), frei = new Set(bl), innen = z => !l.zone || (z.y > l.zone[0] && z.y < l.zone[1]);
    for (const z of [...offen]) {
      if (!innen(z)) continue; let best = null, wert = 0.62; for (const b of frei) { const a = aehnlich(z.text, b.text), nah = Math.hypot(b.x - z.x, b.y - z.y) / Math.max(z.zh, 1); if (nah > 3.5 && a < 0.95) continue; const gleichlang = Math.min(z.b, b.b) / Math.max(z.b, b.b); const w = a - nah * 0.02 - (gleichlang < 0.75 ? 0.25 : 0); if (w > wert) { wert = w; best = b; } }
      if (best) { frei.delete(best); z.bis = l.t; z.verpasst = 0; z.lesungen.push({ t: l.t, ...best }); Object.assign(z, { x: best.x, y: best.y, b: best.b, h: best.h }); } else if (l.t > z.bis) { if (l.zone || ++z.verpasst > 1) { offen.splice(offen.indexOf(z), 1); z.ende = Math.min(l.t, z.weg ?? l.t); fertig.push(z); } else z.weg = l.t; }
    }
    for (const b of frei) offen.push({ ...b, von: l.t, vorher: l.von, bis: l.t, verpasst: 0, lesungen: [{ t: l.t, ...b }] });
  }
  for (const z of offen) { z.ende = z.weg ?? dauer; z.schluss = z.weg == null; fertig.push(z); }
  return ohneBlitzer(zuBloecken(fertig.filter(z => z.lesungen.length > 1 || z.sicher > 0.9).map(z => {
    // Mehrheit entscheidet über den Wortlaut, Lage aus der Mitte aller Messungen
    const stimmen = new Map(); for (const q of z.lesungen) stimmen.set(q.text, (stimmen.get(q.text) || 0) + q.sicher ** 4); const text = [...stimmen].sort((a, b) => b[1] - a[1])[0][0], gut = z.lesungen.filter(q => q.text === text), m = k => median(gut.map(q => q[k])), erst = gut[0];
    const weg = Math.hypot(z.lesungen.at(-1).x - z.lesungen[0].x, z.lesungen.at(-1).y - z.lesungen[0].y) / hoch;
    return { text, von: Math.max(0, (z.vorher == null || z.von - z.vorher > 1.3 ? z.von : (z.von + z.vorher) / 2)), bis: Math.min(dauer, z.schluss && dauer - z.bis < 2.2 ? dauer : z.ende - z.bis > 1.3 ? z.bis + 0.1 : (z.bis + z.ende) / 2), x: m('x'), y: m('y'), b: m('b'), h: m('h'), zh: m('zh'), w: m('w'), sicher: m('sicher'), oft: z.lesungen.length, weg, zeilen: (gut[Math.floor(gut.length / 2)] || erst).zeilen, verlauf: gut.map(q => ({ t: q.t, f: q.zeilen.flatMap(x => (x.worte || []).map(w => w.farbe)) })), };
  }))).sort((a, b) => a.von - b.von || a.y - b.y);
}
// Beim Einblenden wächst oder tippt sich ein Text auf. Die halben Fassungen davor sind keine eigenen Texte.
function ohneBlitzer(l) { const weg = new Set(); for (const z of l) if (z.bis - z.von < 0.22) { const n = l.find(q => q !== z && !weg.has(q) && Math.abs(q.von - z.bis) < 0.14 && Math.abs(q.y - z.y) < Math.max(q.zh, z.zh) * 0.8 && (q.bis - q.von) > (z.bis - z.von) * 0.9 && !folgt(z.text, q.text) && (glatt(q.text).includes(glatt(z.text)) || aehnlich(q.text, z.text) > 0.6)); if (n) { n.von = z.von; weg.add(z); } } return l.filter(z => !weg.has(z)); }

const folgt = (a, b) => { const p = glatt(a), q = glatt(b); return q.length > p.length && q.startsWith(p) && p.length > 1; };
// Ordnet Zustände in Spuren: untertitel (wechselt ständig an derselben Stelle), titel (steht fest über dem Bild), bild (Schild oder Aufdruck, gehört zur Szene)
export function spuren(zust, { dauer, breit, hoch, schnitte = [] }) {
  const baender = [], rest = [];
  for (const z of zust) { if (z.zh < hoch * 0.016 || Math.abs(z.w) > 0.12) { rest.push(z); continue; }
    const b = baender.filter(q => Math.abs(q.y - z.y) < Math.max(q.zh, z.zh) * 0.9 && Math.max(q.zh, z.zh) / Math.min(q.zh, z.zh) < 1.75).sort((p, q) => Math.abs(p.y - z.y) - Math.abs(q.y - z.y))[0]; if (b) { b.l.push(z); b.y = median(b.l.map(x => x.y)); b.zh = median(b.l.map(x => x.zh)); } else baender.push({ y: z.y, zh: z.zh, l: [z] }); }
  const aus = [], mittig = z => Math.abs(z.x - breit / 2) < breit * 0.09;
  // Untertitel sind groß, mittig und wechseln oft. Wer davon am meisten Fläche und Zeit hat, ist die Hauptspur.
  for (const b of baender) { const l = b.l.sort((p, q) => p.von - q.von), kurz = l.filter(z => z.bis - z.von < 3.5), mitte = l.filter(mittig).length / l.length, wechsel = new Set(l.map(z => glatt(z.text))).size, lagen = median(l.map(z => Math.abs(z.x - median(l.map(q => q.x))))) / breit, zeit = l.reduce((s, z) => s + z.bis - z.von, 0);
    b.punkte = wechsel >= 4 && kurz.length >= l.length * 0.7 && (mitte > 0.6 || lagen < 0.05) && zeit > Math.min(dauer * 0.12, 5) ? mitte * b.zh * l.filter(z => glatt(z.text).length > 1).reduce((s, z) => s + Math.min(1.5, z.bis - z.von), 0) : 0; }
  baender.sort((p, q) => q.punkte - p.punkte); const spitze = baender[0]?.punkte || 0;
  for (const b of baender) { const da = aus[0]; if (!b.punkte || (da && b.punkte < spitze * 0.3)) { rest.push(...b.l); continue; } if (da && Math.max(da.zh, b.zh) / Math.min(da.zh, b.zh) < 1.4 && b.l.every(z => !da.l.some(q => Math.min(q.bis, z.bis) - Math.max(q.von, z.von) > 0.3))) da.l.push(...b.l); else aus.push({ art: 'untertitel', y: b.y, zh: b.zh, l: b.l }); }
  // Dieselben Untertitel springen manchmal an eine andere Höhe: kurze, gleich große, mittige Texte in den Lücken gehören dazu
  const haupt = aus.filter(s => s.art === 'untertitel').sort((p, q) => q.l.length - p.l.length)[0];
  if (haupt) for (const z of [...rest]) if (z.zh / haupt.zh > 0.7 && z.zh / haupt.zh < 1.45 && z.bis - z.von < 3.5 && mittig(z) && Math.abs(z.w) < 0.06 && !haupt.l.some(q => Math.min(q.bis, z.bis) - Math.max(q.von, z.von) > 0.15 && !folgt(q.text, z.text))) { haupt.l.push(z); rest.splice(rest.indexOf(z), 1); }
  for (const s of aus) s.l.sort((p, q) => p.von - q.von);
  for (const z of rest) {
    const quer = schnitte.some(t => t > z.von + 0.3 && t < z.bis - 0.3), klein = z.zh < hoch * 0.02, dauert = z.bis - z.von, wandert = z.weg > 0.02, da = aus.find(s => s.art !== 'untertitel' && glatt(s.l[0].text) === glatt(z.text) && Math.abs(s.l[0].x - z.x) < breit * 0.05 && Math.abs(s.l[0].y - z.y) < hoch * 0.03);
    if (da) { da.l.push(z); if (quer) da.art = 'titel'; continue; } aus.push({ art: !wandert && Math.abs(z.w) < 0.09 && (quer || (!klein && dauert > 0.5 && (z.sicher > 0.9))) ? 'titel' : 'bild', y: z.y, zh: z.zh, l: [z] });
  }
  return aus.sort((p, q) => (p.art === 'untertitel' ? 0 : 1) - (q.art === 'untertitel' ? 0 : 1) || p.l[0].von - q.l[0].von);
}

// Fügt die Untertitel zum gesprochenen Text zusammen. Baut sich ein Satz Wort für Wort auf, zählt nur die volle Fassung.
export function mitschrift(spur) {
  const l = []; for (const z of spur?.l || []) { const text = z.text.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim(), vor = l.at(-1); if (vor && folgt(vor.text, text)) { vor.text = text; vor.bis = z.bis; vor.zustaende.push(z); continue; } if (vor && glatt(vor.text) === glatt(text) && z.von - vor.bis < 0.35) { vor.bis = z.bis; vor.zustaende.push(z); continue; } if (vor && z.von - vor.bis < 0.3 && z.bis - z.von < 0.35 && aehnlich(vor.text, text) > 0.75) { vor.bis = z.bis; vor.zustaende.push(z); continue; } l.push({ text, von: z.von, bis: z.bis, zustaende: [z] }); }
  return l;
}
// Ganze Sätze mit Zeiten: getrennt an Satzzeichen, sonst an Pausen
export function saetze(l) {
  const ohne = l.filter(x => /[.!?…]/.test(x.text)).length < l.length * 0.12; // Videos ohne Satzzeichen: an Pausen und nach etwa zwei Einblendungen trennen
  const aus = []; let s = null; for (const x of l) { if (s && (x.von - s.bis > (ohne ? 0.45 : 0.9) || ohne && s.text.length + x.text.length > 48)) s = null; if (!s) aus.push(s = { text: '', von: x.von, bis: x.bis }); s.text = s.text.endsWith('-') ? s.text + x.text : `${s.text} ${x.text}`.trim(); s.bis = x.bis; if (/[.!?…]["”“»']?$/.test(x.text) || s.text.length > 110) s = null; }
  return aus;
}

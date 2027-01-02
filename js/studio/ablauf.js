// Der Ablauf einer Studio-Vorlage: welche Szene wann kommt, auf Schwarz oder Weiß, und welche Bildidee dahinter steckt.
// ablaufAus liest ihn aus einem angesehenen Video, STUDIO ist der eingebaute Ablauf nach dem Vorbild des Besitzers.
export const STUDIO = { name: 'Studio', dauer: 21, szenen: [['zahl', 'dunkel', 1.07], ['satz', 'hell', 1.27], ['geraet', 'dunkel', 1.67], ['welle', 'dunkel', 1.07], ['blase', 'hell', 1.0], ['symbol', 'dunkel', 0.5], ['symbolan', 'hell', 0.9], ['platte', 'hell', 2.93], ['wucht', 'dunkel', 1.8], ['druck', 'hell', 1.4], ['code', 'dunkel', 0.8], ['frage', 'hell', 3.1], ['kommentar', 'dunkel', 3.4]].map(([form, welt, dauer]) => ({ form, welt, dauer })) };

// Die zweite eingebaute Machart: riesige Wörter, Schnitt auf Schlag, Schwarz, Weiß und eine kräftige Farbe. Die Szenen schreibt schlagtext.js
export const SCHLAG = { name: 'Schlag', stil: 'schlag', dauer: 72, farbe: '#ff2347', szenen: [] };
export const istSchlag = a => a?.stil === 'schlag';
// Aus dem schnellen Blick: Länge, Tempo, Farbe und wie oft der Grund hell oder farbig ist
export const schlagAus = b => ({ stil: 'schlag', dauer: +b.dauer.toFixed(1), farbe: b.farbe || '', schnitte: +b.schnitte.toFixed(2), teil: b.teil, szenen: b.szenen.map(({ welt, dauer }) => ({ form: 'wort', welt, dauer })) });
export const szenenZahl = a => (istSchlag(a) ? `${Math.round(a.dauer)} Sekunden, schnelle Schnitte` : `${a.szenen.length} Szenen`);

const helligkeit = f => { let s = 0, n = 0; for (const x of f || []) { const [r, g, b] = [1, 3, 5].map(i => parseInt(x.hex.slice(i, i + 2), 16)); s += (r * 0.299 + g * 0.587 + b * 0.114) * x.anteil; n += x.anteil; } return n ? s / n : 128; };
const rein = t => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
// Alle Schriftzeilen des Videos mit Zeit, Größe und Ort, ohne Wasserzeichen
const zeilenVon = b => b.texte.flatMap(t => t.l.map(z => ({ text: z.text, von: z.von, bis: Math.max(z.bis, z.von + 0.05), h: (z.zeilen?.[0]?.h || z.zh || z.h || 0) / (b.hoch || 1280), y: z.y / (b.hoch || 1280), id: t.id }))).filter(z => rein(z.text) && z.bis - z.von < b.dauer * 0.75);

// Passt das Video zur Studio-Vorlage? Fast jedes Bild ist Schrift auf ruhigem Grund, und die Schrift ist groß und wechselt schnell
export function studioWert(b) {
  if (!b?.texte?.length) return 0; const z = zeilenVon(b), grund = b.szenen.reduce((a, s) => a + (s.bis - s.von) * Math.min(1, (s.farben || []).slice(0, 2).reduce((x, f) => x + f.anteil, 0)), 0) / Math.max(0.1, b.dauer), n = Math.ceil(b.dauer * 4); let da = 0, gross = 0; for (let i = 0; i < n; i++) { const t = (i + 0.5) / 4, l = z.filter(x => t >= x.von - 0.15 && t <= x.bis + 0.15); if (l.length) da++; if (l.some(x => x.h > 0.036)) gross++; }
  const look = (b.look || []).find(l => /Schrift|Grafik|Typo/i.test(l.wort))?.w || 0, figuren = b.szenen.filter(s => (s.wer || []).some(w => w.w > 0.45)).length / b.szenen.length; return Math.max(0, Math.min(1, 0.35 * da / n + 0.25 * gross / n + 0.3 * Math.max(0, (grund - 0.55) / 0.4) + 0.35 * look - 0.45 * figuren));
}

const KOMM = /\b(?:kommentar\w*|comments?)\b/i, CODEWORT = /\b(?:while|def|return|import|const|function|true:|if\s*["(])|[={}();]{1,}/i;
export function ablaufAus(b) {
  const z = zeilenVon(b), grenzen = new Set([0]); for (const s of b.szenen) if (s.von > 0.25) grenzen.add(+s.von.toFixed(2));
  // Wechselt die ganze Schrift, ohne dass der Grund wechselt, ist das auch eine neue Szene
  for (const t of z.map(x => x.von).sort((a, c) => a - c)) { if (t < 0.3 || [...grenzen].some(g => Math.abs(g - t) < 0.4)) continue; const vor = z.filter(x => x.von < t - 0.08 && x.bis >= t - 0.5), lebt = vor.filter(x => x.bis > t + 0.12 || z.some(y => y.von >= t - 0.12 && y.von < t + 0.3 && (rein(y.text).startsWith(rein(x.text)) || rein(x.text).length > 2 && rein(y.text).includes(rein(x.text))))); if (vor.length && !lebt.length) grenzen.add(+t.toFixed(2)); }
  const g = [...grenzen].sort((a, c) => a - c); g.push(b.dauer); let l = []; for (let i = 0; i < g.length - 1; i++) { if (g[i + 1] - g[i] < 0.34 && l.length) { l.at(-1).bis = g[i + 1]; continue; } l.push({ von: g[i], bis: g[i + 1] }); }
  l = l.map((s, i) => {
    const m = (s.von + s.bis) / 2, sz = b.szenen.findLast(x => m >= x.von) || b.szenen[0], t = z.filter(x => x.bis > s.von + 0.12 && x.von < s.bis - 0.12), alle = t.map(x => x.text).join(' '), ende = t.filter(x => x.bis > s.bis - 0.35), fest = [...new Map(ende.map(x => [rein(x.text), x])).values()], hell = helligkeit(sz.farben), dinge = (sz.ding || []).filter(d => d.w > 0.12).map(d => d.wort).join(' ');
    const zahlen = t.filter(x => /^\D{0,2}\d[\d.,]*\D{0,2}$/.test(x.text.trim()) && x.h > 0.05), waechst = t.some(x => x.text.length > 1 && x.h < 0.05 && t.filter(y => y !== x && y.id !== x.id && Math.abs(y.y - x.y) < 0.03 && y.text.length > x.text.length && y.text.startsWith(x.text.slice(0, 3))).length), klein = fest.filter(x => x.h < 0.05 && x.text.length < 16 && x.y > 0.5);
    const groesste = Math.max(0, ...t.map(x => x.h)), worte = [...new Set(alle.split(/\s+/).map(rein))].filter(Boolean).length; let form;
    if (KOMM.test(alle)) form = 'kommentar'; else if (/\?/.test(alle) || klein.length > 3) form = 'frage'; else if (zahlen.length && !i || zahlen.length > 1) form = 'zahl'; else if (CODEWORT.test(alle)) form = 'code'; else if (waechst) form = 'blase'; else if (/lampe|birne/i.test(dinge)) form = 'symbolan'; else if (/bildschirm|computer|laptop|fernseher|platine/i.test(dinge) && s.bis - s.von > 1.9) form = 'platte'; else if (/handy|app-symbol|bildschirm|gerät/i.test(dinge)) form = 'geraet'; else if (groesste > 0.095) form = 'wucht'; else form = 'offen';
    return { form, welt: hell > 118 ? 'hell' : 'dunkel', dauer: +(s.bis - s.von).toFixed(2), von: +s.von.toFixed(2), worte, text: fest.map(x => x.text.replace(/\n/g, ' ')).join(' ').slice(0, 90) };
  });
  // Kurz dunkel, dann hell mit demselben Zeichen: das ist das Licht, das angeht
  l.forEach((s, i) => { if (s.form === 'symbolan' && l[i - 1] && l[i - 1].dauer < 0.9 && l[i - 1].welt !== s.welt) l[i - 1].form = 'symbol'; if (s.form === 'symbolan' && !(l[i - 1]?.form === 'symbol')) s.form = 'offen'; });
  // Dasselbe Video wie das Vorbild (auch als kürzerer Ausschnitt)? Dann sind alle Bildideen schon bekannt
  let t = 0; const soll = STUDIO.szenen.map(s => { const v = t; t += s.dauer; return v; }), treffer = soll.filter((v, i) => v < b.dauer - 0.3 && l.some(s => Math.abs(s.von - v) < 0.22 && s.welt === STUDIO.szenen[i].welt)).length, moeglich = soll.filter(v => v < b.dauer - 0.3).length;
  if (treffer >= 6 && treffer >= moeglich * 0.8 && Math.abs(l.length - moeglich) < 3) l = STUDIO.szenen.slice(0, moeglich).map((s, i) => ({ ...s, von: soll[i], worte: 0, text: '' }));
  let g1 = 0; l.forEach(s => { if (s.form === 'geraet' && g1++) s.form = 'offen'; }); // das Gerät hat nur einen Auftritt
  return { dauer: b.dauer, szenen: verteile(l), farbe: farbeAus(b) };
}
// Bildideen, die der Bot im Video nicht sicher erkannt hat, füllt er so auf, dass sich nichts direkt wiederholt
function verteile(l) {
  const n = l.length, geraet = l.some(s => s.form === 'geraet'), vorrat = ['welle', 'druck', 'schnitt', 'balken', 'liste']; let nr = 0;
  return l.map((s, i) => { if (s.form !== 'offen') return s; let f; if (i === 0) f = 'satz'; else if (i < 3 && !geraet && !l.slice(0, i).some(x => x.form === 'geraet') && (i === 2 || n < 7)) { f = 'geraet'; l[i] = { ...s, form: f }; } else if (i === 1 || s.dauer < 0.7) f = 'satz'; else { f = vorrat[nr++ % vorrat.length]; if (l[i - 1]?.form === f) f = vorrat[nr++ % vorrat.length]; } return { ...s, form: f }; });
}
function farbeAus(b) { let best = null; for (const s of b.szenen) for (const f of s.farben || []) { const [r, g, c] = [1, 3, 5].map(i => parseInt(f.hex.slice(i, i + 2), 16)), mx = Math.max(r, g, c), mn = Math.min(r, g, c), satt = mx ? (mx - mn) / mx : 0; if (satt > 0.5 && mx > 110 && f.anteil > 0.004) { const w = satt * Math.sqrt(f.anteil); if (!best || w > best.w) best = { w, hex: f.hex }; } } return best?.hex || ''; }

// ---------- Vorlagen merken: der Ablauf jedes Videos, das schon einmal Vorbild war
const ORT = 'wva.vorlagen';
export const vorlagen = () => { try { const l = JSON.parse(localStorage.getItem(ORT)); return Array.isArray(l) ? l : []; } catch { return []; } };
export function merkeVorlage(name, ablauf, id = '') { const l = vorlagen().filter(v => v.name !== name && !(id && v.id === id)); l.unshift({ name, id, zeit: Date.now(), ablauf: { ...(istSchlag(ablauf) && { stil: 'schlag', schnitte: ablauf.schnitte, teil: ablauf.teil }), dauer: ablauf.dauer, farbe: ablauf.farbe || '', szenen: ablauf.szenen.map(({ form, welt, dauer }) => ({ form, welt, dauer })) } }); try { localStorage.setItem(ORT, JSON.stringify(l.slice(0, 20))); } catch { /* Speicher voll: die eingebaute Vorlage bleibt */ } }
export const vergissVorlage = name => { try { localStorage.setItem(ORT, JSON.stringify(vorlagen().filter(v => v.name !== name))); } catch { /* egal */ } };

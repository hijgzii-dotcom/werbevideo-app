// Lesen und Hören gegeneinander prüfen: Was gesagt, aber nicht gelesen wurde, schaut der Bot noch einmal genau an. Und die Satzzeichen aus dem Gehörten ordnen Untertitel ohne Punkte zu Sätzen.
import { glatt, aehnlich } from './spuren.js';
const ZIFFER = /^\d/;
// Untertitelwörter mit geschätzten Zeiten
export const leseworte = mit => mit.flatMap((m, nr) => { const w = m.text.split(/\s+/).filter(x => glatt(x)); const je = (m.bis - m.von) / Math.max(1, w.length); return w.map((text, i) => ({ text, nr, i, letztes: i === w.length - 1, von: m.von + je * i, bis: m.von + je * (i + 1), a: m.von, e: m.bis })); });
// Paare [gelesen, gehört] mit größter Übereinstimmung, Reihenfolge bleibt erhalten
export function ordne(l, h) {
  const n = l.length, m = h.length, W = m + 1, s = new Float32Array((n + 1) * W), weg = new Uint8Array((n + 1) * W);
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) { const a = l[i - 1], b = h[j - 1], dt = Math.max(0, Math.max(a.a, b.von) - Math.min(a.e, b.bis)); let w = -1; if (dt < 1.1) { const g = aehnlich(a.text, b.text); w = g > 0.55 ? g - dt * 0.2 : ZIFFER.test(a.text) && dt < 0.4 ? 0.3 : -1; } const k = i * W + j, d = w > 0 ? s[k - W - 1] + w : -1, o = s[k - W], q = s[k - 1]; if (d >= o && d >= q) { s[k] = d; weg[k] = 1; } else if (o >= q) { s[k] = o; weg[k] = 2; } else { s[k] = q; weg[k] = 3; } }
  const p = []; for (let i = n, j = m; i && j;) { const w = weg[i * W + j]; if (w === 1) { p.push([i - 1, j - 1]); i--; j--; } else if (w === 2) i--; else j--; } return p.reverse();
}
// Zeiten, in denen gesprochen, aber kein passender Untertitel gelesen wurde. Nur wenn die Untertitel sonst dem Ton folgen.
export function luecken(mit, worte) {
  if (mit.length < 3 || !worte?.length) return []; const l = leseworte(mit), p = ordne(l, worte), da = new Set(p.map(x => x[1])); if (p.length < worte.length * 0.35) return [];
  const aus = []; worte.forEach((w, i) => { if (da.has(i)) return; const v = aus.at(-1); if (v && w.von - v.bis < 0.3) { v.bis = w.bis; v.n++; } else aus.push({ von: w.von, bis: w.bis, n: 1 }); }); return aus.map(x => ({ ...x, von: Math.max(0, x.von - 0.15), bis: x.bis + 0.15 }));
}
// Sätze aus Untertiteln: getrennt wird, wo auch die Stimme einen Satz beendet
export function saetzeMitTon(mit, worte) {
  if (!worte?.length || mit.length < 3) return null; const l = leseworte(mit), p = ordne(l, worte); if (p.length < l.length * 0.6) return null; const ende = new Set(), letztesVon = new Map(); l.forEach((w, i) => { if (w.letztes) letztesVon.set(i, w.nr); });
  for (const [i, j] of p) if (letztesVon.has(i) && /[.!?…]$/.test(worte[j].text)) ende.add(l[i].nr); const aus = []; let s = null;
  mit.forEach((x, i) => { if (s && x.von - s.bis > 1.4) s = null; if (!s) aus.push(s = { text: '', von: x.von, bis: x.bis }); s.text = s.text.endsWith('-') ? s.text + x.text : `${s.text} ${x.text}`.trim(); s.bis = x.bis; if (ende.has(i) || /[.!?…]["”“»']?$/.test(x.text) || s.text.length > 150) s = null; }); return aus;
}
// Der ganze gesprochene Text in Sätzen, für Fragen, Suche und Nachbau
export function gesagt(worte) { const aus = []; let s = null; for (const w of worte || []) { if (s && w.von - s.bis > 1.6) s = null; if (!s) aus.push(s = { text: '', von: w.von, bis: w.bis }); s.text = `${s.text} ${w.text}`.trim(); s.bis = w.bis; if (/[.!?…]$/.test(w.text)) s = null; } return aus; }
// Einzelne Untertitelwörter, die der Bot für Schilder im Bild hielt, gehören dazu, wenn genau dieses Wort gerade gesagt wird
export function sammleEin(r, worte) {
  const u = r.texte.find(t => t.art === 'untertitel'); if (!u || !worte?.length) return 0; const p = ordne(leseworte(r.mitschrift), worte), da = new Set(p.map(x => x[1])), frei = worte.filter((w, i) => !da.has(i)); let n = 0;
  for (const s of r.texte) if (s !== u && s.art !== 'untertitel') for (const z of [...s.l]) { const t = z.text.replace(/\n/g, ' '), w = t.split(/\s+/).length; if (z.bis - z.von > 3 || Math.abs(z.y - u.y) > u.zh * 2.4 || z.zh / u.zh > 1.8 || z.zh / u.zh < 0.55 || Math.abs(z.x - r.breit / 2) > r.breit * 0.14) continue; const passt = frei.filter(q => q.bis > z.von - 0.35 && q.von < z.bis + 0.35).map(q => q.text).join(' '); if (!passt || !(w === 1 ? passt.split(' ').some(q => aehnlich(q, t) > 0.74) : aehnlich(passt, t) > 0.7)) continue; if (u.l.some(q => Math.min(q.bis, z.bis) - Math.max(q.von, z.von) > 0.12)) continue; s.l.splice(s.l.indexOf(z), 1); u.l.push(z); n++; }
  if (n) { u.l.sort((a, b) => a.von - b.von); r.texte = r.texte.filter(s => s.l.length); r.texte.forEach((s, i) => { s.id = i; }); } return n;
}
// Lesefehler berichtigen: „saus“ gibt es nicht, gesagt wurde „says“
export function berichtige(r, worte, rang) {
  const u = r.texte.find(t => t.art === 'untertitel'); if (!u || !rang) return 0; const kennt = w => rang.has(w.toLowerCase().replace(/[^\p{L}']/gu, '')); let n = 0;
  for (const z of u.l) for (const q of z.zeilen) q.text = q.text.split(/(\s+)/).map(w => { const k = glatt(w); if (k.length < 3 || /\d/.test(k) || kennt(w)) return w; const h = worte.filter(x => x.bis > z.von - 0.4 && x.von < z.bis + 0.4 && x.sicher > 0.7).map(x => [aehnlich(x.text, w), x.text.replace(/[^\p{L}'-]/gu, '')]).sort((a, b) => b[0] - a[0])[0]; if (!h || h[0] < 0.6 || h[0] === 1 || !kennt(h[1]) || Math.abs(h[1].length - k.length) > 2) return w; n++; const gross = w === w.toUpperCase(), m = /^([^\p{L}]*)(.*?)([^\p{L}]*)$/su.exec(w); return m[1] + (gross ? h[1].toUpperCase() : /^\p{Lu}/u.test(m[2]) ? h[1][0].toUpperCase() + h[1].slice(1) : h[1][0].toLowerCase() + h[1].slice(1)) + m[3]; }).join('');
  if (n) for (const z of u.l) z.text = z.zeilen.map(q => q.text).join('\n'); return n;
}

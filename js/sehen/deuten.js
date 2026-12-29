// Aus Zahlen wird Bedeutung: Jede Szene bekommt Ort, Personen, Dinge und Tageszeit, das ganze Video einen Look.
const VON_LOOK = { wuerfel: 'welt-wuerfel', klotz: 'welt-klotz', lowpoly: 'welt-lowpoly', rund: 'welt-rund', flach: 'film-flach', dunkel: 'film-dunkel', anime: 'film-anime', comic: 'film-comic', knete: 'welt-knete', papier: 'film-papier', pixel: 'film-pixel', kreide: 'film-kreide', skizze: 'film-heft', filz: 'welt-filz', neon: 'film-nacht', konsole: 'welt-konsole' };
export const stilFuer = look => VON_LOOK[look] || null;
const sanft = l => { const m = Math.max(...l), e = l.map(x => Math.exp(x - m)), s = e.reduce((a, b) => a + b, 0); return e.map(x => x / s); };
export function deute(r, { skala, liste, werte }) {
  const m = r.vektoren[0]?.v.length || 512, arten = [...new Set(liste.map(l => l[0]))], ix = Object.fromEntries(arten.map(a => [a, liste.map((l, i) => i).filter(i => liste[i][0] === a)]));
  const punkte = v => { const s = new Float32Array(liste.length); for (let i = 0; i < liste.length; i++) { let x = 0; for (let j = 0; j < m; j++) x += werte[i * m + j] * v[j]; s[i] = x / skala * 100; } return s; };
  const p = r.vektoren.map(x => ({ t: x.t, s: punkte(x.v) })), wert = (l, art, n = 4) => { if (!l.length) return []; const summe = ix[art].map(() => 0); for (const x of l) sanft(ix[art].map(i => x.s[i])).forEach((w, j) => { summe[j] += w / l.length; }); return summe.map((w, j) => ({ id: liste[ix[art][j]][1], wort: liste[ix[art][j]][2], w })).sort((a, b) => b.w - a.w).slice(0, n); };
  r.look = wert(p, 'look', 5); r.stil = stilFuer(r.look[0]?.id); r.hauptorte = wert(p, 'ort', 4);
  for (const s of r.szenen) { let l = p.filter(x => x.t >= s.von && x.t < s.bis); if (!l.length) l = p.length ? [p.reduce((a, b) => (Math.abs(b.t - (s.von + s.bis) / 2) < Math.abs(a.t - (s.von + s.bis) / 2) ? b : a))] : []; for (const art of ['ort', 'wer', 'ding', 'tun', 'gefuehl', 'zeit', 'blick']) s[art] = wert(l, art, 3);
    s.texte = r.texte.filter(q => q.art !== 'untertitel').flatMap(q => q.l.filter(z => Math.min(z.bis, s.bis) - Math.max(z.von, s.von) > 0.15).map(z => ({ text: z.text, art: q.art }))); s.gesagt = r.mitschrift.filter(z => (z.von + z.bis) / 2 >= s.von && (z.von + z.bis) / 2 < s.bis).map(z => z.text).join(' '); s.satz = beschreibe(s); }
  r.kern = kern(r); delete r.vektoren; return r;
}
const sicher = (l, ab) => (l?.[0]?.w >= ab ? l[0] : null);
// Ein Satz, der nur sagt, was der Bot wirklich erkannt hat. Unsicheres bekommt „vielleicht“ oder fällt weg.
export function beschreibe(s) {
  const wer = sicher(s.wer, 0.3), ort = sicher(s.ort, 0.3), tun = sicher(s.tun, 0.42), ding = sicher(s.ding, 0.42), zeit = s.zeit?.[0]?.w > 0.6 ? s.zeit[0] : null, teile = [];
  if (wer && wer.id !== 'niemand') teile.push(`${wer.w < 0.45 ? 'vielleicht ' : ''}${wer.wort}${tun ? ` (${tun.wort})` : ''}`); else if (tun && !wer) teile.push(`jemand ${tun.wort}`); if (ort && ort.id !== 'leer') teile.push(`${ort.w < 0.45 ? 'vielleicht ' : ''}Ort: ${ort.wort}`); else if (ort) teile.push('einfarbiger Hintergrund'); if (ding && !(wer && wer.id !== 'niemand' && ding.w < 0.55)) teile.push(ding.wort); if (zeit && ['nacht', 'abend', 'regen', 'schnee', 'nebel'].includes(zeit.id)) teile.push(zeit.wort);
  const t = teile.join(', '); return t ? t[0].toUpperCase() + t.slice(1) : 'Das Bild erkenne ich nicht sicher';
}
function kern(r) { const l = r.look[0], unter = r.texte.find(t => t.art === 'untertitel'); return { dauer: Math.round(r.dauer), look: l?.wort || '', lookSicher: l?.w || 0, szenen: r.szenen.length, tempo: r.schnittTempo, untertitel: !!unter, farben: r.farben.slice(0, 5).map(f => f.name), ton: r.ton?.wort || '' }; }

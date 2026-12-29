// Welche Stücke des Videos kommen in welcher Reihenfolge und wie schnell? Reine Rechnung.
export function schnittplan(bericht, ops) {
  const D = bericht.dauer, hinweise = []; let l = bericht.szenen.map((s, i) => ({ von: s.von, bis: s.bis, nr: i + 1 })), tempo = 1; const zahl = l.length;
  for (const o of ops) if (o.art === 'szenentausch') { const a = l.findIndex(s => s.nr === o.a), b = l.findIndex(s => s.nr === o.b); if (a < 0 || b < 0) hinweise.push(`Das Video hat nur ${zahl} Szenen.`); else [l[a], l[b]] = [l[b], l[a]]; }
  for (const o of ops) if (o.art === 'szeneweg') { const nr = o.nr === -1 ? zahl : o.nr; if (l.length < 2) hinweise.push('Die einzige Szene kann ich nicht wegnehmen.'); else if (!l.some(s => s.nr === nr)) hinweise.push(`Eine Szene ${nr} gibt es nicht, das Video hat ${zahl}.`); else l = l.filter(s => s.nr !== nr); }
  const ohne = (a, b) => { l = l.flatMap(s => (s.bis <= a || s.von >= b ? [s] : [{ ...s, bis: a }, { ...s, von: b }].filter(x => x.bis - x.von > 0.04))); };
  for (const o of ops) { if (o.art === 'stueckweg') ohne(o.von, o.bis); if (o.art === 'bereich') { const bis = o.endeWeg ? D - o.endeWeg : o.bis ?? D; if (bis - o.von < 0.3 || o.von >= D) { hinweise.push('Dann bliebe nichts vom Video übrig, diesen Schnitt lasse ich weg.'); continue; } ohne(-1, o.von); ohne(bis, D + 1); } }
  if (!l.length) { l = [{ von: 0, bis: D, nr: 1 }]; hinweise.push('Dann bliebe nichts vom Video übrig, ich schneide nichts weg.'); }
  // nahtlose Stücke zusammenfassen
  l = l.reduce((a, s) => { const v = a.at(-1); if (v && Math.abs(v.bis - s.von) < 0.001) v.bis = s.bis; else a.push({ von: s.von, bis: s.bis }); return a; }, []);
  const roh = l.reduce((n, s) => n + s.bis - s.von, 0); for (const o of ops) { if (o.art === 'tempo') tempo = o.faktor; if (o.art === 'laenge') { const ziel = o.sek || roh * o.anteil, f = roh / ziel; if (f > 1.35) { tempo = 1.35; let weg = roh - ziel * 1.35; for (let i = l.length - 1; i >= 0 && weg > 0.01; i--) { const n = Math.min(weg, l[i].bis - l[i].von); l[i].bis -= n; weg -= n; } l = l.filter(s => s.bis - s.von > 0.04); hinweise.push(`Nur schneller machen klänge gehetzt, darum spiele ich es 35 % schneller und kürze am Ende.`); } else if (f < 0.6) { tempo = 0.6; hinweise.push(`Auf ${Math.round(ziel)} Sekunden strecken geht nicht ohne Ruckeln, es werden ${Math.round(roh / 0.6)}.`); } else tempo = f; } }
  let t = 0; for (const s of l) { s.ab = t; t += (s.bis - s.von) / tempo; } return { teile: l, tempo, dauer: t, gleich: l.length === 1 && l[0].von < 0.01 && Math.abs(l[0].bis - D) < 0.05 && tempo === 1, hinweise };
}
export const neueZeit = (plan, t) => { const s = plan.teile.find(x => t >= x.von - 0.001 && t <= x.bis + 0.001); return s ? s.ab + (t - s.von) / plan.tempo : null; };

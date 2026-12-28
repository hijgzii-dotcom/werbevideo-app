// Skizzen: je Zeile ein echtes Bild aus dem Film, bevor das ganze Video gebaut wird. So sieht der Nutzer in Sekunden, ob der Bot ihn verstanden hat.
import { zerlege } from './sprechtext.js';
import { stummeSaetze } from './tonwahl.js';
export async function skizzen(skript, beiBild, abbruch = () => false, breite = 270) {
  const [V, D, F, S] = await Promise.all([import('./video.js'), import('./film/drehbuch.js'), import('./film/film.js'), import('./film/stift.js')]), welt = skript.stil.startsWith('welt'), W = welt ? await import('./film3d/film3d.js') : null, alt = W && { ...W.technik };
  await (await import('./film/gehirn.js')).ladeGehirn(); const sk = D.verfilme(JSON.parse(JSON.stringify(skript))), saetze = sk.szenen.flatMap(s => { const z = zerlege(s.text); return Array.from({ length: z.at(-1).satz + 1 }, (_, i) => z.filter(w => w.satz === i).map(w => w.wort).join(' ')); }), plan = V.bauePowerplan(sk, stummeSaetze(saetze, sk.tempo || 1), 8000);
  await F.ladeSchriftFilm(plan); if (W) Object.assign(W.technik, { skala: 0.5, ao: false }); const b = S.flaeche(1080, 1920), g = b.getContext('2d');
  try { await (W ? W.ladeWelt : F.ladeFilm)(plan); const je = new Map(); for (const k of plan.schuesse) { const nr = plan.szenen.findLastIndex(s => k.start >= s.start - 0.05), wert = x => x.ende - x.start + (/luft|karte|detail/.test(x.blick) ? -9 : 0); if (!je.has(nr) || wert(k) > wert(je.get(nr))) je.set(nr, k); }
    for (const [nr, k] of je) { if (abbruch()) return; (W ? W.zeichneWelt : F.zeichneFilm)(g, k.start + (k.ende - k.start) * 0.62, plan); const c = document.createElement('canvas'); c.width = breite; c.height = Math.round(breite * 16 / 9); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); beiBild(nr, c); await new Promise(r => setTimeout(r)); }
  } finally { if (W) Object.assign(W.technik, alt); }
}

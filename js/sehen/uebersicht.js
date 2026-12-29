// Das Videogedächtnis zum Ansehen: feste Regeln, eigene Stile und Wörter, alle Videos mit Suche, dazu Sichern und Zurückholen.
import { alle, sucheVideos, vergissVideo } from './archiv.js';
import { lehre, merkeLehre, sichern, zurueckholen } from './merker.js';
import { sagWunsch } from './wunsch.js';
import { oeffneFrueheres, videoReihe, videoOffen, schliesseVideo } from './karte.js';
import { ladeWoerter } from './wort.js';
import { inApp, teile } from '../handyapp.js';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const knopf = (cls, text, tun) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', tun); return b; };
let lauf = 0;
export async function zeigeVideogedaechtnis(ort, umfeld, neu) {
  if (!ort) return; const nr = ++lauf, L = lehre(), videos = await alle(); if (nr !== lauf) return; const kinder = [];
  const reihe = (titel, l, text, weg) => { if (!l.length) return; const ul = el('ul', 'liste'); l.forEach((x, i) => { const li = el('li'); li.append(...text(x), ' ', knopf('klein', 'Vergessen', () => { weg(i); neu(); })); ul.append(li); }); kinder.push(el('p', 'angabe fett', titel), ul); }, fett = (a, b) => [el('b', null, `${a}: `), b];
  reihe('Das mache ich bei jedem Video', L.immer, x => [sagWunsch(x.op)], i => { L.immer.splice(i, 1); merkeLehre(L); }); reihe('Deine eigenen Stile', L.stile, x => fett(x.name, x.ops.map(sagWunsch).join(' · ')), i => { L.stile.splice(i, 1); merkeLehre(L); }); reihe('Deine eigenen Wörter', L.woerter, x => fett(x.wort, x.sinn), i => { L.woerter.splice(i, 1); merkeLehre(L); });
  if (videos.length) {
    const box = el('div'), feld = el('input'), mehr = el('p', 'klein-text'); feld.type = 'search'; feld.placeholder = 'Suchen, zum Beispiel: Kuh, gestern, Häftling'; feld.setAttribute('aria-label', 'Videos durchsuchen'); let anfrage = 0;
    const zeige = l => { box.replaceChildren(videoReihe(l.slice(0, 24), e => { oeffneFrueheres(e, umfeld).then(x => x.kasten?.scrollIntoView({ block: 'center' })); })); [...box.firstChild.children].forEach((k, i) => { const e = l[i], h = el('div', 'kachelbox'), w = knopf('klein', 'Vergessen', async () => { if (!w.dataset.sicher) { w.dataset.sicher = '1'; w.textContent = 'Wirklich?'; return; } if (videoOffen()?.id === e.id) schliesseVideo(); await vergissVideo(e.id); neu(); }); k.replaceWith(h); h.append(k, w); }); mehr.textContent = l.length ? (l.length > 24 ? `und ${l.length - 24} weitere, such danach` : '') : 'Dazu finde ich nichts.'; };
    feld.addEventListener('input', async () => { const n = ++anfrage, t = feld.value.trim(); if (!t) { zeige(videos); return; } await ladeWoerter(); const p = await sucheVideos(t, { liste: videos }); if (n === anfrage) zeige(p.filter(x => x.wert > 0.3).map(x => x.e)); }); kinder.push(el('p', 'angabe fett', `Videos, die ich kenne (${videos.length})`), feld, box, mehr); zeige(videos);
  }
  const status = el('p', 'hinweis'), wahl = el('input'); status.setAttribute('role', 'status'); wahl.type = 'file'; wahl.accept = '.json,application/json'; wahl.hidden = true; wahl.addEventListener('change', async () => { const d = wahl.files[0]; wahl.value = ''; if (!d) return; try { const r = await zurueckholen(d); neu(); umfeld.blase('bot', `Gedächtnis zurückgeholt: ${r.videos} Videos und ${r.fakten} Merksätze sind dazugekommen.`); } catch (e) { status.textContent = e.message; } });
  const r = el('div', 'urteil'); if (videos.length || L.immer.length || L.stile.length || L.woerter.length) r.append(knopf('neu', 'Gedächtnis sichern', async () => { const b = await sichern(), name = `nip-nap-gedaechtnis-${new Date().toISOString().slice(0, 10)}.json`; if (inApp) { teile(new File([b], name, { type: 'application/json' })); return; } const a = el('a'), u = URL.createObjectURL(b); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2e4); status.textContent = 'Gesichert, ohne die Videodateien. Löschst du die App oder wechselst das Handy, holst du damit alles zurück.'; })); r.append(knopf('neu', 'Gedächtnis zurückholen', () => wahl.click()), wahl); kinder.push(r, status); ort.replaceChildren(...kinder);
}

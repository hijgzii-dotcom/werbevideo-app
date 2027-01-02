// Der gelesene Text so geordnet, wie ein Mensch ihn liest: Spalten nacheinander, Zeilen zusammen, Tabellen mit den Namen ihrer Spalten, Balken mit ihrer Höhe.
// Das Modell bekommt diesen Text zum Bild dazu. Liegt alles durcheinander, antwortet es falsch.
import { verdecke } from './sinn.js';
const mitteY = z => (z.y0 + z.y1) / 2, hoch = z => z.y1 - z.y0, median = l => [...l].sort((x, y) => x - y)[l.length >> 1] || 0;

// Zeilen, die auf einer Höhe stehen, gehören in eine Reihe
function reihen(l) {
  const r = []; for (const z of [...l].sort((a, b) => mitteY(a) - mitteY(b))) { const x = r.find(q => Math.abs(mitteY(z) - q.y) < Math.min(hoch(z), q.h) * 0.45 && !q.l.some(w => Math.min(w.x1, z.x1) - Math.max(w.x0, z.x0) > 4)); if (x) { x.l.push(z); x.y = x.l.reduce((s, w) => s + mitteY(w), 0) / x.l.length; } else r.push({ y: mitteY(z), h: hoch(z), l: [z] }); }
  for (const q of r) q.l.sort((a, b) => a.x0 - b.x0); return r.sort((a, b) => a.y - b.y);
}
// Nebeneinander liegende Bereiche (Seitenleiste, Liste, Inhalt) trennt eine Lücke von oben bis unten. In einer Tabelle stehen die Zeilen dabei auf gleicher Höhe, dann bleibt alles zusammen.
function bereiche(l, B, tief = 0) {
  if (l.length < 6 || tief > 4) return [l]; const s = [...l].sort((a, b) => a.x0 - b.x0), h = median(l.map(hoch)); let bis = s[0].x1, best = null;
  for (let i = 1; i < s.length; i++) { const d = s[i].x0 - bis; if (d > h * 0.7) { const li = s.slice(0, i), re = s.slice(i), klein = li.length < re.length ? li : re, gross = klein === li ? re : li, gleich = klein.filter(z => gross.some(w => Math.abs(mitteY(w) - mitteY(z)) < hoch(z) * 0.2)).length / klein.length; if (klein.length > 2 && gleich < 0.65 && (!best || d > best.d)) best = { d, li, re }; } bis = Math.max(bis, s[i].x1); }
  return best ? [...bereiche(best.li, B, tief + 1), ...bereiche(best.re, B, tief + 1)] : [l];
}
const ZAHL = /^[\s\d.,:%€$+\-–/x×✓✔✗]+$/u;
const WERT = /^[\s\d.,:%€$+\-–/x×✓✔✗]+$|^[+\-–]?\d\S{0,9}(?:\s\S{1,4})?$/u, unterNr = (kopf, z) => kopf.map((s, i) => [Math.min(Math.abs(s.x0 - z.x0), Math.abs((s.x0 + s.x1 - z.x0 - z.x1) / 2), Math.abs(s.x1 - z.x1)), i]).sort((x, y) => x[0] - y[0])[0];
// Eine Tabelle hat eine Kopfzeile aus Wörtern und darunter Reihen, deren Werte unter diesen Wörtern stehen. Gibt fertige Zeilen und die letzte Reihe zurück.
function tabelle(r, i) {
  const kopf = r[i].l; if (kopf.length < 2 || kopf.length > 9 || kopf.some(z => z.text.length > 26 || /\d/.test(z.text))) return null; const folge = []; for (let j = i + 1; j < r.length && r[j].y - r[j - 1].y < r[j].h * 6 && r[j].l.length <= kopf.length + 1; j++) { const q = r[j].l.map(z => [z, ...unterNr(kopf, z)]), h = r[j].h; if (q.some(([, d], n) => n && d > h * 1.2) || q.length === 1 && q[0][0].text.length > 24 && folge.some(x => x.length > 2)) break; folge.push(q); }
  // Namen oben, Zahlen direkt darunter: „Likes | Follower“ und „3.904 | 137“
  if (folge[0]?.length === kopf.length && folge[0].every(([z, d], n) => WERT.test(z.text) && folge[0][n][2] === n && d < r[i].h * 1.2) && !(folge[1]?.length === kopf.length && folge[1].every(([z]) => WERT.test(z.text)))) return { text: [kopf.map((k, n) => `${k.text}: ${folge[0][n][0].text}`).join(', ')], bis: i + 1 };
  // Karten nebeneinander (Tarife, Produkte): Auch die erste Spalte trägt Werte, also gehört alles Untereinander zu einem Namen
  const ganz = folge.filter(q => q.length === kopf.length && q.every((x, n) => x[2] === n)), ziffern = ganz.filter(q => /\d/.test(q[0][0].text) && !/^\d{1,2}[.)]?\s+\p{L}/u.test(q[0][0].text)).length; if (ganz.length > 1 && ganz.length > folge.length * 0.6 && ziffern >= ganz.length * 0.5 && kopf[0].text.length > 2 && folge.every(q => q[0][1] < r[i].h * 1.2)) return { text: kopf.map((k, n) => `${k.text}: ${folge.flatMap(q => q.filter(x => x[2] === n).map(x => x[0].text)).join(', ')}`), bis: i + folge.length };
  const voll = folge.filter(q => q.length >= 3 || q.length > kopf.length); if (voll.length < 2) { const tief = folge.filter(q => q.length > 1 || q[0][1] < r[i].h); if (kopf.length < 3 || tief.length < 2 || tief.some(q => q.some(([z]) => WERT.test(z.text)))) return null; }
  const werte = folge.flatMap(q => q.filter(([, d, n], k) => k || d < r[i].h && n === 0 && kopf.length >= q.length)).map(([z]) => z), zahlen = werte.filter(z => WERT.test(z.text) || z.text.length < 7).length / (werte.length || 1);
  if (zahlen < 0.4) return kopf.length > 5 ? null : { text: kopf.map((k, n) => `Spalte „${k.text}“: ${folge.flatMap(q => q.filter(x => x[2] === n).map(x => x[0].text)).join('; ') || 'leer'}`), bis: i + folge.length };
  const namen = folge.map(q => q.length > 1 && q[0][2] === 0 || q[0][1] > r[i].h * 1.2 ? q[0][0].text : ''), quer = folge.length < 9 && namen.filter(Boolean).length === folge.length ? kopf.map((k, n) => { const w = folge.map((q, j) => { const x = q.slice(1).find(x => x[2] === n); return x && `${namen[j]} ${x[0].text}`; }).filter(Boolean); return w.length > 1 ? `Alle bei „${k.text}“: ${w.join(', ')}` : ''; }).filter(Boolean) : [];
  return { text: [...folge.map(q => { const name = q[0][1] > r[i].h * 1.2 || q.length > 1 && q[0][2] === q[1][2] || q[0][2] === 0 ? q[0][0].text : ''; return `${name ? `${name}: ` : ''}${(name ? q.slice(1) : q).map(([z, , n]) => `${kopf[n].text} ${z.text}`).join(', ')}`; }), ...quer], bis: i + folge.length };
}
// Kurze Tage und Monate verwechselt das Modell leicht (Mi und Mo), darum stehen sie ausgeschrieben da
const LANG = { mo: 'Montag', di: 'Dienstag', mi: 'Mittwoch', do: 'Donnerstag', fr: 'Freitag', sa: 'Samstag', so: 'Sonntag', jan: 'Januar', feb: 'Februar', 'mär': 'März', apr: 'April', jun: 'Juni', jul: 'Juli', aug: 'August', sep: 'September', okt: 'Oktober', nov: 'November', dez: 'Dezember' }, lang = t => LANG[t.toLowerCase().replace(/\.$/, '')] || t;
// Balken: gleich gefärbte Flächen, die unten auf einer Linie stehen und ein kurzes Wort darunter haben
function balken(a) {
  const l = (a.F?.l || []).filter(f => f && f.voll > 0.8 && f.x1 - f.x0 > a.B * 0.015 && f.x1 - f.x0 < a.B * 0.2 && f.y1 - f.y0 > a.H * 0.008), gruppen = []; for (const f of l) { const g = gruppen.find(g => Math.abs(g[0].y1 - f.y1) < 5 * a.E && Math.abs((g[0].x1 - g[0].x0) - (f.x1 - f.x0)) < 4 * a.E && [0, 1, 2].every(i => Math.abs(g[0].farbe[i] - f.farbe[i]) < 24)); if (g) g.push(f); else gruppen.push([f]); }
  for (const g of gruppen.filter(x => x.length > 2).sort((x, y) => y.length - x.length)) { g.sort((x, y) => x.x0 - y.x0); const mit = g.map(f => { const m = (f.x0 + f.x1) / 2, z = a.zeilen.filter(z => z.y0 > f.y1 - 4 * a.E && z.y0 < f.y1 + 30 * a.E && Math.abs((z.x0 + z.x1) / 2 - m) < (f.x1 - f.x0) * 0.6).sort((x, y) => x.y0 - y.y0)[0]; return z && z.text.length < 14 ? [lang(z.text), f.y1 - f.y0] : null; }).filter(Boolean), max = Math.max(...mit.map(x => x[1])), min = Math.min(...mit.map(x => x[1])); if (mit.length > 2 && max > min * 1.05) return `Balken im Diagramm, gemessen am höchsten: ${mit.map(([t, h]) => `${t} ${Math.round(h / max * 100)} %`).join(', ')}. Am höchsten ist ${mit.find(x => x[1] === max)[0]}, am niedrigsten ${mit.find(x => x[1] === min)[0]}.`; }
  return '';
}
// In Gruppen steht der Name über oder in der Blase. Bekannt sind die Namen aus der Kopfzeile oder weil sie mehrfach vorkommen.
function chat(a, S) {
  const er = a.blasen.filter(k => !k.ich), oben = a.zeilen.filter(z => z.y1 < Math.min(...a.blasen.map(k => k.y0))).map(z => z.text).join(' '), erste = er.map(k => /^(\p{Lu}[\p{L}'-]{1,18})\s+(?=\S)/u.exec(k.text)?.[1]), namen = new Set(erste.filter((n, i) => n && (erste.indexOf(n) !== i || new RegExp(`(?:^|[\\s,])${n}(?:[\\s,]|$)`, 'u').test(oben)))), gruppe = er.length > 1 && er.filter((k, i) => namen.has(erste[i])).length > er.length * 0.6;
  return `${gruppe && S.partner ? `Gruppe „${S.partner}“\n` : ''}${a.blasen.map(k => { if (k.ich) return `Ich: ${k.text}`; const n = gruppe && /^(\p{Lu}[\p{L}'-]{1,18})\s+/u.exec(k.text); return n && namen.has(n[1]) ? `${n[1]}: ${k.text.slice(n[0].length)}` : `${gruppe ? 'Jemand' : S.partner || 'Andere Person'}: ${k.text}`; }).join('\n')}`;
}
// „Di bis Sa, 10 bis 18 Uhr“: Dazu kommt, welche Tage fehlen
const TAGE = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'], spanne = t => t.replace(/(?<![\p{L}])(Mo|Di|Mi|Do|Fr|Sa|So)\w{0,8}\.?\s*(?:bis|-|–)\s*(Mo|Di|Mi|Do|Fr|Sa|So)(?:(?:n|en|ens|nn|mst|nnt|tt)?\w{0,6}tag|woch)?\.?(?![\p{L}])/u, (m, x, y) => { const i = TAGE.indexOf(x.toLowerCase()), j = TAGE.indexOf(y.toLowerCase()); if (i >= j || j - i > 5) return m; const weg = TAGE.filter((_, k) => k < i || k > j).map(k => LANG[k]); return `${LANG[TAGE[i]]} bis ${LANG[TAGE[j]]} (nicht am ${weg.join(', nicht am ')})`; });
// „Verbrauch: 2.140 kWh“ und darunter „Im Vorjahr: 2.610 kWh“: Der Vergleich steht gleich dabei, damit niemand ihn falsch herum liest
const FRUEHER = /^(?:im\s+)?(?:vorjahr|vormonat|vorwoche|letzte[rsn]?\s+(?:jahr|monat|woche)|zuvor|davor|vorher|last\s+(?:year|month|week)|previous)/i, menge = t => { const m = /:\s*([\d.,]+)\s*(\p{L}{1,5}|€|%|\$)?\s*$/u.exec(t); return m && { w: Number(m[1].replace(/\.(?=\d{3}(?:\D|$))/g, '').replace(',', '.')), e: m[2] || '' }; };
const mitVergleich = l => l.map((t, i) => { if (!i || !FRUEHER.test(t)) return t; const a = menge(l[i - 1]), b = menge(t); return a && b && a.e === b.e && a.w !== b.w && Number.isFinite(a.w + b.w) ? `${t} (jetzt also ${a.w < b.w ? 'weniger' : 'mehr'} als früher)` : t; });
// „118 GB von 128 GB belegt“: Der freie Rest steht gleich dabei
const frei = t => t.replace(/(\d+(?:[.,]\d+)?)\s*([GMT]B|%)?\s*(?:von|of|\/)\s*(\d+(?:[.,]\d+)?)\s*([GMT]B)\s*(?:sind\s+)?(?:belegt|verwendet|benutzt|verbraucht|genutzt|used)/iu, (m, x, e, y, f) => { const r = Number(y.replace(',', '.')) - Number(x.replace(',', '.')); return (!e || e.toUpperCase() === f.toUpperCase()) && r >= 0 ? `${m} (also ${String(Math.round(r * 10) / 10).replace('.', ',')} ${f} frei)` : m; });
export function lesbar(a, S) {
  if (S.art === 'chat' && a.blasen.length) return verdecke(chat(a, S)); const alle = a.zeilen.filter(z => !z.halb && z.text.trim()), teile = a.B > a.H ? bereiche(alle, a.B) : [alle], aus = [];
  for (const t of teile) { const r = reihen(t), l = []; for (let i = 0; i < r.length; i++) { const x = tabelle(r, i); if (x) { l.push(...x.text); i = x.bis; continue; } l.push(r[i].l.map(z => z.text).join(r[i].l.length === 2 && !ZAHL.test(r[i].l[0].text) ? ': ' : ' | ')); } aus.push(mitVergleich(l).map(l.filter(x => /^(?:Mo|Di|Mi|Do|Fr|Sa|So)(?:\p{L}*tag|ttwoch)?\b/u.test(x)).length > 1 ? x => x : spanne).map(frei).join('\n')); }
  const b = balken(a); return verdecke([...aus, b].filter(Boolean).join(teile.length > 1 ? '\n\n' : '\n'));
}

// Die Zeilen, die zur Frage passen. Ein kleines Modell übersieht sie sonst im langen Text.
const LEER = new Set('aber alle auch bitte dann dass dein deine dein diese dieser dieses eine einen einer eines etwas habe haben hast hier kann kannst mein meine muss musst nicht noch oder sein sind soll steht viel viele wann warum welche welchem welchen welcher welches wenn wird wurde wieso wieviel wohl mich dich gibt geht machen macht what which when does'.split(' '));
export function stellen(frage, text) {
  const w = (frage.toLowerCase().match(/[\p{L}\d]{3,}/gu) || []).filter(x => !LEER.has(x) && (x.length > 3 || /\d/.test(x) || frage.includes(x[0].toUpperCase() + x.slice(1)))).map(x => x.length > 5 ? x.slice(0, Math.max(5, x.length - 2)) : x), l = text.split('\n').filter(x => x.trim()), aus = new Set(), am = /\b(?:meiste\w*|wenigste\w*|höchste\w*|niedrigste\w*|läng\w*|kürzeste\w*|größte\w*|kleinste\w*|stärkste\w*|schwächste\w*|trockenste\w*)\b/i.test(frage);
  if (am && /\b(?:tag\w*|monat\w*|woche\w*|jahr\w*|wann|balken|stunde)\b/i.test(frage)) for (const x of l) if (x.startsWith('Balken im Diagramm')) aus.add(x);
  const wer = l.filter(x => { const n = /^(\p{Lu}\p{L}{2,}):/u.exec(x)?.[1]; return n && new RegExp(`(?<!\\p{L})${n}(?!\\p{L})`, 'u').test(frage); }); if (wer.length && wer.length < 6) return wer.map(x => x.slice(0, 400));
  const wert = l.map((x, i) => { const k = x.toLowerCase(); return [w.filter(y => k.includes(y)).reduce((s, y) => s + 1 / l.filter(z => z.toLowerCase().includes(y)).length, 0) + (x.startsWith('Alle bei „') && w.some(y => k.slice(10, 40).split('“')[0].startsWith(y)) ? 1 : 0), i]; }).filter(x => x[0] > 0.3).sort((a, b) => b[0] - a[0]);
  for (const [, i] of wert.slice(0, aus.size ? 1 : 2)) { aus.add(l[i]); if (/[?？]\s*$/.test(l[i]) && l[i + 1]) aus.add(`${l[i + 1]} (Antwort darauf)`); }
  return [...aus].map(x => x.slice(0, 400));
}

// Was sich aus dem geordneten Text sicher ablesen oder ausrechnen lässt, sagt der Bot selbst. Genau dabei irrt sich ein kleines Modell.
export function sicher(frage, text) {
  const l = text.split('\n'), f = frage.toLowerCase(), b = l.find(x => x.startsWith('Balken im Diagramm')), m = b && /Am höchsten ist (.+), am niedrigsten (.+)\.$/.exec(b);
  if (m && /\b(?:tag|monat|wann|wochentag|balken)\b/.test(f)) { const hoch = /\bam (?:meisten|höchsten|längsten|größten|stärksten)\b|\b(?:höchste|größte|längste|stärkste)\w*/.test(f), tief = /\bam (?:wenigsten|niedrigsten|kürzesten|kleinsten|schwächsten)\b|\b(?:niedrigste|kleinste|kürzeste|schwächste)\w*/.test(f); if (hoch !== tief) return `Am ${hoch ? 'höchsten' : 'niedrigsten'} ist der Balken bei ${hoch ? m[1] : m[2]}.`; }
  if (l[0].startsWith('Gruppe „') && /^was (?:bringt|macht|sagt|schreibt|meint|will|antwortet|fragt)\b/.test(f)) { const z = l.filter(x => { const n = /^(\p{Lu}[\p{L}'-]+):/u.exec(x)?.[1]; return n && new RegExp(`(?<!\\p{L})${n.toLowerCase()}(?!\\p{L})`, 'u').test(f); }); if (z.length && z.length < 4 && new Set(z.map(x => x.split(':')[0])).size === 1) { const n = z[0].split(':')[0]; return `${n} schreibt: ${z.map(x => `„${x.slice(n.length + 2).trim()}“`).join(' und ')}`; } }
  const spalten = l.filter(x => x.startsWith('Alle bei „')).map(x => [x.slice(10, x.indexOf('“')), x.slice(x.indexOf('“: ') + 3).split(', ')]), im = spalten.filter(([n]) => n.length > 3 && new RegExp(`(?<!\\p{L})${n.toLowerCase().replace(/[^\p{L}\d ]/gu, '.')}(?!\\p{L})`, 'u').test(f));
  if (im.length === 1 && /^was (?:muss|soll|nehme|brauche|habe|gibt|steht)\b/.test(f) && !/\d|meiste|wenigste|höchste/.test(f) && !l.some(x => { const n = /^([\p{L}\d .-]{3,30}):/u.exec(x)?.[1]; return n && n !== im[0][0] && f.includes(n.toLowerCase()); })) { const da = im[0][1].map(x => /^(.+) (\S+)$/.exec(x)).filter(x => x && !/^[0\-–✗]$/.test(x[2])); if (da.length) return `${im[0][0]}: ${da.map(x => `${x[1]} (${x[2]})`).join(', ')}.`; }
  if (/\b(?:im|pro|fürs?|aufs) (?:ganzen? )?jahr\b|\bjährlich\b/.test(f) && /\bkoste|\bzahl|\bpreis/.test(f) && /monat/i.test(text)) { const z = l.filter(x => { const n = /^([\p{L}\d .-]{3,30}):/u.exec(x)?.[1]; return n && f.includes(n.toLowerCase()); }), p = z.length === 1 && [...z[0].matchAll(/(\d+(?:,\d{2})?) ?€/g)]; if (p?.length === 1 && !/jahr/i.test(z[0])) return `12 mal ${p[0][1]} € sind ${(Number(p[0][1].replace(',', '.')) * 12).toFixed(2).replace('.', ',')} € im Jahr, wenn ${p[0][1]} € der Preis für einen Monat ist.`; }
  return '';
}

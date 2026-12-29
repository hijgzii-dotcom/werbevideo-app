// Das Videogedächtnis: Was der Bot in einem Video gesehen und gehört hat, vergisst er nicht. Berichte bleiben (bis 400 Videos), die Videodateien selbst, solange Platz ist.
import { vonB64, werteVon } from './deuten.js';
import { aehnlich } from './spuren.js';
import { STAMM, englisch, ladeWoerter } from './wort.js';
export { STAMM };
const DB = 'nipnap-videos', BERICHTE = 400, DATEIEN = 12;
let db = null; const auf = () => (db ||= new Promise((ja, nein) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => { r.result.createObjectStore('bericht', { keyPath: 'id' }); r.result.createObjectStore('datei'); }; r.onsuccess = () => ja(r.result); r.onerror = () => nein(r.error); }).catch(e => { db = null; throw e; }));
const tu = async (ort, art, f) => { const d = await auf(); return new Promise((ja, nein) => { const t = d.transaction(ort, art), r = f(t.objectStore(ort)); t.oncomplete = () => ja(r?.result); t.onerror = t.onabort = () => nein(t.error); }); };
const FELDER = ['id', 'name', 'zeit', 'gesehen', 'groesse', 'marke', 'bericht', 'ops', 'staende', 'wieder', 'fassungen', 'bilder', 'fertig', 'notiz'];
// Rohdaten (Ton, Vektoren) gehören nicht ins Gedächtnis
const schlank = e => JSON.parse(JSON.stringify({ ...Object.fromEntries(FELDER.map(k => [k, e[k]])), bericht: { ...e.bericht, roh: null, vektoren: undefined } }));
export const alle = async () => { try { return (await tu('bericht', 'readonly', s => s.getAll())).map(e => ({ ...e, ops: e.ops || [], gesehen: e.gesehen || +String(e.id).slice(1) || e.zeit })).sort((a, b) => b.zeit - a.zeit); } catch { return []; } };
export async function merkeVideo(e) {
  e.zeit = Date.now(); e.gesehen ||= e.zeit; try { await tu('bericht', 'readwrite', s => s.put(schlank(e))); } catch (x) { console.warn('Videogedächtnis', x); return false; }
  navigator.storage?.persist?.().catch(() => {}); // sonst räumt der Browser bei Platzmangel auf
  const n = await tu('bericht', 'readonly', s => s.count()).catch(() => 0); if (n > BERICHTE) for (const x of (await alle()).slice(BERICHTE)) await vergissVideo(x.id); return true;
}
export async function merkeDatei(e) { // die Datei nur, wenn sie nicht riesig ist; ältere machen Platz
  if (!e.datei || e.datei.size > 200e6) return false; const da = new Set(await tu('datei', 'readonly', s => s.getAllKeys()).catch(() => [])), alt = (await alle()).filter(x => x.id !== e.id && da.has(x.id)), platz = await navigator.storage?.estimate?.().catch(() => null), grenze = Math.min(1.2e9, Math.max(150e6, (platz?.quota || 1e9) * 0.25)); let summe = e.datei.size; const weg = async x => tu('datei', 'readwrite', s => s.delete(x.id)).catch(() => {}); const bleibt = []; for (const x of alt) { summe += x.groesse || 30e6; if (bleibt.length >= DATEIEN - 1 || summe > grenze) await weg(x); else bleibt.push(x); }
  for (;;) try { await tu('datei', 'readwrite', s => s.put(e.datei, e.id)); return true; } catch (x) { const l = bleibt.pop(); if (!l) { console.warn('Kein Platz für das Video', x); return false; } await weg(l); }
}
export const holeDatei = async id => { try { return await tu('datei', 'readonly', s => s.get(id)); } catch { return null; } };
export const vergissVideo = async id => { await tu('bericht', 'readwrite', s => s.delete(id)).catch(() => {}); await tu('datei', 'readwrite', s => s.delete(id)).catch(() => {}); };
export const vergissVideos = async () => { for (const o of ['bericht', 'datei']) await tu(o, 'readwrite', s => s.clear()).catch(() => {}); };
// Fingerabdruck der Datei: Dasselbe Video zweimal hineingelegt erkennt der Bot sofort wieder
export async function marke(datei) { try { const n = 65536, s = datei.size, t = await new Blob([datei.slice(0, n), datei.slice(Math.max(0, s >> 1), (s >> 1) + n), datei.slice(Math.max(0, s - n))]).arrayBuffer(), h = new Uint8Array(await crypto.subtle.digest('SHA-256', t)); return `${s}-${[...h.slice(0, 12)].map(x => x.toString(16).padStart(2, '0')).join('')}`; } catch { return `${datei.size}-${datei.name}`; } }
export const kenneDatei = async m => (await alle()).find(e => e.marke === m) || null;

// ---------- Suchen: nach Wörtern, nach dem, was zu sehen war, und nach der Zeit
const LEER = new Set('das dem den der die ein eine einen einem einer mit von vom über wo was wie mein meine meinem meinen nochmal noch mal wieder video videos clip clips aber und oder mach mache nimm hol hole zeig zeige war ist sind hatten hatte hast habe letzte letzten letztes gestern vorgestern vorhin heute eben davor erste ersten zweite zweiten dritte dritten ich du wir mir dir dich es da drin dabei vorkommt vorkam kam geht ging gab gibt zu sehen sieht man auf in im am an bei für hochgeladen reingelegt gegeben geschickt gezeigt bitte öffne such suche finde find woche wochen tag tage tagen vor monat stunde stunden minuten montag dienstag mittwoch donnerstag freitag samstag sonntag morgen abend ein einem zwei drei vier fünf sechs sieben welche welcher welches welchem welchen kennst weißt gesagt gemacht vorletzte vorletzten vorletztes allererste allererstes allerersten neueste neuestes stunde stunden diese dieser dieses dies the a an with of video where'.split(' '));
const woerter = t => (String(t).toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) || []);
export const suchworte = t => [...new Set(woerter(t).filter(w => w.length > 2 && !LEER.has(w)))];
const TAG = 864e5, tagVon = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }, TAGE = ['sonntag', 'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag'], ZAHL = { ein: 1, einem: 1, einer: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7 };
// „gestern“, „vor drei Tagen“, „am Montag“, „letzte Woche“ -> [von, bis]
export function zeitraum(text, jetzt = Date.now()) {
  const t = ` ${text.toLowerCase()} `, h = tagVon(jetzt), am = (a, b = 1) => [h - a * TAG, h - a * TAG + b * TAG]; let m; if (/\bvorgestern\b/.test(t)) return am(2); if (/\bgestern\b/.test(t)) return am(1); if (/\b(?:heute|vorhin|eben|gerade)\b/.test(t)) return am(0); if (/\bletzte[rn]? woche\b/.test(t)) { const mo = h - ((new Date(jetzt).getDay() + 6) % 7) * TAG; return [mo - 7 * TAG, mo]; } if (/\bdiese[rn]? woche\b/.test(t)) return [h - ((new Date(jetzt).getDay() + 6) % 7) * TAG, h + TAG]; if (/\bletzte[nr]? monat\b/.test(t)) return [h - 45 * TAG, h - 14 * TAG];
  if ((m = /\bvor (\d+|\p{L}+) (stunden?|tag(?:en)?|wochen?|monat(?:en)?)\b/u.exec(t))) { const n = +m[1] || ZAHL[m[1]]; if (n) { if (/^st/.test(m[2])) return [jetzt - (n + 1) * 36e5, jetzt - (n - 1) * 36e5]; if (/^t/.test(m[2])) return am(n); if (/^w/.test(m[2])) return [h - (n * 7 + 4) * TAG, h - (n * 7 - 4) * TAG]; return [h - (n * 30 + 15) * TAG, h - (n * 30 - 15) * TAG]; } }
  const w = TAGE.findIndex(x => new RegExp(`\\b${x}\\b`).test(t)); if (w >= 0) { const d = (new Date(jetzt).getDay() - w + 7) % 7 || 7; return am(d); } return null;
}
let begriffe = null; const ladeBegriffe = async () => { try { return (begriffe ||= await (async () => { const o = new URL('../lib/sehen2/', import.meta.url).href, [l, w] = await Promise.all([fetch(`${o}begriffe.json`).then(r => r.json()), fetch(`${o}begriffe.bin`).then(r => r.arrayBuffer())]); return { ...l, werte: new Int8Array(w) }; })()); } catch { return null; } };
const inhaltVon = e => { const b = e.bericht || {}; return [[3, (b.mitschrift || []).map(m => m.text).join(' ')], [3, (b.gesagt || []).map(m => m.text).join(' ')], [2.5, (b.texte || []).filter(s => s.art !== 'untertitel').flatMap(s => s.l.map(z => z.text)).join(' ')], [2.5, e.name], [3, e.notiz], [2, (b.szenen || []).map(s => s.satz).join(' ')], [2, (b.look || []).slice(0, 2).filter(x => x.w > 0.15).map(x => x.wort).join(' ')], [0.7, (b.farben || []).filter(f => f.anteil > 0.05).map(f => f.name).join(' ')], [2, (e.ops || []).flatMap(o => [o.zu?.name || o.zu, o.neu, o.text]).filter(x => typeof x === 'string').join(' ')]]; };
// Gibt [{ e, wert, treffer }] zurück, beste zuerst. Wert ab etwa 1 heißt: passt gut.
export async function sucheVideos(text, { jetzt = Date.now(), liste, B } = {}) {
  let l = liste || await alle(); if (!l.length) return []; const zeit = zeitraum(text, jetzt), w = suchworte(text); if (zeit) { const da = l.filter(e => [e.gesehen, e.zeit].some(t => t >= zeit[0] && t < zeit[1])); if (da.length) l = da; else if (!w.length) return []; }
  if (!w.length) return l.map((e, i) => ({ e, wert: zeit ? 1 - i * 0.001 : 0.9 - i * 0.05, treffer: [] })); if (!B) await ladeWoerter(); const K = B || await ladeBegriffe(), st = w.map(STAMM), en = w.map((x, i) => [...new Set(englisch(x).slice(0, 8).flatMap(y => y.split(' ').length > 1 ? [] : [STAMM(y)]))].filter(y => y !== st[i])), saecke = l.map(e => inhaltVon(e).map(([g, t]) => [g, new Set(woerter(t || '').map(STAMM))])), hatEn = (m, i) => en[i].some(y => m.has(y)), oft = st.map((s, i) => saecke.filter(k => k.some(([, m]) => m.has(s) || hatEn(m, i))).length);
  // Wörter, die der Bot auch als Bild kennt: „Kuh“ findet eine Kuh, selbst wenn sie niemand erwähnt
  const bild = st.map(s => (K ? K.liste.map((q, i) => i).filter(i => K.liste[i][0] !== 'look' && [K.liste[i][2], ...(K.liste[i][3] || '').split('/')].some(x => { const y = woerter(x).filter(z => !LEER.has(z)); return y.length < 3 && y.some(z => STAMM(z) === s); })) : []));
  const vek = l.map(e => (K && bild.some(b => b.length) ? (e.bericht?.szenen || []).filter(s => s.vek).slice(0, 60).map(s => werteVon(vonB64(s.vek), K).z) : []));
  return l.map((e, n) => { let wert = 0; const treffer = []; st.forEach((s, i) => { let p = 0; for (const [g, m] of saecke[n]) if (m.has(s)) p = Math.max(p, g); else if (hatEn(m, i)) p = Math.max(p, g * 0.9); else if (s.length > 4) for (const x of m) if (x.length > 3 && (x.startsWith(s) || s.startsWith(x) && x.length > 4 || aehnlich(x, s) > 0.82)) { p = Math.max(p, g * 0.7); break; } p *= 1 / (1 + Math.log2(Math.max(1, oft[i])) * 0.25); let z = 0; for (const v of vek[n]) for (const b of bild[i]) z = Math.max(z, v[b]); if (z > 2.2) p = Math.max(p, Math.min(2.5, (z - 1.6) * 1.4)); if (p > 0) treffer.push(w[i]); wert += Math.min(3, p) / 3; }); return { e, wert: wert / Math.sqrt(st.length) * (treffer.length / st.length) ** 0.5, treffer }; }).filter(x => x.wert > 0.25).sort((a, b) => b.wert - a.wert || b.e.zeit - a.e.zeit);
}
const PLATZ = [['vorletzte', 1], ['vorletzten', 1], ['vorletztes', 1], ['letzte', 0], ['letzten', 0], ['letztes', 0], ['neueste', 0], ['neuestes', 0]];
// Das eine gemeinte Video. unklar: weitere, die fast genauso gut passen
export async function sucheVideo(text, jetzt = Date.now(), opt = {}) {
  const l = opt.liste || await alle(); if (!l.length) return null; const t = text.toLowerCase(), w = suchworte(t); if (!w.length && !zeitraum(t, jetzt)) { const p = PLATZ.find(([x]) => new RegExp(`(?<!\\p{L})${x}(?!\\p{L})`, 'u').test(t)); if (p) return l[p[1]] || null; if (/(?<!\p{L})(?:aller)?erste[snrm]?(?!\p{L})/u.test(t)) return [...l].sort((a, b) => a.gesehen - b.gesehen)[0]; }
  const p = await sucheVideos(text, { jetzt, liste: l, ...opt }), a = p[0]; if (!a || w.length && a.wert < 0.45) return null; if (opt.unklar) opt.unklar.push(...p.slice(1).filter(x => x.wert > a.wert * 0.85 && w.length).slice(0, 4).map(x => x.e)); return a.e;
}
// ---------- Sichern und zurückholen: alles, was der Bot über Videos weiß, in einer Datei (ohne die Videos selbst)
export const alsDatei = async () => ({ art: 'nipnap-videogedaechtnis', videos: (await alle()).map(schlank) });
export async function ausDatei(d) { let n = 0; const da = new Set((await alle()).map(e => e.id)); for (const e of d?.videos || []) if (e?.id && e.bericht?.szenen && !da.has(e.id)) { await tu('bericht', 'readwrite', s => s.put(schlank(e))); n++; } return n; }

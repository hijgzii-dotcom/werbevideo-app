// Alle Gespräche mit dem Bot, jedes für sich. Der Text liegt im kleinen Speicher, die Bilder dazu in einer Datenbank. Beides bleibt auf dem Gerät.
// Ein Gespräch: { id, titel, zeit, fest, l: [{ wer: 'ich' | 'bot', text, zeit, bild?, von? }] }. In der Liste steht es ohne l.
const LISTE = 'wva.chats', JETZT = 'wva.chatJetzt', EINER = 'wva.chat.', ALT = 'wva.gedaechtnis', HOECHSTENS = 200, REDEN = 400, PLATZ = 2.4e6;
const lies = (k, leer) => { try { return JSON.parse(localStorage.getItem(k)) ?? leer; } catch { return leer; } }, schreib = (k, x) => { try { localStorage.setItem(k, JSON.stringify(x)); return true; } catch { return false; } };
const neueId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
let liste = null, offen = null, melde = () => {};
export const beiChats = f => { melde = f; };

// Bis v101 gab es nur ein einziges langes Gespräch. Es wird beim ersten Mal der erste Eintrag in der Liste.
function hole() {
  if (liste) return liste; liste = lies(LISTE, null);
  if (!Array.isArray(liste)) { liste = []; const g = lies(ALT, null), l = Array.isArray(g?.gespraech) ? g.gespraech : []; if (l.length) { const id = neueId(), zeit = l.at(-1).zeit || Date.now(); if (schreib(EINER + id, l)) { liste.push({ id, titel: 'Früheres Gespräch', zeit, n: l.length }); schreib(ALT, { ...g, gespraech: [] }); } } schreib(LISTE, liste); }
  return liste;
}
export const alleChats = () => [...hole()].sort((a, b) => !!b.fest - !!a.fest || b.zeit - a.zeit);
export const leseChat = id => { const l = lies(EINER + id, []); return Array.isArray(l) ? l : []; };
// Das offene Gespräch. Ein neues steht erst in der Liste, wenn etwas darin gesagt wurde.
export function jetzt() { if (!offen) { const id = localStorage.getItem(JETZT); offen = id && hole().some(c => c.id === id) ? { id, l: leseChat(id) } : { id: neueId(), l: [] }; } return offen; }
export const jetztId = () => jetzt().id, reden = () => jetzt().l;
export function neuerChat() { offen = { id: neueId(), l: [] }; localStorage.removeItem(JETZT); melde(); }
export function oeffneChat(id) { if (!hole().some(c => c.id === id)) return false; offen = { id, l: leseChat(id) }; localStorage.setItem(JETZT, id); melde(); return true; }

const kurz = (t, n = 46) => { t = String(t).replace(/\s+/g, ' ').trim(); if (t.length <= n) return t; const k = t.slice(0, n); return `${k.slice(0, Math.max(20, k.lastIndexOf(' ')))} …`; };
// Der Titel kommt aus der ersten Nachricht. War das nur ein Bild, sagt die erste Antwort mehr als der Dateiname.
function titelVon(l) {
  const ich = l.find(x => x.wer === 'ich'); if (!ich) return 'Neuer Chat'; const m = /^(Bild|Video): [^\n]*(?:\n([\s\S]+))?$/.exec(ich.text); if (!m) return kurz(ich.text); if (m[2]) return kurz(m[2]);
  const bot = l.filter(x => x.wer === 'bot' && !/^(?:Bild „|Wie soll ich|Ich schaue)/.test(x.text))[0]?.text; return bot ? kurz(bot.replace(/^(?:Auf dem (?:Bild|Foto) (?:ist|sind|sieht man)|Das Bild zeigt|Das ist|Das sind)\s+(?:ein(?:e[nmr]?)?\s+)?/i, '').replace(/^\p{Ll}/u, x => x.toUpperCase()).split(/(?<=[.!?])\s/)[0].replace(/[.]$/, '')) : m[1];
}
function sichere(c, l) {
  const e = hole().find(x => x.id === c.id) || { id: c.id }; if (!liste.includes(e)) liste.push(e); e.zeit = Date.now(); e.n = l.length; if (!e.eigen) e.titel = titelVon(l);
  aufraeumen(c.id); for (let i = 0; i < 6; i++) { if (schreib(EINER + c.id, l)) break; const opfer = alleChats().filter(x => x.id !== c.id && !x.fest).at(-1); if (!opfer) { l.splice(0, Math.ceil(l.length / 3)); continue; } loesche(opfer.id, true); }
  schreib(LISTE, liste); localStorage.setItem(JETZT, c.id); melde();
}
function aufraeumen(ausser) { let platz = 0; const l = alleChats(); for (const [i, c] of l.entries()) { platz += localStorage.getItem(EINER + c.id)?.length || 0; if ((i >= HOECHSTENS || platz > PLATZ) && c.id !== ausser && !c.fest) loesche(c.id, true); } }
export function merkeRede(wer, text, mehr = {}) { const c = jetzt(), x = { wer, text: String(text).slice(0, 6000), zeit: Date.now(), ...mehr }; c.l = [...c.l, x].slice(-REDEN); sichere(c, c.l); return x; }
// Eine schon gespeicherte Nachricht ergänzen, zum Beispiel um ihr Bild
export function ergaenze(id, zeit, mehr) { const c = jetzt(), l = c.id === id ? c.l : leseChat(id), x = l.find(y => y.zeit === zeit); if (!x) return; Object.assign(x, mehr); schreib(EINER + id, l); }
// „Nochmal“: die letzte Antwort und die Frage davor verschwinden, die Frage kommt neu. Gibt die Frage zurück.
export function nimmLetzteWeg() { const c = jetzt(); let i = c.l.length - 1; while (i >= 0 && c.l[i].wer !== 'ich') i--; if (i < 0) return ''; const f = c.l[i].text; c.l = c.l.slice(0, i); sichere(c, c.l); return f; }
export function benenne(id, titel) { const e = hole().find(x => x.id === id); titel = kurz(titel, 80); if (!e || !titel) return; e.titel = titel; e.eigen = true; schreib(LISTE, liste); melde(); }
export function hefte(id) { const e = hole().find(x => x.id === id); if (!e) return; e.fest = !e.fest; schreib(LISTE, liste); melde(); }
export function loesche(id, still = false) { for (const x of leseChat(id)) if (x.bild) loescheBild(x.bild); localStorage.removeItem(EINER + id); liste = hole().filter(x => x.id !== id); schreib(LISTE, liste); if (offen?.id === id) { offen = null; localStorage.removeItem(JETZT); } if (!still) melde(); }
export function loescheAlle() { for (const k of Object.keys(localStorage)) if (k.startsWith(EINER)) localStorage.removeItem(k); localStorage.removeItem(JETZT); liste = []; offen = null; schreib(LISTE, liste); bilder('readwrite', s => s.clear()).catch(() => {}); melde(); }

// ---------- Bilder
let db = null; const MAX_BILDER = 60;
const oeffne = () => (db ||= new Promise((ja, nein) => { const r = indexedDB.open('nipnap-chats', 1); r.onupgradeneeded = () => r.result.createObjectStore('bilder', { keyPath: 'id' }); r.onsuccess = () => ja(r.result); r.onerror = () => { db = null; nein(r.error); }; }));
const bilder = async (art, tun) => { const d = await oeffne(); return new Promise((ja, nein) => { const t = d.transaction('bilder', art), r = tun(t.objectStore('bilder')); t.oncomplete = () => ja(r?.result); t.onerror = t.onabort = () => nein(t.error); }); };
export async function merkeBild(blob, name) { const id = `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`; await bilder('readwrite', s => s.put({ id, blob, name, zeit: Date.now() })); const alle = await bilder('readonly', s => s.getAllKeys()); for (const k of alle.sort().slice(0, -MAX_BILDER)) await bilder('readwrite', s => s.delete(k)); return id; }
export const holeBild = id => bilder('readonly', s => s.get(id)).catch(() => null), loescheBild = id => bilder('readwrite', s => s.delete(id)).catch(() => {});

// ---------- Suchen: in der Liste und für das Gedächtnis des Bots
const LEER = new Set('schreib schreibe zeig zeige mach mache machen gib erklär erkläre sag sage plan liste welche bitte der die das den dem des ein eine einen einem einer eines und oder aber ich du er sie es wir ihr mir mich dir dich uns euch mein meine meinen meiner dein deine sein seine ist sind war waren bin bist hat habe hast haben wird werden kann kannst können soll sollte muss musst will möchte nicht kein keine noch nur auch schon mal denn doch dann wenn weil dass wie was wer wo wann warum wieso welche welcher welches von vom zu zum zur mit bei auf aus an am im in für über unter nach vor um so sehr mehr hier da dort bitte danke ja nein hatte hatten hattest haben gab über meinte meintest damit dazu darüber gesagt geschrieben geredet gesprochen erzählt gefragt chat chats gespräch weißt erinnerst letzte letzten letztes letztens gestern heute vorhin neulich damals früher etwas alles nochmal wieder bild video foto'.split(' '));
export const wortteile = t => [...new Set((String(t).toLowerCase().normalize('NFC').match(/[\p{L}\p{N}]{2,}/gu) || []).filter(w => w.length > 2 && !LEER.has(w) || /\d/.test(w)))];
// „Biene“ findet „Bienen“, „Steuererklärung“ findet „Steuer“
export const gleich = (a, b) => a === b || Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a) || Math.abs(a.length - b.length) <= 3 && a.slice(0, Math.min(a.length, b.length) - 1) === b.slice(0, Math.min(a.length, b.length) - 1) && Math.min(a.length, b.length) > 4) || a.length > 7 && b.length > 5 && a.endsWith(b) || b.length > 7 && a.length > 5 && b.endsWith(a);
export function sucheChats(wort) { const w = wort.toLowerCase().trim(); if (!w) return alleChats(); return alleChats().filter(c => c.titel.toLowerCase().includes(w) || leseChat(c.id).some(x => x.text.toLowerCase().includes(w))); }
// Welche Stellen aus anderen Gesprächen passen zur Frage? Seltene Wörter zählen mehr als häufige.
export function erinnere(frage, { hoechstens = 4, ausser = jetztId(), ab = 0 } = {}) {
  const f = wortteile(frage); if (!f.length) return []; const paare = [];
  for (const c of alleChats()) { if (c.id === ausser) continue; const l = leseChat(c.id); l.forEach((x, i) => { if (x.wer !== 'ich') return; const a = l[i + 1]?.wer === 'bot' ? l[i + 1].text : '', worte = wortteile(`${x.text} ${a.slice(0, 900)}`); paare.push({ chat: c.id, titel: c.titel, zeit: x.zeit || c.zeit, ich: x.text, bot: a, worte }); }); }
  const n = paare.length || 1, gewicht = f.map(w => { const in_ = paare.filter(p => p.worte.some(y => gleich(w, y))).length; return in_ ? Math.log(1 + n / in_) + 0.3 : 0; }), summe = f.reduce((s, w, i) => s + (gewicht[i] || 0.7), 0);
  return paare.map(p => ({ ...p, wert: f.reduce((s, w, i) => s + (p.worte.some(y => gleich(w, y)) ? gewicht[i] : 0), 0) / summe - (Date.now() - p.zeit) / 864e5 / 3000 })).filter(p => p.wert > ab).sort((a, b) => b.wert - a.wert).slice(0, hoechstens);
}
export const wannWar = t => { const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return d < 1 ? 'heute' : d === 1 ? 'gestern' : d < 7 ? `am ${new Date(t).toLocaleDateString('de-DE', { weekday: 'long' })}` : `am ${new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', ...(new Date(t).getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) })}`; };

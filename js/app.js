import { starteScout, bewerte, GEWICHTE } from './scout.js';
import { starteThemenScout, insightsAusBildern, leseInsights, STILE, THEMEN_GEWICHTE, fuerAlle, bewerteThema, nachfrage } from './themen.js';
import { pruefeAlle } from './pruefung.js';
import { restPunkte } from './suche.js';
import { ARTEN, fertigVorhanden, fertigeSorte, ohneThemaMoeglich } from './arten.js';
import { bekannterFall, nurAllgemein } from './film/wahre.js';
import { machVideo, allesAllein, zeigeLetztes, machLogofilm, machStudio, machWerbetext, mitClaude } from './videoseite.js';
import { sprichGoogle, alsWav, STIMMEN_GOOGLE } from './googlestimme.js';
import { holeStimmen } from './elevenlabs.js';
import { STIMMEN_QWEN, STIMMEN_QWENGRATIS } from './qwen.js';
import { DIENSTE, HOECHSTENS, kennung } from './hauptstimmen.js';
import { starteEinrichtung, fuelleLaender } from './einrichtung.js';
import { TOP } from './topstimmen.js';
import { LAENDER, landVon, themenLand, geld, shopHinweis } from './laender.js';
import { nacheinander, inApp, APK, akkuEinstellung } from './handyapp.js';
import { TON } from './tonwahl.js';
import { merkeSong, findeSong } from './musik.js';
import { musikFeld, stoppeProbe } from './musikauswahl.js';
import { ladePech } from './autopilot.js';
import { starteGespraech } from './gespraech.js';
import * as S from './speicher.js';

const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const sichererLink = (url, text) => {
  const a = el('a', null, text);
  try { const u = new URL(url); if (u.protocol === 'https:') { a.href = u.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; } } catch {}
  return a;
};
const LIMIT_PRO_TAG = 3; // TikTok-Shop-Pilot: 3 Shop-Videos pro Tag

// ---------- Tabs
document.querySelectorAll('nav button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('nav button').forEach(x => x.classList.toggle('aktiv', x === b));
  document.querySelectorAll('main > section').forEach(s => s.classList.toggle('versteckt', s.id !== `tab-${b.dataset.tab}`));
  document.documentElement.classList.toggle('hell', b.dataset.tab === 'bot'); document.querySelector('meta[name=theme-color]').content = b.dataset.tab === 'bot' ? '#ffffff' : '#0b0b0d';
  stoppeProbe(); if (b.dataset.tab === 'logbuch') zeigeLogbuch();
}));

// ---------- Einstellungen
if (!TON.stimme) document.querySelectorAll('[data-nur-stimme]').forEach(n => { n.classList.add('versteckt'); }); // Stimme ist gerade aus, siehe tonwahl.js
fuelleLaender($('#land'));
let musik = null; // Feld aus musikauswahl.js
const zeigeMusik = () => { musik = musikFeld(S.ladeEinstellungen().musikWahl); $('#musikFeld').replaceChildren(musik.feld); };
document.addEventListener('wva-musik', zeigeMusik); // unter dem fertigen Video „für alle neuen Videos“ gewählt
function ladeFormular() {
  const e = S.ladeEinstellungen();
  for (const k of ['firecrawl', 'jina', 'apify', 'google', 'elevenlabs', 'huggingface', 'groq', 'openrouter', 'mistral']) $(`#k-${k}`).value = e.schluessel[k] || '';
  $('#kategorien').value = e.kategorien.join(', ');
  $('#zweite').checked = !!e.zweiteKIandererAnbieter; $('#videoStil').value = e.videoStil; $('#videoSprache').value = e.videoSprache; $('#land').value = landVon(e); $('#stimmQuelle').value = e.stimmQuelle;
  $('#googleBereich').classList.toggle('versteckt', !e.googleStimme.frei); $('#googleName').value = e.googleStimme.name;
  zeigeMusik(); zeigeHauptstimmen(); $('#topLand').value = themenLand(e); zeigeDienst(); $('#landHinweis').textContent = shopHinweis(landVon(e));
  $('#anzahl-werbung').value = e.plan.werbung; $('#anzahl-normal').value = e.plan.normal;
  document.querySelectorAll('.stile input').forEach(c => { c.checked = e.plan.stile.includes(c.value); });
}
const STILNAMEN = { erklaer: 'Erklärvideo', grafik: 'Grafik-Showreel', kibild: 'KI-Bilder', kiclip: 'KI-Clips' };
function zeigeTagesplan() {
  const p = S.ladeEinstellungen().plan;
  const stile = p.stile.map(s => STILNAMEN[s]).filter(Boolean).join(', ') || 'keine Stile gewählt';
  $('#tagesplan').textContent = `Tagesplan: ${p.werbung} Werbevideos + ${p.normal} normale Videos (${stile})`;
}
$('#speichern').addEventListener('click', async () => {
  let musikWahl; try { musikWahl = await musik.sichere(); } catch (x) { $('#gespeichert').textContent = x.message; $('#musikFeld').scrollIntoView({ block: 'center' }); return; }
  const e = S.ladeEinstellungen();
  for (const k of ['firecrawl', 'jina', 'apify', 'google', 'elevenlabs', 'huggingface', 'groq', 'openrouter', 'mistral']) e.schluessel[k] = $(`#k-${k}`).value.trim();
  e.kategorien = $('#kategorien').value.split(',').map(s => s.trim()).filter(Boolean);
  e.zweiteKIandererAnbieter = $('#zweite').checked; e.videoStil = $('#videoStil').value; e.videoSprache = $('#videoSprache').value; e.land = $('#land').value; e.stimmQuelle = $('#stimmQuelle').value; e.googleStimme.name = $('#googleName').value || 'Fenrir';
  const zahl = (v, min, max, d) => { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : d; };
  e.plan = { stand: 2, werbung: zahl($('#anzahl-werbung').value, 0, 25, 2), normal: zahl($('#anzahl-normal').value, 0, 10, 2),
    stile: [...document.querySelectorAll('.stile input:checked')].map(c => c.value) };
  e.musikWahl = musikWahl; S.speichereEinstellungen(e); ladeFormular(); zeigeTagesplan(); zeigeZaehler(); zeigeGuthaben();
  $('#gespeichert').textContent = 'Gespeichert.';
  pruefeSchluessel(); testeSchluessel();
});

// ---------- Google (KI und Notfall-Stimme): erst nach dem Öffnen von …/#google-ki oder …/#google-stimme sichtbar. In einer App für andere Leute
// in der EU erlaubt Google nur bezahlte Schlüssel, darum wird es nicht allen angeboten.
$('#googleName').append(...Object.entries(STIMMEN_GOOGLE).map(([gruppe, namen]) => { const g = el('optgroup'); g.label = gruppe; g.append(...Object.entries(namen).map(([n, wie]) => { const o = el('option', null, `${n} (${wie})`); o.value = n; return o; })); return g; }));
function googleFreischalten() {
  if (!['#google-stimme', '#google-ki'].includes(location.hash)) return;
  zeigeGoogle();
}
// Die Android-App hat keine Adresszeile und eigenen Speicher. Dort öffnet fünfmal Tippen auf die Überschrift „Einstellungen“ den Google-Bereich.
let tipper = 0, letzterTipp = 0;
$('#tab-einstellungen h1').addEventListener('click', () => { tipper = Date.now() - letzterTipp < 1500 ? tipper + 1 : 1; letzterTipp = Date.now(); if (tipper === 5) { tipper = 0; zeigeGoogle(); } });
function zeigeGoogle() {
  const e = S.ladeEinstellungen(); e.googleStimme.frei = true; S.speichereEinstellungen(e);
  history.replaceState(null, '', location.pathname); ladeFormular();
  document.querySelector('nav button[data-tab="einstellungen"]').click(); $('#googleBereich').scrollIntoView();
}
// …/#luvvoice stellt auf eigene Tondateien um
function luvvoiceEinschalten() {
  if (location.hash !== '#luvvoice') return;
  S.speichereEinstellungen({ ...S.ladeEinstellungen(), stimmQuelle: 'datei' }); history.replaceState(null, '', location.pathname); ladeFormular();
  document.querySelector('nav button[data-tab="themen"]').click();
}
// …/#stimmen öffnet die Hauptstimmen, …/#elevenlabs dort gleich ElevenLabs, …/#auswahl unsere Auswahl
function zeigeStimmenLink() {
  if (!TON.stimme) return;
  if (!['#stimmen', '#elevenlabs', '#auswahl'].includes(location.hash)) return;
  S.speichereEinstellungen({ ...S.ladeEinstellungen(), stimmQuelle: 'auto' }); ladeFormular(); // der Bot spricht wieder selbst
  if (location.hash === '#elevenlabs') { $('#stDienst').value = 'elevenlabs'; zeigeDienst(); }
  if (location.hash === '#auswahl') { $('#stDienst').value = 'top'; $('#topLand').value = 'WIR'; zeigeDienst(); }
  history.replaceState(null, '', location.pathname); document.querySelector('nav button[data-tab="einstellungen"]').click(); $('#stimmenWahl').open = true; $('#stimmenBereich').scrollIntoView();
}
const nachLink = () => { googleFreischalten(); luvvoiceEinschalten(); zeigeStimmenLink(); };
addEventListener('hashchange', nachLink);
const PROBE = {
  de: ['Morgen? GIBT ES NICHT!', 'Du sagst jeden Tag: Ich fange morgen an.', 'Und was passiert? Nichts!', 'Steh auf! Fünfzig LIEGESTÜTZE. Jetzt!'],
  en: ['Tomorrow? NO WAY!', 'Every day you say: I will start tomorrow.', 'And what happens? NOTHING!', 'Get up! Fifty PUSH-UPS. Right now!'],
};
// Lässt eine Stimme den Probetext sprechen und spielt ihn ab.
let probeUrl = null;
async function sprichProbe({ sprich, key, id, name, knopf, status, ton, danach }) {
  knopf.disabled = true; const seit = Date.now(), zeig = () => { status.textContent = `${name} wird aufgenommen … ${Math.round((Date.now() - seit) / 1000)} Sekunden`; }, uhr = setInterval(zeig, 1000); zeig();
  try {
    const stil = $('#videoStil').value === 'ruhig' ? 'ruhig' : 'power', sprache = $('#videoSprache').value, probe = PROBE[sprache], { ton: teile, rate } = await sprich(probe, { key, stimme: id, art: stil, sprache, geduld: 60000, stimmen: probe.map(() => (stil === 'power' ? 'laut' : 'ruhig')) });
    clearInterval(uhr); if (probeUrl) URL.revokeObjectURL(probeUrl);
    ton.src = probeUrl = URL.createObjectURL(alsWav(teile, rate)); ton.classList.remove('versteckt'); status.textContent = `Das ist ${name}. ${danach}`;
    ton.play().catch(() => {}); // sonst tippt man selbst auf Abspielen
  } catch (e) { clearInterval(uhr); status.textContent = e.message; } finally { knopf.disabled = false; }
}
$('#googleProbe').addEventListener('click', () => {
  const key = $('#k-google').value.trim(), id = $('#googleName').value, status = $('#googleStatus');
  if (!key) { status.textContent = 'Füge zuerst den Schlüssel ein.'; return; }
  sprichProbe({ sprich: sprichGoogle, key, id, name: id, knopf: $('#googleProbe'), status, ton: $('#googleTon'), danach: 'Gefällt sie dir, tippe unten auf „Speichern“.' });
});

// ---------- Hauptstimmen
$('#topLand').replaceChildren(...['WIR', 'US', 'GB', 'IE', 'CA', 'AU', 'SG', 'DE', 'AT', 'CH'].map(code => new Option(TOP[code].name, code)));
const INFO = {
  top: 'Beliebte Stimmen mit viel Betonung. Für die von ElevenLabs brauchst du dort einen bezahlten Plan, für die von Qwen Guthaben bei OpenRouter.',
  qwen: 'Nutzt deinen OpenRouter-Schlüssel. Das Anhören ist kostenlos, für Aufnahmen brauchst du dort Guthaben.',
  qwengratis: 'Kostenlos über die Testseite von Qwen. Ohne Schlüssel ist ungefähr eine Aufnahme am Tag möglich, auch ein Test zählt mit.',
  elevenlabs: 'Zum Geldverdienen brauchst du dort einen bezahlten Plan. Der Gratis-Plan ist nur zum Testen.',
};
const angebot = { top: [], qwen: STIMMEN_QWEN, qwengratis: STIMMEN_QWENGRATIS, elevenlabs: [] };
const gewaehlt = () => { const dienst = $('#stDienst').value, v = angebot[dienst].find(x => x.id === $('#stName').value); return v && { dienst, ...v }; };
// Warnung, wenn eine Stimme nicht zur Sprache der Videos passt
const fremd = s => s && s !== $('#videoSprache').value && `Achtung: Deine Videos sind gerade auf ${s === 'de' ? 'Englisch' : 'Deutsch'}, dafür nimmt der Bot diese Stimmen nicht.`;
function zeigeDienst() {
  const dienst = $('#stDienst').value, sprache = $('#videoSprache').value, land = $('#topLand').value; angebot.top = TOP[land].stimmen.map(v => ({ ...v, sprache: TOP[land].sprache }));
  const liste = angebot[dienst].filter(v => dienst === 'top' || !v.sprache || v.sprache === sprache);
  const falsch = dienst === 'top' && fremd(TOP[land].sprache);
  $('#stInfo').textContent = [INFO[dienst], dienst === 'top' && TOP[land].hinweis, falsch].filter(Boolean).join(' '); document.querySelectorAll('#stimmenBereich [data-dienst]').forEach(d => d.classList.toggle('versteckt', !d.dataset.dienst.split(' ').includes(dienst)));
  $('#stName').replaceChildren(...(liste.length ? liste : [{ id: '', name: 'Tippe zuerst auf „Meine Stimmen laden“' }]).map(v => { const o = el('option', null, dienst === 'top' ? `${v.name} · ${DIENSTE[v.dienst].name}` : v.name); o.value = v.id; return o; }));
  $('#topAlle').textContent = land === 'WIR' ? 'Beide als Hauptstimmen nehmen' : `Alle ${angebot.top.length} als Hauptstimmen nehmen`;
  zeigeStimmknoepfe();
}
function zeigeStimmknoepfe() { $('#stHoeren').classList.toggle('versteckt', !gewaehlt()?.vorschau); $('#stStatus').textContent = ''; $('#stTon').pause(); $('#stTon').classList.add('versteckt');
}
function zeigeHauptstimmen() {
  const { hauptstimmen } = S.ladeEinstellungen();
  $('#hauptliste').replaceChildren(...(hauptstimmen.length ? hauptstimmen.map(v => {
    const li = el('li', null, `${v.name} · ${DIENSTE[v.dienst]?.name || v.dienst}`), x = el('button', 'klein', 'Entfernen'); x.type = 'button';
    x.addEventListener('click', () => { const e = S.ladeEinstellungen(); S.speichereEinstellungen({ ...e, hauptstimmen: e.hauptstimmen.filter(h => kennung(h) !== kennung(v)) }); zeigeHauptstimmen(); });
    li.append(' ', x); return li;
  }) : [el('li', null, 'Keine gewählt, die Stimme kommt automatisch.')]));
}
$('#stDienst').addEventListener('change', zeigeDienst); $('#topLand').addEventListener('change', zeigeDienst);
const passendesLand = () => { $('#topLand').value = themenLand({ land: $('#land').value, videoSprache: $('#videoSprache').value }); zeigeDienst(); $('#landHinweis').textContent = shopHinweis($('#land').value); };
$('#videoSprache').addEventListener('change', passendesLand); $('#land').addEventListener('change', passendesLand); $('#stName').addEventListener('change', zeigeStimmknoepfe);
$('#stHoeren').addEventListener('click', () => {
  const v = gewaehlt(), ton = $('#stTon'); ton.src = v.vorschau; ton.classList.remove('versteckt'); $('#stStatus').textContent = `Das ist ${v.name}.`;
  ton.play().catch(e => { if (e.name === 'NotSupportedError') $('#stStatus').textContent = 'Diese Hörprobe lässt sich gerade nicht laden.'; });
});
// Prüft Stimme und Schlüssel. Fehlt etwas, steht es im Status.
function bereit() {
  const v = gewaehlt(), status = $('#stStatus'); if (!v) { status.textContent = 'Wähle zuerst eine Stimme aus.'; return null; }
  if (fremd(v.sprache)) { status.textContent = fremd(v.sprache); return null; }
  const d = DIENSTE[v.dienst], key = $(`#k-${d.schluessel}`).value.trim();
  if (!key && !d.freiwillig) { status.textContent = `Füge zuerst den Schlüssel von ${v.dienst === 'qwen' ? 'OpenRouter weiter oben' : d.name} ein.`; return null; }
  return { v, d, key };
}
$('#stProbe').addEventListener('click', () => {
  const b = bereit(); if (!b) return;
  sprichProbe({ sprich: b.d.sprich, key: b.key, id: b.v.id, name: b.v.name, knopf: $('#stProbe'), status: $('#stStatus'), ton: $('#stTon'), danach: 'Gefällt sie dir, füge sie zu den Hauptstimmen hinzu.' });
});
$('#stDazu').addEventListener('click', () => {
  const b = bereit(), status = $('#stStatus'); if (!b) return;
  const e = S.ladeEinstellungen(), { dienst, id, name, sprache } = b.v;
  if (e.hauptstimmen.some(h => kennung(h) === kennung(b.v))) { status.textContent = `${name} ist schon dabei.`; return; }
  if (e.hauptstimmen.length >= HOECHSTENS) { status.textContent = `Du hast schon ${HOECHSTENS} Hauptstimmen. Entferne zuerst eine.`; return; }
  e.hauptstimmen = [...e.hauptstimmen, { dienst, id, name, ...(sprache ? { sprache } : {}) }]; e.schluessel[b.d.schluessel] = b.key;
  S.speichereEinstellungen(e); zeigeHauptstimmen(); status.textContent = `${name} ist jetzt eine Hauptstimme (${e.hauptstimmen.length} von ${HOECHSTENS}).`;
});
$('#topAlle').addEventListener('click', () => {
  const status = $('#stStatus'), warnung = fremd(angebot.top[0].sprache); if (warnung) { status.textContent = warnung; return; }
  const e = S.ladeEinstellungen(), elevenlabs = $('#k-elevenlabs').value.trim(), dazu = $('#topLand').value === 'WIR'; // unsere Auswahl kommt zu den vorhandenen dazu, ein Land ersetzt sie
  if (!dazu && e.hauptstimmen.length && !confirm('Deine jetzigen Hauptstimmen werden ersetzt. Weiter?')) return;
  const neu = angebot.top.map(({ dienst, id, name, sprache }) => ({ dienst, id, name, sprache })), rest = dazu ? e.hauptstimmen.filter(h => !neu.some(n => kennung(n) === kennung(h))) : [];
  if (neu.length + rest.length > HOECHSTENS) { status.textContent = `Mehr als ${HOECHSTENS} Hauptstimmen gehen nicht. Entferne zuerst welche.`; return; }
  S.speichereEinstellungen({ ...e, hauptstimmen: [...neu, ...rest], schluessel: { ...e.schluessel, elevenlabs } });
  zeigeHauptstimmen(); status.textContent = `Fertig. Diese ${neu.length + rest.length} Stimmen wechseln sich jetzt ab.${elevenlabs ? '' : ' Die von ElevenLabs überspringt der Bot, bis du dort den Schlüssel einträgst.'}`;
});
$('#elevenLaden').addEventListener('click', async () => {
  const key = $('#k-elevenlabs').value.trim(), status = $('#stStatus'), knopf = $('#elevenLaden');
  if (!key) { status.textContent = 'Füge zuerst den Schlüssel ein.'; return; }
  knopf.disabled = true; status.textContent = 'Stimmen werden geladen …';
  try { angebot.elevenlabs = await holeStimmen(key); zeigeDienst(); status.textContent = `${angebot.elevenlabs.length} Stimmen geladen. Wähle eine aus und höre sie an.`; } catch (e) { status.textContent = e.message; } finally { knopf.disabled = false; }
});
async function testeSchluessel() {
  const ul = $('#schluesselTest'); ul.replaceChildren(el('li', null, 'Schlüssel werden geprüft …'));
  const erg = await pruefeAlle(S.ladeEinstellungen().schluessel);
  ul.replaceChildren(...(erg.length ? erg.map(e => el('li', null, `${e.ok ? '✅' : '❌'} ${e.name}: ${e.text}`)) : [el('li', null, 'Noch kein Schlüssel eingetragen.')]));
}
function pruefeSchluessel() {
  const s = S.ladeEinstellungen().schluessel, fehlt = [];
  if (!s.firecrawl && !s.jina) fehlt.push('Firecrawl (Suche)');
  if (!s.groq && !s.openrouter && !s.mistral && !S.googleZugang()) fehlt.push('mindestens eine KI (OpenRouter oder Groq)');
  $('#schluesselHinweis').textContent = fehlt.length ? `Noch nötig unter Einstellungen: ${fehlt.join(' und ')}.` : '';
  $('#start').disabled = fehlt.length > 0 || laufend.has('produkte');
  $('#themenHinweis').textContent = $('#schluesselHinweis').textContent; $('#eigenesStart').disabled = ohneSchluessel($('#videoArt').value, $('#eigenesThema').value.trim()) ? false : /* ohne Schlüssel hat der Bot fertige Geschichten */ $('#videoArt').value !== 'wahr' && ohneThemaMoeglich($('#videoArt').value) ? fehlt.some(x => x.includes('KI')) : fehlt.length > 0; /* Geschichten und Motivation brauchen keine Suche */ $('#themenStart').disabled = fehlt.length > 0 || laufend.has('themen');
  $('#alleinStart').disabled = fehlt.some(x => x.includes('KI')); // ohne Suche macht der Bot Geschichten und Reden
}
async function zeigeGuthaben() {
  const n = await restPunkte(S.ladeEinstellungen());
  document.querySelectorAll('.guthaben').forEach(x => { x.textContent = n == null ? '' : `Suche: noch ${n} Gratis-Punkte in diesem Monat`; });
}
function zeigeZaehler() {
  const n = S.heuteGenommen(), ziel = Math.min(S.ladeEinstellungen().plan.werbung, 25);
  $('#zaehler').textContent = `Heute genommen: ${n} von ${ziel} Werbeprodukten${ziel > LIMIT_PRO_TAG ? ' (Achtung: im Pilot sind nur 3 erlaubt)' : ''}`;
  $('#themenZaehler').textContent = `Heute genommen: ${S.heuteGenommen('thema')} von ${S.ladeEinstellungen().plan.normal} normalen Videos`;
}


// ---------- Eine Suche starten: läuft in der Android-App auch im Hintergrund und meldet sich mit dem Ergebnis.
const suchen = {
  produkte: { titel: 'Produkte suchen', knopf: '#start', kasten: '#fortschritt', schritte: '#schritte', ergebnis: '#ergebnis' },
  themen: { titel: 'Themen suchen', knopf: '#themenStart', kasten: '#themenFortschritt', schritte: '#themenSchritte', ergebnis: '#themenErgebnis' },
};
const laufend = new Set();
const melder = art => t => $(suchen[art].schritte).append(el('li', null, t));

// tun(melde) sucht und speichert, zeige(ergebnis) baut die Liste, meldung(ergebnis) ist der Text für die Benachrichtigung, altes() das letzte gespeicherte Ergebnis.
async function starteSuche(art, { tun, zeige, meldung, altes }) {
  if (laufend.has(art)) return;
  const { titel, knopf, kasten, schritte, ergebnis } = suchen[art], melde = melder(art);
  const wartet = laufend.size > 0; laufend.add(art); S.merkeLaufend(art, true); pruefeSchluessel();
  $(knopf).textContent = 'Sucht …'; $(kasten).classList.remove('versteckt'); $(schritte).replaceChildren(); $(ergebnis).replaceChildren();
  if (inApp) melde('Du kannst die App verlassen oder den Bildschirm ausschalten, die Suche läuft weiter und meldet sich. Wisch die App nur nicht weg.');
  if (wartet) melde('Wartet, bis die andere Suche fertig ist …');
  try {
    zeige(await nacheinander(titel, sag => tun(t => { melde(t); sag(t); }), meldung));
  } catch (e) {
    melde('Fehler: ' + e.message);
    const alt = altes(); if (alt) { melde('Unten steht das letzte Ergebnis.'); zeige(alt); }
  } finally { laufend.delete(art); S.merkeLaufend(art, false); $(knopf).textContent = titel; pruefeSchluessel(); zeigeGuthaben(); }
}

// Hat das Handy die App mitten in der Suche beendet, sagt die App das beim nächsten Öffnen, statt still nichts zu zeigen.
function zeigeAbbruch() {
  for (const art of S.ladeLaufend()) {
    S.merkeLaufend(art, false); if (!suchen[art]) continue;
    $(suchen[art].kasten).classList.remove('versteckt'); $(`nav button[data-tab="${art === 'themen' ? 'themen' : 'scout'}"]`).click();
    melder(art)(`Die letzte Suche wurde unterbrochen, weil die App geschlossen wurde. Tippe noch einmal auf „${suchen[art].titel}“. Webseiten, die heute schon gelesen wurden, kosten nicht noch einmal Punkte.${inApp ? ' Passiert das öfter, stell unter Einstellungen den Akku auf „Keine Beschränkungen“.' : ''}`);
  }
}

// ---------- Scout
$('#start').addEventListener('click', () => starteSuche('produkte', {
  tun: async melde => {
    const erg = await starteScout(S.ladeEinstellungen(), S.ladeLogbuch().filter(l => (l.art || 'produkt') === 'produkt'), melde, leseInsights(S.ladeInsights()));
    const gemerkt = S.ladeProvisionen();
    erg.alle = erg.alle.map(p => gemerkt[p.name.toLowerCase()] != null ? bewerte({ ...p, provisionBestaetigt: gemerkt[p.name.toLowerCase()] }) : p).sort((a, b) => b.punkte - a.punkte);
    erg.top = erg.alle.filter(x => !x.ausgeschlossen.length).slice(0, 3);
    S.speichereLetztenScout(erg);
    melde(`Fertig: ${erg.alle.length} Produkte bewertet.`);
    return erg;
  },
  zeige: zeigeErgebnis, altes: S.ladeLetztenScout,
  meldung: ({ alle, top }) => (top.length ? `${top.length === 1 ? 'Ein gutes Produkt' : `${top.length} gute Produkte`} gefunden: ${top.map(p => p.name).join(', ')}` : `Kein Produkt war gut genug (${alle.length} geprüft).`),
}));

function zeigeErgebnis(erg) {
  const box = $('#ergebnis'); box.replaceChildren();
  if (!erg.top.length) { box.append(el('div', 'karte', 'Keine passenden Produkte gefunden. Versuch es später noch einmal oder ändere die Kategorien.')); return; }
  box.append(el('h2', 'abschnitt', 'Deine Top 3'));
  erg.top.forEach((p, i) => box.append(produktKarte(p, i, erg)));
  const oben = new Set(erg.top.map(p => p.name)), rest = erg.alle.filter(p => !oben.has(p.name));
  if (rest.length) {
    const d = el('details', 'karte'); d.append(el('summary', null, rest.length === 1 ? 'Ein weiteres Produkt' : `Weitere ${rest.length} Produkte`));
    const ul = el('ul', 'liste');
    rest.forEach(p => ul.append(el('li', null, `${p.punkte} P · ${p.name}${p.us ? ` (USA: ${ganz(p.us.verkauft)} verkauft)` : ''}${p.ausgeschlossen.length ? ' (raus: ' + p.ausgeschlossen.join(', ') + ')' : ''}`)));
    d.append(ul); box.append(d);
  }
  const q = el('details', 'karte'); q.append(el('summary', null, `Quellen (${erg.quellen.length}) · KI: ${erg.ki}`));
  const ql = el('ul', 'liste'); erg.quellen.forEach(s => { const li = el('li'); li.append(sichererLink(s.url, s.titel || s.url)); ql.append(li); });
  q.append(ql); box.append(q);
}

function lueckeText(p) {
  if (p.insightLuecke) return 'Inhaltslücke laut TikTok';
  const l = p.lueckeInfo || p.luecke;
  if (l && !l.passend) return 'Keine passenden TikToks gefunden (nur geschätzt)';
  return l ? `${l.passend} passende TikToks gefunden, davon ${l.frisch} aus den letzten 60 Tagen` : 'Inhaltslücke unbekannt';
}

const ganz = n => new Intl.NumberFormat('de-DE').format(n);
function verkaufText({ verkauft, preisUsd, zuwachs }) {
  const plus = zuwachs?.plus > 0 ? `, +${ganz(zuwachs.plus)} seit ${new Date(zuwachs.seit).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' })}` : '';
  return `In den USA ca. ${ganz(verkauft)}-mal verkauft${plus}${preisUsd != null ? ` (dort ${ganz(preisUsd)} $)` : ''}.`;
}

function landText(p) {
  const d = p.imLand || p.deutschland, wo = LAENDER[p.land || 'DE'].wo, Wo = wo[0].toUpperCase() + wo.slice(1); // deutschland: Suchläufe vor der Länderwahl
  if (d?.status !== 'ja') return `${Wo}: noch unklar. Schau kurz in TikTok nach, ob es das gibt.`;
  let ort = ''; try { ort = ` bei ${new URL(d.url).hostname.replace(/^www\./, '')}`; } catch {}
  return `${Wo} gefunden${ort}${d.preis != null ? ` für ${geld(d.preis, p.land)}` : ''}.`;
}

function balkenZeile(name, wert, max) {
  const z = el('div', 'zeile'), b = el('span', 'bar'), f = el('span', 'fill');
  f.style.width = `${Math.round(100 * wert / max)}%`; b.append(f);
  z.append(el('span', 'nm', name), b, el('span', 'wert', `${Math.round(wert)}/${max}`));
  return z;
}

function produktKarte(p, i, erg) {
  const k = $('#produktkarte').content.firstElementChild.cloneNode(true);
  k.querySelector('.rang').textContent = `#${i + 1}`;
  k.querySelector('h2').textContent = p.name;
  k.querySelector('.punkte').textContent = `${p.punkte} P`;
  k.querySelector('.warum').textContent = p.warum || '';
  k.querySelector('.hook').textContent = p.hook ? `Erster Satz: „${p.hook}“` : '';
  if (p.us) k.querySelector('.hook').before(el('p', 'verkauf', verkaufText(p.us)), ...(p.land === 'US' ? [] : [el('p', 'verkauf', landText(p))]));
  const balken = k.querySelector('.balken');
  const max = { beliebtheit: GEWICHTE.beliebtheit, provision: GEWICHTE.provision, ungewoehnlich: GEWICHTE.ungewoehnlich, anlockend: GEWICHTE.anlockend, luecke: GEWICHTE.lueckeMax };
  const namen = { beliebtheit: 'Beliebtheit', provision: 'Provision', ungewoehnlich: 'Ungewöhnlich', anlockend: 'Anlockend', luecke: 'Lücke (Bonus)' };
  for (const key of Object.keys(max)) balken.append(balkenZeile(namen[key], p.teile[key], max[key]));
  const infos = [];
  infos.push(p.preis_eur != null ? `Preis ca. ${geld(p.preis_eur, p.land)}` : 'Preis unbekannt');
  const pct = p.provisionBestaetigt ?? p.provision_prozent;
  if (LAENDER[p.land || 'DE'].shop) infos.push(`TikTok Shop ${LAENDER[p.land].shop}`);
  else infos.push(`Provision ${p.provisionBestaetigt != null ? '' : 'geschätzt '}${Math.round(pct)} %${p.provisionEuro != null ? ` ≈ ${geld(p.provisionEuro, p.land)} pro Verkauf` : ''}`);
  infos.push(lueckeText(p));
  if (p.kategorie) infos.push(p.kategorie);
  k.querySelector('.infos').textContent = infos.join(' · ');
  const inp = k.querySelector('.provision input'); if (p.provisionBestaetigt != null) inp.value = p.provisionBestaetigt;
  k.querySelector('.neu').addEventListener('click', () => {
    const v = parseFloat(inp.value); if (!Number.isFinite(v)) return;
    const idx = erg.alle.indexOf(p);
    const neu = bewerte({ ...p, provisionBestaetigt: v });
    S.merkeProvision(p.name, v);
    erg.alle[idx] = neu; erg.alle.sort((a, b) => b.punkte - a.punkte);
    erg.top = erg.alle.filter(x => !x.ausgeschlossen.length).slice(0, 3);
    S.speichereLetztenScout(erg); zeigeErgebnis(erg);
  });
  const ql = k.querySelector('.quellen');
  (p.quellenUrls || []).slice(0, 3).forEach((u, j) => { ql.append(sichererLink(u, `Quelle ${j + 1}`), document.createTextNode(' ')); });
  const angebot = p.imLand || p.deutschland; if (angebot?.url) ql.append(sichererLink(angebot.url, `Angebot ${LAENDER[p.land || 'DE'].wo}`));
  const schreiben = k.querySelector('.werbetext'), beschrifte = () => { schreiben.textContent = S.ladeWerbetext(p.name) ? 'Werbetext ansehen' : 'Werbetext schreiben'; };
  beschrifte(); schreiben.addEventListener('click', () => machWerbetext(p, beschrifte));
  k.querySelector('.nehmen').addEventListener('click', () => {
    const ziel = S.ladeEinstellungen().plan.werbung;
    if (S.heuteGenommen() >= ziel && !confirm(`Du hast heute schon ${ziel} Produkte genommen (dein Tagesplan). Trotzdem nehmen?`)) return;
    S.zumLogbuch({ name: p.name, kategorie: p.kategorie, preis_eur: p.preis_eur, provision: pct, punkte: p.punkte, hook: p.hook, quellen: p.quellenUrls });
    k.querySelector('.nehmen').textContent = 'Im Logbuch ✓'; k.querySelector('.nehmen').disabled = true; zeigeZaehler();
  });
  return k;
}

// ---------- Themen-Scout
$('#insightsText').value = S.ladeInsights();
$('#insightsText').addEventListener('input', () => S.speichereInsights($('#insightsText').value));

// Screenshot verkleinern, damit das Hochladen schnell geht.
async function alsKleinesBild(datei) {
  const bild = await createImageBitmap(datei), f = Math.min(1, 1000 / bild.width, 2400 / bild.height);
  const c = document.createElement('canvas'); c.width = Math.round(bild.width * f); c.height = Math.round(bild.height * f);
  c.getContext('2d').drawImage(bild, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85);
}
$('#insightsBilder').addEventListener('change', async ev => {
  const dateien = [...ev.target.files].slice(0, 4), status = $('#insightsStatus');
  if (!dateien.length) return;
  status.textContent = 'KI liest die Screenshots …'; ev.target.disabled = true;
  try {
    const neu = await insightsAusBildern(S.ladeEinstellungen(), await Promise.all(dateien.map(alsKleinesBild)));
    const alle = new Map([...neu, ...leseInsights($('#insightsText').value)].map(t => [t.thema.toLowerCase(), t]).reverse());
    $('#insightsText').value = [...alle.values()].reverse().map(t => t.thema + (t.luecke ? ' *' : '')).join('\n');
    S.speichereInsights($('#insightsText').value);
    status.textContent = neu.length ? `${neu.length} Themen gelesen. Schau kurz, ob sie stimmen.` : 'Keine Themen erkannt. Du kannst sie auch selbst eintippen.';
  } catch (e) { status.textContent = 'Fehler: ' + e.message; }
  ev.target.disabled = false; ev.target.value = '';
});

// Autopilot: Themen von heute nimmt er wieder, sonst sucht er neu. So kostet ein zweites Video am selben Tag keine Suchpunkte.
async function themenVonHeute(melde) {
  const alt = S.ladeLetzteThemen(), genommen = new Set(S.ladeLogbuch().map(l => l.name)), heute = alt && Date.now() - new Date(alt.zeit) < 20 * 36e5 && alt.ideen.filter(fuerAlle);
  if (heute && heute.filter(i => !genommen.has(i.thema) && !ladePech().includes(i.thema)).length > 1) { melde('Der Bot nimmt die Themen, die heute schon gesucht wurden.'); return heute; }
  const erg = await starteThemenScout(S.ladeEinstellungen(), S.ladeInsights(), S.ladeLogbuch().filter(l => l.art === 'thema'), melde); S.speichereLetzteThemen(erg); return erg.ideen.filter(fuerAlle);
}
$('#alleinStart').addEventListener('click', () => allesAllein(themenVonHeute, nachVideo));
// Einmal am Tag von allein, sobald die App zu sehen ist. Klappt es nicht, versucht er es erst morgen wieder, sonst frisst ein Fehler das ganze Tageslimit.
const AUTO = 'wva.autoAllein', auto = () => { try { return JSON.parse(localStorage.getItem(AUTO)) || {}; } catch { return {}; } }, merkeAuto = x => localStorage.setItem(AUTO, JSON.stringify({ ...auto(), ...x }));
$('#alleinAuto').checked = !!auto().an; $('#alleinAuto').addEventListener('change', e => merkeAuto({ an: e.target.checked }));
function starteVonAllein() {
  const tag = new Date().toLocaleDateString('sv');
  if (!auto().an || auto().tag === tag || document.hidden || $('#alleinStart').disabled || laufend.size || document.body.classList.contains('fest') || S.heuteGenommen('thema') >= Math.max(1, S.ladeEinstellungen().plan.normal)) return;
  merkeAuto({ tag }); document.querySelector('[data-tab=themen]').click(); $('#alleinStart').click();
}
document.addEventListener('visibilitychange', starteVonAllein);

$('#themenStart').addEventListener('click', () => starteSuche('themen', {
  tun: async melde => {
    const erg = await starteThemenScout(S.ladeEinstellungen(), S.ladeInsights(), S.ladeLogbuch().filter(l => l.art === 'thema'), melde);
    S.speichereLetzteThemen(erg);
    melde(`Fertig: ${erg.ideen.length} Ideen bewertet.`);
    return erg;
  },
  zeige: zeigeThemen, altes: S.ladeLetzteThemen,
  meldung: ({ ideen }) => (ideen.length ? `${ideen.length === 1 ? 'Ein Thema' : `${Math.min(8, ideen.length)} Themen`} gefunden. Ganz oben: ${ideen[0].thema}` : 'Heute keine neuen Themen mehr gefunden.'),
}));

// Echte Zahl oder nur geschätzt? Das steht immer dabei.
function gefragtText(t) {
  const { art } = nachfrage(t);
  if (art === 'zahl') return `Suchen auf TikTok: ${t.tiktok.volumen}`;
  if (art === 'vorschlag') return t.nachfrage.treffer ? `Wird auf YouTube gesucht, z. B. „${t.nachfrage.beispiel}“` : 'Kaum gesucht: kein passender Suchvorschlag';
  return 'Gefragt: nur geschätzt';
}
function zeigeThemen(erg) {
  const box = $('#themenErgebnis'); box.replaceChildren(el('h2', 'abschnitt', 'Deine besten Themen'));
  const namen = { viral: 'Gefragt', luecke: 'Inhaltslücke', haken: 'Fesselt', passend: 'Machbar' };
  const woher = { A: 'Creator Search Insights', B: 'Google Trends', C: 'Trend- und Wissensseiten', D: 'Idee der KI', E: 'YouTube-Suchfragen', W: 'Wikipedia, an diesem Tag' };
  const ideen = erg.ideen.filter(fuerAlle).map(bewerteThema).sort((a, b) => b.punkte - a.punkte); // alte Listen können noch Creator-Tipps enthalten
  if (!ideen.length) box.append(el('p', 'hinweis', 'Die alte Liste passt nicht mehr. Tippe auf „Themen suchen“.'));
  ideen.slice(0, 8).forEach((t, i) => {
    const k = el('article', 'karte produkt'), kopf = el('div', 'kopf');
    kopf.append(el('span', 'rang', `#${i + 1}`), el('h2', null, t.thema), el('span', 'punkte', t.herkunft === 'W' ? 'ohne Note' : `${t.punkte} P`));
    const balken = el('div', 'balken');
    if (t.herkunft === 'W') balken.append(el('p', 'klein-text', 'Nicht bewertet: Noten gibt es erst mit einem KI-Schlüssel.')); else for (const key of Object.keys(namen)) balken.append(balkenZeile(namen[key], t.teile[key], THEMEN_GEWICHTE[key]));
    const video = el('button', 'gross', 'Video machen');
    video.addEventListener('click', () => machVideo(t, nachVideo));
    const claude = el('button', 'gross zweit', 'Mit Claude schreiben'); claude.addEventListener('click', () => mitClaude(t, nachVideo));
    const nehmen = el('button', 'nehmen gross zweit', 'Nur merken');
    nehmen.addEventListener('click', () => {
      S.zumLogbuch({ art: 'thema', name: t.thema, stil: t.stil, idee: t.idee, hook: t.hook, punkte: t.punkte });
      nehmen.textContent = 'Im Logbuch ✓'; nehmen.disabled = true; zeigeZaehler();
    });
    k.append(...[kopf, el('span', 'marke', STILE[t.stil]), el('p', 'warum', t.idee || ''), el('p', 'hook', t.hook ? `Erster Satz: „${t.hook}“` : ''), balken,
      el('div', 'infos', [...(t.herkunft === 'W' ? [] : [lueckeText(t), gefragtText(t)]), woher[t.herkunft] && `Quelle: ${woher[t.herkunft]}`].filter(Boolean).join(' · ')),
      t.stil !== 'erklaer' && el('p', 'klein-text abstand', 'Wird im Moment als Erklärvideo mit Grafiken gebaut.'), video, claude, nehmen].filter(Boolean));
    box.append(k);
  });
}

// ---------- Video
function zeigeLetztesVideo() {
  const e = S.ladeEntwurf(); $('#letztesVideo').classList.toggle('versteckt', !e);
  if (e) $('#letztesVideoName').textContent = e.thema.thema;
}
for (const [id, name] of Object.entries(ARTEN)) $('#videoArt').append(new Option(name, id));
const BEISPIEL = { erklaerung: 'z. B. Was passiert, wenn du ein Jahr lang jeden Tag 50 Liegestütze machst?', geschichte: 'Leer lassen, dann denkt sich der Bot etwas aus. Oder z. B. Du findest ein fremdes Handy', wahr: 'Leer lassen, dann nimmt der Bot einen Einzelfall aus dem Zweiten Weltkrieg. Oder z. B. Die Tanzseuche von 1518', motivation: 'Leer lassen, dann sucht der Bot das Thema aus. Oder z. B. Aufschieben', film: 'Leer lassen, dann denkt sich der Bot etwas aus. Oder z. B. Ein alter Mann bestellt jeden Tag zwei Kaffee' };
const zeigeArt = () => { const art = $('#videoArt').value; $('#eigenesThema').placeholder = BEISPIEL[art]; for (const id of ['#eigenesClaude', '#claudeHinweis']) $(id).classList.toggle('versteckt', art !== 'wahr' && ohneThemaMoeglich(art)); pruefeSchluessel(); }; $('#videoArt').addEventListener('change', zeigeArt); zeigeArt();
$('#eigenesStart').addEventListener('click', () => {
  const thema = $('#eigenesThema').value.replace(/\s+/g, ' ').trim();
  const art = $('#videoArt').value; if (thema.length < 5 && !(ohneThemaMoeglich(art) && !thema)) { $('#eigenesThema').focus(); return; }
  machVideo({ thema, art }, nachVideo);
});
$('#eigenesClaude').addEventListener('click', () => mitClaude({ thema: $('#eigenesThema').value.replace(/\s+/g, ' ').trim() }, nachVideo));
function nachVideo() { zeigeLetztesVideo(); zeigeZaehler(); }
$('#letztesVideoAuf').addEventListener('click', () => zeigeLetztes(nachVideo));

function zeigeLogbuch() {
  const ul = $('#logliste'); ul.replaceChildren();
  const l = S.ladeLogbuch();
  if (!l.length) { ul.append(el('li', null, 'Noch leer.')); return; }
  l.forEach((e, i) => {
    const li = el('li', null, `${(e.datum || '').slice(0, 10)} · ${e.art === 'thema' ? 'Thema: ' : ''}${e.name} · ${e.punkte ?? '?'} P`);
    const x = el('button', 'klein', 'Entfernen'); x.addEventListener('click', () => { S.ausLogbuch(i); zeigeLogbuch(); zeigeZaehler(); });
    li.append(' ', x); ul.append(li);
  });
}

// ---------- Gespräch: Was der Bot im Reiter „Bot“ anstoßen darf, immer erst nach einem Tipp auf den Knopf
const KEIN_SCHLUESSEL = 'Dafür brauche ich zuerst einen KI-Schlüssel. Trag ihn hier ein.';
// Fertige Geschichten gehen ohne KI-Schlüssel, auch wenn jemand einen Kriegsfall nennt, den der Bot schon kennt
function ohneSchluessel(art, thema) { return fertigVorhanden(art) && (!thema || art === 'film' && !!fertigeSorte(thema) || art === 'wahr' && (nurAllgemein(thema) || !!bekannterFall(thema))); }
const mitSchluessel = (tun, ohne) => { if (ohne) return tun(); const e = S.ladeEinstellungen().schluessel; if (e.groq || e.openrouter || e.mistral || S.googleZugang()) return tun(); document.querySelector('nav button[data-tab="einstellungen"]').click(); $('#schluesselHinweis').textContent = KEIN_SCHLUESSEL; $('#k-openrouter').focus(); };
starteGespraech({
  video: ({ thema, art, wunschStil, song, wunschMusik, spec, mitKI }) => mitSchluessel(async () => { // Song nur mit Namen: merken, damit unter dem fertigen Video steht, wie er in TikTok dazukommt
    const bekannt = song && !wunschMusik && findeSong(song), musik = wunschMusik || (song ? `song:${bekannt ? bekannt.id : await merkeSong({ name: song })}` : null); machVideo({ thema, art, wunschStil, ...(spec && { spec, mitKI }), ...(musik && { wunschMusik: musik }) }, nachVideo); }, spec && !mitKI || ohneSchluessel(art, thema)),
  logofilm: spez => machLogofilm(spez, nachVideo), studio: spez => machStudio(spez, nachVideo),
  themen: () => { document.querySelector('nav button[data-tab="themen"]').click(); $('#themenStart').click(); },
  allein: () => mitSchluessel(() => $('#alleinStart').click()),
  insights: () => { $('#insightsText').value = S.ladeInsights(); },
  stil: name => { S.speichereEinstellungen({ ...S.ladeEinstellungen(), videoStil: name }); ladeFormular(); },
  musik: ({ wahl }) => { S.speichereEinstellungen({ ...S.ladeEinstellungen(), musikWahl: wahl }); ladeFormular(); },
});

// ---------- Start
ladeFormular(); pruefeSchluessel(); zeigeZaehler(); zeigeTagesplan(); zeigeGuthaben(); zeigeLetztesVideo();
const letzter = S.ladeLetztenScout(); if (letzter) zeigeErgebnis(letzter);
const letzteThemen = S.ladeLetzteThemen(); if (letzteThemen) zeigeThemen(letzteThemen);
zeigeAbbruch(); nachLink();
if (inApp) { $('#akkuKarte').classList.remove('versteckt'); $('#akkuAuf').addEventListener('click', akkuEinstellung); }
if (!inApp && /Android/.test(navigator.userAgent)) { $('#apkKarte').classList.remove('versteckt'); $('#apkLink').href = APK; }
starteEinrichtung(() => { ladeFormular(); pruefeSchluessel(); zeigeGuthaben(); });
setTimeout(starteVonAllein, 1500); // erst Einrichtung und Links von außen, dann der Bot
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');

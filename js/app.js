import { starteScout, bewerte, GEWICHTE } from './scout.js';
import * as S from './speicher.js';

const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const sichererLink = (url, text) => {
  const a = el('a', null, text);
  try { const u = new URL(url); if (u.protocol === 'https:') { a.href = u.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; } } catch {}
  return a;
};
const euro = x => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(x);
const LIMIT_PRO_TAG = 3; // TikTok-Shop-Pilot: 3 Shop-Videos pro Tag

// ---------- Tabs
document.querySelectorAll('nav button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('nav button').forEach(x => x.classList.toggle('aktiv', x === b));
  document.querySelectorAll('main > section').forEach(s => s.classList.toggle('versteckt', s.id !== `tab-${b.dataset.tab}`));
  if (b.dataset.tab === 'logbuch') zeigeLogbuch();
}));

// ---------- Einstellungen
function ladeFormular() {
  const e = S.ladeEinstellungen();
  for (const k of ['jina', 'groq', 'openrouter', 'mistral']) $(`#k-${k}`).value = e.schluessel[k] || '';
  $('#kategorien').value = e.kategorien.join(', ');
  $('#zweite').checked = !!e.zweiteKIandererAnbieter;
  $('#anzahl-werbung').value = e.plan.werbung; $('#anzahl-normal').value = e.plan.normal;
  document.querySelectorAll('.stile input').forEach(c => { c.checked = e.plan.stile.includes(c.value); });
}
const STILNAMEN = { erklaer: 'Erklärvideo', grafik: 'Grafik-Showreel', kibild: 'KI-Bilder', kiclip: 'KI-Clips' };
function zeigeTagesplan() {
  const p = S.ladeEinstellungen().plan;
  const stile = p.stile.map(s => STILNAMEN[s]).filter(Boolean).join(', ') || 'keine Stile gewählt';
  $('#tagesplan').textContent = `Tagesplan: ${p.werbung} Werbevideos + ${p.normal} normale Videos (${stile})`;
}
$('#speichern').addEventListener('click', () => {
  const e = S.ladeEinstellungen();
  for (const k of ['jina', 'groq', 'openrouter', 'mistral']) e.schluessel[k] = $(`#k-${k}`).value.trim();
  e.kategorien = $('#kategorien').value.split(',').map(s => s.trim()).filter(Boolean);
  e.zweiteKIandererAnbieter = $('#zweite').checked;
  const zahl = (v, min, max, d) => { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : d; };
  e.plan = { werbung: zahl($('#anzahl-werbung').value, 0, 25, 3), normal: zahl($('#anzahl-normal').value, 0, 10, 2),
    stile: [...document.querySelectorAll('.stile input:checked')].map(c => c.value) };
  S.speichereEinstellungen(e); ladeFormular(); zeigeTagesplan(); zeigeZaehler();
  $('#gespeichert').textContent = 'Gespeichert.';
  pruefeSchluessel();
});
function pruefeSchluessel() {
  const s = S.ladeEinstellungen().schluessel, fehlt = [];
  if (!s.jina) fehlt.push('Jina (Suche)');
  if (!s.groq && !s.openrouter && !s.mistral) fehlt.push('mindestens eine KI (Groq, OpenRouter oder Mistral)');
  $('#schluesselHinweis').textContent = fehlt.length ? `Noch nötig unter Einstellungen: ${fehlt.join(' und ')}.` : '';
  $('#start').disabled = fehlt.length > 0;
}
function zeigeZaehler() {
  const n = S.heuteGenommen(), ziel = Math.min(S.ladeEinstellungen().plan.werbung, 25);
  $('#zaehler').textContent = `Heute genommen: ${n} von ${ziel} Werbeprodukten${ziel > LIMIT_PRO_TAG ? ' (Achtung: im Pilot sind nur 3 erlaubt)' : ''}`;
}

// ---------- Scout
$('#start').addEventListener('click', async () => {
  const knopf = $('#start'); knopf.disabled = true; knopf.textContent = 'Sucht …';
  $('#fortschritt').classList.remove('versteckt'); $('#schritte').replaceChildren(); $('#ergebnis').replaceChildren();
  const melde = t => { $('#schritte').append(el('li', null, t)); };
  try {
    const erg = await starteScout(S.ladeEinstellungen(), S.ladeLogbuch(), melde);
    const gemerkt = S.ladeProvisionen();
    erg.alle = erg.alle.map(p => gemerkt[p.name.toLowerCase()] != null ? bewerte({ ...p, provisionBestaetigt: gemerkt[p.name.toLowerCase()] }) : p).sort((a, b) => b.punkte - a.punkte);
    erg.top = erg.alle.filter(x => !x.ausgeschlossen.length).slice(0, 3);
    S.speichereLetztenScout(erg);
    melde(`Fertig: ${erg.alle.length} Produkte bewertet.`);
    zeigeErgebnis(erg);
  } catch (e) {
    melde('Fehler: ' + e.message);
  } finally { knopf.textContent = 'Produkte suchen'; pruefeSchluessel(); }
});

function zeigeErgebnis(erg) {
  const box = $('#ergebnis'); box.replaceChildren();
  if (!erg.top.length) { box.append(el('div', 'karte', 'Keine passenden Produkte gefunden. Versuch es später noch einmal oder ändere die Kategorien.')); return; }
  box.append(el('h2', 'abschnitt', 'Deine Top 3'));
  erg.top.forEach((p, i) => box.append(produktKarte(p, i, erg)));
  const rest = erg.alle.filter(p => !erg.top.includes(p));
  if (rest.length) {
    const d = el('details', 'karte'); d.append(el('summary', null, `Weitere ${rest.length} Produkte`));
    const ul = el('ul', 'liste');
    rest.forEach(p => ul.append(el('li', null, `${p.punkte} P · ${p.name}${p.ausgeschlossen.length ? ' (raus: ' + p.ausgeschlossen.join(', ') + ')' : ''}`)));
    d.append(ul); box.append(d);
  }
  const q = el('details', 'karte'); q.append(el('summary', null, `Quellen (${erg.quellen.length}) · KI: ${erg.ki}`));
  const ql = el('ul', 'liste'); erg.quellen.forEach(s => { const li = el('li'); li.append(sichererLink(s.url, s.titel || s.url)); ql.append(li); });
  q.append(ql); box.append(q);
}

function produktKarte(p, i, erg) {
  const k = $('#produktkarte').content.firstElementChild.cloneNode(true);
  k.querySelector('.rang').textContent = `#${i + 1}`;
  k.querySelector('h2').textContent = p.name;
  k.querySelector('.punkte').textContent = `${p.punkte} P`;
  k.querySelector('.warum').textContent = p.warum || '';
  k.querySelector('.hook').textContent = p.hook ? `Hook-Idee: „${p.hook}“` : '';
  const balken = k.querySelector('.balken');
  const max = { beliebtheit: GEWICHTE.beliebtheit, provision: GEWICHTE.provision, ungewoehnlich: GEWICHTE.ungewoehnlich, anlockend: GEWICHTE.anlockend, luecke: GEWICHTE.lueckeMax };
  const namen = { beliebtheit: 'Beliebtheit', provision: 'Provision', ungewoehnlich: 'Ungewöhnlich', anlockend: 'Anlockend', luecke: 'Lücke (Bonus)' };
  for (const key of Object.keys(max)) {
    const z = el('div', 'zeile'); z.append(el('span', 'nm', namen[key]));
    const b = el('span', 'bar'); const f = el('span', 'fill'); f.style.width = `${Math.round(100 * p.teile[key] / max[key])}%`; b.append(f);
    z.append(b, el('span', 'wert', `${Math.round(p.teile[key])}/${max[key]}`)); balken.append(z);
  }
  const infos = [];
  infos.push(p.preis_eur != null ? `Preis ca. ${euro(p.preis_eur)}` : 'Preis unbekannt');
  const pct = p.provisionBestaetigt ?? p.provision_prozent;
  infos.push(`Provision ${p.provisionBestaetigt != null ? '' : 'geschätzt '}${Math.round(pct)} %${p.provisionEuro != null ? ` ≈ ${euro(p.provisionEuro)} pro Verkauf` : ''}`);
  if (p.tiktokTreffer != null) infos.push(`${p.tiktokTreffer} TikTok-Treffer in der Suche`);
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
  k.querySelector('.nehmen').addEventListener('click', () => {
    const ziel = S.ladeEinstellungen().plan.werbung;
    if (S.heuteGenommen() >= ziel && !confirm(`Du hast heute schon ${ziel} Produkte genommen (dein Tagesplan). Trotzdem nehmen?`)) return;
    S.zumLogbuch({ name: p.name, kategorie: p.kategorie, preis_eur: p.preis_eur, provision: pct, punkte: p.punkte, hook: p.hook, quellen: p.quellenUrls });
    k.querySelector('.nehmen').textContent = 'Im Logbuch ✓'; k.querySelector('.nehmen').disabled = true; zeigeZaehler();
  });
  return k;
}

function zeigeLogbuch() {
  const ul = $('#logliste'); ul.replaceChildren();
  const l = S.ladeLogbuch();
  if (!l.length) { ul.append(el('li', null, 'Noch leer.')); return; }
  l.forEach((e, i) => {
    const li = el('li', null, `${(e.datum || '').slice(0, 10)} · ${e.name} · ${e.punkte ?? '?'} P`);
    const x = el('button', 'klein', 'Entfernen'); x.addEventListener('click', () => { S.ausLogbuch(i); zeigeLogbuch(); zeigeZaehler(); });
    li.append(' ', x); ul.append(li);
  });
}

// ---------- Start
ladeFormular(); pruefeSchluessel(); zeigeZaehler(); zeigeTagesplan();
const letzter = S.ladeLetztenScout(); if (letzter) zeigeErgebnis(letzter);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');

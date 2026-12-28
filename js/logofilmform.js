// Das kleine Formular im Gespräch: Der Bot füllt es aus dem Wunsch aus, der Nutzer kann alles ändern und sein Logo dazulegen.
import { machLogo, farbenAusLogo, VORGABE, LOOKNAMEN } from './logofilm.js';
import { dichteLogofilm, kannDichten } from './logofilm/ki.js';
import { ladeEinstellungen } from './speicher.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const feld = (name, wert, max, art = 'text') => { const l = el('label', null, name), i = el(art === 'viel' ? 'textarea' : 'input'); if (art === 'viel') i.rows = 9; else i.type = art; if (max) i.maxLength = max; i.value = wert || ''; l.append(i); return { l, i }; };
const auswahl = (name, liste, wert) => { const l = el('label', null, name), i = el('select'); for (const [w, t] of liste) { const o = el('option', null, t); o.value = w; i.append(o); } i.value = wert; l.append(i); return { l, i }; };

export function logofilmForm(spez, box, baue) {
  const f = el('div', 'logofilm'), s = { ...VORGABE, ...spez }; let logo = s.logo, liest = null, farbeAngefasst = !!s.farbeGewaehlt, textAngefasst = false;
  const datei = feld('Logo (Bild oder Screenshot)', '', 0, 'file'), bild = el('img'), status = el('p', 'hinweis'); datei.i.accept = 'image/*'; bild.alt = 'Dein Logo, freigestellt'; bild.style.cssText = 'display:block;max-width:96px;max-height:96px;margin:8px 0;padding:10px;background:#000;border-radius:12px';
  const zeige = () => { bild.hidden = !logo; if (logo) bild.src = logo; }; zeige();
  const look = auswahl('Look', Object.entries(LOOKNAMEN), s.look), dauer = auswahl('Länge', [['0', 'So lang, dass man alles lesen kann'], ...[6, 8, 10, 12, 15].map(n => [String(n), `${n} Sekunden`])], '0'); if (s.dauer) { if (![...dauer.i.options].some(o => o.value === String(s.dauer))) { const o = el('option', null, `${s.dauer} Sekunden`); o.value = s.dauer; dauer.i.append(o); } dauer.i.value = String(s.dauer); }
  const name = feld('Name am Anfang', s.ohneName ? '' : s.name, 30), ende = feld('Name am Ende (leer = derselbe)', s.endname, 22), text = feld('Text, eine Zeile je Satz (höchstens 7). Bis zum ersten Komma steht das Wichtige.', s.zeilen.join('\n'), 700, 'viel'), worte = feld('Wörter, die am Ende durchrollen (mit Komma)', s.worte.join(', '), 80);
  const claim = feld('Darunter, große Zeile', s.claim, 30), unter = feld('Darunter, kleine Zeile', s.unter, 44), a = feld('Farbe 1', s.farben[0], 0, 'color'), b = feld('Farbe 2', s.farben[1], 0, 'color');
  datei.i.addEventListener('change', () => { const d = datei.i.files[0]; if (!d) return; status.textContent = 'Ich schneide das Logo aus …'; los.disabled = true;
    liest = machLogo(d).then(async x => { logo = x; status.textContent = ''; const l = farbeAngefasst ? null : await farbenAusLogo(x).catch(() => null); if (l) { a.i.value = l[0]; if (l[1]) b.i.value = l[1]; status.textContent = 'Die Farben habe ich aus deinem Logo genommen.'; } }, e => { logo = null; status.textContent = e.message || 'Dieses Bild kann ich nicht lesen.'; }).finally(() => { los.disabled = false; zeige(); }); });
  for (const x of [a, b]) { x.i.style.marginLeft = '10px'; x.i.addEventListener('input', () => { farbeAngefasst = true; }); } for (const x of [text, worte, unter]) x.i.addEventListener('input', () => { textAngefasst = true; });
  const los = el('button', 'gross', 'Logo-Film bauen'); los.type = 'button';
  los.addEventListener('click', async () => { await liest; const w = i => i.value.replace(/\s+/g, ' ').trim(), zeilen = text.i.value.split('\n').map(z => z.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 7), rollen = worte.i.value.split(',').map(z => z.trim()).filter(Boolean).slice(0, 4);
    if (!w(name.i) || !zeilen.length || !rollen.length) { status.textContent = 'Es fehlt noch etwas: der Name, der Text oder die Wörter am Ende.'; return; }
    textAngefasst = true; baue({ name: w(name.i), endname: w(ende.i), logo, look: look.i.value, dauer: +dauer.i.value, saat: s.saat, farben: [a.i.value, b.i.value], zeilen, worte: rollen, claim: w(claim.i), unter: w(unter.i) }); });
  f.append(datei.l, bild, name.l, look.l, dauer.l, text.l, worte.l, claim.l, unter.l, ende.l, a.l, b.l, status, los); box.append(f);
  // Mit KI-Schlüssel wird der Text noch einmal passender geschrieben, aber nie über das, was der Nutzer selbst getippt hat
  const einst = ladeEinstellungen(); if (s.wunsch && kannDichten(einst)) { const hin = el('p', 'hinweis', 'Die KI schreibt den Text gerade passender …'); text.l.after(hin); dichteLogofilm(einst, s.wunsch, s).then(d => { if (!d) hin.textContent = 'Der Vorschlag der KI hat etwas erfunden oder war unbrauchbar. Mein eigener Text bleibt stehen.'; else if (textAngefasst) hin.remove(); else { text.i.value = d.zeilen.join('\n'); worte.i.value = d.worte.join(', '); unter.i.value = d.unter; hin.textContent = 'Die KI hat den Text passender geschrieben. Prüfe, ob alles stimmt.'; } }, () => hin.remove()); }
}

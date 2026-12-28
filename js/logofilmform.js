// Das kleine Formular im Gespräch: Der Bot füllt es aus dem Wunsch aus, der Nutzer kann alles ändern und sein Logo dazulegen.
import { machLogo, VORGABE } from './logofilm.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const feld = (name, wert, max, art = 'text') => { const l = el('label', null, name), i = el(art === 'viel' ? 'textarea' : 'input'); if (art === 'viel') i.rows = 9; else i.type = art; if (max) i.maxLength = max; i.value = wert || ''; l.append(i); return { l, i }; };

export function logofilmForm(spez, box, baue) {
  const f = el('div', 'logofilm'), s = { ...VORGABE, ...spez }; let logo = s.logo, liest = null;
  const datei = feld('Logo (Bild oder Screenshot)', '', 0, 'file'), bild = el('img'), status = el('p', 'hinweis'); datei.i.accept = 'image/*'; bild.alt = 'Dein Logo, freigestellt'; bild.style.cssText = 'display:block;max-width:96px;max-height:96px;margin:8px 0;padding:10px;background:#000;border-radius:12px';
  const zeige = () => { bild.hidden = !logo; if (logo) bild.src = logo; }; zeige();
  const name = feld('Name am Anfang', s.name, 18), ende = feld('Name am Ende (leer = derselbe)', s.endname, 14), text = feld('Text, eine Zeile je Satz (höchstens 7). Bis zum ersten Komma steht das Wichtige.', s.zeilen.join('\n'), 700, 'viel'), worte = feld('Wörter, die am Ende durchrollen (mit Komma)', s.worte.join(', '), 80);
  const claim = feld('Darunter, große Zeile', s.claim, 30), unter = feld('Darunter, kleine Zeile', s.unter, 44), a = feld('Farbe 1', s.farben[0], 0, 'color'), b = feld('Farbe 2', s.farben[1], 0, 'color');
  datei.i.addEventListener('change', () => { const d = datei.i.files[0]; if (!d) return; status.textContent = 'Ich schneide das Logo aus …'; los.disabled = true;
    liest = machLogo(d).then(x => { logo = x; status.textContent = ''; }, e => { logo = null; status.textContent = /decode|source image/i.test(e.message) ? 'Dieses Bild kann ich nicht lesen. Mach einen neuen Screenshot und nimm den.' : e.message; }).finally(() => { zeige(); los.disabled = false; }); });
  for (const x of [a, b]) x.i.style.marginLeft = '10px';
  const los = el('button', 'gross', 'Logo-Film bauen'); los.type = 'button';
  los.addEventListener('click', async () => { await liest; const w = i => i.value.replace(/\s+/g, ' ').trim(), zeilen = text.i.value.split('\n').map(z => z.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 7), rollen = worte.i.value.split(',').map(z => z.trim()).filter(Boolean).slice(0, 4);
    if (!w(name.i) || !zeilen.length || !rollen.length) { status.textContent = 'Es fehlt noch etwas: der Name, der Text oder die Wörter am Ende.'; return; }
    baue({ name: w(name.i), endname: w(ende.i), logo, farben: [a.i.value, b.i.value], zeilen, worte: rollen, claim: w(claim.i), unter: w(unter.i) }); });
  f.append(datei.l, bild, name.l, ende.l, text.l, worte.l, claim.l, unter.l, a.l, b.l, status, los); box.append(f);
}

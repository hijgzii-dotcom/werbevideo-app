// „Neu nachbauen“: Aus dem, was der Bot gesehen hat, wird ein eigenes Drehbuch. Übernommen werden Ablauf, Tempo, Tageszeit und Machart, die Bilder zeichnet der Bot selbst.
import { planeTexte } from './texte.js';
import { ORT_NAMEN } from '../film/orte.js';
import { titelVon } from '../beschreibung.js';
const satzform = t => { let x = t.replace(/\s+/g, ' ').trim(); const b = x.replace(/[^\p{L}]/gu, ''); if (b.length > 3 && b === b.toUpperCase()) x = x.toLowerCase().replace(/\bi\b/g, 'I').replace(/\bi'/g, "I'"); x = x.replace(/^\P{L}*\p{Ll}/u, m => m.toUpperCase()); return /[.!?…]$/.test(x) ? x : `${x}.`; };
const DE = /\b(?:der|die|das|und|ist|nicht|ein|eine|ich|du|er|sie|mit|auf|den|dem|zu|von|hat|für|im|wird)\b/gi, EN = /\b(?:the|and|is|not|a|an|i|you|he|she|with|on|to|of|has|for|in|was|this|my|his)\b/gi;
export function baueNach(bericht, ops) {
  const { plan, haupt, titel } = planeTexte(bericht, ops), quelle = plan.find(p => p.spur === haupt), stuecke = []; let vor = '';
  if (quelle) quelle.spur.l.forEach((z, i) => { const t = (quelle.neu[i] ?? z.text.replace(/\n/g, ' ')).trim(); if (t && t !== vor) stuecke.push({ t, von: z.von, bis: z.bis }); vor = t; });
  else for (const p of plan) if (p.spur.art === 'titel') p.spur.l.forEach((z, i) => { const t = (p.neu[i] ?? z.text.replace(/\n/g, ' ')).trim(); if (t && /\p{L}{3}/u.test(t)) stuecke.push({ t: `${t}.`, von: z.von, bis: z.bis }); }); stuecke.sort((a, b) => a.von - b.von);
  // Sätze bilden; ohne Satzzeichen trennt der Bildschnitt oder eine Pause
  const saetze = []; let jetzt = null; stuecke.forEach((s, i) => { const n = stuecke[i - 1], schnitt = n && bericht.szenen.some(q => q.nr && q.von > n.von + 0.2 && q.von <= s.von + 0.15); if (jetzt && (/[.!?…]["”“]?$/.test(jetzt.text) || jetzt.text.length > 34 && (schnitt || s.von - n.bis > 0.45) || jetzt.text.length > 85)) { saetze.push(jetzt); jetzt = null; } if (!jetzt) jetzt = { text: s.t, von: s.von, bis: s.bis }; else { jetzt.text += ` ${s.t}`; jetzt.bis = s.bis; } }); if (jetzt) saetze.push(jetzt);
  const inhalt = ops.filter(o => o.art === 'inhalt'), nackt = t => t.replace(/^(?:ein(?:e[mnrs]?)?|de[mnrs]|die|das|an?|the)\s+/i, '');
  const zeilen = saetze.slice(0, 24).map(s => { const m = (s.von + s.bis) / 2, sz = bericht.szenen.findLast(q => m >= q.von) || bericht.szenen[0], ort = sz?.ort?.[0], zeit = sz?.zeit?.[0], regie = {}; if (ort?.w > 0.5 && ORT_NAMEN.includes(ort.id)) regie.ort = ort.id; if (zeit?.w > 0.65 && ['nacht', 'abend', 'regen', 'morgen'].includes(zeit.id)) regie.zeit = zeit.id; let text = satzform(s.text); for (const o of inhalt) text = text.replace(new RegExp(`(?<!\\p{L})${nackt(o.von).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'giu'), nackt(o.zu)); return { text, ...(Object.keys(regie).length && { regie }) }; });
  if (!zeilen.length) return null; const alles = zeilen.map(z => z.text).join(' '), de = (alles.match(DE) || []).length, en = (alles.match(EN) || []).length, sprache = de > en ? 'de' : 'en', laenge = ops.find(o => o.art === 'laenge')?.sek, tempo = ops.find(o => o.art === 'tempo')?.faktor || 1;
  const spec = { roh: alles.slice(0, 1500), sprache, look: ops.findLast(o => o.art === 'look')?.stil || bericht.stil || null, dauer: Math.round(laenge || bericht.dauer / tempo), stimmung: '', zeit: '', ohne: [], endText: ops.find(o => o.art === 'dazu' && o.wann === 'ende')?.text || '', videoSprache: '', song: '', zeilen, art: 'film', rahmen: true, taten: zeilen.length, genau: true, ausVideo: true }; void titel;
  spec.titel = titelVon(spec); return spec;
}

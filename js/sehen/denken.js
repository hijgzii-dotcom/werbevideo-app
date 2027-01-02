// Mit KI-Schlüssel wird der Bot schlauer: Er versteht auch frei geschriebene Wünsche und schaut Bilder mit einem großen Modell an.
// Die KI ändert nie selbst etwas. Sie übersetzt nur in klare Sätze, die der Bot versteht und prüft. Erfinden kann sie dadurch nichts.
import { frageKI, liesBilder } from '../ki.js';
import { ladeEinstellungen, googleZugang } from '../speicher.js';
import { liesWunsch } from './wunsch.js';
export const kannDenken = () => { const e = ladeEinstellungen().schluessel; return !!(e.groq || e.openrouter || e.mistral || googleZugang()); };
export const kannSehen = () => { const e = ladeEinstellungen().schluessel; return !!(e.openrouter || e.mistral || googleZugang()); };
const FORM = `statt "ALT" schreib "NEU"  (ALT muss wörtlich im Video stehen)
Satz NR: "NEUER SATZ"  (NR aus der Liste)
statt rot blau  (Farben: rot, orange, gelb, grün, türkis, blau, lila, pink, braun, weiß, schwarz, grau, beige, gold)
mach die Schrift gelb | mach den Hintergrund blau | mach den Titel rot
mach die Schrift größer | mach die Schrift kleiner | Untertitel weg | Titel weg
Der Titel soll "TEXT" heißen | schreib oben "TEXT" | schreib unten "TEXT" | schreib am Ende "TEXT"
Szene 2 weg | tausche Szene 1 und 3 | nur die ersten 10 Sekunden | die ersten 2 Sekunden weg | mach es auf 15 Sekunden
etwas schneller | viel schneller | etwas langsamer | ohne Ton | Ton leiser | Ton lauter
heller | dunkler | schwarz-weiß | wärmer | kälter | bunter | blasser | mehr Kontrast
spiegel das Video | quadratisch | Querformat | Hochkant | zoom näher ran`;
export async function denkeWunsch(rest, bericht) {
  const e = ladeEinstellungen(), saetze = bericht.saetze.map((s, i) => `${i + 1}. ${s.text}`).join('\n').slice(0, 3500), titel = bericht.texte.filter(s => s.art === 'titel').flatMap(s => s.l.map(z => z.text.replace(/\n/g, ' '))).slice(0, 8).join(' | ');
  const { daten } = await frageKI(e, [{ role: 'system', content: `Du übersetzt Änderungswünsche an einem Video in feste Befehle. Erlaubt sind nur diese Formen, je Eintrag genau ein Befehl:\n${FORM}\nSoll ein Text umgeschrieben, übersetzt oder gekürzt werden, gib für jeden betroffenen Satz einen Befehl „Satz NR: "…"“, ungefähr gleich lang wie der alte. Ist etwas mit diesen Formen nicht möglich, schreib es kurz in "geht_nicht". Erfinde keine Wünsche.\nAntworte nur mit JSON: {"befehle":["…"],"geht_nicht":""}` }, { role: 'user', content: `Sätze im Video:\n${saetze || '(keine)'}\nTitel im Video: ${titel || '(keine)'}\nFarben: ${bericht.farben.slice(0, 6).map(f => f.name).join(', ')}\nSzenen: ${bericht.szenen.length}, Länge ${Math.round(bericht.dauer)} s\n\nWunsch: ${rest}` }], { temperatur: 0.3, eilig: true });
  const ops = []; for (const b of (Array.isArray(daten?.befehle) ? daten.befehle : []).slice(0, 60)) { const m = /^Satz\s+(\d+)\s*:\s*["„“](.*)["“”]\s*$/su.exec(String(b).trim()); if (m) { if (bericht.saetze[+m[1] - 1] && m[2].trim() && m[2].length < 300) ops.push({ art: 'satz', nr: +m[1] - 1, neu: m[2].trim() }); continue; } const r = liesWunsch(String(b), bericht); if (!r.rest.length) ops.push(...r.ops.filter(o => !['inhalt', 'look'].includes(o.art))); }
  return { ops, gehtNicht: String(daten?.geht_nicht || '').slice(0, 200) };
}
// Ein großes Modell schaut je Szene ein Bild an. Nur auf Knopfdruck, denn dabei verlassen Bilder das Gerät.
export async function schaueGenauer(bericht, bilder) {
  const l = bericht.szenen.slice(0, bilder.length), { daten } = await liesBilder(ladeEinstellungen(), `Das sind ${l.length} Bilder aus einem Video, eins je Szene, in dieser Reihenfolge. Beschreib jedes in einem kurzen deutschen Satz: wer ist zu sehen, was tut die Figur, wo ist sie, was ist wichtig. Schreib nur, was wirklich zu sehen ist. Eingeblendeten Text nicht wiederholen. Dazu in einem Satz, worum es im ganzen Video geht.\nGesprochen oder eingeblendet wird: ${bericht.mitschrift.map(m => m.text).join(' ').slice(0, 1500)}\nAntworte nur mit JSON: {"bilder":["…"],"thema":"…"}`, bilder);
  const d = Array.isArray(daten?.bilder) ? daten.bilder : []; if (!d.length) throw new Error('Die KI hat die Bilder nicht beschrieben.'); l.forEach((s, i) => { if (d[i]) { s.satz = String(d[i]).slice(0, 220); s.genau = true; } }); if (daten.thema) bericht.thema = String(daten.thema).slice(0, 240); return bericht;
}

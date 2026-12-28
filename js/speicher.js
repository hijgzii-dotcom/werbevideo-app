// Alles bleibt auf dem Gerät (localStorage). Kein Server, kein Konto.
const K = { einst: 'wva.einstellungen', log: 'wva.logbuch', letzter: 'wva.letzterScout', prov: 'wva.provisionen', insights: 'wva.insights', themen: 'wva.letzteThemen', usshop: 'wva.usshop', autoInsights: 'wva.autoInsights', themenTag: 'wva.themenTag', produktTag: 'wva.produktTag', laufend: 'wva.laufend', werbetexte: 'wva.werbetexte', entwurf: 'wva.videoEntwurf', stimmen: 'wva.stimmenZeit' };

export const STANDARD = {
  schluessel: { firecrawl: '', groq: '', openrouter: '', mistral: '', jina: '', apify: '', google: '', elevenlabs: '', huggingface: '' },
  kategorien: ['Essen & Trinken', 'Küche', 'Haushalt', 'Gadgets'],
  zweiteKIandererAnbieter: true,
  land: 'DE', // Wohnland: Produktsuche, Preise, Google Trends (siehe laender.js)
  videoSprache: 'en', // Sprache der fertigen Videos: 'en' oder 'de'. Die App selbst bleibt deutsch.
  videoStil: 'wechsel', // 'wechsel' (der Bot wählt selbst, siehe stilwahl.js), oder ein fester Stil
  musikWahl: 'auto', // 'auto', 'aus', 'art:hart' (nur diese Stimmung), ein Stück aus musikliste.js oder 'song' (siehe musik.js)
  stimmQuelle: 'auto', // 'auto': der Bot spricht selbst, 'datei': Aufnahme aus einer anderen App
  hauptstimmen: [], // bis zu 8: { dienst, id, name, sprache }, siehe hauptstimmen.js
  googleStimme: { frei: false, name: 'Fenrir' }, // frei: nur nach dem eigenen Link sichtbar, siehe ANLEITUNG.md
  plan: { stand: 2, werbung: 2, normal: 2, stile: ['erklaer', 'grafik', 'kibild'] },
};

const lies = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const schreib = (k, v) => localStorage.setItem(k, JSON.stringify(v));

// Der alte Standardplan (3 + 2, noch ohne stand) wird einmal auf den neuen (2 + 2) umgestellt. Selbst gewählte Pläne bleiben.
const neuerPlan = p => (p && !p.stand && p.werbung === 3 && p.normal === 2 ? { ...p, werbung: 2 } : p || {});
// Vor den Hauptstimmen gab es nur eine einzige ElevenLabs-Stimme.
const alteStimme = e => (e.elevenStimme?.id ? [{ dienst: 'elevenlabs', ...e.elevenStimme }] : []);
const FESTE = ['neon', 'farbrausch', 'strich', 'schlicht', 'leucht', 'schritte', 'wucht', 'kugel', 'echt', 'film-flach', 'film-bunt', 'film-dunkel', 'welt-klotz', 'welt-wuerfel', 'welt-lowpoly', 'welt-knete', 'film-papier', 'film-pixel', 'film-comic', 'film-kreide', 'film-bauplan', 'film-holz', 'film-stumm', 'film-nacht', 'welt-rund', 'welt-papp', 'welt-filz', 'welt-origami', 'welt-karton', 'welt-neonwelt', 'welt-konsole', 'film-schatten', 'film-tafel', 'film-heft', 'film-buch', 'film-anime', 'film-vektor', 'film-grunge']; // wer früher einen anderen Stil fest gewählt hatte, bekommt wieder die Wahl des Bots
export const ladeEinstellungen = () => { const e = lies(K.einst, {}); return { ...STANDARD, ...e, videoStil: e.stileDa && FESTE.includes(e.videoStil) ? e.videoStil : STANDARD.videoStil, stileDa: true, /* seit den vielen Unterstilen wählt der Bot, alte feste Wahl gilt nicht mehr */ hauptstimmen: e.hauptstimmen || alteStimme(e), schluessel: { ...STANDARD.schluessel, ...(e.schluessel || {}) }, googleStimme: { ...STANDARD.googleStimme, ...(e.googleStimme || {}) }, plan: { ...STANDARD.plan, ...neuerPlan(e.plan) } }; };
// Zugang zur Google-Stimme oder null, wenn sie nicht eingerichtet ist
export const googleZugang = () => { const e = ladeEinstellungen(); return e.googleStimme.frei && e.schluessel.google ? { key: e.schluessel.google, stimme: e.googleStimme.name } : null; };
// Wann hat welche Hauptstimme zuletzt gesprochen? So wechseln sie sich ab.
export const ladeStimmenZeit = () => lies(K.stimmen, {});
export const merkeStimmenZeit = kennung => schreib(K.stimmen, { ...ladeStimmenZeit(), [kennung]: Date.now() });
export const schonBenutzt = () => localStorage.getItem(K.einst) != null;
export const speichereEinstellungen = e => schreib(K.einst, e);
export const ladeLogbuch = () => lies(K.log, []);
export const zumLogbuch = eintrag => { const l = ladeLogbuch(); l.unshift({ ...eintrag, datum: new Date().toISOString() }); schreib(K.log, l); return l; };
export const ausLogbuch = i => { const l = ladeLogbuch(); l.splice(i, 1); schreib(K.log, l); return l; };
export const ladeLetztenScout = () => lies(K.letzter, null);
export const speichereLetztenScout = s => schreib(K.letzter, s);

export const ladeInsights = () => lies(K.insights, '');
export const speichereInsights = t => schreib(K.insights, t);
export const ladeAutoInsights = () => ({ tag: '', themen: [], ...lies(K.autoInsights, {}) });
export const speichereAutoInsights = d => schreib(K.autoInsights, d);
// Suchergebnisse von heute, damit eine zweite Suche am selben Tag kaum Punkte kostet. tag = Datum, Land und Sprache
export const ladeThemenTag = tag => { const d = lies(K.themenTag, {}), leer = { tag, fragen: [], gesucht: [], quellen: [], luecken: {}, ideen: [] }; return d.tag === tag ? { ...leer, ...d } : leer; };
export const speichereThemenTag = d => { try { schreib(K.themenTag, d); } catch { /* Speicher voll: dann wird beim nächsten Mal neu gesucht */ } };
// Dasselbe für die Produktsuche: Die Webseiten von heute müssen nach einem Abbruch nicht noch einmal bezahlt werden.
export const ladeProduktTag = tag => { const d = lies(K.produktTag, {}); return d.tag === tag ? d : { tag, seiten: {} }; };
export const speichereProduktTag = d => { try { schreib(K.produktTag, d); } catch { /* Speicher voll: dann wird neu gesucht */ } };
// Welche Suchen laufen gerade? Steht beim Öffnen noch etwas hier, hat das Handy die App mittendrin beendet.
export const ladeLaufend = () => lies(K.laufend, []);
export const merkeLaufend = (art, an) => schreib(K.laufend, [...ladeLaufend().filter(x => x !== art), ...(an ? [art] : [])]);
export const ladeLetzteThemen = () => lies(K.themen, null);
export const speichereLetzteThemen = t => schreib(K.themen, t);

// Die letzten 10 Werbetexte, damit ein Text nicht zweimal geschrieben werden muss.
export const ladeWerbetext = name => lies(K.werbetexte, []).find(t => t.thema === name) || null;
export const speichereWerbetext = t => { try { schreib(K.werbetexte, [t, ...lies(K.werbetexte, []).filter(x => x.thema !== t.thema)].slice(0, 10)); } catch { /* Speicher voll: dann nur bis zum Schließen */ } };

// Das letzte Drehbuch, damit nach einem Absturz nichts verloren ist.
export const ladeEntwurf = () => lies(K.entwurf, null);
export const speichereEntwurf = e => schreib(K.entwurf, e);

// Verkaufszahlen aus TikTok Shop USA: heutige Seiten und frühere Messungen je Produkt.
export const ladeUsShop = () => ({ seiten: {}, verlauf: {}, ...lies(K.usshop, {}) });
export const speichereUsShop = d => { try { schreib(K.usshop, d); } catch { /* Speicher voll: beim nächsten Mal neu messen */ } };

// art: 'produkt' oder 'thema' (alte Einträge ohne art sind Produkte)
export function heuteGenommen(art = 'produkt') {
  const heute = new Date().toISOString().slice(0, 10);
  return ladeLogbuch().filter(l => (l.datum || '').slice(0, 10) === heute && (l.art || 'produkt') === art).length;
}

// Bestätigte Provisionen merken (Produktname -> Prozent), damit sie beim nächsten Suchlauf gelten.
export const ladeProvisionen = () => lies(K.prov, {});
export const merkeProvision = (name, pct) => { const m = ladeProvisionen(); m[name.toLowerCase()] = pct; schreib(K.prov, m); };

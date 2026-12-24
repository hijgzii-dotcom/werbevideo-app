// Nur für Tests: ersetzt Suche und KI durch feste, langsame Antworten, damit kein Schlüssel nötig ist.
// Jede Antwort wartet erst auf eine echte Anfrage ins Internet. So zeigt der Test auch, ob das Netz im Tiefschlaf erreichbar bleibt.
(() => {
  const echt = window.fetch.bind(window), t = window.test = { netz: [], suchen: 0, ki: 0, seiten: 0, pause: 4000 };
  const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json' } });
  const warte = ms => new Promise(r => setTimeout(r, ms));
  const PROD = [['Magnetic Spice Rack', 'Küche', 19.99], ['Mini Desk Vacuum', 'Gadgets', 14.99], ['Galaxy Star Projector', 'Gadgets', 29.99], ['Reusable Lint Roller', 'Haushalt', 12.99]];
  const FRAGEN = ['Why do we yawn', 'Why do onions make you cry', 'Why does ice float', 'Why do cats purr', 'Why does time feel faster', 'Why do we forget dreams', 'Why is the sky blue', 'Why do dogs tilt their heads', 'Why do songs get stuck'];
  const noten = { beliebtheit: 8, ungewoehnlich: 7, anlockend: 8, konkret: 9, provision_prozent: 15, gesundheitsversprechen: false };
  const kiAntwort = text => {
    if (text.includes('"urteile"')) return { urteile: FRAGEN.map((_, nr) => ({ nr, alltag: 8, staunen: 7, teilen: 7 })) };
    if (text.includes('"ideen"')) return { ideen: FRAGEN.map((thema, i) => ({ thema, suchbegriff: thema.toLowerCase(), stil: 'erklaer', herkunft: 'E', nr_a: null, viral: 7, alltag: 9 - i % 3, staunen: 7, teilen: 7, passend: 8, wissen: 9, heikel: false, idee: 'Test', hook: 'You do this every day.' })) };
    if (text.includes('"pruefung"')) return { pruefung: PROD.map((_, nr) => ({ nr, echt: true, ...noten })) };
    if (text.includes('"antworten"')) return { antworten: [] };
    if (/\| \d+ verkauft \|/.test(text)) return { produkte: [] };
    return { produkte: PROD.map(([name, kategorie, preis_eur]) => ({ name, name_quelle: name, kategorie, preis_eur, quellen: [0], ...noten, warum: 'Test', hook: 'Look at this.', suchbegriff: name, shopbegriff: name })) };
  };
  window.fetch = async (u, o) => {
    const url = String(u?.url || u), eigen = /api\.firecrawl\.dev|openrouter\.ai/.test(url);
    if (!eigen) { const r = await echt(u, o); if (/r\.jina\.ai/.test(url)) { t.seiten++; t.letzteSeite = r.status; } return r; }
    const los = Date.now();
    try { const r = await echt(`https://hijgzii-dotcom.github.io/werbevideo-app/manifest.webmanifest?t=${los}`, { cache: 'no-store' }); await r.text(); t.netz.push(r.status); } catch (e) { t.netz.push(e.message); }
    await warte(t.pause);
    if (url.includes('credit-usage')) return json({ data: { remainingCredits: 500 } });
    if (url.includes('/models')) return json({ data: ['z-ai/glm-5:free', 'google/gemma-4-31b-it:free'].map(id => ({ id, architecture: { input_modalities: ['text'] } })) });
    if (url.includes('/chat/')) { t.ki++; if (t.ki === 1) return new Response('{}', { status: 429, headers: { 'retry-after': '5' } }); return json({ model: 'z-ai/glm-5', choices: [{ message: { content: JSON.stringify(kiAntwort(JSON.parse(o.body).messages.at(-1).content)) } }] }); }
    t.suchen++; if (t.suchen === 2) throw new TypeError('Failed to fetch'); // Netz kurz weg
    return json({ data: { web: [0, 1, 2].map(i => ({ title: `Best products ${t.suchen}-${i}`, url: `https://example.com/${t.suchen}/${i}`, description: 'List', markdown: PROD.map(([n, , p], k) => `## ${k + 1}. ${n}\nThis one is a small and useful thing for your home and costs $${p} in the shop right now.`).join('\n').repeat(2) })) } });
  };
})();

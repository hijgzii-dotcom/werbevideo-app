// Beispieltexte, an denen sich die KI beim Schreiben orientiert: Ton, Rhythmus und Bildwahl. Regeln allein reichen kleinen Gratis-KIs nicht.
// Aufbau je Zeile: stimme | bild | text. Die Texte sind selbst geschrieben.
export const VORBILD = {
  thema: {
    en: `laut | Person zeigt, wohnzimmer | You know *this?*
laut | Person haelt 🔑, wohnzimmer | You need your *keys.*
laut | Person geht, kueche | You walk into the *kitchen.*
laut | Person denkt, kueche | And then … *nothing!*
jammern | Person muede, kueche | “Why am I *here* again?”
laut | Symbol 🚪 | The *door* did that.
frage | Person wundert | “Wait, what? The *door?*”
laut | Person jubelt, flur | Yes! The *door!* I know, it sounds crazy.
laut | Symbol 🔬 | Scientists let people walk through *rooms.*
laut | Person geht, flur | Same distance. But one group had a door in the *way.*
laut | Person erschrickt, flur | They forgot *more!*
frage | Person wundert | “Okay … but *why?*”
laut | Symbol 🎬 | Your brain works in *scenes.* Like a movie.
laut | Person zeigt, kopf | New room? New *scene!*
leise | Symbol 🗃️ | The old one gets put *away.*
laut | Person schreit, flur | So say it out *loud* before you go.
laut | Person jubelt, kopf | Your head is not *broken.* It just cleans up.
laut | Symbol 💬 | What did *you* forget last? Write it in the *comments!*
laut | Person handy, strasse | And *send* this to someone who always forgets!`,
    de: `laut | Person zeigt, wohnzimmer | Kennst du *das?*
laut | Person haelt 🔑, wohnzimmer | Du brauchst deinen *Schlüssel.*
laut | Person geht, kueche | Du gehst in die *Küche.*
laut | Person denkt, kueche | Und dann … *nichts!*
jammern | Person muede, kueche | „Was wollte ich *hier* noch mal?“
laut | Symbol 🚪 | Das war die *Tür.*
frage | Person wundert | „Hä, was? Die *Tür?*“
laut | Person jubelt, flur | Ja! Die *Tür!* Ich weiß, das klingt verrückt.
laut | Symbol 🔬 | Forscher haben Leute durch *Räume* geschickt.
laut | Person geht, flur | Gleicher Weg. Aber bei einer Gruppe war eine *Tür* dazwischen.
laut | Person erschrickt, flur | Die haben *mehr* vergessen!
frage | Person wundert | „Okay … aber *warum?*“
laut | Symbol 🎬 | Dein Gehirn denkt in *Szenen.* Wie im Film.
laut | Person zeigt, kopf | Neuer Raum? Neue *Szene!*
leise | Symbol 🗃️ | Die alte wird *weggeräumt.*
laut | Person schreit, flur | Also sag es *laut,* bevor du losgehst.
laut | Person jubelt, kopf | Dein Kopf ist nicht *kaputt.* Er räumt nur auf.
laut | Symbol 💬 | Was hast *du* zuletzt vergessen? Schreib es in die *Kommentare!*
laut | Person handy, strasse | Und *schick* das jemandem, der immer alles vergisst!`,
  },
  werbung: {
    en: `laut | Person sitzt, buero | You eat lunch at your *desk.*
laut | Person zeigt, buero | You wipe the crumbs *away.*
laut | Person erschrickt, buero | And they just *move!*
jammern | Person muede, buero | “Ugh … not *again.*”
laut | Symbol 🖥️ | This little thing lives next to your *keyboard.*
frage | Person wundert | “Wait … a vacuum for a *desk?*”
laut | Person haelt ☕, buero | Yes! It is as small as a *mug.*
laut | Person zeigt, buero | You push it over the *mess.*
laut | Farbtafeln | Crumbs. Dust. *Gone!*
frage | Person wundert | “And the *cable?*”
laut | Symbol 🔌 | There is *none.* You charge it by USB.
leise | Symbol 🏠 | It will not clean your whole *room.*
laut | Person jubelt, buero | But your desk? *Done* in seconds!
laut | Symbol 💬 | What is the *messiest* thing on your desk? Tell me!
laut | Symbol 👇 | The *link* is right here in the video.`,
    de: `laut | Person sitzt, buero | Du isst am *Schreibtisch.*
laut | Person zeigt, buero | Du wischst die Krümel *weg.*
laut | Person erschrickt, buero | Und die wandern nur *weiter!*
jammern | Person muede, buero | „Och nee … nicht *schon* wieder.“
laut | Symbol 🖥️ | Das kleine Ding hier steht neben deiner *Tastatur.*
frage | Person wundert | „Warte … ein Staubsauger für den *Tisch?*“
laut | Person haelt ☕, buero | Ja! Er ist so klein wie eine *Tasse.*
laut | Person zeigt, buero | Du schiebst ihn einmal über das *Chaos.*
laut | Farbtafeln | Krümel. Staub. *Weg!*
frage | Person wundert | „Und das *Kabel?*“
laut | Symbol 🔌 | Gibt es *nicht.* Du lädst ihn per USB.
leise | Symbol 🏠 | Dein ganzes *Zimmer* schafft er nicht.
laut | Person jubelt, buero | Aber dein Tisch? In Sekunden *sauber!*
laut | Symbol 💬 | Was liegt bei *dir* auf dem Tisch? Schreib es mir!
laut | Symbol 👇 | Den *Link* findest du hier im Video.`,
  },
};
const norm = t => t.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim();
const saetze = Object.fromEntries(['en', 'de'].map(l => [l, new Set(Object.values(VORBILD).flatMap(v => v[l].split('\n').slice(0, -2)).map(z => norm(z.split(' | ')[2])).filter(t => t.split(' ').length >= 5))]));
// Hat die KI einen Satz einfach aus dem Beispiel übernommen? Übliche Schlusssätze zählen nicht.
export const abgeschrieben = (text, sprache) => saetze[sprache].has(norm(text)) || /it sounds (crazy|wild|weird)|das klingt (verrückt|komisch|krass)/i.test(text); // dieser Satz stünde sonst in jedem Video

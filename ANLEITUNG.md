# Werbevideo-App – Produkt-Scout (Version 0.1)

Der Scout sucht im Internet nach beliebten, ungewöhnlichen und anlockenden Produkten,
lässt zwei KIs prüfen und schlägt die 3 besten vor. Alles kostenlos, kein Server.

## 1. Gratis-Schlüssel holen (einmalig, ca. 5 Minuten)

| Dienst | Wofür | Link | Nötig? |
|---|---|---|---|
| Firecrawl | Internetsuche | https://www.firecrawl.dev/app/api-keys | ja |
| Apify | Creator Search Insights automatisch | https://console.apify.com/settings/integrations | empfohlen |
| Jina | Reserve für die Suche | https://jina.ai/api-dashboard/key-manager | optional |
| Groq | KI 1 | https://console.groq.com/keys | eine KI ist Pflicht |
| OpenRouter | KI 2 (zweite Meinung) | https://openrouter.ai/keys | empfohlen |
| Mistral | Ersatz-KI, seit Ende Nov. 2026 nicht mehr gratis | https://console.mistral.ai/api-keys | nein |

Schlüssel niemals teilen oder posten. Sie bleiben nur in deinem Browser gespeichert.

## 2. App starten

- Am PC: Doppelklick auf `START.bat`. Der Browser öffnet http://localhost:8080.
- Am Handy: https://hijgzii-dotcom.github.io/werbevideo-app/ in Chrome öffnen, dann Menü (drei Punkte) > „Zum Startbildschirm hinzufügen“ > „Installieren“.

## 3. Benutzen

1. Einstellungen: Schlüssel einfügen, Kategorien prüfen, Speichern.
2. Scout: „Produkte suchen“ (dauert ca. 2 bis 4 Minuten, App dabei offen lassen).
3. Bei den Top 3 die echte Provision aus dem TikTok-Affiliate-Marktplatz eintragen und „Neu bewerten“.
4. „Nehmen“ legt das Produkt ins Logbuch, damit es nicht doppelt kommt.

## Themen für normale Videos

1. Tab „Themen“, dann „Themen suchen“ (ein paar Minuten). Die App sucht genaue Wissensfragen, denn nur Erklärvideos kann sie schon bauen. Quellen: Creator Search Insights, echte Suchfragen von YouTube, Google Trends, Webseiten und eigene Fragen der KI.
2. Mit Apify-Schlüssel holt die App einmal am Tag bis zu 60 Themen mit Inhaltslücke (in der Sprache der Videos) aus Creator Search Insights. Kosten: ca. 0,03 $ pro Tag, gratis sind 5 $ im Monat.
   Dahinter stehen zwei Programme fremder Anbieter, denn TikTok bietet selbst keine Schnittstelle dafür an. Fallen sie aus, läuft die Suche mit Google Trends weiter.
   Ohne Schlüssel gehen auch Screenshots aus Creator Search Insights.
3. Punkte: Gefragt 30, Inhaltslücke 30, Fesselt 25 (Alltag, Staunen, Teilen; eine zweite KI urteilt streng), Machbar 15. „Gefragt“ nimmt zuerst echte TikTok-Suchzahlen, dann YouTube-Suchvorschläge; eine reine Schätzung bekommt höchstens die Hälfte. Suchst du am selben Tag noch einmal, kommen neue Ideen dazu und die Websuchen kosten nichts mehr. Ohne Insights ist die Lücke aus der TikTok-Suche geschätzt.

## Einrichtung, Land und Sprache

Neue Nutzer landen zuerst auf der Seite „App einrichten“. Direkter Link dorthin: `https://hijgzii-dotcom.github.io/werbevideo-app/#start`
OpenRouter verbindet sich mit einem Tipp (Anmeldung über OpenRouter, ohne Kopieren). Bei Firecrawl und Apify führt der Knopf direkt zur Schlüssel-Seite.
Zur Wahl stehen nur englisch- und deutschsprachige Länder: USA, Großbritannien, Irland, Kanada, Australien, Singapur, Deutschland, Österreich und Schweiz. In Kanada, Australien und der Schweiz gibt es noch keinen TikTok Shop (Stand 23.12.2026), dort zeigt die App einen Hinweis.
Das Land bestimmt Produktsuche, Preise und Währung. Google Trends kommt aus diesem Land, wenn dort die Sprache der Videos gesprochen wird, sonst aus den USA (Englisch) oder Deutschland (Deutsch).
Ein neues Land kommt in `js/laender.js` und `js/topstimmen.js` dazu, eine neue Sprache in `js/laender.js`. Eine neue Sprache braucht außerdem Texte in `js/skript.js` und eine Stimme in `js/stimme-worker.js`.

## Video machen (normale Videos)

Die Videos sind auf Englisch (Einstellungen > „Sprache der Videos“, auch Deutsch möglich). Themen kannst du trotzdem auf Deutsch eintippen.
Die Themensuche nimmt bei Englisch Google Trends USA und die englische Liste aus Creator Search Insights.

1. Im Tab „Themen“ bei einem Thema auf „Video machen“ tippen und die App offen lassen.
2. Die App liest im Internet und bei Wikipedia nach, eine KI schreibt das Drehbuch, eine zweite prüft die Fakten. Kosten: ca. 5 Firecrawl-Punkte.
3. Stimme, Musik, Grafiken und Untertitel entstehen auf dem Handy. Beim ersten Mal lädt die App ca. 110 MB, am besten im WLAN.
   Der Bot wählt für jedes Video selbst einen Stil, passend zum Thema und nie zweimal denselben hintereinander: „3D-Bühne“ (Kamera fliegt durch echtes 3D), „Comic“, „Neon“, „Leucht“ (gut für Motivation), „Schlicht“ und „Typo“. Unter Einstellungen > „Art der Erklärvideos“ kannst du auch einen festen Stil nehmen. Unter jedem fertigen Video lässt sich dasselbe Video in einem anderen Stil bauen. Kann ein Handy kein 3D, nimmt der Bot dafür „Neon“.
   Eigenes Video (Tab „Themen“, „Was für ein Video?“): Erklärung, Du-Geschichte (erfunden, am Ende muss sich der Zuschauer entscheiden), Wahre Geschichte oder Motivation. Bei Du-Geschichte und Motivation darf das Thema leer bleiben, dann denkt sich der Bot etwas aus. Diese beiden brauchen keine Internetsuche.
   Stimme aus einer anderen App (z. B. LuvVoice): Einstellungen > „Stimme für die Videos“ > „Eigene Tondatei“. Nach dem Drehbuch den Text kopieren, dort sprechen lassen und die MP3 in der App auswählen.
   Ohne Auswahl spricht von allein Ryan (Qwen gratis, ungefähr 1 Aufnahme am Tag ohne Konto), danach die eingebaute Stimme.
   Virale Musik: beim fertigen Video „Virale Musik nehmen“ öffnen und einen Song als Datei wählen. Der Bot findet den Takt und legt Schnitte und Effekte darauf. Bei „Nur den Takt nehmen“ fügst du den Song danach in TikTok hinzu.
   Hauptstimmen (freiwillig): https://hijgzii-dotcom.github.io/werbevideo-app/#stimmen öffnen, Dienst und Stimme wählen, anhören, hinzufügen (bis zu 8). Unter „Top 7 nach Land“ gibt es für jedes Land eine fertige Auswahl (meist ElevenLabs, dafür ist dort ein bezahlter Plan nötig, dazu Qwen). „Unsere Auswahl“ (Adam und Helmut, https://hijgzii-dotcom.github.io/werbevideo-app/#auswahl) kommt mit einem Tipp dazu. Die Stimmen wechseln sich von Video zu Video ab. Klappt keine, spricht Google (falls eingerichtet), sonst die eingebaute Stimme.
   Qwen läuft über den OpenRouter-Schlüssel und braucht dort Guthaben. Qwen gratis läuft über die Testseite bei Hugging Face und hat ein kleines Tageslimit. ElevenLabs braucht zum Geldverdienen einen bezahlten Plan.
   Google-Stimme (nur für eigene Videos): https://hijgzii-dotcom.github.io/werbevideo-app/#google-stimme öffnen, Schlüssel von https://aistudio.google.com/apikey einfügen, Stimme anhören, speichern.
   Gratis sind ca. 10 Aufnahmen am Tag, ein Video braucht eine. Ist das Limit erreicht, spricht die eingebaute Stimme.
   Für andere Leute in der EU erlaubt Google in einer App nur bezahlte Schlüssel, darum ist der Bereich ohne den Link versteckt.
4. Ansehen, „Teilen“ antippen und TikTok wählen. Text und Hashtags lassen sich kopieren.
5. Stimmt etwas nicht: „Texte ändern und neu bauen“. Das kostet keine Punkte. Wörter zwischen Sternchen (*stark*) werden betont.
6. Unter dem Video fragt die App „Wie ist der Text?“. Bei „Gut“ wird der Text ein Vorbild für die nächsten Videos, bei „Nicht gut“ tippst du an, was gestört hat. Auch Sätze, die du selbst umschreibst, merkt sich der Bot. Alles bleibt auf dem Gerät.
   Mit Groq oder Google schreibt der Bot zwei Entwürfe und nimmt den besseren (ca. 12 Anfragen je Video), nur mit OpenRouter einen (ca. 9 Anfragen).

Beim Posten in TikTok „KI-generierter Inhalt“ einschalten.

## Echte Verkaufszahlen (TikTok Shop USA)

Die App liest bis zu 6 öffentliche Kategorieseiten von TikTok Shop USA, höchstens einmal am Tag. Deutsche Zahlen zeigt TikTok nicht öffentlich.
Die Verkäufe ergeben die Beliebtheit (1.000 = 6, 10.000 = 8, 100.000 = 10 von 10). Ab dem zweiten Tag siehst du, was dazugekommen ist.
Danach sucht die App bei den besten US-Produkten im Internet deines Landes, und die KI prüft anhand der Treffer, ob es das dort zu kaufen gibt.
Was nicht gefunden wird, fliegt raus. Findet sie einen Preis aus deinem Land, nimmt sie ihn, sonst ist er grob aus Dollar umgerechnet.
Ob das Produkt im TikTok Shop deines Landes für Affiliates freigegeben ist, siehst du erst in TikTok.
TikTok erlaubt automatisches Auslesen in seinen Regeln nicht ohne Zustimmung. Sperrt TikTok die Seiten, läuft die Suche ohne diese Zahlen weiter.

## Punkte

Beliebtheit 35 · Provision 25 · Ungewöhnlich 20 · Anlockend 20 · Bonus Inhaltslücke bis 10.
Raus fliegen: Preis unter 8 € oder über 50 €, Provision unter 10 % oder unter 1 € pro Verkauf,
Gesundheitsversprechen, Produkte, die nicht in den Quellen stehen, schon im Logbuch.

## Gratis-Grenzen (Stand Dez. 2026)

Firecrawl: 1.000 Punkte pro Monat, jeden Monat neu, ohne Kreditkarte. Ein Produktlauf kostet ca. 34 bis 46 Punkte, ein Themenlauf ca. 26, eine zweite Themensuche am selben Tag höchstens 16.
Jeden Tag beides reicht also ca. 15 Tage, danach springt die App auf Jina um (einmaliges Startguthaben).
Google Gemini (nur für eigene Videos, freischalten mit https://hijgzii-dotcom.github.io/werbevideo-app/#google-ki): laut Berichten ca. 500 Anfragen am Tag mit Flash-Lite. Für andere Leute in der EU erlaubt Google in einer App nur bezahlte Schlüssel.
OpenRouter: 50 Anfragen am Tag, neu ab 0 Uhr UTC (1 Uhr deutsche Winterzeit). Groq: 100 Anfragen am Tag pro Modell.

# Fremde Bausteine

| Baustein | Wofür | Lizenz | Herkunft |
|---|---|---|---|
| mediabunny, @mediabunny/aac-encoder | MP4 bauen | MPL-2.0 | https://github.com/Vanilagy/mediabunny |
| onnxruntime-web 1.18.0 | Stimme berechnen | MIT | https://github.com/microsoft/onnxruntime |
| piper_phonemize | Text in Laute | MIT, enthält espeak-ng (GPL-3.0-or-later) | https://github.com/rhasspy/piper-phonemize, https://github.com/espeak-ng/espeak-ng |
| Inter | Schrift | OFL-1.1 | https://github.com/rsms/inter |
| Archivo (fester Schnitt: Gewicht 900, Breite 116) | Schrift | OFL-1.1 | https://github.com/Omnibus-Type/Archivo |
| Anton (nur lateinische Zeichen) | Schrift | OFL-1.1 | https://github.com/googlefonts/AntonFont |
| DM Serif Display Italic | Schrift | OFL-1.1 | https://github.com/googlefonts/dm-fonts |

Werden beim ersten Video geladen, liegen nicht in diesem Ordner:

| Baustein | Lizenz | Herkunft |
|---|---|---|
| Stimme de_DE-thorsten_emotional-medium | CC0 (Datensatz) | https://huggingface.co/rhasspy/piper-voices |
| Stimme en_US-bryce-medium | gemeinfrei (Datensatz) | https://huggingface.co/rhasspy/piper-voices |
| Fluent Emoji 3D und farbig flach | MIT | https://github.com/microsoft/fluentui-emoji |
| Wörterliste in `js/woerterbuch.js` (Auswahl aus emojibase-data 18, © Miles Johnson; Wörter aus Unicode CLDR, © Unicode, Inc.) | MIT, Unicode License v3 | https://github.com/milesj/emojibase, https://www.unicode.org/license.txt |

Einzige Änderung: Der Import in `mediabunny-aac-encoder.min.mjs` zeigt auf die Datei in diesem Ordner.

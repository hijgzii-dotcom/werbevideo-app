# Fremde Bausteine

| Baustein | Wofür | Lizenz | Herkunft |
|---|---|---|---|
| mediabunny, @mediabunny/aac-encoder | MP4 bauen | MPL-2.0 | https://github.com/Vanilagy/mediabunny |
| onnxruntime-web 1.18.0 | Stimme berechnen | MIT | https://github.com/microsoft/onnxruntime |
| piper_phonemize | Text in Laute | MIT, enthält espeak-ng (GPL-3.0-or-later) | https://github.com/rhasspy/piper-phonemize, https://github.com/espeak-ng/espeak-ng |
| three.js 0.188.0 (nur die benutzten Teile, mit esbuild zu `three-auswahl-2.min.mjs` gebündelt) | 3D-Bühne, Ich-Sicht und Comic | MIT | https://github.com/mrdoob/three.js |
| Inter | Schrift | OFL-1.1 | https://github.com/rsms/inter |
| Archivo (fester Schnitt: Gewicht 900, Breite 116) | Schrift | OFL-1.1 | https://github.com/Omnibus-Type/Archivo |
| Anton (nur lateinische Zeichen) | Schrift | OFL-1.1 | https://github.com/googlefonts/AntonFont |
| Cinzel (Gewicht 900, nur lateinische Zeichen) | Schrift | OFL-1.1 | https://github.com/NDISCOVER/Cinzel |
| IM Fell English Italic (nur lateinische Zeichen) | Schrift | OFL-1.1 | https://fonts.google.com/specimen/IM+Fell+English |
| M PLUS Rounded 1c (Gewicht 800, `mplus-rund-800.woff2`) | Schrift im Comic | OFL-1.1 | https://github.com/coz-m/MPLUS_FONTS |
| DM Serif Display Italic | Schrift | OFL-1.1 | https://github.com/googlefonts/dm-fonts |

Werden beim ersten Video geladen, liegen nicht in diesem Ordner:

| Baustein | Lizenz | Herkunft |
|---|---|---|
| Stimme de_DE-thorsten_emotional-medium | CC0 (Datensatz) | https://huggingface.co/rhasspy/piper-voices |
| Stimme en_US-bryce-medium | gemeinfrei (Datensatz) | https://huggingface.co/rhasspy/piper-voices |
| Fluent Emoji 3D, farbig flach und einfarbig | MIT | https://github.com/microsoft/fluentui-emoji |
| Wörterliste in `js/woerterbuch.js` (Auswahl aus emojibase-data 18, © Miles Johnson; Wörter aus Unicode CLDR, © Unicode, Inc.) | MIT, Unicode License v3 | https://github.com/milesj/emojibase, https://www.unicode.org/license.txt |
| Teil der englischen Wörterliste in `js/woerterbuch.js` (Oberbegriffe aus WordNet 3.0, von Hand ausgewählt) | WordNet 3.0 License, Text unten | https://wordnet.princeton.edu/ |

Einzige Änderung: Der Import in `mediabunny-aac-encoder.min.mjs` zeigt auf die Datei in diesem Ordner.

WordNet 3.0 License:

> WordNet Release 3.0 This software and database is being provided to you, the LICENSEE, by Princeton University under the following license. By obtaining, using and/or copying this software and database, you agree that you have read, understood, and will comply with these terms and conditions.: Permission to use, copy, modify and distribute this software and database and its documentation for any purpose and without fee or royalty is hereby granted, provided that you agree to comply with the following copyright notice and statements, including the disclaimer, and that the same appear on ALL copies of the software, database and documentation, including modifications that you make for internal use or for distribution. WordNet 3.0 Copyright 2006 by Princeton University. All rights reserved. THIS SOFTWARE AND DATABASE IS PROVIDED "AS IS" AND PRINCETON UNIVERSITY MAKES NO REPRESENTATIONS OR WARRANTIES, EXPRESS OR IMPLIED. BY WAY OF EXAMPLE, BUT NOT LIMITATION, PRINCETON UNIVERSITY MAKES NO REPRESENTATIONS OR WARRANTIES OF MERCHANTABILITY OR FITNESS FOR ANY PARTICULAR PURPOSE OR THAT THE USE OF THE LICENSED SOFTWARE, DATABASE OR DOCUMENTATION WILL NOT INFRINGE ANY THIRD PARTY PATENTS, COPYRIGHTS, TRADEMARKS OR OTHER RIGHTS. The name of Princeton University or Princeton may not be used in advertising or publicity pertaining to distribution of the software and/or database. Title to copyright in this software, database and any associated documentation shall at all times remain with Princeton University and LICENSEE agrees to preserve same.

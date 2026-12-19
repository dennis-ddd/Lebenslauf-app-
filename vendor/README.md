# vendor/ – lokale Bibliotheken und Schriften (kein CDN)

Früher kamen Three.js von cdnjs und die Schriften von Google Fonts. Jetzt liegt
alles im Repo, damit das Spiel offline startet, keine Daten an Dritte gehen und
GitHub Pages alles aus einer Hand ausliefert. Der Service Worker (`sw.js`)
speichert diese Dateien beim ersten Besuch.

| Datei | Was | Herkunft | Lizenz |
|---|---|---|---|
| `three.min.js` | Three.js r128 (603.445 Bytes, gzip ~149 KB) | cdnjs, unverändert übernommen, Lizenzkopf in der Datei | MIT, Copyright 2010-2021 Three.js Authors |
| Fredoka variabel, Gewichte 500-700 (Daten-URI in `src/css/00_fonts.css`) | Google Fonts | SIL OFL 1.1, siehe `fonts/LICENSE-fredoka.txt` |
| Nunito variabel, Gewichte 500-900 (Daten-URI in `src/css/00_fonts.css`) | Google Fonts | SIL OFL 1.1, siehe `fonts/LICENSE-nunito.txt` |

Die `@font-face`-Regeln stehen in `src/css/00_fonts.css` (Pfade relativ zu
`index.html`, weil `build.py` das CSS inline einbaut). Nur die Subsets
`latin` + `latin-ext`: Das deckt Deutsch (Umlaute, ß, €) und die meisten
Namen ab; andere Schriftzeichen fallen auf die Systemschrift zurück.

Update: Datei ersetzen und `VERSION` in `sw.js` erhöhen, sonst liefern
installierte PWAs weiter die alte Datei aus dem Speicher.

# Werkzeuge

Nur für die Entwicklung — nichts davon landet im Spiel oder in `index.html`.

## Screenshot-Routine

```
node tools/screenshots.js [ausgabe-ordner]
```

Fotografiert feste Spielstände in festen Größen, damit Layout- und
Höhen-Fehler nach jeder Änderung sofort auffallen:

- **Szenarien:** Start ohne Leben, Spielzeugkiste (4), Schulranzen (8),
  Kinderhandy (14), Erwachsen (34, mit Job und Geld), Senior (72).
  Der Zufall ist geseedet, zwei Läufe liefern vergleichbare Bilder.
- **Größen:** 412×800 (Handy mit Browser-Leiste — die kritische Höhe)
  und 412×915 (Vollbild).
- **Ausgabe:** PNGs plus `messungen.json` mit dem Seite-1-Überlauf je
  Bild (0 = alles über dem Dock sichtbar). Standard-Ordner ist
  `./screenshots` (in `.gitignore`), ein eigener Ordner geht als Argument.
- **Seitenfehler** im Spiel lassen die Routine mit Fehlercode enden.

Voraussetzung ist Puppeteer. Einmalig:

```
cd tools && npm install
```

Alternativ findet die Routine ein vorhandenes Puppeteer über die
Umgebungsvariable `PUPPETEER_MODULE` (Pfad zum Modul).

Neues Szenario nötig? In `tools/screenshots.js` oben in `SZENARIEN`
eintragen — Name, Alter und optional wenige gesetzte Felder.

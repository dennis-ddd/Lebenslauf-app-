# Lebenslauf – Lebenssimulator

**[▶ Jetzt spielen](https://dennis-ddd.github.io/Lebenslauf-app-/)**

Ein Lebenssimulator fürs Handy: Lebe ein ganzes Leben in einer zufällig erzeugten 3D-Stadt – von der Spielzeugkiste bis zur Rente, mit Schule, Ausbildung, Studium, Berufen, Liebe, Familie, Haustieren, Wohnungen, Autos, Börse, Immobilien, Casino, Kriminalität und der Social-Media-App „Klick“ samt Influencer-Karriere. Danach geht es mit deinen Kindern weiter.


## Das Besondere: Die Funktionen wachsen mit dir

Das Handy eines Erwachsenen enthält alle Hauptfunktionen – aber als Kind hast du noch keins. Stattdessen stecken die „Apps“ in Gegenständen, die zu deinem Alter passen:

| Alter | Gegenstand | So fühlt es sich an |
|---|---|---|
| 0–5 | **Spielzeugkiste** | Warme Holzkiste mit Teddy, Familie, Stickern und Sparschwein |
| 6–9 | **Schulranzen** | Blauer Ranzen mit Stundenplan-Zettel, Hausaufgaben, Funkgerät und Vordertasche |
| 10–17 | **Kinderhandy** | Klobiges Tastenhandy, kleines blaues Display, Speicher fast voll, manches gesperrt |
| 18+ | **Smartphone** | Alle Apps, Home-Widgets, App Store |
| Zukunft | **Glas-Handy** | Hauchdünne Glas-Oberfläche ab dem Spieljahr 2048 |


## Features

- **Lebendige 3D-Stadt** mit Vierteln, Tag und Nacht, Jahreszeiten, Wetter (Sonne, Regen, Schnee), Fußgängern, Autos, Vögeln und Saisonfesten wie Weihnachtsmarkt und Stadtfest
- **Ganzes Leben**: Kindheit, Schule, Ausbildung, Studium, 23 Berufe mit Minispielen, Karriere, Liebe, Heirat, Kinder, Haustiere, Rente – und danach als Kind weiterspielen
- **Geld wie im echten Leben**: Job, Bank, Kredite, Aktien mit Sparplan und Charts, Immobilien kaufen, vermieten und finanzieren, eigene Geschäfte
- **Casino** mit Roulette-Rad, Spielautomat und Blackjack
- **Kriminalitätsweg „Von der Straße zum Ring“**: fünf Stufen vom Kleinkram bis zum Ring-Boss, eigene Unterwelt-App mit Fahndungssternen, Coups mit Vorbereitung, Crew, Gebieten, Anwalt, Banden-Schulden – und einem Ausstieg, nach dem die Vergangenheit gelegentlich zurückkommt
- **Vermächtnis ab 1 Mio. €**: Großprojekte in der Stadt (Stiftungshaus, Klinikflügel, Theater, Fußballclub mit Stadion), Lebensstil mit Unterhalt (Yacht, Privatjet, Insel), eigene Stiftung mit jährlicher Entscheidung und Legacy-Wertung am Lebensende
- **Beziehungen mit Gedächtnis**: Eltern, Freunde, Partner/in, Kinder, Geschwister, Rivale und Mentor/in merken sich gewichtige Momente mit Alter und Zitat – daraus entstehen Vertrauen, Stimmung, Rückkehrer nach Jahren, Hilfe in der Krise, offene Rechnungen, Versöhnung oder Bruch und die Grab-Gäste am Lebensende
- **Stadt, die auf dich reagiert**: eigene Zeitungs-App mit Schlagzeilen über dich und Archiv, Ansehen mit Titel, Bürgermeister/in mit Beziehung und Ehrungen (Ehrenbürgerschaft, Straße mit deinem Namen, Schlüssel der Stadt — kriminell stattdessen Fahndungsplakat), Viertel mit Stimmung gegenüber dir, Straßenfeste und Proteste
- **Verkettete Geschichten**: Kleine Entscheidungen säen Geschichten, die Jahre später ernten — der Fremde am Bahnhof wird Investor, die Schul-Rivalin wird Chefin, ein Geheimnis kommt ans Licht, eine alte Schuld wird eingefordert, die erste Liebe kehrt zurück. Zehn Ketten mit Anfang, Rückkehr nach 5–30 Jahren und Auflösung, altersgerecht von der Zeitkapsel als Kind bis zum Investor als Erwachsene/r
- **Familien-Dynastie**: Nach dem Tod als eigenes Kind weiterspielen – mit Erbe nach Testament, Familienruf, Stiftung, Elternhaus, derselben Stadt und Zeitung, Stammbaum über alle Generationen und Dynastie-Wertung; ohne Kinder kann ein enger Freund übernehmen
- **„Klick“**: eigene Social-Media-App mit Feed, Followern, Kanal und Influencer-Karriere
- **Minispiele** in Schule und Beruf: Quiz, Kopfrechnen, Diagnose, Werkstatt, Merken, Elfmeter und mehr – mit Serien, Schwierigkeitsstufen und eigenen Bühnen
- **Ereignisse mit Folgen**: Entscheidungen wirken Jahre später nach, die Stadt erinnert sich
- **Offline spielbar** als installierbare App (PWA), Spielstand bleibt auf deinem Gerät


## Spielen und installieren

Einfach im Handy-Browser öffnen: **https://dennis-ddd.github.io/Lebenslauf-app-/**

Als App installieren:
- **Android (Chrome):** Menü (drei Punkte) → **App installieren** bzw. **Zum Startbildschirm hinzufügen**
- **iPhone (Safari):** Teilen-Knopf → **Zum Home-Bildschirm**

Neue Versionen landen automatisch in der App: Beim nächsten Öffnen mit Internet wird die neueste Version geladen, Update-Notizen stehen im Spiel. Ohne Internet startet die zuletzt geladene Version. Der Spielstand wird nur auf dem jeweiligen Gerät gespeichert.

## Entwicklung

Das Spiel wird aus Modulen in `src/` gebaut. `index.html` ist das fertige Ergebnis und wird nicht direkt bearbeitet.

```
src/shell.html    HTML-Grundgerüst
src/css/          Design
src/js/           102 Spielmodule in Laderreihenfolge (Übersicht: docs/module.md)
vendor/           Three.js und Fonts (lokal, kein CDN)
build.py          setzt alles zu index.html zusammen (mit Prüfungen, bricht bei Fehlern ab)
docs/module.md    alle Module, Laderreihenfolge und Regeln
tests/            automatische Tests (siehe tests/README.md)
```

Nach jeder Änderung: `python3 build.py`, dann `node tests/alle.js` laufen lassen. Bei jedem Push auf `main` prüft die CI automatisch Build, Aktualität der `index.html` und die komplette Testsuite.

## Namen bearbeiten

Alle Namen im Spiel (Vornamen, Nachnamen, Städte, Läden, Gebäude, Gangs, Parteien, Bands, Songs, Konkurrenten, Profivereine, Sprüche des Rivalen) stehen in `inhalte/namen.txt`. Datei auf GitHub öffnen, auf den Stift tippen, ändern, speichern. Die App lädt die Datei beim Start; fehlt ein Abschnitt, nimmt sie die eingebauten Namen.

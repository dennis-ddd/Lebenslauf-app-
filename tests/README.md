# Tests

Automatische Tests ohne Browser. Sie laden das gebaute `index.html` und simulieren viele Leben.

```
python3 build.py
node tests/simulation.js   # 300 Leben mit allen Apps, Aktionen und Einstellungen
node tests/geschaefte.js   # Filialen, Produkte, Konkurrenz, Bankfilialen
node tests/immobilien.js   # Kaufen, Vermieten, Ausbauen
node tests/leben.js        # Chats, Hobbys, Geschwister, Prüfungen, Stadt-Ereignisse
node tests/spielweisen.js 50   # 5 Spielweisen × 50 Leben, Auswertung in tests/spielweisen.json
```

Jeder Test endet mit `errors 0`, wenn alles in Ordnung ist.

- `korrekturen.js`: Gefängnis, Wärter, Arzt-Rabatt, Namen-Lader, Stadt-Marker
- `namen_export.js`: schreibt die eingebauten Namen neu nach `inhalte/namen.txt` (überschreibt!)
- `kindheit.js`: spielt 120 Leben ab Geburt, prüft Meilensteine, Minispiele, Prägungen, Rückkehrer und seelische Last
- `altersgerecht.js`: listet alle Nachrichten an Kinder und Jugendliche (0–17) zum Durchlesen
- `node tests/kinderwelt.js`: Spielzeugkiste (0–5), Schulranzen, Sparschwein, Ereignis „Erstes Handy“ und der Schalter in den Einstellungen.
- `node tests/fuehrerschein_influencer.js`: alle vier Führerscheine (Stunden, Theorie, Praxis, Fahrzeuge) und die Influencer-Systeme (Deals, Shitstorm, Collabs, Merch, Agentur, Award).
- `node tests/stadt.js`: Stadtplanung (alle Orte im passenden Viertel, Seed reproduzierbar), Stadtwandel über ein ganzes Leben, eigene Firmen und Immobilien auf der Karte.
- `node tests/ruhm_wirtschaft.js`: Arbeitslosigkeit, Immobilienmarkt und Lohnrunden über viele Leben, Bekanntheit mit Promi-Ereignissen, Stadtanzeiger mit allen Rubriken und Bürgermeisterwahlen.
- `node tests/clown_chats.js`: Klassenclown über ganze Schulzeiten, alle neuen Chat-Nachrichten mit passenden Antworten (inklusive witziger Antwort), Gruppenchat-Optionen und die neuen Einstellungs-Tabs.
- `node tests/schicksal.js`: zentrales Ereignissystem, alle Lebenslage-Ereignisse und Spätfolgen (frühere Entscheidungen kommen zurück), Wendepunkte in der Lebensmitte.
- `node tests/wiederkehr.js`: Lebensfilm, Lebensalbum mit Erinnerungsstücken über alle Leben und die Zweite Chance.
- `node tests/zusammen_alter.js`: Freundeskreis (Hochzeiten, Krisen, Umzüge, Abschiede), Haustiere mit Tricks und Bindung (auch beim Weiterspielen), Gesundheit und Wohnen im Alter.
- `node tests/avatar.js`: lebendiger Avatar in allen Altersstufen, Stimmungen und Kombinationen, Kleiderschrank, Friseur, Altersgrenzen und klassischer Avatar.
- `node tests/politik.js`: Politik-Karriere mit Programm, Vorlagen im Amt, Wahlkampf mit TV-Duell, Lobby und Skandal, Koalition und Kanzleramt.
- `node tests/einstieg_suche.js`: Erste Schritte im ersten Leben, Zeitraffer der Babyjahre und die Suche (Treffer und Navigation).
- `node tests/fehlerprotokoll.js`: zehn ganze Leben inklusive Generationswechsel; im Fehlerprotokoll darf kein Spielfehler stehen, und kein Ereignis darf öfter als 3,5-mal pro Leben vorkommen.
- `node tests/verbindung.js`: Freunde im Chat, Lebensfilm mit Freunden, Tieren und Amt, Generationswechsel mit Elternhaus, Onkel/Tante, Erbstück und Erinnerungen der Eltern.
- `node tests/jugend_traeume.js`: zehn Jugend-Entscheidungen (Häufigkeit und alle Antworten), Lebensträume, Lebenslinie und die späte Folge der Zivilcourage.
- `node tests/chats_vielfalt.js`: Chat-Nachrichten passen zur Lebenslage und wiederholen sich nicht, Antworten wechseln, kein „[object Object]“ im Übernahmeangebot.
- `node tests/welt_zeit.js`: Szenen je Kategorie, Handy-Zeitalter mit Jahreszahl, Schmetterlingskarte (erst später freigeschaltet), Denkmäler und Friedhof in der Stadt.
- `node tests/folgen.js`: Entscheidungen mit Folgen (Geld oder Zeit, Plan nach der Schule, Praktikum, Klassensprecher, erstes Wort, Brille, Führerschein, Träume), Hobbys mit Freunden, Auftritten und Beruf, Casino mit Spielerschutz und Börse mit Reaktionen.
- `node tests/creator.js`: Klick mit Nische, Saisonplan und Serie, Team mit Stimmung, Burnout, Superfans und Fan-Post, Hater, Rangliste, Fake-Follower, Hack, Sperre, Bühnen und eigener Marke.
- `node tests/speichern_feedback.js`: Speichern mit Hülle und Version, Sicherung beim Jahreswechsel, Rettung bei kaputtem Stand, keine Wiederbelebung gelöschter Stände, volle Speicher, Reparatur alter Stände, kurze Ereignistexte.
- `node tests/zufallsklicks.js`: 8 Leben mit je 25 zufälligen Knöpfen pro Jahr aus allen Apps; meldet jeden Absturz.
- `node tests/hook_besitz_einsatz.js`: HOOK-Verteiler (Reihenfolge, Fehler-Isolation, claim/emit, Brücke), Stadtmodell (Zwischenspeicher, Neuaufbau bei Besitz und Jahr), Besitz-Upgrades mit Jahreswirkung und Umzug, Bewährungsprobe mit Einsatz, Doppelt oder nichts und Beförderung.

## Alle Tests auf einmal
`node tests/alle.js` führt alle Tests aus und zeigt eine Zusammenfassung. Die Tests laufen parallel in eigenen Prozessen (bis zu 4 gleichzeitig); `TEST_PARALLEL=1 node tests/alle.js` erzwingt die Reihenfolge nacheinander.

## Zufall in Tests
Jeder Test ruft am Anfang `require('./lib/zufall').seed()` auf. Damit ist `Math.random` reproduzierbar (Seed 4242), und ein grüner Test bleibt grün.
Die Erkundungstests (`zufallsklicks.js`, `fehlerprotokoll.js`) laufen mit wechselndem Seed und geben ihn aus. Schlägt einer fehl, wiederholt `SEED=<Zahl> node tests/<datei>.js` genau diesen Lauf.
Neue Mechaniken: Minispiele im Test durch eine feste Punktzahl ersetzen (`mgStart` austauschen), Ereignisse über einen Mitschnitt von `QEV[id]` fangen statt auf die Warteschlange zu hoffen.
- `node tests/ziele_spuren_architektur.js`: render() ohne Nebenwirkung, HOOK.pipe, Stadt-Pins über HOOK, BAföG-Rate bei 0 % Zins und Reparatur alter Stände, Kinder-Entwicklung (Regression kidYear), Beziehungsgrenzen, Lebensspuren im Stadtmodell, Lebensphasen-Ziele, Phasenwechsel und Bilanz am Lebensende.
- `node tests/kollisionen.js`: doppelte Deklarationen, still überschriebene Funktionen und doppelte Ereignis-IDs zwischen Modulen, inklusive Selbsttest. Läuft auch automatisch vor `node tests/alle.js`.

- `szenen.js`: v7.0 Szenen: jede Aktivität hat Szene und Minispiel, Shop-Kleidung an der Figur, Begegnungen (Kindheitsfreund, 1× pro Jahr), Bonusstufen.

- `node tests/build_pruefung.js`: Build-Prüfungen in `build.py` (doppelte Funktion, doppeltes `QEV`-Ereignis, Syntaxfehler, leeres Modul und fehlender Platzhalter brechen den Build ab, ohne `index.html` anzufassen).
- `node tests/spielstaende.js`: Spielstände (v7.12) — Migration alter Save, anlegen/wechseln/kopieren/umbenennen/löschen, Export/Import-Vorschau, kaputte Datei abgelehnt, Autosave im richtigen Slot.
- `node tests/alter.js`: Alter schöner machen (v7.13) — Enkel als Beziehungspersonen (Geburt, Einschulung, Aktionen, Grab-Gäste, Dynastie), Bucket-List ab 60/Rente, Lebensrückblick mit echten Erinnerungen, Lebensgeschichte als Buch, Ehrenamt, Glück-Simulation im Alter, alter Save.
- `node tests/klick2.js`: Klick 2.0 — Livestream mit Chat/Zuschauern/Entscheidungen, Kooperationen mit Creator-Personen (Freundschaft/Rivalität), Shitstorm-Verlauf mit allen Entscheidungen, Zeitung, Ansehen, alter Save, Alters-Gate.

# Modul-Übersicht
Das Spiel besteht aus 110 JS-Modulen und 24 CSS-Dateien in `src/`. `build.py` hängt sie in der **festen Reihenfolge** aus `CSS_REIHENFOLGE`/`JS_REIHENFOLGE` in `build.py` aneinander und setzt sie in `src/shell.html` ein — daraus entsteht `index.html` (nie von Hand bearbeiten).

## Regeln, die man kennen muss
- **Ein gemeinsamer Namensraum:** Alle JS-Module laufen in einem einzigen Skript-Block. Ein `const`/`let`/`function`-Name darf im ganzen Spiel nur einmal vorkommen. Doppelte Funktionen und doppelte Ereignis-IDs (`QEV.x`) lassen den Build abbrechen; `tests/kollisionen.js` prüft dasselbe noch einmal.
- **Liste = Laderreihenfolge:** Spätere Module dürfen frühere Funktionen umhüllen (Hüllen-Muster: `const alt=fn; fn=function(){…alt()…}`) und `QEV`-Ereignisse erweitern. Entscheidend ist allein die Position in `JS_REIHENFOLGE`/`CSS_REIHENFOLGE` in `build.py`, nicht der Dateiname (die vielen `32zzzz_…`-Namen sind nur noch Geschichte). **Einträge in der Liste nicht verschieben, ohne die Reihenfolge zu prüfen** — das ändert still das Verhalten. Umbenennen einer Datei ist dagegen harmlos, wenn der Listeneintrag mit umbenannt wird.
- **Neues Modul anlegen:** Datei mit Kopfkommentar (Zweck) in `src/js/` bzw. `src/css/` anlegen und den Dateinamen an der gewünschten Stelle in `JS_REIHENFOLGE` bzw. `CSS_REIHENFOLGE` in `build.py` eintragen — ohne Eintrag bricht der Build ab, statt das Modul alphabetisch irgendwo einzusortieren. Dann `python3 build.py` und `node tests/alle.js`. Screenshots zur Sichtprüfung: `node tools/screenshots.js` (siehe `tools/README.md`).
- **Speicherstand:** Änderungen an `p`-Feldern müssen alte Stände laden können (Reparatur in den Speicher-Modulen, siehe `32zzzz_zzzzzzzspeicher.js` und Test `speichern_feedback.js`).

## JS-Module in Laderreihenfolge

| # | Modul | Zweck (aus dem Kopfkommentar) | Größe |
|---|---|---|---|
| 1 | `00_basis.js` | Basis: öffnet den gemeinsamen Skript-Block, Speicher-Schlüssel, Zufalls- und Hilfsfunktionen | 1 KB |
| 2 | `00_cover.js` | App-Cover (Ladebildschirm und Start) | 93 KB |
| 3 | `00_d_fehler.js` | Fehlerprotokoll: Fehler werden nicht mehr still verschluckt, sondern gesammelt | 1 KB |
| 4 | `00_e_hook.js` | HOOK: zentraler Verteiler Ersetzt nach und nach die Hüllen der Form {const f=act;act=function(id,arg){…return f(id,arg)}}. Deren Reihenfolge hängt… | 3 KB |
| 5 | `01_daten.js` | Daten | 9 KB |
| 6 | `02_avatar.js` | Avatar | 6 KB |
| 7 | `03_chats.js` | Chats | 2 KB |
| 8 | `04_klick_basis.js` | Social Media (Klick) | 27 KB |
| 9 | `05_geschaefte.js` | Geschäfte | 16 KB |
| 10 | `06_casino.js` | Casino | 21 KB |
| 11 | `07_wirtschaft_bank.js` | Wirtschaft & Bank | 13 KB |
| 12 | `08_wohnen.js` | Wohnen | 15 KB |
| 13 | `09_leben.js` | Leben: Fähigkeiten, Ziele | 6 KB |
| 14 | `10_freizeit.js` | Freizeit: Events, Sport, Gesundheit, Shoppen | 22 KB |
| 15 | `11_immobilien.js` | Immobilien-Investments | 30 KB |
| 16 | `12_klick.js` | Klick 2.0: Profil, Feed, Kanal, Business | 30 KB |
| 17 | `13_jahreswechsel.js` | Ein Jahr vergeht | 9 KB |
| 18 | `14_ereignisse.js` | Ereignisse | 9 KB |
| 19 | `15_aktionen.js` | Aktionen | 21 KB |
| 20 | `16_stadt_3d.js` | 3D-Stadt: geplante Viertel, Instancing, Qualitätsstufen | 32 KB |
| 21 | `16b_gebaeude.js` | Gebäudegenerator für die 3D-Stadt Ersetzt die frühere Funktion bld() in buildScene() (16_stadt_3d.js) und die Ort-Details für Bank, Uni, Casino… | 24 KB |
| 22 | `17_darstellung.js` | Darstellung | 17 KB |
| 23 | `18_praesentation_welt_kalender.js` | Einstellungen, Präsentation, Handy | 19 KB |
| 24 | `19_minispiele.js` | Minispiele | 29 KB |
| 25 | `20_grossereignisse.js` | Seltene Großereignisse | 7 KB |
| 26 | `21_rivale.js` | Rivale | 6 KB |
| 27 | `22_folgen.js` | Entscheidungen mit Folgen | 9 KB |
| 28 | `23_kinder_generationen.js` | Kinder und Generationen | 16 KB |
| 29 | `24_schule_studium.js` | Schule und Studium | 4 KB |
| 30 | `25_karrieren.js` | Karrieren: Sport, Musik, Politik, Untergrund | 13 KB |
| 31 | `26_staedte_aktionen.js` | Städte | 15 KB |
| 32 | `27_sammlung.js` | Sammlung: Freischaltbares für alle Leben | 6 KB |
| 33 | `28_spielablauf_uhr.js` | Spielablauf: Konfiguration und Tagesuhr | 3 KB |
| 34 | `29_updates.js` | Update-Hinweise | 39 KB |
| 35 | `30_abwechslung.js` | Abwechslung: neue Ereignisse, Textvarianten, weniger Wiederholungen | 14 KB |
| 36 | `31_tutorial.js` | Tutorial und App-Tipps | 5 KB |
| 37 | `32_einstellungen_spiel.js` | Spielablauf im laufenden Spiel | 3 KB |
| 38 | `32b_geschaefte_plus.js` | Geschäfte+: Filialen, Franchise, Marketing, Konkurrenz, Bewertungen, Produkte, Bankfilialen | 17 KB |
| 39 | `32c_appstore.js` | App-Laden, Altersfreigaben und Speicherplatz | 9 KB |
| 40 | `32d_leben_plus.js` | Leben+: Chats, Jobs, Hobbys, Geschwister, Handy, Erinnerungen, Prüfungen, Stadt | 37 KB |
| 41 | `32e_geschaefte_ansicht.js` | Geschäfte: aufgeräumte Ansicht mit Kopfkarte und Reitern | 6 KB |
| 42 | `32f_kosten_post.js` | Kosten des Lebens, Steuern und Post | 9 KB |
| 43 | `32g_korrekturen.js` | Korrekturen und Gefängnis | 12 KB |
| 44 | `32i_stadt_nacht.js` | Stadt bei Nacht: Licht nach Spieluhr, Karten-Pins mit Namen und Personen | 4 KB |
| 45 | `32j_app_ziehen.js` | Apps verschieben: lange drücken, ziehen, loslassen | 2 KB |
| 46 | `32k_leben_welt.js` | Nachbarn, Wohnungsprobleme, Erbstreit, Wirtschaftslage, Figuren mit Gedächtnis | 33 KB |
| 47 | `32l_ausbildung.js` | Was dir deine Ausbildung im Leben bringt | 16 KB |
| 48 | `32m_persoenlich.js` | Persönlich: eigene Stadt, Tagebuch, Werte, Lebensfragen | 10 KB |
| 49 | `32n_effekte.js` | Effekte, Ereignis-Bühne, ruhigeres Design, Ladebildschirm, Lesbarkeit | 18 KB |
| 50 | `32o_wischen.js` | Handy runterwischen: zur Stadt. In der Stadt hochwischen: zurück zum Handy | 4 KB |
| 51 | `32p_kindheit.js` | Kindheit: Meilensteine, Minispiele, Niedlichkeit, Prägungen, Rückkehrer, seelische Last | 31 KB |
| 52 | `32q_altersgerecht.js` | Altersgerechte Nachrichten für Kinder und Jugendliche | 2 KB |
| 53 | `32r_kinderalltag.js` | Kinderalltag: passende Aktivitäten, Arztbesuche mit den Eltern, bessere Chats | 16 KB |
| 54 | `32s_feinschliff.js` | Feinschliff: Sportnote, Chats, Kalender, bessere Antworten, Verein für Kinder | 13 KB |
| 55 | `32t_bilder.js` | Kinderwelt: Illustrationen (4 von Figma, Rest im gleichen Stil) | 66 KB |
| 56 | `32t_kinderwelt.js` | Kinderwelt: Spielzeugkiste (0–5), Schulranzen (6 bis zum ersten Handy), Ereignis „Erstes Handy“ | 7 KB |
| 57 | `32u_spiele.js` | Neue Spielarten: Merken, Suchbild, Sortieren, Elfmeter, Baukasten | 13 KB |
| 58 | `32v_fuehrerschein.js` | Führerscheine: Auto, Motorrad, Boot, Flugzeug | 12 KB |
| 59 | `32w_influencer.js` | Influencer-Karriere: Chat-Moderation, Thumbnail-Baukasten, Deals, Shitstorm, Collabs, Merch, Meilensteine, Agentur, Privatsphäre | 16 KB |
| 60 | `32x_stadtleben.js` | Lebendige Stadt: Entwicklung, Läden, Viertel, eigene Gebäude, Vollbild, Grafikqualität | 12 KB |
| 61 | `32y_wirtschaft.js` | Spürbare Wirtschaft: Arbeitslosigkeit, Immobilienmarkt, Lohnrunden, Preisschocks, Wirtschaftsseite | 6 KB |
| 62 | `32z_ruhm_presse.js` | Stadt-Ruf und Promi-System, Stadtanzeiger (Lokalnachrichten) | 12 KB |
| 63 | `32zz_oberflaeche2.js` | Aufgeräumte Oberfläche: Heute, Ordner, Leiste, Mitteilungen, Stadt-Blatt, Story-Rückblick, schwebende Zahlen | 18 KB |
| 64 | `32zzz_chats_clown.js` | Einstellungen neu geordnet, Klassenclown, abwechslungsreichere Nachrichten und Antworten | 23 KB |
| 65 | `32zzzz_schicksal.js` | Zentrales Ereignissystem: Gedächtnis, Lebenslage-Ereignisse, Spätfolgen, Wendepunkte | 21 KB |
| 66 | `32zzzz_wiederkehr.js` | Lebensfilm, Lebensalbum, Erinnerungsstücke, Zweite Chance | 16 KB |
| 67 | `32zzzz_zalter.js` | Gesundheit und Leben im Alter | 9 KB |
| 68 | `32zzzz_zavatar.js` | Lebendiger Avatar: Stimmungen, Altern, Blinzeln, neuer Kleiderschrank | 33 KB |
| 69 | `32zzzz_zpolitik.js` | Politik-Karriere mit Tiefe: Programm, Entscheidungen im Amt, Wahlkampf, Lobby, Koalition, Kanzleramt | 15 KB |
| 70 | `32zzzz_zruhe.js` | Ruhiger und klarer: lange Seiten einklappbar, Kategorie für jedes Ereignis | 2 KB |
| 71 | `32zzzz_zstart.js` | Die ersten 10 Minuten: Erste Schritte, Zeitraffer für die Babyjahre, dezente Suche | 11 KB |
| 72 | `32zzzz_zusammen.js` | Freundeskreis mit Tiefe und Haustiere mit Charakter | 25 KB |
| 73 | `32zzzz_zverbindung.js` | Die Geschichte geht weiter: Freunde im Chat, Generationswechsel mit Erbe und Erinnerungen | 10 KB |
| 74 | `32zzzz_zzjugend.js` | Jede Phase zählt: Jugend-Entscheidungen, Lebensträume, Lebenslinie | 13 KB |
| 75 | `32zzzz_zzzchat.js` | Lebendigere Chats: Nachrichten zur Lebenslage, keine Wiederholungen, wechselnde Antworten | 13 KB |
| 76 | `32zzzz_zzzzkarte.js` | Schmetterlingskarte: Wie deine Entscheidungen zusammenhängen | 5 KB |
| 77 | `32zzzz_zzzzstadt.js` | Die Stadt erinnert sich: Orte tragen die Namen deiner Familie | 5 KB |
| 78 | `32zzzz_zzzzszenen.js` | Eigene Szenen pro Ereigniskategorie | 12 KB |
| 79 | `32zzzz_zzzzzeit.js` | Handy-Zeitalter: Die App altert mit, vom Tastenhandy bis zur Glas-Oberfläche | 3 KB |
| 80 | `32zzzz_zzzzzfolgen.js` | Folgen: Entscheidungen, Hobbys, Casino und Börse hängen zusammen | 20 KB |
| 81 | `32zzzz_zzzzzzcreator.js` | Klick wird erwachsen: Nische, Saisonplan, Team, Superfans, Rangliste, Risiken, Bühnen, eigene Marke | 30 KB |
| 82 | `32zzzz_zzzzzzzspeicher.js` | Speichern v2: versioniert, mit Sicherung, Prüfung und Export/Import Format im localStorage: KEY -> {v:3, app:APPVER, t:Zeitstempel,… | 7 KB |
| 83 | `32zzzz_zzzzzzzzfx.js` | Spielgefühl: sofortiges Feedback auf jede Änderung Nach jedem render() wird der Zustand mit dem vorherigen verglichen. Jede Änderung erscheint als… | 6 KB |
| 84 | `32zzzz_zzzzzzzzz_a_stadtmodell.js` | Stadtmodell: die 3D-Stadt liest nur noch ein abgeleitetes Modell cityModel() liefert ein flaches Objekt mit allem, was die Szene zeichnen muss. Es… | 7 KB |
| 85 | `32zzzz_zzzzzzzzz_b_besitz.js` | Sichtbarer Besitz: Hausausbau, Auto, Firmenschild, Handy Jedes Upgrade kostet Geld und 1 Aktion, hat laufende Kosten oder Ersparnis und eine… | 4 KB |
| 86 | `32zzzz_zzzzzzzzz_c_einsatz.js` | Bewährungsprobe: Minispiel mit Einsatz Einmal im Jahr, 1 Aktion. Du setzt Geld, Glück oder Ruf und spielst das Minispiel deines Berufs. 2 von 3… | 4 KB |
| 87 | `32zzzz_zzzzzzzzz_d_ziele.js` | Lebensphasen-Ziele: 3 Ziele pro Phase, sichtbar auf dem Startbildschirm Geschafft wird nur in der laufenden Phase. Ein Ziel bringt sofort eine… | 6 KB |
| 88 | `32zzzz_zzzzzzzzz_e_szenen.js` | Szenen: jede Aktivität als kleine Animation mit Minispiel und Begegnung Ablauf: Aktion antippen → kleine Szene über der App (deine Figur in deiner… | 41 KB |
| 89 | `32zzzz_zzzzzzzzzz_bruecke.js` | Brücke zwischen den alten Hüllen und HOOK Dieses Modul ist die äußerste Hülle (Dateiname sortiert als letztes vor 33). Es läuft also zuerst bzw.… | 4 KB |
| 90 | `32zzzz_zzzzzzzzzz_wetter.js` | Lebendige Stadt: Jahreszeiten, Wetter, Wolken, Vögel, Fahnen Nur Optik, kein Gameplay/Save. Jahreszeit und Wetter sind deterministisch: gleicher… | 14 KB |
| 91 | `32zzzz_zzzzzzzzzz_x_saison.js` | Saisonale Stadt-Ereignisse (Feste) Kleine Feste an Jahreszeit und Wetter gekoppelt. Jahreszeit/Wetter kommen ausschließlich aus cwState()… | 10 KB |
| 92 | `32zzzz_zzzzzzzzzz_y_buehnen.js` | Szenen-Hintergründe: ortstypische Bühnen für Beruf, Schule und Minispiele Flache SVG-Formen im Spielstil, keine externen Bilder, keine Save-Daten,… | 22 KB |
| 93 | `33_apps_oberflaeche.js` | _(kein Kopfkommentar; beginnt mit `const APPS=[`)_ | 37 KB |
| 94 | `34_unterwelt.js` | Unterwelt: Kriminalitätsweg „Von der Straße zum Ring“ Fünf Stufen wie eine Karriere: Kleinkram → Einbrecher → Bandenmitglied → Eigene Crew →… | 27 KB |
| 95 | `35_vermaechtnis.js` | Vermächtnis: Spiel für Reiche statt Geld-Bremse Schaltet sich ab 1 Mio. € Nettovermögen frei (netWorth(): Konto + Sparen + Festgeld + Depot +… | 26 KB |
| 96 | `36_beziehungen.js` | Beziehungen mit Gedächtnis Jede wichtige Person (Eltern, beste/r Freund/in, Partner/in, Kinder, Geschwister, Freundeskreis, Rivale, Mentor/in,… | 25 KB |
| 97 | `37_stadt_reagiert.js` | Stadt, die auf dich reagiert Die Stadt bekommt ein Gedächtnis an den Spieler — wie die Menschen seit v7.3, nur größer: Stadtzeitung mit… | 23 KB |
| 98 | `38_ux.js` | UX-Paket: weniger Tippen, weniger Frust Schnell-Aktionen auf der Startansicht (passend zur Lebensphase), „Weiter wie letztes Jahr“ für Routine,… | 14 KB |
| 99 | `39_dynastie.js` | Familien-Dynastie Nach dem Tod als eigenes Kind weiterspielen — mit Erbe, Familienruf, Stiftung, Elternhaus und den Erinnerungen, die die Kinder… | 14 KB |
| 100 | `39b_handy.js` | v7.8: Handy-Handling Die Seite scrollt nicht mehr aus dem Bildschirm; Kopf und Tab-Leiste stehen fest, der Inhalt scrollt innen (Startansicht: im… | 3 KB |
| 101 | `40_geschichten.js` | Verkettete Geschichten Kleine Entscheidungen säen Geschichten, die Jahre später ernten: Der Fremde am Bahnhof wird Investor, die Schul-Rivalin… | 35 KB |
| 102 | `41_vollbild.js` | v7.9: Echtes Handy im Vollbild Kein Webseiten-Rahmen mehr: Statusleiste, Begrüßung, Werte-Chips, Heute-Widget, Homescreen-Seiten zum Wischen,… | 21 KB |
| 103 | `42_klick2.js` | Klick 2.0: Livestreams mit Chat, Kooperationen mit Creator-Personen, Shitstorms mit Verlauf und Zeitung | 14 KB |
| 104 | `43_karrieren.js` | Neue Karrieren: Handwerk (Lehre bis eigener Betrieb), Sport (Talent, Wettkampf, Verletzung/Comeback/Trainer), Politik (Ortsbeirat, Bürgermeisterwahl gegen Amtsinhaber, Amt) | 30 KB |
| 105 | `44_spielstaende.js` | Spielstände wie ein Profi: mehrere Leben parallel (Liste, wechseln, kopieren, umbenennen, löschen), Export einzeln/alle, Import mit Vorschau, Migration des alten Saves zu Leben 1 | 25 KB |
| 106 | `45_alter.js` | Alter schöner machen: Enkel als Beziehungspersonen, Bucket-List ab 60/Rente, Lebensrückblick mit echten Erinnerungen, Lebensgeschichte als Buch, Ehrenamt und Glück-Stütze durch Inhalte | 46 KB |
| 107 | `46_stadt_lebendig.js` | Stadt noch lebendiger: Baustellen wachsen über Jahre, Viertel mit Charakter und neue Viertel, Nachbarn mit Namen, Feste/Märkte mit Ständen | 28 KB |
| 108 | `47_marke.js` | Marke: Stadt bei Sonnenuntergang, Startbildschirm mit Baum/Skyline/Jahreszeit/Großprojekten, Namens-Migration | 6 KB |
| 109 | `48_start.js` | Erste Minuten (v7.16): Startauswahl Mit 18/Von Anfang an/Überrasch mich, Rückblende durch die Lebensstufen, Vergangenheit (Leute, Erinnerungen, offene Geschichte), sechs Meilenstein-Feiern | 17 KB |
| 110 | `49_stadt_design.js` | Stadt-Design v7.18: Sonnenuntergang-Miniatur, Brücken/Promenade/Südufer, Landschaftsrand, Kauf-Grundstücke, Rathaus, Detail-Instanzen, Fahrräder, Minikarte/Kompass/Übersicht | 12 KB |

## CSS-Dateien in Laderreihenfolge
Spätere Dateien überschreiben frühere Regeln gleicher Spezifität — die `z…`-Namen sind Absicht.

| # | Datei | Größe |
|---|---|---|
| 1 | `00_fonts.css` | 144 KB |
| 2 | `style.css` | 76 KB |
| 3 | `z_aurora.css` | 75 KB |
| 4 | `zz_buehnen.css` | 1 KB |
| 5 | `zz_polish.css` | 21 KB |
| 6 | `zzz_altersdesign.css` | 13 KB |
| 7 | `zzzz_a11y.css` | 7 KB |
| 8 | `zzzz_beziehungen.css` | 2 KB |
| 9 | `zzzz_dynastie.css` | 2 KB |
| 10 | `zzzz_geschichten.css` | 1 KB |
| 11 | `zzzz_stadt_reagiert.css` | 4 KB |
| 12 | `zzzz_unterwelt.css` | 3 KB |
| 13 | `zzzz_ux.css` | 1 KB |
| 14 | `zzzz_vermaechtnis.css` | 3 KB |
| 15 | `zzzzz_handy.css` | 4 KB |
| 16 | `zzzzz_vollbild.css` | 26 KB |
| 17 | `zzzzzz_klick2.css` | 1 KB |
| 18 | `zzzzzzz_karrieren.css` | 1 KB |
| 19 | `zzzzzzzz_spielstaende.css` | 1 KB |
| 20 | `zzzzzzzzz_alter.css` | 2 KB |
| 21 | `zzzzzzzzz_stadt_lebendig.css` | 1 KB |
| 22 | `zzzzzzzzzz_marke.css` | 2 KB |
| 23 | `zzzzzzzzzzz_start.css` | 4 KB |
| 24 | `zzzzzzzzzzzz_stadt_design.css` | 3 KB |

## Bauen und Testen

```
python3 build.py     # baut index.html, bricht bei Kollisionen/Syntaxfehlern ab
node tests/alle.js   # alle Tests (parallel; TEST_PARALLEL=1 = nacheinander)
```

Details zu den Tests stehen in `tests/README.md`.

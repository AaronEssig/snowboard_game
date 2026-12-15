# Shred Park v6.2: Übersicht

Stand: 15.12.2026. Branch `claude/retention-6.2`, aufgesetzt auf 6.1.1 (`4c9d643`).
Die Update-Notes für CrazyGames (Englisch) stehen in [update-v6.2.md](update-v6.2.md).

## Ergebnis in drei Sätzen

6.2 bringt 20 Verbesserungen, die an den drei Stellen ansetzen, an denen das Spiel Spieler verliert: im ersten Lauf, zwischen Lauf 1 und Lauf 2 und nach etwa zehn Läufen, wenn keine Belohnung mehr in Sicht war.
Dazu kommt, was CrazyGames für den Full Launch verlangt und bisher fehlte: Spielstand im Konto, gesperrter Bildschirm während Werbung, markierte Video-Knöpfe.
Server, Tagesstrecke und der Speicher-Schlüssel sind unverändert; kein bestehender Spielstand geht verloren. An der Punktewertung ändern sich genau zwei Kleinigkeiten, beide stehen unten unter "Für den Besitzer zu entscheiden".

## Ausgangslage

**Annahmen:** ein Entwickler, kein Budget, Browser (PC und Handy), Server (Cloudflare Worker) wird nicht neu ausgeliefert. Deshalb bleibt alles im Client und mit dem Server von 6.1 verträglich.

**Was auf CrazyGames zählt** (CrazyGames Docs, December 2026):

| Kennzahl | Bedeutung | Richtwert der Plattform |
|---|---|---|
| Durchschnittliche Spielzeit | Minuten pro Besuch | erfolgreiche Spiele: 10+ Minuten |
| Tag-1-Rückkehr | Anteil, der am nächsten Tag wiederkommt | Durchschnitt 6,7 %, stark 10–15 % |
| Gameplay Conversion | Besuche mit mindestens 1 Minute Spiel | Spitze 80 %+, Laden unter 10 s, Build unter 20 MB |
| Klickrate des Covers | seit 23.11.2026 vierte Kennzahl | – |

Der Basic Launch läuft mindestens 7 Tage und 500 Plays, ohne Werbung. Für den Full Launch muss der Fortschritt am Konto hängen.

**Eigene Zahlen** (Trichter vom 12./13.12., siehe update-v5.4.1.md und update-v5.3.md): etwa 77 % beenden den ersten Lauf, 37 % schaffen 3 Läufe, 9 % schaffen 10 Läufe, 13,8 % spielen länger als 10 Minuten. Der größte Abgang liegt zwischen Lauf 1 und Lauf 2.

**Beim Durchspielen aufgefallen** (PC, Handy hoch und quer): Im ersten Lauf erschienen Lenk-Hinweis, Ziele und Tutorial gleichzeitig. Die Ergebnis-Karte verschwieg Belohnungen und schob Knöpfe nach, sodass man daneben tippte. Nach Lauf 10 gab es kein nächstes Ziel. Missionen blieben wochenlang auf unerreichbaren Zielen stehen. Der Tagesbonus war nur in einem Unterfenster zu finden. Auf Querformat-Handys unter 700 px Breite war das Menü zerschossen. Während eine Werbung geladen wurde, lief das Spiel weiter.

## Die 20 Verbesserungen

Geordnet nach Wirkung im Verhältnis zum Aufwand. "Messen" nennt die Zahl, an der man die Wirkung sieht. Trichter-Namen (`run1`, `run2`, `t5` …) sind die Ereignisse der eigenen Statistik, die seit 6.1 je Version getrennt gezählt wird.

| # | Was geändert wurde | Warum (Problem → Wirkung) | Messen | Commits |
|---|---|---|---|---|
| 1 | **Erster Lauf: eins nach dem anderen.** Start-Tor erklärt nur das Lenken, erster Sprung nach etwa 4 s, Ziele erst nach der ersten Combo, Tutorial startet nicht mitten im Sturz, keine Pause am Start-Tor, Lauf 2 kündigt "2× XP" an. | Neue Spieler bekamen drei Dinge gleichzeitig erklärt und wussten nicht, was zu tun ist. Wer den ersten Lauf versteht, beendet ihn und zählt für die Gameplay Conversion. | `run1`/`play`, Gameplay Conversion | `df0cecf` `d6ef3f5` `48bac02` |
| 2 | **Ergebnis-Karte nennt jede Belohnung und zeigt immer das nächste Ziel.** Station, Level, Golden Run stehen dabei; "Ride again" mit "+10% flakes" statt "×1.1". | Zwischen Lauf 1 und 2 gehen die meisten. Die Karte ist der Moment der Entscheidung; ein sichtbares, nahes Ziel ("Finish run 2: +1,000 flakes") ist der Grund weiterzufahren. | `run2`/`run1` | `e3a256f` |
| 3 | **Werbung nach den Regeln.** Bildschirm gesperrt, solange eine Werbung angefragt ist oder läuft, und stumm, während sie läuft. Nie eine Werbepause beim automatischen Weiterfahren. Eine hängende Anfrage endet nach 15 s; startet das Video danach doch noch, hält die Fahrt an und die Belohnung wird nachgereicht. Banner nur, wenn es ganz ins Bild passt. | Das Spiel lief während der Werbe-Anfrage weiter; Eingaben gingen durch. Das ist ein Ablehnungsgrund in der Prüfung und kostet Läufe, sobald Werbung an ist. | Prüfung im QA-Tool; Läufe pro Sitzung nach Werbe-Start | `5648255` `9b26e84` `5ed591d` `7f219ce` `b244913` |
| 4 | **Spielstand im CrazyGames-Konto** (Data-Modul). Der Gast-Stand wandert beim Anmelden mit, Anmelden mitten im Spiel überschreibt das Konto nicht. Jeder Stand trägt eine Kennung: ein Konto-Stand wird nie von einem fremden Stand des Geräts ersetzt, und ein Konto, mit dem nie gefahren wurde, gilt als leer. Muss ein Stand einem Stand anderer Herkunft weichen, bleibt er auf dem Gerät liegen und kommt zurück, sobald die Plattform wieder seinen Stand liefert; auf dem Gerät wird kein Stand überschrieben, auch der Gast-Stand nicht. Wer sich mitten im Spiel anmeldet und das Spiel vor dem nächsten Menü schließt, findet die Läufe danach beim nächsten Start im Konto. | Voraussetzung für den Full Launch. Wer am Handy weiterspielen kann, was er am PC freigeschaltet hat, hat einen Grund wiederzukommen; ein gelöschter Browser-Speicher kostet keinen Spieler mehr. | Tag-1-Rückkehr, `back` | `904716a` `dd69fb6` `18bad93` `0f4045b` `2448731` `7cf5900` |
| 5 | **Belohnungs-Straße geht nach Lauf 10 weiter.** Jede 5. Abfahrt 5.000 Flocken, jede 10. eine Powder Crate, jede 30. eine Pro Crate. | Nach Lauf 10 stand auf der Karte kein nächstes Ziel mehr; genau dort endeten lange Sitzungen. | `run10`, `t15`, `t30` | `e3a256f` |
| 6 | **Tagesbonus sichtbar.** Knopf im Menü neben "New map in"; am ersten Tag "Come back tomorrow: daily bonus". | Der einzige feste Grund, morgen wiederzukommen, war versteckt. Neue Spieler erfuhren nie davon. | Tag-1-Rückkehr, `back` | `078c026` |
| 7 | **Missionen hängen nicht mehr fest.** Höchstens eine Könner-Mission gleichzeitig, Ziele gut 10 % über dem eigenen Rekord, "Go on fire" erst ab 10.000 Punkten Bestwert, nie dieselbe direkt wieder. | Alle drei Plätze konnten mit Zielen belegt sein, die ein Gelegenheitsspieler nie erreicht. Modellrechnung (4.000 gedachte Gelegenheitsspieler, je 150 Läufe): im Schnitt 14,0 statt 6,1 abgeschlossene Missionen; die längste Strecke ohne Abschluss fällt im Mittel (Median) von 103 auf 29 Läufe. | `run5`, `run10` | `e0461da` |
| 8 | **Faire Landungen.** Ein Flip oder Spin, der bis zur Landung nicht mehr fertig würde, wird nicht mehr gestartet; alles, was bisher gewertet wurde, zählt weiter. Pfeiltaste auf der Rampe zählt als Spin, klare Sturz-Texte. | Ein Sprung-Druck kurz vor der Landung war ein sicherer Sturz ohne erkennbaren Grund (Fenster etwa 95 ms, jetzt etwa ein Bild). Stürze, die man nicht versteht, beenden Sitzungen. | `run1`/`play`, `run3` | `d06a1be` `aeb735c` `6485851` |
| 9 | **Auf der Piste bleiben.** Der Pistenrand führt zurück statt in die Bäume, Lande-Schub wächst nicht mehr über die Sitzung, Pause bei Fensterwechsel, kein Rechtsklick-Menü. | Anfänger verloren den Lauf am Rand; nach vielen Läufen wurde das Tempo unkontrollierbar; ein Tab-Wechsel kostete den Lauf. | `run1`/`play`, `t15` | `d06a1be` `d26f07d` |
| 10 | **Ergebnis-Bildschirm ohne Fehlgriffe.** Leertaste und Enter fahren weiter (die Leertaste drückt einen mit Tab gewählten Knopf), gehaltene Tasten stoppen den Countdown nicht, starten aus dem Menü keinen Lauf und holen den Tagesbonus nicht ungesehen ab, Tippen zählt erst 0,45 s nach Erscheinen, automatisches Weiterfahren nur, wenn jemand gespielt hat. | Ein ruhender Daumen drückte "Menu" und beendete die Serie; am PC brauchte man die Maus. Jeder ungewollte Klick ist eine Chance weniger auf den nächsten Lauf. | `run2`/`run1`, `run3` | `27a033c` `772c9c0` `9b26e84` `5b2d0a3` `95d2cb3` `adaa1a9` |
| 11 | **Lauf-Ziele passen zur Tagesstrecke.** Kein XXL- oder Halfpipe-Ziel ohne passendes Hindernis. Das Grind-Ziel zählt Meter auf einem Rail (8 bis 16 m) statt Sekunden. Das Flugzeit-Ziel verlangt nie mehr, als der größte Kicker des Tages mit dem Leih-Board hergibt (höchstens 2,1 s). Tempo-Ziele liegen über dem Grundtempo des Boards. | Unerfüllbare Ziele wirken wie ein Fehler: "Grind 2.2 s" war auf keiner Strecke zu schaffen, "2.6 s air" an vielen Tagen nicht. | `run3`, `run5` | `6e0ac6a` `48bac02` `c968cb3` `6767fc8` |
| 12 | **Ergebnis-Karte passt in jedes Fenster.** Niedrige Fenster, kleine Handys hoch und quer, volle Karte, auch bei krummen Fenstergrößen (Anzeige auf 125 % gestellt) und in schmalen, niedrigen Fenstern mit Rang-Zeile (320×450); späte Zeilen verschieben die Knöpfe nicht mehr. | Auf 360×640 und 568×320 war "Ride again" oder "Menu" abgeschnitten, in Fenstern wie 1024×600 die volle Karte. Der CrazyGames-Rahmen ist oft niedriger als das Fenster. | `run2`/`run1` auf Handys | `73cfefc` `7f219ce` `c2c9c9d` `7abd275` `b070f27` |
| 13 | **Gerät vom SDK statt geraten.** Touch-Laptops und Chromebooks bekommen Tastatur-Hinweise und volle Grafik, Handys und Tablets Wisch-Hinweise. | Touch-Laptops bekamen Handy-Hinweise ("Swipe") und reduzierte Grafik. Falsche Anleitung im ersten Lauf. | `run1`/`play` | `f8e055b` |
| 14 | **Sichere Ränder vom SDK.** Notch und Leisten der CrazyGames-App verdecken nichts mehr. | In der App lagen Knöpfe unter der Leiste. | Sichtprüfung im QA-Tool | `6782ec4` |
| 15 | **Bestenliste öffnet auf "Today"** (früh am Tag mit fast leerer Liste auf "Week") und bleibt auf kleinen Handys sichtbar. | Seit 6.1 fahren alle dieselbe Tagesstrecke; die Tagesliste ist der faire, erreichbare Vergleich. "All time" zeigt Neulingen unerreichbare Zahlen. | `run3`, `back` | `c737f60` `c59df68` |
| 16 | **Lange Sitzungen bleiben flüssig.** Ghosts ließen Grafikspeicher wachsen; eine Server-Anfrage weniger pro Lauf; ein langsames Einreichen wird nicht mehr abgebrochen, die Karte wartet höchstens 8 s auf den Rang. | Nach vielen Läufen wurde das Spiel langsamer, genau bei den Spielern, die am längsten bleiben. | `t15`, `t30` | `c737f60` `e16ef5a` |
| 17 | **Auszahlungs- und Speicherfehler behoben.** Geschenk-Kiste ging beim Doppelklick verloren; Level-Belohnungen werden genau einmal gezahlt, auch nach abgebrochenem Lauf oder geschlossenem Tab; ein kurz vor dem Ziel abgebrochener Lauf zählt nicht mehr; Tages-Serie am Tag der Zeitumstellung; Music- und Ghosts-Schalter; Bestwert neuer Spieler. | Eine verlorene Belohnung ist für den, den es trifft, ein Grund aufzuhören. | Fehlerfrei in den Tests | `8c1e9a9` `74fb54b` `127fb28` `d26f07d` |
| 18 | **Video-Knöpfe markiert.** Video-Symbol auf "Double it" und "Claim x2". | Die Plattform verlangt, dass Belohnungs-Videos vor dem Klick erkennbar sind. | Prüfung im QA-Tool | `a7709a8` |
| 19 | **Menü auf kleinen Bildschirmen.** Unter 700 px Breite quer war das Menü zerschossen; auf kleinen Hochformat-Handys blieb der Bestenliste kein Platz. Dazu: Tagesbonus-Fenster auf flachen Handys, Leiste oben auf 320 bis 374 px Breite, Zahlen ab einer Million kurz (1.35M), Versionsnummer neben statt auf dem Banner. | Wer das Handy dreht, sah ein kaputtes Menü und konnte kaum starten. | `play`/`open` auf Handys | `c59df68` `c2c9c9d` `7abd275` `a6e6792` |
| 20 | **Ehrliche Texte und Store-Text.** Überall "flakes", Golden Run verspricht doppelte Flocken (nicht Punkte), "Longer runs" etwa 7 s; Store-Text, Anleitung und README beschreiben das Spiel, wie es ist. | Versprechen, die das Spiel nicht hält, kosten Vertrauen und können in der Prüfung auffallen. | Klickrate, Bewertung | `c467de0` `21500b7` |

### Wann zurücknehmen

Jede Verbesserung liegt in eigenen Commits und lässt sich einzeln mit `git revert <Commit>` zurücknehmen. Ausnahme ist Nummer 4: Der Spielstand im Konto darf nach dem Hochladen nicht mehr zurückgenommen werden (siehe unten "Nicht unter 6.2 zurückgehen").

Regel: Nach mindestens 500 Starts auf 6.2 (die Stichprobe, die CrazyGames für den Basic Launch ansetzt) die Trichter-Zahl aus der Spalte "Messen" mit 6.1 vergleichen.

- **Zurücknehmen**, wenn die Zahl mehr als 4 Prozentpunkte unter 6.1 liegt.
- **Nachbessern**, wenn sie innerhalb von ±4 Punkten liegt.
- **Ausbauen**, wenn sie mehr als 4 Punkte darüber liegt.

Die 4 Punkte sind eine Schätzung: etwa zwei Standardfehler bei 500 Starts und einem Anteil von 77 %. Die Nummern 3, 4, 14 und 18 sind Vorgaben der Plattform und werden nicht an Zahlen gemessen, sondern im QA-Tool geprüft.

## Geprüft

Alles wurde auf dem Endstand dieses Branches geprüft, im Browser (Chromium) mit nachgebautem CrazyGames-SDK. Der echte Server für Bestenliste und Statistik wurde dabei nie angesprochen.

| Was | Ergebnis |
|---|---|
| Automatische Spiel-Tests (20 Abläufe: Werbe-Sperre, Konto-Speicher, Anmelden, erster Lauf, Ergebnis-Karte, Missionen, Fahrgefühl, Ghosts, Bestenliste, Auszahlungen, Tasten) | 465 Prüfungen bestanden, keine Konsolenfehler. Eine Prüfung schlägt nur im Test-Browser fehl (Touch-Laptop ohne SDK lässt sich dort nicht nachstellen); mit SDK ist der Fall geprüft. |
| Fertiger CrazyGames-Build als neuer und als wiederkehrender Spieler: PC 1366×768, Handy hoch 390×844, Handy quer 667×375 | je 16 Prüfungen bestanden: Lauf 1 bis zur Karte, Spielstand im Data-Modul, SDK-Ereignisse in der richtigen Reihenfolge, Weiterfahren, Neuladen landet im Menü mit Spielstand; keine Konsolenfehler, keine Anfrage nach außen |
| Bestehende Spielstände | Stände aus 6.1.1 laden unverändert, fehlende neue Felder bekommen sichere Vorgabewerte; der Schlüssel `shred-park-v1` und die übrigen Einträge bleiben liegen. Der Abgleich Gerät/Konto ist im Browser mit 150 Prüfungen abgedeckt (Gast, Anmelden, Abmelden, Anmelden mitten im Spiel, zweites Gerät, zweites Konto, leeres Konto, Plattform antwortet nicht). Dazu das echte `save.ts` in nachgestellten Sitzungen: 74 eigene Fälle, 48.000 Zufallsverläufe in vier Lagen (normal, Umzug durch das SDK, Zeitüberschreitung, langsamer Start) ohne Regelverstoß, und die Zufallsläufe der Prüfer (1.500 Verläufe zu je 40 Schritten mit stets antwortender Plattform: 0 Verluste oder Verwechslungen, vorher 24). Das nachgebaute SDK folgt dem Text des SDK 3.8.2. |
| Fenstergrößen | Ergebnis-Karte in 6 Füllständen und Tagesbonus-Fenster in je 18 Größen von 320×568 bis 1920×1080: nichts abgeschnitten. Menü in 18 Größen, auch mit sechsstelligen Zahlen: nichts abgeschnitten oder überdeckt. Ergebnis-Karte mit Rang-Zeile, Video-Knopf und Bonus-Schild in 18 Größen von 320×450 bis 844×390: alles im Fenster (vorher in 24 von 36 Fällen nicht). Leiste oben im Menü mit Zahlen bis 123 Millionen in 11 Breiten von 320 bis 430 px: 1.319 von 1.321 Fällen ohne Überstand (Rest siehe unten). Tasten und Tagesbonus (gehaltene und kurz gedrückte Leertaste und Enter): 65 Prüfungen bestanden. |
| Vier Prüfrunden über den ganzen Code-Stand und die Korrekturen (unabhängige Prüfer, jeder Befund von einem zweiten Prüfer gegengeprüft) | 49 Befunde, davon 45 bestätigt (einige nur teilweise), 3 widerlegt, 1 offen. In der vierten Runde fiel ein Gegenprüfer aus; seine vier Befunde (Tasten, drei Layout-Fälle) wurden selbst nachgemessen. Alle bestätigten sind behoben oder stehen unten unter "Für den Besitzer zu entscheiden", "Grenzen beim Spielstand" oder "Kosmetisch bleibt". |
| Build-Größe (CrazyGames-Ordner) | 4,39 MB statt 4,37 MB (+23 kB, +0,5 %); Grenze der Plattform: 20 MB |
| Ladezeit bis zum Start-Tor (je 12 Messungen, Testmaschine ohne Grafikkarte) | Median 4,4 s, vorher 4,2 s, bei einer Streuung von 3,4 bis 5,8 s: kein messbarer Unterschied; Grenze der Plattform: 10 s |
| Bildzeit im Lauf (gleiche Maschine, gleiche Tagesstrecke) | nicht langsamer als 6.1.1 (im Mittel 316 bis 355 ms pro Bild gegenüber 352 bis 371 ms; die Maschine rechnet die Grafik ohne Grafikkarte, die absoluten Werte sagen nichts über echte Geräte) |

Nicht geprüft, weil hier nicht möglich: echte Handys, das echte CrazyGames-SDK im QA-Tool, der echte Server.

Kosmetisch bleibt:

- Bei 740×360 mit voller Bestenliste berührt die Versionsnummer den Rahmen der Liste (8 px; sie steht dort an derselben Stelle wie in 6.1.1).
- In schmalen Menü-Spalten (zum Beispiel 1024×600) steht der neue Tagesbonus-Knopf unter der Uhr statt daneben.
- Menü in Fenstern unter 480 px Breite und höchstens 520 px Höhe (320×450, geteilter Bildschirm): das Logo liegt über Bestwert und Level, die Bestenliste am Logo. Play und Ton bleiben bedienbar; so war es schon vor 6.2. Echte Handys quer (ab 568×320) sind nicht betroffen. Eine saubere Lösung wäre ein eigener Menü-Aufbau für diese Fenster.
- Auf 375 px Breite mit Bestwert über 400,000 und sechsstelligen Flocken ragt der Ton-Knopf bis 4 px über den Rand (vor 6.2 genauso; ab 1 Million stehen die Zahlen jetzt kurz da).

## Für den Besitzer zu entscheiden

Diese Punkte sind eingebaut, aber Geschmacksfragen. Jeder lässt sich mit einer Zeile ändern.

1. **Trick hinter der Ziellinie zählt.** Wer beim Überfahren der Ziellinie noch in der Luft ist und sauber landet, bekommt die Combo gutgeschrieben (bisher verfiel sie). Zurück: in `src/game.ts` die Zeile `else if (this.finished) this.bankCombo();` löschen.
2. **Pfeiltaste auf der Rampe zählt als Spin.** Links/Rechts kurz vor dem Absprung wird vorgemerkt und beim Abheben ausgeführt (bisher ging die Eingabe verloren). Zurück: in `src/input.ts` aus `if (this.air || this.ramp)` wieder `if (this.air)` machen.
3. **Das Tempo-Ziel bleibt das leichte Ziel.** Es liegt über dem Grundtempo des Boards, aber die erste große Landung reicht dafür. Eine echte Aufgabe bräuchte eine neue Regel (zum Beispiel "Tempo ohne Lande-Schub"); das wäre ein neues Ziel und kein Fehler-Fix.
4. **Späte Dreh-Eingaben: ein Rest von etwa einem Bild.** Eine Eingabe im letzten Bild vor der Landung kann noch stürzen (gemessen bei 60 Hz: 15 bis 20 ms; vorher etwa 95 ms). Ganz auf null geht es nur, wenn auch Eingaben abgelehnt werden, die bisher Punkte brachten; das wurde bewusst nicht gemacht.
5. **Werbung, die startet und nie endet:** Hängt eine Werbung nach ihrem Start, bleibt der Bildschirm gesperrt, bis die Plattform sie beendet. Eine eigene Zeitgrenze an dieser Stelle könnte eine laufende Werbung abschneiden; das SDK ist hier zuständig.

### Grenzen beim Spielstand

Bewusst so gelassen; auf dem Gerät geht dabei nichts verloren, aber nicht alles bleibt spielbar.

1. **Der Zwischenspeicher des SDK gilt pro Spiel, nicht pro Konto.** Spielen zwei Konten im selben Browser und scheitert beim zweiten das Laden bei der Plattform (Fehler oder keine Antwort in 10 s), liefert das SDK den zuletzt gespeicherten Stand des ersten Kontos. Hat das zweite Konto einen eigenen Stand, gilt das nur für diese eine Sitzung: beim nächsten Start ist sein Stand wieder da, die Läufe der Sitzung liegen geparkt auf dem Gerät. Hat es noch keinen, wird der fremde Stand zu seinem. Im Spiel lässt sich das nicht sicher erkennen: ein Vergleich mit den Konto-Kopien auf dem Gerät träfe auch ein umbenanntes Konto und schnitte es auf Dauer vom Abgleich ab. Lösbar mit der Konto-Kennung aus dem Anmelde-Nachweis oder bei CrazyGames (siehe "Noch offen").
2. **Zwei Zweige desselben Stands werden nicht zusammengeführt.** Wird ein Stand an zwei Stellen getrennt weitergespielt (etwa als Konto in einer Sitzung ohne Plattform und daneben als Gast), gewinnt beim nächsten Abgleich der weitere; der andere Zweig liegt geparkt auf dem Gerät.
3. **Läufe als Konto in einer Sitzung ohne Plattform** (erste Anmeldung auf dem Gerät, die Plattform antwortet nicht): Liefert die Plattform beim nächsten Start einen Stand anderer Herkunft, gilt der, und die Läufe dieser Sitzung liegen geparkt auf dem Gerät. Bis zur vierten Prüfrunde wurden sie in den Gast-Stand zurückgeschrieben; das überschrieb aber einen Gast-Stand, der inzwischen weitergespielt worden war, und ist deshalb entfernt.
4. **Anmeldung mitten im Spiel, Speicher der Plattform noch unverändert:** Der Konto-Stand wird erst beim nächsten Abgleich (nächstes Menü oder nächster Start) hochgeladen, damit er nicht im Speicher des Gastes landet.

### Nicht unter 6.2 zurückgehen

Ab 6.2 speichern angemeldete Spieler unter ihrem Kontonamen und im Konto. 6.1.1 kennt das nicht und würde bei diesen Spielern den alten Gast-Stand zeigen. Fehler deshalb mit 6.2.1 beheben, nicht mit einem Rückschritt.

## Bewusst weggelassen

Verworfen, weil es das Spiel überlädt, die gemeinsame Tagesstrecke oder die Wertung ändern würde oder einer Entscheidung aus 5.5 bis 6.1.1 widerspricht:

- **Wirtschaft neu skalieren, ON-FIRE-Schwelle senken:** würde Punkte und Bestenliste verschieben.
- **Abwechslung pro Lauf auf der Tagesstrecke, neues Strecken-Layout:** ändert die Strecke, die alle teilen, und den Strecken-Schlüssel des Servers.
- **Serie überlebt "Menu", Kisten über der Karte öffnen, Ziel-Übertrag in den nächsten Lauf, Rivalen-Anzeige, Missions-Tausch-Knopf:** mehr Anzeigen auf einer Karte, die in 5.5 bewusst verkleinert wurde.
- **CrazyGames-Bestenliste:** nur auf Einladung; die eigene bleibt.
- **Anmelde-Aufforderung im Spiel:** stört im Basic Launch mehr, als sie bringt.
- **Banner nach der Wartezeit neu anfragen, `setGameContext`, `reportGameCompletedPercentage`:** kein belegter Nutzen für dieses Spiel.
- **Paralleles Laden, Zeitgrenze für den SDK-Start, Musik später laden:** Ladezeit liegt weit unter 10 s; das Risiko wäre größer als der Gewinn.
- **Größere Tippflächen überall, Kachel-Beschriftungen, Qualitäts-Automatik, WebGL-Kontextverlust abfangen:** sinnvoll, aber ohne Messung auf echten Geräten nicht gut zu machen.
- **Läufe ohne Eingabe schlechter bezahlen, Tages-Serie hart zurücksetzen, "Open 1 more" bei Kisten:** bestraft oder drängt, ohne Spieler zu halten.
- **" ×2" neben den Punkten im Golden Run:** bleibt, wie es ist (Entscheidung aus 5.4).

## Noch offen

Nicht im Code zu lösen:

1. **ZIP bauen und hochladen.** Das ZIP im Repo (`release/crazygames/shred-park-crazygames.zip`) ist noch von 5.3.1 und wurde seitdem nicht mehr mitcommittet; das bleibt so. Für den Upload wie in der [Anleitung](ANLEITUNG.md): `npm run build:crazygames`, dann den Inhalt von `dist-crazygames/` zippen.
2. **Developer Portal: Progress Save auf "Data Module" stellen.** Ohne das speichert das Spiel weiter nur im Browser.
3. **Im QA-Tool von CrazyGames prüfen:** Anmelden mitten im Spiel (und ob die Seite dabei neu lädt), Werbepause und Belohnungs-Video, Banner. Hier lief alles nur gegen ein nachgebautes SDK, das nach dem Text des SDK 3.8.2 gebaut ist.
4. **Einmaliger Neustart des Basic Launch:** nur in den ersten 7 Tagen möglich, also etwa bis 18.12.2026 (Schätzung aus dem Startdatum 11.12.). Mit 6.2 ändern sich erster Lauf und Karte deutlich; ein Neustart würde die Kennzahlen sauber auf dieser Version messen.
5. **Cover und Vorschau-Video erneuern:** die Klickrate ist seit 23.11.2026 eine eigene Kennzahl.
6. **Beim Support nach den Tags "Mobile" und "Christmas" fragen.**
7. **Echte Geräte:** Daumen-Schutz auf der Ergebnis-Karte und die Querformat-Menüs wurden nur im nachgestellten Handy geprüft.
8. **Statistik:** Der Trichter misst weder "60 Sekunden gespielt" noch genaue Tag-1- und Tag-7-Rückkehr. Dafür müsste der Server neu ausgeliefert werden. Bis dahin gelten die Zahlen aus dem CrazyGames-Dashboard.
9. **Server:** `CG_GAME_ID` im Worker setzen; ein Datenschutz-Satz für den eigenen Server fehlt.
10. **Exklusivität:** klären, ob der zweite Web-Build (`dist/`) neben CrazyGames online bleiben darf.
11. **CrazyGames melden:** Der Zwischenspeicher des Data-Moduls (`SDK_DATA_CLOUD_CACHE_<gameId>`) gilt pro Spiel, nicht pro Konto, und wird nach einem fehlgeschlagenen Laden auch einem anderen Konto ausgeliefert (siehe "Grenzen beim Spielstand", Punkt 1).

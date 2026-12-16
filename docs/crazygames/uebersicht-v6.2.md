# Shred Park v6.2: Übersicht

Stand: 16.12.2026, nach dem Spieltest des Besitzers. Branch `claude/retention-6.2`, aufgesetzt auf 6.1.1 (`4c9d643`).
Die Update-Notes für CrazyGames (Englisch) stehen in [update-v6.2.md](update-v6.2.md).

## Ergebnis in drei Sätzen

6.2 bringt Spielstand im Konto, Ghosts mit Platz in der Tagesliste, eine Belohnungs-Straße ohne Ende, eine Ergebnis-Karte, die jede Belohnung nennt, und viele Fehler-Fixes, und es fährt sich genau wie 6.1.1.
Die erste Fassung von 6.2 hatte das Fahren leichter gemacht ("Faire Landungen"); das ist vollständig zurückgenommen, Bots fahren jetzt mit denselben Stürzen, Tricks und Trick-Punkten wie in 6.1.1.
Countdown, Werbepause, Ghosts und Tagesstrecke laufen wie in 6.1.1; ein offener Tab ohne Spieler bekommt nicht mehr als in 6.1.1.

## Überarbeitung nach dem Spieltest (16.12.2026)

Der Besitzer hat die erste Fassung von 6.2 gespielt und mit Bots verglichen: Ein Bot, der nur Flips spammt, stürzte in 6.1.1 etwa 30-mal pro Minute und holte kaum Punkte, in 6.2 etwa 4-mal und über 30.000 Punkte in drei Läufen. Ursache war die Verbesserung "Faire Landungen". Daraufhin wurde jede Änderung an Tricks, Landung, Rampe, Ziellinie und Pistenrand geprüft.

### Zurückgenommen (wieder wie 6.1.1)

| Was | Warum es weg ist |
|---|---|
| Späte Flip- oder Spin-Eingaben wurden nicht mehr gestartet (statt zu stürzen) | Das war der Kern des Problems: Spammen hatte kein Risiko mehr. Eine späte Eingabe stürzt wieder. |
| Sprung-Druck kurz vor der Landung wurde nach der Landung ausgeführt | nahm späten Eingaben das Risiko |
| Pfeiltaste auf der Rampe wurde beim Absprung zum Spin | Spin ohne Timing |
| Lenk-Dämpfung auf der Rampe | machte den Absprung gerader, als ihn der Spieler fährt |
| Pistenrand führte zurück | Wer nur eine Taste hält, landet in 6.1.1 in den Bäumen und kommt kaum voran (Bots: über 500 s pro Lauf). In der ersten 6.2 fuhr derselbe Bot in 50 s ohne Sturz ins Ziel. |
| Lande-Schub ohne Aufbau über die Sitzung | veränderte das Tempo gegenüber 6.1.1; ob das leichter oder schwerer macht, war nicht sicher zu sagen, deshalb wieder wie 6.1.1 |
| Grind-Ziel in Metern, Flugzeit-Ziel gedeckelt | neue Zielwerte, die anders schwer waren als 6.1.1 |
| Kein Countdown nach einem Lauf ohne Eingabe, keine Werbepause beim automatischen Weiterfahren | Der Countdown "führt" seit 6.1.1 in den nächsten Lauf; Lauf 10 und Spielzeit hängen daran. Wieder wie 6.1.1. |

Geblieben sind nur die Sturz-Texte "Flip not finished" und "Spin not finished" (statt "Over-rotated" und "Too late!") und der Timing-Tipp höchstens einmal pro Sitzung. Dateien `src/input.ts` und `src/rider/physics.ts` sind identisch mit 6.1.1, `src/rider/tricks.ts` unterscheidet sich nur in den zwei Texten.

### Neu oder geändert

1. **Ghosts mit Platz.** Das Namensschild jedes Ghosts zeigt links den Platz in der heutigen Tagesliste (#1 gold, #2 silber, #3 bronze, danach weiß). Lesbar auf PC (1366×768) und Handy hoch und quer (390×844, 844×390): das Schild wird breiter, der Name bleibt so groß wie in 6.1.1. Wer nicht in den Top 10 steht, bekommt eine Schätzung ab Platz 11. Die Ghosts laden wie in 6.1.1 (höchstens alle 3 Minuten); der Platz kommt aus derselben Tagesliste wie im Menü.
2. **Über Play nur "New map in".** Der Tagesbonus-Knopf erscheint nur, wenn es wirklich etwas abzuholen gibt ("Daily bonus: Claim", auf kleinen Bildschirmen nur "Claim"). Kein "Come back tomorrow", kein "Tomorrow: …" mehr. Geprüft in 18 Fenstergrößen von 320×568 bis 1920×1080 mit und ohne Bonus: "New map in" ist überall sichtbar, sonst steht nichts über Play.
3. **Offener Tab ohne Spieler bekommt nicht mehr als in 6.1.1.** Ein Lauf ganz ohne Eingabe läuft wie in 6.1.1 durch, und der Countdown startet den nächsten. In der ersten Fassung von 6.2 holte so ein Tab aber mehr ab als in 6.1.1: Ziele, die sich von selbst erfüllen, kamen häufiger (bis zu 29 % mehr Ziel-Punkte), und die neue Belohnungs-Straße zahlte alle 5 Läufe 5.000 Flocken und Kisten. Jetzt werden unmögliche Ziele gegen ein Trick-Ziel getauscht (statt wegzufallen), und ein Lauf ohne Eingabe schiebt die Straße nach Lauf 10 nicht weiter.

### Bots gegen 6.1.1

14 Bots, jeder auf 4 Tagesstrecken, mit dem Leih-Board und mit Board 5, je 3 Läufe hintereinander ab Lauf 20 (Spielstand mit 12 geschafften Zielen). Bilder werden von Hand mit 1/60 s weitergeschaltet, der Zufall ist in beiden Fassungen gleich gesetzt. Werte je Zelle: Leih-Board / Board 5. "Punkte" sind Lauf- und Ziel-Punkte, also das, was in die Bestenliste geht. "6.2 (gepusht)" ist die erste Fassung vom 15.12. (`d8c3bd2`).

| Bot | Stürze/min 6.1.1 | 6.2 (gepusht) | 6.2 jetzt | Punkte/Lauf 6.1.1 | 6.2 (gepusht) | 6.2 jetzt |
|---|---|---|---|---|---|---|
| nichts tun | 0,0 / 0,0 | 0,1 / 0,0 | 0,0 / 0,0 | 655 / 773 | 740 / 887 | 796 / 857 |
| ↑ halten | 0,1 / 0,0 | 0,0 / 0,0 | 0,1 / 0,0 | 776 / 752 | 903 / 861 | 818 / 823 |
| → halten | 0,3 / 0,8 | 0,0 / 0,0 | 0,3 / 0,8 | 72 / 263 | 396 / 338 | 72 / 96 |
| ← und ↑ halten | 0,2 / 0,5 | 0,0 / 0,0 | 0,2 / 0,5 | 97 / 246 | 418 / 306 | 97 / 121 |
| nur lenken | 2,6 / 3,2 | 1,4 / 1,4 | 2,6 / 3,2 | 1.480 / 804 | 2.331 / 1.849 | 1.396 / 763 |
| Flip alle 0,1 s | 31,2 / 26,8 | 4,9 / 7,4 | 31,2 / 26,8 | 306 / 227 | 9.208 / 17.922 | 239 / 131 |
| Flip alle 0,2 s | 28,8 / 25,8 | 5,0 / 6,9 | 28,8 / 25,8 | 218 / 277 | 10.604 / 13.264 | 231 / 238 |
| Flip alle 0,35 s | 13,8 / 10,3 | 3,7 / 4,4 | 13,8 / 10,3 | 1.880 / 4.620 | 5.437 / 6.224 | 1.990 / 4.825 |
| Spin alle 0,2 s | 3,8 / 3,5 | 0,6 / 0,6 | 3,8 / 3,5 | 690 / 844 | 2.857 / 4.061 | 623 / 903 |
| alle Tasten wild, 0,12 s | 23,0 / 16,2 | 5,7 / 7,0 | 23,0 / 16,2 | 1.802 / 7.119 | 29.763 / 29.023 | 1.558 / 7.373 |
| Wisch-Flip alle 0,2 s | 28,8 / 25,8 | 5,0 / 6,9 | 28,8 / 25,8 | 218 / 235 | 10.721 / 13.373 | 231 / 238 |
| wild wischen, 0,15 s | 20,1 / 11,3 | 5,8 / 4,9 | 20,1 / 11,3 | 2.979 / 9.527 | 24.840 / 27.169 | 3.343 / 9.750 |
| Trick zu spät | 1,2 / 0,6 | 0,3 / 0,1 | 1,2 / 0,6 | 2.104 / 2.017 | 2.664 / 2.480 | 2.062 / 2.059 |
| gut getimt | 0,0 / 0,0 | 0,0 / 0,0 | 0,0 / 0,0 | 3.308 / 3.793 | 3.299 / 3.208 | 3.404 / 3.982 |

- **Stürze pro Minute sind in allen 28 Fällen gleich wie in 6.1.1,** ebenso Zahl der Tricks, Trick-Punkte, Laufzeit und Höchsttempo. Über alle 336 Läufe: Trick-Punkte 1.741 pro Lauf (6.1.1: 1.741), Tricks 5,0 (5,0), Ziel-Punkte 254 (251). Die erste 6.2 lag bei 6.960 Trick-Punkten und 547 Ziel-Punkten.
- **Spammen lohnt sich nicht mehr:** Flip-Spam alle 0,1 s holt 239 / 131 Punkte pro Lauf (6.1.1: 306 / 227, erste 6.2: 9.208 / 17.922). Wo wilde Eingaben mehr holen als der einfache "gut getimt"-Bot (vor allem mit Board 5), tun sie das in 6.1.1 genauso; diese Zahlen haben sich nicht verändert. Zum Vergleich: der beste echte Lauf am 16.12. hatte 148.170 Punkte.
- **Taste halten** endet wie in 6.1.1 in den Bäumen (Läufe über 500 s); in der ersten 6.2 kam derselbe Bot in 50 s ohne Sturz ins Ziel.
- **Nichts tun:** Die kleinen Abweichungen der Punkte kommen aus der Ziehung der Lauf-Ziele, nicht aus dem Fahren. Nachgemessen mit 64 Tagesstrecken (192 Läufe je Fassung, Leih-Board): Lauf-Punkte ohne Ziele 435 in beiden Fassungen; Ziel-Punkte 349 (6.1.1) und 410 (6.2), weil "ohne Sturz ins Ziel" und das Tempo-Ziel in der 6.1.1-Stichprobe zufällig seltener gezogen wurden (35 und 37 Mal statt der erwarteten 42; in 6.2 42 und 44 Mal). Mit dem echten Code beider Fassungen 100.000-mal gezogen, kommen beide Ziele gleich oft: 22,0 % und 21,8 %.
- Die Sturzzahl des Besitzers für 6.1.1 (Flip alle 6 Bilder: 30,8 pro Minute) passt zu dieser Messung (Flip alle 0,1 s, also alle 6 Bilder: 31,2).

### Prüfung gegen die Systeme, die 6.1.1 tragen

Grundlage: Statistik des Besitzers vom 16.12. (eigener Trichter und CrazyGames-Dashboard). 6.1.1 allein: Lauf 1 84 %, Lauf 2 55 %, Lauf 3 42 %, Lauf 10 13 %, über 15 Minuten 8 %. Am 16.12., dem ersten Tag ganz mit 6.1.1 (Stand 11 Uhr UTC, 131 Geräte): Lauf 3 45 %, Lauf 10 15 %, über 15 Minuten 10 %, alle drei über allen Vortagen (Lauf 10 vorher 8–11 %, über 15 Minuten 5–6 %). Schwächste Zahl auf CrazyGames: wiederkehrende Spieler 7,3 % ("Bottom 20 %", Grenze etwa 13 %).

| System | Was 6.2 daran ändert | Risiko |
|---|---|---|
| Tagesstrecke | nichts: Seed, Länge, Strecken-Schlüssel des Servers gleich | keins |
| Ghosts | Platz auf dem Schild; Laden, Anzahl, Ausblenden im ersten Lauf wie 6.1.1; Grafikspeicher wächst nicht mehr | gering: Schild breiter, aber nur so groß wie nötig |
| Countdown "New map in" | steht allein über Play; der Tagesbonus-Knopf kommt nur dazu, wenn er abholbar ist | keins |
| Countdown auf der Ergebnis-Karte | wie 6.1.1 nach jedem Lauf, auch ohne Eingabe; gehaltene Tasten stoppen ihn nicht | keins |
| Werbepause | wie 6.1.1 (ab Lauf 6, höchstens jeder zweite Lauf, auch über den Countdown); neu nur die Sperre während der Werbung und keine Pause direkt nach einem Belohnungs-Video | gering |
| Lauf 1 → Lauf 2 (größter Abgang, 84 % → 55 %) | Ergebnis-Karte nennt jede Belohnung und das nächste Ziel; erster Lauf erklärt eins nach dem anderen | Das sind die gewollten Verbesserungen. Lauf 1 liegt in 6.1.1 schon bei 84 %: nach 500 Starts auf 6.2 vergleichen; liegt Lauf 1 mehr als 4 Punkte darunter, den ersten Lauf (`df0cecf`, `48bac02`) zurücknehmen. |
| Lauf 10, Spielzeit über 15 Minuten | Belohnungs-Straße nach Lauf 10; Fahrgefühl, Countdown und Werbung wie 6.1.1 | Die Straße zahlt nur für gefahrene Läufe; der Trichter zählt Läufe ohne Eingabe weiter mit (wie 6.1.1), die Zahlen bleiben vergleichbar. |
| Spielstand | Konto-Speicher; der Schlüssel `shred-park-v1` und alle alten Einträge bleiben; neue Felder `lvlPaid`, `roadIdle` mit sicheren Vorgaben | gering, mit 150 Browser-Prüfungen und 48.000 Zufallsverläufen abgedeckt |

### Für den Besitzer zu entscheiden

1. **Offener Tab fährt endlos weiter** (wie in 6.1.1). Er zählt im Trichter als Lauf 10 und als lange Spielzeit, und alle 4 Läufe bringt er einen Golden Run. Geändert habe ich das nicht, weil die Zahlen von 6.1.1 so entstanden sind und vergleichbar bleiben sollen. Wer es ändern will: den Countdown nach zwei Läufen ohne Eingabe anhalten (eine Zeile); dann sinken Lauf 10 und Spielzeit in der eigenen Statistik etwas, ohne dass echte Spieler weniger spielen.
2. **Werbepause über den Countdown** (wie 6.1.1): Auch ein Lauf, den der Countdown gestartet hat, kann mit einer Werbung beginnen, wenn niemand vor dem Bildschirm sitzt. Das bringt Werbung ohne Zuschauer; ob CrazyGames das so will, im QA-Tool klären.
3. **Trick hinter der Ziellinie zählt.** Wer beim Überfahren der Ziellinie noch in der Luft ist und sauber landet, bekommt die Combo gutgeschrieben (in 6.1.1 zeigte die Anzeige sie, die Wertung verlor sie). Das ändert die Wertung um höchstens einen Trick pro Lauf. Zurück: in `src/game.ts` die Zeile `else if (this.finished) this.bankCombo();` löschen.
4. **Das Tempo-Ziel bleibt das leichte Ziel** (wie in 6.1.1). Es liegt jetzt über dem Grundtempo des Boards, aber die erste große Landung reicht dafür. Eine echte Aufgabe bräuchte eine neue Regel (zum Beispiel "Tempo ohne Lande-Schub"); das wäre ein neues Ziel und kein Fehler-Fix.
5. **Werbung, die startet und nie endet:** Hängt eine Werbung nach ihrem Start, bleibt der Bildschirm gesperrt, bis die Plattform sie beendet. Eine eigene Zeitgrenze an dieser Stelle könnte eine laufende Werbung abschneiden; das SDK ist hier zuständig.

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

**Eigene Zahlen** (Statistik des Besitzers vom 16.12.2026, neue Geräte): 6.1.1 allein: Lauf 1 84 %, Lauf 2 55 %, Lauf 3 42 %, Lauf 5 28 %, Lauf 10 13 %, über 15 Minuten 8 %. Vor 6.1 (11.–15.12.): Lauf 3 34–37 %, Lauf 10 8–11 %, über 15 Minuten 5–6 %. Der größte Abgang liegt zwischen Lauf 1 und Lauf 2. CrazyGames-Dashboard (15.12.): Spielzeit 5:24 min und Gameplay Conversion 66,1 % im Mittelfeld, wiederkehrende Spieler 7,3 % im untersten Fünftel (Grenze etwa 13 %), Ladezeit 2,3 s. Bei etwa 300 Geräten pro Tag sind Unterschiede unter 4–5 Prozentpunkten Zufall.

**Beim Durchspielen aufgefallen** (PC, Handy hoch und quer): Im ersten Lauf erschienen Lenk-Hinweis, Ziele und Tutorial gleichzeitig. Die Ergebnis-Karte verschwieg Belohnungen und schob Knöpfe nach, sodass man daneben tippte. Nach Lauf 10 gab es kein nächstes Ziel. Missionen blieben wochenlang auf unerreichbaren Zielen stehen. Der Tagesbonus war nur in einem Unterfenster zu finden. Auf Querformat-Handys unter 700 px Breite war das Menü zerschossen. Während eine Werbung geladen wurde, lief das Spiel weiter.

## Die 20 Verbesserungen

Geordnet nach Wirkung im Verhältnis zum Aufwand. "Messen" nennt die Zahl, an der man die Wirkung sieht. Trichter-Namen (`run1`, `run2`, `t5` …) sind die Ereignisse der eigenen Statistik, die seit 6.1 je Version getrennt gezählt wird.

| # | Was geändert wurde | Warum (Problem → Wirkung) | Messen | Commits |
|---|---|---|---|---|
| 1 | **Erster Lauf: eins nach dem anderen.** Start-Tor erklärt nur das Lenken, erster Sprung nach etwa 4 s, Ziele erst nach der ersten Combo, Tutorial startet nicht mitten im Sturz, keine Pause am Start-Tor, Lauf 2 kündigt "2× XP" an. | Neue Spieler bekamen drei Dinge gleichzeitig erklärt und wussten nicht, was zu tun ist. Wer den ersten Lauf versteht, beendet ihn und zählt für die Gameplay Conversion. | `run1`/`play`, Gameplay Conversion | `df0cecf` `d6ef3f5` `48bac02` |
| 2 | **Ergebnis-Karte nennt jede Belohnung und zeigt immer das nächste Ziel.** Station, Level, Golden Run stehen dabei; "Ride again" mit "+10% flakes" statt "×1.1". | Zwischen Lauf 1 und 2 gehen die meisten. Die Karte ist der Moment der Entscheidung; ein sichtbares, nahes Ziel ("Finish run 2: +1,000 flakes") ist der Grund weiterzufahren. | `run2`/`run1` | `e3a256f` |
| 3 | **Werbung nach den Regeln.** Bildschirm gesperrt, solange eine Werbung angefragt ist oder läuft, und stumm, während sie läuft. Takt wie 6.1.1 (ab Lauf 6, höchstens jeder zweite Lauf, auch über den Countdown), aber keine Werbepause direkt nach einem Belohnungs-Video. Eine hängende Anfrage endet nach 15 s; startet das Video danach doch noch, hält die Fahrt an und die Belohnung wird nachgereicht. Banner nur, wenn es ganz ins Bild passt. | Das Spiel lief während der Werbe-Anfrage weiter; Eingaben gingen durch. Das ist ein Ablehnungsgrund in der Prüfung und kostet Läufe, sobald Werbung an ist. | Prüfung im QA-Tool; Läufe pro Sitzung nach Werbe-Start | `5648255` `5ed591d` `7f219ce` `b244913` `13ac352` |
| 4 | **Spielstand im CrazyGames-Konto** (Data-Modul). Der Gast-Stand wandert beim Anmelden mit, Anmelden mitten im Spiel überschreibt das Konto nicht. Jeder Stand trägt eine Kennung: ein Konto-Stand wird nie von einem fremden Stand des Geräts ersetzt, und ein Konto, mit dem nie gefahren wurde, gilt als leer. Muss ein Stand einem Stand anderer Herkunft weichen, bleibt er auf dem Gerät liegen und kommt zurück, sobald die Plattform wieder seinen Stand liefert; auf dem Gerät wird kein Stand überschrieben, auch der Gast-Stand nicht. Wer sich mitten im Spiel anmeldet und das Spiel vor dem nächsten Menü schließt, findet die Läufe danach beim nächsten Start im Konto. | Voraussetzung für den Full Launch. Wer am Handy weiterspielen kann, was er am PC freigeschaltet hat, hat einen Grund wiederzukommen; ein gelöschter Browser-Speicher kostet keinen Spieler mehr. | Tag-1-Rückkehr, `back` | `904716a` `dd69fb6` `18bad93` `0f4045b` `2448731` `7cf5900` |
| 5 | **Belohnungs-Straße geht nach Lauf 10 weiter.** Jede 5. Abfahrt 5.000 Flocken, jede 10. eine Powder Crate, jede 30. eine Pro Crate. Läufe ganz ohne Eingabe schieben sie nicht weiter. | Nach Lauf 10 stand auf der Karte kein nächstes Ziel mehr; genau dort endeten lange Sitzungen. | `run10`, `t15`, `t30` | `e3a256f` `ecf9a02` |
| 6 | **Tagesbonus mit einem Tipp.** Ist der Bonus abholbar, steht neben "New map in" ein Knopf "Daily bonus: Claim"; sonst steht über Play nur "New map in". | Der Bonus war nur in einem Unterfenster zu holen. Über Play soll nur der Countdown stehen, der seit 6.1.1 wirkt. | Tag-1-Rückkehr, `back` | `078c026` `8951010` |
| 7 | **Missionen hängen nicht mehr fest.** Höchstens eine Könner-Mission gleichzeitig, Ziele gut 10 % über dem eigenen Rekord, "Go on fire" erst ab 10.000 Punkten Bestwert, nie dieselbe direkt wieder. | Alle drei Plätze konnten mit Zielen belegt sein, die ein Gelegenheitsspieler nie erreicht. Modellrechnung (4.000 gedachte Gelegenheitsspieler, je 150 Läufe): im Schnitt 14,0 statt 6,1 abgeschlossene Missionen; die längste Strecke ohne Abschluss fällt im Mittel (Median) von 103 auf 29 Läufe. | `run5`, `run10` | `e0461da` |
| 8 | **Ghosts zeigen ihren Platz.** Auf dem Namensschild steht der Platz in der heutigen Tagesliste (#1 gold, #2 silber, #3 bronze). | Seit 6.1.1 tragen die Ghosts das Spiel; mit Platz weiß man, gegen wen man fährt und wie weit es nach oben ist. | `run3`, `run10`, `t15` | `146821a` |
| 9 | **Pause bei Fensterwechsel.** Die Fahrt hält an, wenn man den Tab oder das Fenster wechselt; P pausiert am PC; kein Rechtsklick-Menü während der Fahrt. Fahrgefühl, Pistenrand und Lande-Schub sind wie in 6.1.1 (siehe "Überarbeitung"). | Ein Tab-Wechsel kostete den Lauf. | `run3` | `d06a1be` `25fbe15` |
| 10 | **Ergebnis-Bildschirm ohne Fehlgriffe.** Leertaste und Enter fahren weiter (die Leertaste drückt einen mit Tab gewählten Knopf), gehaltene Tasten stoppen den Countdown nicht, starten aus dem Menü keinen Lauf und holen den Tagesbonus nicht ungesehen ab, Tippen zählt erst 0,45 s nach Erscheinen. Der Countdown fährt wie in 6.1.1 nach jedem Lauf weiter. | Ein ruhender Daumen drückte "Menu" und beendete die Serie; am PC brauchte man die Maus. Jeder ungewollte Klick ist eine Chance weniger auf den nächsten Lauf. | `run2`/`run1`, `run3` | `27a033c` `772c9c0` `5b2d0a3` `95d2cb3` `adaa1a9` `13ac352` |
| 11 | **Lauf-Ziele passen zur Tagesstrecke.** Ein Ziel, das die Strecke heute nicht hergibt (Halfpipe oder XXL fehlen, Grind-Dauer ab Stufe 1), wird gegen ein Trick-Ziel getauscht. Tempo-Ziele liegen über dem Grundtempo des Boards. Sonst Ziele und Werte wie 6.1.1. | Unerfüllbare Ziele wirken wie ein Fehler. Getauscht wird gegen Ziele, die Können verlangen, damit ein offener Tab nicht mehr bekommt als in 6.1.1. | `run3`, `run5` | `6e0ac6a` `48bac02` `25fbe15` `ecf9a02` |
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
| Automatische Spiel-Tests auf dem Endstand (23 Abläufe: Werbe-Sperre und Werbetakt, Konto-Speicher, Anmelden, erster Lauf, Ergebnis-Karte, Tagesbonus, Missionen, Lauf-Ziele auf 400 Tagesstrecken, Ghosts mit Platz, Bestenliste, Auszahlungen, Belohnungs-Straße, Tasten) | 467 Prüfungen bestanden, keine Konsolenfehler. Eine Prüfung schlägt nur im Test-Browser fehl (Touch-Laptop ohne SDK lässt sich dort nicht nachstellen); mit SDK ist der Fall geprüft. Herausgenommen sind die Prüfungen, die genau das zurückgenommene Fahrgefühl und die alten Zielwerte prüften; an ihre Stelle tritt der Bot-Vergleich oben. Nach dem Ziel kommt der Fahrer am Pistenrand mit gehaltener Taste nicht ganz zum Stehen, genau wie in 6.1.1 (ohne Folgen für Wertung oder Ergebnis-Karte). |
| Fertiger CrazyGames-Build (Endstand 16.12., ohne Server-Adresse gebaut) als neuer und als wiederkehrender Spieler: PC 1366×768, Handy hoch 390×844, Handy quer 667×375 | je 16 Prüfungen bestanden, Start-Tor nach 2,3 bis 4,2 s: Lauf 1 bis zur Karte, Spielstand im Data-Modul, SDK-Ereignisse in der richtigen Reihenfolge, Weiterfahren, Neuladen landet im Menü mit Spielstand; keine Konsolenfehler, keine Anfrage nach außen |
| Bestehende Spielstände | Stände aus 6.1.1 laden unverändert, fehlende neue Felder bekommen sichere Vorgabewerte; der Schlüssel `shred-park-v1` und die übrigen Einträge bleiben liegen. Der Abgleich Gerät/Konto ist im Browser mit 150 Prüfungen abgedeckt (Gast, Anmelden, Abmelden, Anmelden mitten im Spiel, zweites Gerät, zweites Konto, leeres Konto, Plattform antwortet nicht). Dazu das echte `save.ts` in nachgestellten Sitzungen: 74 eigene Fälle, 48.000 Zufallsverläufe in vier Lagen (normal, Umzug durch das SDK, Zeitüberschreitung, langsamer Start) ohne Regelverstoß, und die Zufallsläufe der Prüfer (1.500 Verläufe zu je 40 Schritten mit stets antwortender Plattform: 0 Verluste oder Verwechslungen, vorher 24). Das nachgebaute SDK folgt dem Text des SDK 3.8.2. |
| Fenstergrößen | Ergebnis-Karte in 6 Füllständen und Tagesbonus-Fenster in je 18 Größen von 320×568 bis 1920×1080: nichts abgeschnitten. Menü in 18 Größen, je ohne Tagesbonus, mit abholbarem Bonus und nach dem Abholen, auch mit sechsstelligen Zahlen: nichts abgeschnitten oder überdeckt, "New map in" immer sichtbar, über Play sonst nur der Bonus-Knopf, wenn er abholbar ist. Ergebnis-Karte mit Rang-Zeile, Video-Knopf und Bonus-Schild in 18 Größen von 320×450 bis 844×390: alles im Fenster (vorher in 24 von 36 Fällen nicht). Leiste oben im Menü mit Zahlen bis 123 Millionen in 11 Breiten von 320 bis 430 px: 1.319 von 1.321 Fällen ohne Überstand (Rest siehe unten). Tasten und Tagesbonus (gehaltene und kurz gedrückte Leertaste und Enter): 65 Prüfungen bestanden. |
| Vier Prüfrunden über den ganzen Code-Stand und die Korrekturen (unabhängige Prüfer, jeder Befund von einem zweiten Prüfer gegengeprüft) | 49 Befunde, davon 45 bestätigt (einige nur teilweise), 3 widerlegt, 1 offen. In der vierten Runde fiel ein Gegenprüfer aus; seine vier Befunde (Tasten, drei Layout-Fälle) wurden selbst nachgemessen. Alle bestätigten sind behoben oder stehen unter "Für den Besitzer zu entscheiden" (oben), "Grenzen beim Spielstand" oder "Kosmetisch bleibt". Die Prüfrunden liefen auf der ersten Fassung vom 15.12.; die Überarbeitung vom 16.12. wurde mit dem Bot-Vergleich und den Tests oben geprüft. |
| Build-Größe (CrazyGames-Ordner) | 4,39 MB statt 4,37 MB (+25 kB, +0,6 %); Grenze der Plattform: 20 MB |
| Ladezeit bis zum Start-Tor (je 12 Messungen, Testmaschine ohne Grafikkarte) | Median 4,4 s, vorher 4,2 s, bei einer Streuung von 3,4 bis 5,8 s: kein messbarer Unterschied; Grenze der Plattform: 10 s |
| Bildzeit im Lauf (gleiche Maschine, gleiche Tagesstrecke) | nicht langsamer als 6.1.1 (im Mittel 316 bis 355 ms pro Bild gegenüber 352 bis 371 ms; die Maschine rechnet die Grafik ohne Grafikkarte, die absoluten Werte sagen nichts über echte Geräte) |

Nicht geprüft, weil hier nicht möglich: echte Handys, das echte CrazyGames-SDK im QA-Tool, der echte Server.

Kosmetisch bleibt:

- Bei 740×360 mit voller Bestenliste berührt die Versionsnummer den Rahmen der Liste (8 px; sie steht dort an derselben Stelle wie in 6.1.1).
- Ist der Tagesbonus abholbar, steht der Knopf auf 390×844, 1024×600 und 1100×640 in einer zweiten Zeile unter "New map in" (Platz ist da, nichts wird verdeckt).
- Menü in Fenstern unter 480 px Breite und höchstens 520 px Höhe (320×450, geteilter Bildschirm): das Logo liegt über Bestwert und Level, die Bestenliste am Logo. Play und Ton bleiben bedienbar; so war es schon vor 6.2. Echte Handys quer (ab 568×320) sind nicht betroffen. Eine saubere Lösung wäre ein eigener Menü-Aufbau für diese Fenster.
- Auf 375 px Breite mit Bestwert über 400,000 und sechsstelligen Flocken ragt der Ton-Knopf bis 4 px über den Rand (vor 6.2 genauso; ab 1 Million stehen die Zahlen jetzt kurz da).

## Spielstand: Grenzen und Regeln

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
- **Läufe ohne Eingabe schlechter bezahlen, Tages-Serie hart zurücksetzen, "Open 1 more" bei Kisten:** bestraft oder drängt, ohne Spieler zu halten. (Läufe ohne Eingabe bekommen alles, was sie in 6.1.1 bekamen; nur die neue Straße nach Lauf 10 wartet auf einen gefahrenen Lauf.)
- **" ×2" neben den Punkten im Golden Run:** bleibt, wie es ist (Entscheidung aus 5.4).

## Noch offen

Nicht im Code zu lösen:

1. **ZIP bauen und hochladen.** Das ZIP im Repo (`release/crazygames/shred-park-crazygames.zip`) ist noch von 5.3.1 und wurde seitdem nicht mehr mitcommittet; das bleibt so. Für den Upload wie in der [Anleitung](ANLEITUNG.md): `npm run build:crazygames`, dann den Inhalt von `dist-crazygames/` zippen.
2. **Developer Portal: Progress Save auf "Data Module" stellen.** Ohne das speichert das Spiel weiter nur im Browser.
3. **Im QA-Tool von CrazyGames prüfen:** Anmelden mitten im Spiel (und ob die Seite dabei neu lädt), Werbepause und Belohnungs-Video, Banner. Hier lief alles nur gegen ein nachgebautes SDK, das nach dem Text des SDK 3.8.2 gebaut ist.
4. **Einmaliger Neustart des Basic Launch:** nur in den ersten 7 Tagen möglich, laut Statistik des Besitzers bis etwa 17.12.2026. Die Zahlen seit 6.1.1 sind deutlich besser als die der Vortage, die Wertung von CrazyGames enthält aber noch die schwächeren Tage. Ein Neustart mit 6.2 würde nur noch die neue Fassung messen; dagegen spricht, dass 6.2 erst einen Tag auf echten Spielern laufen würde. Entscheidung des Besitzers.
5. **Cover und Vorschau-Video erneuern:** die Klickrate ist seit 23.11.2026 eine eigene Kennzahl.
6. **Beim Support nach den Tags "Mobile" und "Christmas" fragen.**
7. **Echte Geräte:** Daumen-Schutz auf der Ergebnis-Karte und die Querformat-Menüs wurden nur im nachgestellten Handy geprüft.
8. **Statistik:** Der Trichter misst weder "60 Sekunden gespielt" noch genaue Tag-1- und Tag-7-Rückkehr. Dafür müsste der Server neu ausgeliefert werden. Bis dahin gelten die Zahlen aus dem CrazyGames-Dashboard.
9. **Server:** `CG_GAME_ID` im Worker setzen; ein Datenschutz-Satz für den eigenen Server fehlt.
10. **Exklusivität:** klären, ob der zweite Web-Build (`dist/`) neben CrazyGames online bleiben darf.
11. **CrazyGames melden:** Der Zwischenspeicher des Data-Moduls (`SDK_DATA_CLOUD_CACHE_<gameId>`) gilt pro Spiel, nicht pro Konto, und wird nach einem fehlgeschlagenen Laden auch einem anderen Konto ausgeliefert (siehe "Grenzen beim Spielstand", Punkt 1).

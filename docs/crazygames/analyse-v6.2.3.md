# 6.2.3: Was 6.2 am ersten Lauf geändert hat, und was zurückkommt

Stand 17.12. mittags. Verglichen: 6.1.1 (`4c9d643`), 6.2.1 (`b448578`), 6.2.2 (`ee6b1c3`), 6.2.3 (dieser Branch). Gemessen lokal mit echtem Chromium, nachgebautem CrazyGames-SDK und leerem Speicher (neuer Spieler), ohne Zugriff auf den echten Bestenlisten-Server.

## Ergebnis in einem Absatz

Im Code von 6.2 und 6.2.1 gibt es **keinen** Unterschied, der allein 12 Prozentpunkte weniger beendete erste Läufe auf allen Geräten erklärt. Belegt ist: In 6.2.2 und 6.2.3 ist der erste Lauf eines neuen Spielers Bild für Bild gleich wie in 6.1.1 (Position, Punkte, Hinweise, Tutorial, Ziele, Trichter-Ereignisse). Übrig blieb nur das Schreiben ins CrazyGames-Konto während der Fahrt; 6.2.3 verschiebt es im ersten Lauf an die Ziellinie. Vermutet (nicht belegt) sind drei Ursachen: (1) iPhone-Ton in 6.2/6.2.1, (2) etwas, das CrazyGames wegen der Konto-Speicherung anders macht, (3) gar nichts im Spiel, sondern Tageszeit und Publikum der kurzen Messfenster. Was davon stimmt, zeigt der Trichter von 6.2.2 und 6.2.3 (Fragen unten).

## 1. Die Zahlen

| Anteil der Spieler mit "Play" | 6.1.1 (323) | 6.2 (169) | 6.2.1 (53, vormittags) |
|---|---|---|---|
| Lauf 1 fertig | 82 % | 70 % | 69 % |
| 2 Läufe | 55 % | 47 % | 45 % |
| 3 Läufe | 43 % | 34 % | 28 % |
| 10 Läufe | 12 % | 8 % | 9 % |

Abgeleitet (belegt aus den Zahlen):

- **Der Verlust liegt fast ganz zwischen "play" und "run1".** Von denen, die Lauf 1 beenden, fahren gleich viele einen zweiten: 67 % / 67 % / 65 %. Danach ist 6.2.1 schwächer (3 von 2: 78 / 72 / 62 %), aber bei 45 Spielern ist das Zufall möglich.
- **6.2 gegen 6.1.1 ist kein Zufall:** 12 Punkte bei rund 2,9 Standardfehlern. 6.2.1 allein: 13 Punkte, aber nur 1,9 Standardfehler (53 Spieler). Zusammen 6.2 + 6.2.1: 70 % bei 3,3 Standardfehlern.
- **6.2.1 hat den ersten Lauf fast ganz auf 6.1.1 zurückgesetzt und trotzdem 69 %.** Also sitzt die Ursache entweder in dem, was 6.2 und 6.2.1 gemeinsam haben und 6.1.1 nicht, oder außerhalb des Spiels.
- Wie viele Spieler mit "Play" eine neue Version braucht, verglichen mit den 323 von 6.1.1: Damit ein Rückgang von 82 % auf 70 % mit 80 % Sicherheit auffällt, rund 150. Mit 70 Spielern fällt er nur in jedem zweiten Fall auf. Ein kleinerer Rückgang auf 76 % ist gegen 6.1.1 kaum sicher zu erkennen (rund 370 Spieler für jeden zweiten Fall).

## 2. Was 6.2/6.2.1 im ersten Lauf noch anders machten als 6.1.1

Geprüft wurde der ganze Unterschied 6.1.1 → 6.2.1 (Code-Durchsicht mit 6 Prüfern und Gegenprüfung, dann Messung). Nur diese Punkte erreichen einen neuen Spieler vor der Ziellinie:

| Unterschied in 6.2/6.2.1 | erreicht Lauf 1 | Wirkung auf Menschen | Status |
|---|---|---|---|
| **Ton-Freigabe auch beim Loslassen des Fingers** (`pointerup`, `touchend`, `click`) | ja, alle Touch-Geräte | iPhone/iPad: in 6.1.1 bleibt Lauf 1 vermutlich stumm (ein Finger-Aufsetzen zählt bei Safari nicht als Freigabe). In 6.2/6.2.1 startet beim Loslassen von "Drop in" die Fahrmusik, auf iOS in voller Medien-Lautstärke (iOS ignoriert die Lautstärke des Elements), auch bei Stummschalter, und sie stoppt Musik oder Podcast des Spielers. Ein glaubhafter Grund, den Tab zu schließen, im Unterricht oder unterwegs. Android und PC: kein echter Unterschied. | Code belegt, Wirkung **vermutet**; kann nur einen Teil erklären (nur iOS) |
| **Konto-Speicher (Data-Modul) während der Fahrt** | ja, alle | 6.1.1 schreibt nie ins Data-Modul. 6.2.2 schreibt im ersten Lauf 6 bis 12 Mal (je `getItem` + `setItem`), im Ziel-Bild bis zu 6 Mal. Jeder Aufruf kostet lokal unter 1 ms (0,7 KB). Unbekannt ist, was CrazyGames damit macht: Das SDK schickt bei angemeldeten Spielern bei jedem `setItem` eine Nachricht an die CrazyGames-Seite; für Gäste nicht. Die CrazyGames-Doku nennt keine Einblendung beim Speichern. | Aufrufe **belegt**, Wirkung auf Menschen **vermutet**, eher klein |
| **Tempo-Ziel nicht mehr von selbst erfüllt** (Ziel über dem Grundtempo) | ja | In 6.1.1 bekam etwa jeder vierte neue Spieler nach ~1 s ein "GOAL! Hit 70 km/h". In 6.2.1 kommt es erst nach der ersten sauberen Landung (~4 bis 6 s). Verzögert, nicht weg. | belegt (200 000 Ziehungen, Strecken-Simulation), Wirkung **vermutet** klein |
| **Gerät vom SDK** (Hinweise Tasten oder Finger) | ja, Touch-Laptops, iPad mit Trackpad | Erster 5-s-Hinweis zeigt Tasten statt "Drag anywhere to steer". Kleine Gruppe. | belegt, Wirkung **vermutet** klein |
| **Sturz-Texte** ("Flip not finished") und Tipp nach zwei späten Stürzen | ja | anderer Wortlaut, nur nach Stürzen | belegt, Wirkung unklar, klein |
| **Sichere Ränder vom SDK**, Pause am Start-Tor gesperrt, Rechtsklick gesperrt | ja | ändert, wer "play" erreicht, kaum das Fahren | belegt, Wirkung klein |
| **Trichter: Rückkehrer mit Konto zählen nicht mehr als neu** | – | Kein Erlebnis-Unterschied, nur Messung: Wer angemeldet auf einem neuen Gerät spielt, bekommt seinen Konto-Stand und sendet kein open/play/run1. Diese Spieler beenden Lauf 1 fast immer, fehlen also in 6.2.x. Am ersten Tag (Konto-Speicher erst seit 16.12.) klein, wächst mit der Zeit. Auch in 6.2.2 und 6.2.3 so. | belegt (Code, Test), Größe **vermutet** wenige Punkte |

Nicht die Ursache (gemessen oder im Code ausgeschlossen): Fahrphysik und Steuerung (unverändert), Ladezeit, Bildrate, Ruckler, Speicher, Werbung (frühestens ab Lauf 6), Ghosts (im ersten Lauf aus), Ergebnis-Karte (kommt nach "run1"), Konsolenfehler (keine).

## 3. Messungen wie ein unerfahrener Spieler

Testspieler mit leerem Speicher: "drückt nichts", "folgt dem Tutorial"; PC 1366×768 mit Tasten, Handy hochkant 390×844 und quer 844×390 mit Finger. Das Start-Tor wird mit echter Eingabe passiert.

**Erster Lauf gleich (belegt).** 6.1.1, 6.2.1, 6.2.2 und 6.2.3 erreichen das Ziel nach derselben Zeit (63,4 bis 66,4 s je Spieler-Typ) mit denselben Tutorial-Stopps und eingefrorenen Sekunden. 6.2.3 gegen 6.2.2 Bild für Bild: größter Unterschied in Position 0 bis 2 m, in Punkten 0, Hinweise und Zeitpunkte gleich, Trichter open/play/run1 gleich. Ausnahme ist der Handy-Spieler, der mit dem Finger dem Tutorial folgt: Er streut auch zwischen zwei Läufen derselben Fassung, weil der Testspieler in Echtzeit reagiert (Abschnitt 6). Ein früher Ausreißer von 26 m (PC, folgt dem Tutorial) war Last auf dem Testrechner: in zwei Wiederholungen von 6.2.2 und 6.2.3 je 0 m.

**Speicher, SDK, Netz im ersten Lauf (belegt):**

| | 6.1.1 | 6.2.2 | 6.2.3 |
|---|---|---|---|
| Data-Modul-Aufrufe während der Fahrt | 0 | 12 bis 24 | 0 (1 Paar an der Ziellinie) |
| Gerätespeicher `shred-park-v1` | 7 bis 18 | 8 bis 16 | 8 bis 16 |
| Netz-Anfragen bis zum Ziel | /ghosts, 3× /event, /submit, 2× /top | dazu 1× /top beim Laden (Platz der Ghosts) | wie 6.2.2 |
| SDK-Spiel-Meldungen | loadingStart, loadingStop, gameplayStart, gameplayStop | gleich | gleich |

**Bildrate und Ruckler (belegt für die Messumgebung).** Software-Grafik (SwiftShader) als Ersatz für ein schwaches Handy: hochkant ~17 bis 19 Bilder/s, 95 % der Bilder unter 67 ms, keine Hänger über 250 ms im ruhigen Lauf; Laden 2,1 bis 2,7 s. Kein gleichbleibender Unterschied zwischen 6.1.1, 6.2.1 und 6.2.2; die Streuung kommt von der Last auf dem Testrechner. Ein echtes schwaches Handy wurde nicht gemessen.

**Ladegröße (belegt):** 214 KB (6.1.1), 219 KB (6.2.1), 216 KB (6.2.2), 222 KB (6.2.3), gzip, ohne Musik.

**Layout (belegt).** Im ersten Lauf liegen HUD, Ziele, Hinweise und Pause-Knopf in 6.2.3 an denselben Stellen wie in 6.1.1. Bekannt und **schon in 6.1.1**: Auf Handys quer ragt die Ergebnis-Karte unten aus dem Bild (568×320: "Ride again" endet bei 370 von 320; 844×390: "Menu" endet bei 399 von 390). Die Karte lässt sich scrollen, und nach 6 s fährt das Spiel von selbst weiter. 6.2 hatte dafür CSS-Änderungen; die kommen als eigener Schritt, wenn der Trichter wieder stimmt.

**Was das SDK auf CrazyGames anders macht als lokal (Code des SDK gelesen):** `gameplayStart`/`gameplayStop` höchstens einmal pro Sekunde; `data.setItem` schreibt in den Gerätespeicher und meldet sich bei angemeldeten Spielern zusätzlich bei der CrazyGames-Seite. Was die Seite daraufhin tut, steht nicht im SDK. Offen ist auch, ob der Schalter "Progress Save" im Entwickler-Portal für 6.2 auf "Data Module" umgestellt wurde (die Anleitung sagt es so).

## 4. Was 6.2.3 ändert und warum es den ersten Lauf nicht verschlechtert

Regel: Solange `save.runs === 0` (bis Lauf 1 gezählt ist), ist das Fahren wie in 6.2.2 und 6.1.1. Jede Wiederaufnahme wirkt nur nach Lauf 1, bei Werbung, bei Pause oder bei Fehlern. Kleine Ausnahmen, die ein neuer Spieler nur über Pause → Menu oder bei einem Fehler sieht, stehen in Abschnitt 5 (Review).

| Teil | woher | warum Lauf 1 nicht betroffen | Beleg |
|---|---|---|---|
| **Konto-Speichern nicht während des ersten Laufs** | neu | Das Gerät speichert wie vorher; nur der Data-Modul-Aufruf wartet im ersten Lauf bis Ziel, Pause, Tab-Wechsel, Schließen oder Menü. Damit ist der erste Lauf auch beim Speichern wie 6.1.1. Ab Lauf 2 geht jeder Stand sofort ins Konto wie in 6.2.2 (siehe Review: beim Schließen der Seite käme ein zurückgehaltener Stand bei CrazyGames oft nicht mehr an). | Test: 0 `setItem` in 20 Speicherungen während Lauf 1, Konto hat an der Ziellinie Lauf 1; angemeldeter neuer Spieler: Pause, Tab weg, Schließen, Menü holen nach, Neuladen behält die Flakes; Spieler mit 8 Läufen: jeder Stand sofort im Konto, nach dem Lauf Lauf 9 |
| **Werbe-Sperre** (Knöpfe gesperrt, Fahrt pausiert, 15-s-Zeitlimit für die Anfrage, späte Belohnung) | 6.2.1, dazu neu: nach 3 Minuten sichtbarer Zeit ohne Meldung des SDK wieder frei, späte Belohnung höchstens einmal | Wirkt nur, solange ein Video angefragt ist. Vor dem Ende von Lauf 1 gibt es keine Werbung (Zwischenwerbung ab Lauf 6, Video-Belohnung nur über Knöpfe in Menü und Ergebnis-Karte). Die neue Sicherung sorgt dafür, dass ein abgestürztes Video das Spiel nicht bis zum Neuladen sperrt (6.2.2 hatte keine Sperre und war immer bedienbar). Zeit mit verdecktem Tab zählt nicht: Wer auf die Anzeige klickt (neuer Tab) oder die App wechselt, findet bei der Rückkehr das angehaltene Video noch gesperrt vor. | 0 Werbe-Anfragen im ersten Lauf; SDK-Meldungen gleich wie 6.1.1; Sicherung mit vorgespulter Uhr und verdecktem Tab: 21/21 |
| **Werbe-Takt ohne Startverzögerung** | 6.2.1, Verzögerung entfernt | Die erste `gameplayStart`-Meldung kommt sofort wie in 6.1.1; nur Start/Stopp-Folgen innerhalb einer Sekunde werden zusammengefasst (das SDK verwirft sie sonst selbst). Im ersten Lauf passiert das nur bei Pause und Weiter kurz hintereinander; sichtbar ist es nicht. | gleiche SDK-Reihenfolge im Trace |
| **Ergebnis-Karte: Tipps zählen erst, wenn der Finger 0,45 s nach dem Erscheinen neu aufgesetzt wird; Tasten gesperrt, solange Pause, Werbung oder ein Fenster (Kiste, Tagesbonus) darüber liegt** | 6.2.1 | Die Karte kommt nach "run1". Verhindert, dass ein Tipp beim Zieleinlauf "Menu" drückt (Serie weg), während die Karte aufspringt. Die Tasten auf der Karte sind sonst genau wie in 6.1.1 (R fährt weiter, Leertaste tut nichts, jede andere Taste hält das automatische "Ride again" an). | Tasten-Vergleich 6.2.2 gegen 6.2.3 in 11 Fällen: gleich, außer "R unter Werbung" (gewollt); neuer Spieler PC/hochkant/quer bis Lauf 3 |
| **Lauf-Ziele passend zur Strecke** (Tempo über Grundtempo, keine unmöglichen Ziele) | 6.2.1 | Nur ab Lauf 2. Lauf 1 zieht genau wie 6.1.1. | 100 000 Ziehungen ohne Unterschied zu 6.1.1; ab Lauf 2: 0 unmögliche Ziele |
| **Missionen hängen nicht** (keine Mission, die die Strecke nicht bietet; eigene Ziele) | 6.2.1 | Nur ab `runs >= 1`; vorher genau 6.1.1. | 150 000 Ziehungen bei 0 Läufen gleich wie 6.1.1; danach 0 Regelverstöße |
| **Ghosts geben Speicher frei** (Geometrie und Bilder) | 6.2.1, Farbreihenfolge wie 6.2.2 | Ghosts sind im ersten Lauf aus. | Trace gleich, keine Fehler; Farben wie 6.2.2 auch bei kaputter Linie |
| **"No 3D"-Meldung**, Ton nach iOS-Unterbrechung, gehaltenes Enter im Tagesbonus-Fenster | 6.2.1 | Nur ohne WebGL, nach Anruf/Siri bzw. ab Tag 2. Die Ton-Freigabe läuft weiter nur bei `pointerdown`/`keydown` wie 6.1.1, darum startet auf iPhones im ersten Lauf kein Ton, der in 6.1.1 nicht auch lief. | Code, Trace gleich |
| **Menü:** große Zahlen gekürzt, "flakes" statt "points", Missions-Text, "about 7 s" statt "about 9 s" für längere Läufe | 6.2.1 | Das normale erste Spiel führt vom Start-Tor direkt in den Lauf; das Menü kommt erst danach. Nur wer im ersten Lauf Pause → Menu wählt, liest die neuen Wörter. | – |
| **"Daily bonus tomorrow!"** einmal ab Lauf 3 am ersten Tag | 6.2 (gekürzt) | Nach Lauf 1. Der 6.2-Text war zu lang und schob "Menu" quer aus dem Bild; jetzt eine Zeile wie "Only X to beat your best!". | 8 Bildschirme: Zeile 20 px hoch wie die 6.1.1-Zeile, Knöpfe an derselben Stelle; einzige Abweichung bei 320×568 kommt von der zufälligen zweiten Zeile ("Next run: beat 2,000 · Golden run" bricht um, 40 statt 20 px, auch in 6.1.1) |

**Bewusst nicht zurück** (bleibt 6.1.1/6.2.2), weil es den ersten Lauf oder den Zähler "play" berührt oder UI am Play-Knopf wäre:

- Ton-Freigabe beim Loslassen des Fingers (iOS-Verdacht oben).
- Gerät, Grafik und sichere Ränder vom SDK; Sturz-Texte; Tutorial-Änderungen; Pause am Start-Tor gesperrt; Rechtsklick-Sperre; Ghosts im ersten Lauf nicht laden.
- Tagesbonus-Knopf am Menü (wäre UI um Play).
- Leertaste und Enter als "Ride again" auf der Ergebnis-Karte, Fahrtasten stoppen den Countdown nicht mehr: Die Leertaste ist die Sprungtaste. Wer im Ziel noch springt, hätte die erste Ergebnis-Karte (mit Belohnung und "Double it") übersprungen. In 6.1.1 tat die Leertaste dort nichts.
- Leertaste auf Knöpfen (Menu, Tagesbonus): Zusammen mit dem Menü-Start auf Enter/Leertaste konnte eine gehaltene Taste einen Lauf starten.
- 8-s-Zeitlimit beim Senden an die Bestenliste: Ohne den dazugehörigen Platzhalter aus 6.2.1 konnte die Karte einen veralteten Platz zeigen. Wie 6.2.2 wartet der Platz wieder auf die Antwort.
- Pause hinter der Blende gesperrt: Nach "Restart" mit verdecktem Tab lief der neue Lauf sonst ohne Pause-Karte weiter.
- Layout der Ergebnis-Karte, Bestenliste auf "Today", Belohnungs-Straße nach Lauf 10, weitere Zeilen auf der Ergebnis-Karte: kein Bezug zum Verlust, erst wenn der Trichter wieder stimmt, einzeln.

## 5. Unabhängiger Review

Drei Prüfer haben den ganzen Unterschied 6.2.2 → 6.2.3 gelesen: Ändert sich etwas im ersten Lauf? Gibt es Fehler im zurückgeholten Code? Ist der Spielstand sicher? Danach hat ein Gegenprüfer jeden Punkt am Code nachgeprüft. Gemeldet wurden 23 Punkte, bestätigt 20: einer "mittel", alle anderen "niedrig".

Behoben:

- **Konto-Speichern nur im ersten Lauf zurückhalten.** Ein angemeldeter Spieler schließt mitten in einem späteren Lauf den Tab. Der zurückgehaltene Stand käme dann bei CrazyGames oft nicht mehr an, weil die CrazyGames-Seite erst nach einer Wartezeit (1 bis 30 s) speichert. Spielt er danach zuerst auf einem anderen Gerät weiter, wären die Flakes dieses Laufs weg. Ab Lauf 2 speichert 6.2.3 darum wieder sofort wie 6.2.2.
- **Leertaste auf der ersten Ergebnis-Karte** ("mittel"): Sie konnte die Karte überspringen. Die Tasten sind jetzt wieder wie in 6.1.1.
- **Veralteter Platz** auf der Karte, wenn das Senden länger als 8 s dauert: Das Zeitlimit ist wieder raus.
- **Werbe-Sperre ohne Ende,** wenn das SDK nach dem Video-Start nichts mehr meldet: Das Spiel wird wieder frei (Zeit siehe zweite Runde). Eine späte Belohnung zahlt höchstens einmal (auch das war in 6.2.1 offen).
- **Ghost-Farben** verschoben sich bei einer kaputten Linie: Die Farben sind wieder wie in 6.2.2.
- **Gehaltene Leertaste** nach "Menu" oder Tagesbonus startete einen Lauf: Die Leertaste auf Knöpfen ist wieder raus.
- **Pause hinter der Blende:** wieder wie 6.2.2.

Geprüft und bewusst so gelassen (kein Einfluss auf das Fahren im ersten Lauf):

- Wer im ersten Lauf Pause → Menu wählt, liest im Menü die neuen Wörter ("flakes", "about 7 s").
- `gameplayStart`/`gameplayStop` werden bei Pause und Weiter innerhalb einer Sekunde zusammengefasst (nicht sichtbar).
- Banner werden in anderer Reihenfolge geräumt (behebt einen SDK-Fehler aus 6.2.2; nur Menü und Ergebnis-Karte).
- Ton nach einer iOS-Unterbrechung (Anruf, Siri) kommt zurück, aber nur, wenn er vorher schon lief.
- Wenn der Start scheitert, steht da "No 3D" bzw. "Error" statt endlos "Loading…".
- Das Banner unter der Ergebnis-Karte wird nicht neu geprüft, wenn die Karte danach wächst (Platz, Level-Belohnung). Das ist wie in 6.2.2, also nicht schlechter.
- Schon in 6.1.1: Wer am Start-Tor den Tab wechselt und dann "Menu" wählt, behält "Drop in!" im Bild; der nächste Tipp im Menü zählt als "play". Nicht geändert, damit "play" mit 6.1.1 vergleichbar bleibt.
- Ghosts werden nur für den eigenen Ghost wiederverwendet (kein Schaden, der Speicher wird freigegeben).

**Zweite Prüfrunde** (nach diesen Fixes, zwei Prüfer und zwei Gegenprüfer, nur Lesen). Bestätigt und behoben:

- **Die 120-s-Sicherung konnte ein echtes Video abbrechen.** Wer während einer Zwischenwerbung auf die Anzeige klickt (neuer Tab) oder die App wechselt, hält das Video an. Nach 120 s gab die Sicherung das Spiel frei, und nach der Blende startete der nächste Lauf unter der noch offenen Werbung, mit Ton. Jetzt zählt nur Zeit mit sichtbarem Tab, und die Grenze liegt bei 3 Minuten. Bei Belohnungs-Videos war es derselbe Fehler (Ton und Banner unter dem Video, die Belohnung kam trotzdem genau einmal).
- **Pause-Karte über dem Menü:** Startete eine schon aufgegebene Werbung genau in der Blende nach "Menu" oder "Restart", lag danach die Pause-Karte über dem Menü. Die Werbe-Sperre pausiert jetzt nicht mehr während der Blende.

Bestätigt und bewusst so gelassen: Ein neuer Spieler, der im ersten Lauf Pause → Menu wählt, im Menü das Gratis-Video antippt, das SDK 15 s lang nicht antwortet und er dann Play drückt: Startet das Video doch noch, pausiert die Fahrt und wartet nach dem Video im Pausenmenü. In 6.2.2 lief die Fahrt in diesem Fall ungesteuert unter der Werbung weiter, und danach öffnete sich das Kisten-Fenster über der Fahrt. 6.2.3 ist hier also besser, und der Weg dorthin ist kein normaler erster Lauf.

## 6. Prüfungen von 6.2.3

Alle Zahlen gelten für den letzten Stand (nach dem Review), lokal mit nachgebautem SDK und ohne echten Bestenlisten-Server.

- **Neuer Spieler** PC, Handy hochkant, Handy quer bis Lauf 3, Ghost-Plätze ab Lauf 2, keine Konsolenfehler: 45/45.
- **Login und Speichern:** Login-Fälle 20/20; Login mitten im Lauf 23/23; Konto-Abgleich 33/33; Speichern 19/19 und 4/4; Konto-Speichern im ersten Lauf zurückhalten und nachholen, ab Lauf 2 sofort, Neuladen mitten im ersten Lauf: 18/18.
- **Werbe-Sperre:** 24/25. Der eine Fehlschlag ist gewollt: Beim Verdoppeln meldet 6.2.3 wie 6.1.1 und 6.2.2 "happytime" an CrazyGames (6.2.1 tat das nicht). Sicherung nach dem Video-Start mit vorgespulter Uhr, auch mit 10 Minuten verdecktem Tab: 21/21. Werbung, die während der Blende ins Menü startet: 11/11 (ohne den Fix 4 Fehlschläge: Pause-Karte über dem Menü).
- **Ergebnis-Karte** auf 8 Bildschirmen: 57/57. In einem früheren Durchlauf gab es bei 320×568 eine Abweichung; sie kommt von der zufälligen zweiten Zeile ("Next run: beat 2,000 · Golden run" bricht um) und ist in 6.1.1 genauso.
- **Tasten auf der Ergebnis-Karte**, 6.2.2 gegen 6.2.3 in 11 Fällen (Leertaste, Pfeil, keine Taste, R, Enter, Esc, gehaltene Tasten, Knöpfe): 10 gleich. Der elfte ist gewollt anders: R, während ein Video läuft, startet in 6.2.3 keinen Lauf.
- **Ghost-Farben:** 6.2.3 färbt wie 6.2.2 (6.2.1 verschob die Farben bei einer kaputten Linie), nutzt den eigenen Ghost weiter und räumt die Szene ganz auf. Keine Fehler.
- **Erster Lauf Bild für Bild** gegen 6.2.2 (vier Spieler-Typen): PC ruhig, PC folgt dem Tutorial und Handy quer ruhig: 0 bis 2 m, 0 Punkte Unterschied. Handy hochkant, folgt dem Tutorial mit dem Finger: in 2 von 4 Durchgängen gleich wie 6.2.2 (0 m, 0 Punkte), in den anderen bis 58 m und 800 Punkte anders. Zwei Durchgänge von 6.2.3 weichen untereinander genauso ab (33 m, 1 680 Punkte), 6.1.1 gegen 6.2.2 ebenfalls. Der Unterschied beginnt jeweils mit dem Finger des Testspielers (bei 5,3 s setzt er 0,5 s später auf); vorher ist im Spiel alles gleich. Es ist also die Reaktionszeit des Testspielers in Echtzeit, nicht das Spiel.
- **Spam-Bot** (24 Läufe je Bot, zwei Bretter), Stürze pro Minute 6.1.1 / 6.2.2 / 6.2.3: Flip alle 0,1 s 29,0 / 28,7 / 28,7; Flip alle 0,2 s 27,3 / 27,1 / 27,1; Wisch-Flip alle 0,2 s 27,3 / 27,1 / 27,1; ruhig 0 / – / 0. 6.2.3 und 6.2.2 sind je Brett auf 0,1 gleich. Keine Fehler.
- **Produktions-Build** (ohne echte Server-Adresse, 222 KB gzip): PC und Handy starten, "v6.2.3", Start-Tor, Ergebnis-Karte, SDK-Meldungen wie 6.1.1, 0 Anfragen an den echten Server, keine Fehler.
- `input.ts`, `physics.ts`, `src/rider/*`, `src/world/*` gegen 6.1.1: kein Unterschied.

## 7. Offen: was die Live-Zahlen entscheiden

Belastbar erst ab rund 150 Spielern mit "Play" je Version (Abschnitt 1).

| 6.2.2 live | 6.2.3 live | heißt |
|---|---|---|
| wieder ~82 % | ~82 % | Ursache war in 6.2/6.2.1 außer dem Konto-Speichern (am ehesten iOS-Ton). Nächste Schritte: gute Teile einzeln weiter zurück. |
| ~70 % | ~82 % | Konto-Speichern während der Fahrt (oder eine Reaktion von CrazyGames darauf). |
| ~70 % | ~70 % | Nicht der erste Lauf im Spiel: Publikum/Tageszeit, Portal-Einstellung oder Messung (Rückkehrer mit Konto). Dann helfen Zahlen von CrazyGames (Gerät, Herkunft) mehr als Code. |

Fragen an dich:

1. Wurde für 6.2 im Entwickler-Portal "Progress Save" auf "Data Module" umgestellt (vorher "Automatic"/APS oder "No")?
2. Gibt es Zahlen für "open" → "play"? Wenn dort auch ein Knick ist, liegt es eher am Publikum als am Lauf.
3. Bitte 6.2.2 im **gleichen Tageszeit-Fenster** vergleichen wie 6.1.1, und wenn CrazyGames es zeigt, getrennt nach Betriebssystem (iOS / Android / PC).

Möglich als nächster Schritt (nicht gemacht, braucht eine Server-Änderung): den Trichter nach Gerät/Betriebssystem trennen, damit ein iOS-Effekt direkt sichtbar wird.

## 8. Endgültiger Umfang (auf `main` 268d1f6, nach dem Review)

Abschnitte 4 bis 6 beschreiben den ersten Stand von 6.2.3 (Branch `claude/v6.2.3`). Für die endgültige Fassung (Branch `claude/v6.2.3-final`) liegt 6.2.3 auf `main` (6.2.2 live). Drei Teile sind wieder draußen, weil sie Lauf 2 bis 10 verändern und Lauf 2 bis 10 der Teil des Trichters ist, der gerade wieder steigt (6.2.2: 55 % mit zwei Läufen, wie 6.1.1):

- Lauf-Ziele und Missionen ab Lauf 2 passend zur Strecke: `src/goals.ts` ist wieder gleich wie `main`, die Missions-Ziehung in `src/progress.ts` auch, der Missions-Text im Menü ebenso.
- Missions-Ziele nach dem eigenen Rekord, höchstens eine schwere Mission zugleich, ON FIRE erst in Reichweite.
- "Daily bonus tomorrow!" auf der Ergebnis-Karte.

Ob sie helfen, lässt sich nur live messen. Kommen sie zurück, dann einzeln, jeweils mit eigener Version.

Zwei kleine Teile aus 6.2.1 waren schon im ersten Stand von 6.2.3 enthalten, stehen in Abschnitt 4 aber nicht einzeln: Banner unter der Ergebnis-Karte nur, wenn es darunter passt, und nach "Double it" fällt die nächste Zwischenwerbung aus. Beide wirken nur nach Lauf 1 und nur auf Werbung.

Prüfungen der endgültigen Fassung (alle lokal, nachgebautes SDK, kein echter Server):

| Prüfung | Ergebnis |
|---|---|
| Erster Lauf Bild für Bild gegen 6.2.2 (PC ruhig, PC folgt dem Tutorial, Handy quer) | gleich (Punkte, Stürze, Tricks, Hinweise, Tor, Trichter, Netz, Speicher-Schlüssel); Position 0 bis 2 m; nur weniger Data-Modul-Aufrufe (PC 12 → 3, Handy quer viele → 2) |
| Neuer Spieler bis Lauf 3, PC/hochkant/quer | 45/45 |
| Login und Speichern | 20/20, 23/23, 33/33, 19/19, 4/4, 18/18 |
| Werbe-Sperre | 24/25 (gewollt: "happytime" beim Verdoppeln wie 6.2.2) |
| Werbung in der Blende | 11/11 |
| Tasten auf der Ergebnis-Karte gegen 6.2.2 | 10/11 gleich, der elfte gewollt ("R" unter Werbung) |
| Ghost-Farben, Ghost-Plätze | wie 6.2.2; 10/10 |
| Ergebnis-Karte | 33 bestanden; 24 Prüfungen auf "Daily bonus tomorrow!" schlagen erwartungsgemäß fehl, weil der Hinweis raus ist |
| Spam-Bot, Stürze/min Brett 0 / 5 | Flip 0,1 s: 31,1/26,4 (6.2.2 gleich, 6.1.1 31,2/26,8); Flip 0,2 s und Wisch-Flip 0,2 s: 28,6/25,6 (6.2.2 gleich, 6.1.1 28,8/25,8) |
| Produktions-Build | PC und Handy bis zur Ergebnis-Karte, "v6.2.3", 0 Anfragen an den echten Server, keine Fehler |

Die Änderungsliste mit Begründung und Test je Punkt steht in `update-v6.2.3.md`.

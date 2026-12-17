# 6.2.3: Was 6.2 am ersten Lauf geändert hat, und was zurückkommt

Stand 17.12. mittags. Verglichen: 6.1.1 (`4c9d643`), 6.2.1 (`b448578`), 6.2.2 (`ee6b1c3`), 6.2.3 (dieser Branch). Gemessen lokal mit echtem Chromium, nachgebautem CrazyGames-SDK und leerem Speicher (neuer Spieler), ohne Zugriff auf den echten Bestenlisten-Server.

## Ergebnis in einem Absatz

Im Code von 6.2 und 6.2.1 gibt es **keinen** Unterschied, der allein 12 Prozentpunkte weniger beendete erste Läufe auf allen Geräten erklärt. Belegt ist: In 6.2.2 und 6.2.3 ist der erste Lauf eines neuen Spielers Bild für Bild gleich wie in 6.1.1 (Position, Punkte, Hinweise, Tutorial, Ziele, Trichter-Ereignisse). Übrig blieb nur das Schreiben ins CrazyGames-Konto während der Fahrt; 6.2.3 verschiebt es an die Ziellinie. Vermutet (nicht belegt) sind drei Ursachen: (1) iPhone-Ton in 6.2/6.2.1, (2) etwas, das CrazyGames wegen der Konto-Speicherung anders macht, (3) gar nichts im Spiel, sondern Tageszeit und Publikum der kurzen Messfenster. Was davon stimmt, zeigt der Trichter von 6.2.2 und 6.2.3 (Fragen unten).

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
- Um 82 % von 70 % sicher zu unterscheiden, reichen rund 70 Spieler mit "Play"; für 82 % gegen 76 % braucht es rund 420.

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

**Erster Lauf gleich (belegt).** 6.1.1, 6.2.1, 6.2.2 und 6.2.3 erreichen das Ziel nach derselben Zeit (63,4 bis 66,4 s je Spieler-Typ) mit denselben Tutorial-Stopps und eingefrorenen Sekunden. 6.2.3 gegen 6.2.2 Bild für Bild: größter Unterschied in Position 0 m, in Punkten 0, Hinweise und Zeitpunkte gleich, Trichter open/play/run1 gleich. Ein früher Ausreißer von 26 m (PC, folgt dem Tutorial) war Last auf dem Testrechner: in zwei Wiederholungen von 6.2.2 und 6.2.3 je 0 m.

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

Regel: Solange `save.runs === 0` (bis Lauf 1 gezählt ist), ist alles wie in 6.2.2 und 6.1.1. Jede Wiederaufnahme wirkt nur nach Lauf 1, bei Werbung oder bei Fehlern.

| Teil | woher | warum Lauf 1 nicht betroffen | Beleg |
|---|---|---|---|
| **Konto-Speichern nicht während der Fahrt** | neu | Das Gerät speichert wie vorher; nur der Data-Modul-Aufruf wartet bis Ziel, Pause, Tab-Wechsel, Schließen oder Menü. Damit ist der erste Lauf auch beim Speichern wie 6.1.1. | Test: 0 `setItem` in 20 Speicherungen während Lauf 1, Konto hat an der Ziellinie Lauf 1; Pause, Tab weg, Schließen, Menü holen nach; nach 9 Läufen hat das Konto Lauf 9 und den neuesten Stand; Neuladen nach zurückgehaltenem Speichern behält die Flakes |
| **Werbe-Sperre** (Knöpfe gesperrt, Fahrt pausiert, 15-s-Zeitlimit, späte Belohnung) | 6.2.1 | Wirkt nur, solange ein Video angefragt ist. Vor dem Ende von Lauf 1 gibt es keine Werbung (Zwischenwerbung ab Lauf 6, Video-Belohnung nur über Knöpfe in Menü und Ergebnis-Karte). | 0 Werbe-Anfragen im ersten Lauf; SDK-Meldungen gleich wie 6.1.1 |
| **Werbe-Takt ohne Startverzögerung** | 6.2.1, Verzögerung entfernt | Die erste `gameplayStart`-Meldung kommt sofort wie in 6.1.1; nur schnelle Start/Stopp-Folgen werden zusammengefasst (SDK verwirft sie sonst). | gleiche SDK-Reihenfolge im Trace |
| **Ergebnis-Karte: Tipps erst nach 0,45 s neu, Enter/Leertaste erst nach 0,6 s, Fahrtasten stoppen "Ride again" nicht** | 6.2.1 | Die Karte kommt nach "run1". Verhindert, dass ein Daumen vom Lenken "Menu" drückt (Serie weg) oder die Karte überspringt. | Neuer Spieler PC/hochkant/quer bis Lauf 3: 45/45 |
| **Lauf-Ziele passend zur Strecke** (Tempo über Grundtempo, keine unmöglichen Ziele) | 6.2.1 | Nur ab Lauf 2. Lauf 1 zieht genau wie 6.1.1. | 100 000 Ziehungen ohne Unterschied zu 6.1.1; ab Lauf 2: 0 unmögliche Ziele |
| **Missionen hängen nicht** (keine Mission, die die Strecke nicht bietet; eigene Ziele) | 6.2.1 | Nur ab `runs >= 1`; vorher genau 6.1.1. | 150 000 Ziehungen bei 0 Läufen gleich wie 6.1.1; danach 0 Regelverstöße |
| **Ghosts geben Speicher frei**, Bestenliste senden mit 8-s-Zeitlimit | 6.2.1 | Ghosts sind im ersten Lauf aus; das Senden passiert an der Ziellinie und ändert nur den Fehlerfall. | Trace gleich, keine Fehler |
| **"No 3D"-Meldung**, Ton nach iOS-Unterbrechung, gehaltene Taste im Tagesbonus-Fenster | 6.2.1 | Nur ohne WebGL, nach Anruf/Siri bzw. ab Tag 2. Die Ton-Freigabe läuft weiter nur bei `pointerdown`/`keydown` wie 6.1.1. | Code, Trace gleich |
| **Menü:** große Zahlen gekürzt, "flakes" statt "points", Missions-Text | 6.2.1 | Neue Spieler sehen das Menü erst nach Lauf 1. | – |
| **"Daily bonus tomorrow!"** einmal ab Lauf 3 am ersten Tag | 6.2 (gekürzt) | Nach Lauf 1. Der 6.2-Text war zu lang und schob "Menu" quer aus dem Bild; jetzt eine Zeile wie "Only X to beat your best!". | 8 Bildschirme: Zeile 20 px hoch wie die 6.1.1-Zeile, Knöpfe an derselben Stelle; einzige Abweichung bei 320×568 kommt von der zufälligen zweiten Zeile ("Next run: beat 2,000 · Golden run" bricht um, 40 statt 20 px, auch in 6.1.1) |

**Bewusst nicht zurück** (bleibt 6.1.1/6.2.2), weil es den ersten Lauf oder den Zähler "play" berührt oder UI am Play-Knopf wäre:

- Ton-Freigabe beim Loslassen des Fingers (iOS-Verdacht oben).
- Gerät, Grafik und sichere Ränder vom SDK; Sturz-Texte; Tutorial-Änderungen; Pause am Start-Tor gesperrt; Rechtsklick-Sperre; Ghosts im ersten Lauf nicht laden.
- Tagesbonus-Knopf am Menü (wäre UI um Play).
- Layout der Ergebnis-Karte, Bestenliste auf "Today", Belohnungs-Straße nach Lauf 10, weitere Zeilen auf der Ergebnis-Karte: kein Bezug zum Verlust, erst wenn der Trichter wieder stimmt, einzeln.

## 5. Prüfungen von 6.2.3

- Neuer Spieler PC, Handy hochkant, Handy quer bis Lauf 3, Ghost-Plätze ab Lauf 2, keine Konsolenfehler: 45/45.
- Login-Fälle: 20/20; Login mitten im Lauf: 23/23; Konto-Abgleich: 33/33; Speichern: 19/19 und 4/4; Konto-Speichern zurückhalten und nachholen (neu): 16/16.
- Ergebnis-Karte auf 8 Bildschirmen: 55 bestanden, 1 Abweichung erklärt (siehe Tabelle).
- Spam-Bot (24 Läufe je Bot), Stürze pro Minute 6.1.1 / 6.2.2 / 6.2.3: Flip alle 0,1 s 29,0 / 28,7 / 28,7; Flip alle 0,2 s 27,3 / 27,1 / 27,1; Wisch-Flip 0,2 s 27,1 in 6.2.3; ruhig 0.
- Produktions-Build (ohne echte Server-Adresse): PC und Handy starten, "v6.2.3", Start-Tor, Ergebnis-Karte, SDK-Meldungen wie 6.1.1, keine Fehler.
- `input.ts`, `physics.ts`, `src/rider/*`, `src/world/*` gegen 6.1.1: kein Unterschied.

## 6. Offen: was die Live-Zahlen entscheiden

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

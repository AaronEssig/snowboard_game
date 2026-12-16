# 6.2.1: Warum weniger neue Spieler den ersten Lauf beenden

Stand 17.12. nachts. Grundlage: Trichter vom 16.12. (6.2 seit ~15:25 live, 72 Spieler mit "Play"), Vergleich 6.1.1 (`4c9d643`), 6.2 (`cce7f3d`) und 6.2.1.

## Ausgangslage

| Anteil der Spieler mit "Play" | 6.1.1 (323) | 6.2 (72) |
|---|---|---|
| Lauf 1 fertig | 82 % | 73 % |
| 2 Läufe | 54 % | 51 % |
| 10 Läufe | 12 % | 9 % |

"play" wird gezählt, wenn der neue Spieler das Start-Tor "Drop in!" verlassen hat, "run1" beim Überqueren der Ziellinie (beides gleich in beiden Fassungen). Der Verlust liegt also zwischen Losfahren und Ziellinie, etwa 65 bis 75 Sekunden. Vorsicht: 73 % von 72 gegen 82 % von 323 ist statistisch noch unsicher (rund 1,7 Standardfehler). Von denen, die Lauf 1 beenden, fahren in 6.2 sogar etwas mehr einen zweiten (70 % gegen 66 %).

## Was 6.2 zwischen Losfahren und Ziellinie anders macht

1. **Pause bei Fokusverlust (belegt, wirkt auf den Zähler):** 6.2 pausiert, sobald das Spielfenster den Fokus verliert: Klick neben das Spiel, Vollbild-Knopf von CrazyGames (liegt außerhalb des Spiel-Rahmens), anderes Fenster, Benachrichtigung. Der Lauf steht dann, bis "Resume" gedrückt wird; wer stattdessen "Menu" drückt oder die Seite verlässt, beendet Lauf 1 nie. In 6.1.1 fährt der Lauf weiter (Lenkhilfe) und endet von selbst. Test: Fokusverlust nach 12 s, 6.1.1 im Ziel nach 71 s mit "run1", 6.2 steht 20 s später noch in der Pause, kein "run1".
2. **Luft-Tutorial stoppt öfter (gemessen):** Wer nichts drückt oder nur tippt statt wischt, bekommt in 6.2 zwei zusätzliche Zeitlupen-Stopps ("Swipe left or right to spin"): 3,1 statt 1,9 Stopps, 6 statt 3,4 Sekunden eingefroren, Ziel rund 2 Sekunden später.
3. **Gerät und Grafik (belegt im Code, Wirkung vermutet):** 6.2 nimmt das Gerät nur vom SDK. Touch-Laptops und Chromebooks bekommen volle Grafik (6.1.1: sparsam). Ein Tablet, das sich als "desktop" meldet (iPad-Safari tut das oft), bekommt Tastatur-Hinweise ("← → or A D to steer", "Press any key", "Press ← or → to spin") und volle Grafik.
4. **Erster Lauf "eins nach dem anderen" (`df0cecf`, Wirkung vermutet):** Start auf der Linie des ersten Kickers, kurzer Lenk-Hinweis (3,5 s) ohne Trick-Tasten, keine Ziele bis zur ersten Combo, Sprung-Tipp erst ab Sekunde 12, Tor-Text mit Lenk-Erklärung, kein Pause-Knopf am Tor. Die Testspieler zeigen hier kaum Unterschiede in Zeit oder Stürzen; ob echte Anfänger ohne sichtbare Ziele und mit weniger Erklärung eher aufhören, lässt sich ohne Live-Daten nicht beweisen.

Nicht die Ursache (geprüft): Ladezeit und Menü-Sperre bis zum Konto-Abgleich (liegen vor "play"), Ergebnis-Karte (nach "run1"), Ghosts (im ersten Lauf in beiden Fassungen aus), Werbung (erst ab Lauf 6), Fahrphysik (gleich), Konsolenfehler (keine).

## Was 6.2.1 ändert

- Erster Lauf wie 6.1.1: Tor-Text, Pause-Knopf am Tor, Start in der Pistenmitte, voller Hinweis mit allen Tasten für 5 s, Ziele ab dem Start, Sprung-Tipp nach dem zweiten Trick, keine Extra-Stopps im Luft-Tutorial.
- Keine Pause bei Fokusverlust (wie 6.1.1). Tab-Wechsel, P, Esc und der Pause-Knopf pausieren weiter.
- Grafik wie 6.1.1: jedes Gerät mit Touchscreen startet sparsam. Hinweise weiter nach SDK-Gerät und zuletzt benutzter Eingabe; ein Gerät ohne Mauszeiger bekommt Wisch-Hinweise.
- Bleibt aus 6.2: Esc oder Tab-Wechsel am Start-Tor öffnen keine Pause über dem Tor mehr (Fehler aus 6.1.1, im Test nachgestellt), kein Tutorial während eines Baum-Sturzes, "2× XP" in Lauf 2, Tempo-Ziel über dem Grundtempo, Timing-Tipp nach zwei zu späten Tricks, alles zu Konto, Ghosts, Ergebnis-Karte, Werbung.
- Nicht angefasst: `input.ts`, `physics.ts`, `save.ts`, Server, Datenbank.

## Messung

Testspieler mit leerem Speicher, echter Chromium-Browser, nachgebautes CrazyGames-SDK, je Fassung dieselben 10 Tagesstrecken, PC 1366×768 (Tasten), Handy hochkant 390×844 und quer 844×390 (Finger). Das Start-Tor wird mit echter Browser-Eingabe passiert (Taste, Tipp). Lenken mit Verzögerung und Daumen, der höchstens 4 px pro Bild wandert; Wischer mit eigenem Finger. 170 Läufe je Fassung, 510 insgesamt.

| Spieler-Typ | beendet 6.1.1 / 6.2 / 6.2.1 | Zeit bis Ziel (Median, s) | Tutorial-Stopps (Ø) | eingefroren (Ø s) | Stürze (Ø) |
|---|---|---|---|---|---|
| drückt nichts | 100 / 100 / 100 % | 65,9 / 67,5 / 65,9 | 1,9 / 3,1 / 1,9 | 3,5 / 5,9 / 3,4 | 0,1 / 0,1 / 0,2 |
| tippt nur (Handy) | 100 / 100 / 100 % | 65,9 / 68,1 / 65,9 | 1,9 / 3,3 / 1,9 | 3,4 / 6,2 / 3,4 | 0,1 / 0,1 / 0,1 |
| lenkt nur | 100 / 100 / 100 % | 69,1 / 69,6 / 69,3 | 1,9 / 2,1 / 1,9 | 3,6 / 3,8 / 3,7 | 0,2 / 0,5 / 0,3 |
| folgt dem Tutorial | 100 / 100 / 100 % | 67,4 / 67,1 / 67,2 | 1,2 / 1,2 / 1,1 | 2,2 / 2,2 / 2,1 | 0,2 / 0,3 / 0,2 |
| reagiert spät | 100 / 100 / 100 % | 71,5 / 72,9 / 71,7 | 2,8 / 2,8 / 2,7 | 7,2 / 6,9 / 6,9 | 0,3 / 0,4 / 0,3 |
| wischt/drückt wild | 100 / 100 / 100 % | 76,3 / 75,6 / 76,7 | 1,6 / 1,4 / 1,5 | 2,7 / 2,5 / 2,7 | 9,7 / 9,3 / 9,9 |

Konsolenfehler: 0 in allen 510 Läufen. Ohne Unterbrechung kommt jeder Testspieler ins Ziel; der Unterschied entsteht erst durch Fokusverlust (Pause) oder durch das, was echte Menschen bei Stillstand und fehlender Erklärung tun.

| Gerät (SDK meldet) | 6.1.1 | 6.2 | 6.2.1 |
|---|---|---|---|
| PC mit Maus (desktop) | Tasten, volle Grafik | Tasten, volle Grafik | Tasten, volle Grafik |
| Touch-Laptop/Chromebook (desktop) | Finger-Hinweise, sparsam | Tasten, volle Grafik | Tasten, sparsam |
| Tablet ohne Maus (desktop) | Finger, sparsam | Tasten, volle Grafik | Finger, sparsam |
| Handy (mobile) | Finger, sparsam | Finger, sparsam | Finger, sparsam |

## Schwierigkeit (Spam-Bot)

Gleicher Prüfstand wie für 6.2 (Spielstand mit 20 Läufen, je 4 Tagesstrecken × 3 Läufe, Brett 0 / Brett 5), Stürze pro Minute:

| Bot | 6.1.1 | 6.2 | 6.2.1 |
|---|---|---|---|
| Flip alle 0,1 s | 31,2 / 26,8 | 31,2 / 26,8 | 31,2 / 26,8 |
| Flip alle 0,2 s | 28,8 / 25,8 | 28,8 / 25,8 | 28,8 / 25,8 |
| alle Tasten wild, 0,12 s | 23,0 / 16,2 | 23,0 / 16,2 | 23,0 / 16,2 |
| Wisch-Flip alle 0,2 s | 28,8 / 25,8 | 28,8 / 25,8 | 28,8 / 25,8 |
| wild wischen, 0,15 s | 20,1 / 11,3 | 20,1 / 11,3 | 20,1 / 11,3 |
| gut getimt | 0,0 / 0,0 | 0,0 / 0,0 | 0,0 / 0,0 |

## Login und Spielstand

- Neuer Gast fährt Lauf 1, lädt neu (alles da, kein Start-Tor mehr), meldet sich an (Konto leer): Stand bleibt und liegt im Konto; neu geladen: alles da; Lauf 2 angemeldet: im Konto; neu geladen: alles da.
- Konto mit Stand auf neuem Gerät: lädt den Konto-Stand (43 Läufe), auch nach Neuladen; neuer Lauf landet im Konto.
- Gast mit Stand meldet sich bei einem Konto mit mehr Fortschritt an: Konto-Stand wird geladen (nach ~12 s im Menü, wie in 6.2), der Gast-Stand bleibt auf dem Gerät.
- Dazu die Test-Sammlung aus 6.2 (Konto-Abgleich 33, Login mitten im Spiel 23, Speichern 19, Belohnungen 14 Prüfungen und weitere): alle bestanden außer den absichtlich geänderten Prüfungen zu Tor-Text und Geräte-Erkennung.

## Offen

- Ob 6.2.1 live wieder bei ~82 % liegt, zeigt erst der Trichter (eigene Version "6.2.1" in der Statistik). Bei rund 300 neuen Spielern am Tag (72 in 5,5 Stunden) reicht etwa ein voller Tag, um 73 % und 82 % sicher zu unterscheiden.
- Das Tempo-Ziel hakt sich in 6.2.1 nicht mehr nach einer Sekunde von selbst ab (in 6.1.1 bei etwa jedem vierten ersten Lauf ein frühes "GOAL!"). Das ist eine 6.2-Korrektur und bleibt; falls der Trichter nicht zurückkommt, wäre das der nächste Kandidat.

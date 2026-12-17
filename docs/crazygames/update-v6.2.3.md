# Shred Park 6.2.3

## Update notes (English, for CrazyGames)

**Smoother saves and rewards**

- When you are logged in, your first run is saved to your CrazyGames account at the finish line, so nothing is sent while you learn to ride.
- While a reward video loads or plays, the buttons wait for it, and a reward still arrives if the video ends late.
- A tap that was still meant for the ride no longer presses a button on the results screen.
- Big numbers in the menu are shortened (1.2M), and a clear message replaces endless loading if your browser cannot show 3D.
- Sound comes back on iPhone and iPad after a call or Siri.

## Kurz (Deutsch)

6.2.3 baut auf `main` (Commit `268d1f6`, 6.2.2 live) auf. Das Fahren, der Start, das Tutorial und der erste Lauf sind wie in 6.2.2 und 6.1.1. Auch Lauf-Ziele, Missionen und die Ergebnis-Karte ab Lauf 2 sind wie in 6.2.2: `src/goals.ts` ist gleich wie `main`, und die Missions-Ziehung in `src/progress.ts` auch.

Nicht in 6.2.3 (nach dem Review herausgenommen, weil sie Lauf 2 bis 10 verändern und sich nicht sicher als harmlos begründen lassen):

- Lauf-Ziele und Missionen ab Lauf 2 passend zur Tagesstrecke.
- Missions-Ziele nach dem eigenen Rekord, höchstens eine schwere Mission zugleich, ON FIRE erst in Reichweite.
- "Daily bonus tomorrow!" auf der Ergebnis-Karte.

Diese drei Ideen bleiben für später, dann einzeln und mit eigener Messung.

## Änderungsliste: jede Änderung, warum sicher, wie getestet

| # | Änderung | Warum sicher | Wie getestet |
|---|---|---|---|
| 1 | **Konto-Speichern im ersten Lauf erst am Ende.** `save(d, holdCloud)` schreibt sofort auf das Gerät. Nur der Aufruf ans CrazyGames-Data-Modul wartet im ersten Lauf, bis der Lauf vorbei ist oder bis Pause, Tab-Wechsel, Schließen (`pagehide`) oder "Menu". Ab Lauf 2 geht jeder Stand sofort ins Konto, wie in 6.2.2. | Das Gerät speichert wie vorher, es geht nichts verloren. Im ersten Lauf entfällt nur die Arbeit des Data-Moduls während der Fahrt (6.2.2: 12 Aufrufe in einem ruhigen PC-Lauf, 6.2.3: 3, alle am Ziel bzw. auf der Karte). Das war der letzte Unterschied zu 6.1.1 im ersten Lauf. | Login-Fälle 20/20, Login mitten im Lauf 23/23, Konto-Abgleich 33/33, Speichern 19/19 und 4/4, Zurückhalten und Nachholen (Pause, Tab weg, Schließen, Menü, Neuladen mitten im Lauf) 18/18. |
| 2 | **Werbe-Sperre mit Zeitgrenze.** Ab der Anfrage eines Videos bis zu seinem Ende oder Fehler: Knöpfe und Tasten gesperrt, Fahrt pausiert, keine Banner, Warte-Zeiger. Zeitgrenze 15 s für die Anfrage. Meldet das SDK nach dem Start nichts mehr, ist das Spiel nach 3 Minuten **sichtbarer** Zeit wieder frei. Eine späte Belohnung kommt höchstens einmal. | Wirkt nur, wenn eine Werbung angefragt wurde, also nie ohne Werbung und nie im ersten Lauf (Zwischenwerbung ab Lauf 6, Belohnungs-Video nur nach einem Klick). Die kurze Phase der Anfrage gehört dazu, weil sonst "R", "Menu" oder "Double it" während des Ladens etwas unter der Werbung starten. Ohne Antwort des SDK ist nach 15 s bzw. 3 min alles wieder frei, das Spiel kann also nicht hängen bleiben. | Werbe-Sperre 24/25 (der eine Fehlschlag ist gewollt: beim Verdoppeln meldet 6.2.3 wie 6.1.1 und 6.2.2 "happytime"). Werbung während der Blende ins Menü 11/11. Erster Lauf: 0 Werbe-Anfragen. |
| 3 | **SDK-Meldungen `gameplayStart`/`gameplayStop` höchstens einmal pro Sekunde je Art.** | Das SDK verwirft schnelle Wiederholungen ohnehin. Bei "Restart" (Stopp, Start, Stopp, Start) ging dadurch der letzte Start verloren, und CrazyGames hielt das Spiel für angehalten. Die erste Meldung kommt sofort wie in 6.1.1. | SDK-Reihenfolge im ersten Lauf gleich wie 6.2.2 (Trace), Produktions-Build: `loadingStart, loadingStop, gameplayStart, gameplayStop`. |
| 4 | **Ergebnis-Karte:** Ein Tipp zählt erst, wenn der Finger frühestens 0,45 s nach dem Erscheinen der Karte aufsetzt. Tasten zählen nicht, solange Pause, Werbung oder ein Fenster (Kiste, Tagesbonus) über der Karte liegt. | Verhindert, dass ein Tipp aus der Fahrt "Menu" drückt und die Serie beendet. Sonst sind die Tasten wie in 6.1.1. | Tasten in 11 Fällen gegen 6.2.2: 10 gleich, der elfte ist gewollt anders ("R" während einer Werbung startet keinen Lauf). |
| 5 | **Banner unter der Ergebnis-Karte nur, wenn es unter die Karte passt.** | Nur Menü und Karte, nie während der Fahrt. Verhindert ein Banner über den Knöpfen auf kleinen Bildschirmen. | Karte auf 8 Bildschirmen, Knöpfe frei. |
| 6 | **Nach einem verdoppelten Lauf ("Double it") fällt die nächste Zwischenwerbung aus.** | Weniger Werbung, nie mehr. Zwei Videos direkt hintereinander gibt es so nicht. | Werbe-Test (Abklingzeit): kein neuer Aufruf im nächsten Lauf, wieder zwei Läufe später. |
| 7 | **"No 3D" bzw. "Error" statt endlos "Loading…"**, wenn der Browser kein WebGL hat oder der Start scheitert. | Wirkt nur, wenn das Spiel sonst gar nicht startet. | Code-Prüfung, Produktions-Build startet normal. |
| 8 | **Ton nach iOS-Unterbrechung** (Anruf, Siri): Der Ton läuft wieder, wenn er vorher lief. | Die Ton-Freigabe beim ersten Tipp bleibt wie 6.1.1 (`pointerdown`/`keydown`). | Code-Prüfung, Trace des ersten Laufs gleich. |
| 9 | **Tagesbonus-Fenster ignoriert ein gehaltenes Enter.** | Nur ab Tag 2 im Menü. | Tasten-Test. |
| 10 | **Ghosts geben Speicher frei** (Geometrie, Bilder), der eigene Ghost wird wiederverwendet. Farben wie 6.2.2. | Ghosts gibt es erst ab Lauf 2. | Ghost-Farben gleich wie 6.2.2, Szene ganz aufgeräumt; Ghost-Plätze aus der Tagesliste auf PC und Handy 10/10. |
| 11 | **Menü:** große Zahlen gekürzt (1.2M), "flakes" statt "points", "about 7 s" statt "about 9 s" bei "Longer runs". | Nur Text im Menü. Das erste Spiel geht vom Start-Tor direkt in den Lauf. | Neuer Spieler PC, Handy hochkant und quer bis Lauf 3: 45/45. |

## Bleibt wie 6.2.2

- Alles am Start-Tor, im Tutorial und im ersten Lauf (außer Punkt 1).
- Lauf-Ziele, Missionen, Ergebnis-Karte (Layout und Zeilen), Bestenliste, Belohnungs-Straße.
- Keine neue Oberfläche am Play-Knopf. Über Play steht nur "New map in:", der Tagesbonus-Chip nur, wenn er abholbar ist.
- `input.ts`, `physics.ts`, `src/rider/*` und `src/world/*` sind seit 6.1.1 unverändert. Der Spielstand-Schlüssel `shred-park-v1` und `SCORE_VER` sind unverändert. Kein Eingriff in Server oder Datenbank.

## Gesamt-Prüfung

- **Erster Lauf Bild für Bild gegen 6.2.2** (PC ruhig, PC folgt dem Tutorial, Handy quer): gleiche Punkte, Stürze, Tricks, Tutorial-Hinweise, Zeiten, Start-Tor, Trichter-Meldungen, Netz-Aufrufe und Speicher-Schlüssel; Position höchstens 0 bis 2 m anders. Einziger Unterschied: keine Data-Modul-Aufrufe während der Fahrt.
- **Spam-Bot** (24 Läufe je Bot, Brett 0 / Brett 5), Stürze pro Minute 6.1.1 → 6.2.2 → 6.2.3: Flip alle 0,1 s 31,2/26,8 → 31,1/26,4 → 31,1/26,4; Flip alle 0,2 s 28,8/25,8 → 28,6/25,6 → 28,6/25,6; Wisch-Flip alle 0,2 s ebenso; ruhig 0.
- **Ergebnis-Karte** auf 8 Bildschirmen: 33 Prüfungen bestanden. Die übrigen 24 prüfen den Hinweis "Daily bonus tomorrow!", der bewusst nicht in 6.2.3 ist; die Karte zeigt dort wie 6.2.2 "Next run: beat … · Golden run".
- **Produktions-Build** (`VITE_LB_URL=` leer, 221 KB gzip): PC und Handy starten, zeigen "v6.2.3", fahren den ersten Lauf bis zur Ergebnis-Karte, 0 Anfragen an den echten Server, keine Fehler in der Konsole.
- `npx tsc --noEmit` ohne Fehler.

Mehr zu Messungen und Review: `analyse-v6.2.3.md`, Abschnitt 8.

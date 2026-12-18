# Shred Park: Versionen auf CrazyGames

Eine Zeile pro Update. "Fertig" = ZIP gebaut (Commit-Zeit, deutsche Zeit). "Live" = vom Nutzer gemeldet, wann es auf CG online war.
Alte Live-Daten sind nicht genau bekannt ("?"). Am 14.12. vormittags war laut Nutzer alles bis 5.3.1 live.

| Version | Fertig | Live auf CG | Inhalt |
|---|---|---|---|
| 4 | 10.12. 09:20 | ? | Arcade-Look, Ein-Daumen-Steuerung, 60-s-Läufe, Werbung |
| 5 | 11.12. 08:43 | ? | Level, Missionen, Tagesbonus, längere Läufe |
| 5.1 | 11.12. 12:29 | ? | Level-Up + Kiste nach Lauf 1, Tagesrang |
| 5.2 | 12.12. 07:43 | ? | Ziel für nächsten Lauf, 2× XP Lauf 2–3, weniger Werbung früh |
| 5.3 | 12.12. 08:12 | ? | 5 Läufe am Tag = Gratis-Kiste |
| 5.3.1 | 12.12. 18:21 | ? | Kicker-Absprung-Fix, Wisch-Puffer |
| 5.4 | 14.12. 09:36 | ? (14.12.) | Rookie Road, Golden Runs, Tutorial friert nicht mehr ein |
| 5.4.1 | 14.12. 14:58 | ? (14.12.) | Erster Lauf wieder volle Länge |
| 5.5 | 14.12. 21:19 | 14.12. ~22:25 | Einfacher Endbildschirm, keine Popups, teurere Kisten, Versionsnummer im Menü |
| 5.6.1 | (gebaut 15.12., nicht hochgeladen?) | ? | Fahrmusik + Music-Schalter, Combo-FX, Rang nach dem Lauf, Sound/Musik getrennt, leisere Fahrgeräusche, Handy-HUD, neue Cover/Videos |
| 6.0 | 15.12. 08:42 | 15.12. vormittags (hochgeladen) | 5 Welten (wechseln jede Abfahrt), Schneefall, Weltname beim Start + alles aus 5.6.1 |
| 6.1 | 15.12. 12:27 | 15.12. ~12:30 | Ghosts (eigener letzter Lauf + Top 10 des Tages), "Last run"-Punkt auf der Fortschrittsleiste, keine Ghosts im allerersten Lauf, Trichter je Version, eine Tagesstrecke für alle, Serie bis ×1,5 mit Auto-Ride-again, Ghosts-Schalter im Pausenmenü |
| 6.1.1 | 15.12. 12:57 | – | "New map in:"-Countdown über Play |
| 6.2 | 16.12. ~13:45 (Fork überarbeitet: Fahrgefühl wie 6.1.1) | 16.12. ~15:25 | Spielstand im CrazyGames-Konto (Data-Modul), Ghosts mit Platz in der Tagesliste, Werbe-Sperre, Gerät und sichere Ränder vom SDK, erster Lauf vereinfacht, Ergebnis-Karte nennt jede Belohnung, Belohnungs-Straße nach Lauf 10, Tagesbonus-Knopf nur wenn abholbar, Missionen hängen nicht mehr, Bestenliste öffnet auf Today, Lauf-Ziele passen zur Tagesstrecke, Ergebnis-Karte und Menü auf kleinen Bildschirmen, viele Fehler behoben; Fahrgefühl, Countdown und Werbetakt wie 6.1.1; Einzelheiten in uebersicht-v6.2.md |
| 6.2.1 | 17.12. 00:28 | 17.12. ~07:55 | Erster Lauf wieder wie 6.1.1 (Tor-Text, Start in der Pistenmitte, voller Steuer-Hinweis, Ziele ab Start, Luft-Tutorial ohne Extra-Stopps, Sprung-Tipp nach dem 2. Trick), keine Pause mehr bei Fokusverlust (Pause nur bei Tab-Wechsel, P, Esc), Grafik auf Touch-Geräten wie 6.1.1, Tablets ohne Maus bekommen Wisch-Hinweise; alles andere wie 6.2; Einzelheiten in update-v6.2.1.md |
| 6.2.2 | 17.12. ~11:45 | 17.12. ~11:35 (Basic Launch neu gestartet 17.12.) | Zurück auf 6.1.1 (Start, Fahrt, HUD, Tutorial, Ziele, Missionen, Ergebnis-Karte, Menü, Werbung, Grafik, Gerät); behalten: Spielstand im CrazyGames-Konto, Ghosts mit Platz in der Tagesliste und eigener letzter Lauf, "New map in:"-Countdown, Level-Belohnung genau einmal, Geschenk-Doppelklick, Serie bei Zeitumstellung, Bestwert neuer Spielstände; Einzelheiten in update-v6.2.2.md |
| 6.2.3 | 17.12. (Branch `claude/v6.2.3-final`, auf main `268d1f6`) | – | Wie 6.2.2, dazu: Konto-Speichern im ersten Lauf erst am Ende (Ziel, Pause, Tab-Wechsel, Schließen, Menü; ab Lauf 2 sofort), Werbe-Sperre nur bei angefragter Werbung (15 s Anfrage, 3 min sichtbare Zeit, späte Belohnung einmal), SDK-Meldungen höchstens 1/s, Ergebnis-Karte ignoriert Tipps aus der Fahrt (0,45 s), Banner nur unter der Karte, nach "Double it" keine direkte Zwischenwerbung, "No 3D"-Meldung, Ton nach iOS-Unterbrechung, gehaltenes Enter im Tagesbonus, Ghost-Speicher, gekürzte Zahlen im Menü; Lauf-Ziele, Missionen und "Daily bonus tomorrow!" bleiben wie 6.2.2; Einzelheiten in update-v6.2.3.md |
| 7.0 | 18.12. 02:43 (Code `3580224`, Branch `claude/v7` im Fork) | – | **Tagespokal**: Tagesliste schließt um 00:00 UTC, Platz 1-3 Gold, 4-10 Silber, 11-25+ Bronze; Status in Menü und Ergebnis-Karte ("Only 340 to Top 10!", "resets in"), Pokal-Moment am Folgetag mit Belohnung ohne Werbung (Pro-Kiste, Powder-Kiste, 2.000 Flakes), Regal im Locker, Pokale neben Namen, Reiter "Trophies", Pokale an Ghosts; Gerät (Desktop/Mobile) im Trichter und neue Ereignisse; Cover-Look (gelbe Mütze, Brett "Poster Pop", blauer Menü-Himmel, Logo gelb/pink, bunte Ghosts); Countdown robust gegen Tasten-Wiederholung, Fehler-Schutz je Bild; Worker v7 (zuerst deployen, `worker-v7.md`); erster Lauf wie 6.2.3 (nur Farben); Einzelheiten in update-v7.0.md |

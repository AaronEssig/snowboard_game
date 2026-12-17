# Shred Park 6.2.3

## Update notes (English, for CrazyGames)

**Smoother saves and rewards**

- When you are logged in, your first run is saved to your CrazyGames account at the finish line, so nothing is sent while you learn to ride.
- While a reward video loads or plays, the buttons wait for it, and a reward still arrives if the video ends late.
- From your second run on, run goals and missions always fit today's track.
- A tap that was still meant for the ride no longer presses a button on the results screen.
- Big numbers in the menu are shortened (1.2M), and a clear message replaces endless loading if your browser cannot show 3D.

## Kurz (Deutsch)

6.2.3 ist 6.2.2 (Commit `ee6b1c3`) plus einzelne Teile aus 6.2/6.2.1, die erst **nach** dem ersten Lauf, bei Werbung oder bei Fehlern wirken. Das Fahren im ersten Lauf ist wie in 6.2.2 und 6.1.1. Eine Ausnahme ist gewollt: Während des ersten Laufs geht der Spielstand nicht ins CrazyGames-Konto, sondern erst an der Ziellinie. Das war der letzte Unterschied zwischen 6.2.2 und 6.1.1 im ersten Lauf.

Neu bzw. zurück:

1. **Konto-Speichern nicht während des ersten Laufs** (neu): `save(d, holdCloud)` schreibt sofort auf das Gerät, hält im ersten Lauf aber das Schreiben ins CrazyGames-Data-Modul zurück. Nachgeholt wird an der Ziellinie, bei Pause, Tab-Wechsel, Schließen der Seite (`pagehide`) und beim Zurück ins Menü. Ab Lauf 2 geht jeder Stand sofort ins Konto (wie 6.2.2).
2. **Werbe-Sperre** aus 6.2:
   - Während ein Video angefragt wird oder läuft, sind die Knöpfe gesperrt, die Fahrt pausiert und Banner sind weg.
   - Zeitlimit 15 s für eine Anfrage.
   - Neu: Meldet das SDK nach dem Video-Start nichts mehr, ist das Spiel nach 3 Minuten wieder frei. Es zählt nur Zeit, in der das Spiel sichtbar ist (ein Klick auf die Anzeige hält das Video an, ohne dass etwas kaputt ist).
   - Startet eine Werbung während der Blende ins Menü, liegt keine Pause-Karte über dem Menü.
   - Die Belohnung kommt auch, wenn das Video zu spät endet, und höchstens einmal.
3. **Ergebnis-Karte:** Ein Tipp zählt erst, wenn der Finger frühestens 0,45 s nach dem Erscheinen der Karte aufgesetzt wird. Liegen Pause, Werbung oder ein Fenster (Kiste, Tagesbonus) über der Karte, zählen keine Tasten. Sonst sind die Tasten wie in 6.1.1.
4. **Lauf-Ziele und Missionen passend zur Tagesstrecke**, nur ab Lauf 2. Im ersten Lauf ist die Ziehung wie in 6.1.1.
5. **Kleinere Teile:**
   - Ghosts geben Speicher frei.
   - "No 3D"-Meldung ohne WebGL.
   - Das Tagesbonus-Fenster reagiert nicht auf ein gehaltenes Enter.
   - Der Ton startet nach einer iOS-Unterbrechung wieder.
   - Große Zahlen im Menü sind gekürzt, und dort steht "flakes" statt "points".
   - Ab Lauf 3 erscheint am ersten Tag einmal "Daily bonus tomorrow!" auf der Ergebnis-Karte.

Nicht zurück (bleibt wie 6.1.1/6.2.2):

- Ton-Freigabe beim Loslassen des Fingers.
- Gerät, Grafik und sichere Ränder vom SDK.
- Alles am Start-Tor und im ersten Lauf.
- Leertaste/Enter als "Ride again" und die Leertaste auf Knöpfen.
- Zeitlimit beim Senden an die Bestenliste.
- Pause hinter der Blende gesperrt.
- Tagesbonus-Knopf am Menü.
- Layout der Ergebnis-Karte.
- Belohnungs-Straße nach Lauf 10.
- Bestenliste auf "Today".

`input.ts`, `physics.ts`, `src/rider/*` und `src/world/*` sind seit 6.1.1 unverändert. Der Spielstand-Schlüssel `shred-park-v1` und `SCORE_VER` sind unverändert, und es gibt keinen Server- oder Datenbank-Eingriff.

Begründung jedes Teils, Messungen, Review und was belegt bzw. vermutet ist: `analyse-v6.2.3.md`.

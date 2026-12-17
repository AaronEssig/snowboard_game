# Shred Park 6.2.3

## Update notes (English, for CrazyGames)

**Smoother saves and rewards**

- Your progress is saved to your CrazyGames account at the finish line, when you pause or when you leave, so nothing is sent while you ride.
- While a reward video loads or plays, the buttons wait for it, and a reward still arrives if the video ends late.
- From your second run on, run goals and missions always fit today's track.
- The results screen ignores taps and keys that were still meant for the ride, so you do not skip it by accident.
- Big numbers in the menu are shortened (1.2M), and a clear message replaces endless loading if your browser cannot show 3D.

## Kurz (Deutsch)

6.2.3 ist 6.2.2 (Commit `ee6b1c3`) plus einzelne Teile aus 6.2/6.2.1, die erst **nach** dem ersten Lauf, bei Werbung oder bei Fehlern wirken. Der erste Lauf eines neuen Spielers ist wie in 6.2.2 und 6.1.1; einzige Ausnahme: Der Spielstand geht während der Fahrt nicht mehr ins CrazyGames-Konto, sondern erst an der Ziellinie (das war der letzte Unterschied zwischen 6.2.2 und 6.1.1 im ersten Lauf).

Neu bzw. zurück:

1. **Konto-Speichern nicht während der Fahrt** (neu): `save(d, holdCloud)` schreibt sofort auf das Gerät, hält aber das Schreiben ins CrazyGames-Data-Modul zurück, solange gefahren wird. Nachgeholt an der Ziellinie, bei Pause, Tab-Wechsel, Schließen der Seite (`pagehide`) und beim Zurück ins Menü.
2. **Werbe-Sperre** aus 6.2: Während ein Video angefragt wird oder läuft, sind Knöpfe gesperrt, die Fahrt pausiert, Banner sind weg; Zeitlimit 15 s für eine Anfrage; Belohnung kommt auch, wenn das Video zu spät endet.
3. **Ergebnis-Karte:** Tipps zählen erst, wenn der Finger nach 0,45 s neu aufgesetzt wurde; Enter/Leertaste erst nach 0,6 s; Fahrtasten brechen das automatische "Ride again" nicht mehr ab.
4. **Lauf-Ziele und Missionen passend zur Tagesstrecke** – nur ab Lauf 2 (erster Lauf: Ziehung wie 6.1.1).
5. **Kleinere Teile:** Ghosts geben Speicher frei, Bestenlisten-Senden mit 8-s-Zeitlimit, "No 3D"-Meldung ohne WebGL, Tagesbonus-Fenster schluckt gehaltene Tasten, Ton startet nach einer iOS-Unterbrechung wieder, große Zahlen im Menü gekürzt, "flakes" statt "points" im Menü, ab Lauf 3 am ersten Tag einmal "Daily bonus tomorrow!" auf der Ergebnis-Karte.

Nicht zurück (bleibt wie 6.1.1/6.2.2): Ton-Freigabe beim Loslassen des Fingers, Gerät/Grafik/sichere Ränder vom SDK, alles am Start-Tor und im ersten Lauf, Tagesbonus-Knopf am Menü, Layout der Ergebnis-Karte, Belohnungs-Straße nach Lauf 10, Bestenliste auf "Today".

`input.ts`, `physics.ts`, `src/rider/*` und `src/world/*` sind seit 6.1.1 unverändert. Spielstand-Schlüssel `shred-park-v1` und `SCORE_VER` unverändert, kein Server- oder Datenbank-Eingriff.

Begründung jedes Teils, Messungen und was belegt bzw. vermutet ist: `analyse-v6.2.3.md`.

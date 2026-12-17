# Shred Park 6.2.2

## Update notes (English, for CrazyGames)

**Back to the classic ride**

- The ride, the menu and the results screen are back to how they were before 6.2.
- Your progress stays saved to your CrazyGames account, so you can keep playing on any device.
- Ghosts still show their place on today's leaderboard (#1, #2, #3 in gold, silver and bronze), and your own last run still rides along.

## Kurz (Deutsch)

6.2.2 ist 6.1.1 (Commit 4c9d643) plus nur diese Teile aus 6.2:

1. **Spielstand im CrazyGames-Konto** (Data-Modul): `src/save.ts` unverändert aus 6.2/6.2.1, dazu in `game.ts` der Abgleich beim Start, nach An- oder Abmeldung (nur im Menü oder hinter der Blende) und das Übernehmen eines Konto-Stands; in `ads.ts` der Zugriff auf den Speicher des gerade angemeldeten Kontos. Wer in 6.2/6.2.1 schon einen Konto-Stand hat, behält ihn. Spielstand-Schlüssel und SCORE_VER unverändert.
2. **Ghosts mit Platz in der Tagesliste** ("#3 Bob", Top 3 in Gold/Silber/Bronze) und der eigene letzte Lauf als Ghost: Namensschild in `ghosts.ts`, Platz aus der Tagesliste in `leaderboard.ts`. Laden der Ghosts wie 6.1.1.
3. **"New map in:"-Countdown** über Play (war schon in 6.1.1).
4. **Fehlerbehebungen ohne Bezug zum Lauf:** Level-Belohnung genau einmal (`lvlPaid`, gezahlt wie in 6.1.1 auf der Ergebnis-Karte), Geschenk-Kiste geht bei Doppelklick nicht verloren, Tagesbonus-Serie am Tag der Zeitumstellung, Bestwert neuer Spielstände bleibt (in `save.ts`).

Alles andere ist wieder 6.1.1: Start, Laden, Startbild, Fahrt, HUD, Tutorial, Hinweise, Lauf-Ziele, Missionen, Ergebnis-Karte, Belohnungs-Straße (endet wieder nach Lauf 10), Menü, Tagesbonus-Fenster, Bestenliste (öffnet wieder auf "All"), Werbung (Meldung von Start/Stopp, keine Werbe-Sperre, kein Zeitlimit), Grafik und Gerät/Eingabe (keine SDK-Geräteerkennung), Texte, `index.html`, `style.css`, `main.ts`, `audio.ts`.
`input.ts` und `physics.ts` sind seit 6.1.1 unverändert.

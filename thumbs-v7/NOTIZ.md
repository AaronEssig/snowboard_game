# Vorschaubilder und Vorschauvideos v7 (Entwürfe)

Ziel: höhere CTR (Desktop 1,94 % auf mindestens 2,56 %, Mobile 3,67 % auf mindestens 3,95 %).
Alles hier sind Entwürfe. Nichts davon ist hochgeladen, und am Spiel-Code wurde nichts geändert.

## Empfehlung

**Die stärkste Skizze ist B ("Schafft er das?").** Das ist eine Einschätzung, keine Messung.
Ob die CTR wirklich steigt, zeigt erst das Portal nach dem Wechsel.

Warum B:
- **Das Gesicht ist bei 230 px am größten.** Es füllt etwa ein Drittel der Kachel (siehe `kacheltest-230px.png`).
  Weit offene Augen und offener Mund lesen sich auch auf dem Handy sofort.
- **B ist das hellste Bild.** Weiß-blauer Gletscher-Schnee hebt sich am stärksten vom dunklen CrazyGames-Hintergrund ab.
  Die orange Jacke ist die Gegenfarbe zum Blau.
- **Eine Figur, eine Frage.** Der Fahrer schaut nach oben, sein Schatten liegt weit unten.
  Das erzeugt die Frage "Schafft er das?" ohne Text.
- **Ruhig.** Bei 230 px sind A und C deutlich unruhiger.

Schwächen von B:
- Bei 230 px ist der Schatten unten klein. Die Höhe liest man erst ab etwa 300 px gut.
- Von der Strecke sieht man wenig: kaum Sprünge, keine Ghosts.

**Vorschlag:** B als neues Haupt-Cover. A nur über Weihnachten (bis etwa 26.12.), danach zurück zu B.
C ist die Variante für später: Cover-Tests ("artwork experiments", je die Hälfte der Spieler sieht ein Cover) gibt es bei CrazyGames erst nach dem Full Launch.
Im Basic Launch heißt ein Wechsel: normales Art-Update, das sofort live geht, und Vorher-nachher-Vergleich im Portal.

## Die drei Skizzen

| Skizze | Idee | Stärke | Schwäche |
|---|---|---|---|
| A Weihnachten | Fahrer mit Weihnachtsmütze über einer riesigen Schanze, Lichterketten, fliegende Geschenk-Kisten, Abenddämmerung, Schneefall | passt zur Saison und zum CrazyGames-Tag "Christmas"; viel los | Gesicht klein; dunkler Himmel, also wenig Kontrast zum dunklen Seiten-Hintergrund |
| B "Schafft er das?" | Gesicht groß und nah, halb Freude, halb Schreck; darunter großer Abstand bis zum Boden; Bewegungslinien; Schnee-Spur | größtes Gesicht, hellstes Bild, ein klarer Gedanke | Höhe bei 230 px nur angedeutet; zeigt wenig vom Spiel |
| C Ghost-Rennen | unser Fahrer vorne mit Jubel-Gesicht; dahinter drei leuchtende, durchsichtige Ghosts (#1 SnowQueen, #2 Kai, #3 PowderPete) mit den Rang-Schildern aus dem Spiel | zeigt, was Shred Park besonders macht: gegen andere Fahrer antreten; bunt und hell | mehr Figuren, also unruhiger; Namen erst ab etwa 300 px lesbar, darunter nur farbige Schilder |

Jede Skizze gibt es in drei Formaten: `cover-landscape-1920x1080.png`, `cover-portrait-800x1200.png`, `cover-square-800x800.png`.
Der einzige Text ist der Titel "Shred Park", kleiner als auf den bisherigen Covern.
Keine Rahmen, keine Logos, keine Collagen.

**Ecke oben links frei:** Dort kann CrazyGames Labels einblenden, und dort soll nichts Wichtiges stehen ("Show label zone" in der CG-Doku zu Artwork-Experimenten).
Die Größe dieser Zone nennt die Doku nicht. Freigehalten sind hier die linken 30 % der Breite und die oberen 22 % der Höhe: kein Titel, kein Gesicht, keine Rang-Schilder.
Bei B ragt in allen drei Formaten höchstens der Rand der Mütze hinein, das Gesicht nicht.
Zum Vergleich: Die aktuellen Cover haben den Titel genau in dieser Ecke.

## Videos

`video/preview-landscape-1920x1080.mp4` und `video/preview-portrait-1080x1620.mp4` (2:3).
Beide sind 15,8 s lang, haben 30 Bilder/s, H.264 und keinen Ton.
Es gibt keinen Text außer dem Spiel selbst, keinen Mauszeiger, kein "Play Now" und keine schwarzen Übergänge.

Es ist eine einzige echte Fahrt, harte Schnitte, gleiche Reihenfolge in beiden Formaten:

| Zeit im Video | Was passiert |
|---|---|
| 0,0–2,4 s | Absprung schon nach 0,4 s, Double Cork 720 mit Grab, perfekte Landung (+2.250) |
| 2,4–4,2 s | PowderPete (#3) überholt, unser Fahrer zieht knapp wieder vorbei |
| 4,2–6,1 s | Triple Cork 360 von einer L-Schanze |
| 6,1–7,3 s | Backflip, dabei Überholen von Kai (#2) und PowderPete |
| 7,3–8,3 s | Double Cork 360 mit Grab |
| 8,3–9,9 s | Punkte gesichert, ON FIRE (×1,5) |
| 9,9–12,1 s | größter Sprung des Laufs, Triple Cork 720 im ON-FIRE-Zustand |
| 12,1–13,2 s | Ziel-Banner |
| 13,2–15,8 s | Ergebnis-Karte "New best!" mit Hochzählen (quer 17.180, hoch 16.680) |

Die Grab-Namen und die Endsumme unterscheiden sich zwischen quer und hoch leicht.
Ablauf, Zeiten und Punkte im Lauf (15.330) sind gleich.

## Wie das gemacht wurde

- **Echte Szenen aus dem Spiel** (Stand main `268d1f6`), lokal im Entwicklungs-Server mit dem Renderer des Spiels gerendert.
  Keine Bild-KI.
- **Bilder:** Kamera frei gesetzt, 2- bis 3-fach größer gerendert und verkleinert, danach der Titel in der Schrift des Spiels (Lilita One) gesetzt.
  Nur in der Szene, zur Laufzeit, kamen dazu:
  - Weihnachtsmütze, Lichterketten, Schneefall;
  - Geschenk-Kisten, nachgebaut wie die Kisten im Spiel;
  - in B Bewegungslinien, Schnee-Spur und ein weicher Schatten.
  - In A, B und C ist das Gesicht stärker als im Spiel (im Spiel lächelt der Fahrer nur klein).
  - In C leuchten die Ghosts stärker, und die Rang-Schilder sind größer als im Spiel.
- **Videos:** Ein Bot fährt eine echte Tagesstrecke des Spiels (28.12.2026) mit vier Ghosts.
  Jedes Bild wurde Schritt für Schritt mit fester Uhr aufgenommen und in Spielzeit geschnitten.
  Die Ergebnis-Karte läuft im Basic-Launch-Modus, deshalb fehlt dort wie im echten Spiel der Werbe-Knopf "Double it".
- **Ghosts, Bestenliste und Server sind gemockt.**
  - Die vier Ghosts (SnowQueen, Kai, PowderPete, Mila_99) sind erfundene Namen.
  - Ihre Fahrlinien wurden lokal mit Bots aufgenommen, im gleichen Datenformat wie echte Ghosts. Es sind keine Daten echter Spieler.
  - `workers.dev` und `crazygames.com` waren im Browser gesperrt. Es ging keine einzige Anfrage nach außen (0 gesperrte Anfragen, 0 Fehler).

## Prüfen vor dem Hochladen

- Auf CrazyGames bei echter Größe ansehen (Startseite, Kategorie "Sports", Handy).
- Beide Videos enden mit der Ergebnis-Karte "New best!". Ohne Karte wären sie nur 13,2 s lang, also unter 15 s. Deshalb ist die Karte drin.
- Die Videos haben je 11–15 MB. Falls CrazyGames eine kleinere Datei verlangt, lassen sie sich ohne sichtbaren Verlust neu kodieren.

# Shred Park

Schnelles Low-Poly-Snowboardspiel für den Browser (Three.js, Vite, TypeScript). Ein Lauf dauert etwa eine Minute. Jeden Tag (UTC) gibt es eine neue Strecke für alle, mit Kickern, Big Air, Halfpipe, Rails und Rollers; jede Abfahrt spielt in einer von 5 Welten. Verschiedene Tricks hintereinander ergeben eine Combo mit Multiplikator (+0,3 je neuem Trick, bis ×3; Wiederholungen zählen weniger, nach 8 Tricks wird die Combo automatisch gesichert). Gesicherte Combos füllen die Hype-Leiste; ist sie voll, ist man 8 Sekunden ON FIRE (alle Punkte ×1,5). Mit den Flocken kauft man bessere Boards oder öffnet Kisten mit Board-Designs, Outfits und Schnee-Spuren.

## Steuerung

Alles mit einem Daumen, irgendwo auf dem Bildschirm. Es gibt keine Knöpfe im Spiel.

| | PC | Handy |
|---|---|---|
| Lenken | A / D oder Pfeiltasten | Daumen auflegen und seitlich ziehen |
| Springen (auch auf flachem Schnee, von Rails) | ↑ / W / Leertaste | nach oben wischen |
| In der Luft: Drehung | ← / → | seitlich wischen (jeder Wischer +360°) |
| In der Luft: Salto | ↑ | nach oben wischen |
| In der Luft: Grab | ↓ halten | nach unten wischen und Finger liegen lassen |

Kicker springen automatisch ab und haben eine Landehilfe. Wer nicht lenkt, folgt sanft der Piste. Stürze gibt es nur bei zu später oder zu viel Drehung; harte Landungen werden nur wackelig. Eine saubere Landung gibt einen kurzen Tempo-Schub.

## Werbung (CrazyGames)

`src/ads.ts` nutzt das CrazyGames SDK v3, wenn es geladen ist:

- Video zwischen zwei Läufen (Midgame) bei „Ride again“ (Knopf, Taste oder abgelaufener Countdown, wie in 6.1.1), frühestens ab Lauf 6 und höchstens jeden zweiten Lauf; wie oft wirklich eins kommt, regelt das SDK
- Solange eine Werbung angefragt ist oder läuft, ist das Spiel gesperrt, und während sie läuft, ist es stumm; kommt keine Antwort, geht es nach 15 Sekunden von selbst weiter (startet das Video danach doch noch, hält die Fahrt an und die Belohnung wird nachgereicht)
- Belohnungs-Videos: „Double it“ auf der Ergebnis-Karte und eine Gratis-Kiste im Menü (alle 10 Minuten)
- Banner nur im Menü und auf der Ergebnis-Karte, nie während der Fahrt
- `gameplayStart`/`gameplayStop` bei Fahrt, Pause und Ziel; Ton aus während der Werbung

Werbe-Knöpfe und Banner erscheinen nur, wenn das SDK für diese Werbeart wirklich Werbung erlaubt. Im Basic Launch, mit Adblocker oder für Bots bleiben sie unsichtbar, und nach einem Fehlschlag macht der Knopf 90 Sekunden Pause.

Ohne SDK (normale Web-Version) gibt es keine Werbung. Mit `?ads=demo` in der Adresse zeigt das Spiel Platzhalter, damit man Ablauf und Layout prüfen kann.

## Bestenliste

Im Startmenü steht eine Top 10 mit den Reitern Today, Week und All time (UTC, Woche ab Montag); sie öffnet auf Today. Jeder fertige Lauf wird eingetragen.

- Mit Server: `VITE_LB_URL=https://… npm run build:crazygames` baut die Adresse des Servers ein. Der Server liegt in `server/` (Cloudflare Worker + D1, Anleitung in `server/README.md`).
- Ohne Server: Die Tafel zeigt die eigenen besten Läufe auf diesem Gerät.
- Namen: Angemeldete CrazyGames-Spieler erscheinen mit ihrem CrazyGames-Namen (der Server prüft den Anmelde-Nachweis), Gäste als „Rider“ + 4 Ziffern. Freie Namen gibt es nicht.
- Die eingebaute CrazyGames-Bestenliste lässt sich im Spiel nicht auslesen und gibt es nur auf Einladung und nur wöchentlich; deshalb der eigene Server.

## Speichern

Der Spielstand liegt als ein JSON-Eintrag unter `shred-park-v1` (`src/save.ts`). Auf CrazyGames speichert das Spiel über das Data-Modul des SDK: Gäste auf dem Gerät, angemeldete Spieler in ihrem CrazyGames-Konto (auf jedem Gerät derselbe Stand). Meldet sich ein Gast mitten im Spiel an, übernimmt das Spiel den Stand des Kontos; ist das Konto leer, wandert der Gast-Fortschritt hinein. Im Developer Portal muss **Progress Save** dafür auf „Data Module“ stehen. Ohne SDK bleibt es beim Speicher des Browsers. Auf dem Gerät hat jedes Konto seine eigene Kopie (`shred-park-v1@Name`), der Gast-Stand bleibt unter `shred-park-v1` liegen. Jeder Spielstand trägt eine Kennung (`sid`): Haben die Kopie eines Kontos auf dem Gerät und der Stand bei der Plattform verschiedene Kennungen, gilt die Plattform; sonst gewinnt der weitere. Auf dem Gerät wird dabei nichts überschrieben: ein verdrängter Stand bleibt unter `shred-park-v1~<sid>@<Name>` liegen und kommt zurück, sobald die Plattform wieder einen Stand seiner Herkunft liefert. Zwei kleine Merker gehören dazu: `shred-park-old` (in welches Konto der Stand von vor 6.2 auf diesem Gerät eingezogen ist) und `shred-park-seed` (welchen Gast-Stand die Plattform bei einer Anmeldung mitten im Spiel übernommen hat). Die Regeln stehen ausführlich bei `linkCloud` in `src/save.ts`. Ein Stand, mit dem nie gefahren wurde, legt im Konto nichts an. Eine Fassung vor 6.2 kennt die Konto-Kopien nicht, darum nach 6.2 nicht mehr zurückgehen. Neue Felder im Spielstand brauchen einen sicheren Vorgabewert in `DEFAULT_SAVE`; der Schlüssel `shred-park-v1` darf nie umbenannt werden.

## Entwickeln

```bash
npm install
npm run dev
```

`npm run build` baut nach `dist/`, `npm run build:crazygames` nach `dist-crazygames/`.

## Aufbau

- `src/world/` Strecke (Höhenfunktion, Zufallssektionen), Park-Elemente, Darstellung in Chunks, Himmel
- `src/rider/` Fahrphysik, Trick-Planung, Fahrer-Modell mit IK, Board-Grafiken
- `src/fx/` Schneespray, Spur, Speed-Linien, Bewegungsunschärfe
- `src/ui/` HUD, Menü, Shop, Kisten
- `src/game.ts` Spielablauf, Punkte, Combos, Speichern

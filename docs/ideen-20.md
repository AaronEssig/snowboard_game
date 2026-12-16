# Shred Park: 20 große Ideen für die nächsten Versionen

Stand: 16. Dezember 2026, nach 6.2, mit der Statistik des Besitzers vom 16.12. **Nur eine Liste. Nichts davon ist gebaut, und nichts wird gebaut, bevor der Besitzer entschieden hat.**

## Was die Zahlen sagen

Aus der Statistik des Besitzers (eigener Trichter und CrazyGames-Dashboard, 11.–16.12.2026):

| Zahl | Wert | Was daraus folgt |
|---|---|---|
| Lauf 10 erreicht | vor 6.1: 8–11 %, am 16.12. (erster Tag ganz mit 6.1.1, Stand 11 Uhr UTC, 131 Geräte): 15 % | Tagesstrecke, Ghosts und Countdown wirken. Darauf aufbauen, nichts daneben stellen. |
| Über 15 Minuten gespielt | vor 6.1: 5–6 %, am 16.12.: 10 % | wie oben |
| Lauf 1 → Lauf 2 (6.1.1) | 84 % → 55 % | der größte Abgang innerhalb einer Sitzung |
| Wiederkehrende Spieler (CrazyGames) | 7,3 %, "Bottom 20 %", Grenze etwa 13 % | die schwächste Zahl auf der Plattform, also der größte Hebel |
| Spielzeit, Gameplay Conversion | 5:24 min, 66,1 %: Mittelfeld | ordentlich, aber nicht das Problem |
| Bester Lauf des Tages | von 43.086 (11.12.) auf 148.170 (16.12.) | Die Spitze wird schnell besser; für die meisten ist Platz 1 bald unerreichbar. |

Daraus: Ganz oben stehen Ideen, die einen konkreten Grund geben, **morgen** wiederzukommen, und Ideen, die aus den Ghosts ein Ziel für **den nächsten Lauf** machen. Beide bauen auf Tagesstrecke, Ghosts und Countdown auf. Was ein neues Fundament braucht (Mehrspieler in Echtzeit, Crews), steht weiter unten.

Reihenfolge: erwartete Wirkung auf die schwachen Zahlen oben (wiederkehrende Spieler, Lauf 1 → 2) geteilt durch Aufwand. Aufwand ist grob in Arbeitstagen für einen Entwickler geschätzt, inklusive Testen. Wirkung und Aufwand sind **Schätzungen**, keine Messwerte.

Was jede Idee mitbringt:

- **Was es ist** und wie es sich für den Spieler anfühlt
- **Warum** es Spieler länger hält oder öfter zurückbringt
- **Wie es passt** zu Ghosts, Tagesstrecke, Bestenliste, Kisten und Boards
- **Aufwand und Risiko**
- **Messen**: woran man nach dem Einbau sieht, ob es wirkt (mit einer Schwelle, ab der man es zurücknimmt)

Allgemeine Regel fürs Messen: Jede Idee einzeln ausliefern, nicht drei auf einmal. Die eigene Statistik (Lauf 1, 2, 3, 10, über 15 Minuten, "zurück") und die CrazyGames-Zahlen (wiederkehrende Spieler, Spielzeit) eine Woche vorher und eine Woche nachher vergleichen. Bei etwa 300 Geräten pro Tag sind Unterschiede unter 4–5 Prozentpunkten Zufall (Lesehinweis der Statistik); vor einer Entscheidung mindestens 500 Starts abwarten.

---

## Übersicht

| # | Idee | Wirkung | Aufwand | Baut auf |
|---|------|---------|---------|----------|
| 1 | Tagespokal und Wochen-Cup | hoch | mittel (5–8 Tage) | Tagesliste, Bestenliste "Week", Kisten |
| 2 | Rivale des Tages | hoch | mittel (5–7 Tage) | Ghosts mit Platz, Tagesliste |
| 3 | Regel des Tages, mit Vorschau auf morgen | mittel bis hoch | niedrig bis mittel (3–6 Tage) | Tagesstrecke, Countdown |
| 4 | 7-Tage-Kalender mit Serienschutz | mittel | niedrig (2–3 Tage) | Tagesbonus |
| 5 | "Du wurdest überholt" beim Wiederkommen | mittel | niedrig (2–4 Tage) | Tagesliste, Ghosts |
| 6 | Trick-Buch | mittel | niedrig bis mittel (4–6 Tage) | Trick-Namen, Missionen |
| 7 | Der Lauf von Platz 1 im Menü | mittel | niedrig bis mittel (3–5 Tage) | Ghosts, Tagesliste |
| 8 | Event-Wochenenden ohne neue Version | mittel | niedrig bis mittel (4–6 Tage) | Welten, Kisten, Golden Run |
| 9 | Gemeinsames Tagesziel aller Spieler | mittel | mittel (4–6 Tage) | Server-Statistik |
| 10 | Freunde herausfordern (Einladungslink) | mittel, unsicher | mittel (5–8 Tage) | Ghosts, Tagesstrecke |
| 11 | Titel auf Namensschild und Bestenliste | mittel | mittel (5–7 Tage) | Ghost-Schilder, Bestenliste |
| 12 | Saison mit freiem Belohnungspfad | hoch | mittel bis hoch (8–12 Tage) | Level, Belohnungs-Straße, Kisten |
| 13 | Ligen | hoch | hoch (12–18 Tage) | Wochenliste, Seltenheits-Namen |
| 14 | Kurzmodi: Big Air und Rail Jam | mittel | mittel (6–10 Tage) | Kicker, Rails, Tagesliste |
| 15 | Karriere-Berg mit festen Strecken | mittel bis hoch | mittel bis hoch (8–14 Tage) | Streckengenerator, Ghosts |
| 16 | Rennen gegen die Ghosts | mittel | mittel (5–8 Tage) | Ghosts, Fortschrittsleiste |
| 17 | Board-Meisterschaft | niedrig bis mittel | niedrig bis mittel (3–5 Tage) | Boards, Kisten |
| 18 | Crews | mittel | hoch (12–20 Tage) | Bestenliste, Konten |
| 19 | Clip oder Karte vom besten Trick teilen | niedrig bis mittel | mittel bis hoch (6–10 Tage) | Ghost-Aufzeichnung |
| 20 | Live-Rennen zu viert | hoch, aber unsicher | sehr hoch (25+ Tage) | Tagesstrecke, Ghosts |

---

## 1. Tagespokal und Wochen-Cup

**Was es ist.** Um 0 Uhr UTC, wenn "New map in:" abläuft, wird die Tagesliste eingefroren. Wer gestern gefahren ist, bekommt beim nächsten Start seinen Tagespokal: "Gestern: Platz 37 von 241, Bronze, +1.500 Flocken". Gold für die Top 10, Silber für die Top 25 %, Bronze für alle, die einen Lauf beendet haben. Auf der Ergebnis-Karte des letzten Laufs steht dazu nur eine Zeile: "Your place is final at 0:00 UTC: come back for your trophy". Dasselbe einmal pro Woche mit der Wochenliste: Am Montag wird sie eingefroren, die Top 10 bekommen eine Cup-Kiste mit Teilen, die es nur dort gibt, und der eigene Wochenplatz steht in der Bestenliste ("Cup ends in 2d 4h"), nicht über Play.

**Warum.** Die schwächste Zahl auf CrazyGames sind die wiederkehrenden Spieler (7,3 %, Grenze zum Mittelfeld etwa 13 %). Der Countdown sagt heute, dass morgen etwas Neues kommt; der Pokal sagt, dass morgen etwas **für dich** wartet, und zwar auch für den, der nie in die Top 10 kommt. Der Wochen-Cup trägt das über mehrere Tage.

**Wie es passt.** Tagesliste, Wochenliste, Kisten und Seltenheiten gibt es. Der Tagesbonus-Knopf über Play erscheint schon jetzt nur, wenn etwas abzuholen ist; der Pokal kann denselben Platz nutzen ("Trophy: Claim"), so bleibt über Play nur "New map in:".

**Aufwand und Risiko.** Server 2–3 Tage: Endstand je Tag und Woche festhalten (die Daten liegen in D1 schon vor) und ein Abruf "mein Platz gestern". Spiel 3–5 Tage: Pokal-Fenster, Pokal-Regal, Cup-Kiste. Risiko: Ein Preis lädt zum Schummeln ein. Vorher eine Plausibilitätsprüfung auf dem Server (Höchstpunkte je Streckenlänge). Mit dem Fahrgefühl von 6.1.1 ist Spammen keine Abkürzung. Bronze für jeden beendeten Lauf heißt auch: ein offener Tab bekommt Bronze; deshalb ist Bronze eine kleine Belohnung, und der Pokal zählt nur einmal am Tag.

**Messen.** Wiederkehrende Spieler auf CrazyGames und "zurück" im eigenen Trichter, dazu der Anteil, der den Pokal abholt. Ausbauen ab 10 % wiederkehrenden Spielern; zurücknehmen, wenn die Zahl nach zwei Wochen nicht über 7,3 % steigt.

## 2. Rivale des Tages

**Was es ist.** Jeden Tag bekommt jeder Spieler einen persönlichen Gegner: den Ghost, der in der Tagesliste knapp über ihm steht. Vor dem Lauf steht über Play nichts Neues, aber auf der Strecke fährt dieser Ghost mit auffälligem Schild ("#37 Rider4821, dein Rivale"). Schlägt man ihn, rückt der nächste nach. Auf der Ergebnis-Karte: "Rivale geschlagen, nächster: #31, 900 Punkte über dir."

**Warum.** Der größte Abgang innerhalb einer Sitzung liegt zwischen Lauf 1 und Lauf 2 (84 % → 55 % in 6.1.1). Die Top 10 sind für fast alle unerreichbar (bester Lauf am 16.12.: 148.170). Ein Gegner, der nur 1.000 Punkte weiter ist, ist ein Ziel für genau den nächsten Lauf, auch schon nach Lauf 1. Das ist der Grund für "noch ein Lauf", und er erneuert sich jeden Tag mit der Strecke.

**Wie es passt.** Nutzt alles, was es schon gibt: Ghost-Aufzeichnung, Tagesliste, das neue Platz-Schild. Der Server hebt heute nur die 10 besten Ghosts je Strecke auf; dafür müsste er mehr aufheben (etwa die besten 300) und einen Abruf "Ghost knapp über Punktzahl X" anbieten.

**Aufwand und Risiko.** Server: Ghost-Tabelle größer, ein neuer Abruf, 1–2 Tage. Spiel: Auswahl, Schild, Ergebnis-Zeile, 3–4 Tage. Risiko: Speicher (ein Ghost ist einige KB groß, 300 je Tag sind unkritisch für D1), und schlechte Rivalen, wenn kaum jemand spielt (dann einen eigenen alten Lauf nehmen).

**Messen.** Lauf 2 (heute 55 %) und Lauf 10 (heute 13–15 %). Ausbauen, wenn Lauf 2 nach 500 Starts mehr als 5 Punkte steigt; zurücknehmen, wenn Lauf 2 oder Lauf 10 fallen.

## 3. Regel des Tages

**Was es ist.** Die Tagesstrecke bekommt eine Tagesregel, für alle gleich: "Big Air Day" (Sprünge zählen doppelt), "Rail Day", "Grab Day", "Night Run" (dunkle Welt, Licht am Fahrer), "Switch Day". Sie steht klein auf dem Startbild und in der Tagesliste, nicht dauerhaft über Play. Wichtig ist die Vorschau: Auf der Ergebnis-Karte steht in der Zeile des Countdowns, was morgen kommt ("Tomorrow: Rail Day"). Wer geht, weiß, worauf er sich morgen freuen kann.

**Warum.** Der Countdown "New map in:" verspricht etwas Neues. Mit einer Regel fühlt sich jeder Tag anders an, nicht nur die Strecke. Gute Spieler müssen ihre Linie neu finden.

**Wie es passt.** Hängt am Tages-Seed wie die Strecke, also für alle gleich und ohne Server. Die meisten Regeln sind nur Punkte-Faktoren; "Night Run" nutzt die vorhandenen Welten.

**Aufwand und Risiko.** 3–6 Tage. Risiko: Eine Regel, die die Physik ändert (weniger Schwerkraft), verschiebt die Schwierigkeit. Am Anfang nur Punkte-Regeln und Optik.

**Messen.** Wiederkehrende Spieler und Sitzungen pro Tag. Zurücknehmen, wenn Lauf 3 oder Lauf 10 an Regel-Tagen mehr als 4–5 Punkte unter normalen Tagen liegen.

## 4. 7-Tage-Kalender mit Serienschutz

**Was es ist.** Der Tagesbonus wird ein sichtbarer Kalender mit 7 Feldern, Tag 7 ist eine große Belohnung (Pro Crate). Wer einen Tag verpasst, kann die Serie einmal pro Woche mit einem freiwilligen Video retten ("Save your streak").

**Warum.** Eine sichtbare Serie hält Leute in den ersten Tagen (Tag 2 bis 7), genau dort, wo die meisten wegbleiben. Der Serienschutz verhindert, dass ein verpasster Tag den Spieler ganz verliert.

**Wie es passt.** Tagesbonus und Serie sind schon im Spielstand. Der Knopf erscheint weiter nur, wenn etwas abzuholen ist.

**Aufwand und Risiko.** 2–3 Tage. Risiko gering. Das Video muss freiwillig bleiben und gleich groß wie "Nein danke" sein (CrazyGames-Regel).

**Messen.** Wiederkehr an Tag 2 bis 7, Länge der Serien, Zahl der Belohnungs-Videos.

## 5. "Du wurdest überholt" beim Wiederkommen

**Was es ist.** Das Spiel merkt sich den eigenen Tagesplatz beim letzten Lauf. Kommt man zurück und ist abgerutscht, erscheint einmal: "Rider4821 hat dich überholt. Du bist jetzt #12 (vorher #9)." Mit einem Knopf "Hol dir den Platz zurück", der direkt den Lauf startet, mit diesem Ghost auf der Strecke.

**Warum.** Verlust wiegt schwerer als Gewinn. Wer überholt wurde, will zurück. Das macht aus einem Besuch zwei, solange es die Tagesstrecke gibt.

**Wie es passt.** Nutzt die Tagesliste und die Ghosts. Kein neuer Server-Abruf nötig, wenn der Überholer unter den aufgehobenen Ghosts ist.

**Aufwand und Risiko.** 2–4 Tage. Risiko: wirkt nur bei Spielern, die überhaupt einen Platz in der Liste haben, die sie sehen. Mit Idee 2 zusammen wirkt es auch weiter unten.

**Messen.** Läufe pro Besuch bei zurückkehrenden Spielern, Klickrate auf den Knopf.

## 6. Trick-Buch

**Was es ist.** Ein Sammelbuch mit rund 60 benannten Tricks (Spins, Flips, Grabs, Switch, Rails und Kombinationen). Der erste gelandete Trick jeder Art trägt sich ein und gibt Flocken; seltene Tricks brauchen den XXL-Kicker oder ein gutes Board. Im Menü: "Trick book 34/60".

**Warum.** Gibt guten Spielern Ziele jenseits der Punkte und lenkt sie zu Abwechslung (die Combo bestraft Wiederholungen ohnehin). Lange Ziele halten über Wochen.

**Wie es passt.** Trick-Namen und Missionen sind da. Reines Spiel-Feature, kein Server.

**Aufwand und Risiko.** 4–6 Tage. Risiko: Belohnungen dürfen die Bestenliste nicht verzerren (nur Flocken und Kosmetik, keine Punkte).

**Messen.** Verschiedene Tricks pro Lauf, Anteil Sitzungen über 15 Minuten, Tag-7.

## 7. Der Lauf von Platz 1 im Menü

**Was es ist.** Hinter dem Menü fährt der heutige Platz 1 seinen Lauf auf der heutigen Strecke ab, mit Namen und Punkten. Ein Knopf "Race #1" startet den Lauf mit diesem Ghost vorneweg.

**Warum.** Zeigt sofort, was auf der Strecke möglich ist, und lehrt Linien und Tricks. Macht das Menü lebendig und verbindet es mit der Tagesliste.

**Wie es passt.** Ghost-Wiedergabe und Kamera gibt es; das Menü zeigt heute die Strecke.

**Aufwand und Risiko.** 3–5 Tage. Risiko: Leistung im Menü auf schwachen Handys (dort nur ein Standbild oder abschalten).

**Messen.** Klickrate auf Play aus dem Menü, Tag-1.

## 8. Event-Wochenenden ohne neue Version

**Was es ist.** Der Server liefert eine kleine Einstellung (Event-Name, Zeitraum, Typ). Typen: "Gold Rush" (doppelte Flocken), "Neon Night" (eigene Welt und Spur), "Crate Weekend" (Event-Kiste). Im Menü erscheint das Event nur, solange es läuft.

**Warum.** Gibt einen Grund, am Wochenende zurückzukommen, und lässt sich ohne neuen Upload bei CrazyGames planen.

**Wie es passt.** Welten, Golden Run und Kisten sind da. Neu ist nur der Abruf der Einstellung mit sicherem Standard, wenn der Server nicht antwortet.

**Aufwand und Risiko.** 4–6 Tage. Risiko: eine falsche Einstellung trifft alle; deshalb nur wenige feste Event-Typen, keine freien Werte.

**Messen.** Aktive Spieler am Wochenende, Sitzungen pro Spieler am Event-Tag.

## 9. Gemeinsames Tagesziel aller Spieler

**Was es ist.** "Heute zusammen: 50.000 Backflips." Ein Balken in der Bestenliste zeigt den Stand aller Spieler. Wird das Ziel erreicht, bekommen alle, die mitgefahren sind, am nächsten Tag eine Kiste.

**Warum.** Das Gefühl, Teil einer Menge zu sein, und ein Grund, am nächsten Tag die Belohnung abzuholen.

**Wie es passt.** Der Server zählt schon Läufe pro Stunde; ein Zähler je Tag mehr. Die Zahl kommt mit jedem Lauf zum Server.

**Aufwand und Risiko.** 4–6 Tage. Risiko: bei wenigen Spielern zu hohe Ziele (Ziel aus den Spielern des Vortags berechnen).

**Messen.** Tag-1-Wiederkehr, Läufe pro Tag.

## 10. Freunde herausfordern

**Was es ist.** Auf der Ergebnis-Karte "Challenge a friend". Das SDK von CrazyGames erzeugt einen Einladungslink mit Parametern (Strecke und eigener Ghost). Der Freund öffnet das Spiel und fährt gegen genau diesen Lauf; danach steht dort "Du hast Max um 2.300 geschlagen".

**Warum.** Persönliche Rivalität ist der stärkste Grund für eine Revanche, und jeder Link kann neue Spieler bringen.

**Wie es passt.** Ghosts und Tagesstrecke tragen es. Das SDK bietet `inviteLink` und `getInviteParam` (CrazyGames-Doku, SDK "game", Dezember 2026). Der Server braucht einen Abruf "Ghost von Spieler X auf Strecke Y".

**Aufwand und Risiko.** 5–8 Tage. Risiko: Wie oft Spieler auf CrazyGames wirklich Links teilen, ist unbekannt (nicht geprüft). Erst klein testen.

**Messen.** Zahl der erzeugten und geöffneten Links, neue Spieler über Links.

## 11. Titel auf Namensschild und Bestenliste

**Was es ist.** Erfolge schalten Titel frei ("Flip King", "Rail Rat", "3× Platz 1 des Tages"). Einen davon trägt man; er steht klein unter dem Namen auf dem Ghost-Schild und in der Bestenliste.

**Warum.** Status, den andere sehen. Die Ghosts machen andere Spieler sichtbar; Titel geben ihnen Persönlichkeit und dem Spieler ein Ziel.

**Wie es passt.** Ghost-Schilder (jetzt mit Platz) und Bestenliste. Der Server speichert den Titel je Spieler und prüft, dass er zu den gemeldeten Erfolgen passt.

**Aufwand und Risiko.** 5–7 Tage. Risiko: Schild darf nicht überladen werden (Titel nur, wenn der Ghost nah ist).

**Messen.** Anteil Spieler mit Titel, Tag-7.

## 12. Saison mit freiem Belohnungspfad

**Was es ist.** Eine vierwöchige Saison mit Thema (etwa "Aurora") und 30 Stufen, die man mit XP freispielt. Jede Stufe gibt Flocken oder Kosmetik, die letzte ein Saison-Board-Design. Ohne Kauf; ein Video kann einmal am Tag XP verdoppeln.

**Warum.** Ein sichtbarer Pfad mit Ende hält über Wochen, und die neue Saison bringt ehemalige Spieler zurück.

**Wie es passt.** Level, XP, Belohnungs-Straße und Kisten sind da. Neu sind Saison-Inhalte (Grafiken).

**Aufwand und Risiko.** 8–12 Tage pro erster Saison, danach vor allem Inhalte. Risiko: ein Inhalte-Laufband für einen Entwickler. Vorhandene Kisten-Teile wiederverwenden.

**Messen.** Tag-7 und Tag-28, Spieltage pro Woche.

## 13. Ligen

**Was es ist.** Wöchentliche Gruppen von etwa 30 Spielern ähnlicher Stärke in Stufen mit den Namen der Seltenheiten (Bunny Hill bis Gold Peak). Die besten 5 steigen auf, die letzten 5 ab.

**Warum.** Gegen 30 statt gegen alle kann jeder gewinnen. Auf- und Abstieg ist einer der stärksten Wochen-Anreize in Gelegenheitsspielen.

**Wie es passt.** Wochenpunkte und Seltenheits-Namen gibt es. Baut auf dem Wochen-Cup (Idee 1) auf.

**Aufwand und Risiko.** 12–18 Tage, viel davon Server (Gruppen bilden, Wochenabschluss). Risiko: zu wenige Spieler pro Gruppe. Dann Gruppen mit aufgezeichneten Läufen füllen und das offen kennzeichnen.

**Messen.** Tag-7, Tag-30, Spieltage pro Woche.

## 14. Kurzmodi: Big Air und Rail Jam

**Was es ist.** Zwei kurze Modi neben der Tagesabfahrt: "Big Air" (ein riesiger Kicker, drei Versuche, der beste Trick zählt) und "Rail Jam" (60 Sekunden in einem Rail-Park). Jeder mit eigener Tagesliste.

**Warum.** Abwechslung in langen Sitzungen und ein schneller Einstieg für kurze Pausen.

**Wie es passt.** Kicker, Rails und Bestenliste sind da; der Server bräuchte Listen je Modus.

**Aufwand und Risiko.** 6–10 Tage. Risiko: verteilt die Spieler auf mehr Listen und macht das Menü voller. Nur als zweiter Knopf, nie über Play.

**Messen.** Läufe pro Sitzung, Anteil der Modi, Sitzungen über 15 Minuten.

## 15. Karriere-Berg mit festen Strecken

**Was es ist.** Eine Bergkarte mit 30 festen Strecken (feste Seeds), jede mit drei Sternen für Punkteziele. Sterne schalten den nächsten Gipfel und Kosmetik frei.

**Warum.** Für Spieler, die Bestenlisten nicht reizen: klarer Fortschritt in kleinen Schritten, wie in klassischen Handyspielen.

**Wie es passt.** Der Streckengenerator arbeitet schon mit Seeds. Die Tagesstrecke bleibt der Haupt-Knopf.

**Aufwand und Risiko.** 8–14 Tage (Karte, Ziele, Abstimmung). Risiko: zieht Spieler von der Tagesstrecke weg, die gerade gut läuft. Erst ab Lauf 10 freischalten.

**Messen.** Anteil Spieler im Karriere-Modus, Tag-7, Läufe auf der Tagesstrecke (dürfen nicht fallen).

## 16. Rennen gegen die Ghosts

**Was es ist.** Ein Modus, in dem die Ghosts Gegner in einem Rennen sind: Platz während der Fahrt ("3rd of 8"), Podest im Ziel. Saubere Landungen geben Tempo, Stürze kosten Zeit.

**Warum.** Macht die Ghosts von Zuschauern zu Gegnern und gibt ein zweites Ziel neben Punkten.

**Wie es passt.** Ghosts und Fortschrittsleiste mit Punkten gibt es.

**Aufwand und Risiko.** 5–8 Tage. Risiko: Ghosts fahren auf Punkte, nicht auf Zeit; Zeiten sind deshalb nur bedingt vergleichbar.

**Messen.** Läufe pro Sitzung, Wiederholungen im Modus.

## 17. Board-Meisterschaft

**Was es ist.** Jedes Board steigt durch Benutzung im Rang und schaltet eigene Design-Varianten frei. Nur Kosmetik, keine Werte.

**Warum.** Gibt jedem gekauften Board einen eigenen Langzeit-Pfad und Grund, ältere Boards wieder zu fahren.

**Wie es passt.** Boards, Kisten-Designs und Spielstand sind da.

**Aufwand und Risiko.** 3–5 Tage. Risiko gering, Wirkung eher klein.

**Messen.** Läufe mit verschiedenen Boards, Board-Käufe.

## 18. Crews

**Was es ist.** Spieler gründen oder betreten eine Crew (bis 20). Die besten Tagesläufe der Mitglieder ergeben die Crew-Punkte; es gibt eine Wochenliste der Crews.

**Warum.** Verpflichtung gegenüber anderen bringt zurück; die eigene Crew sieht, wer fehlt.

**Wie es passt.** Konten über CrazyGames, Bestenliste. Alles andere ist neu.

**Aufwand und Risiko.** 12–20 Tage (Server, Verwaltung, Missbrauch bei Crew-Namen). Risiko: zu wenige aktive Spieler pro Crew. Erst bauen, wenn täglich genug Spieler da sind.

**Messen.** Tag-30, Anteil Spieler in Crews.

## 19. Clip oder Karte vom besten Trick teilen

**Was es ist.** Nach einem großen Lauf eine Karte (Bild mit Punkten, Platz und Strecke) oder ein kurzer Clip des besten Tricks zum Herunterladen und Teilen.

**Warum.** Bringt Spieler von außerhalb und gibt Stolz einen Ort.

**Wie es passt.** Die Ghost-Aufzeichnung kann einen Lauf nachspielen; ein Bild der Karte ist einfacher als ein Clip.

**Aufwand und Risiko.** 6–10 Tage. Risiko: Video-Aufnahme im Browser ist auf manchen Geräten unzuverlässig; CrazyGames-Regeln zu Links nach außen vorher prüfen (nicht geprüft).

**Messen.** Zahl geteilter Karten, neue Spieler über geteilte Links.

## 20. Live-Rennen zu viert

**Was es ist.** Echtzeit-Läufe zu viert auf der Tagesstrecke: Warteraum, Countdown, gemeinsamer Start, Platz im Ziel. CrazyGames unterstützt Räume und Einladungen im SDK.

**Warum.** Live-Gegner sind das stärkste Gefühl von "da sind andere". CrazyGames hebt Mehrspieler-Spiele hervor (nicht geprüft, vor einer Entscheidung nachlesen).

**Wie es passt.** Die Tagesstrecke ist für alle gleich, die Ghost-Übertragung zeigt, dass Positionen klein genug sind. Server: Cloudflare Durable Objects.

**Aufwand und Risiko.** 25+ Tage. Hohes Risiko: Netzcode, leere Räume bei wenig Spielern (dann mit Ghosts auffüllen), Betrug. Erst angehen, wenn die Ideen 1 bis 3 zeigen, dass Wettkampf auf der Tagesstrecke trägt, und täglich deutlich mehr als die heutigen etwa 230 neuen Spieler kommen.

**Messen.** Rennen pro Tag, Wartezeit im Raum, Wiederkehr der Rennfahrer.

---

## Was ich als Nächstes bauen würde

1. **Tagespokal und Wochen-Cup (1).** Er zielt auf die schwächste Zahl, die wiederkehrenden Spieler (7,3 %, unterstes Fünftel auf CrazyGames). Der Countdown "New map in:" verspricht schon, dass morgen etwas kommt; der Pokal macht daraus etwas, das morgen für jeden Spieler persönlich wartet. Die Listen gibt es schon, neu ist vor allem der Tagesabschluss auf dem Server.
2. **Rivale des Tages (2).** Er zielt auf den größten Abgang in der Sitzung, Lauf 1 → Lauf 2 (84 % → 55 %), und baut direkt auf den Ghosts mit Platz-Schild aus 6.2 auf. Aus den Ghosts, die Lauf 10 und lange Sitzungen seit 6.1.1 nach oben gebracht haben, wird ein Ziel für fast jeden Spieler, nicht nur für die Top 10.
3. **Regel des Tages mit Vorschau (3).** Der billigste Weg, den Countdown wertvoller zu machen: Jeder Tag fühlt sich anders an, und wer geht, liest auf der Karte, was morgen kommt. Kein Server, keine neuen Bildschirme.

Alle drei bauen auf dem auf, was nachweislich wirkt (Tagesstrecke, Ghosts, Countdown), statt etwas daneben zu stellen. Jede einzeln ausliefern und eine Woche messen, bevor die nächste kommt. Reihenfolge, wenn nur eine geht: zuerst 1, weil die wiederkehrenden Spieler die Zahl sind, an der CrazyGames das Spiel heute am schlechtesten einstuft.

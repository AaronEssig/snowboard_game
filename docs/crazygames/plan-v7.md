# Shred Park Version 7.0: Plan (Basic Launch, PC zuerst)

Stand: Do 17.12., 20 Uhr (UTC 19 Uhr). Grundlage: `analyse-v7.md` (Branch `claude/v7-plan`), `statistik-export-v7.md` (17.12., 19:17 UTC), main `53ef6f0` (= 6.2.3).
Kennzeichen wie in der Analyse: **[b]** belegt (Quelle genannt), **[v]** vermutet oder geschätzt.

## 1. Ziel und Rahmen

- Desktop braucht mindestens 14 von 20 Punkten (alte Periode 11). Mobile ist zweitrangig, darf aber nicht kaputtgehen [b: Auftrag].
- Abstände zum nächsten Punkt auf dem PC [b: Auftrag]: Spielzeit +19 s (6m07 → 6m26), D1 +0,57 pp (2,90 → 3,47 %), Conversion +1,8 pp (74,6 → 76,4 %), CTR +0,62 pp (die neuen Cover sind gemacht).
- **D1 und Spielzeit zuerst.** Ein Rückkehr-Grund muss spätestens am 19./20.12. live sein. Ab 22.12. keine riskanten Releases.
- **Werbung ist im Basic Launch aus.** "Double it", die Gratis-Video-Kiste und "Claim ×2" sieht niemand. Alles, was v7 belohnt, kommt ohne Werbung aus.
- **Ein großes 7.0** bis Fr 18.12., 12 Uhr deutscher Zeit (11 Uhr UTC). Danach nur kleine 7.0.x bis 20.12. Das ersetzt die drei kleinen Releases aus `analyse-v7.md` 6.4 (Entscheidung des Entwicklers im Auftrag).

### Was sich gegenüber der Analyse ändert und warum

| Analyse (Kapitel 6) | v7.0 jetzt | Grund |
|---|---|---|
| Tagespokal (T6) erst nach dem 25.12. | **Hauptfeature von 7.0** | Auftrag; D1 ist der größte Hebel und braucht einen echten Grund für morgen |
| T1 Morgen-Zeile in v7.2 | in 7.0, als Teil des Pokals ("resets in 5h 12m", "Tomorrow: …") | gleicher Zweck, keine zweite Zeile nötig |
| S2 kompakte Karte, S1 Karte ohne Sprünge | **nicht** in 7.0 (siehe 7.) | eigene Messung über 22 Ansichten nötig; der Pokal nimmt den Platz auf der Karte |
| S3 Countdown robust, S4 Fehler-Schutz | in 7.0 | klein, ohne Fehler keine anderen Bilder |
| Messung Stufe 1 + 2 | in 7.0: Gerät im Funnel, Pokal-Ereignisse | Auftrag ("Funnel getrennt nach Desktop/Mobile") |

## 2. Lauf 1: Ablauf gleich, nur die Farben wie auf den Covern

- "Änderungen am ersten Lauf nur mit klarer Begründung und Messung, und dann in einem eigenen Release, damit man die Wirkung sieht" [b: Auftrag 3.]. 7.0 ändert darum **nichts am Ablauf von Lauf 1**: gleiche Steuerung, Physik, Kamera, Tutorial, Töne, Texte, gleiche Netz-Adressen und Speicher-Schlüssel in Lauf 1. Kein Pokal-Hinweis, kein Fenster, keine Abfrage vor dem Ende von Lauf 1.
- **Ausnahme mit Begründung: Farben.** Die neuen Cover zeigen einen Fahrer mit gelber Bommelmütze und magenta Zickzack-Board. Im Spiel ist die Mütze weiß und das Board hellgrau [b: visual-map, `src/config.ts:50-51`]. Wer auf das Cover klickt, soll die Figur wiedererkennen ("Spiel und Cover sollen zusammenpassen" [b: Auftrag]). Darum werden in 7.0 Mütze und Board des Standard-Fahrers, der Menü-Himmel (Ladebildschirm) und die Logo-Farben an die Cover angepasst. Nur Farben, kein Layout, keine Physik.
- **Messung:** Alles andere in 7.0 wirkt erst nach Lauf 1. Ein Unterschied in run1/play zwischen 7.0 und 6.2.3 (`funnel_v`, jetzt auch je Gerät) geht also auf die Farben zurück. Damit ist die Wirkung trotz eines gemeinsamen Release zuzuordnen. Fällt run1/play kumuliert um mehr als 2 Standardfehler, kommen in 7.0.1 die alten Farben zurück [v, Regel wie in analyse-v7.md 6.4].
- Der Spielstand eines Spielers, der die Startausrüstung trägt, ändert sich nicht; nur die Farben der Start-Teile.
- **Die Ergebnis-Karte nach Lauf 1 gehört nicht mehr zu Lauf 1.** Sie kommt erst nach dem Ende des Laufs. Mit dem neuen Worker zeigt sie dort schon die Pokal-Zone ("#12 today · Bronze zone · resets in 23h") mit dem kurzen Zonen-Ton, und S3 gilt für sie (gehaltene Fahrtasten brechen das automatische "Ride again" nicht mehr ab). Das ist gewollt (Auftrag: Status "auf der Ergebnis-Karte"). Für die Messung heißt das: run1/play hängt nur an den Farben; run2/run3 zwischen 7.0 und 6.2.3 enthält zusätzlich Karte und S3.

## 3. Tagespokal

### 3.1 Regeln

- **Tag = UTC-Tag**, Reset um 00:00 UTC (01:00 deutscher Zeit). Das ist derselbe Wechsel wie bei der Tagesstrecke ("New map in:") [b: `src/leaderboard.ts` dayKey, `src/game.ts:848`]. Im Spiel steht überall ein Countdown ("resets in 5h 12m"), keine Uhrzeit, darum gibt es keine Zeitzonen-Verwirrung.
- Gewertet wird die Tagesliste "Today" wie heute: bester Lauf des Tages je Spieler, bei Gleichstand zählt, wer früher da war.
- **Stufen:** Gold Platz 1–3, Silber 4–10, Bronze 11 bis B mit **B = max(25, aufgerundet 10 % der Teilnehmer), höchstens 100**.

### 3.2 Warum Stufen und warum diese Grenzen (Zahlen)

Teilnehmer je Tag ≈ Spieler mit fertigem Lauf 1: 199–239 je Tag [b: Export, "Pro Tag" run1]. Spieler mit 10+ Läufen: 23–34 je Tag [b: Export, run10].

| Variante | Pokale je Tag | Anteil der Teilnehmer | Wer gewinnt realistisch |
|---|---|---|---|
| Nur Top 3 | 3 | 1,3–1,5 % | immer dieselben Spitzenfahrer [v] |
| Nur Top 10 | 10 | 4–5 % | Spitzenfahrer [v] |
| **Gold 1–3 / Silber 4–10 / Bronze bis 25** | 25 | 10–13 % | etwa die Gruppe mit 10+ Läufen am Tag (23–34) [v] |
| Top 10 % ohne Mindestzahl | 20–24 | 10 % | wie oben, aber bei wenig Verkehr zu wenige |

- Ein Pokal wirkt auf D1 nur, wenn ein normaler, fleißiger Spieler ihn erreichen kann. Mit nur Top 10 bleiben es 4–5 % der Spieler, meist die, die ohnehin wiederkommen [v].
- Bronze bis 25 trifft ungefähr die 23–34 Spieler, die an einem Tag 10 und mehr Läufe fahren [b: Export]. Wer so viel fährt, bekommt eine reale Chance; Gold bleibt selten.
- "Mindestens 25, sonst 10 %": Im Full Launch oder an starken Tagen wächst Bronze mit (bei 1.000 Teilnehmern: 100), damit es nicht schwerer wird, nur weil mehr spielen. Höchstens 100, damit ein Pokal etwas wert bleibt.
- Stufen geben jedem ein nächstes Ziel: Bronze halten → Silber → Gold. Die Karte nennt immer die nächste Grenze ("Only 340 to Top 10!").

### 3.3 Server (Cloudflare-Worker `shred-park-lb`)

Einzelheiten und Deploy-Schritte in `worker-v7.md`. Kurz:

- **Tagesabschluss**: per Cron (00:01, danach alle 5 Minuten bis 00:26 UTC) **und** beim ersten Aufruf nach dem Reset, bevor irgendein Spieler-Eintrag des neuen Tages geschrieben wird. Wichtig, weil die Tabelle `players` nur den Bestwert des laufenden Tages hält und der erste Lauf eines neuen Tages ihn überschreibt [b: `server/src/worker.ts` @53ef6f0]. Abschluss genau einmal (Marker mit Zufallsmarke in derselben Transaktion), höchstens 7 Tage nachholen. Beim allerersten Start wird nur ein Marker für gestern gesetzt, ohne Pokale (die Daten davor sind nicht vollständig).
- **Tabellen** (nur neu oder ergänzt, nichts wird gelöscht): `trophies` (Tag, Spieler, Platz, Stufe, Punkte), `trophy_days` (Tag, Teilnehmer, Bronze-Grenze, vergeben), `funnel_dev`, `funnel_vdev`; neue Spalten `players.flag` (Cheater ausblenden statt löschen) und `players.day_secs` (Laufzeit des Tagesbesten, zur Prüfung).
- **Endpunkte**: `/top?period=day` mit `cuts` (Punkte an Platz 3, 10 und B, B selbst, Teilnehmer) und je Zeile `tr` (Pokale gesamt); `/top?period=trophies` (Pokal-Bestenliste: Gold vor Silber vor Bronze); `/me?pub=` (meine Pokale, gestern gewonnen?, Serie, Sekunden bis zum Reset); `/ghosts` mit `tr`; `/event` mit Gerät.
- **Gegen gefälschte Punkte**: bestehende Grenzen (25–400 s je Lauf, Punkte je Sekunde, Abstand je Spieler, Bremse je IP) bleiben; Obergrenzen aus dem Punkte-Code hergeleitet (Rechnung in `worker-v7.md`); Ausblenden per `flag` ohne Löschen.
- **Abwärtskompatibel**: 6.2.3 sendet und liest dieselben Felder wie bisher; neue Felder kommen nur dazu. Ohne Migration laufen die alten Endpunkte weiter.
- **Getestet lokal** mit `wrangler dev --local`: mehrere Spieler, simulierter Tageswechsel (Test-Uhr nur lokal), Wettlauf direkt nach Mitternacht, alte Datenbank + Migration, Gast → Konto.

### 3.4 Im Spiel

| Ort | Was | Wann |
|---|---|---|
| **Ergebnis-Karte** (ab Lauf 1, die Karte kommt nach dem Lauf) | Platz heute + Pokal-Zone + nächste Grenze + Reset: "You're #7 today · Top 10 = Silver · resets in 5h 12m", darunter "Only 340 to Top 3!" | sobald `/top?period=day` mit `cuts` da ist; ohne neuen Worker die alte Zeile wie 6.2.3 |
| **Menü** | Pokal-Zähler (Gold/Silber/Bronze) oben bei den Chips; Status-Zeile über "Play": Platz heute oder "Top 25 today wins a trophy", dazu "resets in …" | ab dem zweiten Menü-Besuch; ein neuer Spieler kommt vor Lauf 1 nicht ins Menü bzw. sieht nur den heutigen Stand |
| **Nächster Besuch** | großer Moment "You won a Silver Trophy yesterday!" mit Pokal-Animation, Platz und Punkten, Knopf "Collect" | im Menü, bevor man fährt; nur wenn es einen noch nicht gesehenen Pokal gibt. Neue Spieler haben keinen, ihr erster Lauf bleibt ungestört |
| **Bestenliste** | Pokal-Zahl neben den Namen; neuer Reiter "Trophies" (alle Zeiten) | immer, wenn der Server sie liefert |
| **Locker / Profil** | Pokal-Regal: Summen je Stufe, die letzten Pokale mit Datum und Platz, Serie | Reiter im Locker |
| **Ghost-Namen** | kleiner Pokal vor dem Namen, wenn der Fahrer Pokale hat | wenn `/ghosts` `tr` liefert |

- Belohnung: Der Pokal selbst (Regal, Zähler, Zahl am Namen in der Bestenliste und am Ghost). Dazu beim Abholen am nächsten Tag: Gold eine Pro-Kiste, Silber eine Basic-Kiste, Bronze 2.000 Flakes (so viel wie der Tagesbonus für 5 Läufe [b: `TODAY_BONUS`, `src/game.ts:59`]). Kisten enthalten nur Aussehen. Kein Einfluss auf Punkte, Physik oder Schwierigkeit. Abholen geht nur beim nächsten Besuch: Das ist der Grund, morgen wiederzukommen.
- Ohne neuen Worker (Reviewer lädt das ZIP vor dem Deploy hoch): alle Pokal-Teile bleiben unsichtbar, Karte und Menü sehen aus wie 6.2.3. Kein Versprechen, das der Server nicht hält.

### 3.5 Spielstand

- Die Pokale gehören zur Spieler-Kennung der Bestenliste (Gast `g:…` je Gerät, angemeldet `cg:<id>`). Der Server ist die Quelle.
- Im Spielstand (`shred-park-v1`, Data Module) kommen vier Felder dazu (umgesetzt): `trophies` (Summen Gold/Silber/Bronze), `trophySeen` (neuester abgeholter Pokal-Tag), `trophyPub` (Kennung des Kontos in der Bestenliste) und `trophyLog` (die letzten 30 Pokale als `Tag:Stufe:Platz`). Zusammenführen: Liste je Tag vereinigen, Summen und "gesehen" als Maximum. So zeigt ein zweites Gerät die Pokale sofort und den großen Moment nicht doppelt, sobald der Spielstand abgeglichen ist.
- Gast → Konto: Der Server verschiebt die Pokale des Gastes beim ersten bestätigten Lauf auf das Konto (Tage, die das Konto schon hat, bleiben beim Konto). Nichts wird gelöscht.
- Keine Änderung an `SCORE_VER`, am Schlüssel `shred-park-v1` oder an den Ghost-Plätzen.

## 4. Messung

- Jedes Funnel-Ereignis bekommt das Gerät mit (`dev`: `d` Desktop, `m` Mobile, nach dem User-Agent: Android, iPhone, iPad und andere Handys sowie iPads mit Desktop-Kennung = `m`, siehe Entscheidung 7). Der neue Worker zählt es je Tag und je Version; der alte ignoriert das Feld.
- Neue Ereignisse (einmal je Gerät, wie die bestehenden):
  - `trophy_shown`: Pokal-Status (Karte oder Menü) zum ersten Mal gesehen.
  - `trophy_won`: großer Moment "You won … yesterday" gezeigt.
  - `trophy_claimed_next_day`: Pokal am Folgetag abgeholt ("Collect").
  - `tmr_shown`: Hinweis auf morgen gesehen.
- Auswertung: Rückkehr der Gewinner = `winner_back` von Tag D+1 (vom Server gezählt, in `funnel_dev` mit `dev` = `srv`: Spieler mit dem ersten Pokal an Tag D, die an D+1 gefahren sind) geteilt durch `first_winners` von Tag D (neu in `/stats`). Beides je Spieler, unabhängig davon, ob das Gerät Ereignisse schickt. `trophy_won` taugt dafür nicht: Es kommt einmal je Gerät für einen Pokal beliebigen Alters, und Geräte mit Spielstand von vor der Statistik schicken es nie. `back` je Gerät, run3/run10 je Gerät gegen 6.2.3. `/stats` liefert die Tabellen.
- Nicht als Rückkehr lesen: `trophy_claimed_next_day / trophy_won`. Abholen geht nur im großen Moment, der `trophy_won` auslöst; der Bruch liegt darum fast immer bei 100 % und sagt nur, wie viele auf "Collect" tippen statt das Fenster anders zu schließen.

## 5. Weitere Hebel in 7.0 (nur was bis morgen sicher stabil ist)

| Hebel | Wert | Was | Lauf 1 |
|---|---|---|---|
| Nächstes Ziel auf der Karte | Spielzeit | "Only X to Top 10!" / "Only X to beat your best!" (gibt es für den Rekord schon) und die Pokal-Grenze | nicht berührt |
| Morgen-Hinweis | D1 | auf der Karte ab Lauf 2 und im Menü: "Tomorrow: new map · today's trophies awarded" mit Countdown | nicht berührt |
| Pokal-Serie | D1 | "Trophy streak 3 days" im Regal und im großen Moment | nicht berührt |
| Cover-Look | Optik, CTR → Conversion | Standard-Fahrer mit gelber Mütze und magenta Zickzack-Board, Menü-Himmel blau statt lila, Logo "Shred" gelb / "Park" pink | nur Farben (siehe 2.) |
| Ghosts als bunte Mitfahrer | Optik, Spielzeit | Ghosts in ihrer Farbe (Cyan, Pink, Lime wie auf den Covern), kräftiger statt halb durchsichtig | nicht berührt (Ghosts sind in Lauf 1 aus) |
| S3 Countdown robust | Spielzeit | Tasten-Wiederholung und Fahrtasten in der ersten Sekunde brechen "Ride again" nicht ab [b: analyse-v7.md 6.4] | nicht berührt |
| S4 Fehler-Schutz | alle | Fehler in einem Bild stoppen das Spiel nicht; einmal "err" melden | gleiche Bilder ohne Fehler |
| Pokal-Ton | Gefühl | kurze Fanfare, im Browser erzeugt (WebAudio), keine Datei | nicht berührt |


## 6. Prüfungen vor dem Commit

1. `npx tsc --noEmit -p .` und `npx tsc --noEmit -p server` ohne Fehler; `VITE_LB_URL= npm run build:crazygames` ohne Fehler.
2. Worker lokal (`wrangler dev --local`): Tests in `server/test/`.
3. Spiel gegen lokalen Worker: mehrere Spieler, Tageswechsel, Pokal-Moment am Folgetag, Bestenliste mit Reiter "Trophies".
4. Neuer Spieler bis Lauf 3: PC 1366×768 und 1920×1080, Handy quer und hochkant. Lauf 1 Bild für Bild wie 6.2.3 (gleiche Netz-Aufrufe und Speicher-Schlüssel in Lauf 1).
5. Login-Fälle: Gast → neues Konto, Gast → Konto mit mehr Fortschritt, Abmelden, anderes Gerät. Spielstand und Ghost-Plätze gehen nicht verloren; Pokale wandern mit.
6. Spam-Bot: weiter etwa 30 Stürze je Minute.
7. Ladezeit und FPS gegen 6.2.3; CrazyGames-Smoke-Test mit dem Mock-SDK; Bildschirmfotos der neuen Oberfläche (1366×768, 1920×1080).
8. Alle Browser-Tests sperren oder simulieren `workers.dev` und `crazygames.com`.
9. Unabhängige Prüfung des ganzen Diffs, Funde beheben.

## 7. Was nicht in 7.0 kommt

- Änderungen am Ablauf von Lauf 1 (siehe 2).
- S1 und S2 (Karte ohne Sprünge, kompakte Karte): eigene Messung nötig, kommt frühestens als 7.0.x allein.
- Rivalen-Ghost, Regel des Tages, 7-Tage-Kalender: je eigenes System mit eigener Wirkung; nach dem Pokal nicht stabil bis morgen [v].
- Neue Musik: Die vorhandene ist klein und passt; eine neue Datei kostet Ladezeit vor Lauf 1.
- Werbung: bleibt aus. Die bestehende Werbe-Logik bleibt unverändert für den Full Launch.
- Löschen oder Zurücksetzen von Bestenliste oder Spielern: nie.

## 8. Entscheidungen (mit Grund)

Werden während der Arbeit ergänzt (9-13 kamen bei der Umsetzung dazu, 14-16 nach den Tests, 17-18 und die Änderungen an 12 und 14 nach der unabhängigen Prüfung).

1. **Ein großes 7.0** statt drei kleiner Releases: Auftrag des Entwicklers. Gegenmaßnahme gegen das Zuordnungs-Problem aus 6.2: Lauf 1 bleibt gleich, und die neuen Ereignisse messen jeden Teil einzeln.
2. **Stufen statt nur Top 10**: siehe 3.2.
3. **UTC-Reset**: gleich wie die Tagesstrecke, ein Countdown für alle.
4. **Pokal-Teile nur mit neuem Worker sichtbar**: kein Versprechen ohne Server.
5. **Cover-Farben ab Lauf 1**: siehe 2. Begründung (Wiedererkennung vom Cover) und Messung (run1/play 7.0 gegen 6.2.3; sonst ändert 7.0 nichts in Lauf 1).
6. **Belohnungen ohne Werbung, nur Aussehen und wenig Flakes**: siehe 3.4. Abholen nur am Folgetag.
7. **Gerät im Funnel nach User-Agent** (Handy und Tablet = `m`), nicht nach Touch: Touch-Laptops würden sonst als Handy zählen.
8. **Kein neuer Musik-Titel, keine neuen Dateien**: Die Fanfare wird im Browser erzeugt; neue Dateien kosten Ladezeit.
9. **Höchstens 7 Pokale geben je Abholen eine Belohnung** (die neuesten): Nach langer Pause kämen sonst bis zu 30 Kisten auf einmal; Zähler und Regal zählen weiter alle.
10. **Der Server merkt sich nicht, was abgeholt ist**, das Spiel merkt es sich im Spielstand (`trophySeen`). Grund: kein neuer Schreib-Endpunkt in 7.0 (weniger Risiko am Server). Grenze: zwei Geräte desselben Kontos vor dem Abgleich könnten dieselbe Belohnung zweimal bekommen (nur Aussehen und Flakes, keine Punkte); steht in `worker-v7.md`, Abschnitt 8.
11. **`MAX_SCORE` 300000** statt 150000: Der beste echte Lauf hatte schon 148170; mit Pokalen lohnt sich Spitze mehr, eine zu tiefe Grenze würde echte Läufe abweisen. Herleitung in `worker-v7.md`, Abschnitt 7.
12. **Notbremse beim Tagesabschluss** (nach 30 Minuten Fehler wird der Tag ohne Pokale geschlossen): lieber ein Tag ohne Pokale als tagelang keine Läufe oder Pokale aus einer unvollständigen Liste. Ab 00:30 UTC greift sie schon nach mindestens drei Fehlern über mindestens fünf Minuten, weil ein Isolate nicht ewig lebt und ein neues die 30 Minuten wieder bei null anfinge. Der Cron versucht den Abschluss bis dahin sechsmal (00:01 bis 00:26), damit "um 00:30 noch offen" auch ohne Besucher heißt, dass es eine Weile scheitert. Fünf statt einer Minute nach der Prüfung: Ein kurzer D1-Ausfall soll keinen vollständigen Tag ohne Pokale schließen.
13. **"#7 of 214 riders"** im Moment am Folgetag: `/me` nennt je Pokal die Spielerzahl des Tages; ein Platz ohne Bezug sagt wenig.
14. **Pokale gehören zu der Kennung, die sicher diesem Spieler gehört** (Spielstand des Kontos, Eintragung dieser Sitzung, sonst die letzte Eintragung, wenn sie von diesem Spieler kam). Nach dem Abmelden fragt der Gast nicht mehr die Pokale des Kontos ab. Speicher aus 6.2.3 wissen nicht, wem ihre Kennung gehört: Sie gilt nur für Gäste, und nur wenn auf dem Gerät kein Konto einen Spielstand hat (die meisten Gäste sehen ihren Pokal also sofort). Angemeldet nie, denn sie kann die des Gastes auf diesem Gerät sein (dann bekäme das Konto dessen Pokale und der Gast sie später ein zweites Mal); ein angemeldeter Spieler mit Speicher aus 6.2.3 sieht seine Pokale darum erst nach seinem ersten Lauf mit 7.0. Grund: Tests und Prüfung fanden doppelte Belohnungen nach dem An- und Abmelden.
15. **Anmelden übernimmt das "abgeholt bis" des Gastes ins Konto**: Der Server verschiebt die Pokale des Gastes beim ersten angemeldeten Lauf ins Konto; ohne diese Regel gäbe es ihre Belohnungen dort ein zweites Mal. Preis: Ein noch nicht abgeholter Pokal des Kontos aus derselben Zeit gibt keine Kiste mehr (er bleibt im Regal). Lieber selten eine Kiste zu wenig als doppelt. Die Prüfung fand dazu zwei genaue Fälle, in denen eine Belohnung fehlt (nie doppelt): (a) ein eigener, nie abgeholter Pokal des Kontos, der älter ist als der zuletzt abgeholte des Gastes; (b) ein Pokal des Gastes, der beim Verschieben unter das "abgeholt bis" des Kontos fällt. Beide bleiben im Regal und in den Zählern, nur die Kiste fehlt. Eine echte Lösung bräuchte am Server ein "abgeholt" je Pokal (neuer Schreib-Endpunkt); das ist für 7.0 zu viel Risiko und kommt frühestens danach.
16. **Ein offenes Pokal-Fenster schließt sich beim An- oder Abmelden, ohne abzuholen.** Es kommt im neuen Spielstand wieder (nach dem Verschieben beim ersten angemeldeten Lauf). Sonst landete die Belohnung im Stand, der gleich ersetzt wird.
17. **Auch ein Wechsel, den die Plattform nicht meldet** (nur der Speicher wurde getauscht), stellt die Bestenliste auf den neuen Spieler um, bevor der neue Spielstand gilt. Sonst sähe der Gast nach so einer Abmeldung die Pokale des Kontos.
18. **Rückkehr der Gewinner zählt der Server** (`winner_back`), nicht das Spiel: je Spieler, gleiche Einheit wie `first_winners`. Eine Abfrage vor dem Tagesabschluss, außerhalb der Abschluss-Transaktion, damit ein Fehler dort keinen Tag kostet. Sie zählt nur, solange der Tag noch offen ist (Prüfung und Eintrag in einer Anweisung): Hat ein anderes Isolate den Tag schon geschlossen, können Läufe des neuen Tages die Zahl schon verkleinert haben, dann lieber kein Wert als ein zu kleiner.
19. **Alte Kennung ohne Besitzer gilt auf einem Gerät, auf dem noch nie 6.2 oder neuer lief, als "Besitzer unbekannt"**, bis zum nächsten Lauf. Ebenso merkt sich das Spiel "unbekannt", wenn bei einer Antwort des Servers nicht feststeht, für wen gefahren wurde (statt den Besitzer zu löschen). Grund: Auf so einem Gerät kann die Kennung die eines damals angemeldeten Kontos sein, der Gast hätte dessen Pokale gesehen und abgeholt. Kosten: keine, denn wer seit vor 6.2 nicht mehr da war, kann noch keinen Pokal haben. Offen bleibt ein sehr seltener Fall: zuletzt mit 6.1 angemeldet gefahren, danach mit 6.2 oder 6.2.3 nur als Gast geöffnet und nie gefahren, dann 7.0 als Gast. Dort sieht der Gast die Pokale des Kontos, bis er einmal fährt. Schließen ließe sich das nur mit einer neuen Angabe vom Server (gehört die Kennung einem Gast?); das ist für 7.0 nicht nötig. Im Nachtest sichtbar: Ein Test-Spielstand ohne den Schlüssel `shred-park-linked` (den 6.2 und neuer bei jedem Start setzen) zeigt den Pokal erst nach dem nächsten Lauf; mit dem Schlüssel kommt er wie vorher sofort.
20. **Eine angemeldete Eintragung, bei der die Kennung des Geräts wechselt, verwirft gemerkte und laufende Pokal-Abfragen** (`/me`, Pokal-Liste). Nur dabei verschiebt der Server Pokale vom Gast ins Konto; eine Antwort von vorher kann einen Pokal zeigen, der schon beim Konto liegt. Sonst sah der Gast nach "Gast → Konto → Gast" bis zu 5 Minuten die alte Antwort. Bewusst nicht schon beim An- oder Abmelden selbst: Dann ginge die gerade geladene Antwort für den Spielstand verloren, der ins neue Konto übergeht, und der Pokal-Moment käme erst später (fiel im Login-Test auf).
21. **Während einer An- oder Abmeldung übernimmt das Spiel keine Pokal-Zähler in den Spielstand** und zeigt keinen Pokal-Moment. Die Antwort kann noch zur vorigen Kennung gehören, und der Spielstand wird gleich ersetzt.
22. **`/me` fragt mit dem Tag des Spiels** (`&d=`, der Server ignoriert den Wert). So hält eine Antwort aus dem Browser-Zwischenspeicher von vor Mitternacht den Pokal-Moment nicht bis zu 5 Minuten auf. Die Tagesliste (`/top`) behält ihre Adresse, weil sich sonst die Anfragen in Lauf 1 ändern; die Statuszeile im Menü kann darum bis etwa eine Minute nach Mitternacht noch den Platz von gestern zeigen (20 s Browser, 45 s Spiel). Harmlos, der Moment und die Belohnung hängen an `/me`.

## 9. Zeitplan (deutsche Zeit, Planwerte [v])

| Wann | Was |
|---|---|
| Do 20–21 Uhr | Plan, Bestandsaufnahme Client und Optik |
| Do 20 Uhr – Fr 2 Uhr | Worker + Tests + `worker-v7.md` (parallel) |
| Do 21 Uhr – Fr 3 Uhr | Client: Pokal, Karte, Menü, Moment, Regal, Bestenliste, Spielstand, Messung, Hebel aus 5 |
| Fr 3–6 Uhr | Tests aus 6, Bildschirmfotos |
| Fr 6–8:30 Uhr | Unabhängige Prüfung, Funde beheben |
| Fr 8:30–10:30 Uhr | `update-v7.0.md`, RELEASES.md, Commits, Push auf `claude/v7` (Fork) |
| Fr 10:30–12 Uhr | Puffer |

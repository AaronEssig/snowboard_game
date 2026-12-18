# Worker v7: Tagespokal, Schnittstelle, Deploy

Server-Teil von Shred Park 7.0 (Cloudflare Worker `shred-park-lb` mit D1-Datenbank `shred-park-lb`). Plan und Begründung: `plan-v7.md`, Abschnitt 3.3.

Kurz: Um 00:00 UTC schließt die Tagesliste "Today". Platz 1-3 bekommen Gold, 4-10 Silber, 11 bis B Bronze. Die Pokale bleiben für immer, es gibt eine ewige Pokal-Liste. Dazu: Trichter getrennt nach Desktop und Handy, Zahlen gegen gefälschte Punkte, Spieler verstecken ohne Löschen.

Das Spiel 6.2.3 läuft mit dem neuen Worker unverändert weiter. Der alte Worker läuft mit der migrierten Datenbank unverändert weiter. Es wird nichts gelöscht oder zurückgesetzt.

## Inhalt

1. Was sich ändert
2. Schnittstelle mit Beispielen
3. Deploy Schritt für Schritt (Reihenfolge!)
4. Prüfen nach dem Deploy und am nächsten Tag
5. Zurück zur alten Version
6. Schummler verstecken
7. Grenzen gegen gefälschte Punkte (mit Herleitung)
8. Bekannte Grenzen
9. Datenbank
10. Lokal testen

## 1. Was sich ändert

| Teil | Änderung |
|---|---|
| Pokale | Gold Platz 1-3, Silber 4-10, Bronze 11 bis B. B = min(100, max(25, aufgerundet 10 % der Teilnehmer des Tages)). Teilnehmer = Spieler mit Tagesbestwert > 0, ohne versteckte. Reihenfolge genau wie in der Liste "Today": Punkte, dann wer seinen letzten Lauf früher hatte, dann Kennung. |
| Tagesabschluss | Beim ersten Request nach Mitternacht, der die Spieler-Tabelle liest oder schreibt (`/submit`, `/top`, `/me`, `/ghosts`, `/stats`), **vor** dem Schreiben. Wichtig, weil `players` nur den Bestwert des laufenden Tages hält: Der erste Lauf eines neuen Tages überschreibt ihn. Dazu zur Sicherheit ein Cron um 00:01, 00:06, 00:11, 00:16, 00:21 und 00:26 UTC (ist der Tag schon geschlossen, kostet jeder Aufruf eine Abfrage). Fehlen Tage, werden höchstens die letzten 7 nachgeholt. Scheitert der Abschluss, nimmt `/submit` keine Läufe an (503), damit nichts überschrieben wird; nach 30 Minuten ohne Erfolg (oder ab 00:30 UTC nach mindestens drei Fehlern über mindestens fünf Minuten) greift eine Notbremse (Abschnitt 8). |
| Genau einmal | Ein Abschluss ist eine Transaktion (D1 `batch`): Marke in `trophy_days` mit Zufallswert anlegen (nur, wenn es sie noch nicht gibt), dann vergibt nur die Transaktion Pokale, deren Zufallswert in der Marke steht. Viele gleichzeitige Requests, mehrere Isolates oder Cron und Request zugleich: Pokale werden genau einmal vergeben (lokal getestet, auch mit zwei Servern auf einer Datenbank). Jeder Request schließt selbst (kein Warten auf einen anderen Request, der abbrechen könnte); `ctx.waitUntil` lässt den Abschluss zu Ende laufen, auch wenn der Spieler die Verbindung trennt. |
| Erster Start | Beim allerersten Request mit v7 wird nur eine Marke für gestern gesetzt, ohne Pokale (die Daten von gestern können schon teilweise überschrieben sein). Die ersten Pokale gibt es für den Deploy-Tag, in der Nacht nach dem Deploy. Läufe vom Deploy-Tag vor dem Deploy zählen mit. |
| Neue Felder | `tr` (Pokal-Summen) in `/top`, `/ghosts`, `/submit`; in der Liste "Today" `cuts` und `resetIn`; `"api": 7` in jeder Antwort, wenn die Pokale aktiv sind. Alte Felder bleiben gleich. |
| Neue Endpunkte | `GET /me?pub=` (eigene Pokale), `GET /top?period=trophies` (ewige Pokal-Liste). |
| Gast → Konto | Meldet sich ein Gast an (erster Lauf mit gültigem CrazyGames-Nachweis und der Gast-Kennung des Geräts), wandern seine Pokale aufs Konto. Tage, an denen das Konto schon einen Pokal hat, bleiben beim Gast. Nichts wird gelöscht. |
| Verstecken | Neue Spalte `players.flag`. 1 = in keiner Liste, keine Ghosts (belegt auch keinen der 10 Ghost-Plätze je Strecke), keine Pokale, Pokale einer versteckten Gast-Kennung wandern nicht aufs Konto. Läufe werden weiter angenommen (kein Fehler), aber der Spieler sieht sich in keiner Liste. |
| Prüfen | Neue Spalte `players.day_secs` (Laufzeit des Laufs, der den Tagesbestwert setzt). `/stats` zeigt die heutigen Top 30 mit Punkten je Sekunde. Neue Tabelle `rejects`: abgewiesene Läufe je Tag und Grund, mit dem größten Wert. |
| Grenzen | `MAX_SCORE` 150000 → 300000 (der beste echte Lauf hatte schon 148170). `MAX_PER_SEC` neu als Variable, Wert wie bisher 2500. Herleitung in Abschnitt 7. Die IP-Bremse zählt jetzt auch abgewiesene Läufe. |
| Trichter | `POST /event` nimmt `dev` an (`d` Desktop, `m` Handy/Tablet) und zählt zusätzlich je Tag und Gerät (`funnel_dev`) und je Version und Gerät (`funnel_vdev`). Neue Ereignisse: `trophy_shown`, `trophy_won`, `trophy_claimed_next_day`, `tmr_shown`, `err`. Die IP-Bremse für Ereignisse bleibt. |
| Statistik | `GET /stats` zusätzlich: `funnel_dev`, `funnel_vdev`, `trophy_days` (letzte 31), `first_winners` (Spieler mit erstem Pokal je Tag), `today` (heutige Top 30, auch versteckte, mit `flag`, ohne Kennung `pid`), `rejects`, Stand des Tagesabschlusses (`closed`, `close_lag`, `close_fail`). |
| Ohne Migration | Der neue Worker erkennt einmal je Isolate, ob `migrate-v7.sql` gelaufen ist. Wenn nicht, laufen alle alten Endpunkte genau wie bisher, die neuen Teile bleiben leer (kein `api`, kein `tr`, `/me` mit Nullen). Nach der Migration ist das spätestens nach einer Minute aktiv. Scheitert die Prüfung an einem D1-Fehler (nicht "Tabelle fehlt"), antworten `/me` und die Pokal-Liste mit 503 statt "nicht migriert" (das Spiel 7.0 versucht es dann später wieder, statt die Pokale für die Sitzung abzuschalten). |

Geänderte Dateien (alle in `server/`): `src/worker.ts`, `schema.sql` (gleicher Endstand wie alte Datenbank + Migration, getestet), `wrangler.toml` (Grenzen, Cron), neu `migrate-v7.sql`, neu `test/`.

## 2. Schnittstelle mit Beispielen

`tr = { g, s, b }` ist immer die Zahl der Gold-, Silber- und Bronze-Pokale. `pub` ist die öffentliche Kennung (12 Zeichen hex), wie bisher.

### GET /top?period=day&me=<pub>

```json
{
  "top": [{ "name": "Rider1234", "score": 95000, "pub": "a1b2c3d4e5f6", "tr": { "g": 1, "s": 0, "b": 2 } }],
  "me": { "rank": 14, "score": 40100, "tr": { "g": 0, "s": 0, "b": 1 } },
  "period": "day",
  "key": "2026-12-18",
  "api": 7,
  "cuts": { "g": 81000, "s": 52000, "b": 30100, "bRank": 25, "n": 214 },
  "resetIn": 18234
}
```

- `cuts.g` = Punkte auf Platz 3, `cuts.s` = Platz 10, `cuts.b` = Platz `bRank` (= B). `null`, wenn es so viele Spieler noch nicht gibt. `n` = Teilnehmer heute.
- `resetIn` = Sekunden bis 00:00 UTC.
- `me` wie bisher nur, wenn der Spieler nicht in den Top 10 steht. Der Platz zählt jetzt genau wie die Liste (bei gleichen Punkten entscheidet der frühere letzte Lauf).
- `period=all` und `period=week`: wie bisher, dazu `tr` je Zeile und in `me`, und `"api": 7`.

### GET /top?period=trophies&me=<pub>

Ewige Pokal-Liste, Top 10. Reihenfolge: Gold, dann Silber, dann Bronze, bei Gleichstand wer zuerst einen Pokal hatte. `score` = Summe der Pokale.

```json
{
  "top": [{ "name": "SomeUser", "pub": "0f1e2d3c4b5a", "score": 5, "tr": { "g": 2, "s": 1, "b": 2 } }],
  "me": { "rank": 31, "score": 1, "tr": { "g": 0, "s": 0, "b": 1 } },
  "period": "trophies",
  "key": "2026-12-17",
  "api": 7
}
```

`key` = letzter geschlossener Tag. `me` ist `null`, wenn der Spieler keinen Pokal hat oder in den Top 10 steht. Ohne Migration: `{ "top": [], "me": null, "period": "trophies", "key": "" }`. Bei einem D1-Fehler während der Prüfung auf die Migration: 503 `{ "error": "busy" }`.

### GET /me?pub=<pub>

```json
{
  "tr": { "g": 1, "s": 0, "b": 3 },
  "list": [{ "day": "2026-12-17", "tier": 1, "rank": 2, "score": 95000, "n": 214 }],
  "yesterday": { "day": "2026-12-17", "tier": 1, "rank": 2, "score": 95000, "n": 214 },
  "streak": 2,
  "closed": "2026-12-17",
  "day": "2026-12-18",
  "resetIn": 43200,
  "api": 7
}
```

- `list` = die letzten 30 Pokale, neueste zuerst. `tier` 1 = Gold, 2 = Silber, 3 = Bronze. `n` = Spieler in der Tagesliste dieses Tages (das Spiel zeigt "#2 of 214 riders").
- `yesterday` = Pokal von gestern oder `null`. `streak` = Tage mit Pokal hintereinander bis gestern.
- `closed` = letzter geschlossener Tag. Das Spiel zeigt "gestern gewonnen" nur, wenn `closed` gestern ist.
- Das Spiel 7.0 hängt `&d=<Tag des Spiels>` an (z. B. `/me?pub=…&d=2026-12-18`). Der Worker liest den Wert nicht; er sorgt nur dafür, dass nach Mitternacht keine Antwort von gestern aus dem Browser-Zwischenspeicher kommt.
- Ungültige `pub`: 422 `{ "error": "pub" }`. Ohne Migration: Nullen, `closed: null`, kein `api`. Der alte Worker antwortet mit 404 (das Spiel 7.0 blendet die Pokal-Teile dann aus). D1-Fehler während der Prüfung auf die Migration: 503 `{ "error": "busy" }` (das Spiel fragt später wieder).

### POST /submit

Anfrage wie bisher: `{ pid, token?, score, secs, v: 4, course?, ghost? }`. Antwort:

```json
{ "ok": true, "pub": "a1b2c3d4e5f6", "name": "Rider1234", "tr": { "g": 0, "s": 1, "b": 4 }, "api": 7 }
```

Fehler wie bisher: 422 `score` (keine ganze Zahl, ≤ 0 oder über `MAX_SCORE`), 422 `run` (Laufzeit nicht 25-400 s oder mehr als `MAX_PER_SEC` Punkte je Sekunde), 422 `pid`, 429 `slow down`, 403 `origin`. Neu: 503 `busy`, wenn der Tagesabschluss gerade nicht geht (D1-Fehler); dann wird lieber kein Lauf gespeichert als der Bestwert von gestern überschrieben.

### GET /ghosts?course=<tag>:<welt>

Wie bisher, dazu `tr` je Ghost und `"api": 7`. Ghosts versteckter Spieler fehlen und zählen nicht zu den 10 Plätzen je Strecke (ihre alten Zeilen bleiben liegen, bis das Aufräumen nach 3 Tagen sie entfernt; neue werden nicht gespeichert).

### POST /event

`{ "ev": "trophy_shown", "v": "7.0.0", "dev": "d" }` → `{ "ok": true }`. `dev` ist freiwillig; nur `d` und `m` werden nach Gerät gezählt, alles andere zählt wie bisher nur in `funnel` und `funnel_v`. Der alte Worker antwortet auf die neuen Ereignisse mit 422 (das Spiel schickt Ereignisse ohne auf die Antwort zu warten).

### GET /stats (Header `x-stats-key`)

Alles wie bisher, dazu (nur mit Migration):

```json
{
  "funnel_dev": [{ "day": "2026-12-18", "dev": "m", "ev": "run1", "n": 40 }],
  "funnel_vdev": [{ "v": "7.0.0", "dev": "d", "ev": "play", "n": 120 }],
  "trophy_days": [{ "day": "2026-12-17", "entrants": 248, "bronze_rank": 25, "awarded": 25, "ts": 1797552060000, "skip": 0 }],
  "first_winners": [{ "day": "2026-12-17", "n": 21 }],
  "funnel_dev": [{ "day": "2026-12-18", "dev": "srv", "ev": "winner_back", "n": 6 }, "…"],
  "today": [{ "name": "Rider1234", "pub": "a1b2c3d4e5f6", "score": 95000, "secs": 70, "pps": 1357, "runs": 9, "first_ts": 1797500000000, "cg": 0, "flag": 0 }],
  "rejects": [{ "day": "2026-12-18", "reason": "pps", "n": 3, "top": 4100.5 }],
  "closed": "2026-12-17",
  "close_lag": false,
  "close_fail": null,
  "api": 7
}
```

- `closed` = letzter geschlossener Tag. `close_lag: true` heißt: gestern ist noch nicht geschlossen, `/submit` antwortet dann mit 503 (Abschnitt 8). Kurz nach Mitternacht kann das für Sekunden so sein, später nicht.
- `close_fail` = letzter Fehler beim Abschluss (`day`, `since` in ms, `err`) oder `null`. Kommt nur aus dem Isolate, das gerade antwortet; andere Isolates können einen anderen Stand haben.
- `first_winners`: je Pokal-Tag (letzte 31) die Zahl der Spieler, die an diesem Tag ihren **ersten** Pokal gewonnen haben (je Kennung der Bestenliste; hat ein Gast seine Pokale aufs Konto verschoben, zählt er beim Konto). Rückkehr der Gewinner am Tag danach = `winner_back` von Tag D+1 geteilt durch `first_winners` von Tag D (beides je Spieler).
- `funnel_dev` mit `dev` = `srv`, `ev` = `winner_back` (Tag D+1): vom Server gezählt, nicht vom Spiel. Spieler, deren erster Pokal von Tag D ist und die an Tag D+1 mindestens einen Lauf eingetragen haben. Gezählt beim Abschluss von D+1, bevor Läufe von D+2 angenommen werden (nur wenn genau dieser Tag offen war, beim Nachholen mehrerer Tage nicht, und nur solange D+1 noch nicht geschlossen ist: Prüfung und Eintrag sind eine Anweisung, ein Isolate, das zu spät kommt, schreibt nichts). 0 heißt: keiner kam wieder. Scheitert die Zählung, fehlt nur dieser Wert, der Abschluss läuft trotzdem.
- Nicht als Rückkehr lesen: `trophy_won` (einmal je Gerät, sobald der große Moment kommt, für einen Pokal beliebigen Alters; Geräte mit Spielstand von vor der Statistik schicken es nie) und `trophy_claimed_next_day / trophy_won` (Abholen geht nur im Fenster, das `trophy_won` auslöst, der Bruch liegt immer nahe 100 %). Sie zeigen, wie viele Geräte den Moment sehen und abholen.
- `trophy_days[].skip = 1`: Tag ohne Pokale übersprungen (Notbremse oder von Hand gesetzte Marke). Die Start-Marke am ersten Tag hat `skip` 0 und `awarded` 0.

`rejects.reason`: `score` (über `MAX_SCORE`), `secs` (Laufzeit außerhalb 25-400 s), `pps` (zu viele Punkte je Sekunde). `top` = größter abgewiesener Wert. Die Statistik-Seite (`stats-dashboard/`) zeigt die neuen Felder noch nicht; sie stehen im JSON.

## 3. Deploy Schritt für Schritt (Reihenfolge!)

**Reihenfolge: Sicherung → Migration → prüfen → Deploy des Workers → prüfen → erst dann das Spiel 7.0 hochladen.**

Warum so: Der alte Worker läuft mit der migrierten Datenbank unverändert (lokal getestet: `/submit`, `/top` all/week/day, `/ghosts`, `/event`, `/stats` gleich wie vorher). Darum entsteht zwischen Migration und Deploy keine Lücke. Andersherum ginge es auch (der neue Worker fällt ohne Migration auf das alte Verhalten zurück), aber dann starten die Pokale erst nach der Migration.

Zeitpunkt: nicht zwischen 23:45 und 00:15 UTC (sonst fällt der Deploy in den Tagesabschluss; es geht nichts kaputt, aber der erste Pokal-Tag kann sich verschieben).

Alle Befehle im Ordner `server/`, angemeldet wie bei den früheren Deploys.

**0. Vorbereitung**

```bash
cd server
npm install                    # Werkzeuge (wrangler, TypeScript) wie in package-lock.json
npx tsc --noEmit -p .          # Worker-Code ohne Typfehler
bash test/run-local.sh         # optional: alle lokalen Tests (Abschnitt 10), ca. 30 s
npx wrangler whoami            # zeigt, mit welchem Cloudflare-Konto wrangler arbeitet
```

**1. Stand notieren** (zum Vergleich nach der Migration)

```bash
npx wrangler d1 execute shred-park-lb --remote --command "SELECT COUNT(*) AS players, SUM(runs) AS runs, MAX(best_all) AS best FROM players"
```

Liest nur, ändert nichts. Die drei Zahlen aufschreiben.

**2. Sicherung**

```bash
npx wrangler d1 export shred-park-lb --remote --output="$HOME/shred-park-backup-$(date -u +%F).sql"
```

Schreibt die ganze Datenbank als SQL-Datei auf den eigenen Rechner (hier ins Home-Verzeichnis, Datum im Namen). Die Datei enthält Spieler-Kennungen und Namen: **nicht ins Repo legen, nicht committen.** Während des Exports kann die Datenbank kurz nicht antworten (bei dieser Größe Sekunden); das Spiel zeigt dann kurz nur die eigenen Läufe.

Zusätzlich hat D1 immer "Time Travel" (Stand der letzten Tage wiederherstellbar). Optional den aktuellen Punkt notieren:

```bash
npx wrangler d1 time-travel info shred-park-lb    # zeigt die aktuelle "bookmark" der Datenbank
```

Nur für den Notfall. Eine Wiederherstellung (`time-travel restore`) setzt die **ganze** Datenbank auf diesen Punkt zurück, alle Läufe danach wären weg. Für ein Zurück zur alten Version ist das nicht nötig (Abschnitt 5).

**3. Migration**

```bash
npx wrangler d1 execute shred-park-lb --remote --file=migrate-v7.sql
```

Führt `migrate-v7.sql` auf der echten Datenbank aus: 6 neue Tabellen, 3 neue Indizes, 2 neue Spalten in `players` (mit Standardwert 0). Es wird nichts gelöscht oder geändert. Fragt wrangler, ob es weitergehen soll, mit `y` bestätigen.

Nur **einmal** ausführen. Ein zweiter Lauf bricht mit `duplicate column name: flag` ab (SQLite kennt kein "Spalte nur anlegen, wenn sie fehlt"); kaputt geht dabei nichts. Ob wirklich alles da ist, zeigt Schritt 4.

**4. Migration prüfen**

```bash
npx wrangler d1 execute shred-park-lb --remote --command "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name"
npx wrangler d1 execute shred-park-lb --remote --command "SELECT COUNT(*) AS players, SUM(runs) AS runs, MAX(best_all) AS best, SUM(flag) AS hidden, MAX(day_secs) AS secs FROM players"
```

Erste Zeile: Die Liste muss `funnel_dev`, `funnel_vdev`, `rejects`, `trophies`, `trophy_days`, `trophy_totals` enthalten (neben den alten Tabellen). Zweite Zeile: `players`, `runs`, `best` wie in Schritt 1 (oder etwas höher, wenn inzwischen gespielt wurde), `hidden` = 0, `secs` = 0.

Kommt ein Fehler "no such column", ist die Migration nicht ganz gelaufen. Dann nicht deployen, sondern nachsehen, welche Spalte fehlt:

```bash
npx wrangler d1 execute shred-park-lb --remote --command "PRAGMA table_info(players)"   # listet die Spalten von players
```

- `flag` fehlt (dann fehlt auch `day_secs`): Schritt 3 noch einmal, das ganze `migrate-v7.sql`.
- `flag` ist da, `day_secs` fehlt: Ein zweiter Lauf der Datei bricht schon bei `flag` ab und käme nie zu `day_secs`. Stattdessen nur die fehlende Spalte anlegen:

```bash
npx wrangler d1 execute shred-park-lb --remote --command "ALTER TABLE players ADD COLUMN day_secs REAL NOT NULL DEFAULT 0"   # legt nur day_secs an
```

Danach Schritt 4 noch einmal. (Lokal nachgestellt: Datenbank mit `flag`, ohne `day_secs` → Datei bricht ab, der Einzelbefehl repariert.)

Fehlt in Schritt 4 eine der neuen Tabellen, während `flag` schon da ist, hilft ein zweiter Lauf der ganzen Datei **nicht**: Sie läuft als ein Block, bricht bei `flag` ab und nimmt dabei auch die Tabellen davor zurück. Stattdessen die Datei ohne die zwei `ALTER TABLE` ausführen. Tabellen und Indizes werden darin nur angelegt, wenn sie fehlen; Vorhandenes bleibt unberührt.

```bash
sed '/^ALTER TABLE/d' migrate-v7.sql > migrate-v7-tables.sql   # Kopie ohne die zwei ALTER-TABLE-Zeilen (nur für diesen Fall, nicht committen)
```

```bash
npx wrangler d1 execute shred-park-lb --remote --file=migrate-v7-tables.sql   # legt nur fehlende Tabellen und Indizes an
```

Danach Schritt 4 noch einmal. (Lokal nachgestellt: Datenbank ohne `rejects`: Die ganze Datei bricht ab und `rejects` fehlt weiter. Die Datei ohne `ALTER TABLE` legt `rejects` an, alle anderen Tabellen und Zeilen bleiben gleich.)

**5. Worker deployen**

```bash
npx wrangler deploy
```

Lädt `src/worker.ts` mit den Einstellungen aus `wrangler.toml` hoch und trägt den Cron `1,6,11,16,21,26 0 * * *` ein. In der Ausgabe prüfen:

- bei den Variablen `CG_GAME_ID`, `MAX_SCORE`, `MAX_PER_SEC`, aber **kein** `TEST_CLOCK` (`TEST_CLOCK` würde die Uhr über einen Header einstellbar machen, nur für lokale Tests);
- bei den Triggern `schedule: 1,6,11,16,21,26 0 * * *`;
- die D1-Bindung `DB` → `shred-park-lb`.

`SALT` und `STATS_KEY` sind Secrets und bleiben, wie sie sind (nicht neu setzen, sonst ändern sich alle öffentlichen Kennungen bzw. der Statistik-Zugang).

**6. Prüfen** (Abschnitt 4), dann das Spiel 7.0 bei CrazyGames hochladen. Das Spiel zeigt Pokal-Teile nur, wenn der Server `"api": 7` meldet; vorher sieht es aus wie 6.2.3.

## 4. Prüfen nach dem Deploy und am nächsten Tag

Adresse des Workers wie in `server/README.md` bzw. `.env`:

```bash
LB=https://shred-park-lb.<name>.workers.dev
curl -s "$LB/top?period=day"          # Liste "Today": muss "api":7, "cuts":{...} und "resetIn" enthalten
curl -s "$LB/top?period=all"          # wie bisher, jede Zeile zusätzlich mit "tr"
curl -s "$LB/top?period=trophies"     # am ersten Tag: "top":[] und "key" = gestern (die Start-Marke)
curl -s "$LB/me?pub=<pub>"            # <pub> aus einer der Listen: "tr" mit Nullen, "closed" = gestern, "api":7
read -s STATS_KEY                     # Statistik-Schlüssel eintippen (landet nicht in der Shell-History)
curl -s -H "x-stats-key: $STATS_KEY" "$LB/stats" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);console.log(JSON.stringify({trophy_days:j.trophy_days,closed:j.closed,close_lag:j.close_lag,close_fail:j.close_fail},null,1))})'
```

Die letzte Zeile zeigt aus `/stats` nur den Stand des Tagesabschlusses. Erwartet am Deploy-Tag: `trophy_days` mit einer Zeile (gestern, `awarded` 0, `skip` 0), `closed` = gestern, `close_lag` false, `close_fail` null.

`/submit` nicht mit erfundenen Läufen testen (die landen in der echten Liste). Stattdessen einen Lauf im Spiel fahren (6.2.3 live oder 7.0) und in `/top?period=day` nachsehen.

**Cron prüfen:** Im Cloudflare-Dashboard beim Worker `shred-park-lb` unter Settings, Bereich Triggers (Cron Triggers), muss `1,6,11,16,21,26 0 * * *` stehen. Am Tag nach dem Deploy, nach 00:01 UTC:

```bash
npx wrangler d1 execute shred-park-lb --remote --command "SELECT day, entrants, bronze_rank, awarded, datetime(ts / 1000, 'unixepoch') AS closed_at FROM trophy_days ORDER BY day DESC LIMIT 3"
```

Erwartet: eine Zeile für den Deploy-Tag mit `entrants` > 0, `bronze_rank` = B (mindestens 25), `awarded` = min(B, entrants), und `closed_at` kurz nach 00:00 UTC. Steht dort 00:01 (oder 00:06 … 00:26), hat der Cron geschlossen; steht dort eine frühere Zeit nach Mitternacht, war ein Request schneller (beides richtig). Danach zeigt `/top?period=trophies` die ersten Pokale, und `/me?pub=` eines Gewinners hat `yesterday`.

**Täglicher Blick (1 Minute):** `/stats` öffnen (Statistik-Seite oder `curl` wie oben) und nachsehen:

- `close_lag` muss `false` sein. Ist es `true`, nimmt der Server keine Läufe an (Abschnitt 8, "Abschluss scheitert").
- `trophy_days`: für jeden Tag eine Zeile, `skip` 0. Eine Zeile mit `skip` 1, die nicht von Hand gesetzt wurde, heißt: Die Notbremse hat gegriffen.
- `today` und `rejects`: auffällige Punkte je Sekunde (Abschnitt 6 und 7).

**Live-Log bei Problemen:** Workers Logs sind ausgeschaltet (`[observability] enabled = false`, keine Kosten). Fehler sieht man trotzdem live:

```bash
npx wrangler tail shred-park-lb --format pretty   # zeigt Requests und Fehler des Workers live, bis Strg+C; speichert nichts
```

Zeilen mit `close` = Tagesabschluss gescheitert (mit Fehlertext), `close: aufgegeben` = Notbremse, `v7` = Prüfung auf die Migration gescheitert.

## 5. Zurück zur alten Version

```bash
npx wrangler deployments list     # zeigt die letzten Versionen des Workers
npx wrangler rollback             # setzt die vorige Version wieder live (fragt nach Bestätigung)
```

Alternativ den alten Stand aus Git deployen (`server/` vom Commit des 6.2.3-Workers, dann `npx wrangler deploy`).

- **Die neuen Tabellen und Spalten bleiben.** Nicht löschen: Der alte Worker benutzt sie nicht und läuft mit ihnen wie vorher (lokal getestet). Die Pokale bleiben erhalten.
- Solange der alte Worker läuft: keine Pokale, versteckte Spieler sind wieder sichtbar (der alte Worker kennt `flag` nicht), die neuen Ereignisse (`trophy_*`, `tmr_shown`, `err`) bekommen 422, `/me` gibt 404. Das Spiel 7.0 blendet die Pokal-Teile dann aus.
- **Spiel zurück auf 6.2.3** (unabhängig vom Worker): Das Spiel 6.2.3 kennt die vier neuen Felder im Spielstand nicht und schreibt ihn beim nächsten Speichern ohne sie (lokal und im Konto). Kommt danach wieder 7.0, weiß das Spiel nicht mehr, welche Pokale abgeholt sind: Jeder Spieler mit Pokalen sieht den großen Moment noch einmal und bekommt beim "Collect" bis zu 7 Belohnungen erneut (Kisten, Flakes; keine Punkte in der Liste). Die Pokale selbst liegen auf dem Server und gehen nicht verloren. Wer das vermeiden will, rollt nur zurück, wenn es wirklich nötig ist.
- Der Cron kann eingetragen bleiben; er ruft den alten Worker sechsmal kurz nach Mitternacht auf, der hat dafür keinen Teil (nur ein Fehler im Log). Entfernen im Dashboard (Triggers) oder mit `crons = []` in `wrangler.toml` und Deploy.
- **Wieder auf v7, wenn der alte Worker über mindestens eine Mitternacht (00:00 UTC) lief:** Vorher eine Marke für gestern setzen. Grund: Der alte Worker schließt nichts ab; wer nach Mitternacht gespielt hat, dessen Bestwert vom Vortag ist schon überschrieben. Ohne Marke würde v7 diesen Vortag mit einer unvollständigen Liste schließen (Spieler fehlen, andere rücken falsch auf). Schon **eine** Mitternacht reicht dafür. Lief der alte Worker nur innerhalb desselben UTC-Tages (zurück und wieder vor auf v7 vor 00:00 UTC), ist nichts zu tun.

```bash
npx wrangler d1 execute shred-park-lb --remote --command "INSERT INTO trophy_days (day, entrants, bronze_rank, awarded, tok, ts) VALUES ('YYYY-MM-DD', 0, 0, 0, 'skip', 0) ON CONFLICT(day) DO NOTHING"
```

(`YYYY-MM-DD` = gestern in UTC, vom Zeitpunkt des neuen Deploys aus. Die Tage bis gestern bekommen dann keine Pokale; heute wird in der Nacht normal geschlossen. In `/stats` steht der Tag mit `skip` 1.)

## 6. Schummler verstecken

Finden: `/stats` → `today` (heutige Top 30 mit `secs`, `pps`, `runs`, `cg`, `flag`) oder direkt:

```bash
npx wrangler d1 execute shred-park-lb --remote --command "SELECT pub, name, best_day, day_secs, ROUND(best_day / day_secs) AS pps, runs, flag FROM players WHERE day = 'YYYY-MM-DD' AND best_day > 0 ORDER BY best_day DESC LIMIT 30"
```

Verstecken (ersetzt `abcdef012345` durch die `pub`):

```bash
npx wrangler d1 execute shred-park-lb --remote --command "UPDATE players SET flag = 1 WHERE pub = 'abcdef012345'"
```

Wieder zeigen: dasselbe mit `flag = 0`. **Nie löschen.**

Wirkung: Der Spieler verschwindet sofort aus allen Listen, aus den Ghosts und aus der Pokal-Liste (Zwischenspeicher bis 60 s). Beim nächsten Tagesabschluss zählt er nicht mit, die anderen rücken auf. Seine Läufe werden weiter angenommen (kein Fehler, `/submit` antwortet wie immer), aber er sieht sich selbst in keiner Liste (`me` ist `null`); wer genau hinschaut, merkt es also. Seine Fahrlinien werden nicht mehr gespeichert und belegen keinen der 10 Ghost-Plätze. Schon vergebene Pokale bleiben in der Datenbank (sieht nur er selbst in `/me`) und wandern bei einer Anmeldung nicht aufs Konto; ein schon geschlossener Tag wird nicht neu verteilt (das ginge nur mit Löschen). Darum verdächtige Läufe möglichst **vor 00:00 UTC** verstecken. Ein Schummler mit vielen Gast-Kennungen muss je Kennung versteckt werden, ein angemeldetes Konto ist eine eigene Kennung (`cg:...`) und muss eigens versteckt werden.

## 7. Grenzen gegen gefälschte Punkte (mit Herleitung)

Werte in `wrangler.toml` unter `[vars]`. Ändern: Wert dort ändern, dann `npx wrangler deploy` (Werte im Dashboard würden beim nächsten Deploy überschrieben).

| Grenze | Wert | Herleitung |
|---|---|---|
| Laufzeit | 25-400 s (fest im Code, wie bisher) | Die kürzeste Strecke ist 1060 m, Höchsttempo 20 + 4,5 · Tempo-Wert ≤ 24,5 m/s → mindestens ca. 43 s, mit kurzen Boosts ca. 35 s. 25 s lässt Luft. |
| `MAX_PER_SEC` | 2500 (wie bisher) | Nicht gesenkt: Der beste echte Lauf (148170) wurde mit 2500/s angenommen, also war er mindestens 59,3 s lang; wie nah die besten Spieler an 2500/s sind, ist unbekannt. Eine niedrigere Grenze könnte echte Rekorde abweisen. Eine harte Obergrenze aus dem Punkte-Code gibt es nicht: Ein Bot mit perfekter Eingabe im echten Spiel kommt rechnerisch auf etwa 7000-10500 Punkte je Sekunde (Rechnung unten). Die Grenze fängt also nur grobe Fälschungen. Neu: `rejects` und `today.pps` in `/stats` zeigen echte Werte. Nach 1-2 Wochen lässt sich die Grenze daraus einstellen (z. B. 1,3 × höchster echter Wert). |
| `MAX_SCORE` | 300000 (vorher 150000) | Der beste echte Lauf hatte 148170, nur 1,2 % unter der alten Grenze: Der nächste Rekord des besten Spielers wäre abgewiesen worden. 300000 = doppelte Bestleistung = 2500/s × 120 s (die längste Strecke, 1810 m mit allen "Longer runs", braucht mindestens ca. 74 s). Für Schummler ändert das nichts: Mit 150000 stand man schon auf Platz 1. |
| Abstand je Spieler | 20 s (wie bisher) | Kein echter Lauf ist kürzer. |
| IP-Bremse | 30 Läufe je IP in 10 Minuten, 60 Ereignisse je IP in 10 Minuten (wie bisher) | Neu zählen auch abgewiesene Läufe mit, damit Ausprobieren von Grenzen gebremst wird. |

### Rechnung: Punkte je Sprung und je Sekunde

Alle Werte aus dem Spiel-Code (Stand 6.2.3/7.0), zum Nachprüfen:

**1. Punkte eines Sprungs** (`src/rider/tricks.ts`, `finish`):

```
P = 30·T + 150·k + 30·k² + 260·f + 40·f² + G
    T = Flugzeit (s), k = ganze Drehungen (je 360°), f = Saltos,
    G = 50 + 120·g mit Grab (g = Haltezeit in s, höchstens etwa T − 0,16), sonst 0
P × 1,2 wenn zwei Teile (Drehung, Salto, Grab), × 1,4 wenn alle drei
  × 1,25 bei großer Schanze (XL/XXL)
  × 1,2 "perfekt" (sauber auf der Landung, T > 0,5 s; gibt es nicht beim Ollie auf flachem Schnee)
  × 0,5 beim Ollie aus dem Stand
```

Danach je Trick × 1,5 während ON FIRE (`src/game.ts`, `FIRE_MULT`; 8 s lang, die Leiste füllt sich mit 7000 gesicherten Combo-Punkten). Die Combo wird beim Sichern mit dem Multiplikator malgenommen: 1 + 0,3 je neuem, sauberem Trick, höchstens × 3 (`MULT_MAX`; nach 8 Tricks wird automatisch gesichert, zwischen zwei Tricks höchstens 2 s am Boden, `COMBO_T`; derselbe Trick nochmal zählt halb). Zusammen höchstens: Trick × 2,1 (1,4 · 1,25 · 1,2) × 1,5 × 3 = **× 9,45** auf den Grundwert.

**2. Wie viel Drehung in T Sekunden geht:** Bestes Board (Cloud Nine, spin 1): Drehung 1100°/s, Salto 900°/s (`setSpinStat`). Stehen viele Wischer an, dreht der Fahrer bis 1,9 × schneller, fertig sein muss er etwa 0,06 s vor der Landung. Also höchstens k = ⌊2090 · (T − 0,06) / 360⌋ Drehungen und f = ⌊1710 · (T − 0,06) / 360⌋ Saltos. Jeder Tastendruck in der Luft ist ein Wischer; es gibt keine Grenze, wie viele man in einem Sprung drückt.

**3. Beispiele** (Bot drückt alles gleich beim Absprung, Grab bis kurz vor der Landung):

| Sprung | T | k | f | Grundwert | nach Trick-Faktoren | mit ON FIRE und × 3 |
|---|---|---|---|---|---|---|
| Ollie auf flachem Schnee (voller Pop 7,6 m/s, Schwerkraft 16 → T = 2 · 7,6 / 16) | 0,95 s | 5 | 4 | ca. 3350 | × 0,7 = ca. 2350 | ca. 10600 |
| Kicker mit 1,2 s Luft | 1,2 s | 6 | 5 | ca. 4490 | × 1,68 = ca. 7550 | ca. 34000 |
| XXL (längste Luft, wie das Ziel "2.6 s of air") | 2,6 s | 14 | 12 | ca. 17300 | × 2,1 = ca. 36300 | ca. 163000 |
| zum Vergleich ein Mensch am XXL: 1080, Double Flip, 2 s Grab | 2,6 s | 3 | 2 | ca. 1770 | × 2,1 = ca. 3700 | ca. 16700 |

**4. Je Sekunde:** Ollies gehen überall (Taste "hoch" am Boden), rund einer je Sekunde (0,95 s Luft plus Landung; am Hang etwas länger). Ein Bot, der nur Ollies springt und dabei 8 verschiedene Tricks je Combo macht, kommt auf etwa 2350 × 3 = 7000 Punkte je Sekunde ohne ON FIRE und etwa 10500 mit. ON FIRE hält 8 s und lädt sich mit der nächsten gesicherten Combo neu, ein Bot ist also einen großen Teil der Zeit "on fire". Kicker und XXL bringen je Sprung mehr, wie dicht sie stehen, hängt von der Strecke ab. Ein einziger XXL-Sprung kann rechnerisch mehr geben als der beste echte Lauf (148170).

**Folgerung:** Aus dem Code lässt sich keine Grenze ableiten, die nur Betrüger trifft. Ein Bot im echten Spiel liegt etwa 3-4 × über 2500/s, wenn er alles ausreizt, und ein vorsichtiger Bot bleibt einfach darunter. `MAX_PER_SEC` = 2500 und `MAX_SCORE` = 300000 fangen nur grob gefälschte Anfragen (z. B. 999999 Punkte in 30 s). Für echte Spieler ist die Frage nur, ob die Grenze sie trifft: Der beste echte Lauf lag sicher darunter, die echten Werte zeigt `/stats` ab jetzt.

Was ein entschlossener Schummler weiter kann: Mit einem eigenen Skript (die Origin-Prüfung lässt sich fälschen) jede Punktzahl bis `MAX_SCORE` mit passender, erfundener Laufzeit schicken, mit beliebig vielen Gast-Kennungen und wechselnden IPs. Oder er lässt einen Eingabe-Bot das echte Spiel fahren und hält sich unter den Grenzen (Rechnung oben). Einen CrazyGames-Namen kann er nicht fälschen (der Nachweis ist signiert), mit einem Skript ohne Anmeldung erscheint er als "Rider" + 4 Ziffern. Gegenmittel: täglicher Blick in `/stats` (`today`, `rejects`) und Verstecken (Abschnitt 6). Eine echte Prüfung bräuchte eine Nachrechnung des Laufs auf dem Server (Ghost-Daten), das ist nicht Teil von v7.

## 8. Bekannte Grenzen

- **Tagesdaten nur bis zum nächsten Lauf:** `players` hält nur den Tagesbestwert des laufenden Tages. Der Worker schließt deshalb vor jedem Schreiben. Mehr als 7 Tage werden nicht nachgeholt.
- **Abschluss scheitert:** Dann antwortet `/submit` mit 503 `busy` (lieber kein Lauf gespeichert als der Bestwert von gestern überschrieben), Listen laufen weiter. Das Spiel 6.2.3 versucht einen abgewiesenen Lauf nicht noch einmal; der Lauf fehlt dann in der Liste. Bei einem kurzen D1-Fehler ist das nach Sekunden vorbei. Scheitert der Abschluss in einem Isolate 30 Minuten lang ohne Unterbrechung (z. B. ein Fehler in einer Abfrage, ein D1-Limit), greift die **Notbremse**. Weil ein Isolate nicht ewig lebt und ein neues wieder bei null zählen würde, gilt zusätzlich nach der Uhr: Ab 00:30 UTC greift sie in einem Isolate schon nach mindestens drei Fehlern ohne Erfolg dazwischen, zwischen deren erstem und letztem mindestens fünf Minuten liegen (bis dahin hat der Cron es um 00:01, 00:06 ... 00:26 versucht). Ein kurzer D1-Ausfall von ein, zwei Minuten schließt so keinen vollständigen Tag ohne Pokale. Dann: gestern (und offene Tage davor) wird ohne Pokale als geschlossen markiert (`trophy_days.tok = 'skip'`, in `/stats` `skip` 1), danach gehen Läufe wieder. So bekommt nie ein Tag Pokale aus einer unvollständigen Liste, und der Server nimmt nicht tagelang keine Läufe an. Sehen: `/stats` (`close_lag`, `close_fail`), `wrangler tail` (Abschnitt 4). Wer nicht 30 Minuten warten will und den Tag aufgibt, setzt die Marke von Hand (SQL in Abschnitt 5, mit dem Tag von gestern); das wirkt sofort. Fällt D1 ganz aus, schreibt auch die Notbremse nichts; dann geht ohnehin kein Lauf.
- **Gleichstand:** gleiche Punkte → wer seinen letzten Lauf (irgendeinen, nicht den Rekord-Lauf) früher hatte, steht vorn, dann die Kennung. So war die Liste "Today" schon in 6.2.3; Pokale folgen genau der Liste.
- **Um Mitternacht:** Es zählt die Ankunft am Server. Ein Lauf, der um 23:59:58 endet und um 00:00:01 ankommt, zählt für den neuen Tag. Sehr selten: Ein Lauf, der im letzten Bruchteil einer Sekunde vor 00:00 UTC ankommt, wird gespeichert, während eine andere Anfrage den Tag schon schließt. Dann fehlt er bei den Pokalen dieses Tages (der Spieler bekommt den Pokal seines vorherigen Tagesbestwerts oder keinen). Nichts geht kaputt, der Tag wird nicht zweimal vergeben.
- **Zwischenspeicher:** Listen 20 s, Pokal-Liste 60 s, `/me` 15 s. `cuts.n` und `cuts.b` kommen aus dem Speicher des Isolates (höchstens 20 s alt; nach einem Lauf, der sie ändern kann, im selben Isolate sofort neu).
- **Gast → Konto** nur beim ersten Lauf mit Anmeldung auf dem Gerät des Gastes (Verschieben und Neurechnen der Summen in einer Transaktion; ein halb verschobener Stand von früher wird beim nächsten angemeldeten Lauf repariert). Tage, an denen beide einen Pokal haben, bleiben getrennt. Die Bestwerte in `players` werden wie bisher nicht zusammengelegt.
- **Verstecken nach dem Abschluss** verteilt den Tag nicht neu (Abschnitt 6).
- **Belohnung abholen (im Spiel):** Der Server merkt sich nicht, welcher Pokal schon abgeholt ist. Das Spiel 7.0 merkt es sich im Spielstand (`trophySeen`, mit dem Konto gespeichert). Ein Konto auf zwei Geräten, die beide den Pokal zeigen, bevor der Spielstand abgeglichen ist, kann die Belohnung zweimal bekommen; ebenso, wenn der Spielstand verloren geht. Je Abholen geben höchstens die 7 neuesten Pokale eine Belohnung (ältere zählen nur im Regal), damit nach langer Pause nicht 30 Kisten auf einmal kommen. Der Schaden bleibt klein (Kisten und Schneeflocken, keine Punkte in der Liste). Umgekehrt kann beim Anmelden eine Belohnung fehlen (nie doppelt), weil das Spiel nur ein "abgeholt bis" kennt: ein eigener, nie abgeholter Pokal des Kontos, der älter ist als der zuletzt abgeholte des Gastes, und ein Pokal des Gastes, der beim Verschieben unter das "abgeholt bis" des Kontos fällt. Beide bleiben im Regal und in den Zählern. Abhilfe später: "abgeholt" je Pokal am Server.
- **Statuszeile kurz nach Mitternacht:** Die Tagesliste wird 20 s im Browser und 45 s im Spiel zwischengespeichert. Bis etwa eine Minute nach Mitternacht kann die Zeile über "Play" darum noch den Platz von gestern zeigen. Pokal-Moment und Belohnung hängen an `/me` und sind davon nicht betroffen.
- **Kosten (Free-Plan, 5 Mio. gelesene, 100.000 geschriebene Zeilen am Tag):** Die Top 10 lesen etwa 20 Zeilen. Der eigene Platz (`me`) las bisher (6.2.3) **alle** Einträge des Zeitraums, bei "All time" also alle Spieler (wächst um etwa 220 am Tag). v7 zählt nur noch ab der eigenen Punktzahl aufwärts (Bereich im Index), liest also etwa so viele Zeilen wie der eigene Platz. Lokal gemessen mit 6000 Spielern (260 heute, 1500 diese Woche) für einen Spieler auf Platz 31 / 82 / 399: Tag 260 → 32, Woche 1500 → 82, All time 6000 → 399 gelesene Zeilen. Dazu für `cuts` einmal alle Teilnehmer des Tages (höchstens alle 20 s je Isolate). Der Tagesabschluss liest alle Teilnehmer zweimal und schreibt höchstens 100 Pokale. Bei heute ca. 250 Spielern und 1100 Läufen am Tag sind das unter 1 Mio. gelesene Zeilen. Jedes Ereignis mit `dev` schreibt 2 Zeilen mehr. Im Dashboard unter D1 → Metrics prüfen; wird es eng, `CUTS_MS` in `src/worker.ts` erhöhen.
- **Statistik-Seite:** zeigt die neuen Felder noch nicht.
- Beim lokalen Test mit zwei Servern auf einer Datenbank antworten um Mitternacht etwa 15-25 von 80 Anfragen mit 500/503 "database is locked" (lokales SQLite mit zwei Prozessen auf einer Datei). Bei D1 laufen Abfragen einer Datenbank nacheinander, das gibt es dort nicht. Die Vergabe stimmt in jedem Lauf.

## 9. Datenbank

Neue Tabellen (Einzelheiten und Kommentare in `migrate-v7.sql`):

| Tabelle | Inhalt |
|---|---|
| `trophies` | ein Pokal je Spieler und Tag: `day, pid, pub, name, rank, tier, score, ts` |
| `trophy_days` | ein Eintrag je geschlossenem Tag: `entrants, bronze_rank, awarded, tok, ts` |
| `trophy_totals` | Pokal-Summen je Spieler (`g, s, b, first_day, last_day`), abgeleitet aus `trophies`, damit die Pokal-Liste nicht jedes Mal alle Pokale zählt |
| `funnel_dev`, `funnel_vdev` | Trichter je Tag bzw. Version und Gerät |
| `rejects` | abgewiesene Läufe je Tag und Grund |

Neue Spalten in `players`: `flag` (0/1), `day_secs` (Sekunden).

`trophy_totals` lässt sich jederzeit aus `trophies` neu rechnen, ohne etwas zu löschen (lokal getestet):

```bash
npx wrangler d1 execute shred-park-lb --remote --command "INSERT INTO trophy_totals (pid, g, s, b, first_day, last_day) SELECT pid, SUM(tier = 1), SUM(tier = 2), SUM(tier = 3), MIN(day), MAX(day) FROM trophies WHERE 1 GROUP BY pid ON CONFLICT(pid) DO UPDATE SET g = excluded.g, s = excluded.s, b = excluded.b, first_day = excluded.first_day, last_day = excluded.last_day"
```

## 10. Lokal testen

```bash
cd server
bash test/run-local.sh
```

Startet `wrangler dev --local` mit eigener Datenbank in einem Temp-Ordner (nie `--remote`, kein Login nötig, Ports 8787-8789 und 9787-9789) und eine Test-Uhr (`TEST_CLOCK`, nur dort). Vorher läuft `test/v7.unit.mjs` ohne wrangler (Worker mit esbuild gebaut, nachgemachte Datenbank): D1-Fehler bei der Prüfung auf die Migration → `/me` und Pokal-Liste 503, `/top` und `/submit` wie vorgesehen; Abschluss über `ctx.waitUntil` (6 ok, 0 Fehler). Dann vier Fälle:

| Fall | Was | Ergebnis |
|---|---|---|
| fresh | neue Datenbank aus `schema.sql`, 8 simulierte Tage mit bis zu 262 Spielern, Gleichstände, Mitternacht mit 31 gleichzeitigen Anfragen, erster Request eines neuen Tages ist ein Lauf, Tageswechsel im selben Isolate, versteckter Spieler (auch: belegt keine Ghost-Plätze, Pokale wandern nicht aufs Konto), Grenzen und `rejects`, Geräte-Trichter, Anmeldung mit selbst signiertem Nachweis (eigene Schlüssel-Adresse `CG_JWKS_URL`), Gast → Konto, falscher Nachweis, `/me` mit Serie, eigener Platz außerhalb der Top 10 in allen drei Listen, Pokal-Liste mit Platz außerhalb der Top 10, `trophy_totals` = Summe aus `trophies`, dauerhaft scheiternder Abschluss (503, nichts überschrieben, `/stats` zeigt es, nach 30 min Notbremse, danach wieder normal), Notbremse nach der Uhr (ab 00:30 UTC: nach gut einer Minute Fehlern noch 503 und nichts übersprungen, nach fünf Minuten übersprungen), Reparatur eines halb verschobenen Gast-Kontos, Gast ohne Pokale schreibt keine Summen-Zeile, `first_winners`, `winner_back` (beim Abschluss gezählt, ein späterer Lauf ändert ihn nicht) | 526 ok, 0 Fehler |
| migrated | Datenbank wie 6.2.3 mit Beispieldaten, dann `migrate-v7.sql` | 44 ok, 0 Fehler |
| legacy | Datenbank wie 6.2.3 ohne Migration: alle alten Antworten gleich, neue Teile leer, eigener Platz außerhalb der Top 10 | 33 ok, 0 Fehler |
| race2 | zwei Server auf einer Datenbank, 80 Anfragen um Mitternacht: Pokale genau einmal | 44 ok, 0 Fehler |

Außerdem: `schema.sql` ergibt genau denselben Aufbau wie alte Datenbank + `migrate-v7.sql`, und `tsc` ohne Fehler. Gegenproben (Worker absichtlich verändert, danach wiederhergestellt): Ohne den Abschluss vor `/submit`, ohne das Verwerfen der gespeicherten Grenzen, ohne Notbremse, mit versteckten Spielern in den 10 Ghost-Plätzen, mit Übertrag versteckter Gast-Pokale oder mit "nicht migriert" bei D1-Fehlern schlagen die Tests fehl. Der alte 6.2.3-Worker wurde zusätzlich lokal gegen die neue Datenbank gestartet (`/submit`, `/top`, `/ghosts`, `/event`, `/stats` wie vorher).

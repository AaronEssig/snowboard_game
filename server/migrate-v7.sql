-- Version 7 "Tagespokal": einmalig auf der bestehenden Datenbank ausführen, VOR dem Deploy des neuen Workers.
--   npx wrangler d1 execute shred-park-lb --remote --file=migrate-v7.sql
-- Nur Ergänzungen: neue Tabellen, neue Indizes, zwei neue Spalten. Es wird nichts gelöscht oder zurückgesetzt.
-- Der alte Worker (Spiel 6.2.3) läuft mit dem neuen Aufbau unverändert weiter (er nennt seine Spalten beim Schreiben selbst).
-- Erst die Tabellen (dürfen mehrfach laufen), ganz am Ende die zwei ALTER TABLE (laufen nur einmal, siehe dort).

-- Pokale: eine Zeile je Spieler und Tag (nur Plätze 1 bis B der geschlossenen Tagesliste)
CREATE TABLE IF NOT EXISTS trophies (
  day TEXT NOT NULL,             -- UTC-Tag, z. B. 2026-12-18
  pid TEXT NOT NULL,             -- wie players.pid (Gast "g:..." oder Konto "cg:...")
  pub TEXT NOT NULL,             -- öffentliche Kennung (wie players.pub)
  name TEXT NOT NULL,            -- Name beim Tagesabschluss
  rank INTEGER NOT NULL,         -- Platz in der Tagesliste
  tier INTEGER NOT NULL,         -- 1 = Gold (Platz 1-3), 2 = Silber (4-10), 3 = Bronze (11-B)
  score INTEGER NOT NULL,        -- Tagesbestwert
  ts INTEGER NOT NULL,           -- Zeitpunkt des Abschlusses (ms)
  PRIMARY KEY (day, pid)
);
CREATE INDEX IF NOT EXISTS trophies_pid ON trophies (pid, day);
CREATE INDEX IF NOT EXISTS trophies_pub ON trophies (pub, day);

-- Tagesabschluss: eine Zeile je geschlossenem Tag. tok = Zufallswert des Abschlusses, der die Zeile angelegt hat
-- (nur dieser vergibt die Pokale, so gibt es auch bei vielen gleichzeitigen Anfragen keine doppelte Vergabe).
CREATE TABLE IF NOT EXISTS trophy_days (
  day TEXT PRIMARY KEY,
  entrants INTEGER NOT NULL DEFAULT 0,     -- Spieler in der Tagesliste (ohne versteckte)
  bronze_rank INTEGER NOT NULL DEFAULT 0,  -- B = min(100, max(25, ceil(entrants * 0,10)))
  awarded INTEGER NOT NULL DEFAULT 0,      -- vergebene Pokale (0 bei der Start-Marke)
  tok TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL DEFAULT 0
);

-- Pokal-Summen je Spieler (abgeleitet aus trophies, damit Listen nicht jedes Mal alle Pokale zählen müssen).
-- Lässt sich jederzeit aus trophies neu rechnen, siehe docs/crazygames/worker-v7.md.
CREATE TABLE IF NOT EXISTS trophy_totals (
  pid TEXT PRIMARY KEY,
  g INTEGER NOT NULL DEFAULT 0,
  s INTEGER NOT NULL DEFAULT 0,
  b INTEGER NOT NULL DEFAULT 0,
  first_day TEXT NOT NULL DEFAULT '',  -- Tag des ersten Pokals (bei Gleichstand gewinnt, wer früher einen hatte)
  last_day TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS trophy_totals_rank ON trophy_totals (g DESC, s DESC, b DESC, first_day, pid);

-- Trichter getrennt nach Gerät (d = Desktop, m = Handy/Tablet), je Tag und je Spielversion
CREATE TABLE IF NOT EXISTS funnel_dev (
  day TEXT NOT NULL,
  dev TEXT NOT NULL,
  ev TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, dev, ev)
);
CREATE TABLE IF NOT EXISTS funnel_vdev (
  v TEXT NOT NULL,
  dev TEXT NOT NULL,
  ev TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (v, dev, ev)
);

-- abgewiesene Läufe je Tag und Grund (score = über MAX_SCORE, secs = Laufzeit außerhalb, pps = zu viele Punkte je Sekunde).
-- top = größter abgewiesener Wert (Punkte, Sekunden bzw. Punkte je Sekunde). Zum Einstellen der Grenzen.
CREATE TABLE IF NOT EXISTS rejects (
  day TEXT NOT NULL,
  reason TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  top REAL NOT NULL DEFAULT 0,
  PRIMARY KEY (day, reason)
);

-- ===== ALTER TABLE: nur EINMAL ausführen =====
-- SQLite kennt kein "ADD COLUMN IF NOT EXISTS". Bricht ein zweiter Lauf mit "duplicate column name: flag" ab, ist flag
-- schon da (alles darüber auch), day_secs aber nicht sicher: PRAGMA table_info(players) zeigt es. Fehlt nur day_secs,
-- nur die letzte Zeile einzeln ausführen (docs/crazygames/worker-v7.md, Abschnitt 3, Schritt 4).
-- Spieler verstecken (Schummler): 1 = nicht in Listen, keine Pokale. Läufe werden weiter angenommen.
ALTER TABLE players ADD COLUMN flag INTEGER NOT NULL DEFAULT 0;
-- Laufzeit (Sekunden) des Laufs, der den heutigen Tagesbestwert gesetzt hat (zum Prüfen auf Schummeln)
ALTER TABLE players ADD COLUMN day_secs REAL NOT NULL DEFAULT 0;

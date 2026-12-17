-- Bestenliste Shred Park: eine Zeile je Spieler mit seinen Bestwerten (insgesamt, Woche, Tag).
CREATE TABLE IF NOT EXISTS players (
  pid TEXT PRIMARY KEY,          -- "cg:<userId>" (CrazyGames, geprüft) oder "g:<zufall>" (Gast)
  pub TEXT NOT NULL UNIQUE,      -- öffentliche Kennung (Hash), markiert die eigene Zeile
  name TEXT NOT NULL,
  best_all INTEGER NOT NULL DEFAULT 0,
  best_week INTEGER NOT NULL DEFAULT 0,
  week TEXT NOT NULL DEFAULT '',  -- Montag der Woche (UTC), z. B. 2026-12-07
  best_day INTEGER NOT NULL DEFAULT 0,
  day TEXT NOT NULL DEFAULT '',   -- Tag (UTC), z. B. 2026-12-10
  runs INTEGER NOT NULL DEFAULT 0,
  last_ts INTEGER NOT NULL DEFAULT 0,
  first_ts INTEGER NOT NULL DEFAULT 0, -- erste Meldung (0 = vor Beginn der Statistik)
  flag INTEGER NOT NULL DEFAULT 0,     -- ab v7: 1 = versteckt (Schummler), nicht in Listen, keine Pokale
  day_secs REAL NOT NULL DEFAULT 0     -- ab v7: Laufzeit (s) des Laufs mit dem heutigen Tagesbestwert
);
CREATE INDEX IF NOT EXISTS players_all ON players (best_all DESC);
CREATE INDEX IF NOT EXISTS players_week ON players (week, best_week DESC);
CREATE INDEX IF NOT EXISTS players_day ON players (day, best_day DESC);

-- einfache Bremse je IP (gehashte Adresse, 10-Minuten-Fenster)
CREATE TABLE IF NOT EXISTS hits (
  k TEXT PRIMARY KEY,
  n INTEGER NOT NULL
);

-- Statistik je Stunde (für die Statistik-Seite)
CREATE TABLE IF NOT EXISTS hourly (
  h INTEGER PRIMARY KEY,               -- Stunde seit 1970 (UTC)
  players INTEGER NOT NULL DEFAULT 0,  -- verschiedene Spieler mit Lauf in dieser Stunde
  newp INTEGER NOT NULL DEFAULT 0,     -- davon zum ersten Mal dabei
  subs INTEGER NOT NULL DEFAULT 0,     -- gemeldete Läufe
  amount INTEGER NOT NULL DEFAULT 0,   -- Summe der Punkte
  best INTEGER NOT NULL DEFAULT 0      -- bester Lauf
);

-- Trichter: wie viele Geräte erreichen welchen Schritt (je Tag, UTC)
CREATE TABLE IF NOT EXISTS funnel (
  day TEXT NOT NULL,
  ev TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, ev)
);
-- Ghosts: bester Lauf je Spieler und Tagesstrecke (z. B. "2026-12-15:2"), höchstens 10 je Strecke
CREATE TABLE IF NOT EXISTS ghosts (
  course TEXT NOT NULL,
  pid TEXT NOT NULL,
  pub TEXT NOT NULL,
  name TEXT NOT NULL,
  score INTEGER NOT NULL,
  ts INTEGER NOT NULL,
  data TEXT NOT NULL,
  PRIMARY KEY (course, pid)
);
CREATE INDEX IF NOT EXISTS ghosts_top ON ghosts (course, score DESC);
-- Trichter je Spielversion (ab 6.1)
CREATE TABLE IF NOT EXISTS funnel_v (
  v TEXT NOT NULL,
  ev TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (v, ev)
);

-- ===== ab Version 7 (Tagespokal), gleicher Stand wie nach migrate-v7.sql =====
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

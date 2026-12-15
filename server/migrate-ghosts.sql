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

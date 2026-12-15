-- Trichter je Spielversion (ab 6.1)
CREATE TABLE IF NOT EXISTS funnel_v (
  v TEXT NOT NULL,
  ev TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (v, ev)
);

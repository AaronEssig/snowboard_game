-- Beispieldaten im Aufbau von 6.2.3 (ohne v7-Spalten), für test/v7.test.mjs (Modus migrated und legacy). Nur lokal.
INSERT INTO players (pid, pub, name, best_all, best_week, week, best_day, day, runs, last_ts, first_ts) VALUES
  ('g:legacyaaaa0001', 'a00000000001', 'Rider1001', 148170, 120000, '2029-12-31', 120000, '2030-01-01', 13, 1893495600000, 1893400000000),
  ('g:legacyaaaa0002', 'a00000000002', 'Rider1002', 131971, 90000, '2029-12-31', 90000, '2030-01-01', 15, 1893495700000, 1893400000000),
  ('cg:legacyuser3', 'a00000000003', 'OldAccount', 129655, 80000, '2029-12-31', 80000, '2030-01-01', 68, 1893495800000, 0),
  ('g:legacyaaaa0004', 'a00000000004', 'Rider1004', 104742, 70000, '2029-12-31', 70000, '2030-01-01', 21, 1893495900000, 1893400000000),
  ('g:legacyaaaa0005', 'a00000000005', 'Rider1005', 96935, 0, '2029-12-24', 50000, '2029-12-30', 39, 1893300000000, 1893300000000),
  ('g:legacyaaaa0006', 'a00000000006', 'Rider1006', 93171, 60000, '2029-12-31', 60000, '2030-01-01', 9, 1893496000000, 0);
INSERT INTO ghosts (course, pid, pub, name, score, ts, data) VALUES
  ('2030-01-01:1', 'g:legacyaaaa0001', 'a00000000001', 'Rider1001', 120000, 1893495600000, 'QUJDREVGR0hJSktMTU5PUFFSU1RVVldYWVphYmNkZWZnaGlqa2xtbm9wcXJzdHV2d3h5ejAxMjM0NTY3ODkrL0FCQ0RFRkdISUpLTE1OT1BRUlNUVVZXWFla');
INSERT INTO funnel (day, ev, n) VALUES ('2030-01-01', 'play', 12), ('2030-01-01', 'run1', 9);
INSERT INTO funnel_v (v, ev, n) VALUES ('6.2.3', 'play', 12), ('6.2.3', 'run1', 9);
INSERT INTO hourly (h, players, newp, subs, amount, best) VALUES (526000, 6, 2, 20, 400000, 120000);

# Shred Park v5.3.1: Update-Notes

## Für CrazyGames (Englisch, zum Einfügen)

**Falls 5.3 schon live ist, diesen Text nehmen:**

**Update: Smoother kicker jumps**

- Fixed: some kicker jumps were cut short and pulled you back to the ground, so a trick ended in a crash.
- Tricks started right at the lip of a kicker now work.

**Falls 5.3 noch NICHT live ist, diesen Text nehmen (5.3 + Fix zusammen):**

**Update: Daily crate and smoother jumps**

- Ride 5 runs a day to earn a free crate.
- Fixed: some kicker jumps were cut short and pulled you back to the ground.
- Tricks started right at the lip of a kicker now work.
- Fewer ad breaks in your first runs.

## Kurz auf Deutsch

- **Ursache "klebt beim Abheben am Boden":** Die Fahrphysik hat an der Schanzenkante die Neigung des Bodens aus Punkten vor **und hinter** der Kante gemittelt. Hinter der Kante fällt der Boden aber ab (Kante → Landung bzw. Gap). Dadurch wurde die Absprung-Geschwindigkeit nach unten geknickt, der Fahrer flog nur 0,1–0,3 s und wurde zurück auf den Boden gezogen. Mit Trick = Sturz ("Over-rotated"). Betroffen war etwa jeder 9. Kicker-Sprung (11 %), je nachdem, in welchem Moment man die Kante erreicht.
- **Fix:** An der Kante wird nur noch die Schanze selbst gemessen, und direkt hinter der Kante wird der Fahrer nicht mehr am Boden "festgehalten".
- **Wischen an der Kante:** Ein Trick-Wisch kurz vor dem Abheben (bis 0,6 s) wird jetzt gemerkt und in der Luft ausgeführt, statt einen kleinen Ollie auf der Schanze auszulösen. Auf dem Handy zählen seitliche Wischer auf der Schanze jetzt auch als Trick.
- **Getestet:** 2.400 Kicker-Sprünge auf 8 Strecken (auch Gaps und XXL-Schanzen), jeweils 16 verschiedene Zeitpunkte an der Kante: vorher 11 % zu kurz, jetzt 0 %, alle landen in der Landezone. Spiel-Bot mit Tricks (hoch/links/runter, je 10 Läufe): kein zu kurzer Sprung, kein Sturz.
- **Anti-Cheat:** Die Test-Schnittstelle (`window.__game`) ist im fertigen Spiel nicht mehr erreichbar.

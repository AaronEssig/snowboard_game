# Shred Park v6.2: Update-Notes

## Für CrazyGames (Englisch, zum Einfügen)

**Your progress on every device, always a next reward, and a smoother ride**

- Progress now saves to your CrazyGames account: flakes, boards, crates, levels and missions follow you to every device. Guest progress moves into your account when you log in.
- Always a next reward: the reward road goes on after run 10 (bonus flakes every 5 runs, a crate every 10). The result screen names everything a run paid and shows what comes next.
- Daily bonus button in the menu: claim it with one tap and see what waits tomorrow.
- Easier first run: the first kicker comes after a few seconds, hints appear one at a time, and run goals show up after your first combo.
- Fairer ride: a flip or spin started too late to finish is no longer started (it used to be a certain crash), arrow keys on the ramp count as a spin at take-off, the edge of the piste guides you back instead of sending you into the trees, and the landing boost is steady.
- Missions never get stuck: targets follow your own best scores, and a finished mission is replaced by a different one.
- Run goals always fit today's track: the grind goal now counts metres on one rail, and no goal asks for more air or a longer grind than today's kickers and rails give.
- The leaderboard opens on Today, where everyone rides the same track.
- Result screen: Space or Enter to ride again, a thumb still resting on the screen no longer presses a button, and everything fits on small phones in both orientations and in small browser windows.
- Ads: reward videos are marked with a video icon, nothing can be pressed while an ad loads or plays, and a video break never starts on its own. If a video starts late, the ride waits and you still get your reward.
- The ride pauses when you switch tabs or windows. P pauses on desktop.
- Fixes: gift crates could be lost, level rewards are paid exactly once (also after a quit run or a closed tab), a run restarted just before the finish line no longer counts, daily streak on clock-change days, Music and Ghosts switches are remembered, new players keep their best run, long sessions stay smooth, and all texts say "flakes".

## Kurz auf Deutsch

1. **Spielstand im CrazyGames-Konto:** Das Spiel nutzt jetzt das Data-Modul des SDK. Gäste speichern auf dem Gerät, angemeldete Spieler im Konto. Bestehende Spielstände wandern beim ersten Start mit; der alte Eintrag bleibt unverändert liegen. Anmelden mitten im Spiel überschreibt das Konto nicht, und ein Konto, mit dem nie gefahren wurde, gilt als leer (der Gast-Fortschritt zieht ein). Jeder Spielstand trägt eine Kennung: ein Konto-Stand bei der Plattform wird nie von einem fremden Stand des Geräts überschrieben, und auf dem Gerät wird kein Stand überschrieben (ein verdrängter bleibt unter seiner Kennung liegen). Wer sich mitten im Spiel anmeldet und vor dem nächsten Menü schließt, findet die Läufe danach beim nächsten Start im Konto. **Im Developer Portal muss Progress Save auf "Data Module" stehen.**
2. **Werbung nach den Regeln der Plattform:** Bildschirm gesperrt, solange eine Werbung angefragt ist oder läuft, und stumm, während sie läuft (so verlangt es die Plattform: stumm erst ab dem Start der Werbung); nie eine Werbepause beim automatischen Weiterfahren; hängt eine Anfrage, geht es nach 15 s weiter (startet das Video danach doch noch, hält die Fahrt an und die Belohnung wird nachgereicht); Video-Symbol auf "Double it" und "Claim x2"; Banner nur, wenn es ganz ins Bild passt.
3. **Gerät vom SDK:** Touch-Laptops und Chromebooks bekommen Tastatur-Hinweise und volle Grafik, Handys und Tablets die Wisch-Hinweise. Sichere Ränder (Notch) kommen vom SDK.
4. **Erster Lauf:** Start-Tor erklärt nur das Lenken, der erste Sprung kommt nach etwa 4 Sekunden, Ziele erscheinen erst nach der ersten Combo. Lauf 2 kündigt "2× XP" an.
5. **Ergebnis-Karte:** nennt jede Belohnung des Laufs (Station, Level, Golden Run), zeigt immer das nächste Ziel, "Ride again" mit "+10% flakes" statt "×1.1". Leertaste/Enter fahren weiter. Tippen zählt erst 0,45 s nach Erscheinen (ruhender Daumen). Passt auf 320×568, 360×640, 568×320, in die CrazyGames-Rahmen am Laptop (821×462, 1024×600), bei krummen Fenstergrößen (Anzeige auf 125 %) und in schmalen, niedrigen Fenstern mit Rang-Zeile (320×450). Die Leertaste gilt auch für einen mit Tab gewählten Knopf.
6. **Belohnungs-Straße geht weiter:** nach Lauf 10 jede 5. Abfahrt 5.000 Flocken, jede 10. eine Powder Crate, jede 30. eine Pro Crate.
7. **Tagesbonus sichtbar:** Knopf im Menü neben "New map in" ("Daily bonus: Claim", danach "Tomorrow: …"). Am ersten Tag: "Come back tomorrow: daily bonus". Leertaste und Enter holen ihn ab; eine noch gehaltene Taste (etwa vom "Menu"-Knopf der Karte) weder startet einen Lauf noch holt sie den Bonus ungesehen ab.
8. **Missionen hängen nicht mehr fest:** höchstens eine Könner-Mission gleichzeitig, Bestwert-Ziele gut 10 % über dem eigenen Rekord, "Go on fire" erst ab 10.000 Punkten Bestwert, nie dieselbe Mission direkt wieder. Alte Spielstände werden einmal angepasst (Fortschritt und Belohnung bleiben).
9. **Lauf-Ziele passen zur Tagesstrecke:** kein XXL- oder Halfpipe-Ziel, wenn die Strecke das nicht hat. Das Grind-Ziel zählt jetzt Meter auf einem Rail (8 bis 16 m) statt Sekunden: "Grind 2.2 s" war auf keiner Strecke zu schaffen, weil man auf dem Rail nicht bremsen kann. Das Flugzeit-Ziel verlangt nie mehr, als der größte Kicker des Tages mit dem Leih-Board hergibt (höchstens 2,1 s; bisher bis 2,6 s, an vielen Tagen unerreichbar). Tempo-Ziele liegen über dem Grundtempo des Boards; sie bleiben das leichte Ziel (die erste große Landung reicht).
10. **Fahrgefühl:** Dreh-Eingaben, die bis zur Landung nicht mehr fertig würden, werden nicht mehr angenommen (waren sichere Stürze; alles, was bisher noch gewertet wurde, zählt weiter), Pfeiltaste auf der Rampe zählt als Spin, Pistenrand führt zurück, Lande-Schub wächst nicht mehr über die Sitzung, klare Sturz-Texte, Pause bei Fensterwechsel, kein Rechtsklick-Menü.
11. **Bestenliste:** öffnet auf "Today" (früh am Tag mit fast leerer Liste auf "Week"). Eine Server-Anfrage weniger pro Lauf.
12. **Fehler behoben:** Geschenk-Kiste ging beim Doppelklick verloren; Level-Belohnungen werden genau einmal gezahlt, auch nach abgebrochenem Lauf oder geschlossenem Tab (neues Feld `lvlPaid` im Spielstand); ein Lauf, der kurz vor dem Ziel über Pause > Restart/Menu beendet wird, zählt nicht mehr; der Fahrer bleibt nach dem Ziel auch am Pistenrand stehen; Tages-Serie am Tag der Zeitumstellung; Music- und Ghosts-Schalter wurden vergessen; neue Spieler verloren beim Wiederkommen ihren Bestwert; Ghosts ließen Grafikspeicher wachsen; automatisches Weiterfahren ohne Spieler; Pause am Start-Tor.
13. **Texte:** überall "flakes", ehrlicher Golden-Run-Hinweis (doppelte Flocken, nicht doppelte Punkte), "Longer runs" etwa 7 s.
14. **Kleine Bildschirme:** Tagesbonus-Fenster passt auf flache Handys (568×320: beide Knöpfe nebeneinander), die Leiste oben im Menü passt von 320 bis 430 px Breite mit sechsstelligen Zahlen (ab einer Million stehen die Zahlen dort kurz, etwa 1.35M), das Logo liegt auf 568×320 nicht mehr auf den Zahlen, die Versionsnummer steht neben dem Banner statt darauf.

Server (Bestenliste, Ghosts, Statistik) und Streckenerzeugung sind unverändert; die Tagesstrecke und die Punktewertung bleiben gleich.

**Nach 6.2 nicht mehr auf 6.1.1 zurückgehen** (angemeldete Spieler speichern ab jetzt unter ihrem Kontonamen, das kennt die alte Fassung nicht). Fehler mit 6.2.1 beheben.

# Shred Park: Analyse und Plan für Version 7 (CrazyGames Basic Launch)

Stand: Donnerstag, 17.12.2026, abends. Live ist 6.2.2 (Commit `268d1f6`) seit 17.12. ~11:35. Am 17.12. wurde der Basic Launch neu gestartet [b: docs/crazygames/RELEASES.md:23]. Fertig, aber nicht live: 6.2.3 (Commit `53ef6f0`). main steht inzwischen auf `53ef6f0` = 6.2.3 (vorher `268d1f6` = 6.2.2) [b: git]. Für Version 7 gibt es noch keinen Code; der Plan in 6.4 baut v7.0 heute Abend und morgen auf `53ef6f0`.

**So ist das Dokument zu lesen**
- **[b: Quelle]** heißt belegt, **[v]** heißt vermutet. Rechnungen nennen, worauf sie beruhen: "[b, Rechnung: ...]", wenn alle Eingaben belegt sind, sonst "[v, Rechnung: ...]". Eine Marke im Kopf einer Tabellenspalte (z. B. "Aufwand [v]") gilt für jede Zahl dieser Spalte, außer eine Zelle ist eigens markiert.
- **Entwurfswerte** in Vorschlägen (z. B. "~1 s" in S3, die Stufen 12/15/20/25/30 in S8, Grenzen im Worker-Code, Abbruch-Schwellen wie "1 %") sind Festlegungen für neuen Code oder Regeln, keine Aussagen über Messungen; sie tragen darum keine Marke.
- **Code-Zeilen** ohne Zusatz beziehen sich auf 6.2.2 (`git show 268d1f6:<pfad>` zeigt die Datei in diesem Stand und ändert nichts). "@53ef6f0" heißt 6.2.3, seit dem 17.12. abends auch der Stand von main [b: git].
- **"CG-Doku"** heißt docs.crazygames.com, abgerufen am 17.12.2026 (Sitemap-Stand 07.12.2026). "Startseite" ist die Startseite dieser Doku.
- **Funnel** heißt der eigene Trichter des Spiels, Stand 17.12. 13:50, Zahlen vom Entwickler. Lauf 1 fertig je "play": 6.1.1 82 % von 323, 6.2 70 % von 169, 6.2.1 71 % von 63, 6.2.2 73 % von 49 [b: Entwickler].
- **Messdateien** liegen lokal und flüchtig im Arbeitsordner dieser Analyse, nicht im Repo (im Folgenden `scratch/`).
- Für dieses Dokument wurde im Repo nichts geändert und keine Anfrage an den Worker oder die Bestenliste geschickt.
- **Eine Annahme für alle Rechnungen** [v]: 50–60 % der Plays kommen von Desktop, **60 % der Besuche** vom Handy. Beides passt zusammen, weil auf dem Handy weniger Besuche zum Play werden (3.3).

---

## 1. Kurzfassung

1. **Stand.** Alte Werte (11.–16.12., 2.201 Plays, gemischte Versionen, meist 5.x): Desktop 11/20, Mobile 10/20 [b: Entwickler; RELEASES.md]. Nötig sind laut Portal 14/20 je Gerät; entschieden wird um den 25.12. [b: Entwickler]. Ein zweiter Neustart ist nicht möglich [b: CG-Doku Startseite, /faq].
2. **Ehrliche Einschätzung [v].** Desktop: 14 Punkte sind möglich, aber unwahrscheinlich (etwa 4 %, erwartet etwa 12; Rechnung in 6.3). Mobile: 14 Punkte sind in diesem Fenster praktisch nicht erreichbar (unter 1 %, erwartet etwa 11; Rechnung in 6.3). Es fehlen D1 +1,97 pp und Spielzeit +81 s [b, Rechnung: Tabelle "Ausgangslage" in Kapitel 3].
3. **Risiko D1 [v].** Die alte Basis hatte zum Teil Hinweise auf morgen und einen Bonus schon am ersten Tag (3.0). 6.2.2 hat beides nicht. Ihr D1 kann also unter dem alten Wert liegen.
4. **Hebel 1: Cover und Videos (CTR).** Gehen sofort live, brauchen keinen Code, berühren Lauf 1 nicht [b: /faq]. Es fehlen +0,62 pp (Desktop) und +0,28 pp (Mobile) [b, Rechnung: Tabelle "Ausgangslage" in Kapitel 3]. Bei ähnlichen erfolgreichen Spielen gibt es im Dezember ein Weihnachts- bzw. erneuertes Winter-Cover (Smash Karts, Snow Rider 3D), und drei von ihnen haben ein Hochkant-Video (3.5 d) [b]. Vor dem Hochladen der Entwürfe sind zwei Regel-Punkte offen: Die Videos beginnen noch nicht mit dem Cover, und Skizze C hat Namen als Text neben dem Titel (Kapitel 8) [b].
5. **Hebel 2: Ergebnis-Karte nach Lauf 1.** **v7.0 wird heute Abend und morgen gebaut und soll Fr 18.12. abends live gehen, aber nur, wenn jede Prüfung bestanden ist; sonst frühestens Sa 19.12. vormittags (6.4).** Inhalt: Countdown robust (S3), Fehler-Schutz (S4), dazu die Client-Messung Stufe 2, falls der Worker kommt. Drei Sprünge weg (S1) [b: out30_v623.json, 3.1] kommt nur hinein, wenn die Messung am Fr um 14 Uhr sauber ist; sonst kommt S1 später allein (Mo 21.12. oder nach dem 25.12.), nie im selben Release wie S2. Danach v7.1 (Sa 19.12.): Knöpfe auf Handys quer im Bild (S2). Dann v7.2 (So 20.12.): eine Morgen-Zeile mit einlösbarem, rein kosmetischem Versprechen (T1–T4). Lauf 1 bleibt in jeder Stufe Bild für Bild wie 6.2.3. Nichts davon macht das Spiel leichter.
6. **Hebel 3: Messung nach Gerät** (Kapitel 5), nur als Vorschlag: Der Entwickler entscheidet und deployt. Ohne sie bleibt offen, ob Mobile vor "Play Now" oder im Spiel verliert.
7. **Plan (6.4):** Do 17.12. abends Portal + Art, Handy hochkant für 6.2.3 prüfen, S3 und S4 bauen; Fr 18.12. Worker (falls gewünscht), vormittags 6.2.3 (liegt schon auf main, `53ef6f0`), tagsüber S1 übertragen und alles prüfen, abends v7.0, wenn jede Prüfung bestanden ist; Sa 19.12. v7.1; So 20.12. v7.2; Mo 21.12. höchstens ein optionaler Schritt; ab Di 22.12. kein Release. Große D1-Ideen danach auf einem Branch.

---

## 2. Wie CrazyGames misst

### 2.1 Ablauf und Bewertung

- **Neustart.** "Restart Basic Launch" geht einmal pro Spiel und nur in den ersten 7 Tagen. Danach zählen nur Daten nach dem Neustart [b: CG-Doku Startseite, /faq]. Er wurde am 17.12. genutzt [b: RELEASES.md:23].
- **Zeitraum.** Die Periode endet, wenn das Spiel mindestens 7 Tage live ist und mindestens 500 Plays hat. Ohne 500 Plays endet sie nach 21 Tagen [b: CG-Doku Startseite]. Frühestes Ende also etwa 24.12. [v: Uhrzeit des Neustarts unbekannt]. Ob das Portal nur einen Teil der Periode bewertet, ist nicht öffentlich. Es kennt die Felder `evaluationStart`/`evaluationEnd` [b, Dritte: GitHub-Repository "strike-zone", Pull Request #7, 26.11.2026].
- **Punkte.** Je Gerät gibt jeder Wert 1–5 Punkte: +1 für jede Schwelle, die **strikt überschritten** wird; mit CTR höchstens 20 (scoringVersion 3) [b, Dritte: strike-zone #7, Reverse Engineering, nicht von CG bestätigt]. Folge [v]: Genau 52,23 % Mobile-Conversion gäbe noch keinen 3. Punkt. Die CG-Doku selbst spricht von "meet or exceed benchmarks" [b: Startseite]. "14/20 je Gerät" steht nur im Portal des Entwicklers [b: Entwickler].
- **Der Maßstab ist relativ.** "These metrics will be benchmarked against other games on the platform" [b: Startseite]. Die Schwellen können sich also während der Periode verschieben [v]. Die Schwellen über dem nächsten Punkt und unter dem jetzigen sind unbekannt (Frage 3 in Kapitel 7).
- **Ausgang** [b: Startseite]:
  - Alle Werte erreicht: Einladung zum Full Launch.
  - "Some metrics meet benchmarks": eventuell Einladung, zu verbessern und eine weitere Basic-Launch-Periode zu beantragen.
  - "Most metrics fall below": kein Full Launch; neu einreichen nur als neues Spiel mit deutlichen Verbesserungen.
  - CG nennt "editorial, quality, and/or performance criteria" in der Definition "Full Launch" und entscheidet nach "sole discretion" (§9.1) [b: Developer Terms 20250818].
- **Updates** gehen im Basic Launch sofort live ("go live instantly") und werden automatisch freigegeben. Ihre Wirkung erscheint mit der täglichen Aktualisierung des Dashboards [b: /faq; /resources/basic-launch-metrics].
- **Werbung ist aus** [b: /requirements/ads, /faq; SDK-Text `scratch/sdkdl/sdk-v3.js` gibt für launchFlow "basic" "not allowed", nur als Text gelesen]. "Double it", die Gratis-Kiste und "Claim ×2" sind dann versteckt (game.ts:628, 1739-1740; ui/daily.ts:44) [b].
- **Richtwerte**, keine Grenzen:
  - 10+ min Spielzeit, D1 10–15 %, Conversion 80 %+ bei unter 10 s Ladezeit und unter 20 MB [b: basic-launch-metrics].
  - "Strong games are among the top 20% of games in Basic Launch in their category" [b: basic-launch-metrics]. Shred Park steht in der Kategorie Sports [b: docs/crazygames/ANLEITUNG.md:27].
  - Top-Driving-Spiele 8,7 min und D1 5,7 % [b: /resources/monetizing-driving]; Plattform-Mittel D1 6,7 % [b: /resources/monetizing-action]. Das sind andere Gruppen als die Kategorie Sports und nur zur Orientierung [v].

### 2.2 Die vier Werte

| Wert | So misst CG | Was das für uns heißt |
|---|---|---|
| **Spielzeit** | Zeit je Play. Ein Play beginnt, wenn das Laden endet (bei iframe-Spielen mit `onload`), und endet beim Verlassen der Seite oder nach 30 min Inaktivität. Ein anderer Tab oder ein anderes Fenster pausiert das Play; wer nur nicht tippt, zählt weiter. Neu laden beendet das Play und startet ein neues [b: /resources/data-dictionary] | Gezählt wird **Seitenzeit, nicht Fahrzeit**: Menü, Tor und Ergebnis-Karte zählen mit [v, folgt aus der Definition]. Der eigene Wert "t5" zählt nur Fahrzeit (funnel.ts:8-12, 70-78; game.ts:1489) und ist nicht vergleichbar [b]. Der Portal-Wert heißt `avgTimeOnPage` [b, Dritte: strike-zone #7] |
| **D1** | Anteil neuer Spieler, die **genau 1 Tag** nach dem ersten Play wieder spielen. Erkannt wird am Browser; angemeldete Spieler über Geräte hinweg [b: data-dictionary]. "Day 1 Retention naturally takes an extra day to appear" [b: basic-launch-metrics]; in Art-Experimenten etwa 2 Tage Verzug [b: /resources/artwork-experiments]. Eine Zeitzone nennt die Doku nicht [b: fehlt in data-dictionary] | Wirkt nur auf Kohorten ab dem Release. Der Grund für morgen muss **am ersten Tag** sichtbar sein. Inkognito und gelöschte Daten zählen als neue Spieler [b: data-dictionary]. Ob das Data-Modul an der Messung etwas ändert, sagt die Doku nicht; vermutlich nicht [v] |
| **Conversion** | Besuche der Spielseite mit einem Play von mindestens 1 Minute (Schritt 4 geteilt durch Schritt 1: visited, loading started, playing started, ≥ X min). Das Laden beginnt auf Desktop beim Öffnen der Seite, **auf dem Handy beim Tipp auf "Play Now"**. Ein abgebrochenes Laden zählt als Fehlschlag [b: data-dictionary] | Mobile hat einen Schritt vor jedem Spielcode. Minute 1 fällt bei fast allen in Lauf 1: Lauf 1 ist 1200 m lang (progress.ts:173-177) [b], die Fahrt dauert 63–77 s [b: analyse-v6.2.1.md:38-43; analyse-v6.2.3.md:45 @53ef6f0]. Karte und "Ride again" ändern die Conversion nicht [v, folgt aus der Definition] |
| **CTR** | Klicks geteilt durch sichtbare Thumbnail-Impressions auf ganz CG; jede sichtbare Anzeige zählt [b: data-dictionary]. Gewertet für Spiele, die am oder nach dem 23.11.2026 starten oder neu starten [b: Startseite] | Hängt nur an Cover, Video, Titel und Kategorie. Aus dem Spiel kommen nur die Szenen im Video |

### 2.3 Weitere Folgen

- **Neu laden zählt als Absturz** ("a player reloads the page") und als neues Play [b: data-dictionary]. Betroffen sind:
  - der Fehlertext "Could not load. Reload the page." (main.ts:18-22) [b];
  - ein eingefrorenes Spiel: Wirft `game.frame()` einen Fehler, ruft die Schleife `requestAnimationFrame` nie wieder auf; es gibt kein try/catch (main.ts:10-17) [b]. Wer dann neu lädt, erzeugt einen Absturz [b: data-dictionary];
  - Abmelden mitten im Spiel: "When a user logs out during gameplay, the entire web page is refreshed" [b: /requirements/account-integration]. Ob CG dieses Neuladen als Absturz zählt, ist offen [v].
- **Ein Code-Kommentar irrt.** progress.ts:174-175 nimmt an, CG zähle Conversion "erst ab 1 Minute reiner Fahrzeit". Laut Doku zählt die Seitenzeit ab `onload` [b]. Lauf 1 ist mehr als lang genug; nichts zu ändern.
- **gameplayStart/Stop gehen nicht in die vier Werte ein.** "KPI tracking is automatic. No SDK is needed for Basic Launch" [b: basic-launch-metrics]. Sie bestimmen die "first-load size/time" [b: /requirements/technical, /resources/getting-to-the-first-frame] und schalten eine Leistungs-Messung des SDK, die nur beim Spielen `analyticsTrackGamePerformance` sendet (Bilder/s, Hänger, Speicher) [b: SDK-Text]. Ob CG sie für "quality/performance criteria" nutzt, ist offen [v].
  - "Restart" im Pausenmenü (game.ts:240-244) ruft Start, Stopp und Start innerhalb von 1 s; die SDK-Drosselung (1 s je Methode) verwirft den letzten Start an die Seite. Die Leistungs-Messung ist nicht gedrosselt und geht nicht verloren [b: SDK-Text]. 6.2.3 behebt die Drosselung (ads.ts:48-49, 228-254 @53ef6f0) [b].
- **Noch nicht öffentlich geklärt:** ob Tablets als Mobile zählen (CG nennt 1080×607 als Tablet-Größe [b: /requirements/gameplay], Kohorten wie "tablet users" [b: data-dictionary]); welche Zeitzone D1 nutzt; welche Cover-Größe wo erscheint; ob Videos auf dem Handy von selbst laufen.

---

## 3. Je Wert und Gerät: Ursachen, Maßnahmen, Vorbilder

**Ausgangslage** [b: Zahlen vom Entwickler; Spalte "Abstand": b, Rechnung aus diesen Zahlen]

| Gerät | Wert | alt (Punkte) | nächster Punkt ab | Abstand |
|---|---|---|---|---|
| Desktop | Spielzeit | 6m07 (2) | 6m26 | +19 s (+5 %) |
| Desktop | D1 | 2,90 % (2) | 3,47 % | +0,57 pp |
| Desktop | Conversion | 74,6 % (4) | 76,4 % | +1,8 pp |
| Desktop | CTR | 1,94 % (3) | 2,56 % | +0,62 pp (+32 % relativ) |
| Mobile | Spielzeit | 5m18 (3) | 6m39 | +81 s (+25 %) |
| Mobile | D1 | 4,28 % (3) | 6,25 % | +1,97 pp (+46 % relativ) |
| Mobile | Conversion | 52,2 % (2) | 52,23 % | +0,03 pp |
| Mobile | CTR | 3,67 % (2) | 3,95 % | +0,28 pp (+7,6 % relativ) |

**Rauschen** [v, Rechnung: Standardfehler einer Quote aus den Werten oben und der Annahme vom Anfang]:
- Mobile-Conversion: etwa 1,2–1,7 pp (n = 880–1.780, je nachdem, ob Mobile-Plays oder daraus geschätzte Besuche der Nenner sind). Die +0,03 pp sind Zufall.
- Desktop-Conversion: etwa 1,2–1,3 pp (n = 1.100–1.320). +1,8 pp sind etwa 1,4 Standardfehler.
- Desktop-D1: etwa 0,56 pp (etwa 900 neue Desktop-Spieler). +0,57 pp sind etwa 1 Standardfehler.
- Mobile-D1: etwa 0,83 pp (etwa 600 neue Mobile-Spieler). +1,97 pp sind etwa 2,4 Standardfehler.

### 3.0 Woraus die alten Werte stammen

- **Gemischte Basis.** Von 11.–16.12. waren nacheinander live [b: RELEASES.md]: 4/5.x bis 15.12. vormittags (5.5 ab 14.12. ~22:25), 6.0 am 15.12. vormittags, 6.1/6.1.1 von 15.12. ~12:30 bis 16.12. ~15:25 (rund 27 h [b, Rechnung aus diesen Zeiten]), 6.2 ab 16.12. ~15:25.
  - Nach Stunden lief etwa drei Viertel der Zeit eine 4/5.x-Version [v, Rechnung: rund 105 von 144 h; Live-Zeiten vor 5.5 sind in RELEASES.md mit "?" vermerkt; Plays je Version unbekannt].
  - Die alten Punkte beschreiben also nicht 6.2.2. 6.2.2 spielt sich wie 6.1.1 [b: RELEASES.md:23], und 6.1.1 lief nur etwa einen Tag davon. Das gilt für alle vier Werte.
- **Hinweise auf morgen in der alten Basis** [b: git-Verlauf]:
  - 5.0–5.4.1: Der Tagesbonus war schon am ersten Tag abholbar. Erst 5.5 (`100a550`, 14.12.) verlangt `firstDay !== today` (heute game.ts:839).
  - 5.2–5.4.1 (ab `8122072`, 12.12.): "Tomorrow: Day N bonus …" bzw. "Daily bonus waiting in the menu", **einmal je Sitzung beim 3. Lauf der Sitzung**. 5.5 nahm das heraus (`100a550`).
  - 6.2 und 6.2.1: Karten-Zeile "Come back tomorrow: daily bonus and a new park", einmal je Sitzung ab Lauf 3 am ersten Tag. Sie kam mit `078c026` (15.12., nach dem Bau von 6.1.1); `8951010` nahm nur den Menü-Teil heraus, die Karten-Zeile blieb (Stand `4e6237c`, `4c75a5a`).
  - 6.0, 6.1, 6.1.1, 6.2.2 und 6.2.3: kein Hinweis auf morgen [b: git; update-v6.2.3.md:21 @53ef6f0].
- **Folge [v]:** D1-Kohorten 11.–14.12. und 16.12. hatten einen frühen Bonus oder einen Hinweis, 6.2.2 hat keins von beiden. Der D1-Wert von 6.2.2 kann darum **unter** 2,90 % (Desktop) bzw. 4,28 % (Mobile) fallen.

### 3.1 Spielzeit

**(a) Woran es liegt**

Für beide Geräte:
1. **Abgang nach Lauf 1 und 2.** "run2" heißt: zwei Läufe **beendet** (crossFinish, game.ts:1615-1622) [b].
   - Von denen, die Lauf 1 beenden, beenden 67 % auch Lauf 2 (6.1.1 und 6.2; 6.2.1: 65 %) [b: analyse-v6.2.3.md:20 @53ef6f0]. 6.2.2: etwa 75 % [b: Entwickler; Rechnung: run2 55 % und run1 73 % der Plays, 55 ÷ 73]. Das beruht auf nur etwa 36 Spielern mit Lauf 1 (73 % von 49) [b, Rechnung: 0,73 × 49].
   - Von Lauf 2 auf 3: 78 % (6.1.1), 72 % (6.2), 62 % (6.2.1) [b: analyse-v6.2.3.md:20 @53ef6f0].
   - Ob jemand an der Karte geht oder in Lauf 2, ist **nicht messbar**: Es gibt kein Ereignis "Lauf 2 gestartet" (worker.ts:45) [b].
2. **Die Karte hat genug Zug, ist aber schlecht bedienbar** [b: showRunEnd, game.ts:1641-1761].
   - Inhalt: "Only X to beat your best!" (1711), "Next run: …" (1714-1718), Rang-Pille (1721-1726), XP, Rookie, Golden, "Today k/5", Serie, Countdown "Ride again".
   - **Drei Sprünge** der Knöpfe nach dem Erscheinen [b: `scratch/t/out30_v623.json`]. Gemessen auf einem Build von 6.2.3 vor dem finalen Commit; die Karte nach Lauf 1 ist dort wie in 6.2.2. Lokaler Server, Bestenliste simuliert mit 300 ms Antwortzeit, "Double it" sichtbar:
     - nach etwa 100 ms um 20–33 px in allen 16 Ansichten (dazu 3–10 px bei 150 ms) [b: out30_v623.json]; Ursache nicht geklärt [v];
     - wenn die Rang-Pille kommt, um 33–43 px, nur hochkant bzw. 1366×768 mit erreichbarer Bestenliste. Lokal nach etwa 350 ms [b: out30_v623.json]; im Betrieb hängt es vom Netz ab, weil die Pille erst nach `lb.submit` und `lb.view` kommt (game.ts:1721-1726) [b Code, v Zeit im Betrieb];
     - nach etwa 1100 ms, wenn die Level-Zeile kommt, um 26–37 px (showXp, game.ts:1838-1853) [b: out30_v623.json; Code].
     - Nach der 0,45-s-Sperre aus 6.2.3 bewegt sich "Ride again" noch um 19–39 px [b: out30_v623.json, `againMovedAfterGuard`]. Ein Tipp kann also danebengehen [v].
   - **Knöpfe außerhalb des Bildes bei ≤ 520 px Höhe** (`@media (max-height:520px)`, style.css:942) [b]:
     - Mit "Double it" [b: out30_v623.json]: 568×320 "Ride again" 336–386 und "Menu" 395–435, beide ganz unter dem Bildrand; 667×375 "Ride again" 336–386 (abgeschnitten), "Menu" 395–435 (ganz darunter); 844×390 "Menu" 395–435 (darunter); Desktop-Iframe 821×462 "Menu" 439–479 (abgeschnitten).
     - Ohne "Double it", wie im Basic Launch [b: `scratch/t/out30_v623_probe.json`]: 568×320 "Ride again" 278–328 (8 px abgeschnitten), "Menu" 337–377 (ganz darunter). **Auf kleinen Handys quer (568×320) ragen also beide Knöpfe unter den Bildrand.** Gemessen ist ohne "Double it" nur diese Größe.
     - Ohne "Double it" vermutlich [v, Rechnung: −58 px wie bei 568×320, gleiche Lage der Knöpfe mit "Double it"]: 667×375 "Menu" 337–377, also 2 px abgeschnitten; 844×390 beide im Bild; 821×462 "Menu" etwa 381–421, im Bild. Auf größeren Handys quer und auf Desktop ist das Problem im Basic Launch also vermutlich klein.
     - Spalte 2 der Karte: Bei ≤ 520 px steht dort die Rang-Pille, wenn die Tagesliste antwortet (style.css:1162). Sonst bleibt sie leer, weil die Ziel-Liste auf der Karte geleert wird (game.ts:1738; style.css:1001) [b].
   - **Der Countdown bricht leicht ab** [b]:
     - jede Berührung der Karte außer auf "Ride again" (game.ts:252-254), also auch ein Scroll-Versuch;
     - jede Taste außer R, Enter und Leertaste, auch Wiederhol-Ereignisse gehaltener Tasten, weil `e.repeat` nicht geprüft wird (game.ts:292; ebenso @53ef6f0).
     - Folge [v]: Gerade wo die Knöpfe aus dem Bild ragen und man scrollen muss, endet das automatische Weiterfahren.
   - **Vorbehalt:** 6.2 änderte die Karte schon für kleine Bildschirme (und machte sie zugleich länger), und Lauf 2 nach Lauf 1 blieb bei 67 % [b: RELEASES.md; analyse-v6.2.3.md:20 @53ef6f0]. Ein Effekt ist **nicht belegt** [v].
3. **Das Menü sieht ein neuer Spieler kaum.** Der erste Start geht direkt ans Tor (game.ts:497-499). Danach startet "Ride again" nach 6 s von selbst (game.ts:52, 1528-1534) [b]. Ins Menü kommt man nur über "Menu" auf der Karte (game.ts:255-258) oder über das Pausenmenü (game.ts:245-249) [b]. Langfristige Ziele (Kisten, Boards, "Longer runs", Missionen) stehen nur im Menü (ui/menu.ts:263-400) [b]. Nach Lauf 10 endet die Rookie Road (progress.ts:183-189) [b].
4. **Einfrieren und Abstürze** [b: main.ts:10-17].
   - Ein Fehler in `game.frame()` hält das Spiel für immer an (siehe 2.3).
   - Es gibt keinen eigenen Handler für `webglcontextlost`.
   - Ghosts geben ihre Geometrie nicht frei (ghosts.ts:217-222); 6.2.3 behebt das [b: update-v6.2.3.md, Punkt 10 @53ef6f0].
   - Gemeldet sind je 0,52 % Absturz beim Laden und im Spiel [b: Entwickler].
5. **Zeitlupe auf langsamen Geräten.** Ein Bild darf höchstens 0,05 s Spielzeit vorrücken (main.ts:11; game.ts:1385). Unter 20 Bildern/s läuft das Spiel also langsamer als die Uhr, auf jedem Gerät [b].
   - In Software-Grafik (SwiftShader) dauerte Lauf 1 in Echtzeit: PC 193–226 s bei 6,6–7,1 Bildern/s, in 6.1.1, 6.2.1 und 6.2.2 gleich; mit 6.2.2 Handy hochkant 72,9–119,8 s bei 13–19 Bildern/s, quer 92,7–100 s bei 12–14 Bildern/s [b: `scratch/b/rt1.jsonl`].
   - Die Grafikstufe sinkt auf Desktop höchstens zweimal (2 → 1 → 0), auf Touch einmal (1 → 0), und sie wird nicht gespeichert (game.ts:1884-1903) [b].
   - SwiftShader ist kein echtes Gerät; wie viele Spieler so langsam sind, ist unbekannt [v].
6. **Pause zwischen zwei Läufen.** Ohne Eingabe etwa 0,8 + 6 + 0,38 ≈ 7,2 s (game.ts:1526, 52, 1002) [b]. Diese Zeit zählt bei CG als Spielzeit [v, folgt aus der Definition]. Sie zu kürzen, bringt direkt keine Zeit.
7. **AFK.** Nach einem Tipp fährt das Spiel mit Spurhilfe (game.ts:1419) und automatischem "Ride again" endlos weiter [b]. CG zählt Zeit ohne Eingabe bis zu 30 min Inaktivität [b: data-dictionary]. Das bleibt wie 6.1.1 und wird nicht ausgebaut.

Nur Desktop:
- Tastatur. Fokusverlust setzt nur die Eingabe zurück (input.ts:68) [b]. Ein anderes Fenster pausiert das CG-Play [b: data-dictionary].
- **Iframe-Fokus [v].** Das Tor wartet auf `pointerdown` oder `keydown` (game.ts:563-579). Ob eine Taste im CG-Iframe ohne vorherigen Klick ankommt, ist ungeprüft.
- Ohne Vollbild nennt CG vier Iframe-Größen: 907×510, 1216×684, 1077×606 und 821×462 [b: /requirements/gameplay]. Zwei davon (907×510, 821×462) liegen unter 520 px Höhe und bekommen das Karten-Layout für Handys quer (style.css:942) [b]. 907×510 ist nicht gemessen [v].
- **Schwache PCs und Chromebooks:** siehe Zeitlupe. CG schaltet ChromeOS ab, wenn ein Spiel mit 4 GB RAM nicht flüssig läuft, und Safari, wenn es dort schlecht läuft [b: /requirements/technical].

Nur Mobile:
- **Karte quer:** auf 568×320 ragen beide Knöpfe unter den Bildrand [b: out30_v623_probe.json], auf 667×375 vermutlich nur "Menu" um 2 px [v, Rechnung siehe oben].
- **Hochkant:** Das Sichtfeld in der Breite beträgt bei 390×844 etwa 30–40° gegen 103–120° bei 844×390 [b, Rechnung: senkrechtes Sichtfeld 60–77° aus camera.ts:102, 154-156, umgerechnet mit dem Seitenverhältnis]. Der Lauf wirkt dadurch leerer [v].
- **iPhone vermutlich stumm** [b Code, v Wirkung].
  - Die Ton-Freigabe hört auf `pointerdown` und `keydown` am Fenster (game.ts:287-289). Das Tor ruft sie beim ersten Tipp auf (game.ts:573), ebenfalls aus `pointerdown` [b].
  - Für Touch zählt laut MDN "User activation" erst `pointerup` oder `touchend` als Nutzer-Aktivierung, nicht `pointerdown` [b: developer.mozilla.org, 17.12.2026]. Ein `click` folgt danach und liegt noch in dieser Aktivierung [v]. CG verlangt `resume()` in `touchend` oder `click` [b: /requirements/technical].
  - Eine Freigabe in einem `click` gibt es nur über den Play-Knopf im Menü (ui/menu.ts:162-165 → game.ts:893-895) [b]. "Ride again" startet den Lauf erst 380 ms nach dem Tipp (game.ts:1002), das automatische Weiterfahren ohne Tipp [b].
  - Folge [v]: Lauf 1 ist auf dem iPhone stumm, und für die meisten neuen Spieler bleibt es die ganze Sitzung so, bis sie einmal "Play" im Menü drücken. Auf echten Geräten nicht getestet.
- **Musik:** Beim ersten Tipp lädt `primeMusic` zwei MP3-Dateien mit zusammen etwa 3,4 MB (2,11 + 1,24 MB), also mitten in Lauf 1 [b: audio.ts:71-85; Build `scratch/dist622`]. Was das auf echten Handys kostet, ist unbekannt [v].
- **Tablets:** Größe 1080×607 [b: /requirements/gameplay]. Ob CG sie als Mobile zählt, ist offen [v].
- **Rand-Gesten** des Systems können das Spiel verlassen [v].

**Modell** [v; Annahmen: Wer Lauf 2 beendet, fährt im Mittel etwa 5,7 Läufe; ein Lauf mit Karte dauert etwa 67 s]: +1 pp Spieler mit Lauf 2 bringt etwa +3 bis +4 s Durchschnitt.
- Desktop: +19 s entsprechen etwa 5–6 pp über die ganze Periode [v, Rechnung: 19 s ÷ 3–4 s]. Wirkt v7.0 erst ab Fr 18.12. abends (etwa 5,7 von 7 Tagen, 6.2), braucht es an diesen Tagen etwa 6–8 pp [v, Rechnung: 19 s ÷ 3–4 s × 7/5,7]. (Mit dem früheren Termin Sa 19.12., etwa 5 von 7 Tagen, wären es etwa 7–9 pp gewesen [v, Rechnung: × 7/5].)
- Mobile: +81 s entsprechen etwa 20–27 pp [v, Rechnung: 81 s ÷ 3–4 s], mit derselben Verdünnung etwa 25–33 pp [v, Rechnung: × 7/5,7]. Über die Karte allein ist das unrealistisch.

**(b) Maßnahmen**

| # | Maßnahme | Gerät | Erwartete Wirkung [v] | Risiko Lauf 1 | Aufwand [v, außer markiert] | Leichter? |
|---|---|---|---|---|---|---|
| S1 | **Karte ohne Sprünge:** Platz für Rang-Pille und Level-Zeile von Anfang an reservieren, nur einblenden; Ursache des 100-ms-Sprungs finden. Grundlage ist der Stash "6.2.4 WIP: reserved level-up and rank rows" (`82829fd`; game.ts +46/−13, style.css +6) [b: git stash list/show]. Er sitzt auf `355caa2` (6.2.3 vor dem finalen Stand), und `53ef6f0` ist nicht in seiner Vorgeschichte [b: git]. Er muss **von Hand auf `53ef6f0` übertragen** werden, ohne die dort entfernte Zeile "Daily bonus tomorrow!" zurückzubringen, und dann neu gemessen werden. Die Messung `scratch/t/out30_v624a.json` ist abgebrochen [b] | D+M | weniger Fehlgriffe; klein bis mittel auf Lauf 2 nach Lauf 1 | 0: Lauf 1 unverändert, die Karte kommt danach | S (½ Tag + Messung) [v] | nein |
| S2 | **Kompakte Karte ≤ 520 px:** Knopfreihe immer im Bild; Spalte 2 auch ohne Rang nutzen (knapp verpasst, XP). Allein, nicht im Paket wie 6.2 | M quer (D kaum) | mittel auf Handys quer, klein auf Desktop | 0 | S–M (1 Tag) [v] | nein |
| S3 | **Countdown robust:** `e.repeat` ignorieren; Fahrtasten in der ersten ~1 s nicht als "anhalten" werten; Scroll-Geste bricht nicht ab; kleiner Hinweis "R" auf Desktop | D (+M) | mehr Läufe in Folge, klein | 0 (verhindert nur den Abbruch) | XS | nein |
| S4 | **Fehler-Schutz:** try/catch um `game.frame` mit einmaligem Ereignis "err", die Schleife läuft weiter; bei `webglcontextlost` Pause, nach `restored` die Pause-Karte | D+M | weniger eingefrorene Sitzungen (Teil der 0,52 % [b: Entwickler]) | 0 ohne Fehler (gleiche Bilder) | S | nein |
| S5 | **6.2.3 live:** Ghost-Speicher, 0,45-s-Sperre, "No 3D"/"Error" statt endlos "Loading…", im Lauf 1 kein Data-Modul | D+M | klein; 0 statt 12–24 Data-Modul-Aufrufe in Lauf 1 [b: analyse-v6.2.3.md:51 @53ef6f0] | niedrig: Bild für Bild geprüft auf PC ruhig, PC Tutorial und Handy quer, **nicht hochkant** [b: update-v6.2.3.md:50 @53ef6f0] | fertig | nein |
| S6 | Grafikstufe speichern, weitere Stufen ab Lauf 2 | M | flüssiger ab Lauf 2 | 0 für Lauf 1 | S–M | **nur mit ausdrücklicher Entscheidung des Entwicklers, nicht empfohlen:** weniger Zeitlupe macht das Spiel für Betroffene schneller und schwerer, also eine Änderung der Schwierigkeit |
| S7 | **iOS-Ton ab Lauf 2:** Freigabe zusätzlich bei `touchend`/`click` und `navigator.audioSession.type = 'ambient'`, beides erst nach dem ersten beendeten Lauf (`save.runs ≥ 1`); auf iOS leiser mischen, weil `volume` dort nicht wirkt [b: WebKit-Bug 176045] | M (iOS) | Spielzeit und D1 auf iOS | 0 (Lauf 1 bleibt stumm wie 6.1.1) | M, echtes iPhone nötig | nein |
| S8 | Rookie Road nach Lauf 10 (12/15/20/25/30), **nur kosmetisch**; Läufe ohne Eingabe zählen nicht (`roadIdle`, save.ts:59-62) | D+M | mehr Spieler mit 10+ Läufen | 0 | S–M | **nein**, solange nur Kosmetik. Mit Flakes wäre es leichter, weil teurere Boards schneller sind (config.ts:15-22) [b] |
| S9 | Rivale knapp über dem eigenen Rekord (Ghost-Bänder am Server, siehe 4.2) | D+M | mittel | 0 (Ghosts in Lauf 1 aus, game.ts:1433) | M (5–7 Tage [b: docs/ideen-20.md:39, Idee 2]) | nein |

Nicht empfohlen: AUTO_AGAIN kürzen (4.2), AFK begrenzen, Tutorial kürzen, Revives, Upgrades, Booster.

**(c) Was andere tun**
- **Ähnliche CrazyGames-Spiele** (Snow Rider 3D, Moto X3M, Drift Boss, PolyTrack, Smash Karts): Belohnungstakt und was Shred Park davon übernimmt, in **3.5 (a)**.
- **Ständig handeln, kurze Schleifen.** Poki: "games where the player can constantly perform an action outperform games with waiting and downtime"; Schleifen von etwa 3 min wirken am besten [b: developers.poki.com/guide/engagement, 17.12.2026]. Drive Mad: "quick restarts make it easy to try again" [b: poki.com/blog/game-intelligence-car-games, 29.09.2026]. Shred Park hat das schon (6-s-Countdown, game.ts:52) [b].
- **Kurze Belohnungstakte.** Smash Karts: "Each public match you play will give you XP"; Level-ups bringen Münzen, Hüte, Räder, Figuren [b: crazygames.com/game/smash-karts, 17.12.2026]. Moto X3M: Sterne für schnelle Zeiten schalten neue Motorräder frei [b: crazygames.com/game/moto-x3m, 17.12.2026]. Alto's Adventure: drei Aufgaben je Level [b: sixcolors.com, 2018, abgerufen 17.12.2026].
- **Erfolg ohne tiefe Meta-Schicht ist möglich.** Snow Rider 3D: Schlitten zum Freischalten über Geschenke, keine Werte-Upgrades; 8,1 bei 87.513 Stimmen (Seitendaten `ratingCount`); Tags u. a. Arcade, Speed und Christmas [b: crazygames.com/game/snow-rider-3d, 17.12.2026]. Fingersoft: Tiefe Meta-Schichten wirken im Web schlechter [b: defold.com, Interview vom 12.03.2026].
- **Zielgradient.** In einer Studie zu Stempelkarten wurde eine Karte mit 2 vorgefüllten Stempeln schneller voll (Columbia Business School, 2006) [v: Quelle nicht erneut geprüft]. Übertragbar wäre eine vorgefüllte XP-Leiste nach Lauf 1 [v].
- **Richtwerte.** "Games that succeed on Poki average 5+ minutes" [b: developers.poki.com/guide/player-fit-test]; Smash Karts auf Poki 573 s je Play [b: Poki-Blog, 29.09.2026].

### 3.2 D1-Rückkehr

**(a) Woran es liegt**

Für beide Geräte:
1. **Am ersten Tag nennt das Spiel keinen Grund für morgen** [b].
   - Den Tagesbonus gibt es frühestens am 2. Spieltag, nur nach einem beendeten Lauf, nur im Menü (game.ts:835-844, Bedingung 839).
   - "Come back every day for bigger rewards" steht nur im Bonus-Fenster selbst (ui/daily.ts:33).
   - "New map in:" steht nur im Menü, und das sieht ein neuer Spieler kaum (3.1).
   - Frühere Versionen hatten Hinweise; siehe 3.0.
2. **Am Tag 2 ist der Bonus schwer zu finden** [b Mechanik, v Häufigkeit]. Ein Rückkehrer sieht zuerst das Menü (game.ts:499). Der Bonus kommt aber erst nach einem beendeten Lauf an diesem Tag und nur im Menü (game.ts:839), und das automatische "Ride again" überspringt das Menü. **Ein Versprechen "Tomorrow: …" wäre heute kaum einlösbar.**
3. **Nichts Persönliches wartet morgen:** kein Endplatz, kein Pokal, kein Rivale. Dafür braucht es die Server-Ideen 1, 2 und 5 [b: docs/ideen-20.md:38-42].
4. **Die Gratis-Kiste mit Timer hängt an Werbung** und ist im Basic Launch versteckt (game.ts:605-642, 628) [b].
5. **Verschiedene Tagesgrenzen** [b]. Strecke und Bestenliste wechseln nach UTC (leaderboard.ts:38-40), Bonus und Tagesziel nach Ortszeit (progress.ts:148-151). Der eigene "back" zählt lokale Tage (funnel.ts:24-27, 53-58), der Worker UTC-Tage (worker.ts:70-72). Für CG-D1 ist keine Zeitzone angegeben. Ein Text über "morgen" muss für alle Fälle stimmen.
6. **Erkennung.** CG erkennt Spieler am Browser, angemeldete über Geräte hinweg [b: data-dictionary]. Das Data-Modul ist für Gäste nur localStorage [b: /sdk/data]. Die Wirkung auf D1 ist klein, außer bei vielen angemeldeten Spielern [v; Anteil unbekannt].
7. **Fehler halten Spieler fern.** "Polish everything: Bugs and rough edges are major reasons players don't return." [b: basic-launch-metrics]. S4 und 6.2.3 helfen also auch D1 [v].

Unterschied der Geräte: Desktop-D1 (2,90 %) liegt unter Mobile (4,28 %) [b]. Die Ursache ist unbekannt [v: geteilte Schul-PCs, Inkognito-Modus, gelöschte Daten]. **Eigene Desktop-Hebel gibt es kaum** [v]: T1–T4 wirken auf beiden Geräten gleich, und gerade Desktop-D1 ist der nahe Punkt.

Nur Desktop (alle Punkte vermutet; der Code ist für beide Geräte gleich):
- **Geteilte Schul-PCs und verwaltete Profile [v].** CG erkennt Spieler am Browser; gelöschte Daten zählen als neuer Spieler [b: data-dictionary]. Wird ein Schul-Profil beim Abmelden geleert, kommt ein Rückkehrer als neuer Spieler an und senkt D1 doppelt: Er fehlt als Rückkehrer und zählt als weiterer Neuer [v]. Wie viele Desktop-Spieler das betrifft, ist unbekannt [v].
- **Inkognito- und Gast-Fenster [v].** Jeder Besuch zählt als neuer Spieler [b: data-dictionary] und kann nie als D1 zurückkehren. Der Anteil ist unbekannt [v].
- **Chromebooks [v].** Schul-Chromebooks laufen oft mit Gastmodus oder gelöschten Daten (wie oben) [v]. Dazu kommt die Zeitlupe auf schwachen Geräten (3.1, Punkt 5; Code-Grenze 0,05 s je Bild, main.ts:11) [b Code, v Anteil]. CG schaltet ChromeOS ab, wenn ein Spiel mit 4 GB RAM nicht flüssig läuft [b: /requirements/technical].
- **Wochentag und Ferien [v].** D1 heißt genau 1 Tag nach dem ersten Play (2.2) [b: data-dictionary]. Wer freitags am Schul-PC anfängt, sitzt samstags vermutlich nicht dort [v]. In vielen Ländern beginnen ab etwa 19.12. die Weihnachtsferien [v]; dann ändert sich das Desktop-Publikum, und Vorher-nachher-Vergleiche werden unsauber (6.2).
- Die Karte im Desktop-Iframe ist im Basic Launch vermutlich im Bild (3.1, ohne "Double it") [v]. Sie erklärt den Abstand zu Mobile also kaum [v].

Nur Mobile:
- **iPhone vermutlich stumm** [b Code, v Wirkung]. Die Ton-Freigabe hört nur auf `pointerdown` und `keydown` am Fenster (game.ts:287-289; @53ef6f0: 309-311), und das Tor gibt aus `pointerdown` frei (game.ts:573; @53ef6f0: 613) [b]. Für Touch zählt erst `pointerup`/`touchend` als Nutzer-Aktivierung; CG verlangt `resume()` in `touchend` oder `click` (3.1) [b: MDN; /requirements/technical]. Folge [v]: Die erste Sitzung bleibt auf dem iPhone meist stumm, bis jemand im Menü "Play" drückt. Ein stummes Spiel hinterlässt einen schwächeren Eindruck und gibt weniger Grund, morgen wiederzukommen [v]. Wie stark das D1 drückt, ist unbekannt [v]. S7 behebt es erst ab Lauf 2 (Lauf 1 bleibt wie 6.1.1) und braucht ein echtes iPhone; darum nicht in v7.0.
- **Knöpfe außerhalb des Bildes quer** [b Code und Messung, v Wirkung]. Bei ≤ 520 px Höhe gilt das Handy-quer-Layout (`@media (max-height: 520px)`, style.css:942; @53ef6f0 gleich) [b]. Auf 568×320 ragen "Ride again" und "Menu" unter den Bildrand [b: out30_v623_probe.json]. Folge [v]: Auf kleinen Handys quer beenden weniger Spieler 2 Läufe. Genau 2 beendete Läufe braucht T1 (Morgen-Zeile ab dem 2. beendeten Lauf, 3.2 b); wer sie nicht erreicht, sieht den Grund für morgen nie. Darum kommt S2 (v7.1) vor T1 (v7.2).
- **Rand-Gesten** [b Code, v Wirkung]. Das Spiel sperrt Scrollen und Überziehen der Seite (`touch-action: none`, `overscroll-behavior: none` für `html, body`, style.css:34-35) [b]. System-Gesten vom Bildrand (Zurück-Wischen, App-Wechsel) kann eine Webseite nicht sperren [v]. Wer so aus Versehen die Seite verlässt, beendet das Play mitten im Lauf [v: Häufigkeit unbekannt]. Auf D1 wirkt das nur über einen schlechteren ersten Eindruck [v].
- **Persönliches Gerät [v].** Ein Handy gehört meist einer Person, Inkognito und gelöschte Daten sind seltener. Das passt dazu, dass Mobile-D1 höher liegt [v].
- **Abstand.** Mobile braucht +1,97 pp, etwa 2,4 Standardfehler [b, Rechnung; Standardfehler v, siehe "Rauschen"]. Mit T1–T3 allein ist das kaum erreichbar (6.3) [v].

**So prüft die Messung das** (Kapitel 5, nur Vorschlag; braucht Worker Stufe 1 und für `funnel_ret` den Client aus Stufe 2, also v7.0):
- **D1-Näherung je Gerät und OS:** Abfrage D in 5.4, zusätzlich nach `os` gruppiert. Erwartung, wenn die Vermutungen stimmen [v]:
  - iPhone stumm: `dev = m, os = ios` deutlich unter `dev = m, os = and`.
  - Schul-PCs und Chromebooks: `os = cros` deutlich unter `win` und `mac`; Kohorten vom Freitag (`c` = 18.12.) unter denen der anderen Wochentage.
- **2 beendete Läufe je Gerät:** run2/run1 aus Abfrage A und `go2` aus Abfrage C, je `dev`. Liegt Mobile deutlich unter Desktop, spricht das für die Karte quer [v]. Hochkant und quer trennt die Messung nicht (die Ausrichtung als Feld steht in 5.3 unter "nur nach ausdrücklicher Entscheidung").
- **Grenzen** [v]: Im Zähler (`back` mit `dd = 1`) fehlen Geräte ohne gespeicherte Daten, im Nenner (`open`) nicht. Das bildet Inkognito und gelöschte Daten zwar nach, trennt sie aber nicht von anderen Gründen. Bis zum 25.12. sind nur große Unterschiede (≥ 2–3 pp) sichtbar (5.5).

**(b) Maßnahmen**

| # | Maßnahme | Gerät | Erwartete Wirkung [v] | Risiko Lauf 1 | Aufwand [v, außer markiert] | Leichter? |
|---|---|---|---|---|---|---|
| T1 | **Morgen-Zeile** auf jeder Karte am ersten Tag ab dem 2. beendeten Lauf: synchron, eine Zeile, z. B. "Tomorrow: <b>free Powder Crate</b> + new map". Vorrang gegen "Only X to beat your best!" festlegen. Erst nach S2, sonst wird die Karte quer noch höher (der 6.2-Text schob "Menu" aus dem Bild [b: analyse-v6.2.3.md:79 @53ef6f0]) | D+M | erreicht etwa 55 % der neuen Spieler (Anteil mit 2 beendeten Läufen [b: Funnel 6.1.1 und 6.2.2]); D1 klein bis mittel | 0 (ab Lauf 2) | XS | nein |
| T2 | **Versprechen konkret machen:** In DAILY = [600, 1200, c_basic, 2500, c_basic, 4000, c_pro] (progress.ts:137-145) die Stufen 1 und 3 tauschen. Die erste Abholung ist dann die Powder Crate (`c_basic`, Kosmetik) | D+M | stärkt T1 | 0 | XS | **nein:** Die Summe über die Reihe bleibt gleich, und bis zu jedem Tag gibt es im Mittel gleich viele oder weniger Flakes. Selbst wenn der Skin aus der Kiste doppelt ist, erstattet sie im Mittel nur etwa 482 Flakes, weniger als 600 [b, Rechnung: Gewichte der Powder Crate config.ts:115, Erstattung config.ts:128, game.ts:743]. Selten (doppelter seltener Skin) kann es im Einzelfall mehr sein |
| T3 | **Erste Abholung auf der Karte, nur kosmetisch:** nur die allererste Tagesbonus-Abholung eines Spielers (frühestens Tag 2, `dailyDay` noch leer), beim ersten beendeten Lauf des Tages als Belohnungs-Zeile. Mit T2 ist das die Powder Crate; **nur zusammen mit T2**, denn ohne T2 wäre Stufe 1 600 Flakes. Die Abholung sperrt den Bonus für diesen Tag (`dailyDay` = heute), startet aber **keine Serie** (`dailyStreak` bleibt 0). Doppelte werden gegen einen noch fehlenden Skin getauscht, nicht gegen Flakes. Alle weiteren Abholungen bleiben wie heute im Menü | D+M | macht das Versprechen von T1 einlösbar; D1 selbst kaum | 0 | S | **nein:** Über die Karte gibt es keine Flakes. Am Folgetag beginnt die Serie bei Stufe 1, wie ohne Abholung; wer sonst schon am Tag 2 im Menü abgeholt hätte, bekommt jede Flake-Stufe einen Tag später [b, Rechnung: Serie aus `dailyDay` und `dailyStreak`, progress.ts:153-162]. Bitte bestätigen (Frage 12) |
| T4 | **Rang-Pille als Tagesliste kennzeichnen:** "Today #N · final at 00:00 UTC" bzw. "new map in Xh"; Bestenliste öffnet auf "Today" (ui/lbpanel.ts:8 steht auf `'all'`) | D+M | klein | 0 | XS | nein |
| T5 | Login-Hinweis für Gäste ab Lauf 3: klein, nicht der Hauptknopf, nie automatisch [b Regeln: /requirements/account-integration] | D+M | klein | 0 | S | nein |
| T6 | Tagespokal (4.1) | D+M | mittel bis hoch | 0 | M–L (5–8 Tage [b: docs/ideen-20.md:38, Idee 1]) | nein |
| T7 | Rivale des Tages (4.2) | D+M | mittel | 0 | M (5–7 Tage [b: docs/ideen-20.md:39, Idee 2]) | nein |
| T8 | Regel des Tages mit Vorschau (4.1) | D+M | mittel | 0, wenn in Lauf 1 aus | M (3–6 Tage [b: docs/ideen-20.md:40, Idee 3]) | **nein**, wenn die Regel nur die Wertung ändert, nicht Physik oder Schwierigkeit |
| T9 | Serienschutz für einen verpassten Tag (Idee 4) | D+M | D2–D7, **nicht D1** | 0 | S (2–3 Tage [b: docs/ideen-20.md:41, Idee 4]) | nein |
| T10 | CG-Plattform-Bestenliste (nur auf Einladung [b: /sdk/leaderboards]) | D+M | unbekannt | 0 | S–M plus Einladung | nein |

Für v7.2 im Fenster (So 20.12., nach S2 in v7.1): T1–T4, T5 optional. T6–T10 kommen danach.

**(c) Was andere tun**
- **Ähnliche CrazyGames-Spiele** (Drift Boss, Smash Karts, Snow Rider 3D, PolyTrack, Moto X3M): Tages-Haken, Saison-Inhalte, gespeicherter Fortschritt und was Shred Park davon übernimmt, in **3.5 (b)**.
- **CG selbst:** "Create daily hooks: Use simple login bonuses or daily quests." und "Save player progress: Lost progress means lost players." [b: basic-launch-metrics].
- **Trackmania, Track of the Day:** 24 h Zeit, danach Trophäen je Endplatz in Stufen bis Top 100.000 [b: doc.trackmania.com/play/what-is-totd, 17.12.2026].
- **Duolingo:** Die neue Serien-Ansicht brachte im A/B-Test +3,3 % D14-Retention [b: blog.duolingo.com, 19.11.2020]. Die Animation zu Serien-Meilensteinen brachte +1,7 % 7-Tage-Retention [b: blog.duolingo.com, 31.01.2022].
- **Subway Surfers:** Beim Spielen sammelt man täglich die Buchstaben S-U-R-F-E-R; 5 Tage ergeben eine Super Mystery Box [b: poki.com/en/g/subway-surfers, 17.12.2026].
- **Clash Royale** schaffte Kisten-Timer ab; Belohnungen gibt es für die ersten 3 Siege des Tages [b: Supercell, Release Notes 31.03.2025, abgerufen 17.12.2026].
- **Drift Boss:** tägliche Belohnung [b: crazygames.com/game/drift-boss, 17.12.2026].
- **Lücke:** Öffentliche A/B-Zahlen von Web-Portalen zu Tagesbonus, Ghosts oder Tageslisten gibt es nicht. Alle Effektgrößen für Shred Park sind [v].

### 3.3 Conversion

**(a) Woran es liegt**

Desktop (74,6 %):
- Das Laden beginnt beim Öffnen der Seite [b: data-dictionary]. Der Build ist 216–222 KB gzip groß und lädt in der Testumgebung in 2,1–2,7 s [b: analyse-v6.2.3.md:56, 58 @53ef6f0]. Größe ist nicht der Hebel [v].
- "open" kommt erst nach `sdk.init`, `userName` und dem Konto-Abgleich (game.ts:446-465). Wer vorher geht, fehlt im eigenen Trichter [b]. `sdk.init` hat kein eigenes Zeitlimit, weder in 6.2.2 (ads.ts:101) noch in 6.2.3 (ads.ts:120 @53ef6f0) [b]. Hängt das SDK, bleibt das Spiel bei "Loading…" [v].
- Von "open" zu "play" kommen 91–98 %, von "play" zu "run1" 70–82 % (6.2 70 %, 6.1.1 82 %) [b: Entwickler]. Minute 1 liegt bei etwa 52–58 s Echtzeit in Lauf 1 [v]. **Der Großteil des Verlusts liegt also am Tor oder in Lauf 1, und Lauf 1 ist gesperrt.**
- Touch-Laptops werden über `pointer: coarse` bzw. `ontouchstart` als Touch erkannt (game.ts:152) [b]. CG rät, Geräte über `systemInfo` zu erkennen, nicht über `ontouchstart`/`maxTouchPoints` [b: /requirements/technical]. Es ist eine kleine Gruppe [v]. Eine Änderung würde Lauf 1 ändern, also nicht jetzt.
- Schwache PCs (Zeitlupe, 3.1) und Iframe-Fokus (3.1) [v].

Mobile (52,2 %):
- **Vor jedem Spielcode.** Von 461 Besuchen starteten 356 das Laden (77 %) [b: Entwickler]. Diese Zahlen stammen vermutlich aus der neuen Periode (17.12.), denn der alte Zeitraum hatte 2.201 Plays, also mehr als 461 Besuche [v]. Auf dem Handy beginnt das Laden erst mit "Play Now" [b: data-dictionary].

  Rechnung mit der Annahme vom Anfang (60 % der Besuche vom Handy, Desktop lädt immer) [v, Rechnung aus 461/356]:
  - Handy-Besuche etwa 277, Desktop etwa 184. Handy mit Ladebeginn etwa 356 − 184 = 172, also etwa 62 %.
  - Für 52,2 % Conversion müssten dann etwa 84 % der Handy-Ladestarts 1 Minute erreichen. Das ist mehr als die 74,6 % auf Desktop und passt nicht gut zusammen. Vermutlich stammen 461/356 und 52,2 % aus verschiedenen Zeiträumen, oder auch auf Desktop gehen Besuche vor dem Laden verloren [v].
  - Gegenprobe: Mit 50 % Handy-Besuchen wären 96 % nötig (kaum möglich), mit 70 % etwa 77 % [v, Rechnung wie oben].
  - **Robust ist nur:** 105 von 461 Besuchen (23 %) starteten kein Laden [b, Rechnung]. Liegen sie fast alle auf dem Handy, verliert Mobile gut ein Drittel der Besuche vor "Play Now" (105 von etwa 277, also etwa 38 %) [v]. Klären kann das nur der Portal-Funnel je Gerät (C1).
- **Im Spiel** [b Code, v Wirkung]:
  - Das SDK lädt synchron im `<head>` (dist622/index.html:8; vite.config.ts:6). Das Spiel-Script danach ist ein Modul und läuft ohnehin verzögert (dist622/index.html:9) [b].
  - Der Start läuft nacheinander: `sdk.init` ohne Zeitlimit (ads.ts:101), dann Nutzer und Konto, Schriften bis 2,5 s, Welt und `compile` (game.ts:452-495) [b].
  - Fremde Ghosts werden schon in Lauf 1 geholt und gebaut, obwohl sie unsichtbar sind (leaderboard.ts:165-190; ghosts.ts:131, 230; game.ts:1433) [b].
  - Etwa 3,4 MB Musik beim ersten Tipp (3.1) [b].
  - Das Menü mit "Loading…" ist auf kleinen Handys quer kaputt [b: `scratch/res/playtest_mobile.txt`, 6.1.1].
  - Dazu das schmale Sichtfeld hochkant, Zeitlupe, ein stummes iPhone [v] und Rand-Gesten [v].
- **Abstürze:** je 0,52 % erklären höchstens etwa 0,5 pp [b, Rechnung]. Das ist kein großer Hebel, aber mehr als die fehlenden 0,03 pp.
- **Lokal gemessen bis zum Tor:** hochkant 2,0–2,5 s, quer 2,6–3,8 s, unter Last 9,1 s [b: `scratch/t/out622_prod2.txt`, `scratch/b/rt1.jsonl`]. Auf echten Handys vermutlich 2–10 s [v].

**(b) Maßnahmen**

| # | Maßnahme | Gerät | Erwartete Wirkung [v] | Risiko Lauf 1 | Aufwand [v, außer markiert] | Leichter? |
|---|---|---|---|---|---|---|
| C1 | **Portal lesen:** Funnel je Gerät (visited, loading started, playing started, 1 min), Ladezeit, Lade- und Spiel-Abstürze je Gerät. Zur Kontrolle `Content-Encoding` in den Entwicklertools prüfen (ohne Kompression 798 statt 217 KB JS [b: Build dist622]). Einmal auf echtem iPhone und Android prüfen | – | zeigt die Richtung | 0 | 30–60 min [v] | nein |
| C2 | **Handy-Seite:** Hochkant-Cover 800×1200 und Hochkant-Video 2:3, ehrlich und gut lesbar (Entwürfe: Kapitel 8) | M | groß, **wenn** der Verlust vor "Play Now" liegt | 0 | M | nein |
| C3 | **Funnel nach Gerät und OS** (Kapitel 5, Vorschlag) | D+M | keine direkte Wirkung; Grundlage für alles Weitere | Stufe 1: 0 (nur Server). Stufe 2: 0, solange nur Ereignisse nach Lauf 1 neu sind | S–M | nein |
| C4 | **6.2.3:** "No 3D" bzw. "Error" statt endlos "Loading…"; kein Data-Modul in Lauf 1 | D+M | klein | niedrig (wie S5) | fertig | nein |
| C5 | Start parallel: Schriften, Weltbau und `compile`, während auf `sdk.init`/`getUser` gewartet wird | M (D) | Tor 0,3–2 s früher auf schwachen Handys; +0,5–2 pp | **riskant:** ändert den Ladebildschirm und die Reihenfolge vor Lauf 1; nur nach Entscheidung, mit Bild-für-Bild-Test inklusive hochkant | S–M | nein |
| C6 | Fremde Ghosts erst nach Lauf 1 laden und bauen | M | etwa 0,2 MB und 1–2 s Rechenzeit weniger in Start und Lauf 1 | **riskant:** ändert die Netz-Aufrufe in Lauf 1; war in 6.2 und wurde für 6.2.3 bewusst nicht übernommen | S | nein |
| C7 | ~~SDK-Script mit `defer`~~ **gestrichen:** Das Spiel-Script läuft schon verzögert; Gewinn etwa 0 [v; dist622/index.html:8-9] | – | – | – | – | – |
| C8 | Fehler-Schutz (= S4) | D+M | bis zu einigen Zehntel pp | 0 | S | nein |
| C9 | Lade-Menü auf kleinen Handys quer reparieren (568–667 px) | M | klein | **riskant:** ändert, was neue Spieler beim Laden sehen; Entscheidung des Entwicklers | S | nein |

Nicht vor dem 25.12.: "nur quer" im Portal (ändert Lauf 1 für Hochkant-Spieler); Pixeldichte 1 ab der ersten Sekunde; Steuerung, Tutorial, Tor, Kamera, Zeitkappung; Ton oder Musik-Laden in Lauf 1.

**(c) Was andere tun**
- **Ähnliche CrazyGames-Spiele** (Drift Boss, Snow Rider 3D, PolyTrack, Moto X3M, Eggy Car): erste Minute, Ausrichtung und Neustart, in **3.5 (c)**.
- **Sofort spielen.** "Games should land new users in gameplay immediately"; höchstens 1 Klick [b: /requirements/gameplay]. Poki: Splash-, Titel- und Level-Auswahl für Erstspieler überspringen; hochkant spielbare Spiele "see more players enter gameplay" [b: developers.poki.com/guide/easy-access, 17.12.2026].
- **Größe kostet Spieler.** Poki: "For every extra megabyte … you're going to lose a couple percent of players" [b: poki.com/blog/building-web-browser-games-2026, 05.06.2026, abgerufen 17.12.2026]. In älteren Poki-Folien konvertierte ein 10-MB-Spiel zu etwa 80 % [b: w3.org/2018/12/games-workshop, Folien ohne Datum; Vortrag vermutlich 2019 [v]].
- **Shred Park erfüllt das schon:** 222 KB gzip ohne Musik, erster Start direkt ans Tor [b: analyse-v6.2.3.md:58 @53ef6f0; game.ts:497-499]. Hier gibt es wenig zu holen.

### 3.4 CTR (nur über die Seite beeinflussbar)

**(a) Woran es liegt**
- **Keine Wirkung aus dem Spiel.** Die CTR hängt an Cover, Video, Titel und Kategorie [v]. Aus dem Spiel kommen nur die Szenen im Video.
- **Kategorie Sports** [b: ANLEITUNG.md:27]. Verglichen wird mit anderen Spielen [b: Startseite], als stark gelten die besten 20 % der Kategorie [b: basic-launch-metrics].
- **Desktop zeigt beim Überfahren das Video** ("Most thumbnails play your video on hover" [b: basic-launch-metrics]). Auf dem Handy gibt es kein Überfahren; dort zählt vor allem das Standbild [v].
- **Abstand.** Desktop braucht +32 % relativ, Mobile nur +7,6 % [b, Rechnung].
- **Messbarkeit** [v, Rechnung: Impressions je Tag = Plays bzw. geschätzte Besuche je Gerät ÷ CTR; 80 % Power, α = 5 % zweiseitig]:
  - Impressions je Tag grob: Desktop 9.500–11.300, Mobile 6.400–8.100.
  - Desktop +0,62 pp braucht etwa 9.000 Impressions je Gruppe, also etwa 1 Tag.
  - Mobile +0,28 pp braucht etwa 73.000 je Gruppe, also etwa 9–11 Tage. **Im Fenster nicht sicher nachweisbar.**

**(b) Maßnahmen**

| # | Maßnahme | Erwartete Wirkung [v] | Risiko | Aufwand [v] | Leichter? |
|---|---|---|---|---|---|
| A1 | **Drei Cover** (1920×1080, 800×1200, 800×800) im gleichen Stil: eine Figur als Blickfang, Titel in kräftiger Schrift, Genre auf einen Blick, Ecke oben links frei für Labels, auf kleiner Größe prüfen; nur der Titel als Text [b: /requirements/game-covers, /resources/artwork-experiments] | Desktop und Mobile | keins für das Spiel | M | nein (nur die Seite, nicht das Spiel) |
| A2 | **Zwei Videos** in 16:9 und 2:3, 15–20 s, das erste Bild ist das Cover; kein Ton, kein Cursor, kein "Play Now", keine schwarzen Übergänge [b: game-covers; basic-launch-metrics] | vor allem Desktop | keins | M | nein (nur die Seite, nicht das Spiel) |
| A3 | **Weihnachts-Variante** als normales Art-Update [b: artwork-experiments]. Ob der Tag "Christmas" für Shred Park möglich ist, klären (Frage 7) | saisonal | keins | S | nein (nur die Seite, nicht das Spiel) |
| A4 | **Ehrlich bleiben:** "it shouldn't promise something the game doesn't have. Players who leave right away hurt your conversion and retention" [b: basic-launch-metrics]. **Mobile-Conversion liegt an der Kante** | schützt die Conversion | – | – | nein (nur die Seite, nicht das Spiel) |
| A5 | **Täglich nach der Portal-Aktualisierung** CTR je Gerät kumuliert seit dem Wechsel ablesen; Rückweg nach der Regel in 6.4. Art geht sofort live [b: /faq] | – | – | XS | nein (nur die Seite, nicht das Spiel) |

A/B-Tests der Cover gibt es erst nach dem Full Launch [b: artwork-experiments]. Zu den Entwürfen: Kapitel 8.

**(c) Was andere tun:** CTR-Zahlen einzelner Spiele sind nicht öffentlich. Es gibt nur die Leitlinien von CG: ein Blickfang, Genre sofort erkennbar, ehrlich, Video ab dem Cover-Bild [b]. Die Beweislage für Zahlen ist dünn. Wie erfolgreiche ähnliche Spiele ihre Cover und Videos tatsächlich gestalten (Snow Rider 3D, Smash Karts, PolyTrack, Drift Boss, Eggy Car; dazu die zwei Fahr-Beispiele aus der CG-Doku), steht in **3.5 (d)**.

### 3.5 Vergleich mit ähnlichen CrazyGames-Spielen

Ziel: sehen, was erfolgreiche Spiele derselben Art auf CrazyGames für die vier Werte tun, und ableiten, was Shred Park übernimmt. **Ihre CG-Werte für Spielzeit, D1, Conversion und CTR sind nicht öffentlich.** Die einzige Kennzahl dieser Art hier ist die Spielzeit von Smash Karts auf Poki (573 s je Play [b: Poki-Blog, 29.09.2026]), also von einer anderen Plattform; sie zeigt nur die Größenordnung [v]. Alle Quellen wurden am 17.12.2026 abgerufen. [b] heißt: in der Quelle gesehen (Seitentext, Seitendaten, Cover-Bild oder Vorschau-Video); [v] heißt: daraus gefolgert.

**Auswahl** (Schnee, Fahren, Stunt, endlos):

| Spiel | Warum vergleichbar | Hinweis auf Erfolg | Quelle |
|---|---|---|---|
| Snow Rider 3D | Schnee, Abfahrt, endlos | Bewertung 8,1 bei über 87.000 Stimmen [b] | crazygames.com/game/snow-rider-3d |
| Moto X3M | Stunt-Fahren, Level auf Zeit | auf der CG-Startseite unter "Play our Best Games" [b]; 9,1 bei über 570.000 Stimmen [b] | crazygames.com, crazygames.com/game/moto-x3m |
| Drift Boss | endlos, ein Knopf, Fahren | 9,1 bei über 260.000 Stimmen [b] | crazygames.com/game/drift-boss |
| PolyTrack | Zeitfahren mit Bestenliste und Ghosts, wie Tagesstrecke und Ghosts in Shred Park | in der Liste "most popular Driving Games" [b] | crazygames.com/c/driving, crazygames.com/game/polytrack |
| Smash Karts | Fahren, kurze Runden mit XP | auf der CG-Startseite unter "Play our Best Games" [b]; 573 s je Play auf Poki [b: Poki-Blog, 29.09.2026] | crazygames.com/game/smash-karts |
| Eggy Car (nur in c und d) | endlos, Physik, Fahren | 8,4 bei über 17.000 Stimmen [b] | crazygames.com/game/eggy-car |

Je Wert sind es fünf Spiele: (a) und (b) ohne Eggy Car, (c) ohne Smash Karts, (d) ohne Moto X3M. Hohe Bewertung und ein Platz in Listen sind nur ein Hinweis auf Erfolg, keine Kennzahl im Sinne von Kapitel 2 [v].

**(a) Spielzeit: Belohnungstakt**
- **Snow Rider 3D:** endlos ("no levels per se"); Geschenke auf der Strecke sind Punkte und Währung; "Progression in Snow Rider 3D is limited to unlocking new sled designs with gifts. There are no power-ups or stat-based upgrades." Über 10 Schlitten. Nach einem Hindernis endet der Lauf; per Werbung gibt es "a second chance" [b: Seite].
- **Moto X3M:** 22 Level, die nacheinander freigeschaltet werden; Sterne für schnelle Zeiten; "Every fall adds seconds"; mit Sternen werden zwei neue Motorräder frei; Checkpoints [b: Seite].
- **Drift Boss:** Münzen auf der Strecke; neue Autos; Upgrades für Grip und Lenkung; vor jeder Runde kaufbare Booster ("Double Score", "Car Insurance": einmal herunterfallen und weiterfahren, "Coin Rush"); "Spin-to-Win" und Minispiele [b: Seite].
- **PolyTrack:** Zeitfahren gegen die Uhr; Gegner aus der Bestenliste als Ghosts; "you can restart almost straight away" (Enter/R) [b: Seite].
- **Smash Karts:** Runden zu 3 min; XP für jede öffentliche Runde; Level-ups bringen Münzen, Hüte, Räder und Figuren-Marken [b: Seite].
- **Gemeinsam [v]:** ein schneller Neustart und ein sichtbares Sammelziel, meist kosmetisch (Schlitten, Autos, Motorräder, Figuren). Snow Rider 3D zeigt, dass eine flache Meta-Schicht reicht.
- **Was Shred Park übernimmt:** nichts Neues in v7.0. Shred Park hat schon schnellen Neustart (R, 6-s-Countdown), XP, Rookie Road, Golden Runs, Kisten mit Kosmetik und Ghosts [b: 3.1, game.ts:52; progress.ts:183-189]. Es fehlt die Bedienbarkeit der Karte (S1–S3), nicht der Takt [v]. Später passend: Gegner knapp über dem eigenen Rekord wie bei PolyTrack (S9, nach dem 25.12.) und eine kosmetische Rookie Road nach Lauf 10 (S8).
- **Was Shred Park nicht übernimmt:** Booster, Upgrades auf Fahrwerte, "Car Insurance", zweite Chance und Checkpoints. Sie machen das Spiel leichter, und die zweite Chance hängt an Werbung, die im Basic Launch aus ist (2.1) [b Regel, v Wirkung].

**(b) D1: Tages-Haken, Saison, Speichern**
- **Drift Boss:** "Daily Rewards: return to play Drift Boss every day to claim a new daily reward." und "Progress rewarded daily" [b: Seite]. Eine Anleitung von Coolmath beschreibt ein tägliches Glücksrad: "The more days in a row that you show up, the better your prizes." [b: coolmathgames.com/blog/how-to-play-drift-boss, 30.09.2025; gilt für die Coolmath-Fassung, auf CG nicht selbst geprüft [v]].
- **Smash Karts:** "Various seasonal events occur throughout the year … New maps are available around Halloween, Christmas, and other festive occasions, and you can reap unique rewards." [b: Seite]. Ein Tagesbonus wird auf der Seite nicht genannt [b].
- **Snow Rider 3D, PolyTrack, Moto X3M:** Ein Tagesbonus oder tägliche Aufgaben werden auf ihren Seiten nicht genannt [b: Seiten]. Ob es sie im Spiel gibt, ist hier nicht geprüft [v].
- **Gespeicherter Fortschritt:** Alle fünf Seiten führen in den Seitendaten `"userProgressionSaveMessage":"cloud"` [b: Seitendaten]. Das passt zur CG-Regel "Save player progress" (3.2 c) [b].
- **Gemeinsam [v]:** Ein täglicher Bonus ist bei diesen Spielen nicht die Regel. Gemeinsam sind gespeicherter Fortschritt und ein Sammelziel; Drift Boss setzt auf eine tägliche Belohnung mit Serie, Smash Karts auf Saison-Inhalte. Ihre D1-Werte sind nicht öffentlich, die Wirkung also unbekannt.
- **Was Shred Park übernimmt:** den Tages-Haken wie Drift Boss, aber nur als Versprechen auf der Karte und als kosmetische erste Abholung (T1–T3), ohne Flakes und ohne Glücksrad (v7.2). Der Spielstand liegt schon im CG-Konto [b: RELEASES.md, 6.2.2]. Die Tagesstrecke mit "New map in:" ist schon ein täglicher Grund wie ein Saison-Inhalt im Kleinen [v].
- **Was Shred Park nicht übernimmt:** ein Glücksrad (zufällige Flakes oder Booster machen indirekt leichter, 3.1 S8) und Kisten-Timer (4.1). Saison-Karten wie bei Smash Karts wären neue Inhalte; nicht vor dem 25.12. [v].

**(c) Conversion: erste Minute, Ausrichtung, Neustart**
- **Drift Boss:** "press the "Play" button on the screen to begin your run"; "Play easily with one-button controls" [b: Seite]. Das erste Bild des Vorschau-Videos zeigt das Menü mit Play-Knopf [b: Vorschau-Video, erstes Bild]. Ausrichtung "BOTH" [b: Seitendaten].
- **Snow Rider 3D:** Steuerung "WASD or the arrow keys", endlos; Ausrichtung "LANDSCAPE" [b: Seite, Seitendaten].
- **PolyTrack:** "The game will require time and patience, as you don't just go into it like other driving games."; Neustart fast sofort; "LANDSCAPE" [b: Seite, Seitendaten]. Ein langsamer Einstieg schließt Erfolg also nicht aus [v].
- **Eggy Car:** "a single endless mode", "You always start from zero with a fresh egg"; "LANDSCAPE" [b: Seite, Seitendaten].
- **Moto X3M:** Level auf Zeit mit Checkpoints (3.5 a); Ausrichtung "BOTH" [b: Seite, Seitendaten].
- **Gemeinsam [v]:** ein Modus, eine einfache Steuerung, ein schneller Neustart. 3 der 5 Seiten (Snow Rider 3D, PolyTrack, Eggy Car) führen nur "LANDSCAPE", Drift Boss und Moto X3M "BOTH" [b: Seitendaten]. Ihre Conversion ist nicht öffentlich; ob "nur quer" Besuche kostet oder bringt, ist daraus nicht abzulesen [v].
- **Was Shred Park übernimmt:** nichts für Lauf 1; er ist gesperrt. Beim Einstieg ist Shred Park schon so knapp wie Drift Boss: Dort startet ein Tipp auf "Play" den Lauf [b: Seite], bei Shred Park geht der erste Start ohne Menü direkt in die Fahr-Ansicht am Tor, und ein Tipp startet (game.ts:497-499, 563-579) [b]. Der schnelle Neustart ist da (R, 6-s-Countdown); v7.0 macht ihn robust (S3).
- **Was Shred Park nicht übernimmt:** "nur quer" (ändert Lauf 1 für Hochkant-Spieler, 3.3 b), ein Menü vor dem ersten Lauf, Checkpoints oder zweite Chance (leichter).

**(d) CTR: Cover und Video**

Cover (16:9, wie auf der Seite ausgeliefert) [b: Cover-Bilder, `scratch/v7/cg/img/`]:
- **Snow Rider 3D:** Blick aus dem Schlitten auf eine sonnige Schneepiste mit Schneemännern und Schneefall; Titel groß, weiß mit dunklem Rand, oben. Das Cover ist vom 09.12.2026 (Zeitstempel in der Cover-Adresse; `lastSignificantUpdatedOn` 2026-12-09) [b], also kurz vor Weihnachten erneuert; die Seite trägt den Tag "Christmas" [b]. Ob es eine eigene Weihnachts-Fassung ist, ist am Bild nicht sicher zu erkennen [v].
- **Smash Karts:** eine Figur (Hase) mit Weihnachtsmütze in einem Kart in Weihnachtsfarben; Titel groß, bunt, links. Cover vom 10.12.2026 (Zeitstempel in der Cover-Adresse) [b], also eine Weihnachts-Fassung.
- **PolyTrack:** ein Auto im Drift mit Reifenspuren an einem Hang; Titel oben [b].
- **Drift Boss:** drei Fahrzeuge (Bus, Schuh, Auto) nebeneinander, Titel in der Mitte [b]. Das ist die Ausnahme von "ein Blickfang".
- **Eggy Car:** Ei im Auto als Figur, dazu der Satz "DON'T DROP THE EGG" [b]. Das widerspricht der heutigen CG-Regel "Don't write anything else other than your game's title" [b: /requirements/game-covers]; das Cover ist von 2023 [b: Seitendaten].
- **Zum Vergleich, keine Vergleichsspiele: die zwei Fahr-Beispiele der CG-Doku** (Highway Racer 2, CrazyMx [b: /requirements/game-covers]): ein rotes Auto groß und angeschnitten mit Bewegungsunschärfe bzw. ein Fahrer mitten im Sprung auf dem Motorrad vor flacher Farbe mit Speed-Linien; Titel groß, kursiv, schräg [b: Cover-Bilder].

Vorschau-Videos [b: Seitendaten und Videos, `scratch/v7/cg/vid/`]:
- Ausgeliefert sind sie 8,7–13,8 s lang (Snow Rider 3D 10,0 s, Drift Boss 8,7 s, PolyTrack 13,8 s, Smash Karts 13,3 s) [b: ffprobe]. CG kürzt und beschleunigt beim Verarbeiten ("We automatically speed up the video slightly") [b: /requirements/game-covers].
- Alle vier zeigen fast nur Spielszenen, meist mit HUD. **Keins beginnt mit dem Cover-Bild** [b: erstes Bild]. Drift Boss beginnt mit dem Menü samt Play-Knopf [b]. Die heutige CG-Regel verlangt dagegen das Cover als erstes Bild und verbietet "Play Now" [b: /requirements/game-covers]. Vermutlich sind diese Videos älter als die Regel [v].
- **Hochkant-Video:** Snow Rider 3D, PolyTrack und Smash Karts haben in den Seitendaten zusätzlich Hochkant-Videos ("portrait"), Drift Boss und Eggy Car nicht [b: Seitendaten].

**Gemeinsam [v]:** ein großer Titel in kräftiger Schrift, ein Blickfang (Figur oder Fahrzeug in Bewegung), helle Farben, Genre sofort erkennbar. Smash Karts hat im Dezember ein Weihnachts-Cover hochgeladen, Snow Rider 3D sein Winter-Cover erneuert [b: Zeitstempel und Bilder, siehe oben]. Poki rät dagegen zu Covern ohne Text [b: developers.poki.com/guide/thumbnail]; für CG gilt die CG-Regel mit Titel [b: /requirements/game-covers].

**Was Shred Park übernimmt** (nur die Seite, Lauf 1 und Schwierigkeit unberührt):
- A1 wie die Vorbilder: Fahrer in Bewegung als ein Blickfang, Titel groß; ehrlich, also Schnee, Snowboard, Sprünge und Ghosts, wie im Spiel.
- A3 Weihnachts-Variante wie Smash Karts (und wie das im Dezember erneuerte Winter-Cover von Snow Rider 3D), sofort (Schritt 0).
- C2 Hochkant-Video 2:3 wie Snow Rider 3D, PolyTrack und Smash Karts.
- A2 bleibt bei der CG-Regel (erstes Bild = Cover, kein "Play Now"), auch wenn ältere Vorbilder es anders machen. Danach sofort Action, weil CG das Video kürzt und beschleunigt [v].

**Was Shred Park nicht übernimmt:** Zusatz-Text auf dem Cover (wie Eggy Car; das betrifft auch die Namensschilder in Skizze C, Kapitel 8), mehrere gleich große Blickfänge (wie Drift Boss), Menü oder Play-Knopf im Video (wie Drift Boss). Ein Video, das nicht mit dem Cover beginnt (wie alle vier Vorbilder), übernimmt Shred Park ebenfalls nicht; die Entwürfe in thumbs-v7 müssen dafür noch angepasst werden (Kapitel 8).

---

## 4. Die Ideen des Entwicklers einzeln

### 4.1 D1

| Idee | Stand heute | Bewertung | Empfehlung |
|---|---|---|---|
| **Karte bzw. Menü zeigt "Tomorrow: new map + daily bonus" mit Vorschau** | fehlt in 6.2.2 und 6.2.3; 6.2 und 6.2.1 hatten "Come back tomorrow" ab Lauf 3 (3.0) [b] | Stärkste schnelle D1-Maßnahme [v]. **Auf der Karte**, nicht im Menü: Das Menü sieht ein neuer Spieler kaum, und über Play steht nur "New map in:" (Regel). Vorschau als konkreter Gewinn (T2). Einlösbar nur mit T3 | **v7.2** (So 20.12.) als T1 + T2 + T3 (kosmetisch); eine Zeile, nach S2 (v7.1) |
| **7-Tage-Kalender** | vorhanden (progress.ts:137-165; ui/daily.ts), sichtbar ab Tag 2 nach einem Lauf im Menü (game.ts:839) [b] | Ein neues Fenster vor Lauf 1 oder am Play-Knopf ist durch die Regeln ausgeschlossen. Der Inhalt gehört in die Morgen-Zeile. Serienschutz hilft D2–D7, nicht D1 | keine neue Kalender-Oberfläche; T3 nutzt nur die erste Stufe der Reihe; Serienschutz nach dem 25.12. |
| **"Regel des Tages" mit Vorschau** | Idee 3, Aufwand 3–6 Tage [b: docs/ideen-20.md:40] | Guter Termin-Haken wie Trackmania. Muss in Lauf 1 aus sein, darf Physik und Schwierigkeit nicht ändern (nur Wertung). Zu groß für das Fenster | nach dem 25.12., mit eigener Messung |
| **Tagespokal / "Your rank resets in …"** | Rang-Pille "Today #N" vorhanden, asynchron (game.ts:1789-1803); Pokal ist Idee 1, 5–8 Tage, braucht einen Server-Schnappschuss um 0:00 UTC [b: Code; docs/ideen-20.md:38] | Der Text (T4) ist XS. Der Pokal mit Stufen wie bei Trackmania ist der stärkste spätere D1-Haken [v] | **v7.2:** nur Text (T4). Pokal nach dem 25.12. |
| **Mission, die erst morgen fertig wird** | Missionen laufen über Läufe (progress.ts:106-132), die offenen stehen nur im Menü [b] | Inhaltlich wie das Tagesbonus-Versprechen; eine eigene Mission bräuchte Platz auf der Karte | nicht getrennt bauen; T1–T3 decken es ab |
| **Kisten mit Timer** | Gratis-Kiste hängt an Werbung, im Basic Launch versteckt (game.ts:605-642, 628); Abstand 10 min (game.ts:46), obwohl der Kommentar 4 min sagt (game.ts:45) [b] | Ohne Werbung doppelt zum Tagesbonus. Clash Royale hat Kisten-Timer 2025 abgeschafft [b: Supercell] | **nein** |

### 4.2 Spielzeit

| Idee | Stand heute | Bewertung | Empfehlung |
|---|---|---|---|
| **Ziele und Missionen, die zum nächsten Lauf ziehen** | reichlich auf der Karte (3.1) [b] | Es fehlen nicht Ziele, sondern ein bedienbares Layout und ein robuster Countdown. 6.2.3 ließ Ziele und Missionen bewusst wie 6.2.2 [b: update-v6.2.3.md @53ef6f0] | **v7.0:** S1 + S3; **v7.1:** S2; neue Ziele nein; Rookie Road nach Lauf 10 (S8) später |
| **Rivale bzw. Ghost knapp über dem eigenen Rekord** | Der Server behält 10 Ghosts je Strecke (worker.ts:50, 226) und liefert 11 (worker.ts:237) [b]; die beste Fahrt am 16.12. hatte 148.170 Punkte [b: docs/ideen-20.md] → für die meisten ist kein Ghost in Reichweite [v] | Passt sehr gut: keine neue Oberfläche, Lauf 1 unberührt (Ghosts aus, game.ts:1433), nicht leichter (eine Linie wie die bestehenden Ghosts). Nötig sind Ghost-Bänder am Server und mehr D1-Schreibzeilen. Vorbilder: Hill Climb Racing 2, Real Racing 3 [v: Quellen nicht geprüft] | **nach dem 25.12.** als erste große Maßnahme (Branch), 5–7 Tage [b: docs/ideen-20.md:39] |
| **Level-Belohnungen in kurzen Abständen** | Level 2 nach Lauf 1 (xpNeed(1) = 50, progress.ts:12), Rookie 2/3/5/7/10, Golden Run jeder 4. Lauf [b: Code] | Der Takt ist bis Lauf 10 schon dicht. Flakes machen über Boards indirekt leichter (config.ts:15-22), darum nur Kosmetik | S8 später; vorgefüllte XP-Leiste nur, wenn ohnehin am Layout gearbeitet wird |
| **Auto-Weiterfahren** | 6 s (game.ts:52) [b] | Eine Kürzung auf 4–5 s ist im Fenster nicht getrennt messbar. CG zählt die Karte ohnehin als Spielzeit. Der größere Fehler ist der Abbruch, nicht die Länge [b Mechanik, v Wirkung] | **6 s lassen**, Abbruch beheben (S3) |
| **Weniger Zeit zwischen Läufen** | etwa 7,2 s ohne Eingabe, etwa 1,2–2 s mit Tipp; Streckenbau synchron hinter der Blende (game.ts:769-776, 984); Dauer auf schwachen Handys nicht gemessen [b] | Der direkte Gewinn bei CG ist 0 (die Zeit zählt mit). Lohnt nur, wenn dort Spieler gehen. Messen mit "go2" (5.3) | nichts außer S3; messen |

### 4.3 Mobile-Conversion

| Idee | Befund | Empfehlung |
|---|---|---|
| **Ladezeit und Größe** | 217 KB gzip JS + 15 KB CSS, lokal 2,0–2,5 s bis zum Tor [b: Build dist622; out622_prod2.txt]; kein Größen-Hebel [v] | C1; C5 nur, wenn das Portal einen Verlust zwischen Ladebeginn und Spielbeginn zeigt |
| **lowGfx** | gibt es nicht; Touch startet auf Stufe 1, eine Rückstufe unter 42 Bildern/s (game.ts:1884-1903) [b] | Lauf 1 nicht ändern; S6 nur mit ausdrücklicher Entscheidung |
| **Steuerung, Start-Tor, Tutorial** | volles Lenken bei 46 px (input.ts:23, 121-124); ein Tipp startet (game.ts:563-579), "open" zu "play" 91–98 % [b: Entwickler]; Tutorial in 6.1.1 (= 6.2.2) 1,2–2,8 Stopps je Spieler-Typ [b: analyse-v6.2.1.md:38-43] | gesperrt, nicht anfassen |
| **Quer/Hoch** | Sichtbreite hochkant 30–40°, quer 103–120° [b, Rechnung]; Portal "quer und hoch" [b: ANLEITUNG.md:28] | nicht anfassen; Anteile ablesen (Frage 6) |
| **Ton beim Start auf iOS** | vermutlich stumm (3.1) [v]. 6.2/6.2.1 gaben auch bei `pointerup`/`touchend`/`click` frei; dann lief die Fahrmusik auf iOS in voller Medien-Lautstärke und stoppte andere Musik [b Code, v Wirkung: analyse-v6.2.3.md:31 @53ef6f0; WebKit-Bug 176045] | **S7 nur ab Lauf 2**, mit echtem iPhone |
| **Abstürze** | je 0,52 %, höchstens etwa 0,5 pp [b, Rechnung] | S4 und 6.2.3 |
| **461 Besuche / 356 Ladestarts** | vermutlich neue Periode [v]; Verlust vor jedem Spielcode (3.3) | C1 zuerst, dann C2 |

### 4.4 Messen (Funnel nach Gerät und OS)

Empfehlung (Einzelheiten in Kapitel 5, **nur Vorschlag**):
- **Stufe 1:** nur der Worker, ohne Spiel-Update. Gerät und OS kommen aus dem User-Agent der Anfrage. Das misst 6.2.2/6.2.3 sofort nach Gerät und Stunde.
- **Stufe 2 (v7.0):** wenige neue Ereignisse nach Lauf 1 und eine D1-Näherung, ohne neue Speicher-Schlüssel.
- Beides ändert kein Bild und keinen Netz-Aufruf in Lauf 1.
- Ob und wann der Worker geändert und hochgeladen wird, entscheidet der Entwickler. Er deployt selbst.

---

## 5. Messung: Vorschlag für Worker und Client

> **Nur ein Vorschlag.** Nichts davon ist angewendet, nichts ist deployt. Der Entwickler entscheidet und deployt.

### 5.1 Was heute fehlt [b]

- **Der Client sendet nur `{ev, v}`** (funnel.ts:91). Der Worker zählt `funnel(day, ev)` und `funnel_v(v, ev)` (worker.ts:244-263).
- **Keine Aufteilung:** kein Gerät, kein OS, keine Uhrzeit je Version, keine Kohorte.
- **"back" ist keine D1:** Es meldet einmal je späterem lokalem Tag, ohne den Abstand zum ersten Tag (funnel.ts:53-58).
- **Kein "Lauf 2 gestartet"** (worker.ts:45).
- **`funnel_v` hat Fallstricke:** Ein Schritt zählt bei der Version, die ihn sendet. Die Werte sind aufsummiert und ohne Zeit, die Versionen liefen aber zu verschiedenen Tageszeiten (6.2 über Nacht).
- **Die IP-Bremse verwirft unsichtbar:** mehr als 60 Ereignisse je IP in 10 min ergeben 429 (worker.ts:28, 46; Prüfung in event(), worker.ts:257). Das trifft vermutlich Schulnetze [v].
- **Keine Worker-Logs:** `[observability] enabled = false` (server/wrangler.toml). Fehler sieht man nur live mit `wrangler tail`.

### 5.2 Stufe 1: nur Worker (wirkt sofort für 6.2.2/6.2.3)

Migration, neue Datei `server/migrate-funnel-hv.sql`. Bestehende Tabellen bleiben unverändert:

```sql
CREATE TABLE IF NOT EXISTS funnel_hv (
  h INTEGER NOT NULL,             -- Stunde seit 1970 (UTC) beim Eingang
  v TEXT NOT NULL,                -- sendende Version ('x' = ohne)
  ev TEXT NOT NULL,               -- wie funnel, dazu '_429' (von der IP-Bremse abgewiesen) und go2/menu/err
  dev TEXT NOT NULL,              -- d / m / t / x (aus dem User-Agent der Anfrage)
  os TEXT NOT NULL,               -- ios / and / win / mac / cros / oth / x
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (h, v, ev, dev, os)
);
CREATE TABLE IF NOT EXISTS funnel_ret (
  c TEXT NOT NULL,                -- erster Spieltag des Geräts (lokal, aus dem bestehenden Feld "first")
  dd TEXT NOT NULL,               -- Tage seit c: 1..7, 8-29, 30+
  v TEXT NOT NULL, dev TEXT NOT NULL, os TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (c, dd, v, dev, os)
);
-- zurück: DROP TABLE IF EXISTS funnel_ret; DROP TABLE IF EXISTS funnel_hv;
```

Änderung an `server/src/worker.ts`, als Diff gegen `268d1f6` (gekürzt mit `...`; Zeilenangaben ungefähr). **Nicht angewendet, nicht deployt:**

```diff
--- server/src/worker.ts @268d1f6
+++ server/src/worker.ts (Vorschlag v7)
@@ -45,2 +45,22 @@
 const EVENTS = new Set(['open', 'play', 'run1', 'run2', 'run3', 'run5', 'run7', 'run10', 't5', 't15', 't30', 'back']);
 const EV_IP_MAX = 60;
+/** neue Ereignisse ab v7: nur in funnel_hv und mit eigener IP-Bremse ("sg:"), damit open/play/run1 nicht öfter 429 bekommen */
+const SEG_EVENTS = new Set(['go2', 'menu', 'err']);
+const SEG_IP_MAX = 30;
+const VER_RE = /^\d{1,2}\.\d{1,2}\.\d{1,2}$/;
+const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
+const DD_SET = new Set(['1', '2', '3', '4', '5', '6', '7', '8-29', '30+']);
+/** Gerät und OS nur aus dem User-Agent dieser einen Anfrage; der User-Agent selbst wird nirgends gespeichert */
+function uaSeg(ua: string) {
+  if (!ua) return { dev: 'x', os: 'x' };
+  const os = /iPhone|iPad|iPod/.test(ua) ? 'ios' : /Android/.test(ua) ? 'and' : /Windows/.test(ua) ? 'win'
+    : /CrOS/.test(ua) ? 'cros' : /Macintosh|Mac OS X/.test(ua) ? 'mac' : 'oth';
+  const dev = /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 't'
+    : /Mobi|iPhone|iPod|Android/.test(ua) ? 'm' : 'd';
+  return { dev, os };
+}
+/** zusätzlicher Zähler: ein Fehler hier (z. B. Tabelle fehlt) darf die alten Zähler nie stören */
+async function bump(env: Env, sql: string, ...args: (string | number)[]) {
+  try { await env.DB.prepare(sql).bind(...args).run(); } catch (e) { console.error('funnel+', e); }
+}
+const HV_SQL = 'INSERT INTO funnel_hv (h, v, ev, dev, os, n) VALUES (?1, ?2, ?3, ?4, ?5, 1) ON CONFLICT(h, v, ev, dev, os) DO UPDATE SET n = n + 1';
+const RET_SQL = 'INSERT INTO funnel_ret (c, dd, v, dev, os, n) VALUES (?1, ?2, ?3, ?4, ?5, 1) ON CONFLICT(c, dd, v, dev, os) DO UPDATE SET n = n + 1';
@@ -244,20 +264,32 @@
 async function event(req: Request, env: Env) {
-  let body: { ev?: unknown; v?: unknown };
+  let body: { ev?: unknown; v?: unknown; c?: unknown; dd?: unknown };
   ...
   const ev = typeof body.ev === 'string' ? body.ev : '';
-  if (!EVENTS.has(ev)) return json({ error: 'ev' }, 422);
+  const seg = SEG_EVENTS.has(ev);
+  if (!EVENTS.has(ev) && !seg) return json({ error: 'ev' }, 422);
   const now = Date.now();
+  const h = Math.floor(now / HOUR_MS);
+  const v = typeof body.v === 'string' && VER_RE.test(body.v) ? body.v : '';
+  const { dev, os } = uaSeg(req.headers.get('user-agent') || '');
   const ip = req.headers.get('cf-connecting-ip') || 'x';
-  const ipKey = 'ev:' + (await sha(ip + (env.SALT || ''))).slice(0, 16) + ':' + Math.floor(now / IP_WINDOW_MS);
+  const ipKey = (seg ? 'sg:' : 'ev:') + (await sha(ip + (env.SALT || ''))).slice(0, 16) + ':' + Math.floor(now / IP_WINDOW_MS);
   const hit = await env.DB.prepare('INSERT INTO hits (k, n) ... RETURNING n').bind(ipKey).first<{ n: number }>();
-  if ((hit?.n ?? 0) > EV_IP_MAX) return json({ error: 'slow down' }, 429);
-  await env.DB.prepare('INSERT INTO funnel (day, ev, n) ...').bind(dayKey(now), ev).run();
-  // zusätzlich je Spielversion (ab 6.1), damit sich Versionen direkt vergleichen lassen
-  const v = typeof body.v === 'string' && /^\d{1,2}\.\d{1,2}\.\d{1,2}$/.test(body.v) ? body.v : '';
-  if (v) await env.DB.prepare('INSERT INTO funnel_v (v, ev, n) ...').bind(v, ev).run();
+  if ((hit?.n ?? 0) > (seg ? SEG_IP_MAX : EV_IP_MAX)) {
+    await bump(env, HV_SQL, h, v || 'x', '_429', dev, os); // abgewiesene Ereignisse sichtbar machen
+    return json({ error: 'slow down' }, 429);
+  }
+  if (!seg) {
+    await env.DB.prepare('INSERT INTO funnel (day, ev, n) ...').bind(dayKey(now), ev).run(); // wie bisher
+    if (v) await env.DB.prepare('INSERT INTO funnel_v (v, ev, n) ...').bind(v, ev).run();    // wie bisher
+  }
+  await bump(env, HV_SQL, h, v || 'x', ev, dev, os);
+  // Stufe 2 (Client v7): "back" mit Kohorte c und Abstand dd, beides beim Senden berechnet
+  const c = typeof body.c === 'string' && DAY_RE.test(body.c) ? body.c : '';
+  const dd = typeof body.dd === 'string' && DD_SET.has(body.dd) ? body.dd : '';
+  if (ev === 'back' && c && dd) await bump(env, RET_SQL, c, dd, v || 'x', dev, os);
   return json({ ok: true });
 }
@@ -288,2 +320,4 @@ async function stats(req: Request, env: Env) {
   const funnel = await env.DB.prepare('SELECT day, ev, n FROM funnel WHERE day >= ?1 ORDER BY day')...;
   const funnelV = await env.DB.prepare('SELECT v, ev, n FROM funnel_v ORDER BY v')...catch(() => ({ results: [] }));
+  const funnelHv = await env.DB.prepare('SELECT h, v, ev, dev, os, n FROM funnel_hv WHERE h >= ?1 ORDER BY h').bind(hour - 24 * 14).all().catch(() => ({ results: [] }));
+  const funnelRet = await env.DB.prepare('SELECT c, dd, v, dev, os, n FROM funnel_ret WHERE c >= ?1 ORDER BY c').bind(dayKey(now - 31 * 24 * HOUR_MS)).all().catch(() => ({ results: [] }));
@@ -301,1 +335,3 @@
       funnel_v: funnelV.results,
+      funnel_hv: funnelHv.results,
+      funnel_ret: funnelRet.results,
```

Eigenschaften des Vorschlags:
- **Alte Zähler unverändert** und nur für die bisherigen Ereignisse. Neue Zähler laufen in einem eigenen try/catch. Fehlt eine Tabelle, verliert man nur die neuen Zähler.
- **Eigene IP-Bremse** für die neuen Ereignisse (Schlüssel "sg:", 30 je 10 min). So bekommen open/play/run1 auf Schulnetzen nach v7 nicht öfter 429, und der Versionsvergleich bleibt fair.
- **Abgewiesene Ereignisse** werden als `_429` je Stunde, Gerät und OS sichtbar.
- **Unbekannte Ereignisse:** Ohne diese Worker-Änderung antwortet der alte Worker auf go2/menu/err mit 422. Das Spiel ignoriert die Antwort (funnel.ts:91, `.catch`) [b].
- Lokal geprüft sind nur die reinen Funktionen, mit Node und Beispiel-User-Agents [b: `scratch/seg/t.mjs`]: iPhone → m/ios, Android-Handy → m/and, Android-Tablet → t/and, Android-WebView → m/and, Windows → d/win, Mac → d/mac, ChromeOS → d/cros, Linux → d/oth, iPad im Desktop-Modus → d/mac (am Server nicht unterscheidbar).

### 5.3 Stufe 2: Client (in v7.0)

Grundsätze [b-Begründung: Der Bild-für-Bild-Standard von 6.2.3 vergleicht auch Trichter-Meldungen, Netz-Aufrufe und Speicher-Schlüssel, update-v6.2.3.md:50 @53ef6f0; 6.2.2 nahm "Gerät vom SDK" bewusst zurück, RELEASES.md:23]:
- **Gerät und OS nur aus dem User-Agent**, am Server zur Sendezeit (Stufe 1). Kein `systemInfo`, keine `postMessage` an die Seite.
- **Keine neuen Speicher-Schlüssel.** Neue Ereignisse laufen über `Funnel.hit()` und landen im bestehenden Feld `done` von `shred-park-funnel`.
- **Nichts Neues vor oder in Lauf 1** (Ausnahme: `err` nach einem Fehler, siehe unten). Die Meldungen von open, play und run1 bleiben Byte für Byte gleich.

Neu:
- `go2` beim zweiten Drop-in (= Lauf 2 gestartet). Damit trennt man "geht an der Karte" von "geht in Lauf 2".
- `menu` beim ersten Menü-Bild, aber nur wenn `save.runs ≥ 1`. Sonst käme die Meldung bei Pause → Menu mitten in Lauf 1.
- `err` im try/catch aus S4. Diese Meldung kann auch in Lauf 1 kommen, aber nur nach einem Fehler, der das Spiel heute einfriert.
- `back` bekommt `c` (= bestehendes Feld `first`, lokaler erster Tag) und `dd` (Tage seit `first`), beides beim Senden berechnet. `back` sendet nur ein wiederkehrendes Gerät beim Start, nie ein neuer Spieler in Lauf 1.

Skizze für `src/funnel.ts` (gegen `268d1f6`, nicht angewendet):

```diff
@@ -53,6 +53,7 @@ constructor(veteran: boolean) {
     if (st.last !== day && st.first !== day) {
       st.last = day;
       this.store();
-      this.send('back');
+      // c und dd nur beim Senden berechnet, aus dem bestehenden Feld "first"; kein neuer Schlüssel
+      this.send('back', st.first ? { c: st.first, dd: ddBucket(st.first, day) } : {});
     }
@@ -88,7 +89,7 @@
-  private send(ev: string) {
+  private send(ev: string, extra: Record<string, string> = {}) {
     if (!URL_BASE) return;
     try {
-      fetch(URL_BASE + '/event', { ..., body: JSON.stringify({ ev, v: __APP_VERSION__ }), keepalive: true }).catch(() => {});
+      fetch(URL_BASE + '/event', { ..., body: JSON.stringify({ ev, v: __APP_VERSION__, ...extra }), keepalive: true }).catch(() => {});
@@ +
+/** Tage zwischen zwei lokalen Kalendertagen "YYYY-MM-DD" als Stufe 1..7, 8-29, 30+ */
+function ddBucket(a: string, b: string) {
+  const d = Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
+  return d <= 7 ? String(Math.max(1, d)) : d < 30 ? '8-29' : '30+';
+}
```

In `src/game.ts` drei Aufrufe: `this.funnel?.hit('go2')` beim Drop-in, wenn `save.runs === 1`; `this.funnel?.hit('menu')` beim ersten Menü-Bild, wenn `save.runs >= 1`; `this.funnel?.hit('err')` im Fehler-Schutz (S4).

**Nur nach ausdrücklicher Entscheidung, als riskant bewertet** (neue Netz-Aufrufe oder geänderte Meldungen vor bzw. in Lauf 1): `boot` (Modulstart), `gate` (Tor sichtbar), `exit` (Stufe beim Verlassen per `pagehide`/`visibilitychange`), Ausrichtung als Feld bei open/play/run1, Fahrzeit-Stufe und Stürze bei run1. Sie würden zeigen, wo Mobile vor Lauf 1 verliert. Ersatz ohne Risiko: der Portal-Funnel je Gerät (C1).

**Bild-für-Bild-Prüfung für v7:** wie 6.2.3 (PC ruhig, PC folgt dem Tutorial, Handy quer) **plus Handy hochkant 390×844**. Die Prüfung von 6.2.3 hatte kein Hochkant [b: update-v6.2.3.md:50 @53ef6f0], das Spiel läuft aber quer und hoch [b: ANLEITUNG.md:28].

### 5.4 Auswertung

Die Abfragen führt der Entwickler aus mit `npx wrangler d1 execute shred-park-lb --remote --command "<SQL>"`. Der Befehl führt die Abfrage in der echten Datenbank aus; er liest nur und zählt gegen das Lese-Kontingent.

```sql
-- A: je Version/Gerät/OS ab dem Deploy des Workers
SELECT v, dev, os, SUM(n*(ev='play')) AS play,
  ROUND(100.0*SUM(n*(ev='run1'))/SUM(n*(ev='play')),1) AS run1,
  ROUND(100.0*SUM(n*(ev='run2'))/SUM(n*(ev='run1')),1) AS run2_of_run1,
  SUM(n*(ev='_429')) AS rejected
FROM funnel_hv WHERE h >= :deploy_hour GROUP BY v, dev, os ORDER BY v, play DESC;
-- B: Tageszeit je Version (nur gemeinsame Stunden vergleichen)
SELECT v, h % 24 AS utc_h, SUM(n*(ev='play')) AS play, SUM(n*(ev='run1')) AS run1
FROM funnel_hv WHERE h >= :from GROUP BY v, utc_h;
-- C: Karte oder Lauf 2? (ab v7.0) run1 -> go2 -> run2 je Gerät
SELECT dev, SUM(n*(ev='run1')) run1, SUM(n*(ev='go2')) go2, SUM(n*(ev='run2')) run2
FROM funnel_hv WHERE v >= '7.0.0' GROUP BY dev;
-- D: D1-Näherung je Gerät (Kohorte lokal, Nenner "open" je UTC-Tag; :d2 höchstens heute minus 2 Tage)
SELECT dev,
  SUM(CASE WHEN src='o' THEN n END) AS opened,
  SUM(CASE WHEN src='r' THEN n END) AS back_d1,
  ROUND(100.0*SUM(CASE WHEN src='r' THEN n END)/SUM(CASE WHEN src='o' THEN n END),2) AS d1
FROM (SELECT 'o' AS src, dev, n FROM funnel_hv WHERE ev='open' AND date(h*3600,'unixepoch') BETWEEN :d1 AND :d2
      UNION ALL SELECT 'r', dev, n FROM funnel_ret WHERE dd='1' AND c BETWEEN :d1 AND :d2)
GROUP BY dev;
```

**Gegen die CG-Werte lesen** [b Definitionen, v Zerlegung]:
- **Conversion:** CG ≈ (Besuch → Laden) × (Laden → Spielbeginn) × (Spielbeginn → 1 min). Unser run1/play ist eine untere Grenze für den letzten Faktor. Liegt unser Mobile-Wert deutlich über dem CG-Wert von 52,2 % [b: Entwickler], sitzt der Verlust vor dem Spiel (Play Now, Seite, Laden).
- **D1:** Unsere Näherung mischt lokale und UTC-Tage und kennt keine Inkognito-Fälle. Sie zeigt nur Richtungen. Liegt sie auf Desktop innerhalb von etwa ±2 Standardfehlern des CG-Werts, sind die Aufteilungen brauchbar.
- **Spielzeit:** t5/t15/t30 sind Fahrzeit und zeigen nur die Richtung (2.2).

### 5.5 Wie lange es dauert, bis man etwas sieht

Grundlage [v]: 250–400 Geräte mit "play" je Tag, je Gerät etwa die Hälfte. Rechnung aus den Funnel-Zeiten: 6.2 hatte 169 "play" in etwa 16,5 h, 6.2.1 63 in 3,7 h, 6.2.2 49 in 2,25 h, also 10–22 je Stunde [b: Entwickler; RELEASES.md].

Gruppengröße bei 80 % Power und α = 5 % zweiseitig [v, Rechnung: Normal-Näherung für zwei Anteile]:
- Lauf 1 fertig 82 → 77 % (5 pp): etwa 1.020 je Gruppe; 10 pp: etwa 280.
- run2/run1 bei 67–75 %: 5 pp etwa 1.250–1.440 je Gruppe; 10 pp etwa 330–370.
- D1 2,90 → 3,90 %: etwa 5.150 je Gruppe; Desktop bis zum CG-Punkt (3,47 %): etwa 14.900; Mobile bis zum CG-Punkt (6,25 %): etwa 2.020.
- Gegen die festen 323 Spieler von 6.1.1 sind 5 pp nicht nachweisbar; die Power liegt höchstens bei etwa 65 %.

| Frage | Quelle | sichtbar ab [v, Rechnung wie oben] |
|---|---|---|
| run1/play, 6.2.3 gegen 6.2.2 | `funnel_v` gesamt | Unterschied von etwa 9 pp nach je 300 gegen 150 "play" (2 Standardfehler); je Gerät nur zum Lesen |
| Wo Mobile verliert (vor oder nach dem Laden) | CG-Portal je Gerät | sofort, wenn das Portal es zeigt |
| run2/run1 nach dem Karten-Fix | `funnel_hv` | 10 pp nach etwa 2,5–4 Tagen je Gerät; 5 pp erst nach 9–15 Tagen je Gerät, also nicht im Fenster |
| Karte oder Lauf 2 (go2) | `funnel_hv` | grobe Anteile nach 2–3 Tagen |
| D1-Näherung | `funnel_ret` + `funnel_hv` | Kohorte + 2 Tage; bis 25.12. nur große Unterschiede (≥ 2–3 pp) |
| iOS gegen Android | `funnel_hv` | run1/play, 5 pp: etwa 1.020 je Gruppe; bei etwa 15 % iOS-Anteil an allen Plays [v] sind das 38–60 iOS-Plays je Tag, also etwa 17–27 Tage (2,5–4 Wochen). Für run2/run1 deutlich länger |
| CTR | CG-Portal | Desktop +0,62 pp nach etwa 1 Tag; Mobile +0,28 pp erst nach 9–11 Tagen (3.4) |

**Folgerungen:**
- Je Gerät sind bis zum 25.12. nur Unterschiede ab etwa 6,5–10 pp zwischen Versionen erkennbar [v, Rechnung: je Gerät etwa 125–200 "play" am Tag, je Version 2–3 Tage, also etwa 250–600 je Gruppe (125 × 2 bis 200 × 3); 5 pp brauchen etwa 1.020 je Gruppe (oben), der kleinste erkennbare Unterschied wächst mit √(1.020/n): bei 600 etwa 6,5 pp, bei 250 etwa 10 pp].
- Das Portal aktualisiert täglich, D1 kommt 1–2 Tage später (2.2) [b: basic-launch-metrics, artwork-experiments]. Jede Abbruch-Regel kann also frühestens am Folgetag greifen.
- Vorab drei Hauptvergleiche festlegen: Mobile gegen Desktop, iOS gegen Android, run2/run1 vor und nach der Karte. Alles andere nur erkundend lesen, sonst entstehen Zufallstreffer.

### 5.6 Datenschutz, Kontingent, Reihenfolge

- **Datenschutz:** Gespeichert werden nur Zähler. Keine Kennung, keine IP (die gesalzene IP-Prüfsumme bleibt nur für die Bremse), kein User-Agent (nur Gerät und 6 OS-Familien), kein Land, keine Sprache. Zwei Ereignisse desselben Geräts lassen sich am Server nicht verbinden. CG verlangt einen Datenschutz-Hinweis nur bei "additional personal data beyond the events in our SDK" [b: /requirements/technical]. Das trifft vermutlich nicht zu [v]; die rechtliche Bewertung liegt beim Entwickler.
- **D1-Kontingent (Cloudflare, Free-Plan):** 100.000 geschriebene Zeilen je Tag und Konto; Index-Schreibungen zählen als weitere Zeilen; Reset um 00:00 UTC; darüber schlagen Abfragen fehl [b: developers.cloudflare.com/d1/platform/pricing, 17.12.2026]. Stufe 1 fügt je Ereignis ein Upsert hinzu, mit Index etwa 2 Zeilen. Bei 1.000–2.000 Ereignissen je Tag sind das grob 2.000–4.000 Zeilen mehr [v, Rechnung: 250–400 Geräte × 4–5 Ereignisse]. Auch abgewiesene Ereignisse (`_429`) schreiben dann eine Zeile mehr; bei einem Angreifer steigt die Last also etwas schneller als heute [v]. Wird die Grenze doch erreicht, fällt auch die Bestenliste bis 00:00 UTC aus.
- **Reihenfolge**, im Ordner `server` (jede Zeile: Befehl und was er tut):
  - `npm run db:local`: legt die lokale Test-Datenbank aus `schema.sql` an.
  - `npx wrangler d1 execute shred-park-lb --local --file=migrate-funnel-hv.sql`: legt die zwei neuen Tabellen nur lokal an.
  - `npm run dev`: startet den Worker lokal (http://127.0.0.1:8787) mit der lokalen Datenbank.
  - `curl -s -X POST http://127.0.0.1:8787/event -H 'origin: http://localhost' -H 'content-type: application/json' -H 'user-agent: Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)' -d '{"ev":"play","v":"6.2.3"}'`: schickt ein Test-Ereignis an den lokalen Worker. Ohne den Kopf `origin` antwortet der Worker mit 403 (worker.ts:315).
  - Dasselbe mit `{"ev":"back","v":"7.0.0","c":"2026-12-19","dd":"1"}` und `{"ev":"go2","v":"7.0.0"}`: prüft `funnel_ret` und die eigene Bremse.
  - `npx wrangler d1 execute shred-park-lb --local --command "SELECT * FROM funnel_hv"`: liest die lokalen Zähler.
  - Den Test einmal **ohne** Migration wiederholen: Die alten Zähler (`funnel`, `funnel_v`) müssen trotzdem steigen.
  - `npm run check`: prüft die Typen des Workers.
  - Nur der Entwickler, wenn er sich dafür entscheidet: `npx wrangler d1 execute shred-park-lb --remote --file=migrate-funnel-hv.sql` legt die zwei Tabellen in der echten Datenbank an, ohne bestehende zu ändern; `npm run deploy` lädt den neuen Worker hoch; `npx wrangler tail` zeigt danach die Logs des echten Workers live (nötig, weil die Logs abgeschaltet sind).
  - Die Reihenfolge ist robust: Ein alter Worker ignoriert neue Felder, ein neuer Worker ohne Tabellen verliert nur die neuen Zähler.

---

## 6. Plan für Version 7

### 6.1 Maßnahmen nach Priorität

| Prio | Maßnahme | Wert / Gerät | Wann (6.4) | Erwartete Wirkung [v] | Risiko für Lauf 1 | Aufwand [v] | Macht es leichter? |
|---|---|---|---|---|---|---|---|
| 1 | **Art-Update A1–A3** (Cover, Videos, Weihnachts-Variante) | CTR, D+M | Do 17.12. abends | Chance auf +1 Punkt: Desktop etwa 30 %, Mobile etwa 40–50 % | keins (nur die Seite) | M (Entwürfe da, Kapitel 8) | nein |
| 2 | **Portal lesen (C1)** | Conversion M, alle | Do 17.12. abends | keine direkte; entscheidet über C2 und den Start-Pfad | keins | 30–60 min | nein |
| 3 | **6.2.3 live (S5/C4)**; liegt schon auf main (`53ef6f0`) [b: git] | alle | Fr 18.12. vormittags | klein; Lauf 1 näher an 6.1.1 | niedrig: Bild für Bild geprüft, hochkant nicht (heute Abend nachholen) | fertig | nein |
| 4 | **Worker Stufe 1** (Vorschlag, Kapitel 5) | Messung | Fr 18.12. früh, nur wenn der Entwickler es entscheidet | keine direkte; macht Abbruch-Regeln je Gerät möglich | keins (nur Server) | S | nein |
| 5 | **Karte S1 + S3** (keine Sprünge, Countdown robust) | Spielzeit, D+M | **v7.0**, Fr 18.12. abends; S1 nur, wenn die Messung um 14 Uhr sauber ist, sonst S1 allein am Mo 21.12. oder nach dem 25.12. (6.4) | run2/run1 +1–3 pp, Spielzeit grob +3–12 s [v, Rechnung: Modell 3.1, +1 pp ≈ +3–4 s] | 0: Lauf 1 Bild für Bild wie 6.2.3; die Karte kommt danach | S (½ Tag + Messung) + XS | nein |
| 6 | **Fehler-Schutz S4** | Spielzeit, Conversion, D1 | **v7.0** | einige Zehntel pp | 0 ohne Fehler | S | nein |
| 7 | **Kompakte Karte S2** (Knöpfe im Bild bei ≤ 520 px) | Spielzeit, M quer, D wenig | **v7.1**, Sa 19.12. abends | run2/run1 +1–2 pp gesamt, vor allem Handy quer; mit S1 + S3 zusammen +2–5 pp und +6–20 s [v, Rechnung: Modell 3.1, +1 pp ≈ +3–4 s, also 2 × 3 bis 5 × 4 s] | 0: die Karte kommt nach Lauf 1 | S–M (1 Tag) | nein |
| 8 | **Morgen-Zeile T1 + Reihenfolge T2** | D1, D+M | **v7.2**, So 20.12. mittags | D1 +0,2–0,8 pp | 0 (ab Lauf 2) | XS | nein: gleiche Flake-Summe über die Reihe, bis zu jedem Tag im Mittel nicht mehr Flakes (T2 in 3.2 b) |
| 9 | **Erste Abholung auf der Karte T3, nur kosmetisch** (nur mit T2) | D1 | **v7.2** | macht T1 einlösbar | 0 | S | nein: nur die erste Abholung (Kiste), startet keine Serie, Doppelte gegen Skins, keine Flakes |
| 10 | **Tagesliste-Text T4** | D1 | **v7.2** | klein | 0 | XS | nein |
| 11 | **Client-Messung Stufe 2** (go2, menu, err, back mit c/dd) | Messung | **v7.0**, nur wenn Worker Stufe 1 kommt | keine direkte; trennt Karte und Lauf 2 | 0: nichts Neues vor oder in Lauf 1 | S | nein |

Ausdrücklich **nicht** in dieser Liste:
- **S6** (Grafikstufe speichern) braucht eine ausdrückliche Entscheidung des Entwicklers und ist nicht empfohlen (3.1 b).
- **C5, C6, C9** ändern Ladebildschirm oder Netz vor bzw. in Lauf 1 und sind riskant. **C7** ist gestrichen.
- **S7** (iOS-Ton ab Lauf 2) nur mit echtem iPhone, optional am 21.12.
- **boot, gate, exit** nur nach ausdrücklicher Entscheidung (5.3).

### 6.2 Zeitrechnung [v, außer markiert]

- **Periode:** ab dem Neustart am 17.12. (Uhrzeit unbekannt; angenommen ~11:35 mit 6.2.2) bis frühestens etwa 24.12.; Entscheidung um den 25.12. [b: Entwickler].
- **Wann ein Release wirkt:** Spielzeit und Conversion ab dem Release; D1 nur für Kohorten ab dem Release, sichtbar 1–2 Tage später [b: basic-launch-metrics, artwork-experiments].
- **Anteil an der Periode** [v, Rechnung: Periode 17.12. ~11:35 bis 24.12. ~11:35]:
  - Art am Do 17.12. abends (20–22 Uhr): etwa 6,6 von 7 Tagen.
  - 6.2.3 am Fr 18.12. um etwa 10 Uhr: etwa 6,1.
  - v7.0 am Fr 18.12. abends (18–20 Uhr): etwa 5,7 Tage; wenn es erst Sa 19.12. um 10 Uhr wird: etwa 5,1.
  - v7.1 (S2) am Sa 19.12. abends (18–20 Uhr): etwa 4,7.
  - v7.2 (T1–T4) am So 20.12. mittags: etwa 4,0 Tage und etwa 3,5–4 von 7 D1-Kohorten (20.–23.12.).
  - Zum Vergleich der frühere Plan: v7.0 erst Sa 19.12. mit etwa 4,6–5,0 Tagen. Die Karte wirkt mit dem neuen Plan also etwa 0,7–1 Tag länger [v, Rechnung: 5,65–5,73 gegen 4,6–5,0].
  - Jeder Tag Verzug kostet etwa 1/7.
- **Störfaktoren:** Weihnachtsferien verändern das Publikum; Vorher-nachher-Vergleiche werden dadurch unsauber. Die alte Basis ist gemischt (3.0).

### 6.3 Realistische Punkte je Gerät [v; Chancen sind grobe Schätzungen]

**Desktop (alt 11 [b, Rechnung: Summe der alten Punkte in der Tabelle "Ausgangslage", Kapitel 3])**

| Wert | Abstand | Hebel in v7 | Chance auf +1 |
|---|---|---|---|
| Conversion 74,6 → 76,4 % | +1,8 pp (≈ 1,4 SE) | kaum, Lauf 1 ist gesperrt; 6.2.3 und S4 wenig | ~20–25 % |
| CTR 1,94 → 2,56 % | +32 % relativ | Cover und Video (A1–A3) | ~30 % |
| Spielzeit 6m07 → 6m26 | +19 s (≈ 6–8 pp Lauf 2 an den v7-Tagen ab Fr 18.12. abends, 3.1) | S1 + S3 (v7.0), S2 (v7.1); die Desktop-Iframes sind im Basic Launch vermutlich schon im Bild | ~20 % |
| D1 2,90 → 3,47 % | +0,57 pp (≈ 1 SE) | T1–T3 ab 20.12.; die alte Basis hatte Hinweise auf morgen (3.0) | ~20 % |

Erwartet etwa 12 Punkte (Spanne 10–14) [v, Rechnung: 11 + Summe der Chancen 0,9–0,95]. 14 Punkte mit etwa 4 % (Spanne 3–6 %) [v, Rechnung: Chancen aus der Tabelle (20–25, 30, 20, 20 %), unabhängig, mindestens 3 von 4; 3,7–4,3 %].

**Mobile (alt 10 [b, Rechnung wie bei Desktop])**

| Wert | Abstand | Hebel in v7 | Chance auf +1 |
|---|---|---|---|
| Conversion 52,2 → 52,23 % | +0,03 pp (SE etwa 1,2–1,7 pp) | Hochkant-Art (wenn der Verlust bei "Play Now" liegt), 6.2.3 | ~50 % (Münzwurf) |
| CTR 3,67 → 3,95 % | +7,6 % relativ | Cover und Video, Hochkant | ~40–50 % |
| D1 4,28 → 6,25 % | +46 % relativ (≈ 2,4 SE) | T1–T3 | ~5 % |
| Spielzeit 5m18 → 6m39 | +81 s (+25 %) | S1 + S3 (v7.0), S2 quer (v7.1), S7 | ~3–5 % |

Erwartet etwa 11 Punkte (Spanne 9–12) [v, Rechnung: 10 + Summe der Chancen etwa 1,0]. 14 Punkte unter 1 % [v, Rechnung: alle vier nötig, etwa 0,5 × 0,45 × 0,05 × 0,04 ≈ 0,05 %].

**Was daraus folgt:**
- Rauschen und die gemischte Basis können auch Punkte **kosten**, besonders D1 (3.0). Die unteren Schwellen sind unbekannt (Frage 3).
- Realistisch ist "some metrics meet benchmarks". Ziel dieser Woche:
  1. keine Punkte verlieren: nichts riskieren, Lauf 1 nicht anfassen;
  2. die nahen Punkte mitnehmen: CTR auf beiden Geräten, Mobile-Conversion, Desktop-D1 bzw. -Spielzeit;
  3. eine nachvollziehbare Verbesserung zeigen, als Grundlage für eine weitere Basic-Launch-Periode.
- Parallel bei CG fragen, wie man diese Periode beantragt.

### 6.4 Schritte (jeder einzeln live und rücknehmbar)

**Version 7.0: was heute Abend und morgen gebaut, geprüft und hochgeladen wird**

Grundlage ist `53ef6f0` (6.2.3), seit heute Abend der Stand von main [b: git]. v7.0 enthält nur Teile, die nach Lauf 1 wirken oder ohne Fehler keine Bilder ändern, und die nach den Schätzungen in 3.1 b zusammen in gut einem Arbeitstag fertig und prüfbar sind [v]:

| Teil | Inhalt (Einzelheiten 3.1 b, 5.3) | Aufwand [v] | Lauf 1 | Leichter? |
|---|---|---|---|---|
| **S3** | Countdown robust: Wiederhol-Ereignisse (`e.repeat`) und Fahrtasten in der ersten ~1 s brechen nicht ab, eine Scroll-Geste auch nicht | XS | unverändert: wirkt nur bei offener Karte (`endShown`, game.ts:252-254, 292) [b] | nein |
| **S4** | Fehler-Schutz: try/catch um `game.frame` (main.ts:10-17) mit einmaligem "err"; bei `webglcontextlost` Pause | S | ohne Fehler gleiche Bilder; Prüfung Bild für Bild | nein |
| **S1** | Karte ohne Sprünge: Stash `82829fd` von Hand auf `53ef6f0` übertragen (ohne "Daily bonus tomorrow!"), Ursache des 100-ms-Sprungs suchen, neu messen | S (½ Tag + Messung) | unverändert: die Karte kommt nach Lauf 1 | nein |
| **Stufe 2** (nur wenn der Worker kommt, Frage 8) | go2, menu, err, back mit c/dd (5.3) | S | open, play und run1 Byte für Byte gleich | nein |

Ohne Worker bringt Stufe 2 nichts: Der alte Worker weist go2/menu/err mit 422 ab, bevor er die IP-Bremse zählt (worker.ts:252, 257), und liest bei `back` nur `ev` und `v` [b]. Schaden entsteht keiner, Nutzen aber auch nicht; dann bleibt Stufe 2 draußen, damit v7.0 so klein wie möglich ist.

**Zeitplan** (Uhrzeiten sind Planwerte [v]; hochladen und deployen nur der Entwickler):

| Wann | Was | Ergebnis |
|---|---|---|
| **Do 17.12., ab etwa 20 Uhr** | Schritt 0: Portal lesen (C1, Fragen 1–6); Art-Update A1–A3 hochladen, alte Dateien aufheben; vorher die Punkte aus Kapitel 8 klären (Videos mit dem Cover als erstem Bild, Skizze C nicht unverändert) | Art live; Richtung für C2 |
| Do 17.12., abends | Handy hochkant 390×844 für 6.2.3 Bild für Bild prüfen (fehlte in der 6.2.3-Prüfung [b: update-v6.2.3.md:50 @53ef6f0]) | Voraussetzung für Schritt 2 |
| Do 17.12., abends | v7-Branch auf `53ef6f0`; S3 und S4 bauen; `tsc` | S3 + S4 fertig, noch nicht hochgeladen |
| Do 17.12., bis morgen früh | Entscheidungen des Entwicklers: Fragen 8 (Worker), 9 (6.2.3), 15 (Stash), dazu 12 und 17 für v7.1/v7.2 | Umfang von v7.0 steht fest |
| **Fr 18.12., etwa 8–10 Uhr** | Schritt 1 (nur wenn entschieden): Worker Stufe 1, Migration zuerst | Messung je Gerät läuft |
| Fr 18.12., etwa 10 Uhr | Schritt 2: 6.2.3 hochladen | 6.2.3 live |
| Fr 18.12., etwa 9–14 Uhr | S1 übertragen und messen: Karte auf **22 Ansichten** = 11 Größen × Bestenliste erreichbar bzw. gestört. Die 11 Größen sind die 8 aus der bisherigen Messung (390×844, 360×640, 320×568, 568×320, 667×375, 844×390, 821×462, 1366×768; zusammen die 16 Ansichten in out30_v623.json [b]) und neu 907×510, 800×450 und 1080×607. Jede Ansicht mit und ohne "Double it"; Stufe 2 einbauen, falls der Worker kommt | Messdatei ohne Sprung |
| Fr 18.12., etwa 14 Uhr | **Entscheidung S1:** kein Sprung und "Ride again" nach der 0,45-s-Sperre ruhig? Ja: S1 bleibt in v7.0. Nein: v7.0 ohne S1. S1 kommt dann **nicht** mit S2 in v7.1 (das wäre wieder ein großes Kartenpaket, siehe unten), sondern allein am Mo 21.12. (Schritt 6 c) oder nach dem 25.12. | Umfang v7.0 endgültig |
| Fr 18.12., etwa 14–17:30 Uhr | Lauf 1 Bild für Bild gegen 6.2.3 auf PC ruhig, PC Tutorial, Handy quer **und Handy hochkant 390×844**; Trichter-Meldungen, Netz-Aufrufe und Speicher-Schlüssel in Lauf 1 gleich; Spam-Bot; `tsc`; Build | Prüfprotokoll |
| **Fr 18.12., etwa 18–20 Uhr** | Schritt 3: v7.0 hochladen, wenn jede Prüfung bestanden ist; sonst kein Release am Freitag, Fehler beheben, frühestens Sa 19.12. vormittags | v7.0 live |

**Warum der Rest später kommt oder wegbleibt:**
- **Kein Release schon heute Abend:** Für v7.0 fehlen heute noch die Messung der Karte und die Bild-für-Bild-Prüfung von Lauf 1 in den vier Prüf-Fällen (PC ruhig, PC Tutorial, Handy quer, Handy hochkant). Ein ungeprüfter Release gefährdet genau das, was gesperrt ist [v].
- **S2 (Knöpfe im Bild) erst in v7.1, Sa 19.12.:** etwa 1 Tag Aufwand [v] plus Messung auf denselben 22 Ansichten wie S1. S2 baut die Karte bei ≤ 520 px um. Zusammen mit S1 in einem Release wäre es wieder ein großes Kartenpaket wie 6.2, dessen Wirkung sich keiner Änderung zuordnen ließ [b: analyse-v6.2.3.md:22 @53ef6f0]. Darum kommen S1 und S2 nie im selben Release, auch nicht im Rückfall.
- **S1, falls die Messung am Fr um 14 Uhr nicht sauber ist:** allein am Mo 21.12. (Schritt 6 c) oder nach dem 25.12. Am Mo wirkt S1 nur noch etwa 2,6–2,7 von 7 Tagen [v, Rechnung: Mo 21.12. 18–20 Uhr bis 24.12. ~11:35] und muss auf den Stand von v7.2 übertragen und neu gemessen werden [v].
- **T1–T4 (Morgen-Zeile) erst in v7.2, So 20.12.:** T1 braucht S2 live, sonst schiebt die Zeile "Menu" auf Handys quer aus dem Bild (3.2 b) [b: analyse-v6.2.3.md:79 @53ef6f0]. T2/T3 brauchen die Zustimmung zu Frage 12 und eine Prüfung der Flake-Summen. Früher geht es nur mit der Alternative unten.
- **S7 (iOS-Ton ab Lauf 2):** braucht ein echtes iPhone; höchstens Mo 21.12. (Schritt 6).
- **C5, C6, C9:** ändern Ladebildschirm oder Netz vor bzw. in Lauf 1; riskant, nur nach Entscheidung (Schritt 6 a).
- **S6:** ändert die Schwierigkeit; nicht empfohlen.
- **Track B** (S8, S9, T6–T10): je 2–8 Tage [b: docs/ideen-20.md:38-41] bzw. S–M [v]; nach dem 25.12.

Abbruch-Regeln gelten **kumuliert** seit dem Schritt und werden **einmal täglich nach der Portal-Aktualisierung** gelesen: Abbruch, wenn der Unterschied größer als 2 Standardfehler des Unterschieds ist [v, Rechnung jeweils angegeben]. "2 Tage in Folge schlechter" wäre bei 50/50-Zufall in etwa 25 % der Fälle erfüllt [b, Rechnung: 0,5 × 0,5] und ist darum kein Kriterium.

| Schritt | Wann | Inhalt | Voraussetzung | Abbruch-Kriterium | Rückweg |
|---|---|---|---|---|---|
| **0** | Do 17.12. abends | Portal-Prüfungen (C1, Fragen 1–6) + **Art-Update** A1–A3; alte Dateien aufheben | Art nach den CG-Regeln, ehrlich (Videos beginnen mit dem Cover, nur der Titel als Text, Kapitel 8); Freigabe durch den Entwickler | CTR je Gerät kumuliert unter dem Wert vom 11.–16.12.: nach 2 Tagen Desktop um mehr als etwa 0,25 pp, Mobile um mehr als etwa 0,4 pp [v, Rechnung: 2 SE bei etwa 10.000 bzw. 7.000 Impressions je Tag]; Mobile-Conversion kumuliert um mehr als etwa 5 pp unter 52,2 % [v, Rechnung: 2 SE nach 2 Tagen] | altes Art hochladen (geht sofort live) |
| **1** | Fr 18.12. früh (etwa 8–10 Uhr) | **Worker Stufe 1**, nur wenn der Entwickler sich dafür entscheidet und selbst deployt; Migration zuerst | lokal getestet, auch ohne Migration, curl mit Kopf `origin` | Fehler in `wrangler tail`; `/submit`, `/ghosts` oder `/top` gestört; Schreibzeilen über 50 % des Kontingents | alten Worker deployen (die Tabellen stören nicht) |
| **2** | Fr 18.12. vormittags (etwa 10 Uhr) | **6.2.3** wie gebaut; liegt auf main (`53ef6f0`) [b: git] | Bild für Bild geprüft (PC ruhig, PC Tutorial, Handy quer) und mit Spam-Bot [b: update-v6.2.3.md:50-51 @53ef6f0]; Handy hochkant heute Abend nachholen [v: Empfehlung] | run1/play gesamt (`funnel_v`) kumuliert mehr als 2 SE unter 6.2.2, also etwa 9 pp bei 300 gegen 150 "play" [v, Rechnung]; CG-Absturzrate über 1 %. 6.2.3 läuft nur bis zum Abend allein, etwa 8–10 h mit etwa 80–220 "play" [v, Rechnung: 8 h × 10 bis 10 h × 22 je Stunde]. Weil v7.0 Lauf 1 Bild für Bild gleich lässt, zählen run1/play von 6.2.3 und v7.0 für diese Regel zusammen [v]. Je Gerät nur lesen: Mit dem Worker um 8–10 Uhr gibt es vor 6.2.3 nur 0–2 h Basis, also höchstens etwa 22 Plays je Gerät [v, Rechnung: 10–22 je Stunde, halbiert] | 6.2.2-ZIP |
| **3** | Fr 18.12. abends (etwa 18–20 Uhr); sonst frühestens Sa 19.12. vormittags | **v7.0** = S1 + S3 + S4 (+ Client-Messung Stufe 2, wenn der Worker kommt); ohne S1, wenn die Messung um 14 Uhr nicht sauber ist (S1 dann allein in Schritt 6 c oder nach dem 25.12.) | wie im Zeitplan oben: Karte auf den 22 Ansichten gemessen, mit und ohne "Double it"; Lauf 1 Bild für Bild = 6.2.3 auf PC ruhig, PC Tutorial, Handy quer **und Handy hochkant 390×844**; Spam-Bot weiter etwa 26–31 Stürze/min wie 6.2.3 [b: update-v6.2.3.md:51 @53ef6f0]; `tsc` ohne Fehler | run1/play wie Schritt 2 (gemeinsam mit 6.2.3); run2/run1 gesamt kumuliert mehr als 2 SE unter 6.2.2 und 6.2.3 zusammen (im Basic Launch ist die Karte bis auf die 0,45-s-Sperre gleich [b: RELEASES.md:24 @53ef6f0; Werbung aus, 2.1]), also etwa 7 pp bei je 350 "run1" [v, Rechnung]; neue Fehler in "err" | 6.2.3 |
| **4** | Sa 19.12. abends (etwa 18–20 Uhr) | **v7.1** = S2 (kompakte Karte ≤ 520 px) allein; S1 nie im selben Release (siehe oben) | Karte erneut gemessen, Knöpfe auf allen 22 Ansichten im Bild, ohne Sprung; Lauf 1 Bild für Bild = 6.2.3 in den vier Prüf-Fällen; `tsc` | run1/play wie Schritt 2; run2/run1 gesamt kumuliert mehr als 2 SE unter v7.0, also etwa 7 pp bei je 350 "run1" [v, Rechnung]; Mobile-run2/run1 aus `funnel_hv` nur lesen | v7.0 |
| **5** | So 20.12. mittags | **v7.2** = T1 + T2 + T3 (kosmetisch) + T4 | S2 live (Platz auf der Karte); Karte erneut gemessen; Flake-Summen von T2/T3 geprüft; Frage 12 bestätigt | wie Schritt 4; D1-Näherung frühestens Kohorte + 2 Tage und nur bei großen Unterschieden | v7.1 |
| **6** | Mo 21.12., optional, höchstens eins | **(a) Start-Pfad C5/C6**, nur wenn das Portal einen Mobile-Verlust zwischen Ladebeginn und Spielbeginn zeigt, **riskant** (ändert Ladebildschirm und Netz vor bzw. in Lauf 1); **oder (b) S7** iOS-Ton ab Lauf 2; **oder (c) S1 allein**, nur wenn es nicht in v7.0 kam. Dann hat (c) Vorrang, weil es Lauf 1 nicht berührt [v] | (a) Bild-für-Bild-Test inklusive hochkant; (b) echtes iPhone, Lauf 1 stumm wie 6.1.1; (c) S1 auf den Stand von v7.2 übertragen, Karte auf den 22 Ansichten ohne Sprung, Lauf 1 Bild für Bild = 6.2.3 in den vier Prüf-Fällen | (a), (b): Mobile-run1/play kumuliert mehr als 2 SE schlechter; CG-Ladeabsturz steigt; laute Musik auffällig. (c): run2/run1 gesamt kumuliert mehr als 2 SE unter v7.2 | v7.2 |
| **Freeze** | ab Di 22.12. bis zur Entscheidung | keine Releases mehr; nur messen | – | – | – |
| **Track B** | ab 22.12. auf einem Branch | Rivale (S9), Tagespokal (T6), Regel des Tages (T8), Rookie Road 10+ (S8), Serienschutz (T9), Plattform-Bestenliste (T10, wenn eingeladen) | für eine zweite Periode oder den Full Launch; je Idee eine eigene Messung | – | – |

Warum drei kleine Releases (v7.0, v7.1, v7.2):
- docs/ideen-20.md:30 verlangt "Jede Idee einzeln ausliefern, nicht drei auf einmal" [b]. 6.2 kam als großes Paket [b: RELEASES.md], und danach ließ sich der Rückgang keiner Änderung mehr zuordnen [b: analyse-v6.2.3.md:22 @53ef6f0].
- v7.0 ist der kleine, sichere Teil der Karte (Spielzeit) und kann schon morgen live gehen, wenn jede Prüfung bestanden ist. v7.1 baut die Karte für kleine Bildschirme um (Spielzeit, Handy quer). v7.2 ist der Morgen-Haken (D1). Innerhalb von v7.2 gehören T1–T3 zusammen: T1 ohne T3 wäre nicht einlösbar.
- Jeder Schritt hat einen eigenen Rückweg auf den vorigen Stand. Lauf 1 bleibt in allen drei Bild für Bild wie 6.2.3, und keiner macht das Spiel leichter (Spalte "Leichter?" in 3.1 b und 3.2 b).
- **Alternative (Entscheidung des Entwicklers):** T1–T4 schon mit v7.1 am Sa 19.12. Das bringt etwa eine D1-Kohorte mehr [v, Rechnung: Sa abends statt So mittags, 6.2], aber die Wirkung von kompakter Karte und Morgen-Zeile ist dann nicht mehr zu trennen. T1–T4 schon in v7.0 geht nicht, weil S2 dann noch fehlt.

### 6.5 Was nicht kommt (vor dem 25.12.)

- **Alles, was Lauf 1 ändert:** Steuerung, Physik, Tor, Tutorial, Kamera, Pixeldichte oder Ton in Lauf 1, "nur quer", Touch-Erkennung über das SDK (CG rät dazu [b], aber 6.2.2 ist bewusst auf 6.1.1 zurück; das gehört zur Full-Launch-QA).
- **Neue Oberfläche am Play-Knopf** oder Fenster vor dem ersten Lauf.
- **AUTO_AGAIN kürzen** oder AFK begrenzen.
- **Zusätzliche Flakes**, Upgrades, Revives, schnellere Boards früher, weichere Physik.
- **Schwierigkeit ändern**, auch nicht in Richtung schwerer (S6 nur mit ausdrücklicher Entscheidung).
- **Kisten-Timer.**
- **Große Server-Ideen:** Pokal, Rivale, Regel des Tages; sie gehen nach Track B.
- **Werbung:** Im Basic Launch ist sie aus. Für den Full Launch ist die Pacing-Logik da (game.ts:675-680).

### 6.6 Was zuerst gemessen werden muss

1. **CG-Portal je Gerät:** visited → loading started → playing started → 1 min, dazu Ladezeit und Abstürze. Das entscheidet über Schritt 6 (a) in 6.4 und über das Gewicht von C2.
2. **Grundlinie:** run1/play gesamt für 6.2.2, dann 6.2.3 (`funnel_v`); je Gerät aus `funnel_hv`, falls Stufe 1 kommt.
3. **Anteile** von Desktop, Mobile und Tablet und von iOS (Portal oder Stufe 1).

---

## 7. Offene Fragen an den Entwickler

Für den Plan heute Abend und morgen zuerst nötig: **8, 9 und 15** (Umfang von v7.0), dann **12 und 17** (v7.1/v7.2) und **7** (Art heute Abend).

1. Um wie viel Uhr wurde der Basic Launch am 17.12. neu gestartet, vor oder nach 6.2.2 (11:35)? Zeigt das Portal Beginn und Ende der Periode?
2. Woher stammt "mindestens 14/20 je Gerät"? Gilt es je Gerät oder gesamt?
3. Wie sieht die ganze Schwellen-Tabelle je Gerät aus, **auch die unteren Schwellen**? Wie nah sind wir am Verlust eines Punktes, etwa Desktop-Conversion 4 → 3?
4. Aus welchem Zeitraum stammen 461 Besuche / 356 Ladestarts, und wie teilen sie sich auf die Geräte auf?
5. Zeigt das Portal die Spielzeit als Median oder Verteilung je Gerät und den Anteil der Plays unter 1 min?
6. Wie viele Plays kommen von Desktop, Mobile und Tablet? Zählen Tablets als Mobile?
7. Sollen die Cover und Videos aus thumbs-v7 (Kapitel 8) hoch? Ist eine Weihnachts-Variante gewünscht, und ist der Tag "Christmas" möglich? Liegen die alten Dateien zum Zurückgehen bereit? Sollen die Videos vor dem Hochladen das Cover als erstes Bild bekommen (Kapitel 8)?
8. Soll der Worker nach Kapitel 5 geändert werden (Stufe 1, später Stufe 2), und deployst du selbst? Sollen `boot`, `gate` und `exit` trotz Risiko kommen?
9. Soll 6.2.3 morgen vormittags live gehen (main steht schon auf `53ef6f0`), bevor v7.0 abends kommt? Wird heute Abend noch Handy hochkant Bild für Bild geprüft?
10. Ist die Tagesliste für alle Spieler online, sodass die Rang-Pille erscheint?
11. Gibt es ein echtes iPhone und ein Android-Gerät (Ton, Rand-Gesten, "Play Now", Iframe-Größe)? Werden die Dateien komprimiert ausgeliefert (`Content-Encoding`)? Kommt im CG-Iframe auf Desktop eine Taste ohne vorherigen Klick an?
12. Ist die Änderung am Tagesbonus in Ordnung: erste Abholung Powder Crate statt 600 Flakes (T2); nur die allererste Abholung auch auf der Karte, ohne eine Serie zu starten, Doppelte gegen Skins statt Flakes (T3)? Folge: Wer sonst schon am Tag 2 im Menü abgeholt hätte, bekommt die Flake-Stufen einen Tag später.
13. Hat CG das Spiel zu den Plattform-Bestenlisten eingeladen? Besteht Kontakt zu CG wegen einer weiteren Basic-Launch-Periode?
14. Ist ein kleiner Login-Hinweis ab Lauf 3 erwünscht (T5)?
15. Darf der Stash "6.2.4 WIP: reserved level-up and rank rows" von Hand auf `53ef6f0` übertragen werden? Falls S1 am Fr um 14 Uhr nicht sauber ist: S1 allein am Mo 21.12. (Schritt 6 c, statt C5/C6 oder S7) oder erst nach dem 25.12.?
16. Soll S6 (Grafikstufe speichern) trotz Änderung der Schwierigkeit kommen? Empfehlung: nein.
17. v7.0 (Fr 18.12.), v7.1 (S2, Sa 19.12.) und v7.2 (T1–T4, So 20.12.) getrennt, oder T1–T4 schon mit v7.1 am Sa 19.12.?

---

## 8. Vorschaubilder und Videos (thumbs-v7)

Auf demselben Branch wie dieses Dokument liegt der Ordner `thumbs-v7/`. Er enthält drei Cover-Skizzen (A Weihnachten, B "Schafft er das?", C Ghost-Rennen), jeweils in 1920×1080, 800×1200 und 800×800, und einen Kacheltest in 230 px. Dazu zwei Gameplay-Videos von je 15,8 s (1920×1080 und 1080×1620, also 16:9 und 2:3), ohne Ton. Darin fährt ein Bot eine echte Tagesstrecke mit 4 erfundenen Ghosts; Bestenliste und Server sind simuliert [b: thumbs-v7/NOTIZ.md]. Bewertung, Empfehlung und Hinweise stehen in `thumbs-v7/NOTIZ.md`. Dieses Dokument wählt keinen Entwurf aus, nennt aber, was eine Prüfung am 17.12. abends gegen die CG-Regeln und gegen NOTIZ.md gefunden hat. Hochgeladen ist davon nichts. Nach dieser Prüfung wurden am 17.12. abends die sechs Cover von A und B, der Kacheltest und NOTIZ.md überarbeitet; C und die Videos sind unverändert. Die Punkte unten gelten für diesen überarbeiteten Stand.

**Vor dem Hochladen (Schritt 0 in 6.4) zu klären:**
- **Die Videos beginnen nicht mit dem Cover.** Das erste Bild beider Videos ist eine Spielszene mit HUD [b: erstes Bild, mit ffmpeg entnommen]. CG verlangt "Use your static cover as the opening frame" [b: /requirements/game-covers], siehe A2. Vorschlag: das jeweils aktive Cover (B, später gegebenenfalls A) als kurzes Standbild voranstellen [v]. NOTIZ.md führt das jetzt unter "Vor dem Hochladen". Bis 20 s ist Platz: Längere Videos kürzt CG auf 20 s [b: /requirements/game-covers], die Entwürfe haben 15,8 s [b: NOTIZ.md].
- **Skizze C hat Text außer dem Titel:** die Namensschilder "#1 SnowQueen", "#2 Kai" und "#3 PowderPete", quer und quadratisch dazu ein Ziel-Banner ("SHRED PARK" bzw. "SHRED") [b: Bild]. Das verstößt gegen "Don't write anything else other than your game's title" [b: /requirements/game-covers], siehe A1 und 3.5 d. Außerdem berührt in allen drei Formaten ein Schild den Rand der Label-Zone [b: Bild]. C so nicht hochladen; die Schilder müssten ohne Namen und Nummern auskommen [v]. NOTIZ.md nennt beides jetzt selbst und rät, C erst nach einer Überarbeitung zu verwenden.
- **Label-Ecke.** In der freigehaltenen Zone (linke 30 % der Breite, obere 22 % der Höhe [b: NOTIZ.md]) lagen im ersten Stand von B im Hochformat Fausthandschuh und ein Teil der Mütze (etwa 24 % der Zone), im Quadrat etwa 13 %. Im überarbeiteten Stand liegen bei A und B in allen Formaten 0 Pixel vom Fahrer (Maske samt Umriss) und 0 Pixel vom Titel in der Zone [b: Messung am Bild]. C ist unverändert und berührt die Zone (siehe oben).
- **Kontrast und Gesicht.** Der äußere Rand (je 4 % jeder Seite) hat gegen den dunklen Seiten-Hintergrund (#11121c) bei A 9,0–9,6:1, bei B 15,1–15,5:1, bei C 9,6–12,3:1, beim bisherigen Cover 6,6–6,9:1; die mittlere Leuchtdichte liegt bei A etwa 0,43, B 0,72–0,74, C 0,51–0,63, bisher 0,30–0,39 [b: Messung am Bild, WCAG-Formeln; bisheriges Cover: release/crazygames/cover-*.png]. Das Gesicht ist bei 230 px Kachelbreite bei A 44–56 px breit, bei B 43–52 px, quer jeweils etwa 45 px [b: Breite von Gesichtshaut, Augen und Mund aus einer Masken-Aufnahme mit gleicher Kamera]; quer bei C etwa 25 px und auf dem bisherigen Cover etwa 22 px [b: Ablesung am 230-px-Raster]. A und B haben damit ein größeres Gesicht und mehr Kontrast als das bisherige Cover. Im ersten Stand hatte A nur etwa 3:1 und quer ein Gesicht von etwa 13 px.
- **Reihenfolge B und A.** NOTIZ.md empfiehlt B jetzt als Haupt-Cover und A nur als Feiertags-Cover nach dem Ende der Periode (etwa 24.12. bis 26.12.), danach wieder B. Wird A schon in Schritt 0 hochgeladen, misst die Periode 17.–24.12. A statt B [v, siehe 6.2].
- **Der Titel ist in allen neun Covern kleiner als bisher** [b: NOTIZ.md; Kacheltest]. 3.5 d und A1 empfehlen einen großen Titel in kräftiger Schrift. Auf echter Größe prüfen, ob er bei 230 px lesbar ist (so auch in NOTIZ.md unter "Vor dem Hochladen").
- **Datum der Tagesstrecke im Video.** NOTIZ.md nennt den 28.12.2026, ein Datum nach heute. Es ist bewusst gewählt, kein Tippfehler: Das Aufnahme-Skript stellt die Uhr auf diesen Tag, weil die Strecke früh eine XL-Schanze hat [b: `scratch/v7/vid/lib.js:2, 7`]. Die Strecke entsteht im Spiel allein aus dem UTC-Datum (game.ts:423-428) [b]; das Video zeigt also echten Spielinhalt, den Spieler am 28.12. fahren [v].

---

## Anhang A: Korrekturen gegenüber früheren Ständen

1. **Kein zweiter Neustart** [b: RELEASES.md:23; Startseite, /faq].
2. **Basis** gemischt, meist 5.x, nicht "überwiegend 6.1.1"; die alte Basis hatte zum Teil Hinweise auf morgen (3.0).
3. **"Daily bonus tomorrow!"** fehlt im finalen 6.2.3 bewusst [b: update-v6.2.3.md:21 @53ef6f0]; Zwischenstände (`06f1800`, `355caa2`) hatten die Zeile. analyse-v6.2.3.md:79 @53ef6f0 führt sie noch; das ist veraltet.
4. **"run2"** heißt zwei Läufe beendet (game.ts:1622) [b].
5. **Ergebnis-Karte:** drei Sprünge statt einem, Messung auf einem Vor-Stand von 6.2.3 mit gleicher Karte, Spalte 2 nicht immer leer (3.1). `82829fd` ist ein Stash auf `355caa2`, kein Branch-Commit (S1).
6. **Zeilennummern:** HEAD-Zeilen von game.ts entsprechen in 6.2.2: 51 → 52, 158 → 152, 162-197 → 156-191, 505 (`new Funnel`) → 465, 536-538 → 496-498, 921-922 → 838-839, 1035 → 939, 1036-1038 → 940-942, 1533 → 1433 [b: `git show 268d1f6:src/game.ts` gegen `53ef6f0`].
7. **Worker-Zeilen:** EVENTS worker.ts:45; IP-Fenster :28, EV_IP_MAX :46; GHOSTS_KEEP :50, Löschen :226, LIMIT 11 :237 [b].
8. **Code-Kommentare:** progress.ts:174-175 nimmt "1 Minute reiner Fahrzeit" an, CG misst Seitenzeit ab `onload`. game.ts:45 nennt 4 min für die Gratis-Kiste, der Code hat 10 min (game.ts:46) [b].
9. **Gestrichen:** C7 (`defer`, Gewinn etwa 0 [v]). **Ersetzt:** WebKit-Bug 259028 (behandelt keinen Ton) durch MDN und die CG-Regel; ein Apple-Forum-Beitrag durch WebKit-Bug 176045.
10. **T3 enger gefasst:** Eine Abholung auf der Karte an allen Kisten-Tagen hätte die Serie am Leben gehalten. Wer danach ins Menü geht, bekäme dann die nächste Flake-Stufe statt wieder Stufe 1, also indirekt mehr Flakes. Jetzt gilt T3 nur für die allererste Abholung und startet keine Serie (3.2 b).
11. **Plan für Version 7 vorgezogen:** v7.0 kommt jetzt Fr 18.12. abends statt Sa 19.12. und enthält nur S1, S3, S4 (+ Stufe 2, wenn der Worker kommt). S2 ist ein eigener Release v7.1 (Sa 19.12.), die Morgen-Zeile T1–T4 heißt jetzt v7.2 (So 20.12.). 6.2.3 liegt inzwischen auf main (`53ef6f0`) und soll Fr vormittags statt nachmittags live gehen (6.4). Ist S1 am Fr um 14 Uhr nicht sauber, kommt es allein (Mo 21.12. oder nach dem 25.12.), nie mit S2 in einem Release.
12. **D1 nach Gerät getrennt** (3.2 a): Für beide Geräte, nur Desktop, nur Mobile, und wie `funnel_ret` je Gerät und OS das prüft.
13. **Vergleich mit ähnlichen CrazyGames-Spielen** je Wert ergänzt (3.5), mit Quellen; je Wert fünf Spiele. Snow Rider 3D hat 87.513 Stimmen laut Seitendaten [b], nicht 87.171 (3.1 c).
14. **Nachgerechnet** [v, Rechnung jeweils dort]: S1 + S2 + S3 zusammen +6–20 s statt +5–15 s (6.1); kleinster erkennbarer Unterschied je Gerät 6,5–10 pp statt 8–10 pp (5.5); 6.2.3 allein bis Fr abends 80–220 statt 100–220 "play" (6.4). "20 Ansichten" heißt jetzt genau 22 Ansichten (11 Größen × Bestenliste erreichbar bzw. gestört, 6.4).
15. **Rückfall für S1** ohne Widerspruch: nicht mit S2 in v7.1, sondern allein (6.4, Schritt 6 c).
16. **Vorschaubilder und Videos** (Kapitel 8): Die Videos beginnen nicht mit dem Cover; Skizze C hat Text außer dem Titel und berührt die Label-Zone; das Datum 28.12.2026 ist bewusst gewählt. Die Werte zu Kontrast, Gesicht und Label-Zone gelten jetzt für die am 17.12. abends überarbeiteten Cover A und B (vorher A etwa 3:1 und quer etwa 13 px Gesicht, B mit Handschuh und Mütze in der Zone); NOTIZ.md wurde dazu neu gefasst.

## Anhang B: Hauptquellen

- **CG-Doku** (abgerufen 17.12.2026):
  - Startseite (Ablauf, Neustart, Ausgang, Benchmarks), `/faq`;
  - `/resources/{data-dictionary, basic-launch-metrics, artwork-experiments, getting-to-the-first-frame, monetizing-driving, monetizing-action}`;
  - `/requirements/{technical, gameplay, ads, account-integration, game-covers}`;
  - `/sdk/{data, leaderboards}`;
  - Developer Terms 20250818 (Definition "Full Launch", §9.1).
- **Dritte:** GitHub-Repository "strike-zone", Pull Request #7 (26.11.2026, Punktelogik des Portals per Reverse Engineering).
- **Andere Spiele und Studien** (abgerufen 17.12.2026, sonst Datum genannt):
  - developers.poki.com/guide/{engagement, easy-access, player-fit-test};
  - poki.com/blog/building-web-browser-games-2026 (05.06.2026) und poki.com/blog/game-intelligence-car-games (29.09.2026);
  - doc.trackmania.com/play/what-is-totd;
  - blog.duolingo.com (19.11.2020, 31.01.2022);
  - Supercell, Clash Royale Release Notes (31.03.2025);
  - crazygames.com/game/{smash-karts, moto-x3m, snow-rider-3d, drift-boss, polytrack, eggy-car, highway-racer-2, crazy-mx} (Seitentext, Seitendaten, Cover-Bilder über imgs.crazygames.com, Vorschau-Videos über videos.crazygames.com); crazygames.com (Startseite, "Play our Best Games"); crazygames.com/c/driving (FAQ "most popular Driving Games"); poki.com/en/g/subway-surfers;
  - coolmathgames.com/blog/how-to-play-drift-boss (30.09.2025);
  - developers.poki.com/guide/thumbnail;
  - defold.com, Interview mit Fingersoft (12.03.2026); sixcolors.com (2018);
  - w3.org/2018/12/games-workshop (Folien ohne Datum);
  - Studie zum Zielgradienten (Columbia Business School, 2006) [v: nicht erneut geprüft];
  - developer.mozilla.org "User activation"; WebKit-Bug 176045;
  - developers.cloudflare.com/d1/platform/pricing.
- **Repo** (nur gelesen):
  - src/*.ts und src/ui/*.ts @268d1f6 und @53ef6f0; server/src/worker.ts, server/wrangler.toml, server/package.json @268d1f6;
  - docs/crazygames/{RELEASES.md, ANLEITUNG.md, analyse-v6.2.1.md} @268d1f6; docs/crazygames/{analyse-v6.2.3.md, update-v6.2.3.md} @53ef6f0; docs/ideen-20.md;
  - git-Verlauf: `8122072`, `100a550`, `078c026`, `8951010`, `4e6237c`, `4c75a5a`, `06f1800`, `355caa2`, Stash `82829fd`.
- **Messungen** (lokal, flüchtig, `scratch/`):
  - `t/out30_v623.json` (Karte nach Lauf 1, Vor-Stand 6.2.3, mit "Double it"), `t/out30_v623_probe.json` (ohne "Double it"), `t/out623c_t24_card.txt` (Karte nach Lauf 3, Vor-Stand mit "Daily bonus tomorrow!"), `t/out622_prod2.txt`, `t/out30_v624a.json` (abgebrochen);
  - `b/rt1.jsonl` (Echtzeit Lauf 1 in Software-Grafik);
  - `res/playtest_mobile.txt`; `seg/t.mjs`; Build `dist622`;
  - das SDK `sdkdl/sdk-v3.js` wurde nur als Text gelesen.
  - Kapitel 8: `fix/v3/zone.py` (Label-Zone), `fix/v3/border.py` (Rand-Kontrast, Leuchtdichte), erste Bilder der beiden Videos (`fix/v3/f0_*.png`), das 230-px-Raster `fix/chk/grid230_land.png`; dazu das Aufnahme-Skript der Videos `v7/vid/lib.js` (nur gelesen);
  - `v7/cg/` (3.5): Seiten der Vergleichsspiele als HTML, Cover in 640×360 (`img/`), Vorschau-Videos in 364×208 bzw. 283×420 mit Einzelbildern (`vid/`) [b: Dateien]; Längen mit ffprobe. Nur angesehen, nichts davon ausgeführt.

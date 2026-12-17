# Vorschaubilder und Vorschauvideos v7 (Entwürfe)

Ziel: höhere CTR (Desktop 1,94 % auf mindestens 2,56 %, Mobile 3,67 % auf mindestens 3,95 %).
Alles hier sind Entwürfe. Nichts ist hochgeladen, am Spiel-Code wurde nichts geändert.

## Empfehlung

**B ("Schafft er das?") jetzt als Haupt-Cover.** Das ist eine Einschätzung aus Messungen am Bild, keine CTR-Messung. Ob die CTR steigt, zeigt erst das Portal nach dem Hochladen.

- **Ein klarer Gedanke:** großes Gesicht, halb Freude, halb Schreck; darunter viel Luft bis zum eigenen Schatten; dazu Bewegungslinien und Schnee-Spur. Die Frage "Schafft er das?" kommt ohne Text.
- **Stärkster Kontrast** zum dunklen CrazyGames-Hintergrund (#11121c): Randstreifen 15,1 bis 15,5 : 1. A: 9,0 bis 9,6 : 1, C: 9,6 bis 12,3 : 1, aktuelle Cover: 6,6 bis 6,9 : 1.
- **Gesicht groß genug:** bei 230 px Kachelbreite 43 bis 52 px breit (A: 44 bis 56 px).
- **Ecke oben links frei:** In A und B liegt kein Pixel von Fahrer oder Titel in der Label-Zone.

**Messfenster:** Die laufende Periode geht vom Neustart am 17.12. bis frühestens etwa 24.12. B soll sie möglichst ganz abdecken.
A ("Weihnachten") deshalb nur als Feiertags-Cover nach dem Ende der Periode (etwa 24.12. bis 26.12.), danach wieder B. Wird A vorher hochgeladen, misst der Zeitraum 17.–24.12. A statt B.

- **A** passt zur Saison und zum CrazyGames-Tag "Christmas", ist hell und hat ein großes Gesicht. Im Bild ist aber mehr los (Mütze, Lichterketten, Kisten, Schanze), A ist unruhiger als B.
- **C** zeigt am besten, was Shred Park besonders macht (gegen Ghosts fahren). **So aber nicht hochladen:** C hat Text außer dem Titel (Schilder "#1 SnowQueen", "#2 Kai", "#3 PowderPete", quer und quadratisch zusätzlich das Ziel-Banner "SHRED PARK" bzw. "SHRED") und berührt in allen drei Formaten die Label-Zone. Erst nach einer Überarbeitung.
- **Cover-Tests** ("artwork experiments", je die Hälfte der Spieler sieht ein Cover) gibt es bei CrazyGames erst nach dem Full Launch. Im Basic Launch ist ein Wechsel ein normales Art-Update: Es geht sofort live, danach vergleicht man vorher und nachher im Portal.
- **Schwächen von B:** Von der Strecke sieht man wenig. Im Quadrat ist der Schatten bei 230 px nur etwa 17 x 19 px groß. Die Lage des Schattens ist für das Bild gestellt (siehe Anhang).

**Vor dem Hochladen:**
- Die Videos beginnen noch nicht mit dem Cover. CrazyGames verlangt "Use your static cover as the opening frame". Vorschlag: das jeweils aktive Cover als kurzes Standbild voranstellen. Bis 20 s ist Platz (längere Videos kürzt CrazyGames), die Videos haben 15,8 s.
- Der Titel ist kleiner als auf den bisherigen Covern. Auf echter Größe prüfen, ob er bei 230 px lesbar ist.

## Anhang

**Dateien:** `A-weihnachten/`, `B-schafft-er-das/` und `C-ghost-rennen/` mit je `cover-landscape-1920x1080.png`, `cover-portrait-800x1200.png` und `cover-square-800x800.png` (PNG, RGB, genaue Größe).
`kacheltest-230px.png` zeigt alle Cover als 230 px breite Kacheln auf dunklem Grund (Zeilen: aktuell, A, B, C).
Keine Rahmen, keine Logos, keine Collagen. In A und B ist der einzige Text der Titel "Shred Park", kleiner als bisher. C hat zusätzlich Schilder mit Text (siehe oben).

**Videos:** `video/preview-landscape-1920x1080.mp4` und `video/preview-portrait-1080x1620.mp4` (2:3), je 15,8 s, 30 Bilder/s, H.264, ohne Ton.
- Ein Bot fährt die echte Tagesstrecke vom 28.12.2026 gegen 4 Ghosts mit erfundenen Namen. Das Datum ist bewusst gewählt, weil die Strecke früh eine XL-Schanze hat; im Spiel ergibt sich die Strecke allein aus dem Datum.
- Eine Fahrt, harte Schnitte, in beiden Formaten gleiche Reihenfolge. Die Ergebnis-Karte läuft im Basic-Launch-Modus, deshalb fehlt wie im Spiel der Knopf "Double it".
- Bestenliste und Server waren gemockt, `workers.dev` und `crazygames.com` gesperrt: 0 gesperrte Anfragen, 0 Fehler.

| Zeit | Was passiert |
|---|---|
| 0,0–2,4 s | Absprung nach 0,4 s, Double Cork 720 mit Grab, perfekte Landung (+2.250) |
| 2,4–4,2 s | PowderPete (#3) überholt, unser Fahrer zieht knapp wieder vorbei |
| 4,2–6,1 s | Triple Cork 360 von einer L-Schanze |
| 6,1–7,3 s | Backflip, dabei Überholen von Kai (#2) und PowderPete |
| 7,3–8,3 s | Double Cork 360 mit Grab |
| 8,3–9,9 s | Punkte gesichert, ON FIRE (×1,5) |
| 9,9–12,1 s | größter Sprung des Laufs, Triple Cork 720 im ON-FIRE-Zustand |
| 12,1–13,2 s | Ziel-Banner |
| 13,2–15,8 s | Ergebnis-Karte "New best!" mit Hochzählen (quer 17.180, hoch 16.680) |

**Wie die Bilder entstanden:**
- Echte Szenen aus dem Spiel (Stand main `268d1f6`), lokal mit dem Renderer des Spiels 2- bis 3-fach größer gerendert und verkleinert. Titel in der Spielschrift Lilita One. Keine Bild-KI.
- Nur zur Laufzeit in der Szene ergänzt: A Weihnachtsmütze, Lichterketten, Schneefall und Geschenk-Kisten wie im Spiel; B Bewegungslinien und Schnee-Spur entlang der echten Flugbahn; in A, B und C ein stärkeres Gesicht als im Spiel; in C stärker leuchtende Ghosts und größere Schilder.
- A ist gestellt: Der Fahrer schwebt über der XXL-Schanze und ist zur Kamera gedreht. Die helleren Abendfarben gelten nur für das Bild; den Abendhimmel sieht man nur als warmen Dunst und in einer Ecke.
- B ist gestellt: Zum echten Schatten kommt ein weicher Fleck, und die Sonnenrichtung ist je Format so gesetzt, dass der Schatten weit unten liegt. Im Hoch- und Quadratformat sind Schilder mit Text ausgeblendet.
- Gemessen: Gesichtsbreite = Breite von Gesichtshaut, Augen und Mund aus einer Masken-Aufnahme mit gleicher Kamera (ohne Mütze und Umriss). Kontrast = WCAG-Kontrast des äußeren Randstreifens (4 %) gegen #11121c. B: Luft zwischen Fahrer und Schatten-Kern hoch 24 %, quadratisch 16 % der Bildhöhe; quer liegt der Schatten links unten neben dem Fahrer.

**Label-Zone:** Oben links kann CrazyGames Labels einblenden ("Show label zone" in der CG-Doku zu Artwork-Experimenten, ohne Größenangabe).
Unsere Regel: Die linken 30 % der Breite und die oberen 22 % der Höhe bleiben frei von Titel, Gesicht und Fahrer.
- A und B, alle Formate: mit einer Fahrer-Maske samt Umriss geprüft. 0 Pixel vom Fahrer und 0 Pixel vom Titel liegen in der Zone.
- C (unverändert): In allen drei Formaten berührt ein Schild den Rand der Zone (quer und quadratisch "#2 Kai" an der Unterkante, hoch "#3 PowderPete" an der rechten Kante).
- Die aktuellen Cover haben den Titel genau in dieser Ecke.

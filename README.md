# WAVEFEST 〰️

Synthwave-Pixel-Spiel zur **Wechselstromtechnik** (Elektroniker/-innen, LF 5) in zwei Festivalnächten:

- **Nacht 1 · Die Welle** (5.6.1, 5.6.2): DJ FLATLINE hat das Festival sabotiert – er hasst Wellen. Erzeugung, Kenngrößen, Oszilloskop.
- **Nacht 2 · Lag Attack** (5.6.3, 5.6.4): Bei DJ LAG kommt der Strom immer zu spät. Blindwiderstände, Phasenlage, RL-Reihenschaltung, Wirk-, Blind- und Scheinleistung.

Die Elektro-Crew um Meisterin Jo arbeitet jede Nacht die Running Order von 18:00 bis Mitternacht ab, damit DJ NOVA um 00:00 auflegen kann.

**Act üben (Training):** Auf der Startseite kann man in jeder Nacht einzelne Acts gezielt üben, z. B. nur den Act zur aktuellen Doppelstunde. Im Training gibt es kein Game Over (leerer Hype füllt sich wieder auf) und keinen Ranglisten-Eintrag.

- **Spiel:** `index.html`
- **Auswertung für die Lehrkraft:** `lehrer.html` (Trefferquote je Thema, typische Fehler, schwierigste Aufgaben, Spielerliste)

## Nacht 1 · Die Welle (ca. 15–20 Minuten)

| Zeit | Act | Thema | Spielmechanik |
|------|-----|-------|---------------|
| 18:00 | Aggregat-Zelt (Kofi) | Erzeugung der Wechselspannung | Leiterschleife im Magnetfeld selbst drehen, das Oszi zeichnet live die Sinuskurve; danach „Messgerät aus“: Stellung für u = 0 bzw. u = ±û einstellen |
| 19:00 | Netzkupplung (Kofi) | Frequenz, Periodendauer, Drehzahl | Aggregat mit dem 50-Hz-Netz synchronisieren: Drehzahl bzw. Periodendauer einstellen, Synchronoskop beobachten, im dunklen Moment KUPPELN |
| 20:00 | Technik-Container (Marco) | Lernsituation 325 V / 230 V | Vier Trafos mit Multimeter und Oszi messen, Faktor √2 entdecken, Effektivwert/Scheitelwert/Spitze-Tal-Wert |
| 21:00 | Front of House (Emre) | Oszillogramme auswerten | û, uₛₛ, U, T, f aus Oszillogrammen ablesen (V/DIV, ms/DIV) |
| 22:00 | Bass-Drop (DJ NOVA) | f = 1 / T | Periodendauer für eine Ziel-Frequenz einstellen – der Ton ist hörbar |
| 23:00 | Einlass (Mo) | Blitzrunde | Karten wischen: Fakt oder Fake? Scheitelwert oder Effektivwert? |
| 00:00 | Mainstage – BOSS | alles + Augenblickswert | Netzoszillogramm auswerten, uₛₛ, Drehwinkel α = 360° · f · t, u = û · sin α |

## Nacht 2 · Lag Attack (ca. 20–25 Minuten)

| Zeit | Act | Thema | Spielmechanik |
|------|-----|-------|---------------|
| 18:00 | Backstage-Lager (Kofi) | X<sub>L</sub> und X<sub>C</sub>, Frequenzabhängigkeit | Drei unbeschriftete Kisten (R, L, C – bei 50 Hz alle gleich) am Funktionsgenerator durchmessen und beschriften; X<sub>L</sub>, X<sub>C</sub> berechnen, Diagramme X(f) zuordnen |
| 19:00 | Lichtpult (Ayla) | Phasenlage an R, L, C (DS 2) | Stromzeiger für R, L und C drehen, das Liniendiagramm läuft live mit; Zweikanal-Oszillogramme und Zeigerdiagramme deuten |
| 20:00 | Schaltschrank (Marco) | RL-Reihenschaltung, Schützspule (DS 3) | Leuchte mit Drossel messen: U<sub>R</sub> + U<sub>L</sub> > 230 V?! Geometrische Addition, Ohmmeter vs. Scheinwiderstand, X<sub>L</sub> und L der Schützspule |
| 21:00 | Rigging (Meisterin Jo) | Zeigerdiagramm, Z, cos φ (DS 3) | Zeigerdiagramm wie im Tabellenbuch maßstäblich zeichnen (I als Bezug), dann Z, I, cos φ und φ berechnen |
| 22:00 | Bierzelt (Sepp) | P, Q, S, cos φ (DS 4) | Vier Geräte mit Watt-, Volt- und Amperemeter messen (P ≠ U · I), Weizenbier-Modell, S/P/Q berechnen, Leistungsdreieck zeichnen |
| 23:00 | Einlass (Mo) | Blitzrunde | Fakt oder Fake? Dann Karten, Oszillogramme und Zeiger sortieren: R, L oder C? |
| 00:00 | Mainstage – BOSS DJ LAG | alles aus Nacht 2 | Bauteil am Oszillogramm, X<sub>L</sub>, Z, I, cos φ, „Hausmeister-Aufgabe“ I = P / (U · cos φ), Q |

Kompensation kommt nur als Ausblick vor (Fakt/Fake-Karten), nicht als Rechenaufgabe.

**Spielmechanik:** HYPE-Leiste statt Leben (Fehler kosten Stimmung, bei 0 % ist die Show vorbei) · Fans als Punkte · Serien-Multiplikator bis x4 · Zeitbonus · fehlerfreier Act gibt +15 % Hype · nach jedem Fehler kommt der Lösungsweg, bei Oszi-Aufgaben mit eingezeichneten Kästchen · Formelkarte (ƒ oben rechts) jederzeit aufrufbar · alle Zahlen werden jedes Mal neu erzeugt.

**Fehlerdiagnose:** Typische Fehler werden erkannt und erklärt, z. B. Spitze-Tal-Wert statt Scheitelwert, Kästchen nicht mit V/DIV multipliziert, halbe statt ganze Periode, ms nicht in s umgerechnet, mit √2 multipliziert statt geteilt, Taschenrechner im RAD-Modus. In Nacht 2 u. a.: Spannungen einfach addiert statt geometrisch, minus statt plus bei Pythagoras, R statt Z genommen, cos φ vergessen oder als Kehrwert, sin und cos verwechselt, mH/µF nicht umgerechnet, Phasenlage von L und C verwechselt, Zeiger in die falsche Richtung. Die Lehrer-Auswertung zählt diese Fehler für die ganze Klasse (Nacht 1 und Nacht 2 getrennt).

**Figuren:** Meisterin Jo (Elektromeisterin, Chefin der Festival-Elektrik), Ayla (Lichttechnik), Kofi, Marco, Emre, Sepp, Mo, DJ NOVA. Die Avatar-Auswahl enthält verschiedene Typen; Texte sprechen alle Spielenden neutral an.

Funktioniert am PC, Tablet und Handy. Ton (Effekte, Synth beim Bass-Drop) lässt sich oben rechts ausschalten.

## Rangliste (Supabase)

Die Rangliste läuft im **selben Supabase-Projekt wie Blackout City**, aber in einer eigenen Tabelle `wavefest_scores`. Die Spalte `nacht` (1 oder 2) trennt die Ranglisten der beiden Nächte.

1. In Supabase einmal `supabase/schema.sql` im **SQL Editor** ausführen.
2. In `js/config.js` stehen Project URL und publishable key (dürfen öffentlich sein; die Tabelle erlaubt per Row Level Security nur Lesen und Eintragen).
3. Ohne Verbindung läuft das Spiel im Offline-Modus (Rangliste nur auf dem jeweiligen Gerät).

**Unpassende Namen löschen:** Supabase → Table Editor → `wavefest_scores` → Zeile markieren → Delete.
Im Spiel ist zusätzlich ein Filter für gängige Beleidigungen eingebaut.

## Datenschutz

Gespeichert werden nur: Gamertag, Klassenkürzel, Avatar-Nummer, Punkte, Trefferquote, Dauer und welche Aufgabentypen bzw. Fehlertypen falsch waren.
Die Spielenden werden aufgefordert, **keinen echten Namen** zu verwenden. Keine Anmeldung, keine Cookies. Schriften kommen von Google Fonts.

## Anpassen

- Nacht 1: Aufgaben, Fakt/Fake-Karten (`FACTS`), Sortierkarten (`SORT`), Fehlertexte (`ERR`): `js/tasks.js`
- Nacht 2: Aufgaben, Fakt/Fake-Karten (`FACTS`), R/L/C-Karten (`RLC`), Fehlertexte (`ERR`): `js/tasks2.js`
- Texte der Figuren, Tech-Infos und Formelkarten: `ACTS1`, `ACTS2`, `TECH1`, `TECH2`, `NIGHTS` in `js/game.js`
- Minispiele Nacht 1 (Generator, Synchronisieren, Messplatz, Bass-Drop, Karten): `js/games.js`
- Minispiele Nacht 2 (Frequenz-Labor, Zeiger drehen, RL-Messplatz, Leistungsmessung, Zeiger-Baukasten, R/L/C-Sortieren): `js/games2.js`
- Grafiken Nacht 2 (Zweikanal-Oszi, Zeiger, Dreiecke, Weizenglas, Schaltung): `js/ac.js`

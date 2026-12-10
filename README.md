# WAVEFEST 〰️

Synthwave-Pixel-Spiel zur **Einführung in die Wechselstromtechnik** (Elektroniker/-innen, LF 5 – Niveaukonkretisierungen 5.6.1 und 5.6.2).
DJ FLATLINE hat das Festival sabotiert – er hasst Wellen. Die Elektro-Crew um Meisterin Jo arbeitet die Running Order von 18:00 bis Mitternacht ab, damit DJ NOVA um 00:00 auflegen kann.

- **Spiel:** `index.html`
- **Auswertung für die Lehrkraft:** `lehrer.html` (Trefferquote je Thema, typische Fehler, schwierigste Aufgaben, Spielerliste)

## Running Order (ca. 15–20 Minuten)

| Zeit | Act | Thema | Spielmechanik |
|------|-----|-------|---------------|
| 18:00 | Aggregat-Zelt (Kofi) | Erzeugung der Wechselspannung | Leiterschleife im Magnetfeld selbst drehen, das Oszi zeichnet live die Sinuskurve; danach „Messgerät aus“: Stellung für u = 0 bzw. u = ±û einstellen |
| 19:00 | Netzkupplung (Kofi) | Frequenz, Periodendauer, Drehzahl | Aggregat mit dem 50-Hz-Netz synchronisieren: Drehzahl bzw. Periodendauer einstellen, Synchronoskop beobachten, im dunklen Moment KUPPELN |
| 20:00 | Technik-Container (Marco) | Lernsituation 325 V / 230 V | Vier Trafos mit Multimeter und Oszi messen, Faktor √2 entdecken, Effektivwert/Scheitelwert/Spitze-Tal-Wert |
| 21:00 | Front of House (Emre) | Oszillogramme auswerten | û, uₛₛ, U, T, f aus Oszillogrammen ablesen (V/DIV, ms/DIV) |
| 22:00 | Bass-Drop (DJ NOVA) | f = 1 / T | Periodendauer für eine Ziel-Frequenz einstellen – der Ton ist hörbar |
| 23:00 | Einlass (Mo) | Blitzrunde | Karten wischen: Fakt oder Fake? Scheitelwert oder Effektivwert? |
| 00:00 | Mainstage – BOSS | alles + Augenblickswert | Netzoszillogramm auswerten, uₛₛ, Drehwinkel α = 360° · f · t, u = û · sin α |

**Spielmechanik:** HYPE-Leiste statt Leben (Fehler kosten Stimmung, bei 0 % ist die Show vorbei) · Fans als Punkte · Serien-Multiplikator bis x4 · Zeitbonus · fehlerfreier Act gibt +15 % Hype · nach jedem Fehler kommt der Lösungsweg, bei Oszi-Aufgaben mit eingezeichneten Kästchen · Formelkarte (ƒ oben rechts) jederzeit aufrufbar · alle Zahlen werden jedes Mal neu erzeugt.

**Fehlerdiagnose:** Typische Fehler werden erkannt und erklärt, z. B. Spitze-Tal-Wert statt Scheitelwert, Kästchen nicht mit V/DIV multipliziert, halbe statt ganze Periode, ms nicht in s umgerechnet, mit √2 multipliziert statt geteilt, Taschenrechner im RAD-Modus. Die Lehrer-Auswertung zählt diese Fehler für die ganze Klasse.

**Figuren:** Meisterin Jo (Elektromeisterin, Chefin der Festival-Elektrik), Kofi, Marco, Emre, Mo, DJ NOVA. Die Avatar-Auswahl enthält verschiedene Typen; Texte sprechen alle Spielenden neutral an.

Funktioniert am PC, Tablet und Handy. Ton (Effekte, Synth beim Bass-Drop) lässt sich oben rechts ausschalten.

## Rangliste (Supabase)

Die Rangliste läuft im **selben Supabase-Projekt wie Blackout City**, aber in einer eigenen Tabelle `wavefest_scores`.

1. In Supabase einmal `supabase/schema.sql` im **SQL Editor** ausführen.
2. In `js/config.js` stehen Project URL und publishable key (dürfen öffentlich sein; die Tabelle erlaubt per Row Level Security nur Lesen und Eintragen).
3. Ohne Verbindung läuft das Spiel im Offline-Modus (Rangliste nur auf dem jeweiligen Gerät).

**Unpassende Namen löschen:** Supabase → Table Editor → `wavefest_scores` → Zeile markieren → Delete.
Im Spiel ist zusätzlich ein Filter für gängige Beleidigungen eingebaut.

## Datenschutz

Gespeichert werden nur: Gamertag, Klassenkürzel, Avatar-Nummer, Punkte, Trefferquote, Dauer und welche Aufgabentypen bzw. Fehlertypen falsch waren.
Die Spielenden werden aufgefordert, **keinen echten Namen** zu verwenden. Keine Anmeldung, keine Cookies. Schriften kommen von Google Fonts.

## Anpassen

- Aufgaben aller Acts, Fakt/Fake-Karten (`FACTS`), Sortierkarten (`SORT`), Fehlertexte (`ERR`): `js/tasks.js`
- Texte der Figuren und Tech-Infos: `ACTS` in `js/game.js`
- Minispiele (Generator, Synchronisieren, Messplatz, Bass-Drop, Karten): `js/games.js`

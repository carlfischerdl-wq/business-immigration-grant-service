# Business Immigration Grant Service

Website für ausländische Investoren (Polen, Schweden, Bulgarien, USA, Großbritannien, Kanada, Australien, Neuseeland):
ein Ansprechpartner für staatliche Förderung in Deutschland.

- Statische Seite, keine Abhängigkeiten – läuft auf GitHub Pages.
- Oben rechts: Land wählen + Sprachumschalter (Landessprache ↔ Englisch, bei USA/UK/Kanada/Australien/Neuseeland Englisch ↔ Deutsch).
- Link direkt auf ein Land/eine Sprache: `?land=pl&lang=pl`, `?land=se&lang=en`, `?land=us&lang=de`, `?land=ca`, `?land=au`, `?land=nz` …

## Anpassen
- **Kontaktdaten & Formular-Ziel:** oben in `assets/app.js` (`CONFIG`).
- **Texte:** `assets/i18n.js` (eine Sektion pro Sprache).
- **Design:** `assets/style.css` (Farben/Schriften oben als Variablen).

## Lokal ansehen
`index.html` im Browser öffnen.

## Team-Karte
- Eine zoombare Weltkarte (`assets/map.js`, Karte `assets/team/world-map.svg`), Start auf Europa.
- Computer: Mausrad zoomt stufenlos zur Mausposition, Ziehen verschiebt. Ganz heraus- bzw. hineingezoomt
  scrollt die Seite normal weiter. Handy: Umschalter Europa/Welt (oder Zwei-Finger-Geste).
- Orte der Pins stehen als Längen-/Breitengrad oben in `assets/map.js` (`SPOTS`).
- Die Weltkarte ist aus Natural-Earth-Daten (gemeinfrei, Maßstab 1:50 Mio.) erzeugt. `assets/team/team-map.png`
  (alte Europakarte) wird nicht mehr verwendet.

## Nach Änderungen
In `index.html` die Versionsnummer `?v=…` an den Dateien erhöhen (z. B. Datum + Uhrzeit), damit Browser keine alten Dateien aus dem Zwischenspeicher mischen.

## Kontaktformular
- `kontakt/senden.php` prüft die Anfrage und schickt sie per E-Mail. Braucht PHP ab 7.4 und HTTPS, keine weiteren Pakete.
- Einstellungen: `kontakt/config.php`. Standard ist der Versand durch den Webserver ohne Passwort, Absender `formular@<Domain>`.
  Falls dort doch SMTP-Zugangsdaten stehen: nur auf dem Server eintragen, nie committen.
- Spamschutz: unsichtbare Rechenaufgabe (Eigenbau, kein externer Dienst, keine Cookies), Mindestzeit, verstecktes Feld,
  höchstens 10 Anfragen je Anschluss und Stunde. Werte stehen oben in `senden.php`.
- Steht der Server hinter einem Proxy oder CDN, sehen alle Besucher wie ein Anschluss aus. Dann muss die Grenze angepasst werden.
- Auf GitHub Pages läuft kein PHP. Dort öffnet das Formular weiter das E-Mail-Programm.

# Business Immigration Grant Service

Website für ausländische Investoren (Polen, Schweden, Bulgarien, USA, Großbritannien, Kanada, Australien, Neuseeland):
ein Ansprechpartner für staatliche Förderung in Deutschland.

- Statische Seite, keine Abhängigkeiten – läuft auf GitHub Pages.
- Oben rechts: Land wählen + Sprachumschalter (Landessprache ↔ Englisch, bei USA/UK/Kanada/Australien/Neuseeland Englisch ↔ Deutsch).
- Link direkt auf ein Land/eine Sprache: `?land=pl&lang=pl`, `?land=se&lang=en`, `?land=us&lang=de`, `?land=ca`, `?land=au`, `?land=nz` …

## Anpassen
- **Kontaktdaten & Formular-Ziel:** oben in `assets/app.js` (`CONFIG`).
  Ohne `formEndpoint` öffnet das Formular das E-Mail-Programm. Für echten Versand z. B. ein kostenloses
  Formspree-Formular anlegen und die URL eintragen.
- **Texte:** `assets/i18n.js` (eine Sektion pro Sprache).
- **Design:** `assets/style.css` (Farben/Schriften oben als Variablen).

## Lokal ansehen
`index.html` im Browser öffnen.

## Team-Karte
- Startansicht ist die Europakarte (`assets/team/team-map.png`). Über „Welt“, den Button „Weitere Länder“ oder Herauszoomen
  (Trackpad/Zwei Finger) wechselt sie zur Weltkarte (`assets/team/world-map.svg`).
- Die Weltkarte ist aus Natural-Earth-Daten (gemeinfrei) erzeugt; Pin-Positionen stehen oben in `assets/app.js`
  (`PINS`, `WORLD_PINS`, `WORLD_DOTS`).

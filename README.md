# Business Immigration Grant Service

Website für ausländische Investoren (Polen, Schweden, Bulgarien, USA, Großbritannien):
ein Ansprechpartner für staatliche Förderung in Deutschland.

- Statische Seite, keine Abhängigkeiten – läuft auf GitHub Pages.
- Oben rechts: Land wählen + Sprachumschalter (Landessprache ↔ Englisch, bei USA/UK Englisch ↔ Deutsch).
- Link direkt auf ein Land/eine Sprache: `?land=pl&lang=pl`, `?land=se&lang=en`, `?land=us&lang=de` …

## Anpassen
- **Kontaktdaten & Formular-Ziel:** oben in `assets/app.js` (`CONFIG`).
  Ohne `formEndpoint` öffnet das Formular das E-Mail-Programm. Für echten Versand z. B. ein kostenloses
  Formspree-Formular anlegen und die URL eintragen.
- **Texte:** `assets/i18n.js` (eine Sektion pro Sprache).
- **Design:** `assets/style.css` (Farben/Schriften oben als Variablen).

## Lokal ansehen
`index.html` im Browser öffnen.

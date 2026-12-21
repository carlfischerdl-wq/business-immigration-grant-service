<?php
// Einstellungen für das Kontaktformular.
// Funktioniert ohne Anpassung und ohne Passwort: Der Webserver verschickt die Mail selbst.

// Domain, unter der die Website läuft, z. B. "beispiel.de"
$domain = preg_replace('/^www\./', '', strtolower((string)($_SERVER['SERVER_NAME'] ?? '')));

return [
    // Hier kommen die Anfragen an
    'empfaenger' => 'info@innolabor.de',

    // Absender ist eine Adresse der Website-Domain. Nicht info@innolabor.de eintragen:
    // Für innolabor.de darf laut SPF-Eintrag nur Microsoft 365 senden, die Mail gälte als Fälschung.
    // Verlangt der Hoster ein bestehendes Postfach, dessen Adresse hier in '...' eintragen.
    'absender' => 'formular@' . $domain,

    // 'mail' = der Webserver verschickt selbst, ohne Zugangsdaten
    // 'smtp' = über ein Postfach, dann die Daten unten ausfüllen
    'versand' => 'mail',

    // Nur für 'smtp'. Ein Passwort hier nur auf dem Server eintragen, nie zu GitHub hochladen.
    'smtp' => [
        'server'           => '',
        'port'             => 587,         // 587 bei 'starttls', 465 bei 'ssl'
        'verschluesselung' => 'starttls',  // 'starttls' oder 'ssl'
        'benutzer'         => '',
        'passwort'         => '',
    ],

    // Ordner für Spamschutz-Daten. Leer = temporärer Ordner des Servers.
    // Falls angegeben: ein Ordner, der NICHT öffentlich abrufbar ist.
    'ablage' => '',
];

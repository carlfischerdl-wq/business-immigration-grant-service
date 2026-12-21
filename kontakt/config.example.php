<?php
// Vorlage: als "config.php" im selben Ordner speichern und ausfüllen.
// config.php enthält ein Passwort und gehört nur auf den Server, nie zu GitHub.
return [
    // Hier kommen die Anfragen an
    'empfaenger' => 'info@innolabor.de',

    // Absender der Mail: muss zum SMTP-Postfach unten passen
    'absender' => 'info@innolabor.de',

    // 'smtp' = über das Postfach unten (empfohlen)
    // 'mail' = über die eingebaute Mail-Funktion des Webservers, ohne Zugangsdaten
    'versand' => 'smtp',

    'smtp' => [
        'server'           => '',          // Postausgangsserver des Mail-Anbieters
        'port'             => 587,         // 587 bei 'starttls', 465 bei 'ssl'
        'verschluesselung' => 'starttls',  // 'starttls' oder 'ssl'
        'benutzer'         => '',
        'passwort'         => '',
    ],

    // Ordner für Spamschutz-Daten. Leer = temporärer Ordner des Servers.
    // Falls angegeben: ein Ordner, der NICHT öffentlich abrufbar ist.
    'ablage' => '',
];

<?php
// Einstellungen der Statistik-Seite. Als config.php speichern und ausfüllen.
// Diese Datei nie öffentlich teilen: sie enthält das Passwort und die Schlüssel für die Server.

return [
    // Passwort für die Anmeldung auf der Seite
    'password' => 'hier-ein-langes-passwort',

    // Zeitzone für Uhrzeiten und Tage
    'timezone' => 'Europe/Berlin',

    // Wie lange die Zahlen zwischengespeichert werden (Sekunden)
    'cache_seconds' => 60,

    // Die Spiele: Adresse des Servers, Schlüssel für /stats (muss zum Secret STATS_KEY des Workers passen)
    // und 'cg' = Name des Spiels in der CrazyGames-Adresse (crazygames.com/game/<name>) für die Bewertung.
    // Gibt es die CrazyGames-Seite noch nicht, steht beim Spiel „In Prüfung“.
    'games' => [
        'shred-park' => [
            'name' => 'Shred Park',
            'url' => 'https://shred-park-lb.shredpark.workers.dev',
            'key' => '',
            'cg' => 'shred-park',
        ],
        'shave-the-yeti' => [
            'name' => 'Shave the Yeti',
            'url' => 'https://shave-the-yeti-lb.shredpark.workers.dev',
            'key' => '',
            'cg' => 'shave-the-yeti',
        ],
        'backgammon-lodge' => [
            'name' => 'Backgammon Lodge',
            'url' => 'https://backgammon-lodge.shredpark.workers.dev',
            'key' => '',
            'cg' => 'backgammon-lodge',
        ],
    ],
];

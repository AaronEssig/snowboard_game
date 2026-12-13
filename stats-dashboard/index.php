<?php
// Spiel-Statistik für Shred Park, Shave the Yeti und Backgammon Lodge.
// Holt die Zahlen von den Spiele-Servern (Cloudflare Worker, GET /stats mit Schlüssel) und die
// Bewertung von CrazyGames und zeigt sie nach der Anmeldung an.
// Einstellungen: config.php (Vorlage: config.example.php). Anleitung: ANLEITUNG.txt

declare(strict_types=1);

header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Cache-Control: no-store');

require __DIR__ . '/lib/view.php';
require __DIR__ . '/lib/data.php';
require __DIR__ . '/lib/model.php';

$cfgFile = __DIR__ . '/config.php';
if (!is_file($cfgFile)) {
    page_simple('Einrichtung fehlt', '<p>Die Datei <code>config.php</code> fehlt. Kopiere <code>config.example.php</code> nach <code>config.php</code> und trage Passwort und Schlüssel ein.</p>');
}
$cfg = require $cfgFile;
date_default_timezone_set($cfg['timezone'] ?? 'Europe/Berlin');

$password = (string)($cfg['password'] ?? '');
if ($password === '' || $password === 'hier-ein-langes-passwort') {
    page_simple('Passwort fehlt', '<p>Bitte in <code>config.php</code> bei <code>password</code> ein eigenes Passwort eintragen.</p>');
}

// ---------- Anmeldung ----------
session_name('gamestats');
session_set_cookie_params([
    'httponly' => true,
    'samesite' => 'Strict',
    'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
]);
session_start();

if (isset($_GET['logout'])) {
    $_SESSION = [];
    session_destroy();
    header('Location: ' . self_url());
    exit;
}

$loginError = false;
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && isset($_POST['password'])) {
    if (hash_equals(hash('sha256', $password), hash('sha256', (string)$_POST['password']))) {
        session_regenerate_id(true);
        $_SESSION['ok'] = true;
        header('Location: ' . self_url());
        exit;
    }
    sleep(2); // bremst Rateversuche
    $loginError = true;
}
if (empty($_SESSION['ok'])) {
    page_login($loginError);
}

// ---------- Daten ----------
$games = $cfg['games'] ?? [];
if (!$games) page_simple('Keine Spiele', '<p>In <code>config.php</code> sind keine Spiele eingetragen.</p>');
$sel = (string)($_GET['game'] ?? '');
if ($sel !== '' && !isset($games[$sel])) $sel = '';
$force = isset($_GET['refresh']);
$ttl = max(10, (int)($cfg['cache_seconds'] ?? 60));

// immer alle Spiele holen (gleichzeitig, zwischengespeichert): die Kopfzeile zeigt alle Live-Zahlen
$res = fetch_games($games, $ttl, $force);
$cg = cg_ratings($games, $force);
$models = [];
$at = 0;
foreach ($games as $gid => $g) {
    $models[$gid] = build_model((string)$gid, $g, $res[$gid], $cg[$gid] ?? null);
    if ($models[$gid]['at'] && ($at === 0 || $models[$gid]['at'] < $at)) $at = $models[$gid]['at'];
}

if ($sel === '') render_overview($games, $models, $at);
else render_game($games, $sel, $models, $at);

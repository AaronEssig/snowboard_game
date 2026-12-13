<?php
// Zahlen holen: /stats der Spiele-Server (mit Schlüssel) und die Bewertung von der öffentlichen
// CrazyGames-Seite. Alles wird zwischengespeichert, damit Server und CrazyGames geschont werden.

declare(strict_types=1);

function cache_file(string $tag): string
{
    return rtrim(sys_get_temp_dir(), '/\\') . '/gamestats-' . sha1($tag) . '.json';
}

function cache_get(string $tag): ?array
{
    $f = cache_file($tag);
    if (!is_file($f)) return null;
    $c = json_decode((string)@file_get_contents($f), true);
    return is_array($c) && isset($c['at']) ? $c : null;
}

function cache_put(string $tag, $data): void
{
    $f = cache_file($tag);
    @file_put_contents($f, json_encode(['at' => time(), 'data' => $data]), LOCK_EX);
    @chmod($f, 0600);
}

/**
 * Mehrere Adressen gleichzeitig abrufen.
 * $reqs = [id => ['url' => ..., 'headers' => [...], 'ua' => ...]]
 * Rückgabe: [id => ['code' => int, 'body' => string|false]]
 */
function http_many(array $reqs, int $timeout = 8): array
{
    $out = [];
    if (!$reqs) return $out;
    if (function_exists('curl_multi_init')) {
        $mh = curl_multi_init();
        $hs = [];
        foreach ($reqs as $id => $r) {
            $ch = curl_init($r['url']);
            curl_setopt_array($ch, [
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_TIMEOUT => $timeout,
                CURLOPT_CONNECTTIMEOUT => 5,
                CURLOPT_HTTPHEADER => $r['headers'] ?? [],
                CURLOPT_USERAGENT => $r['ua'] ?? 'game-stats-dashboard',
                CURLOPT_ENCODING => '',
            ]);
            curl_multi_add_handle($mh, $ch);
            $hs[$id] = $ch;
        }
        do {
            $st = curl_multi_exec($mh, $running);
            if ($running) curl_multi_select($mh, 1.0);
        } while ($running && $st === CURLM_OK);
        foreach ($hs as $id => $ch) {
            $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $body = curl_multi_getcontent($ch);
            $out[$id] = ['code' => $code, 'body' => $code ? (string)$body : false];
            curl_multi_remove_handle($mh, $ch);
        }
        curl_multi_close($mh);
        return $out;
    }
    // ohne curl: nacheinander
    foreach ($reqs as $id => $r) {
        $hdr = '';
        foreach ($r['headers'] ?? [] as $h) $hdr .= $h . "\r\n";
        $hdr .= 'user-agent: ' . ($r['ua'] ?? 'game-stats-dashboard') . "\r\n";
        $ctx = stream_context_create(['http' => ['method' => 'GET', 'header' => $hdr, 'timeout' => $timeout, 'ignore_errors' => true]]);
        $body = @file_get_contents($r['url'], false, $ctx);
        $head = function_exists('http_get_last_response_headers') ? (http_get_last_response_headers() ?: []) : ($http_response_header ?? []);
        $code = 0;
        if (isset($head[0]) && preg_match('/\s(\d{3})\s/', $head[0], $m)) $code = (int)$m[1];
        $out[$id] = ['code' => $code, 'body' => $body];
    }
    return $out;
}

/**
 * /stats aller Spiele holen (gleichzeitig, mit Zwischenspeicher).
 * Rückgabe: [gid => ['data' => array|null, 'at' => int, 'error' => string|null]]
 */
function fetch_games(array $games, int $ttl, bool $force): array
{
    $out = [];
    $reqs = [];
    $cached = [];
    foreach ($games as $gid => $g) {
        $tag = $gid . '|' . ($g['url'] ?? '');
        $c = cache_get($tag);
        $cached[$gid] = $c;
        if (!$force && $c && time() - (int)$c['at'] < $ttl) {
            $out[$gid] = ['data' => $c['data'], 'at' => (int)$c['at'], 'error' => null];
            continue;
        }
        $key = (string)($g['key'] ?? '');
        if ($key === '') {
            $out[$gid] = ['data' => null, 'at' => 0, 'error' => 'Kein Schlüssel in config.php eingetragen.'];
            continue;
        }
        $reqs[$gid] = ['url' => rtrim((string)($g['url'] ?? ''), '/') . '/stats', 'headers' => ['x-stats-key: ' . $key, 'accept: application/json']];
    }
    foreach (http_many($reqs) as $gid => $r) {
        $err = null;
        $data = null;
        if ($r['body'] === false) $err = 'Server nicht erreichbar.';
        elseif ($r['code'] === 403) $err = 'Der Server lehnt den Schlüssel ab (HTTP 403). Stimmt der Schlüssel in config.php?';
        elseif ($r['code'] !== 200) $err = 'Der Server antwortet mit HTTP ' . $r['code'] . '.';
        else {
            $data = json_decode((string)$r['body'], true);
            if (!is_array($data)) $err = 'Die Antwort des Servers war nicht lesbar.';
        }
        if ($err) {
            // lieber alte Zahlen zeigen als gar keine
            $c = $cached[$gid];
            $out[$gid] = $c ? ['data' => $c['data'], 'at' => (int)$c['at'], 'error' => $err . ' Angezeigt wird der letzte Stand.'] : ['data' => null, 'at' => 0, 'error' => $err];
            continue;
        }
        cache_put($gid . '|' . ($games[$gid]['url'] ?? ''), $data);
        $out[$gid] = ['data' => $data, 'at' => time(), 'error' => null];
    }
    return $out;
}

/**
 * Bewertung von der öffentlichen CrazyGames-Seite (alle 30 Minuten neu).
 * Rückgabe je Spiel: null (unbekannt) oder ['live' => bool, 'rating' => float|null, 'up' => int, 'down' => int, 'url' => string]
 */
function cg_ratings(array $games, bool $force): array
{
    $out = [];
    $reqs = [];
    $cached = [];
    foreach ($games as $gid => $g) {
        $slug = (string)($g['cg'] ?? '');
        if ($slug === '' || !preg_match('/^[a-z0-9-]{2,80}$/', $slug)) {
            $out[$gid] = null;
            continue;
        }
        $c = cache_get('cg|' . $slug);
        $cached[$gid] = $c;
        $age = $c ? time() - (int)$c['at'] : PHP_INT_MAX;
        if ($c && ($age < 1800 || ($force && $age < 300))) {
            $out[$gid] = $c['data'];
            continue;
        }
        $reqs[$gid] = ['url' => 'https://www.crazygames.com/game/' . $slug, 'ua' => 'Mozilla/5.0', 'headers' => ['accept: text/html']];
    }
    foreach (http_many($reqs, 10) as $gid => $r) {
        $slug = (string)$games[$gid]['cg'];
        $url = 'https://www.crazygames.com/game/' . $slug;
        $info = null;
        if ($r['code'] === 404) $info = ['live' => false, 'rating' => null, 'up' => 0, 'down' => 0, 'url' => $url];
        elseif ($r['code'] === 200 && $r['body'] !== false) $info = cg_parse((string)$r['body'], $url);
        if ($info === null) {
            $c = $cached[$gid] ?? null;
            $out[$gid] = $c ? $c['data'] : null;
            continue;
        }
        cache_put('cg|' . $slug, $info);
        $out[$gid] = $info;
    }
    return $out;
}

function cg_parse(string $html, string $url): ?array
{
    if (!preg_match('~<script id="__NEXT_DATA__"[^>]*>(.*?)</script>~s', $html, $m)) return null;
    $d = json_decode($m[1], true);
    $g = $d['props']['pageProps']['game'] ?? null;
    if (!is_array($g)) return null;
    return [
        'live' => true,
        'rating' => isset($g['rating']) && is_numeric($g['rating']) ? (float)$g['rating'] : null,
        'up' => (int)($g['upvotes'] ?? 0),
        'down' => (int)($g['downvotes'] ?? 0),
        'url' => $url,
    ];
}

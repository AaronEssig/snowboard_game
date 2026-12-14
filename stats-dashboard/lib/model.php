<?php
// Auswertung: aus der Server-Antwort eines Spiels die Zahlen für die Seite machen
// (heute gegen gestern, Quoten, Trichter, Diagramme, Backgammon-Online).

declare(strict_types=1);

/** Backgammon zählt neue Geräte je Stunde erst seit diesem Zeitpunkt (13.12.2026, 21 Uhr) */
const BG_OPENS_SINCE = 1797192000000;

function game_kind(string $gid, array $g): string
{
    if (isset($g['kind'])) return (string)$g['kind'];
    if (strpos($gid, 'yeti') !== false) return 'yeti';
    if (strpos($gid, 'backgammon') !== false) return 'bg';
    return 'shred';
}

/** Trichter-Schritte je Spiel (Reihenfolge = typischer Weg eines neuen Spielers) */
function steps_for(string $kind): array
{
    if ($kind === 'yeti') {
        return ['open' => 'Spiel geöffnet', 'play' => 'Angefangen zu rasieren', 'sale1' => 'Erster Verkauf', 'buy1' => 'Erstes Upgrade gekauft', 't5' => '5 Minuten gespielt', 'sale10' => '10 Verkäufe', 't15' => '15 Minuten gespielt', 'wake1' => 'Yeti 1 geweckt', 'map2' => 'Autumn Woods betreten', 't30' => '30 Minuten gespielt', 'wake2' => 'Yeti 2 geweckt', 'map3' => 'Crystal Cave betreten', 'wake3' => 'Yeti 3 geweckt'];
    }
    if ($kind === 'bg') {
        return ['open' => 'Spiel geöffnet', 'play' => 'Erste Partie begonnen', 'g1' => 'Erste Partie fertig', 'win1' => 'Ersten Gegner besiegt', 'g3' => '3 Partien', 't5' => '5 Minuten gespielt', 'q1' => 'Online gesucht', 'on1' => 'Erste Online-Partie', 'g10' => '10 Partien', 't15' => '15 Minuten gespielt', 't30' => '30 Minuten gespielt'];
    }
    return ['open' => 'Spiel geöffnet', 'play' => 'Losgefahren', 'run1' => 'Erster Lauf im Ziel', 'run2' => '2 Läufe', 'run3' => '3 Läufe', 't5' => '5 Minuten gespielt', 'run5' => '5 Läufe', 'run7' => '7 Läufe', 'run10' => '10 Läufe', 't15' => '15 Minuten gespielt', 't30' => '30 Minuten gespielt'];
}

/** der Schritt, an dem man sieht, ob ein Spieler „angebissen“ hat */
function key_step(string $kind): array
{
    if ($kind === 'yeti') return ['map2', 'Erreicht Map 2'];
    if ($kind === 'bg') return ['g1', 'Spielt eine Partie zu Ende'];
    return ['run3', 'Fährt 3 Läufe'];
}

/** Quote eines Schritts an einem Tag: [Prozent, Grundmenge] oder null */
function step_rate(array $fd, string $ev, string $day, string $prev): ?array
{
    $f = $fd[$day] ?? [];
    if ($ev === 'play') {
        $num = (int)($f['play'] ?? 0);
        $den = (int)($f['open'] ?? 0);
    } elseif ($ev === 'back') {
        $num = (int)($f['back'] ?? 0);
        $den = (int)(($fd[$prev] ?? [])['play'] ?? 0);
    } else {
        $num = (int)($f[$ev] ?? 0);
        $den = (int)($f['play'] ?? 0);
    }
    if ($den <= 0) return null;
    return [(int)round(min(1, $num / $den) * 100), $den];
}

function rate_trend(?array $a, ?array $b): string
{
    // erst ab 10 Spielern an beiden Tagen, sonst schwanken die Prozente zu stark
    if (!$a || !$b || $a[1] < 10 || $b[1] < 10) return 'none';
    $d = $a[0] - $b[0];
    return $d >= 3 ? 'up' : ($d <= -3 ? 'down' : 'flat');
}

function build_model(string $gid, array $g, array $res, ?array $cg): array
{
    $kind = game_kind($gid, $g);
    $m = [
        'id' => $gid,
        'name' => (string)($g['name'] ?? $gid),
        'kind' => $kind,
        'ok' => false,
        'error' => $res['error'] ?? null,
        'at' => (int)($res['at'] ?? 0),
        'cg' => $cg,
        // noch nicht auf CrazyGames (Seite gibt es noch nicht): "In Prüfung"
        'review' => is_array($cg) && empty($cg['live']),
        'live' => 0,
    ];
    $d = $res['data'] ?? null;
    if (!is_array($d) || !isset($d['now'])) return $m;

    $m['ok'] = true;
    $nowMs = (int)$d['now'];
    $nowS = intdiv($nowMs, 1000);
    $a = $d['active'] ?? [];
    $t = $d['totals'] ?? [];
    $m['now'] = $nowMs;
    $m['live'] = (int)($a['h1'] ?? 0);
    $m['active'] = $a;
    $m['totals'] = $t;
    $m['recent'] = $d['recent'] ?? [];
    $m['top'] = $d['top'] ?? [];
    $since = (int)($d['tracking_since'] ?? 0);
    $m['since'] = $since;

    $byH = [];
    foreach ($d['hours'] ?? [] as $r) $byH[(int)$r['h']] = $r;
    $hourNow = intdiv($nowMs, 3600000);

    // ---- neue Spieler: heute gegen gestern zur selben Uhrzeit (Ortszeit)
    $newKey = $kind === 'bg' ? 'opens' : 'newp';
    $newSince = $kind === 'bg' ? BG_OPENS_SINCE : $since;
    $todayKey = date('Y-m-d', $nowS);
    $ydayTs = strtotime('yesterday', $nowS);
    $ydayKey = date('Y-m-d', $ydayTs);
    $perT = array_fill(0, 24, 0);
    $perY = array_fill(0, 24, 0);
    $newByDay = [];
    foreach ($byH as $h => $r) {
        $ts = $h * 3600;
        $v = (int)($r[$newKey] ?? 0);
        $day = date('Y-m-d', $ts);
        $newByDay[$day] = ($newByDay[$day] ?? 0) + $v;
        if ($day === $todayKey) $perT[(int)date('G', $ts)] += $v;
        elseif ($day === $ydayKey) $perY[(int)date('G', $ts)] += $v;
    }
    $cumT = [];
    $cumY = [];
    $s = 0;
    foreach ($perT as $i => $v) $cumT[$i] = ($s += $v);
    $s = 0;
    foreach ($perY as $i => $v) $cumY[$i] = ($s += $v);
    $H = (int)date('G', $nowS);
    $frac = (int)date('i', $nowS) / 60;
    $haveY = $newSince > 0 && intdiv($newSince, 1000) <= $ydayTs;
    $todayN = $cumT[23];
    $ydayAt = $haveY ? ($H > 0 ? $cumY[$H - 1] : 0) + $perY[$H] * $frac : null;
    $diff = $ydayAt !== null && $ydayAt >= 3 ? (int)round(($todayN - $ydayAt) / $ydayAt * 100) : null;
    $trend = $diff === null ? 'none' : ($diff >= 5 ? 'up' : ($diff <= -5 ? 'down' : 'flat'));
    $m['race'] = [
        'cumT' => $cumT, 'cumY' => $cumY, 'H' => $H, 'frac' => $frac, 'today' => $todayN,
        'ydayAt' => $ydayAt === null ? null : (int)round($ydayAt), 'ydayAll' => $haveY ? $cumY[23] : null,
        'diff' => $diff, 'trend' => $trend, 'haveY' => $haveY,
    ];
    $m['newByDay'] = $newByDay;
    $m['newSince'] = $newSince;

    // ---- Trichter (Tage nach UTC, wie auf dem Server gezählt)
    $fd = [];
    foreach ($d['funnel'] ?? [] as $r) $fd[(string)$r['day']][(string)$r['ev']] = (int)$r['n'];
    $T = gmdate('Y-m-d', $nowS);
    $Y = gmdate('Y-m-d', $nowS - 86400);
    $Y2 = gmdate('Y-m-d', $nowS - 2 * 86400);
    $W0 = gmdate('Y-m-d', $nowS - 6 * 86400);
    $week = [];
    foreach ($fd as $day => $evs) {
        if ($day < $W0) continue;
        foreach ($evs as $k => $n) $week[$k] = ($week[$k] ?? 0) + $n;
    }
    $m['fun'] = ['t' => $fd[$T] ?? [], 'y' => $fd[$Y] ?? [], 'w' => $week, 'steps' => steps_for($kind)];

    // ---- Quoten heute gegen gestern
    [$kEv, $kLabel] = key_step($kind);
    $rows = [
        ['play', 'Fängt an zu spielen', 'von allen, die das Spiel öffnen'],
        ['t5', 'Spielt 5 Minuten', 'von allen, die anfangen'],
        [$kEv, $kLabel, 'von allen, die anfangen'],
        ['back', 'Kommt wieder', 'an einem späteren Tag, gemessen an gestern'],
    ];
    $m['rates'] = [];
    foreach ($rows as [$ev, $label, $hint]) {
        $ra = step_rate($fd, $ev, $T, $Y);
        $rb = step_rate($fd, $ev, $Y, $Y2);
        $m['rates'][] = ['ev' => $ev, 'label' => $label, 'hint' => $hint, 'today' => $ra ? $ra[0] : null, 'yday' => $rb ? $rb[0] : null, 'trend' => rate_trend($ra, $rb)];
    }

    // ---- Summen der letzten 24 Stunden
    $sum24 = ['players' => 0, 'newp' => 0, 'subs' => 0, 'amount' => 0, 'games' => 0, 'bot_games' => 0, 'opens' => 0];
    foreach ($byH as $h => $r) {
        if ($h <= $hourNow - 24) continue;
        foreach ($sum24 as $k => $_) $sum24[$k] += (int)($r[$k] ?? 0);
    }
    $m['sum24'] = $sum24;

    // ---- Kennzahlen (Karte: 3, Spielseite: 6)
    $n24 = (int)($a['new24'] ?? 0);
    $n7 = (int)($a['new7'] ?? 0);
    if ($kind === 'bg') {
        $m['tiles'] = [
            ['Neue Geräte, 24 Std.', num($sum24['opens']), ''],
            ['Online, 24 Std.', num($a['h24'] ?? 0), num($n24) . ' neu'],
            ['Online, 7 Tage', num($a['d7'] ?? 0), num($n7) . ' neu'],
            ['Partien, 24 Std.', num($sum24['games'] + $sum24['bot_games']), num($sum24['bot_games']) . ' gegen Bots'],
            ['Online-Spieler gesamt', num($t['players'] ?? 0), num($t['cg'] ?? 0) . ' mit CG-Konto'],
            ['Höchstes Rating', num($t['max_rating'] ?? 1200), ''],
        ];
        $m['card'] = [['Online, 24 Std.', num($a['h24'] ?? 0)], ['Partien, 24 Std.', num($sum24['games'] + $sum24['bot_games'])]];
    } elseif ($kind === 'yeti') {
        $m['tiles'] = [
            ['Gerade aktiv', num($m['live']), 'letzte Stunde'],
            ['24 Std.', num($a['h24'] ?? 0), num($n24) . ' neu'],
            ['7 Tage', num($a['d7'] ?? 0), num($n7) . ' neu'],
            ['Verdient, 24 Std.', compact_num((float)$sum24['amount']), 'Münzen'],
            ['Spieler gesamt', num($t['players'] ?? 0), num($t['cg'] ?? 0) . ' mit CG-Konto'],
            ['Höchstes Level', num($t['max_level'] ?? 0), num($t['reborn'] ?? 0) . ' mit Rebirth'],
        ];
        $m['card'] = [['24 Std.', num($a['h24'] ?? 0)], ['7 Tage', num($a['d7'] ?? 0)]];
    } else {
        $players = (int)($t['players'] ?? 0);
        $m['tiles'] = [
            ['Gerade aktiv', num($m['live']), 'letzte Stunde'],
            ['24 Std.', num($a['h24'] ?? 0), num($n24) . ' neu'],
            ['7 Tage', num($a['d7'] ?? 0), num($n7) . ' neu'],
            ['Läufe, 24 Std.', num($sum24['subs']), ''],
            ['Spieler gesamt', num($players), num($t['cg'] ?? 0) . ' mit CG-Konto'],
            ['Bester Lauf', num($t['best'] ?? 0), $players ? str_replace('.', ',', (string)round((int)($t['runs'] ?? 0) / $players, 1)) . ' Läufe pro Spieler' : ''],
        ];
        $m['card'] = [['24 Std.', num($a['h24'] ?? 0)], ['7 Tage', num($a['d7'] ?? 0)]];
    }

    // ---- Diagramm: letzte 48 Stunden
    $sinceH = $kind === 'bg' ? intdiv(BG_OPENS_SINCE, 3600000) : ($since ? intdiv($since, 3600000) : $hourNow + 1);
    $hourBars = [];
    for ($h = $hourNow - 47; $h <= $hourNow; $h++) {
        $r = $byH[$h] ?? [];
        $ts = $h * 3600;
        $none = $h < $sinceH;
        $tip = weekday($ts) . ' ' . date('j.n., H', $ts) . '–' . date('H', $ts + 3600) . ' Uhr';
        if ($kind === 'bg') {
            $v = (int)($r['opens'] ?? 0);
            if ($none) $tip .= ' · neue Geräte noch nicht gezählt';
            else $tip .= ' · ' . num($v) . ' neue Geräte';
            $tip .= ' · ' . num($r['games'] ?? 0) . ' Online-Partien · ' . num($r['bot_games'] ?? 0) . ' gegen Bots';
        } else {
            $v = (int)($r['players'] ?? 0);
            if ($none) $tip .= ' · noch nicht gezählt';
            else {
                $tip .= ' · ' . num($v) . ' Spieler · ' . num($r['newp'] ?? 0) . ' neu';
                $tip .= $kind === 'yeti' ? ' · ' . num($r['amount'] ?? 0) . ' Münzen verdient' : ' · ' . num($r['subs'] ?? 0) . ' Läufe';
            }
        }
        if ($h === $hourNow) $tip .= ' · laufende Stunde';
        $hh = (int)date('G', $ts);
        $hourBars[] = [
            'segs' => [[$v, 's-main']],
            'label' => $hh % 6 === 0 ? ($hh === 0 ? weekday($ts) . ' ' . date('j.n.', $ts) : date('H', $ts) . ' Uhr') : null,
            'minor' => $hh % 12 !== 0,
            'tip' => $tip,
            'partial' => $h === $hourNow,
            'none' => $none,
        ];
    }
    $m['hourBars'] = $hourBars;

    // ---- Diagramm: letzte 14 Tage (Ortszeit)
    $days = [];
    $today = strtotime('today', $nowS);
    for ($i = 13; $i >= 0; $i--) {
        $ts = strtotime("-$i days", $today);
        $days[date('Y-m-d', $ts)] = ['ts' => $ts, 'subs' => 0, 'amount' => 0, 'newp' => 0, 'games' => 0, 'bot_games' => 0, 'opens' => 0];
    }
    foreach ($byH as $h => $r) {
        $k = date('Y-m-d', $h * 3600);
        if (!isset($days[$k])) continue;
        foreach (['subs', 'amount', 'newp', 'games', 'bot_games', 'opens'] as $f) $days[$k][$f] += (int)($r[$f] ?? 0);
    }
    $sinceDay = $kind === 'bg' ? 0 : ($since ? strtotime(date('Y-m-d', intdiv($since, 1000))) : PHP_INT_MAX);
    $dayBars = [];
    $i = 0;
    foreach ($days as $day) {
        $none = $day['ts'] < $sinceDay;
        $tip = weekday($day['ts']) . ' ' . date('j.n.', $day['ts']);
        if ($kind === 'bg') {
            $segs = [[$day['games'], 's-main'], [$day['bot_games'], 's-alt']];
            $tip .= ' · ' . num($day['games']) . ' Mensch gegen Mensch · ' . num($day['bot_games']) . ' gegen Bots';
        } elseif ($kind === 'yeti') {
            $segs = [[$day['amount'], 's-main']];
            $tip .= $none ? ' · noch nicht gezählt' : ' · ' . num($day['amount']) . ' Münzen verdient · ' . num($day['newp']) . ' neue Spieler';
        } else {
            $segs = [[$day['subs'], 's-main']];
            $tip .= $none ? ' · noch nicht gezählt' : ' · ' . num($day['subs']) . ' Läufe · ' . num($day['newp']) . ' neue Spieler';
        }
        if ($day['ts'] === $today) $tip .= ' · heute, läuft noch';
        $dayBars[] = ['segs' => $segs, 'label' => weekday($day['ts']) . ' ' . date('j.', $day['ts']), 'minor' => $i++ % 2 === 0, 'tip' => $tip, 'partial' => $day['ts'] === $today, 'none' => $none];
    }
    $m['dayBars'] = $dayBars;

    // ---- Backgammon: Online-Warteschlange, Partien, wer bleibt
    if ($kind === 'bg') {
        $q = ['24' => ['human' => 0, 'human_ms' => 0, 'bot' => 0, 'gaveup' => 0, 'gaveup_ms' => 0], '7' => ['human' => 0, 'human_ms' => 0, 'bot' => 0, 'gaveup' => 0, 'gaveup_ms' => 0]];
        foreach ($d['queue'] ?? [] as $r) {
            $h = (int)$r['h'];
            foreach (['24' => 24, '7' => 168] as $k => $span) {
                if ($h <= $hourNow - $span) continue;
                foreach ($q[$k] as $f => $_) $q[$k][$f] += (int)($r[$f] ?? 0);
            }
        }
        $m['queue'] = $q;
        $m['kinds'] = $d['kinds'] ?? [];
        $m['loyal'] = $d['loyal'] ?? [];
    }
    return $m;
}

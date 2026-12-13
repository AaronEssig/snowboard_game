<?php
// Darstellung: kleine Hilfen, Bausteine (Karten, Diagramme, Trichter, Tabellen) und die Seiten.

declare(strict_types=1);

const ASSET_V = '2';

function e($s): string { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
function num($v): string { return number_format((float)$v, 0, ',', '.'); }
function compact_num(float $v): string
{
    if ($v >= 1e9) return rtrim(rtrim(number_format($v / 1e9, 1, ',', '.'), '0'), ',') . ' Mrd.';
    if ($v >= 1e6) return rtrim(rtrim(number_format($v / 1e6, 1, ',', '.'), '0'), ',') . ' Mio.';
    if ($v >= 1e4) return rtrim(rtrim(number_format($v / 1e3, 1, ',', '.'), '0'), ',') . ' Tsd.';
    return num($v);
}
function weekday(int $ts): string { return ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][(int)date('w', $ts)]; }
function when(int $ms): string
{
    if ($ms <= 0) return '–';
    $ts = intdiv($ms, 1000);
    return weekday($ts) . ' ' . date('j.n., H:i', $ts);
}
function ago(int $ms, int $nowMs): string
{
    if ($ms <= 0) return '–';
    $s = max(0, intdiv($nowMs - $ms, 1000));
    if ($s < 60) return 'gerade eben';
    if ($s < 3600) return 'vor ' . intdiv($s, 60) . ' Min.';
    if ($s < 86400) return 'vor ' . intdiv($s, 3600) . ' Std.';
    return when($ms);
}
function self_url(array $q = []): string
{
    $path = strtok($_SERVER['REQUEST_URI'] ?? '/', '?') ?: '/';
    return $path . ($q ? '?' . http_build_query($q) : '');
}
function nice_max(float $v): float
{
    if ($v <= 4) return 4;
    $p = 10 ** floor(log10($v));
    // runde Obergrenze, deren Hälfte auch eine ganze Zahl ist (keine 12,5 an der Achse)
    foreach ([1, 2, 3, 4, 5, 6, 8, 10] as $mul) {
        $top = $mul * $p;
        if ($top >= $v && fmod($top / 2, 1.0) == 0.0) return $top;
    }
    return 10 * $p;
}
function pct_str(?int $p): string { return $p === null ? '–' : $p . '&nbsp;%'; }

// ------------------------------------------------------------------ Bildchen

function game_icon(string $kind): string
{
    if ($kind === 'yeti') return '<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/></g></svg>';
    if ($kind === 'bg') return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="currentColor"/><g fill="#fff"><circle cx="8.6" cy="8.6" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="15.4" cy="15.4" r="1.8"/></g></svg>';
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 19.5 9 6.5l4.2 6.6 2.3-3.3 7 9.7z" fill="currentColor"/><path d="M9 6.5l2 3.2-2 1.1-1.9-1.1z" fill="#fff"/></svg>';
}

function weather_svg(string $t): string
{
    if ($t === 'up') return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="6.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M16 2.5v4M16 25.5v4M2.5 16h4M25.5 16h4M6.4 6.4l2.8 2.8M22.8 22.8l2.8 2.8M6.4 25.6l2.8-2.8M22.8 9.2l2.8-2.8"/></g></svg>';
    if ($t === 'flat') return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="12" cy="12" r="5.5" fill="currentColor" opacity=".55"/><path d="M9 25h15a5 5 0 0 0 0-10 7 7 0 0 0-13.3 2A4 4 0 0 0 9 25z" fill="currentColor"/></svg>';
    if ($t === 'down') return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 19h16a5 5 0 0 0 0-10 7 7 0 0 0-13.3 2A4 4 0 0 0 8 19z" fill="currentColor"/><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M11 23l-1.5 4M17 23l-1.5 4M23 23l-1.5 4"/></g></svg>';
    return '';
}

function weather_word(string $t): string
{
    return ['up' => 'Mehr neue Spieler als gestern um diese Zeit', 'flat' => 'Etwa so viele neue Spieler wie gestern um diese Zeit', 'down' => 'Weniger neue Spieler als gestern um diese Zeit'][$t] ?? '';
}

function thumb(bool $down = false): string
{
    return '<svg class="th' . ($down ? ' dn' : '') . '" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 9l3-6a2 2 0 0 1 2 2v3h4a2 2 0 0 1 2 2.3l-1 6A2 2 0 0 1 15 18H7zM2 9h3v9H2z" fill="currentColor"/></svg>';
}

/** Bewertung auf CrazyGames: "9,5" mit Daumen hoch/runter */
function rating_html(?array $cg, bool $long = false): string
{
    if (!$cg) return '<span class="cg-none">–</span>';
    if (empty($cg['live'])) return '<span class="cg-none">noch nicht live</span>';
    $r = $cg['rating'] === null ? '–' : str_replace('.', ',', (string)round((float)$cg['rating'], 1));
    $votes = '<small class="votes"><span title="Daumen hoch">' . thumb() . num($cg['up']) . '</span><span title="Daumen runter">' . thumb(true) . num($cg['down']) . '</span></small>';
    return '<span class="cg-r">' . e($r) . '</span>' . $votes . ($long ? '<a class="cg-link" href="' . e($cg['url']) . '" target="_blank" rel="noopener noreferrer">Auf CrazyGames ansehen</a>' : '');
}

function status_html(array $m): string
{
    if ($m['review']) return '<span class="status st-review" title="Auf CrazyGames gibt es noch keine Spielseite">In Prüfung</span>';
    if (!$m['ok']) return '<span class="status st-off">keine Daten</span>';
    return '<span class="status st-live" title="aktiv in der letzten Stunde"><i class="pulse" aria-hidden="true"></i>' . num($m['live']) . ' gerade</span>';
}

// ------------------------------------------------------------------ Bausteine

/** Rennen: neue Spieler heute (Linie) gegen gestern (gestrichelt), aufsummiert über den Tag */
function race_svg(array $r, string $cls = ''): string
{
    $W = 320;
    $Hh = 120;
    $P = 6;
    $max = max(4, $r['today'], $r['haveY'] ? $r['cumY'][23] : 0) * 1.08;
    $x = function (float $hr) use ($W, $P) { return number_format($P + $hr / 24 * ($W - 2 * $P), 1, '.', ''); };
    $y = function (float $v) use ($Hh, $P, $max) { return number_format($Hh - $P - $v / $max * ($Hh - 2 * $P), 1, '.', ''); };
    $path = function (array $pts) use ($x, $y) {
        $s = '';
        foreach ($pts as $i => $p) $s .= ($i ? 'L' : 'M') . $x($p[0]) . ',' . $y($p[1]);
        return $s;
    };
    $pT = [[0, 0]];
    for ($i = 0; $i < $r['H']; $i++) $pT[] = [$i + 1, $r['cumT'][$i]];
    $end = $r['H'] + $r['frac'];
    $pT[] = [$end, $r['cumT'][$r['H']]];
    $svg = '<svg class="race ' . $cls . '" viewBox="0 0 ' . $W . ' ' . $Hh . '" preserveAspectRatio="none" role="img" aria-label="Neue Spieler heute: ' . num($r['today']) . ($r['haveY'] ? ', gestern bis zur selben Zeit: ' . num($r['ydayAt']) : '') . '">';
    foreach ([6, 12, 18] as $g) $svg .= '<path class="r-grid" d="M' . $x($g) . ',' . $P . 'V' . ($Hh - $P) . '"/>';
    $svg .= '<path class="r-area" d="' . $path($pT) . 'L' . $x($end) . ',' . ($Hh - $P) . 'L' . $x(0) . ',' . ($Hh - $P) . 'Z"/>';
    if ($r['haveY']) {
        $pY = [[0, 0]];
        for ($i = 0; $i < 24; $i++) $pY[] = [$i + 1, $r['cumY'][$i]];
        $svg .= '<path class="r-y" d="' . $path($pY) . '"/>';
    }
    $svg .= '<path class="r-t" d="' . $path($pT) . '"/>';
    // Punkt "jetzt" als HTML, damit er bei gestreckter Grafik rund bleibt
    $dx = ($P + $end / 24 * ($W - 2 * $P)) / $W * 100;
    $dy = ($P + $r['cumT'][$r['H']] / $max * ($Hh - 2 * $P)) / $Hh * 100;
    $svg .= '</svg><i class="r-dot" style="left:' . round($dx, 2) . '%;bottom:' . round($dy, 2) . '%"></i>';
    return '<div class="race-wrap">' . $svg . '</div><div class="race-x" aria-hidden="true"><span>0 Uhr</span><span>6</span><span>12</span><span>18</span><span>24 Uhr</span></div>';
}

function race_block(array $m, string $cls = ''): string
{
    $r = $m['race'];
    $leg = '<div class="legend"><span class="lt">heute</span>' . ($r['haveY'] ? '<span class="ly">gestern, ' . num($r['ydayAll']) . ' am ganzen Tag</span>' : '') . '</div>';
    return '<div class="g-race ' . $cls . '">' . $leg . race_svg($r) . '</div>';
}

function hero_html(array $m): string
{
    $r = $m['race'];
    $what = $m['kind'] === 'bg' ? 'neue Geräte heute' : 'neue Spieler heute';
    $h = '<div class="g-hero">';
    if ($r['trend'] !== 'none') $h .= '<div class="wx wx-' . $r['trend'] . '" title="' . e(weather_word($r['trend'])) . '">' . weather_svg($r['trend']) . '<span class="sr">' . e(weather_word($r['trend'])) . '</span></div>';
    $h .= '<div class="big"><b>' . num($r['today']) . '</b><span>' . $what . '</span></div><div class="vs">';
    if ($r['haveY']) {
        $h .= 'gestern bis ' . date('H:i', intdiv($m['now'], 1000)) . ' Uhr: <b>' . num($r['ydayAt']) . '</b>';
        if ($r['diff'] !== null) $h .= ' <em class="d-' . $r['trend'] . '">' . ($r['diff'] > 0 ? '+' : '') . $r['diff'] . '&nbsp;%</em>';
    } else {
        $h .= 'Vergleich mit gestern ab morgen';
    }
    return $h . '</div></div>';
}

function rates_html(array $m, bool $hints = false): string
{
    $h = '<ul class="g-rates">';
    foreach ($m['rates'] as $r) {
        $title = $r['trend'] === 'up' ? 'besser als gestern' : ($r['trend'] === 'down' ? 'schlechter als gestern' : '');
        $h .= '<li class="t-' . $r['trend'] . '"' . ($title ? ' title="' . $title . '"' : '') . '><span class="rl">' . e($r['label']) . ($hints ? '<small>' . e($r['hint']) . '</small>' : '') . '</span>';
        $h .= '<span class="rv">' . pct_str($r['today']) . '</span><span class="rd">gestern ' . pct_str($r['yday']) . '</span></li>';
    }
    return $h . '</ul>';
}

/** wenig Daten: Hinweis statt leerer Diagramme */
function thin(array $m): bool
{
    return (int)($m['fun']['w']['open'] ?? 0) < 20 && (int)($m['active']['d7'] ?? 0) < 20;
}

function card_html(array $m): string
{
    $k = $m['kind'];
    $href = e(self_url(['game' => $m['id']]));
    $h = '<article class="game g-' . $k . ($m['review'] ? ' review' : '') . '">';
    $h .= '<a class="g-head" href="' . $href . '"><span class="g-badge">' . game_icon($k) . '</span><h2>' . e($m['name']) . '</h2>' . status_html($m) . '</a>';
    if (!$m['ok']) {
        return $h . '<p class="empty">' . e($m['error'] ?: 'Keine Daten.') . '</p></article>';
    }
    $h .= hero_html($m);
    if (thin($m)) {
        $h .= '<p class="empty">' . ($m['review'] ? 'Noch kaum Spieler außer deinen Tests. Sobald CrazyGames das Spiel freigibt, laufen hier neue Geräte, Online-Partien und die Bewertung ein.' : 'Noch zu wenige Spieler für Kurven und Quoten.') . '</p>';
    } else {
        $h .= race_block($m);
    }
    $h .= '<dl class="g-kpi">';
    foreach ($m['card'] as [$l, $v]) $h .= '<div><dt>' . e($l) . '</dt><dd>' . $v . '</dd></div>';
    $h .= '<div><dt>Bewertung</dt><dd>' . rating_html($m['cg']) . '</dd></div></dl>';
    if (!thin($m)) $h .= rates_html($m);
    $h .= '<a class="g-more" href="' . $href . '">Alle Zahlen</a>';
    return $h . '</article>';
}

/**
 * Säulendiagramm (auch gestapelt).
 * $bars = [['segs' => [[Wert, Klasse], ...], 'label' => Achsentext|null, 'minor' => bool, 'tip' => 'Titel · Zeile · Zeile', 'partial' => bool, 'none' => bool]]
 */
function bars_html(array $bars, string $title, string $unit, array $legend = [], string $cls = ''): string
{
    $max = 0;
    foreach ($bars as $b) $max = max($max, array_sum(array_column($b['segs'], 0)));
    $top = nice_max($max);
    $h = '<figure class="chart ' . $cls . '" aria-label="' . e($title) . '">';
    if ($legend) {
        $h .= '<figcaption class="c-legend">';
        foreach ($legend as [$c, $l]) $h .= '<span><i class="' . e($c) . '"></i>' . e($l) . '</span>';
        $h .= '</figcaption>';
    }
    $h .= '<div class="plot"><div class="grid">';
    foreach ([$top, $top / 2, 0] as $t) $h .= '<div class="gl"><span>' . e(compact_num($t)) . '</span></div>';
    $h .= '</div><div class="bars" style="--n:' . count($bars) . '">';
    foreach ($bars as $b) {
        $sum = array_sum(array_column($b['segs'], 0));
        $pct = $top > 0 ? round($sum / $top * 100, 2) : 0;
        $c = 'bar' . (!empty($b['partial']) ? ' partial' : '') . (!empty($b['none']) ? ' none' : '');
        $h .= '<div class="' . $c . '" tabindex="0" data-tip="' . e($b['tip']) . '"><span class="stack" style="height:' . $pct . '%">';
        foreach ($b['segs'] as [$v, $sc]) if ($v > 0) $h .= '<i class="' . e($sc) . '" style="flex-grow:' . (int)$v . '"></i>';
        $h .= '</span></div>';
    }
    $h .= '</div></div><div class="xaxis" style="--n:' . count($bars) . '">';
    foreach ($bars as $b) $h .= '<span' . (!empty($b['minor']) ? ' class="minor"' : '') . '>' . ($b['label'] !== null ? '<b>' . e($b['label']) . '</b>' : '') . '</span>';
    $h .= '</div><details class="as-table"><summary>Als Tabelle</summary><table><thead><tr><th>Zeitraum</th><th class="num">' . e($unit) . '</th></tr></thead><tbody>';
    foreach (array_reverse($bars) as $b) {
        if (!empty($b['none'])) continue;
        $parts = explode(' · ', $b['tip']);
        $h .= '<tr><td>' . e($parts[0]) . '</td><td class="num">' . num(array_sum(array_column($b['segs'], 0))) . '</td></tr>';
    }
    return $h . '</tbody></table></details></figure>';
}

/** Trichter mit Umschalter 7 Tage / Gestern / Heute (ohne JavaScript, über Radio-Knöpfe) */
function funnel_html(array $m): string
{
    $id = 'fr-' . $m['kind'];
    $sets = ['w' => ['7 Tage', $m['fun']['w']], 'y' => ['Gestern', $m['fun']['y']], 't' => ['Heute', $m['fun']['t']]];
    $h = '<section class="panel funnel">';
    foreach ($sets as $k => $_) $h .= '<input type="radio" class="fr fr-' . $k . ' sr" name="' . $id . '" id="' . $id . '-' . $k . '"' . ($k === 'w' ? ' checked' : '') . '>';
    $h .= '<div class="p-head"><h2>Wo hören die Spieler auf?</h2><div class="seg">';
    foreach ($sets as $k => [$l, $_]) $h .= '<label for="' . $id . '-' . $k . '">' . $l . '</label>';
    $h .= '</div></div><p class="sub">neue Geräte, jedes zählt pro Schritt einmal · Tage nach UTC (ab 1 Uhr)</p><div class="lists">';
    foreach ($sets as $k => [$l, $f]) {
        $base = (int)($f['open'] ?? 0);
        $h .= '<div class="fun fun-' . $k . '">';
        if ($base <= 0) {
            $h .= '<p class="empty">Für diesen Zeitraum gibt es noch keine Zahlen.</p></div>';
            continue;
        }
        $h .= '<ol>';
        $prev = null;
        foreach ($m['fun']['steps'] as $ev => $label) {
            $v = (int)($f[$ev] ?? 0);
            $p = min(100, (int)round($v / $base * 100));
            $lost = $prev !== null ? $prev - $v : 0;
            $step = $prev ? ' · ' . (int)round($v / $prev * 100) . ' % vom Schritt davor' : '';
            $h .= '<li style="--p:' . $p . '%" title="' . e($label . ': ' . num($v) . $step) . '"><span class="fl">' . e($label) . '</span><span class="fb"><i></i></span><span class="fv">' . num($v) . '</span><span class="fp">' . $p . '&nbsp;%</span><span class="fx">' . ($lost > 0 ? '−' . num($lost) : '') . '</span></li>';
            $prev = $v;
        }
        $back = (int)($f['back'] ?? 0);
        $h .= '</ol><p class="foot">Wiedergekommen an einem späteren Tag: <b>' . num($back) . '</b> ' . ($k === 'w' ? 'Besuche in 7 Tagen' : 'Geräte') . '.</p></div>';
    }
    return $h . '</div></section>';
}

/** schmale Balkenliste: [[Bezeichnung, Zahl, Hinweis?], ...] relativ zu $base */
function mini_bars(array $rows, int $base, string $cls = ''): string
{
    $h = '<ol class="mini ' . $cls . '">';
    foreach ($rows as $r) {
        $v = (int)$r[1];
        $p = $base > 0 ? min(100, (int)round($v / $base * 100)) : 0;
        $h .= '<li style="--p:' . $p . '%"' . (isset($r[2]) ? ' title="' . e($r[2]) . '"' : '') . '><span class="fl">' . e($r[0]) . '</span><span class="fb"><i></i></span><span class="fv">' . num($v) . '</span><span class="fp">' . ($base > 0 ? $p . '&nbsp;%' : '') . '</span></li>';
    }
    return $h . '</ol>';
}

function table_recent(array $m): string
{
    $k = $m['kind'];
    $cols = $k === 'bg' ? ['Rating', 'Partien'] : ($k === 'yeti' ? ['Verdient', 'Level'] : ['Bester Lauf', 'Läufe']);
    $h = '<table class="list"><thead><tr><th>Spieler</th><th class="num">' . $cols[0] . '</th><th class="num">' . $cols[1] . '</th><th class="num">Zuletzt</th></tr></thead><tbody>';
    foreach ($m['recent'] as $i => $r) {
        if ($i === 12) $h .= '</tbody><tbody class="more" id="more-' . e($m['kind']) . '" hidden>';
        $c2 = $k === 'bg' ? num($r['games'] ?? 0) . ($r['games'] ?? 0 ? ' <small>(' . num($r['wins'] ?? 0) . ' Siege)</small>' : '') : num($k === 'yeti' ? ($r['level'] ?? 0) : ($r['runs'] ?? 0));
        $h .= '<tr><td>' . name_cell($r, $m['now']) . '</td><td class="num">' . num($r['score'] ?? 0) . '</td><td class="num">' . $c2 . '</td><td class="num ago" title="' . e(when((int)$r['last_ts'])) . '">' . e(ago((int)$r['last_ts'], $m['now'])) . '</td></tr>';
    }
    if (!$m['recent']) $h .= '<tr><td colspan="4" class="empty">Noch niemand gespielt.</td></tr>';
    $h .= '</tbody></table>';
    if (count($m['recent']) > 12) $h .= '<button type="button" class="more-btn" data-more="more-' . e($m['kind']) . '">Alle ' . count($m['recent']) . ' zeigen</button>';
    return $h;
}

function table_top(array $m): string
{
    $k = $m['kind'];
    $col = $k === 'bg' ? 'Rating' : ($k === 'yeti' ? 'Verdient' : 'Punkte');
    $h = '<table class="list"><thead><tr><th class="rk">#</th><th>Spieler</th><th class="num">' . $col . '</th><th class="num">Zuletzt</th></tr></thead><tbody>';
    foreach ($m['top'] as $i => $r) {
        $h .= '<tr><td class="rk"><span class="medal m' . ($i + 1) . '">' . ($i + 1) . '</span></td><td>' . name_cell($r, $m['now'], false) . '</td><td class="num">' . num($r['score'] ?? 0) . '</td><td class="num ago" title="' . e(when((int)$r['last_ts'])) . '">' . e(ago((int)$r['last_ts'], $m['now'])) . '</td></tr>';
    }
    if (!$m['top']) $h .= '<tr><td colspan="4" class="empty">Noch keine Einträge.</td></tr>';
    return $h . '</tbody></table>';
}

function name_cell(array $r, int $nowMs, bool $markNew = true): string
{
    $h = e($r['name'] ?? '?');
    if (!empty($r['cg'])) $h .= ' <abbr class="cg" title="Mit CrazyGames-Konto angemeldet">CG</abbr>';
    if ($markNew && (int)($r['first_ts'] ?? 0) > $nowMs - 86400000) $h .= ' <span class="new" title="Zum ersten Mal dabei: ' . e(when((int)$r['first_ts'])) . '">neu</span>';
    return $h;
}

/** Zuletzt gespielt, alle Spiele gemischt */
function ticker_html(array $models): string
{
    $all = [];
    foreach ($models as $m) {
        if (!$m['ok']) continue;
        foreach (array_slice($m['recent'], 0, 12) as $r) if ((int)($r['last_ts'] ?? 0) > 0) $all[] = [$m, $r];
    }
    usort($all, function ($a, $b) { return (int)$b[1]['last_ts'] <=> (int)$a[1]['last_ts']; });
    $h = '<section class="panel ticker"><h2>Zuletzt gespielt</h2><ol>';
    foreach (array_slice($all, 0, 10) as [$m, $r]) {
        $k = $m['kind'];
        if ($k === 'bg') $what = (int)($r['games'] ?? 0) > 0 ? num($r['games']) . ' Partien' : 'online geschaut';
        elseif ($k === 'yeti') $what = 'Level ' . num($r['level'] ?? 0);
        else $what = num($r['runs'] ?? 0) . ' Läufe';
        $h .= '<li><i class="dot d-' . $k . '" title="' . e($m['name']) . '"></i><b>' . e($r['name'] ?? '?') . '</b>' . (!empty($r['cg']) ? '<abbr class="cg" title="Mit CrazyGames-Konto angemeldet">CG</abbr>' : '') . '<span class="rr">' . $what . '</span><span class="ra">' . e(ago((int)$r['last_ts'], $m['now'])) . '</span></li>';
    }
    if (!$all) $h .= '<li class="empty">Noch niemand gespielt.</li>';
    return $h . '</ol></section>';
}

/** Übersicht: neue Spieler pro Tag, alle Spiele gestapelt */
function all_days_html(array $models): string
{
    $today = strtotime('today');
    $bars = [];
    $legend = [];
    $since = 0;
    foreach ($models as $m) if ($m['ok'] && $m['kind'] !== 'bg' && $m['newSince'] > 0) $since = $since ? min($since, $m['newSince']) : $m['newSince'];
    foreach ($models as $m) if ($m['ok']) $legend[] = ['s-' . $m['kind'], $m['name'] . ($m['kind'] === 'bg' ? ' (neue Geräte)' : '')];
    for ($i = 13; $i >= 0; $i--) {
        $ts = strtotime("-$i days", $today);
        $key = date('Y-m-d', $ts);
        $segs = [];
        $tip = weekday($ts) . ' ' . date('j.n.', $ts);
        foreach ($models as $m) {
            if (!$m['ok']) continue;
            $v = (int)($m['newByDay'][$key] ?? 0);
            $segs[] = [$v, 's-' . $m['kind']];
            $tip .= ' · ' . $m['name'] . ': ' . num($v);
        }
        if ($ts === $today) $tip .= ' · heute, läuft noch';
        $none = $since > 0 && strtotime('+1 day', $ts) <= intdiv($since, 1000);
        if ($none) $tip = weekday($ts) . ' ' . date('j.n.', $ts) . ' · noch nicht gezählt';
        $bars[] = ['segs' => $segs, 'label' => weekday($ts) . ' ' . date('j.', $ts), 'minor' => $i % 2 === 1, 'tip' => $tip, 'partial' => $ts === $today, 'none' => $none];
    }
    return '<section class="panel"><div class="p-head"><h2>Neue Spieler pro Tag</h2></div><p class="sub">alle Spiele, letzte 14 Tage</p>' . bars_html($bars, 'Neue Spieler pro Tag, alle Spiele', 'Neue Spieler', $legend, 'chart-days') . '</section>';
}

function sec(int $ms, int $n): string
{
    if ($n <= 0) return '–';
    $s = $ms / $n / 1000;
    return $s < 60 ? number_format($s, 0, ',', '.') . ' s' : number_format($s / 60, 1, ',', '.') . ' min';
}

/** Backgammon: Online-Suche, Partien, wer bleibt, Lern-Runde, Leiter */
function bg_html(array $m): string
{
    $h = '<div class="two">';
    // Online-Suche
    $h .= '<section class="panel queue"><div class="p-head"><h2>Online-Suche</h2></div><p class="sub">Wer 18 Sekunden niemanden findet, bekommt einen Bot</p>';
    foreach (['24' => 'Letzte 24 Stunden', '7' => 'Letzte 7 Tage'] as $k => $l) {
        $q = $m['queue'][$k];
        $tot = $q['human'] + $q['bot'] + $q['gaveup'];
        $h .= '<div class="q-block"><h3>' . $l . ' <span>' . num($tot) . ' Suchen</span></h3>';
        if ($tot <= 0) {
            $h .= '<p class="empty">Noch niemand online gesucht.</p></div>';
            continue;
        }
        $h .= '<div class="q-bar" role="img" aria-label="' . e(num($q['human']) . ' echter Gegner, ' . num($q['bot']) . ' Bot, ' . num($q['gaveup']) . ' abgebrochen') . '">';
        foreach (['human' => 'q-h', 'bot' => 'q-b', 'gaveup' => 'q-x'] as $f => $c) if ($q[$f] > 0) $h .= '<i class="' . $c . '" style="flex-grow:' . $q[$f] . '"></i>';
        $h .= '</div><dl class="q-legend">';
        $h .= '<div><dt><i class="q-h"></i>Echter Gegner</dt><dd>' . num($q['human']) . ' <small>' . round($q['human'] / $tot * 100) . '&nbsp;%</small></dd><dd class="note">Ø ' . sec($q['human_ms'], $q['human']) . ' gewartet</dd></div>';
        $h .= '<div><dt><i class="q-b"></i>Bot</dt><dd>' . num($q['bot']) . ' <small>' . round($q['bot'] / $tot * 100) . '&nbsp;%</small></dd></div>';
        $h .= '<div><dt><i class="q-x"></i>Abgebrochen</dt><dd>' . num($q['gaveup']) . ' <small>' . round($q['gaveup'] / $tot * 100) . '&nbsp;%</small></dd><dd class="note">nach Ø ' . sec($q['gaveup_ms'], $q['gaveup']) . '</dd></div>';
        $h .= '</dl></div>';
    }
    $h .= '</section>';
    // Partien nach Art
    $names = ['public' => 'Online, zufälliger Gegner', 'bot' => 'Online gegen Bot', 'private' => 'Freundes-Tisch'];
    $h .= '<section class="panel"><div class="p-head"><h2>Online-Partien</h2></div><p class="sub">letzte 7 Tage, wie sie enden</p>';
    if (!$m['kinds']) {
        $h .= '<p class="empty">Noch keine Online-Partie in den letzten 7 Tagen.</p>';
    } else {
        $h .= '<div class="scroll"><table class="list kinds"><thead><tr><th>Art</th><th class="num">Partien</th><th class="num">Ø Züge</th><th class="num">zu Ende</th><th class="num">aufgegeben</th><th class="num">Zeit um</th><th class="num">verlassen</th></tr></thead><tbody>';
        foreach ($m['kinds'] as $r) {
            $n = max(1, (int)$r['n']);
            $p = function ($v) use ($n) { return num($v) . ' <small>' . round((int)$v / $n * 100) . '&nbsp;%</small>'; };
            $h .= '<tr><td>' . e($names[$r['kind']] ?? $r['kind']) . '</td><td class="num"><b>' . num($r['n']) . '</b></td><td class="num">' . num($r['turns']) . '</td><td class="num">' . $p($r['normal']) . '</td><td class="num">' . $p($r['resign']) . '</td><td class="num">' . $p($r['timeout']) . '</td><td class="num">' . $p($r['left_']) . '</td></tr>';
        }
        $h .= '</tbody></table></div>';
    }
    $l = $m['loyal'];
    $h .= '<h3 class="h3-gap">Bleiben online dabei</h3><p class="sub">Online-Spieler nach Zahl ihrer Partien, seit Start</p>';
    $h .= (int)($l['g1'] ?? 0) > 0
        ? mini_bars([['1 Partie', $l['g1'] ?? 0], ['2 Partien', $l['g2'] ?? 0], ['5 Partien', $l['g5'] ?? 0], ['10 Partien', $l['g10'] ?? 0], ['25 Partien', $l['g25'] ?? 0]], (int)$l['g1'], 'm-loyal')
        : '<p class="empty">Noch niemand hat online zu Ende gespielt.</p>';
    $h .= '</section></div>';

    // Lern-Runde, Leiter, Extras (7 Tage)
    $w = $m['fun']['w'];
    $play = (int)($w['play'] ?? 0);
    $h .= '<div class="three">';
    $tut = (int)($w['tuts'] ?? 0) + (int)($w['tutx'] ?? 0);
    $h .= '<section class="panel"><div class="p-head"><h2>Lern-Runde</h2></div><p class="sub">letzte 7 Tage</p>';
    if ($tut <= 0) {
        $h .= '<p class="empty">Kommt mit dem Tutorial-Update: wie viele die Lern-Runde machen oder überspringen, und was sie danach wählen.</p>';
    } else {
        $h .= mini_bars([['Gestartet', $w['tuts'] ?? 0], ['Übersprungen', $w['tutx'] ?? 0], ['Fertig gespielt', $w['tutd'] ?? 0]], $tut, 'm-tut');
        $c = (int)($w['c_on'] ?? 0) + (int)($w['c_ai'] ?? 0) + (int)($w['c_fr'] ?? 0) + (int)($w['c_menu'] ?? 0);
        $h .= '<h3 class="h3-gap">Danach gewählt</h3>' . mini_bars([['Online spielen', $w['c_on'] ?? 0], ['Weiter gegen Pip', $w['c_ai'] ?? 0], ['Freund einladen', $w['c_fr'] ?? 0], ['Menü', $w['c_menu'] ?? 0]], $c, 'm-choice');
    }
    $h .= '</section>';
    $h .= '<section class="panel"><div class="p-head"><h2>Gegner-Leiter</h2></div><p class="sub">letzte 7 Tage, von allen, die anfangen</p>';
    $h .= mini_bars([['Ersten Gegner besiegt', $w['win1'] ?? 0], ['Gegner 3 erreicht', $w['lad3'] ?? 0], ['Gegner 5 erreicht', $w['lad5'] ?? 0], ['Yuki erreicht', $w['lad8'] ?? 0], ['Yuki besiegt', $w['champ'] ?? 0]], $play, 'm-lad');
    $h .= '</section>';
    $h .= '<section class="panel"><div class="p-head"><h2>Sonst noch</h2></div><p class="sub">letzte 7 Tage, von allen, die anfangen</p>';
    $h .= mini_bars([['Zu zweit an einem Gerät', $w['local'] ?? 0], ['Freundes-Tisch angelegt', $w['frn'] ?? 0], ['Freundes-Tisch beigetreten', $w['frj'] ?? 0], ['Erster Kauf im Shop', $w['shop1'] ?? 0], ['Werbung für doppelte Münzen', $w['ad1'] ?? 0], ['Tagesbonus abgeholt', $w['daily'] ?? 0], ['3 Tage in Folge', $w['streak3'] ?? 0]], $play, 'm-extra');
    $h .= '</section></div>';
    return $h;
}

// ------------------------------------------------------------------ Seiten

function page_start(string $title, string $bodyCls = ''): void
{
    echo '<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">';
    echo '<meta name="robots" content="noindex, nofollow"><meta name="theme-color" content="#16223f"><title>' . e($title) . '</title>';
    echo '<link rel="preload" href="assets/fonts/lilita-one-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>';
    echo '<link rel="stylesheet" href="assets/style.css?v=' . ASSET_V . '"></head><body' . ($bodyCls ? ' class="' . e($bodyCls) . '"' : '') . '>';
}

function top_bar(array $games, string $sel, array $models, int $at): string
{
    $live = 0;
    foreach ($models as $m) $live += $m['live'];
    $h = '<header class="top"><a class="brand" href="' . e(self_url()) . '"><span class="logo" aria-hidden="true"></span>Spiel-Statistik</a>';
    $h .= '<div class="live-all" title="aktiv in der letzten Stunde, alle Spiele"><i class="pulse" aria-hidden="true"></i><b>' . num($live) . '</b> spielen gerade</div>';
    $h .= '<nav class="tabs" aria-label="Ansicht wählen"><a href="' . e(self_url()) . '"' . ($sel === '' ? ' aria-current="page"' : '') . '>Alle Spiele</a>';
    foreach ($games as $gid => $g) {
        $k = $models[$gid]['kind'] ?? 'shred';
        $tab = $g['tab'] ?? (['shred' => 'Shred Park', 'yeti' => 'Yeti', 'bg' => 'Backgammon'][$k] ?? ($g['name'] ?? $gid));
        $h .= '<a href="' . e(self_url(['game' => $gid])) . '"' . ($gid === $sel ? ' aria-current="page"' : '') . ' title="' . e($g['name'] ?? $gid) . '"><i class="dot d-' . e($k) . '" aria-hidden="true"></i>' . e($tab) . '</a>';
    }
    $q = $sel === '' ? ['refresh' => 1] : ['game' => $sel, 'refresh' => 1];
    $h .= '</nav><div class="meta"><span>Stand ' . ($at ? date('H:i', $at) : '–') . '</span><a class="btn" href="' . e(self_url($q)) . '">Aktualisieren</a><a class="out" href="' . e(self_url(['logout' => 1])) . '">Abmelden</a></div></header>';
    return $h;
}

function page_end(): void
{
    echo '<div id="tip" role="tooltip" hidden></div><script src="assets/app.js?v=' . ASSET_V . '" defer></script></body></html>';
}

function render_overview(array $games, array $models, int $at): void
{
    page_start('Alle Spiele · Statistik');
    echo '<div id="app">' . top_bar($games, '', $models, $at) . '<main>';
    foreach ($models as $m) if ($m['error']) echo '<p class="notice" role="alert"><b>' . e($m['name']) . ':</b> ' . e($m['error']) . '</p>';
    echo '<section class="games" aria-label="Spiele">';
    foreach ($models as $m) echo card_html($m);
    echo '</section><div class="row2">' . all_days_html($models) . ticker_html($models) . '</div>';
    echo '<p class="foot">„Neue Spieler heute“ zählt nach deutscher Zeit ab Mitternacht und vergleicht mit gestern bis zur selben Uhrzeit. Die Quoten in den Karten zählen nach UTC-Tagen (ab 1 Uhr). Wetter: Sonne = mindestens 5 % mehr als gestern, Regen = mindestens 5 % weniger. Bewertung: von der öffentlichen CrazyGames-Seite, alle 30 Minuten neu.</p>';
    echo '</main></div>';
    page_end();
}

function render_game(array $games, string $gid, array $models, int $at): void
{
    $m = $models[$gid];
    $k = $m['kind'];
    page_start($m['name'] . ' · Statistik', 'one g-' . $k);
    echo '<div id="app">' . top_bar($games, $gid, $models, $at) . '<main>';
    if ($m['error']) echo '<p class="notice" role="alert">' . e($m['error']) . '</p>';
    echo '<section class="banner"><span class="g-badge">' . game_icon($k) . '</span><h1>' . e($m['name']) . '</h1>' . status_html($m) . '<div class="b-cg"><span class="b-l">Bewertung</span>' . rating_html($m['cg'], true) . '</div></section>';
    if (!$m['ok']) {
        echo '</main></div>';
        page_end();
        return;
    }
    echo '<div class="hero-row"><section class="panel hero">' . hero_html($m) . race_block($m, 'tall') . '</section><dl class="panel kpis">';
    foreach ($m['tiles'] as [$l, $v, $note]) echo '<div><dt>' . e($l) . '</dt><dd>' . $v . '</dd>' . ($note !== '' ? '<dd class="note">' . e($note) . '</dd>' : '') . '</div>';
    echo '</dl></div>';
    echo '<div class="two wide-left">' . funnel_html($m) . '<section class="panel rates"><div class="p-head"><h2>Heute gegen gestern</h2></div><p class="sub">Anteile nach UTC-Tagen, Pfeil ab 3 Prozentpunkten Unterschied</p>' . rates_html($m, true) . '</section></div>';
    if ($k === 'bg') echo bg_html($m);
    if ($k === 'bg') {
        echo '<section class="panel"><div class="p-head"><h2>Neue Geräte pro Stunde</h2></div><p class="sub">letzte 48 Stunden, gezählt seit 13.12.2026, 21 Uhr</p>' . bars_html($m['hourBars'], 'Neue Geräte pro Stunde', 'Geräte') . '</section>';
        echo '<section class="panel"><div class="p-head"><h2>Online-Partien pro Tag</h2></div><p class="sub">letzte 14 Tage</p>' . bars_html($m['dayBars'], 'Online-Partien pro Tag', 'Partien', [['s-main', 'Mensch gegen Mensch'], ['s-alt', 'gegen Bots']], 'chart-days') . '</section>';
    } else {
        echo '<section class="panel"><div class="p-head"><h2>Aktive Spieler pro Stunde</h2></div><p class="sub">letzte 48 Stunden</p>' . bars_html($m['hourBars'], 'Aktive Spieler pro Stunde', 'Spieler') . '</section>';
        $t = $k === 'yeti' ? 'Verdiente Münzen pro Tag' : 'Läufe pro Tag';
        echo '<section class="panel"><div class="p-head"><h2>' . $t . '</h2></div><p class="sub">letzte 14 Tage</p>' . bars_html($m['dayBars'], $t, $k === 'yeti' ? 'Münzen' : 'Läufe', [], 'chart-days') . '</section>';
    }
    echo '<div class="two"><section class="panel"><div class="p-head"><h2>Zuletzt aktiv</h2></div><div class="scroll">' . table_recent($m) . '</div></section>';
    echo '<section class="panel"><div class="p-head"><h2>' . ($k === 'bg' ? 'Bestes Rating' : 'Bestenliste') . '</h2></div><div class="scroll">' . table_top($m) . '</div></section></div>';
    if ($m['since']) echo '<p class="foot">Stunden, Tage und neue Spieler werden seit ' . e(when($m['since'])) . ' Uhr gezählt. Davor gibt es nur die Spielerliste.</p>';
    if ($k === 'bg') echo '<p class="foot">Online-Zahlen (Rating, Partien, Bestenliste) betreffen nur Spieler, die online waren. Partien gegen die Leiter-Gegner laufen auf dem Gerät und erscheinen nur im Trichter.</p>';
    echo '</main></div>';
    page_end();
}

function page_simple(string $title, string $html): void
{
    page_start($title, 'center');
    echo '<main class="card"><span class="logo big" aria-hidden="true"></span><h1>' . e($title) . '</h1>' . $html . '</main></body></html>';
    exit;
}

function page_login(bool $error): void
{
    page_start('Anmelden · Spiel-Statistik', 'center');
    echo '<main class="card"><span class="logo big" aria-hidden="true"></span><h1>Spiel-Statistik</h1><form method="post" action="' . e(self_url()) . '">';
    echo '<label for="pw">Passwort</label><input id="pw" name="password" type="password" autocomplete="current-password" required autofocus>';
    if ($error) echo '<p class="error" role="alert">Das Passwort stimmt nicht.</p>';
    echo '<button type="submit" class="btn">Anmelden</button></form></main></body></html>';
    exit;
}

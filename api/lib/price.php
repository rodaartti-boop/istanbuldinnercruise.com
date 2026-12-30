<?php
/* PHP copy of js/price.js (products + price formula) and the booking checks.
   Keep it the same as js/price.js: tests/price-parity compares both on random bookings. */
declare(strict_types=1);

const IDC_TABLES = ['std', 'win', 'vip'];
const IDC_DRINKS = ['soft', 'alc'];
const IDC_CURRENCIES = ['EUR', 'USD', 'GBP', 'TRY'];

function p_num($v): ?float { return ($v === '' || $v === null || !is_numeric($v)) ? null : (float)$v; }

function products_from_settings(array $S): array {
  $P = $S['prices'] ?? []; $N = $S['nye'] ?? [];
  $out = [['id' => 'night', 'active' => true, 'type' => 'daily', 'prices' => ['adult' => $P['adult'] ?? null, 'child' => $P['child'] ?? null, 'baby' => $P['baby'] ?? null],
    'tables' => ['mode' => 'booking', 'win' => $P['window'] ?? null, 'vip' => $P['vip'] ?? null], 'drinks' => $P['drinks'] ?? null, 'transfer' => true]];
  if (isset($N['std'])) $out[] = ['id' => 'nye', 'active' => true, 'type' => 'date', 'date' => $N['date'] ?? '', 'prices' => ['adult' => $N['std'], 'child' => $N['child'] ?? null, 'baby' => 0],
    'tables' => ['mode' => 'perAdult', 'win' => $N['win'] ?? null, 'vip' => $N['vip'] ?? null], 'drinks' => null, 'transfer' => true];
  return $out;
}

function products_clean($list, array $S): array {
  $src = (is_array($list) && $list) ? $list : products_from_settings($S);
  $seen = []; $out = [];
  foreach ($src as $p) {
    if (!is_array($p) || (array_key_exists('active', $p) && $p['active'] === false)) continue;
    $pr = is_array($p['prices'] ?? null) ? $p['prices'] : []; $tb = is_array($p['tables'] ?? null) ? $p['tables'] : [];
    $date = ($p['type'] ?? '') === 'date';
    $q = $p;
    $q['id'] = strtolower(trim((string)($p['id'] ?? '')));
    $q['type'] = $date ? 'date' : 'daily';
    $q['date'] = $date ? substr((string)($p['date'] ?? ''), 0, 10) : '';
    $q['adult'] = p_num($pr['adult'] ?? null); $q['child'] = p_num($pr['child'] ?? null) ?? 0.0; $q['baby'] = p_num($pr['baby'] ?? null) ?? 0.0;
    $q['tableMode'] = ($tb['mode'] ?? '') === 'perAdult' ? 'perAdult' : 'booking';
    $q['win'] = p_num($tb['win'] ?? null); $q['vip'] = p_num($tb['vip'] ?? null);
    $d = p_num($p['drinks'] ?? null); $q['drinks'] = $d ? $d : null;
    $q['transfer'] = ($p['transfer'] ?? true) !== false;
    if (!preg_match('/^[a-z0-9-]{1,40}$/', $q['id']) || $q['adult'] === null || $q['adult'] < 0 || isset($seen[$q['id']])) continue;
    $seen[$q['id']] = true; $out[] = $q;
  }
  return $out;
}

function products_of(array $S): array {
  $l = products_clean($S['products'] ?? null, $S);
  return $l ?: products_clean(null, $S);
}
function product_of(string $id, array $S): ?array { foreach (products_of($S) as $p) if ($p['id'] === $id) return $p; return null; }
function product_tables(array $p): array { return array_values(array_filter(IDC_TABLES, fn($k) => $k === 'std' || $p[$k] !== null)); }
function table_price(array $p, string $k): float { return $k === 'std' ? ($p['tableMode'] === 'perAdult' ? $p['adult'] : 0.0) : (float)($p[$k] ?? 0); }

function total(array $b, array $S): float {
  $list = products_of($S);
  $p = null; foreach ($list as $x) if ($x['id'] === $b['product']) { $p = $x; break; }
  $p = $p ?? ($list[0] ?? null);
  if (!$p) return 0.0;
  $X = $S['prices'] ?? [];
  $pax = $b['adults'] + $b['kids'];
  $x = (!empty($b['transfer']) && $p['transfer']) ? $pax * (float)($X['transfer'] ?? 0) : 0.0;
  if (!empty($b['cake'])) $x += (float)($X['cake'] ?? 0);
  $tb = in_array($b['table'], product_tables($p), true) ? $b['table'] : 'std';
  $x += $b['adults'] * ($p['tableMode'] === 'perAdult' ? table_price($p, $tb) : $p['adult']) + $b['kids'] * $p['child'] + $b['babies'] * $p['baby'];
  if ($p['tableMode'] === 'booking') $x += table_price($p, $tb);
  if (($b['drinks'] ?? '') === 'alc' && $p['drinks']) $x += $b['adults'] * $p['drinks'];
  return $x;
}

/* Deposit share (percent) charged online: panel "payment.deposit", 1–100. Empty or 0 means the full price. */
function deposit_pct(array $S): int {
  $d = (int)round((float)($S['payment']['deposit'] ?? 0));
  return ($d >= 1 && $d <= 100) ? $d : 100;
}
/* Deposit in whole euros (same formula as main.js depositEur), at least 1. */
function deposit_eur(float $totalEur, array $S): float {
  $pct = deposit_pct($S);
  return $pct >= 100 ? $totalEur : max(1.0, min($totalEur, (float)round($totalEur * $pct / 100)));
}

/* Amount to charge now in the panel's currency (EUR by default), 2 decimals: the deposit, or the full price when no deposit is set. */
function amount(float $totalEur, array $S): array {
  $cur = in_array($S['payment']['currency'] ?? '', IDC_CURRENCIES, true) ? $S['payment']['currency'] : 'EUR';
  $rate = $cur === 'EUR' ? 1.0 : (float)($S['rates'][$cur] ?? 0);
  if (!($rate > 0)) throw new RuntimeException('rate');
  $dep = deposit_eur($totalEur, $S);
  return ['currency' => $cur, 'price' => round($dep * $rate, 2), 'pct' => deposit_pct($S), 'depositEur' => $dep, 'restEur' => round($totalEur - $dep, 2)];
}

function ist_now(?int $ts = null): array {
  $d = new DateTime('@' . ($ts ?? time())); $d->setTimezone(new DateTimeZone('Europe/Istanbul'));
  return ['date' => $d->format('Y-m-d'), 'hour' => (int)$d->format('G')];
}

function b_str($v, int $n): string { return mb_substr(trim(preg_replace('/[\x00-\x1f]/u', ' ', (string)($v ?? ''))), 0, $n); }
function b_int($v) { return (is_int($v) || (is_float($v) && floor($v) == $v)) ? (int)$v : null; }

/* Cleans the booking sent by the browser. Returns ['b' => ...] or ['err' => code the page translates]. */
function clean_booking($raw, array $S, ?array $now = null): array {
  $now = $now ?? ist_now();
  if (!is_array($raw)) return ['err' => 'bad'];
  $b = ['product' => (string)($raw['product'] ?? ''), 'table' => (string)($raw['table'] ?? ''), 'drinks' => (string)($raw['drinks'] ?? ''),
    'adults' => b_int($raw['adults'] ?? null), 'kids' => b_int($raw['kids'] ?? null), 'babies' => b_int($raw['babies'] ?? null),
    'transfer' => ($raw['transfer'] ?? false) === true, 'cake' => ($raw['cake'] ?? false) === true,
    'date' => b_str($raw['date'] ?? '', 10), 'area' => b_str($raw['area'] ?? '', 60),
    'name' => b_str($raw['name'] ?? '', 80), 'phone' => b_str($raw['phone'] ?? '', 30), 'email' => b_str($raw['email'] ?? '', 100),
    'hotel' => b_str($raw['hotel'] ?? '', 120), 'note' => b_str($raw['note'] ?? '', 500), 'lang' => b_str($raw['lang'] ?? '', 2)];
  $p = product_of($b['product'], $S);
  if (!$p || !in_array($b['table'], product_tables($p), true)) return ['err' => 'bad'];
  if ($p['type'] === 'date') $b['date'] = $p['date'];
  if (!$p['drinks']) $b['drinks'] = 'soft';
  if (!$p['transfer']) $b['transfer'] = false;
  if (!in_array($b['drinks'], IDC_DRINKS, true)) return ['err' => 'bad'];
  $max = (int)($S['maxGuests'] ?? 30) ?: 30;
  foreach (['adults', 'kids', 'babies'] as $k) if ($b[$k] === null || $b[$k] < 0 || $b[$k] > $max) return ['err' => 'bad'];
  if ($b['adults'] < 1 || $b['adults'] + $b['kids'] + $b['babies'] > $max) return ['err' => 'bad'];
  if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $b['date'])) return ['err' => 'date'];
  if ($b['date'] < $now['date']) return ['err' => 'past'];
  foreach ((array)($S['closedDates'] ?? []) as $x) if (is_string($x) && substr($x, 0, 10) === $b['date']) return ['err' => 'closed'];   // nights closed in the panel
  if ($b['date'] === $now['date'] && $now['hour'] >= (int)($S['sameDayCutoff'] ?? 19)) return ['err' => 'cutoff'];
  if ($b['transfer']) {
    if (!in_array($b['area'], $S['transferAreas'] ?? [], true)) return ['err' => 'bad'];
    if ($b['date'] === $now['date'] && $now['hour'] >= (int)($S['transferCutoff'] ?? 17)) return ['err' => 'transfer'];
  } else $b['area'] = '';
  if ($b['name'] === '') return ['err' => 'name'];
  if (strlen(preg_replace('/\D/', '', $b['phone'])) < 7) return ['err' => 'phone'];
  if (!preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u', $b['email'])) return ['err' => 'email'];
  return ['b' => $b];
}

<?php
/* Booking request sent from the site itself (no WhatsApp needed): api/talep.php.
   Price is worked out here, the request goes to the Google Sheet (reservationsUrl) and a copy is kept in ~/idc-private/talepler/. */
declare(strict_types=1);
require_once __DIR__ . '/boot.php';
require_once __DIR__ . '/price.php';

const TALEP_NO_EMAIL = 'yok@talep.invalid';
const TALEP_MAX = 6;          // requests per IP ...
const TALEP_WINDOW = 900;     // ... per 15 minutes

function talep_too_many(): bool {
  $f = private_dir() . '/talep-sayac.json';
  $a = read_json($f) ?? []; $ip = client_ip(); $now = time();
  foreach ($a as $k => $v) { $a[$k] = array_values(array_filter((array)$v, fn($t) => $t > $now - TALEP_WINDOW)); if (!$a[$k]) unset($a[$k]); }
  $busy = count($a[$ip] ?? []) >= TALEP_MAX;
  if (!$busy) $a[$ip][] = $now;
  write_json($f, $a);
  return $busy;
}

/* Returns [http status, response array]. */
function talep_gonder(string $rawBody, ?array $now = null): array {
  $raw = json_decode($rawBody, true);
  if (!is_array($raw)) return [400, ['error' => 'bad']];
  if (trim((string)($raw['website'] ?? '')) !== '') return [200, ['ok' => true, 'ref' => 'IDC-000000']];   // bot filled the hidden field
  try { $S = load_settings(); } catch (Throwable $e) { error_log($e->getMessage()); return [500, ['error' => 'server']]; }
  if (!preg_match('#^https://script\.google\.com/#', (string)($S['reservationsUrl'] ?? ''))) return [503, ['error' => 'off']];
  if (trim((string)($raw['email'] ?? '')) === '') $raw['email'] = TALEP_NO_EMAIL;
  $c = clean_booking($raw, $S, $now);
  if (isset($c['err'])) return [400, ['error' => $c['err']]];
  $b = $c['b'];
  if ($b['email'] === TALEP_NO_EMAIL) $b['email'] = '';
  $totalEur = total($b, $S);
  if (!($totalEur > 0)) return [400, ['error' => 'bad']];
  if (talep_too_many()) return [429, ['error' => 'wait']];
  $ref = new_ref();
  $p = product_of($b['product'], $S);
  $pn = is_array($p['name'] ?? null) ? ($p['name']['tr'] ?? '') : '';
  $ch = in_array($raw['channel'] ?? '', ['WhatsApp', 'Telegram'], true) ? $raw['channel'] : 'Site';
  $row = ['channel' => $ch, 'product' => $b['product'], 'productName' => $pn, 'date' => $b['date'], 'adults' => $b['adults'], 'kids' => $b['kids'],
    'babies' => $b['babies'], 'table' => $b['table'], 'drinks' => ($p['drinks'] ?? null) ? $b['drinks'] : '', 'transfer' => $b['transfer'] ? $b['area'] : '', 'cake' => $b['cake'],
    'name' => $b['name'], 'phone' => $b['phone'], 'hotel' => $b['hotel'], 'note' => $b['note'], 'totalEur' => $totalEur,
    'currency' => b_str($raw['currency'] ?? 'EUR', 3), 'lang' => $b['lang'], 'email' => $b['email'], 'ref' => $ref];
  write_json(private_dir() . '/talepler/' . $ref . '.json', ['ref' => $ref, 'channel' => $ch, 'created' => gmdate('c'), 'ip' => client_ip(), 'booking' => $b, 'totalEur' => $totalEur]);
  try { $r = http_post((string)$S['reservationsUrl'], json_encode($row, JSON_UNESCAPED_UNICODE), ['Content-Type: text/plain;charset=utf-8']); }
  catch (Throwable $e) { $r = ['status' => 0, 'body' => '']; }
  if (trim((string)$r['body']) !== 'ok') {
    error_log("talep sheet $ref " . $r['status'] . ' ' . substr((string)$r['body'], 0, 120));
    return [502, ['error' => 'down', 'ref' => $ref]];
  }
  return [200, ['ok' => true, 'ref' => $ref]];
}

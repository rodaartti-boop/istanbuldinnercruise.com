<?php
/* POST api/rez.php : the bookings page (admin/rezervasyonlar.html) opened on its own, signed in with the bookings password
   (rezervasyon_anahtari in idc-private/config.php, the same as the Google Sheet script's). It forwards to the sheet like
   admin/api.php?a=rez does inside the panel, so the voucher, its e-mail and the reminder work the same way. */
declare(strict_types=1);
require __DIR__ . '/lib/boot.php';
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { json_out(['ok' => false, 'error' => 'method'], 405); exit; }
$b = json_decode((string)file_get_contents('php://input', false, null, 0, 200000), true);
if (!is_array($b) || !in_array($b['action'] ?? '', ['list', 'update', 'voucher'], true)) { json_out(['ok' => false, 'error' => 'action'], 400); exit; }

/* wrong passwords: at most 10 per IP per 15 minutes */
$f = private_dir() . '/rez-giris.json'; $a = read_json($f) ?? []; $ip = client_ip(); $now = time();
foreach ($a as $k => $v) { $a[$k] = array_values(array_filter((array)$v, fn($t) => $t > $now - 900)); if (!$a[$k]) unset($a[$k]); }
if (count($a[$ip] ?? []) >= 10) { json_out(['ok' => false, 'error' => 'wait'], 429); exit; }
$key = (string)(cfg('rezervasyon_anahtari') ?? '');
if ($key === '' || !hash_equals($key, (string)($b['key'] ?? ''))) {
  $a[$ip][] = $now; write_json($f, $a); usleep(400000);
  json_out(['ok' => false, 'error' => $key === '' ? 'setup' : 'unauthorized']); exit;
}
if ($b['action'] === 'voucher') {   // "Voucher oluştur": made on the site only, the sheet is not touched
  try { require_once __DIR__ . '/lib/bilet.php'; json_out(bilet_make($b)); }
  catch (Throwable $e) { error_log('bilet ' . $e->getMessage()); json_out(['ok' => false, 'error' => 'Voucher oluşturulamadı']); }
  exit;
}
$S = read_json(site_root() . '/data/settings.json') ?? [];
$url = (string)($S['reservationsUrl'] ?? '');
if (!preg_match('#^https://script\.google\.com/#', $url)) { json_out(['ok' => false, 'error' => 'setup']); exit; }
$r = http_post($url, json_encode($b, JSON_UNESCAPED_UNICODE), ['Content-Type: text/plain;charset=utf-8']);
$d = json_decode((string)$r['body'], true);
if (is_array($d)) {
  try {
    require_once __DIR__ . '/lib/bilet.php';
    unset($b['key']);
    $d = $b['action'] === 'update' ? bilet_on_update($b, $d) : bilet_decorate_rows($d);
  } catch (Throwable $e) { error_log('bilet ' . $e->getMessage()); }
}
json_out(is_array($d) ? $d : ['ok' => false, 'error' => 'service']);

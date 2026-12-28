<?php
/* Voucher page: /bilet.php?r=IDC-XXXXXX&k=… (link from the confirmation e-mail). &png=1 gives the QR code image.
   The link is signed (api/lib/bilet.php), so nobody can open another guest's voucher by guessing the number.
   Layout: api/lib/voucher.php, the same as the e-mail. */
declare(strict_types=1);
require __DIR__ . '/api/lib/bilet.php';
require __DIR__ . '/api/lib/qr.php';
header('X-Robots-Tag: noindex, nofollow');
header('Referrer-Policy: no-referrer');
$ref = strtoupper((string)($_GET['r'] ?? ''));
$ok = bilet_ref_ok($ref) && hash_equals(bilet_sig($ref), (string)($_GET['k'] ?? ''));
if (!empty($_GET['png'])) {
  if (!$ok) { http_response_code(404); exit; }
  header('Content-Type: image/png');
  header('Cache-Control: private, max-age=86400');
  echo qr_png(bilet_url($ref), 8);
  exit;
}
$st = $ok ? bilet_get($ref) : null;
if (!$st && $ok && ($src = bilet_source($ref))) $st = ['ref' => $ref, 'b' => $src['booking'], 'totalEur' => $src['totalEur'], 'paid' => $src['paid'], 'status' => ''];
$q = strtolower((string)($_GET['lang'] ?? ''));
if ($st && in_array($q, BILET_LANGS, true)) $st['b']['lang'] = $q;
try { $S = load_settings(); } catch (Throwable $x) { $S = ['products' => []]; }
header('Content-Type: text/html; charset=utf-8');
if ($st) {
  $html = voucher_html(bilet_voucher_data($st, $S, 'page'));
  echo str_replace('<head>', '<head><meta name="robots" content="noindex, nofollow"><link rel="icon" href="/img/favicon.svg" type="image/svg+xml">', $html);
  exit;
}
http_response_code(404);
$lang = in_array($q, BILET_LANGS, true) ? $q : 'en';
?><!DOCTYPE html>
<html lang="<?= $lang ?>"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>Istanbul Dinner Cruise</title><link rel="icon" href="/img/favicon.svg" type="image/svg+xml"></head>
<body style="margin:0;background:#f4f1ea;font:16px/1.5 'Segoe UI',Helvetica,Arial,sans-serif;color:#0e1a2e">
<p style="max-width:480px;margin:60px auto;padding:24px;background:#fff;border-radius:16px;text-align:center"><?= bilet_e(bilet_t($lang, 'bad')) ?><br><a href="/" style="color:#157f86">istanbuldinnercruise.com</a></p>
</body></html>

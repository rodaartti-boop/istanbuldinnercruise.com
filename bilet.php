<?php
/* E-ticket page: /bilet.php?r=IDC-XXXXXX&k=… (link from the confirmation e-mail). &png=1 gives the QR code image.
   The link is signed (api/lib/bilet.php), so nobody can open another guest's ticket by guessing the number. */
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
$lang = in_array($q, BILET_LANGS, true) ? $q : ($st ? bilet_lang($st) : 'en');
$T = fn($k) => bilet_t($lang, $k); $e = 'bilet_e';
try { $S = load_settings(); } catch (Throwable $x) { $S = ['products' => []]; }
$status = $st['status'] ?? '';
if (!$st) http_response_code(404);
?><!DOCTYPE html>
<html lang="<?= $lang ?>" dir="<?= $lang === 'ar' ? 'rtl' : 'ltr' ?>">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title><?= $e($T('ticket') . ($st ? ' ' . $ref : '')) ?> · Istanbul Dinner Cruise</title>
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<style>
body{margin:0;background:#f3f1ec;font:16px/1.5 Arial,Helvetica,sans-serif;color:#1d2733}
.t{max-width:480px;margin:24px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgb(0 0 0/.08)}
.h{background:#0e2a47;color:#fff;padding:18px 22px;display:flex;align-items:center;gap:12px}.h img{border-radius:50%}.h b{font-size:18px}.h small{display:block;opacity:.75}
.b{padding:20px 22px}.st{display:inline-block;border-radius:999px;padding:4px 14px;font-weight:bold;font-size:14px;background:#d9f2dd;color:#1f6b35}
.st.x{background:#f6d5d5;color:#8c1d1d}.st.w{background:#fff4c2;color:#6b5400}
table{width:100%;border-collapse:collapse;margin-top:14px}td{padding:7px 0;border-bottom:1px solid #eef0f3;vertical-align:top}td:first-child{color:#5b6676;width:42%}td:last-child{font-weight:600;color:#0e2a47}
.qr{text-align:center;margin:20px 0 6px}.qr img{width:220px;height:220px;image-rendering:pixelated}.qr p{color:#5b6676;font-size:14px;margin:6px 0 0}
.f{font-size:14px;color:#33404f}.f a{color:#1f9d55;font-weight:bold}
button{margin-top:14px;border:1px solid #d5dae3;background:#fff;border-radius:999px;padding:9px 18px;font:inherit;cursor:pointer}
@media print{body{background:#fff}.t{box-shadow:none;margin:0 auto}button{display:none}}
</style>
</head>
<body>
<main class="t">
  <div class="h"><img src="/img/logo-96.png" width="44" height="44" alt=""><div><b>Istanbul Dinner Cruise</b><small><?= $e($T('ticket')) ?></small></div></div>
  <div class="b">
<?php if (!$st): ?>
    <p><?= $e($T('bad')) ?></p>
<?php else: ?>
    <?php if ($status === 'onayli'): ?><span class="st"><?= $e($T('okT')) ?></span>
    <?php elseif ($status === 'iptal'): ?><span class="st x"><?= $e($T('cancel')) ?></span>
    <?php else: ?><span class="st w"><?= $e($T('notyet')) ?></span><?php endif; ?>
    <table><?php foreach (bilet_rows($st, $S, $lang) as [$a, $b]) echo '<tr><td>' . $e($a) . '</td><td>' . $e($b) . '</td></tr>'; ?></table>
    <?php if ($status === 'onayli'): ?>
    <div class="qr"><img src="<?= $e('/bilet.php?r=' . $ref . '&k=' . bilet_sig($ref) . '&png=1') ?>" alt="QR <?= $e($ref) ?>"><p><?= $e($T('qr')) ?></p></div>
    <?php endif; ?>
    <p class="f"><?= $e(strtr($T('pier'), ['{address}' => (string)($S['address'] ?? 'Istanbul')])) ?><?= empty($st['paid']) ? '<br>' . $e($T('payBoard')) : '' ?></p>
    <?php if ($wa = bilet_wa($S)): ?><p class="f"><?= $e($T('help')) ?> <a href="https://wa.me/<?= $e($wa) ?>" dir="ltr">+<?= $e($wa) ?></a></p><?php endif; ?>
    <button type="button" onclick="print()"><?= $e($T('print')) ?></button>
<?php endif; ?>
  </div>
</main>
</body>
</html>

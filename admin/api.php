<?php
/* Admin panel backend (cPanel/PHP): sign-in with the password in ~/idc-private/config.php,
   read and save the site's data/*.json, upload photos to img/uploads/.
   Every save keeps the previous version in ~/idc-private/yedek/. */
declare(strict_types=1);
require __DIR__ . '/../api/lib/boot.php';
require __DIR__ . '/../api/lib/iyzico.php';
require __DIR__ . '/../api/lib/blog.php';

const FILES = ['products' => 'data/products.json', 'menu' => 'data/menu.json', 'settings' => 'data/settings.json', 'photos' => 'data/photos.json',
  'texts/tr' => 'data/texts/tr.json', 'texts/en' => 'data/texts/en.json', 'texts/de' => 'data/texts/de.json',
  'texts/ru' => 'data/texts/ru.json', 'texts/es' => 'data/texts/es.json', 'texts/ar' => 'data/texts/ar.json'];

session_name('idcadmin');
session_set_cookie_params(['lifetime' => 0, 'path' => dirname($_SERVER['SCRIPT_NAME'] ?? '/admin/api.php'), 'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off', 'httponly' => true, 'samesite' => 'Strict']);
session_start();
header('X-Robots-Tag: noindex');

$act = (string)($_GET['a'] ?? '');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$authed = !empty($_SESSION['ok']) && ($_SESSION['t'] ?? 0) > time() - 8 * 3600;

function body(): array { $d = json_decode((string)file_get_contents('php://input', false, null, 0, 3000000), true); return is_array($d) ? $d : []; }
function need_csrf(): void {
  if (!hash_equals((string)($_SESSION['csrf'] ?? 'x'), (string)($_SERVER['HTTP_X_CSRF'] ?? ''))) { json_out(['error' => 'csrf'], 403); exit; }
}
function attempts_file(): string { return private_dir() . '/giris-denemeleri.json'; }
function too_many(): bool {
  $a = read_json(attempts_file()) ?? []; $ip = client_ip(); $now = time();
  $list = array_values(array_filter($a[$ip] ?? [], fn($t) => $t > $now - 900));
  return count($list) >= 8;
}
function note_fail(): void {
  $a = read_json(attempts_file()) ?? []; $ip = client_ip(); $now = time();
  foreach ($a as $k => $v) { $a[$k] = array_values(array_filter($v, fn($t) => $t > $now - 900)); if (!$a[$k]) unset($a[$k]); }
  $a[$ip][] = $now; write_json(attempts_file(), $a);
}
function password_ok(string $pw): bool {
  $want = (string)(cfg('admin_password') ?? '');
  if ($want === '' || strlen($pw) < 1) return false;
  if (preg_match('/^\$(2y|argon2)/', $want)) return password_verify($pw, $want);
  return hash_equals($want, $pw);
}

switch ($act) {
  case 'me':
    if (!$authed) { json_out(['ok' => false, 'setup' => (string)(cfg('admin_password') ?? '') === '']); break; }
    json_out(['ok' => true, 'csrf' => $_SESSION['csrf']]);
    break;

  case 'login':
    if ($method !== 'POST') { json_out(['error' => 'method'], 405); break; }
    if ((string)(cfg('admin_password') ?? '') === '') { json_out(['error' => 'setup'], 503); break; }
    if (too_many()) { json_out(['error' => 'wait'], 429); break; }
    if (!password_ok((string)(body()['password'] ?? ''))) { note_fail(); usleep(400000); json_out(['error' => 'wrong'], 401); break; }
    session_regenerate_id(true);
    $_SESSION = ['ok' => true, 't' => time(), 'csrf' => bin2hex(random_bytes(16))];
    json_out(['ok' => true, 'csrf' => $_SESSION['csrf']]);
    break;

  case 'logout':
    $_SESSION = []; session_destroy(); json_out(['ok' => true]);
    break;

  case 'load':
    if (!$authed) { json_out(['error' => 'auth'], 401); break; }
    $f = FILES[(string)($_GET['f'] ?? '')] ?? null;
    if (!$f) { json_out(['error' => 'file'], 400); break; }
    json_out(['data' => read_json(site_root() . '/' . $f) ?? new stdClass()]);
    break;

  case 'save':
    if (!$authed || $method !== 'POST') { json_out(['error' => 'auth'], 401); break; }
    need_csrf();
    $b = body(); $f = FILES[(string)($b['f'] ?? '')] ?? null;
    if (!$f || !is_array($b['data'] ?? null)) { json_out(['error' => 'file'], 400); break; }
    $path = site_root() . '/' . $f;
    if (is_file($path)) {   // backup of the previous version
      $bk = private_dir() . '/yedek/' . str_replace('/', '-', $f) . '.' . date('Ymd-His') . '.json';
      if (!is_dir(dirname($bk))) @mkdir(dirname($bk), 0750, true);
      @copy($path, $bk);
    }
    if (!write_json($path, $b['data'])) { json_out(['error' => 'write'], 500); break; }
    $_SESSION['t'] = time();
    json_out(['ok' => true]);
    break;

  /* "Sayfalar": blog pages (api/lib/blog.php) */
  case 'blog_list':
    if (!$authed) { json_out(['error' => 'auth'], 401); break; }
    json_out(['ok' => true, 'posts' => blog_list(), 'pages' => seo_list()]);
    break;

  case 'blog_get':
    if (!$authed) { json_out(['error' => 'auth'], 401); break; }
    $p = blog_get((string)($_GET['p'] ?? ''));
    $p ? json_out(['ok' => true, 'post' => $p, 'links' => blog_links_to($p['path'])]) : json_out(['error' => 'notfound'], 404);
    break;

  case 'seo_get':
    if (!$authed) { json_out(['error' => 'auth'], 401); break; }
    $p = seo_get((string)($_GET['f'] ?? ''));
    $p ? json_out(['ok' => true, 'page' => $p]) : json_out(['error' => 'notfound'], 404);
    break;

  case 'seo_save':
    if (!$authed || $method !== 'POST') { json_out(['error' => 'auth'], 401); break; }
    need_csrf();
    $b = body(); $r = seo_save((string)($b['file'] ?? ''), $b);
    $_SESSION['t'] = time();
    json_out($r, isset($r['error']) ? ($r['error'] === 'write' ? 500 : 400) : 200);
    break;

  case 'blog_save': case 'blog_new': case 'blog_delete':
    if (!$authed || $method !== 'POST') { json_out(['error' => 'auth'], 401); break; }
    need_csrf();
    $b = body();
    $r = $act === 'blog_new' ? blog_create($b) : ($act === 'blog_save' ? blog_save((string)($b['path'] ?? ''), $b) : blog_delete((string)($b['path'] ?? '')));
    $_SESSION['t'] = time();
    json_out($r, isset($r['error']) ? ($r['error'] === 'write' ? 500 : 400) : 200);
    break;

  case 'upload':
    if (!$authed || $method !== 'POST') { json_out(['error' => 'auth'], 401); break; }
    need_csrf();
    $u = $_FILES['file'] ?? null;
    if (!$u || ($u['error'] ?? 1) !== UPLOAD_ERR_OK || $u['size'] > 20000000) { json_out(['error' => 'upload'], 400); break; }
    $info = @getimagesize($u['tmp_name']);
    $types = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp', IMAGETYPE_GIF => 'gif'];
    if (!$info || !isset($types[$info[2]])) { json_out(['error' => 'type'], 400); break; }
    $base = preg_replace('/[^a-z0-9]+/', '-', strtolower(pathinfo((string)$u['name'], PATHINFO_FILENAME)));
    $base = trim(substr($base, 0, 40), '-') ?: 'foto';
    $base .= '-' . bin2hex(random_bytes(3));
    $dir = site_root() . '/img/uploads';
    if (!is_dir($dir)) @mkdir($dir, 0755, true);
    $out = null;
    if (function_exists('imagecreatefromstring')) {   // shrink big phone photos and save as WebP (or JPEG)
      $img = @imagecreatefromstring((string)file_get_contents($u['tmp_name']));
      if ($img) {
        if ($info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
          $o = (int)(@exif_read_data($u['tmp_name'])['Orientation'] ?? 1);
          if (in_array($o, [3, 6, 8], true)) $img = imagerotate($img, [3 => 180, 6 => -90, 8 => 90][$o], 0);
        }
        $w = imagesx($img); $h = imagesy($img); $s = min(1, 1800 / max($w, $h));
        if ($s < 1) { $img = imagescale($img, (int)round($w * $s), (int)round($h * $s), IMG_BICUBIC); }
        if (function_exists('imagewebp')) { $out = "$base.webp"; imagepalettetotruecolor($img); imagewebp($img, "$dir/$out", 82); }
        else { $out = "$base.jpg"; imagejpeg($img, "$dir/$out", 85); }
        imagedestroy($img);
      }
    }
    if (!$out) { $out = $base . '.' . $types[$info[2]]; if (!move_uploaded_file($u['tmp_name'], "$dir/$out")) { json_out(['error' => 'write'], 500); break; } }
    json_out(['path' => 'img/uploads/' . $out]);
    break;

  case 'rez':   // bookings panel: forwards to the Google Sheet service with the key kept in idc-private/config.php
    if (!$authed || $method !== 'POST') { json_out(['ok' => false, 'error' => 'auth'], 401); break; }
    need_csrf();
    $b = body();
    if (!in_array($b['action'] ?? '', ['list', 'update'], true)) { json_out(['ok' => false, 'error' => 'action'], 400); break; }
    $key = (string)(cfg('rezervasyon_anahtari') ?? '');
    $S = read_json(site_root() . '/data/settings.json') ?? [];
    $url = (string)($S['reservationsUrl'] ?? '');
    if ($key === '' || !preg_match('#^https://script\.google\.com/#', $url)) { json_out(['ok' => false, 'error' => 'setup']); break; }
    $b['key'] = $key;
    $r = http_post($url, json_encode($b, JSON_UNESCAPED_UNICODE), ['Content-Type: text/plain;charset=utf-8']);
    $d = json_decode((string)$r['body'], true);
    $_SESSION['t'] = time();
    if (is_array($d)) {   // e-ticket, confirmation e-mail and reminder (api/lib/bilet.php): never let them break the panel
      try {
        require_once dirname(__DIR__) . '/api/lib/bilet.php';
        unset($b['key']);
        $d = $b['action'] === 'update' ? bilet_on_update($b, $d) : bilet_decorate_rows($d);
      } catch (Throwable $e) { error_log('bilet ' . $e->getMessage()); }
    }
    json_out(is_array($d) ? $d : ['ok' => false, 'error' => 'service']);
    break;

  /* Payment settings page. The secret key is written to idc-private/iyzico.json and never sent back. */
  case 'pay_get':
    if (!$authed) { json_out(['ok' => false, 'error' => 'auth'], 401); break; }
    $S = read_json(site_root() . '/data/settings.json') ?? []; $P = (array)($S['payment'] ?? []);
    $k = iyz_keys(); $saved = iyz_saved();
    json_out(['ok' => true, 'enabled' => !empty($P['enabled']), 'deposit' => (int)($P['deposit'] ?? 20), 'currency' => (string)($P['currency'] ?? 'EUR'),
      'mode' => $k ? iyz_mode($k) : (string)($saved['mode'] ?? 'test'), 'hasKeys' => (bool)$k, 'apiKeyEnd' => $k ? substr($k['apiKey'], -4) : '', 'secretSet' => $k !== null]);
    break;

  case 'pay_save':
    if (!$authed || $method !== 'POST') { json_out(['ok' => false, 'error' => 'auth'], 401); break; }
    need_csrf();
    $b = body();
    $dep = (int)($b['deposit'] ?? 20);
    if ($dep < 0 || $dep > 100) { json_out(['ok' => false, 'error' => 'deposit'], 400); break; }
    $cur = in_array($b['currency'] ?? '', ['EUR', 'USD', 'GBP', 'TRY'], true) ? $b['currency'] : 'EUR';
    $mode = ($b['mode'] ?? '') === 'live' ? 'live' : 'test';
    $saved = iyz_saved(); $old = iyz_keys();
    $ak = trim((string)($b['apiKey'] ?? '')); $sk = trim((string)($b['secretKey'] ?? ''));
    $new = ['apiKey' => $ak !== '' ? $ak : (string)($saved['apiKey'] ?? ($old['apiKey'] ?? '')),
            'secretKey' => $sk !== '' ? $sk : (string)($saved['secretKey'] ?? ($old['secretKey'] ?? '')), 'mode' => $mode];
    if (strlen($new['apiKey']) > 200 || strlen($new['secretKey']) > 200 || preg_match('/\s/', $new['apiKey'] . $new['secretKey'])) { json_out(['ok' => false, 'error' => 'keyformat'], 400); break; }
    $enabled = !empty($b['enabled']);
    if ($enabled && ($new['apiKey'] === '' || $new['secretKey'] === '')) { json_out(['ok' => false, 'error' => 'keys'], 400); break; }
    $f = private_dir() . '/iyzico.json';
    if (!write_json($f, $new)) { json_out(['ok' => false, 'error' => 'write'], 500); break; }
    @chmod($f, 0600);
    $path = site_root() . '/data/settings.json';
    $S = read_json($path) ?? [];
    $bk = private_dir() . '/yedek/data-settings.json.' . date('Ymd-His') . '.json';
    if (!is_dir(dirname($bk))) @mkdir(dirname($bk), 0750, true);
    @copy($path, $bk);
    $S['payment'] = array_merge((array)($S['payment'] ?? []), ['enabled' => $enabled, 'currency' => $cur, 'deposit' => $dep]);
    if (!write_json($path, $S)) { json_out(['ok' => false, 'error' => 'write'], 500); break; }
    $_SESSION['t'] = time();
    json_out(['ok' => true]);
    break;

  case 'pay_test':   // signed call to iyzico (installment lookup): proves the keys and the mode are right
    if (!$authed || $method !== 'POST') { json_out(['ok' => false, 'error' => 'auth'], 401); break; }
    need_csrf();
    $k = iyz_keys();
    if (!$k) { json_out(['ok' => false, 'error' => 'nokeys']); break; }
    $r = iyz_call($k, '/payment/iyzipos/installment', ['locale' => 'tr', 'conversationId' => 'panel-test', 'binNumber' => '552879', 'price' => '100.0']);
    json_out(($r['status'] ?? '') === 'success' ? ['ok' => true, 'mode' => iyz_mode($k)] : ['ok' => false, 'message' => preg_match('/^HTTP /', (string)($r['errorMessage'] ?? 'HTTP ')) ? 'iyzico sunucusuna bağlanılamadı' : (string)$r['errorMessage']]);
    break;

  default:
    json_out(['error' => 'action'], 400);
}

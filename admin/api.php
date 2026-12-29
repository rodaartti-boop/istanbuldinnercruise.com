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
/* Accounts. The main account "admin" uses the password in config.php, or the one set from the panel
   (hashed, idc-private/admin-sifre.json). Other users with a role live in idc-private/admin-kullanicilar.json. */
const MAIN_USER = 'admin';
const ROLES = ['yonetici' => ['content', 'rez', 'settings', 'admin'], 'editor' => ['content'], 'rezervasyon' => ['rez']];
function pw_file(): string { return private_dir() . '/admin-sifre.json'; }
function users_file(): string { return private_dir() . '/admin-kullanicilar.json'; }
function admin_password(): string {
  $h = (string)((read_json(pw_file()) ?? [])['hash'] ?? '');
  return $h !== '' ? $h : (string)(cfg('admin_password') ?? '');
}
function pw_matches(string $pw, string $want): bool {
  if ($want === '' || $pw === '') return false;
  if (preg_match('/^\$(2y|argon2)/', $want)) return password_verify($pw, $want);
  return hash_equals($want, $pw);
}
function users(): array { $u = (read_json(users_file()) ?? [])['users'] ?? []; return is_array($u) ? array_values(array_filter($u, 'is_array')) : []; }
function save_users(array $u): bool { $ok = write_json(users_file(), ['users' => array_values($u)]); @chmod(users_file(), 0600); return $ok; }
function find_user(string $name): ?array { foreach (users() as $u) if (($u['u'] ?? '') === $name) return $u; return null; }
/* The account behind a login name: ['u','name','role','hash'] or null */
function account(string $name): ?array {
  $name = strtolower(trim($name));
  if ($name === '' || $name === MAIN_USER) return ['u' => MAIN_USER, 'name' => 'Yönetici', 'role' => 'yonetici', 'hash' => admin_password(), 'main' => true];
  $u = find_user($name);
  return $u && isset(ROLES[$u['role'] ?? '']) ? $u + ['main' => false] : null;
}
function password_ok(string $pw, string $user = MAIN_USER): bool { $a = account($user); return $a !== null && pw_matches($pw, (string)($a['hash'] ?? '')); }
function pub_user(array $u): array { return ['u' => $u['u'], 'name' => (string)($u['name'] ?? $u['u']), 'role' => $u['role'], 'main' => !empty($u['main']), 'created' => (string)($u['created'] ?? '')]; }

/* A session stays valid only while its account exists; the role is read fresh on every call */
$me = $authed ? account((string)($_SESSION['user'] ?? MAIN_USER)) : null;
if ($authed && !$me) { $_SESSION = []; $authed = false; }
$perms = $me ? ROLES[$me['role']] : [];
$need = ['rez' => 'rez', 'pay_get' => 'admin', 'pay_save' => 'admin', 'pay_test' => 'admin', 'users_list' => 'admin', 'users_save' => 'admin', 'users_delete' => 'admin',
  'upload' => 'content', 'blog_list' => 'content', 'blog_get' => 'content', 'seo_get' => 'content', 'seo_save' => 'content',
  'blog_save' => 'content', 'blog_new' => 'content', 'blog_delete' => 'content'][$act] ?? null;
if ($act === 'load') $need = ((string)($_GET['f'] ?? '')) === 'settings' ? 'settings' : 'content';
if ($act === 'save') $need = ((string)(body()['f'] ?? '')) === 'settings' ? 'settings' : 'content';
if ($authed && $need && !in_array($need, $perms, true)) { json_out(['ok' => false, 'error' => 'role'], 403); exit; }

switch ($act) {
  case 'me':
    if (!$authed) { json_out(['ok' => false, 'setup' => admin_password() === '']); break; }
    json_out(['ok' => true, 'csrf' => $_SESSION['csrf'], 'user' => pub_user($me), 'perms' => $perms]);
    break;

  case 'login':
    if ($method !== 'POST') { json_out(['error' => 'method'], 405); break; }
    if (admin_password() === '') { json_out(['error' => 'setup'], 503); break; }
    if (too_many()) { json_out(['error' => 'wait'], 429); break; }
    $b = body(); $a = account((string)($b['user'] ?? ''));
    if (!$a || !pw_matches((string)($b['password'] ?? ''), (string)($a['hash'] ?? ''))) { note_fail(); usleep(400000); json_out(['error' => 'wrong'], 401); break; }
    session_regenerate_id(true);
    $_SESSION = ['ok' => true, 't' => time(), 'user' => $a['u'], 'csrf' => bin2hex(random_bytes(16))];
    json_out(['ok' => true, 'csrf' => $_SESSION['csrf'], 'user' => pub_user($a), 'perms' => ROLES[$a['role']]]);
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

  case 'pw_change':   // every user changes their own password
    if (!$authed || $method !== 'POST') { json_out(['error' => 'auth'], 401); break; }
    need_csrf();
    $b = body(); $new = (string)($b['new'] ?? '');
    if (too_many()) { json_out(['error' => 'wait'], 429); break; }
    if (!pw_matches((string)($b['current'] ?? ''), (string)($me['hash'] ?? ''))) { note_fail(); usleep(400000); json_out(['error' => 'wrong'], 403); break; }
    if (mb_strlen($new) < 8 || mb_strlen($new) > 200) { json_out(['error' => 'short'], 400); break; }
    $hash = password_hash($new, PASSWORD_DEFAULT);
    if ($me['main']) { $ok = write_json(pw_file(), ['hash' => $hash, 'changed' => date('c')]); @chmod(pw_file(), 0600); }
    else { $all = users(); foreach ($all as &$u) if ($u['u'] === $me['u']) $u['hash'] = $hash; unset($u); $ok = save_users($all); }
    if (!$ok) { json_out(['error' => 'write'], 500); break; }
    $_SESSION['t'] = time();
    json_out(['ok' => true]);
    break;

  case 'users_list':
    if (!$authed) { json_out(['error' => 'auth'], 401); break; }
    json_out(['ok' => true, 'me' => $me['u'], 'users' => array_merge([pub_user(account(MAIN_USER))], array_map(fn($u) => pub_user($u), users()))]);
    break;

  case 'users_save':   // add a user, or change a user's name, role or password
    if (!$authed || $method !== 'POST') { json_out(['error' => 'auth'], 401); break; }
    need_csrf();
    $b = body(); $name = strtolower(trim((string)($b['u'] ?? ''))); $role = (string)($b['role'] ?? ''); $pw = (string)($b['password'] ?? '');
    $disp = trim(mb_substr(strip_tags((string)($b['name'] ?? '')), 0, 60));
    if ($name === MAIN_USER) { json_out(['error' => 'main'], 400); break; }
    if (!preg_match('/^[a-z0-9._-]{3,30}$/', $name)) { json_out(['error' => 'username'], 400); break; }
    if (!isset(ROLES[$role])) { json_out(['error' => 'role_bad'], 400); break; }
    $all = users(); $i = null;
    foreach ($all as $k => $u) if ($u['u'] === $name) $i = $k;
    if (!empty($b['create']) && $i !== null) { json_out(['error' => 'exists'], 400); break; }
    if ($i === null && empty($b['create'])) { json_out(['error' => 'notfound'], 404); break; }
    if (($i === null || $pw !== '') && (mb_strlen($pw) < 8 || mb_strlen($pw) > 200)) { json_out(['error' => 'short'], 400); break; }
    $rec = $i === null ? ['u' => $name, 'created' => date('c')] : $all[$i];
    $rec['name'] = $disp !== '' ? $disp : $name; $rec['role'] = $role;
    if ($pw !== '') $rec['hash'] = password_hash($pw, PASSWORD_DEFAULT);
    if ($i === null) $all[] = $rec; else $all[$i] = $rec;
    if (!save_users($all)) { json_out(['error' => 'write'], 500); break; }
    $_SESSION['t'] = time();
    json_out(['ok' => true]);
    break;

  case 'users_delete':
    if (!$authed || $method !== 'POST') { json_out(['error' => 'auth'], 401); break; }
    need_csrf();
    $name = strtolower(trim((string)(body()['u'] ?? '')));
    if ($name === MAIN_USER || $name === $me['u']) { json_out(['error' => 'main'], 400); break; }
    $all = users(); $left = array_values(array_filter($all, fn($u) => $u['u'] !== $name));
    if (count($left) === count($all)) { json_out(['error' => 'notfound'], 404); break; }
    if (!save_users($left)) { json_out(['error' => 'write'], 500); break; }
    json_out(['ok' => true]);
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
    if (!in_array($b['action'] ?? '', ['list', 'update', 'voucher'], true)) { json_out(['ok' => false, 'error' => 'action'], 400); break; }
    if ($b['action'] === 'voucher') {   // "Voucher oluştur": made on the site only, the sheet is not touched
      try { require_once dirname(__DIR__) . '/api/lib/bilet.php'; json_out(bilet_make($b)); }
      catch (Throwable $e) { error_log('bilet ' . $e->getMessage()); json_out(['ok' => false, 'error' => 'Voucher oluşturulamadı']); }
      break;
    }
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
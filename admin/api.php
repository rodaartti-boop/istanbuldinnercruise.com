<?php
/* Admin panel backend (cPanel/PHP): sign-in with the password in ~/idc-private/config.php,
   read and save the site's data/*.json, upload photos to img/uploads/.
   Every save keeps the previous version in ~/idc-private/yedek/. */
declare(strict_types=1);
require __DIR__ . '/../api/lib/boot.php';

const FILES = ['products' => 'data/products.json', 'settings' => 'data/settings.json', 'photos' => 'data/photos.json',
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
    if (!$authed) {
      $st = cfg_status();
      $why = $st === 'ok' ? ((string)(cfg('admin_password') ?? '') === '' ? 'empty' : '') : $st;
      $out = ['ok' => false, 'setup' => $why !== '', 'why' => $why];
      if ($why === 'missing') $out['looked'] = array_map(fn($d) => "$d/config.php", private_candidates());
      json_out($out); break;
    }
    json_out(['ok' => true, 'csrf' => $_SESSION['csrf']]);
    break;

  case 'login':
    if ($method !== 'POST') { json_out(['error' => 'method'], 405); break; }
    if ((string)(cfg('admin_password') ?? '') === '') { json_out(['error' => 'setup', 'why' => cfg_status() === 'ok' ? 'empty' : cfg_status()], 503); break; }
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

  default:
    json_out(['error' => 'action'], 400);
}

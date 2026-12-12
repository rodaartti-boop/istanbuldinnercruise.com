<?php
/* Shared start for the PHP endpoints (cPanel hosting).
   Secrets live OUTSIDE public_html in  ~/idc-private/config.php  (see admin/REHBER.md).
   Layout on the server:
     /home/USER/public_html/        the site (this repository)
     /home/USER/idc-private/        config.php, card bookings, panel backups (not reachable from the web) */
declare(strict_types=1);

function site_root(): string { return dirname(__DIR__, 2); }

/* Where idc-private is. Normally next to the web folder (/home/USER/idc-private); also accepted inside it
   (protected by its .htaccess) or in the home folder, so a slightly different upload still works. */
function private_candidates(): array {
  $c = [];
  if (getenv('IDC_PRIVATE')) $c[] = getenv('IDC_PRIVATE');
  $c[] = dirname(site_root()) . '/idc-private';
  $c[] = site_root() . '/idc-private';
  if (!empty($_SERVER['DOCUMENT_ROOT'])) $c[] = dirname(rtrim((string)$_SERVER['DOCUMENT_ROOT'], '/')) . '/idc-private';
  $home = getenv('HOME') ?: (function_exists('posix_getpwuid') && function_exists('posix_geteuid') ? (posix_getpwuid(posix_geteuid())['dir'] ?? '') : '');
  if ($home) $c[] = rtrim($home, '/') . '/idc-private';
  return array_values(array_unique(array_map(fn($d) => rtrim($d, '/'), $c)));
}

function private_dir(): string {
  static $d = null;
  if ($d === null) {
    foreach (private_candidates() as $x) if (@is_file("$x/config.php")) { $d = $x; break; }
    $d = $d ?? private_candidates()[0];
  }
  return $d;
}

/* 'ok', 'missing' (no config.php found), 'invalid' (file does not return the settings list) */
function cfg_status(): string { cfg(); return $GLOBALS['IDC_CFG_STATUS'] ?? 'missing'; }

function cfg(?string $k = null) {
  static $c = null;
  if ($c === null) {
    $f = private_dir() . '/config.php';
    $GLOBALS['IDC_CFG_STATUS'] = 'missing';
    $c = [];
    if (@is_file($f)) {
      try { $r = (function ($f) { return require $f; })($f); } catch (Throwable $e) { $r = null; error_log('config.php: ' . $e->getMessage()); }
      if (is_array($r)) { $c = $r; $GLOBALS['IDC_CFG_STATUS'] = 'ok'; } else $GLOBALS['IDC_CFG_STATUS'] = 'invalid';
    }
  }
  return $k === null ? $c : ($c[$k] ?? null);
}

function json_out($data, int $status = 200): void {
  http_response_code($status);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

function read_json(string $file) {
  if (!is_file($file)) return null;
  $d = json_decode((string)file_get_contents($file), true);
  return is_array($d) ? $d : null;
}

/* Atomic write: temp file + rename, so a half-written file is never served. */
function write_json(string $file, $data): bool {
  $dir = dirname($file);
  if (!is_dir($dir) && !@mkdir($dir, 0750, true)) return false;
  $tmp = $file . '.tmp' . bin2hex(random_bytes(4));
  $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n";
  if (@file_put_contents($tmp, $json, LOCK_EX) === false) return false;
  return @rename($tmp, $file);
}

function origin(): string {
  $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') || (($_SERVER['SERVER_PORT'] ?? '') == 443);
  $host = preg_replace('/[^A-Za-z0-9.\-:]/', '', $_SERVER['HTTP_HOST'] ?? 'localhost');
  return ($https ? 'https' : 'http') . '://' . $host;
}

function client_ip(): string { return (string)($_SERVER['REMOTE_ADDR'] ?? '85.34.78.112'); }

/* HTTP POST (cURL). Tests replace it by setting $GLOBALS['IDC_HTTP'] to a callable. */
function http_post(string $url, string $body, array $headers): array {
  if (isset($GLOBALS['IDC_HTTP'])) return ($GLOBALS['IDC_HTTP'])($url, $body, $headers);
  $ch = curl_init($url);
  curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body, CURLOPT_HTTPHEADER => $headers,
    CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_TIMEOUT => 30, CURLOPT_CONNECTTIMEOUT => 10]);
  $res = curl_exec($ch);
  $code = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
  curl_close($ch);
  return ['status' => $code, 'body' => $res === false ? '' : (string)$res];
}

/* Prices and settings as saved by the panel: data/settings.json + data/products.json (S['products']). */
function load_settings(): array {
  $S = read_json(site_root() . '/data/settings.json');
  if (!$S) throw new RuntimeException('settings');
  $P = read_json(site_root() . '/data/products.json');
  if ($P && isset($P['products']) && is_array($P['products'])) $S['products'] = $P['products'];
  require_once __DIR__ . '/price.php';
  if (!products_of($S)) throw new RuntimeException('products');
  return $S;
}

/* Copy to the owner's Google Sheet (same Apps Script as WhatsApp/Telegram requests). Never throws. */
function log_to_sheet(array $S, array $row): void {
  $u = (string)($S['reservationsUrl'] ?? '');
  if (!preg_match('#^https://script\.google\.com/#', $u)) return;
  try { http_post($u, json_encode($row, JSON_UNESCAPED_UNICODE), ['Content-Type: text/plain;charset=utf-8']); }
  catch (Throwable $e) { error_log('sheet ' . $e->getMessage()); }
}

/* Booking number shown to the guest, e.g. IDC-7K3M9Q */
function new_ref(): string {
  $a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; $s = 'IDC-';
  foreach (str_split(random_bytes(6)) as $ch) $s .= $a[ord($ch) % strlen($a)];
  return $s;
}

/* Card bookings, one JSON file per booking number in idc-private/odemeler/ */
function booking_file(string $ref): string { return private_dir() . '/odemeler/' . $ref . '.json'; }

<?php
/* Minimal iyzico client (Checkout Form), no SDK.
   Keys come from ~/idc-private/config.php (outside public_html), never from the site files. */
declare(strict_types=1);

const IYZICO_SANDBOX = 'https://sandbox-api.iyzipay.com';

const IYZICO_LIVE = 'https://api.iyzipay.com';

/* Keys saved from the panel ("Ödeme ayarları") in idc-private/iyzico.json; config.php is the fallback. */
function iyz_saved(): array {
  $f = private_dir() . '/iyzico.json';
  $d = is_file($f) ? json_decode((string)file_get_contents($f), true) : null;
  return is_array($d) ? $d : [];
}
function iyz_keys(): ?array {
  $j = iyz_saved();
  if (!empty($j['apiKey']) && !empty($j['secretKey'])) {
    return ['apiKey' => (string)$j['apiKey'], 'secretKey' => (string)$j['secretKey'], 'baseUrl' => ($j['mode'] ?? '') === 'live' ? IYZICO_LIVE : IYZICO_SANDBOX];
  }
  $a = (string)(cfg('iyzico_api_key') ?? ''); $s = (string)(cfg('iyzico_secret_key') ?? '');
  if ($a === '' || $s === '') return null;
  $base = rtrim((string)(cfg('iyzico_base_url') ?: IYZICO_SANDBOX), '/');
  return ['apiKey' => $a, 'secretKey' => $s, 'baseUrl' => $base];
}
function iyz_mode(array $k): string { return str_contains($k['baseUrl'], 'sandbox') ? 'test' : 'live'; }

/* IYZWSv2: HMAC-SHA256(randomKey + uri path + body, secretKey) in hex, then base64 of "apiKey:...&randomKey:...&signature:..." */
function iyz_auth(array $k, string $path, string $body, string $rnd): string {
  $sig = hash_hmac('sha256', $rnd . $path . $body, $k['secretKey']);
  return 'IYZWSv2 ' . base64_encode("apiKey:{$k['apiKey']}&randomKey:{$rnd}&signature:{$sig}");
}

function iyz_call(array $k, string $path, array $data): array {
  $body = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  $rnd = (string)round(microtime(true) * 1000) . bin2hex(random_bytes(4));
  $r = http_post($k['baseUrl'] . $path, $body, ['Content-Type: application/json', 'Accept: application/json', 'Authorization: ' . iyz_auth($k, $path, $body, $rnd), 'x-iyzi-rnd: ' . $rnd]);
  $d = json_decode($r['body'], true);
  return is_array($d) ? $d : ['status' => 'failure', 'errorMessage' => 'HTTP ' . $r['status']];
}
function iyz_initialize(array $k, array $d): array { return iyz_call($k, '/payment/iyzipos/checkoutform/initialize/auth/ecom', $d); }
function iyz_retrieve(array $k, array $d): array { return iyz_call($k, '/payment/iyzipos/checkoutform/auth/ecom/detail', $d); }

/* iyzico wants amounts as strings like "60.0" or "61.25". */
function iyz_money(float $n): string { $s = rtrim(rtrim(number_format(round($n, 2), 2, '.', ''), '0'), '.'); return strpos($s, '.') === false ? $s . '.0' : $s; }

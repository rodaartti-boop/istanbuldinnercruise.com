<?php
/* Automatic WhatsApp messages through Meta's WhatsApp Cloud API: the voucher when a booking is confirmed, and the day-before reminder.
   Off until both keys are in ~/idc-private/config.php:
     'wa_token'    => permanent access token of the Meta app's system user (WhatsApp Manager → API setup)
     'wa_phone_id' => "Phone number ID" of the number the messages are sent from
   Optional: 'wa_template_confirm' (default voucher_onay), 'wa_template_reminder' (default voucher_hatirlatma).
   Both templates (category Utility) need to be approved in WhatsApp Manager in each language used; see admin/REHBER.md.
   Body variables: {{1}} guest name, {{2}} tour, {{3}} date, {{4}} voucher number.
   Button: "Visit website", dynamic URL https://www.istanbuldinnercruise.com/bilet.php?{{1}} — we send "r=…&k=…" as {{1}}. */
declare(strict_types=1);
require_once __DIR__ . '/boot.php';

const WA_GRAPH = 'https://graph.facebook.com/';   // + version: config 'wa_api_version', default below
const WA_VERSION = 'v23.0';
const WA_LANG = ['tr' => 'tr', 'en' => 'en', 'de' => 'de', 'ru' => 'ru', 'es' => 'es', 'ar' => 'ar'];

function wa_on(): bool { return trim((string)(cfg('wa_token') ?? '')) !== '' && preg_match('/^\d{6,30}$/', trim((string)(cfg('wa_phone_id') ?? ''))) === 1; }

/* +90 532…, 0532…, 532…, 0049… → digits with country code, or '' */
function wa_number(string $p): string {
  $n = preg_replace('/[^\d+]/', '', $p);
  if (str_starts_with($n, '+')) $n = substr($n, 1);
  elseif (str_starts_with($n, '00')) $n = substr($n, 2);
  elseif (str_starts_with($n, '0')) $n = '90' . substr($n, 1);
  elseif (preg_match('/^5\d{9}$/', $n)) $n = '90' . $n;
  $n = preg_replace('/\D/', '', $n);
  return strlen($n) >= 10 && strlen($n) <= 15 ? $n : '';
}

/* Returns [ok, error text]. Tests replace the HTTP call with $GLOBALS['IDC_HTTP']. */
function wa_send_template(string $to, string $template, string $lang, array $vars, string $urlSuffix): array {
  if (!wa_on()) return [false, 'off'];
  $num = wa_number($to);
  if ($num === '') return [false, 'numara geçersiz'];
  $comp = [['type' => 'body', 'parameters' => array_map(fn($v) => ['type' => 'text', 'text' => mb_substr(trim((string)$v) ?: '-', 0, 120)], $vars)]];
  if ($urlSuffix !== '') $comp[] = ['type' => 'button', 'sub_type' => 'url', 'index' => '0', 'parameters' => [['type' => 'text', 'text' => $urlSuffix]]];
  $body = ['messaging_product' => 'whatsapp', 'to' => $num, 'type' => 'template',
    'template' => ['name' => $template, 'language' => ['code' => WA_LANG[$lang] ?? 'en'], 'components' => $comp]];
  $ver = preg_match('/^v\d+\.\d+$/', (string)(cfg('wa_api_version') ?? '')) ? (string)cfg('wa_api_version') : WA_VERSION;
  $url = WA_GRAPH . $ver . '/' . trim((string)cfg('wa_phone_id')) . '/messages';
  try { $r = http_post($url, json_encode($body, JSON_UNESCAPED_UNICODE), ['Content-Type: application/json', 'Authorization: Bearer ' . trim((string)cfg('wa_token'))]); }
  catch (Throwable $e) { return [false, 'bağlantı']; }
  $d = json_decode((string)$r['body'], true);
  if ($r['status'] >= 200 && $r['status'] < 300 && !empty($d['messages'][0]['id'])) return [true, ''];
  $err = (string)($d['error']['error_data']['details'] ?? $d['error']['message'] ?? ('HTTP ' . $r['status']));
  error_log('wa ' . $template . '/' . $lang . ' ' . substr($err, 0, 200));
  return [false, mb_substr($err, 0, 160)];
}

/* The voucher message for one booking state (api/lib/bilet.php). $kind: confirm | reminder. Falls back to English when the
   template has no translation in the guest's language. */
function wa_voucher(string $kind, array $st, array $S): array {
  $lang = bilet_lang($st);
  $tpl = (string)(cfg($kind === 'confirm' ? 'wa_template_confirm' : 'wa_template_reminder') ?? '') ?: ($kind === 'confirm' ? 'voucher_onay' : 'voucher_hatirlatma');
  $name = trim((string)($st['b']['name'] ?? ''));
  $vars = [$name !== '' ? $name : '-', bilet_product_name($st, $S, $lang), bilet_dmy((string)($st['b']['date'] ?? '')), $st['ref']];
  $suffix = 'r=' . $st['ref'] . '&k=' . bilet_sig($st['ref']);
  [$ok, $err] = wa_send_template((string)($st['b']['phone'] ?? ''), $tpl, $lang, $vars, $suffix);
  if (!$ok && $lang !== 'en' && preg_match('/template|translation|132001/i', $err)) {
    $vars[1] = bilet_product_name($st, $S, 'en');
    [$ok, $err] = wa_send_template((string)($st['b']['phone'] ?? ''), $tpl, 'en', $vars, $suffix);
  }
  return [$ok, $err];
}

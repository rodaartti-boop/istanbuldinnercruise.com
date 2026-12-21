<?php
/* Card payment with iyzico: start (odeme-baslat.php) and result (odeme-sonuc.php).
   The price is always worked out here from data/products.json + data/settings.json, never taken from the browser. */
declare(strict_types=1);
require_once __DIR__ . '/boot.php';
require_once __DIR__ . '/price.php';
require_once __DIR__ . '/iyzico.php';

const PRODUCT_NAME_FALLBACK = ['night' => 'Bosphorus dinner cruise', 'nye' => "New Year's Eve gala cruise"];

function product_name(?array $p, string $id, string $lang = 'en'): string {
  $n = $p['name'] ?? null;
  $s = is_array($n) ? ($n[$lang] ?? '') ?: ($n['en'] ?? '') ?: ($n['tr'] ?? '') : '';
  return mb_substr($s ?: (PRODUCT_NAME_FALLBACK[$id] ?? $id), 0, 80);
}

/* Returns [http status, response array]. */
function odeme_baslat(string $rawBody, ?array $now = null): array {
  $k = iyz_keys();
  if (!$k) return [503, ['error' => 'off']];
  try { $S = load_settings(); } catch (Throwable $e) { error_log($e->getMessage()); return [500, ['error' => 'server']]; }
  if (empty($S['payment']['enabled'])) return [503, ['error' => 'off']];
  $raw = json_decode($rawBody, true);
  if (!is_array($raw)) return [400, ['error' => 'bad']];
  $c = clean_booking($raw, $S, $now);
  if (isset($c['err'])) return [400, ['error' => $c['err']]];
  $b = $c['b'];
  $totalEur = total($b, $S);
  if (!($totalEur > 0)) return [400, ['error' => 'bad']];
  try { $am = amount($totalEur, $S); } catch (Throwable $e) { return [500, ['error' => 'server']]; }
  $ref = new_ref();
  $origin = origin();
  $parts = preg_split('/\s+/u', $b['name']);
  $surname = count($parts) > 1 ? array_pop($parts) : $parts[0];
  $address = $b['hotel'] !== '' ? $b['hotel'] : 'Istanbul';
  $price = iyz_money($am['price']);
  $p = product_of($b['product'], $S);
  $label = ($am['pct'] < 100 ? 'Deposit ' . $am['pct'] . '% - ' : '') . product_name($p, $b['product']);
  $res = iyz_initialize($k, [
    'locale' => $b['lang'] === 'tr' ? 'tr' : 'en', 'conversationId' => $ref, 'price' => $price, 'paidPrice' => $price,
    'currency' => $am['currency'], 'basketId' => $ref, 'paymentGroup' => 'PRODUCT',
    'callbackUrl' => $origin . '/api/odeme-sonuc.php?ref=' . $ref, 'enabledInstallments' => [1],
    'buyer' => ['id' => $ref, 'name' => implode(' ', $parts), 'surname' => $surname, 'email' => $b['email'], 'gsmNumber' => preg_replace('/[^\d+]/', '', $b['phone']),
      'identityNumber' => '11111111111', 'registrationAddress' => $address, 'city' => 'Istanbul', 'country' => 'Turkey', 'ip' => client_ip()],
    'billingAddress' => ['contactName' => $b['name'], 'city' => 'Istanbul', 'country' => 'Turkey', 'address' => $address],
    'basketItems' => [['id' => $b['product'], 'name' => mb_substr($label, 0, 90) . ' ' . $b['date'], 'category1' => 'Tour', 'itemType' => 'VIRTUAL', 'price' => $price]],
  ]);
  if (($res['status'] ?? '') !== 'success' || empty($res['paymentPageUrl'])) {
    error_log('iyzico initialize ' . ($res['errorCode'] ?? '') . ' ' . ($res['errorMessage'] ?? ''));
    return [502, ['error' => 'provider']];
  }
  if (!write_json(booking_file($ref), ['ref' => $ref, 'state' => 'bekliyor', 'created' => gmdate('c'), 'booking' => $b, 'totalEur' => $totalEur,
      'currency' => $am['currency'], 'price' => $am['price'], 'pct' => $am['pct'], 'depositEur' => $am['depositEur'], 'restEur' => $am['restEur'], 'token' => $res['token'] ?? ''])) return [500, ['error' => 'server']];
  return [200, ['url' => $res['paymentPageUrl'], 'ref' => $ref]];
}

/* "13 EUR" for a full payment, "13 EUR kapora, kalan €52" for a deposit (sheet column is 30 characters). */
function paid_text(array $rec): string {
  $t = rtrim(rtrim(number_format((float)$rec['paidPrice'], 2, '.', ''), '0'), '.') . ' ' . $rec['currency'];
  $rest = (float)($rec['restEur'] ?? 0);
  return ($rec['pct'] ?? 100) < 100 && $rest > 0 ? $t . ' kapora, kalan €' . rtrim(rtrim(number_format($rest, 2, '.', ''), '0'), '.') : $t;
}

/* Returns the address to send the guest back to. */
function odeme_sonuc(string $ref, string $token): string {
  $o = origin();
  if (!preg_match('/^IDC-[A-Z0-9]{6}$/', $ref)) return "$o/?odeme=hata";
  $k = iyz_keys();
  $f = booking_file($ref);
  $fp = @fopen($f, 'c+');
  if (!$k || !$fp) return "$o/?odeme=hata";
  flock($fp, LOCK_EX);   // iyzico and the guest may hit the callback at the same time
  try {
    $rec = json_decode((string)stream_get_contents($fp), true);
    if (!is_array($rec)) return "$o/?odeme=hata";
    $lang = preg_match('/^[a-z]{2}$/', $rec['booking']['lang'] ?? '') ? '&lang=' . $rec['booking']['lang'] : '';
    if ($rec['state'] === 'odendi') return "$o/?odeme=ok&ref=$ref$lang";
    if ($token === '' || !hash_equals((string)$rec['token'], $token)) return "$o/?odeme=hata&ref=$ref$lang";
    $r = iyz_retrieve($k, ['locale' => 'tr', 'conversationId' => $ref, 'token' => $token]);
    $ok = ($r['status'] ?? '') === 'success' && ($r['paymentStatus'] ?? '') === 'SUCCESS' && ($r['basketId'] ?? '') === $ref
      && ($r['currency'] ?? '') === $rec['currency'] && abs((float)($r['price'] ?? -1) - (float)$rec['price']) < 0.01
      && (!isset($r['fraudStatus']) || (int)$r['fraudStatus'] === 1);
    if (!$ok) {
      error_log("payment not ok $ref " . ($r['status'] ?? '') . ' ' . ($r['paymentStatus'] ?? '') . ' ' . ($r['errorMessage'] ?? ''));
      $rec = array_merge($rec, ['state' => 'basarisiz', 'tried' => gmdate('c'), 'error' => $r['errorMessage'] ?? ($r['paymentStatus'] ?? '')]);
      write_json($f, $rec);
      return "$o/?odeme=hata&ref=$ref$lang";
    }
    $rec = array_merge($rec, ['state' => 'odendi', 'paidAt' => gmdate('c'), 'paymentId' => $r['paymentId'] ?? '', 'paidPrice' => (float)($r['paidPrice'] ?? 0)]);
    write_json($f, $rec);
  } finally { flock($fp, LOCK_UN); fclose($fp); }

  try {
    $S = load_settings(); $b = $rec['booking']; $p = product_of($b['product'], $S);
    $pn = is_array($p['name'] ?? null) ? ($p['name']['tr'] ?? '') : '';
    log_to_sheet($S, ['channel' => 'Kart ödeme', 'product' => $b['product'], 'productName' => $pn, 'date' => $b['date'], 'adults' => $b['adults'], 'kids' => $b['kids'],
      'babies' => $b['babies'], 'table' => $b['table'], 'drinks' => ($p['drinks'] ?? null) ? $b['drinks'] : '', 'transfer' => $b['transfer'] ? $b['area'] : '', 'cake' => $b['cake'],
      'name' => $b['name'], 'phone' => $b['phone'], 'hotel' => $b['hotel'], 'note' => $b['note'], 'totalEur' => $rec['totalEur'], 'currency' => $rec['currency'], 'lang' => $b['lang'],
      'email' => $b['email'], 'paid' => paid_text($rec), 'ref' => $ref,
      'paymentId' => $rec['paymentId'], 'key' => (string)(cfg('tablo_anahtari') ?? '')]);
  } catch (Throwable $e) { error_log('sheet copy ' . $e->getMessage()); }
  return "$o/?odeme=ok&ref=$ref$lang";
}

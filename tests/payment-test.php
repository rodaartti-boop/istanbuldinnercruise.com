<?php
/* Run: php tests/payment-test.php   (no network: iyzico and the Google Sheet are faked) */
declare(strict_types=1);
$priv = sys_get_temp_dir() . '/idc-test-' . bin2hex(random_bytes(3));
mkdir($priv);
putenv("IDC_PRIVATE=$priv");
file_put_contents("$priv/config.php", "<?php return ['iyzico_api_key'=>'sandbox-key','iyzico_secret_key'=>'sandbox-secret','tablo_anahtari'=>'k123'];");
$_SERVER['HTTP_HOST'] = 'site.test'; $_SERVER['HTTPS'] = 'on'; $_SERVER['REMOTE_ADDR'] = '1.2.3.4';
require __DIR__ . '/../api/lib/odeme.php';

$fails = 0; $n = 0;
function ok($c, string $m) { global $fails, $n; $n++; if (!$c) { $fails++; echo "FAIL: $m\n"; } }
function eq($a, $b, string $m) { ok($a === $b, $m . ' (' . var_export($a, true) . ' !== ' . var_export($b, true) . ')'); }

/* fake site data: write test copies into a temp site root is not needed; settings come from the repo's data/ */
$S = load_settings();
$S['payment'] = ['enabled' => true, 'currency' => 'EUR'];
$S['closedDates'] = [];
foreach ($S['products'] as $k => $x) $S['products'][$k]['active'] = true;   // the gala may be off in the panel
$NOW = ['date' => '2026-12-12', 'hour' => 10];
$BOOK = ['product' => 'night', 'date' => '2026-12-20', 'adults' => 2, 'kids' => 1, 'babies' => 0, 'table' => 'win', 'drinks' => 'alc', 'transfer' => true, 'area' => 'Sultanahmet', 'cake' => false,
  'name' => 'Anna Maria Schmidt', 'phone' => '+49 170 1234567', 'email' => 'anna@example.com', 'hotel' => 'Hotel Arcadia', 'note' => '', 'lang' => 'de'];

// price: 2 x 30 + 15 + alcohol 2 x 15 + window 10 + transfer 3 x 5 = 130
eq(total($BOOK, $S), 130.0, 'night price');
eq(total(array_merge($BOOK, ['product' => 'nye', 'table' => 'vip', 'transfer' => false]), $S), 580.0, 'nye vip');
eq(amount(130, array_merge($S, ['payment' => ['currency' => 'TRY']])), ['currency' => 'TRY', 'price' => 4810.0], 'TRY amount');
eq(iyz_money(60), '60.0', 'money 60'); eq(iyz_money(61.255), '61.26', 'money round'); eq(iyz_money(61.2), '61.2', 'money 61.2');

// checks
eq(clean_booking(array_merge($BOOK, ['email' => 'x']), $S, $NOW)['err'] ?? '', 'email', 'email');
eq(clean_booking(array_merge($BOOK, ['date' => '2026-12-01']), $S, $NOW)['err'] ?? '', 'past', 'past');
eq(clean_booking(array_merge($BOOK, ['date' => '2026-12-12']), $S, ['date' => '2026-12-12', 'hour' => 20])['err'] ?? '', 'cutoff', 'cutoff');
eq(clean_booking(array_merge($BOOK, ['adults' => 0]), $S, $NOW)['err'] ?? '', 'bad', 'adults 0');
eq(clean_booking(array_merge($BOOK, ['area' => 'Mars']), $S, $NOW)['err'] ?? '', 'bad', 'area');
eq(clean_booking(array_merge($BOOK, ['product' => 'nye', 'date' => '2027-01-05']), $S, $NOW)['b']['date'] ?? '', '2026-12-31', 'nye date fixed');

foreach (['night', 'nye'] as $pid) eq(clean_booking(array_merge($BOOK, ['product' => $pid, 'date' => '2026-12-31']), array_merge($S, ['closedDates' => ['2026-12-31']]), $NOW)['err'] ?? '', 'closed', "closed night $pid");

// products from the panel
$tour = ['id' => 'gun-batimi', 'active' => true, 'type' => 'daily', 'name' => ['tr' => 'Gün batımı turu', 'en' => 'Sunset cruise'],
  'prices' => ['adult' => 40, 'child' => 20, 'baby' => 0], 'tables' => ['mode' => 'booking', 'win' => 5, 'vip' => ''], 'drinks' => '', 'transfer' => false];
$S2 = $S; $S2['products'][] = $tour; $S2['products'][] = array_merge($tour, ['id' => 'kapali', 'active' => false]);
$c = clean_booking(array_merge($BOOK, ['product' => 'gun-batimi']), $S2, $NOW)['b'];
eq($c['drinks'], 'soft', 'no alcohol'); eq($c['transfer'], false, 'no transfer'); eq(total($c, $S2), 105.0, 'new tour price');
eq(clean_booking(array_merge($BOOK, ['product' => 'gun-batimi', 'table' => 'vip']), $S2, $NOW)['err'] ?? '', 'bad', 'vip not offered');
eq(clean_booking(array_merge($BOOK, ['product' => 'kapali']), $S2, $NOW)['err'] ?? '', 'bad', 'hidden product');
eq(total($BOOK, ['prices' => ['adult' => 30, 'child' => 15, 'baby' => 0, 'drinks' => 15, 'transfer' => 5, 'window' => 10, 'vip' => 30, 'cake' => 20]]), 130.0, 'old settings fallback');

// IYZWSv2 header
$h = iyz_auth(['apiKey' => 'a', 'secretKey' => 's'], '/p', '{}', 'r1');
eq($h, 'IYZWSv2 ' . base64_encode('apiKey:a&randomKey:r1&signature:' . hash_hmac('sha256', 'r1/p{}', 's')), 'auth header');

/* full flow with fake iyzico. load_settings() reads the repo's data/, so payment must be on there: use a temp site copy. */
$site = sys_get_temp_dir() . '/idc-site-' . bin2hex(random_bytes(3));
mkdir("$site/data/texts", 0777, true); mkdir("$site/api");
foreach (['settings', 'products', 'photos'] as $f) copy(__DIR__ . "/../data/$f.json", "$site/data/$f.json");
$set = json_decode(file_get_contents("$site/data/settings.json"), true);
$set['payment'] = ['enabled' => true, 'currency' => 'EUR']; $set['reservationsUrl'] = 'https://script.google.com/macros/s/X/exec';
file_put_contents("$site/data/settings.json", json_encode($set));
// site_root() is dirname(api/lib, 2): copy api/lib into the temp site
mkdir("$site/api/lib"); foreach (glob(__DIR__ . '/../api/lib/*.php') as $f) copy($f, "$site/api/lib/" . basename($f));
// re-run the flow in a child process so site_root() resolves to the temp site
$child = <<<'PHP'
<?php
declare(strict_types=1);
[$site, $priv] = [$argv[1], $argv[2]];
putenv("IDC_PRIVATE=$priv");
$_SERVER['HTTP_HOST'] = 'site.test'; $_SERVER['HTTPS'] = 'on'; $_SERVER['REMOTE_ADDR'] = '1.2.3.4';
require "$site/api/lib/odeme.php";
$calls = []; $mode = getenv('MODE') ?: 'ok';
$GLOBALS['IDC_HTTP'] = function ($url, $body, $headers) use (&$calls, $mode) {
  $calls[] = ['url' => $url, 'body' => $body, 'headers' => $headers];
  if (str_starts_with($url, 'https://script.google.com')) return ['status' => 200, 'body' => 'ok'];
  $b = json_decode($body, true);
  if (str_ends_with($url, '/initialize/auth/ecom')) return ['status' => 200, 'body' => json_encode(['status' => 'success', 'token' => 'tok-1', 'paymentPageUrl' => 'https://sandbox-cpp.iyzipay.com?token=tok-1'])];
  $r = ['status' => 'success', 'paymentStatus' => 'SUCCESS', 'fraudStatus' => 1, 'basketId' => $b['conversationId'], 'price' => 130, 'paidPrice' => 130, 'currency' => 'EUR', 'paymentId' => '999'];
  $bad = ['fail' => ['paymentStatus' => 'FAILURE'], 'price' => ['price' => 1], 'cur' => ['currency' => 'TRY'], 'basket' => ['basketId' => 'IDC-OTHER1'], 'status' => ['status' => 'failure']];
  return ['status' => 200, 'body' => json_encode(array_merge($r, $bad[$mode] ?? []))];
};
$BOOK = ['product' => 'night', 'date' => '2026-12-20', 'adults' => 2, 'kids' => 1, 'babies' => 0, 'table' => 'win', 'drinks' => 'alc', 'transfer' => true, 'area' => 'Sultanahmet', 'cake' => false,
  'name' => 'Anna Maria Schmidt', 'phone' => '+49 170 1234567', 'email' => 'anna@example.com', 'hotel' => 'Hotel Arcadia', 'note' => '', 'lang' => 'de', 'total' => 1];
[$st, $d] = odeme_baslat(json_encode($BOOK), ['date' => '2026-12-12', 'hour' => 10]);
$init = json_decode($calls[0]['body'] ?? '{}', true);
$rec1 = read_json(booking_file($d['ref'] ?? 'x'));
$tok = getenv('TOKEN') ?: 'tok-1';
$loc = odeme_sonuc($d['ref'] ?? '', $tok);
$n = count($calls);
$loc2 = odeme_sonuc($d['ref'] ?? '', $tok);
$sheet = array_values(array_filter($calls, fn($c) => str_starts_with($c['url'], 'https://script.google.com')));
echo json_encode(['status' => $st, 'resp' => $d, 'init' => $init, 'auth' => $calls[0]['headers'] ?? [], 'pending' => $rec1['state'] ?? '', 'loc' => $loc, 'loc2' => $loc2,
  'again_calls' => count($calls) - $n, 'state' => read_json(booking_file($d['ref'] ?? 'x'))['state'] ?? '', 'sheet' => $sheet ? json_decode($sheet[0]['body'], true) : null]);
PHP;
file_put_contents("$site/child.php", $child);
$run = function (string $mode, string $token = 'tok-1') use ($site, $priv) {
  return json_decode((string)shell_exec('MODE=' . $mode . ' TOKEN=' . $token . ' php ' . escapeshellarg("$site/child.php") . ' ' . escapeshellarg($site) . ' ' . escapeshellarg($priv) . ' 2>/dev/null'), true);
};
$r = $run('ok');
eq($r['status'], 200, 'start 200');
eq($r['resp']['url'] ?? '', 'https://sandbox-cpp.iyzipay.com?token=tok-1', 'payment page url');
eq($r['init']['price'] ?? '', '130.0', 'charged price'); eq($r['init']['paidPrice'] ?? '', '130.0', 'paidPrice'); eq($r['init']['currency'] ?? '', 'EUR', 'currency');
eq($r['init']['buyer']['name'] ?? '', 'Anna Maria', 'buyer name'); eq($r['init']['buyer']['surname'] ?? '', 'Schmidt', 'surname');
eq($r['init']['callbackUrl'] ?? '', 'https://site.test/api/odeme-sonuc.php?ref=' . ($r['resp']['ref'] ?? ''), 'callback url');
eq($r['init']['basketItems'][0]['name'] ?? '', 'Bosphorus Dinner & Show 2026-12-20', 'basket item name');
ok((bool)preg_grep('/^Authorization: IYZWSv2 /', $r['auth']), 'auth header sent');
eq($r['pending'], 'bekliyor', 'saved as pending');
eq($r['loc'], 'https://site.test/?odeme=ok&ref=' . $r['resp']['ref'] . '&lang=de', 'redirect ok');
eq($r['state'], 'odendi', 'marked paid');
eq($r['loc2'], $r['loc'], 'second callback ok'); eq($r['again_calls'], 0, 'second callback does not call iyzico or log again');
eq($r['sheet']['channel'] ?? '', 'Kart ödeme', 'sheet channel'); eq($r['sheet']['paid'] ?? '', '130 EUR', 'sheet paid'); eq($r['sheet']['key'] ?? '', 'k123', 'sheet key');
eq($r['sheet']['productName'] ?? '', "Boğaz'da Yemek ve Gösteri", 'sheet product name');
foreach (['fail', 'price', 'cur', 'basket', 'status'] as $m) {
  $r = $run($m);
  ok(str_contains($r['loc'] ?? '', 'odeme=hata'), "tampered $m -> hata"); eq($r['state'], 'basarisiz', "tampered $m state"); eq($r['sheet'], null, "tampered $m not logged");
}
$r = $run('ok', 'nope'); ok(str_contains($r['loc'] ?? '', 'odeme=hata'), 'wrong token');

// switched off
$set['payment']['enabled'] = false; file_put_contents("$site/data/settings.json", json_encode($set));
eq($run('ok')['status'], 503, 'off when switch is off');

shell_exec('rm -rf ' . escapeshellarg($site) . ' ' . escapeshellarg($priv));
echo ($fails ? "$fails of $n checks FAILED\n" : "all $n checks passed\n");
exit($fails ? 1 : 0);

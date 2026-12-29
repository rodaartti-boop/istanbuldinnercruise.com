<?php
/* E-ticket with QR code, confirmation e-mail and the day-before reminder.
   - The panel's Rezervasyonlar page sets a booking to "Onaylandı" → api.php calls bilet_on_update() → the guest gets the
     confirmation e-mail (if they gave an e-mail address) with a QR code and a link to their e-ticket (bilet.php).
   - api/lib/hatirlatma.php runs every hour from cPanel Cron; from 10:00 Istanbul time it e-mails tomorrow's confirmed guests.
   State per booking: ~/idc-private/biletler/IDC-XXXXXX.json (status, e-mails sent, changes made in the panel). */
declare(strict_types=1);
require_once __DIR__ . '/boot.php';
require_once __DIR__ . '/price.php';
require_once __DIR__ . '/voucher.php';
require_once __DIR__ . '/wa.php';

const BILET_SITE = 'https://www.istanbuldinnercruise.com';
const BILET_LANGS = ['en', 'tr', 'de', 'ru', 'es', 'ar'];
const BILET_REMIND_HOUR = 10;   // Istanbul time, the day before the cruise

const BILET_T = [
  'en' => ['subjC' => 'Booking confirmed: {tour}, {date} ({ref})', 'subjR' => 'See you tomorrow: {tour}, {date} ({ref})',
    'hiC' => 'Hello {name}, your booking is confirmed. We look forward to welcoming you on board!', 'hiR' => 'Hello {name}, a quick reminder: your Bosphorus evening is tomorrow. We look forward to seeing you!',
    'ref' => 'Booking no', 'tour' => 'Cruise', 'date' => 'Date', 'time' => 'Departure', 'guests' => 'Guests', 'table' => 'Table', 'drinks' => 'Drinks', 'cake' => 'Celebration cake',
    'transfer' => 'Hotel pick-up', 'pickup' => 'Pick-up time', 'hotel' => 'Hotel', 'total' => 'Total', 'paid' => 'Paid by card', 'yes' => 'Yes',
    'ad' => 'adult|adults', 'kid' => 'child|children', 'baby' => 'baby|babies', 'std' => 'Standard', 'win' => 'Window', 'vip' => 'VIP', 'soft' => 'Soft drinks', 'alc' => 'Alcohol package',
    'payBoard' => 'You pay on board, in cash or by card.', 'pier' => 'Pier: {address}. We send the exact pier and a map pin by WhatsApp.',
    'puTbd' => 'We will send your pick-up time by WhatsApp.', 'qr' => 'Show this QR code when boarding.', 'view' => 'Open your e-ticket',
    'help' => 'Questions or changes? Write to us on WhatsApp:', 'ticket' => 'E-ticket', 'okT' => 'Confirmed', 'cancel' => 'This booking has been cancelled.',
    'notyet' => 'This booking is not confirmed yet. We will confirm it shortly by WhatsApp.', 'print' => 'Print', 'bad' => 'This ticket link is not valid.'],
  'tr' => ['subjC' => 'Rezervasyonunuz onaylandı: {tour}, {date} ({ref})', 'subjR' => 'Yarın görüşüyoruz: {tour}, {date} ({ref})',
    'hiC' => 'Merhaba {name}, rezervasyonunuz onaylandı. Sizi teknede ağırlamayı dört gözle bekliyoruz!', 'hiR' => 'Merhaba {name}, küçük bir hatırlatma: Boğaz akşamınız yarın. Görüşmek üzere!',
    'ref' => 'Rezervasyon no', 'tour' => 'Tur', 'date' => 'Tarih', 'time' => 'Kalkış', 'guests' => 'Kişi', 'table' => 'Masa', 'drinks' => 'İçecek', 'cake' => 'Kutlama pastası',
    'transfer' => 'Otelden alış', 'pickup' => 'Alış saati', 'hotel' => 'Otel', 'total' => 'Toplam', 'paid' => 'Kartla ödenen', 'yes' => 'Evet',
    'ad' => 'yetişkin|yetişkin', 'kid' => 'çocuk|çocuk', 'baby' => 'bebek|bebek', 'std' => 'Standart', 'win' => 'Cam kenarı', 'vip' => 'VIP', 'soft' => 'Meşrubat', 'alc' => 'Alkollü paket',
    'payBoard' => 'Ödemeyi teknede nakit ya da kartla yaparsınız.', 'pier' => 'İskele: {address}. Kesin iskeleyi ve konumu WhatsApp\'tan gönderiyoruz.',
    'puTbd' => 'Otelden alış saatinizi WhatsApp\'tan göndereceğiz.', 'qr' => 'Biniş sırasında bu QR kodu gösterin.', 'view' => 'E-biletinizi açın',
    'help' => 'Sorunuz ya da değişiklik isteğiniz mi var? WhatsApp\'tan yazın:', 'ticket' => 'E-bilet', 'okT' => 'Onaylandı', 'cancel' => 'Bu rezervasyon iptal edildi.',
    'notyet' => 'Bu rezervasyon henüz onaylanmadı. Birazdan WhatsApp\'tan onaylayacağız.', 'print' => 'Yazdır', 'bad' => 'Bu bilet bağlantısı geçerli değil.'],
  'de' => ['subjC' => 'Buchung bestätigt: {tour}, {date} ({ref})', 'subjR' => 'Bis morgen: {tour}, {date} ({ref})',
    'hiC' => 'Hallo {name}, Ihre Buchung ist bestätigt. Wir freuen uns, Sie an Bord zu begrüßen!', 'hiR' => 'Hallo {name}, eine kurze Erinnerung: Ihr Bosporus-Abend ist morgen. Wir freuen uns auf Sie!',
    'ref' => 'Buchungsnummer', 'tour' => 'Kreuzfahrt', 'date' => 'Datum', 'time' => 'Abfahrt', 'guests' => 'Gäste', 'table' => 'Tisch', 'drinks' => 'Getränke', 'cake' => 'Feiertorte',
    'transfer' => 'Abholung am Hotel', 'pickup' => 'Abholzeit', 'hotel' => 'Hotel', 'total' => 'Gesamt', 'paid' => 'Mit Karte bezahlt', 'yes' => 'Ja',
    'ad' => 'Erwachsener|Erwachsene', 'kid' => 'Kind|Kinder', 'baby' => 'Baby|Babys', 'std' => 'Standard', 'win' => 'Fensterplatz', 'vip' => 'VIP', 'soft' => 'Softdrinks', 'alc' => 'Alkoholpaket',
    'payBoard' => 'Sie zahlen an Bord, bar oder mit Karte.', 'pier' => 'Anleger: {address}. Den genauen Anleger und einen Kartenpunkt senden wir per WhatsApp.',
    'puTbd' => 'Ihre Abholzeit senden wir per WhatsApp.', 'qr' => 'Zeigen Sie diesen QR-Code beim Einsteigen.', 'view' => 'E-Ticket öffnen',
    'help' => 'Fragen oder Änderungen? Schreiben Sie uns auf WhatsApp:', 'ticket' => 'E-Ticket', 'okT' => 'Bestätigt', 'cancel' => 'Diese Buchung wurde storniert.',
    'notyet' => 'Diese Buchung ist noch nicht bestätigt. Wir bestätigen sie in Kürze per WhatsApp.', 'print' => 'Drucken', 'bad' => 'Dieser Ticket-Link ist ungültig.'],
  'ru' => ['subjC' => 'Бронь подтверждена: {tour}, {date} ({ref})', 'subjR' => 'До встречи завтра: {tour}, {date} ({ref})',
    'hiC' => 'Здравствуйте, {name}! Ваша бронь подтверждена. Ждём вас на борту!', 'hiR' => 'Здравствуйте, {name}! Напоминаем: ваш вечер на Босфоре уже завтра. До встречи!',
    'ref' => 'Номер брони', 'tour' => 'Круиз', 'date' => 'Дата', 'time' => 'Отправление', 'guests' => 'Гости', 'table' => 'Столик', 'drinks' => 'Напитки', 'cake' => 'Праздничный торт',
    'transfer' => 'Трансфер из отеля', 'pickup' => 'Время трансфера', 'hotel' => 'Отель', 'total' => 'Итого', 'paid' => 'Оплачено картой', 'yes' => 'Да',
    'ad' => 'взрослый|взрослых', 'kid' => 'ребёнок|детей', 'baby' => 'младенец|младенцев', 'std' => 'Стандарт', 'win' => 'У окна', 'vip' => 'VIP', 'soft' => 'Безалкогольные напитки', 'alc' => 'Алкогольный пакет',
    'payBoard' => 'Оплата на борту, наличными или картой.', 'pier' => 'Причал: {address}. Точный причал и метку на карте пришлём в WhatsApp.',
    'puTbd' => 'Время трансфера пришлём в WhatsApp.', 'qr' => 'Покажите этот QR-код при посадке.', 'view' => 'Открыть электронный билет',
    'help' => 'Вопросы или изменения? Напишите нам в WhatsApp:', 'ticket' => 'Электронный билет', 'okT' => 'Подтверждено', 'cancel' => 'Эта бронь отменена.',
    'notyet' => 'Эта бронь ещё не подтверждена. Мы скоро подтвердим её в WhatsApp.', 'print' => 'Печать', 'bad' => 'Ссылка на билет недействительна.'],
  'es' => ['subjC' => 'Reserva confirmada: {tour}, {date} ({ref})', 'subjR' => 'Nos vemos mañana: {tour}, {date} ({ref})',
    'hiC' => 'Hola {name}, tu reserva está confirmada. ¡Te esperamos a bordo!', 'hiR' => 'Hola {name}, un recordatorio: tu noche en el Bósforo es mañana. ¡Te esperamos!',
    'ref' => 'N.º de reserva', 'tour' => 'Crucero', 'date' => 'Fecha', 'time' => 'Salida', 'guests' => 'Personas', 'table' => 'Mesa', 'drinks' => 'Bebidas', 'cake' => 'Tarta de celebración',
    'transfer' => 'Recogida en el hotel', 'pickup' => 'Hora de recogida', 'hotel' => 'Hotel', 'total' => 'Total', 'paid' => 'Pagado con tarjeta', 'yes' => 'Sí',
    'ad' => 'adulto|adultos', 'kid' => 'niño|niños', 'baby' => 'bebé|bebés', 'std' => 'Estándar', 'win' => 'Junto a la ventana', 'vip' => 'VIP', 'soft' => 'Refrescos', 'alc' => 'Paquete de alcohol',
    'payBoard' => 'Pagas a bordo, en efectivo o con tarjeta.', 'pier' => 'Muelle: {address}. Te enviamos el muelle exacto y la ubicación por WhatsApp.',
    'puTbd' => 'Te enviaremos la hora de recogida por WhatsApp.', 'qr' => 'Muestra este código QR al embarcar.', 'view' => 'Abrir tu billete electrónico',
    'help' => '¿Preguntas o cambios? Escríbenos por WhatsApp:', 'ticket' => 'Billete electrónico', 'okT' => 'Confirmada', 'cancel' => 'Esta reserva ha sido cancelada.',
    'notyet' => 'Esta reserva aún no está confirmada. La confirmaremos en breve por WhatsApp.', 'print' => 'Imprimir', 'bad' => 'Este enlace de billete no es válido.'],
  'ar' => ['subjC' => 'تم تأكيد الحجز: {tour}، {date} ({ref})', 'subjR' => 'نراك غدًا: {tour}، {date} ({ref})',
    'hiC' => 'مرحبًا {name}، تم تأكيد حجزك. نتطلع إلى استقبالك على متن القارب!', 'hiR' => 'مرحبًا {name}، تذكير سريع: أمسيتك في البوسفور غدًا. نراك قريبًا!',
    'ref' => 'رقم الحجز', 'tour' => 'الرحلة', 'date' => 'التاريخ', 'time' => 'الانطلاق', 'guests' => 'الضيوف', 'table' => 'الطاولة', 'drinks' => 'المشروبات', 'cake' => 'كعكة احتفال',
    'transfer' => 'الاستلام من الفندق', 'pickup' => 'موعد الاستلام', 'hotel' => 'الفندق', 'total' => 'المجموع', 'paid' => 'مدفوع بالبطاقة', 'yes' => 'نعم',
    'ad' => 'بالغ|بالغين', 'kid' => 'طفل|أطفال', 'baby' => 'رضيع|رضّع', 'std' => 'عادية', 'win' => 'بجانب النافذة', 'vip' => 'VIP', 'soft' => 'مشروبات غازية', 'alc' => 'باقة الكحول',
    'payBoard' => 'الدفع على القارب نقدًا أو بالبطاقة.', 'pier' => 'الرصيف: {address}. نرسل لك الرصيف الدقيق والموقع عبر واتساب.',
    'puTbd' => 'سنرسل لك موعد الاستلام عبر واتساب.', 'qr' => 'أظهر رمز QR هذا عند الصعود.', 'view' => 'افتح تذكرتك الإلكترونية',
    'help' => 'أسئلة أو تغييرات؟ راسلنا على واتساب:', 'ticket' => 'التذكرة الإلكترونية', 'okT' => 'مؤكد', 'cancel' => 'تم إلغاء هذا الحجز.',
    'notyet' => 'هذا الحجز لم يُؤكَّد بعد. سنؤكده قريبًا عبر واتساب.', 'print' => 'طباعة', 'bad' => 'رابط التذكرة غير صالح.'],
];

function bilet_ref_ok(string $ref): bool { return (bool)preg_match('/^IDC-[A-Z0-9]{6}$/', $ref); }
/* Number used for the voucher of a panel row: its own IDC- number, or (WhatsApp/Telegram rows from before the site kept them) one made from the row. */
function bilet_ref_of(array $body): string {
  $id = strtoupper(trim((string)($body['id'] ?? '')));
  if (bilet_ref_ok($id)) return $id;
  $i = is_array($body['info'] ?? null) ? $body['info'] : [];
  $seed = trim((string)($i['created'] ?? '')) . '|' . preg_replace('/\D/', '', (string)($i['phone'] ?? '')) . '|' . trim((string)($i['name'] ?? '')) . '|' . $id;
  if (strlen($seed) < 8) return '';
  $a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; $h = hash('sha256', $seed, true); $r = 'IDC-W';
  for ($k = 0; $k < 5; $k++) $r .= $a[ord($h[$k]) % 32];
  return $r;
}

/* A booking from the panel row itself (when the site has no record of it): names in the sheet are turned back into codes. */
function bilet_from_info(array $i, array $S): ?array {
  $name = trim((string)($i['name'] ?? '')); $date = (string)($i['date'] ?? '');
  if ($name === '' || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) return null;
  $low = fn($x) => mb_strtolower(trim((string)$x));
  $prod = ''; $pn = $low($i['product'] ?? '');
  foreach ((array)($S['products'] ?? []) as $p) {
    if (!is_array($p)) continue;
    if ($prod === '') $prod = (string)($p['id'] ?? '');
    $names = array_map($low, array_values(is_array($p['name'] ?? null) ? $p['name'] : []));
    if ($pn !== '' && ($pn === $low($p['id'] ?? '') || in_array($pn, $names, true))) { $prod = (string)$p['id']; break; }
  }
  $t = $low($i['table'] ?? ''); $table = str_contains($t, 'vip') ? 'vip' : (str_contains($t, 'cam') || str_contains($t, 'win') ? 'win' : 'std');
  $d = $low($i['drinks'] ?? ''); $drinks = (str_contains($d, 'alk') || str_contains($d, 'alc')) ? 'alc' : 'soft';
  $tr = trim((string)($i['transfer'] ?? '')); $lang = strtolower((string)($i['lang'] ?? 'en'));
  $c = $low($i['cake'] ?? '');
  return ['booking' => ['product' => $prod, 'date' => $date, 'adults' => max(0, (int)($i['adults'] ?? 0)), 'kids' => max(0, (int)($i['kids'] ?? 0)), 'babies' => max(0, (int)($i['babies'] ?? 0)),
    'table' => $table, 'drinks' => $drinks, 'transfer' => $tr !== '' && !in_array($low($tr), ['yok', 'no', 'hayır'], true), 'area' => $tr, 'cake' => $c !== '' && !in_array($c, ['0', 'false', 'hayır', 'no'], true),
    'name' => mb_substr($name, 0, 80), 'phone' => mb_substr(ltrim((string)($i['phone'] ?? ''), "'"), 0, 30), 'email' => mb_substr(trim((string)($i['email'] ?? '')), 0, 100),
    'hotel' => mb_substr((string)($i['hotel'] ?? ''), 0, 120), 'note' => '', 'lang' => in_array($lang, BILET_LANGS, true) ? $lang : 'en'],
    'totalEur' => is_numeric($i['total'] ?? null) ? (float)$i['total'] : null, 'paid' => ''];
}
function bilet_lang(array $st): string { $l = (string)($st['b']['lang'] ?? 'en'); return in_array($l, BILET_LANGS, true) ? $l : 'en'; }
function bilet_t(string $lang, string $k): string { return BILET_T[$lang][$k] ?? BILET_T['en'][$k] ?? $k; }
function bilet_e(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

/* Secret for the ticket links, made once and kept in idc-private (never in the site folder). */
function bilet_key(): string {
  $f = private_dir() . '/bilet-anahtari.txt';
  $k = is_file($f) ? trim((string)file_get_contents($f)) : '';
  if (strlen($k) < 32) {
    $k = bin2hex(random_bytes(32));
    if (!is_dir(dirname($f))) @mkdir(dirname($f), 0750, true);
    @file_put_contents($f, $k, LOCK_EX); @chmod($f, 0600);
  }
  return $k;
}
function bilet_sig(string $ref): string { return substr(hash_hmac('sha256', 'bilet|' . $ref, bilet_key()), 0, 20); }
function bilet_url(string $ref): string { return BILET_SITE . '/bilet.php?r=' . $ref . '&k=' . bilet_sig($ref); }
function bilet_file(string $ref): string { return private_dir() . '/biletler/' . $ref . '.json'; }
function bilet_get(string $ref): ?array { return bilet_ref_ok($ref) ? read_json(bilet_file($ref)) : null; }

/* The booking as the site saved it: request from the site (talepler/) or card payment (odemeler/). */
function bilet_source(string $ref): ?array {
  if (!bilet_ref_ok($ref)) return null;
  foreach (['talepler', 'odemeler'] as $d) {
    $r = read_json(private_dir() . "/$d/$ref.json");
    if ($r && is_array($r['booking'] ?? null)) {
      $paid = ($r['state'] ?? '') === 'odendi' ? rtrim(rtrim(number_format((float)($r['paidPrice'] ?? 0), 2, '.', ''), '0'), '.') . ' ' . ($r['currency'] ?? '') : '';
      return ['booking' => $r['booking'], 'totalEur' => $r['totalEur'] ?? null, 'paid' => $paid];
    }
  }
  return null;
}

/* Called by admin/api.php after the bookings panel saved a row in the Google Sheet.
   $body is what the panel sent (id, status, date, hotel, adults, kids, babies, total, pickup), $resp the sheet's answer. */
function bilet_on_update(array $body, array $resp, ?array $S = null): array {
  $ref = bilet_ref_of($body);
  if (empty($resp['ok']) || !bilet_ref_ok($ref)) return $resp;
  $st = bilet_get($ref);
  if (!$st) {
    $src = bilet_source($ref);
    if (!$src && is_array($body['info'] ?? null)) { try { $src = bilet_from_info($body['info'], $S ?? load_settings()); } catch (Throwable $e) { $src = null; } }
    if (!$src) return $resp;
    $st = ['ref' => $ref, 'b' => $src['booking'], 'totalEur' => $src['totalEur'], 'paid' => $src['paid'], 'status' => '', 'mail' => []];
  }
  if (is_array($body['info'] ?? null) && trim((string)($body['info']['email'] ?? '')) !== '' && bilet_email_of($st) === '') $st['b']['email'] = mb_substr(trim((string)$body['info']['email']), 0, 100);
  $oldDate = (string)($st['b']['date'] ?? '');
  if (isset($body['date']) && preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$body['date'])) $st['b']['date'] = (string)$body['date'];
  if (isset($body['hotel'])) $st['b']['hotel'] = mb_substr((string)$body['hotel'], 0, 120);
  foreach (['adults', 'kids', 'babies'] as $k) if (isset($body[$k])) $st['b'][$k] = max(0, min(999, (int)$body[$k]));
  if (isset($body['total'])) $st['totalEur'] = max(0, (float)$body['total']);
  if (isset($body['pickup'])) $st['pickup'] = preg_match('/^\d{1,2}:\d{2}$/', (string)$body['pickup']) ? (string)$body['pickup'] : '';
  $dateChanged = $oldDate !== (string)$st['b']['date'];
  $status = (string)($body['status'] ?? '');
  $was = (string)($st['status'] ?? '');
  if ($status === 'İptal') $st['status'] = 'iptal';
  elseif ($status === 'Onaylandı' || $status === 'Geldi') $st['status'] = 'onayli';
  elseif ($status !== '') $st['status'] = '';
  if ($dateChanged) { unset($st['mail']['reminder']); unset($st['wa']['reminder']); }
  $sendNow = $status === 'Onaylandı' && $st['status'] === 'onayli' && ($was !== 'onayli' || $dateChanged || empty($st['mail']['confirm']))
    && (empty($st['mail']['confirm']) || $dateChanged);   // sent even when the Google Sheet script e-mailed its own confirmation: that one has no voucher
  if ($sendNow && bilet_email_of($st) !== '') {
    try { $S = $S ?? load_settings(); } catch (Throwable $e) { $S = null; }
    if ($S && bilet_send('confirm', $st, $S)) { $st['mail']['confirm'] = gmdate('c'); $resp['confirmed'] = true; $resp['emailed'] = true; $resp['voucherMailed'] = true; }
    else $resp['mailError'] = true;
  }
  /* automatic WhatsApp with the voucher (api/lib/wa.php), once per confirmation; off until the Meta keys are set */
  if ($status === 'Onaylandı' && $st['status'] === 'onayli' && wa_on() && (empty($st['wa']['confirm']) || $dateChanged)) {
    try { $S = $S ?? load_settings(); [$ok, $err] = wa_voucher('confirm', $st, $S); } catch (Throwable $e) { [$ok, $err] = [false, 'sunucu']; }
    if ($ok) { $st['wa']['confirm'] = gmdate('c'); $resp['whatsapp'] = true; } else { $resp['whatsapp'] = false; $resp['waError'] = $err; }
  }
  $st['updated'] = gmdate('c');
  if ($st['status'] !== '' || is_file(bilet_file($ref))) write_json(bilet_file($ref), $st);
  if ($st['status'] === 'onayli') {
    $resp['ticket'] = bilet_url($ref); $resp['voucherNo'] = $ref;
    if (is_string($resp['waText'] ?? null) && $resp['waText'] !== '' && !str_contains($resp['waText'], '/bilet.php'))
      $resp['waText'] .= "\n\nVoucher: " . $resp['ticket'];
  }
  return $resp;
}

/* "Voucher oluştur" in the bookings panel: makes the voucher (or gives back the one already made) without e-mailing it
   and without changing the sheet, so it can be sent to the guest by hand (WhatsApp link or copied link). */
function bilet_make(array $body, ?array $S = null): array {
  $ref = bilet_ref_of($body);
  if (!bilet_ref_ok($ref)) return ['ok' => false, 'error' => 'Rezervasyon numarası okunamadı'];
  $i = is_array($body['info'] ?? null) ? $body['info'] : [];
  $st = bilet_get($ref);
  if (!$st) {
    $src = bilet_source($ref);
    if (!$src && $i) { try { $src = bilet_from_info($i, $S ?? load_settings()); } catch (Throwable $e) { $src = null; } }
    if (!$src) return ['ok' => false, 'error' => 'Rezervasyonun tarihi veya ismi eksik'];
    $st = ['ref' => $ref, 'b' => $src['booking'], 'totalEur' => $src['totalEur'], 'paid' => $src['paid'], 'status' => '', 'mail' => []];
  }
  if (($st['status'] ?? '') === 'iptal' || ($i['status'] ?? '') === 'İptal') return ['ok' => false, 'error' => 'İptal edilmiş rezervasyona voucher oluşturulmaz'];
  if (trim((string)($i['email'] ?? '')) !== '' && bilet_email_of($st) === '') $st['b']['email'] = mb_substr(trim((string)$i['email']), 0, 100);
  $st['status'] = 'onayli';
  if (empty($st['made'])) $st['made'] = gmdate('c');
  $st['updated'] = gmdate('c');
  write_json(bilet_file($ref), $st);
  return ['ok' => true, 'ticket' => bilet_url($ref), 'voucherNo' => $ref];
}

/* Bookings panel list: adds the e-ticket link and "confirmation e-mail sent" from our own records. */
function bilet_decorate_rows(array $resp): array {
  if (empty($resp['ok']) || !is_array($resp['rows'] ?? null)) return $resp;
  foreach ($resp['rows'] as &$r) {
    $ref = bilet_ref_of(['id' => $r['id'] ?? '', 'info' => $r]);
    $st = bilet_get($ref);
    if (!$st) continue;
    if (($st['status'] ?? '') === 'onayli') { $r['ticket'] = bilet_url($ref); $r['voucherNo'] = $ref; }
    if (!empty($st['mail']['confirm'])) $r['confirmedMail'] = true;
    if (!empty($st['mail']['reminder'])) $r['remindedMail'] = true;
  }
  unset($r);
  return $resp;
}

function bilet_email_of(array $st): string {
  $e = trim((string)($st['b']['email'] ?? ''));
  return preg_match('/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/u', $e) && $e !== 'yok@talep.invalid' ? $e : '';
}

function bilet_product_name(array $st, array $S, string $lang): string {
  $p = product_of((string)($st['b']['product'] ?? ''), $S);
  $n = $p['name'] ?? null;
  $s = is_array($n) ? (($n[$lang] ?? '') ?: ($n['en'] ?? '') ?: ($n['tr'] ?? '')) : '';
  return $s ?: 'Bosphorus Dinner Cruise';
}
function bilet_time(array $st, array $S, string $lang): string {
  $p = product_of((string)($st['b']['product'] ?? ''), $S);
  $w = $p['when'] ?? null; $w = is_array($w) ? (($w[$lang] ?? '') ?: ($w['en'] ?? '')) : (string)$w;
  return preg_match_all('/\b([01]?\d|2[0-3]):[0-5]\d\b/', $w, $m) ? end($m[0]) : '';
}
function bilet_dmy(string $ymd): string { return preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $ymd, $m) ? "$m[3].$m[2].$m[1]" : $ymd; }
function bilet_wa(array $S): string { return preg_replace('/\D/', '', (string)($S['whatsapp'] ?? '')); }

/* Label => value rows shown in the e-mail and on the ticket page. */
function bilet_rows(array $st, array $S, string $lang): array {
  $b = $st['b']; $T = fn($k) => bilet_t($lang, $k);
  $pl = function (int $n, string $k) use ($T) { [$one, $many] = explode('|', $T($k)); return $n . ' ' . ($n === 1 ? $one : $many); };
  $g = array_filter([(int)($b['adults'] ?? 0) ? $pl((int)$b['adults'], 'ad') : '', (int)($b['kids'] ?? 0) ? $pl((int)$b['kids'], 'kid') : '', (int)($b['babies'] ?? 0) ? $pl((int)$b['babies'], 'baby') : '']);
  $p = product_of((string)($b['product'] ?? ''), $S);
  $rows = [[$T('ref'), $st['ref']], [$T('tour'), bilet_product_name($st, $S, $lang)], [$T('date'), bilet_dmy((string)($b['date'] ?? ''))]];
  if ($t = bilet_time($st, $S, $lang)) $rows[] = [$T('time'), $t];
  $rows[] = [$T('guests'), implode(', ', $g)];
  $rows[] = [$T('table'), $T(in_array($b['table'] ?? '', IDC_TABLES, true) ? $b['table'] : 'std')];
  if (!empty($p['drinks']) && in_array($b['drinks'] ?? '', IDC_DRINKS, true)) $rows[] = [$T('drinks'), $T($b['drinks'])];
  if (!empty($b['cake'])) $rows[] = [$T('cake'), $T('yes')];
  if (!empty($b['transfer'])) {
    $rows[] = [$T('transfer'), (string)($b['area'] ?? '')];
    if (!empty($b['hotel'])) $rows[] = [$T('hotel'), (string)$b['hotel']];
    $rows[] = [$T('pickup'), !empty($st['pickup']) ? (string)$st['pickup'] : $T('puTbd')];
  }
  if (($st['totalEur'] ?? null) !== null) $rows[] = [$T('total'), '€' . rtrim(rtrim(number_format((float)$st['totalEur'], 2, '.', ''), '0'), '.')];
  if (!empty($st['paid'])) $rows[] = [$T('paid'), (string)$st['paid']];
  return $rows;
}

/* Everything the voucher (api/lib/voucher.php) needs. $kind: confirm | reminder | page */
function bilet_voucher_data(array $st, array $S, string $kind): array {
  $lang = bilet_lang($st); $b = $st['b'];
  if (!isset(VOUCHER_T[$lang])) $lang = 'en';
  $p = null; foreach ((array)($S['products'] ?? []) as $x) if (is_array($x) && ($x['id'] ?? '') === ($b['product'] ?? '')) { $p = $x; break; }
  $tm = is_array($p['times'] ?? null) ? $p['times'] : [];
  $ok = fn($t) => is_string($t) && preg_match('/^([01]?\d|2[0-3]):[0-5]\d$/', $t) ? $t : '';
  $dep = $ok($tm['departure'] ?? '') ?: bilet_time($st, $S, $lang);
  $board = $ok($tm['boarding'] ?? '') ?: ($dep ? voucher_hm($dep, -60) : '');
  $money = fn($x) => '€' . rtrim(rtrim(number_format((float)$x, 2, '.', ''), '0'), '.');
  $total = ($st['totalEur'] ?? null) !== null ? (float)$st['totalEur'] : null;
  $paidEur = 0.0; $paid = (string)($st['paid'] ?? '');
  if ($paid !== '' && preg_match('/^([\d.]+)\s*EUR/', $paid, $m)) $paidEur = (float)$m[1];
  $due = $total === null ? '' : ($paid !== '' && $paidEur === 0.0 ? '' : $money(max(0, $total - $paidEur)));
  $url = bilet_url($st['ref']);
  return ['ref' => $st['ref'], 'status' => (string)($st['status'] ?? ''), 'lang' => $lang, 'kind' => $kind,
    'name' => trim((string)($b['name'] ?? '')), 'adults' => (int)($b['adults'] ?? 0), 'kids' => (int)($b['kids'] ?? 0), 'babies' => (int)($b['babies'] ?? 0),
    'tour' => bilet_product_name($st, $S, $lang), 'date' => (string)($b['date'] ?? ''), 'departure' => $dep, 'boarding' => $board, 'back' => $ok($tm['back'] ?? ''),
    'table' => in_array($b['table'] ?? '', IDC_TABLES, true) ? $b['table'] : 'std', 'drinks' => (!empty($p['drinks']) && ($b['drinks'] ?? '') === 'alc') ? 'alc' : '',
    'cake' => !empty($b['cake']), 'note' => '', 'transfer' => !empty($b['transfer']), 'area' => (string)($b['area'] ?? ''), 'hotel' => (string)($b['hotel'] ?? ''),
    'pickup' => (string)($st['pickup'] ?? ''), 'meet' => (string)($S['address'] ?? 'Istanbul'), 'map' => '',
    'total' => $total === null ? '' : $money($total), 'paid' => $paid, 'due' => $due !== '' ? $due : '—', 'included' => [],
    'url' => $url, 'qr' => $kind === 'page' ? '/bilet.php?r=' . $st['ref'] . '&k=' . bilet_sig($st['ref']) . '&png=1' : $url . '&png=1',
    'wa' => bilet_wa($S), 'phone' => (string)($S['phone'] ?? ''), 'email' => (string)($S['email'] ?? ''), 'license' => (string)($S['license'] ?? ''),
    'logo' => ($kind === 'page' ? '' : BILET_SITE) . '/img/logo-96.png'];
}

function bilet_html(string $kind, array $st, array $S): array {
  $lang = bilet_lang($st); $T = fn($k) => bilet_t($lang, $k);
  $v = bilet_voucher_data($st, $S, $kind);
  $subj = strtr($T($kind === 'confirm' ? 'subjC' : 'subjR'), ['{tour}' => $v['tour'], '{date}' => bilet_dmy($v['date']), '{ref}' => $st['ref']]);
  $html = voucher_html($v);
  $text = strtr(voucher_t($v['lang'], $kind === 'reminder' ? 'hiR' : 'hi'), ['{name}' => $v['name']]) . "\n\n"
    . implode("\n", array_map(fn($r) => $r[0] . ': ' . $r[1], bilet_rows($st, $S, $lang))) . "\n\n"
    . voucher_t($v['lang'], 'view') . ': ' . $v['url'] . "\n\n" . ($v['wa'] ? 'WhatsApp: https://wa.me/' . $v['wa'] . "\n" : '') . "Istanbul Dinner Cruise · istanbuldinnercruise.com\n";
  return [$subj, $html, $text];
}

/* Sends one e-mail through the server's mail (signed with the domain's DKIM). Tests replace it with $GLOBALS['IDC_MAIL']. */
function bilet_mail(string $to, string $subject, string $html, string $text, string $replyTo): bool {
  if (isset($GLOBALS['IDC_MAIL'])) return (bool)($GLOBALS['IDC_MAIL'])($to, $subject, $html, $text, $replyTo);
  $from = 'info@istanbuldinnercruise.com';
  $bd = 'idc' . bin2hex(random_bytes(8));
  $h = ['MIME-Version: 1.0', 'From: =?UTF-8?B?' . base64_encode('Istanbul Dinner Cruise') . '?= <' . $from . '>',
    'Reply-To: ' . ($replyTo ?: $from), 'Content-Type: multipart/alternative; boundary="' . $bd . '"'];
  $body = "--$bd\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($text))
    . "--$bd\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($html)) . "--$bd--\r\n";
  $ok = @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, implode("\r\n", $h), '-f' . $from);
  if (!$ok) error_log('bilet mail failed to ' . $to);
  return $ok;
}

function bilet_send(string $kind, array $st, array $S): bool {
  $to = bilet_email_of($st);
  if ($to === '') return false;
  [$subj, $html, $text] = bilet_html($kind, $st, $S);
  $reply = filter_var((string)($S['email'] ?? ''), FILTER_VALIDATE_EMAIL) ? (string)$S['email'] : '';
  return bilet_mail($to, $subj, $html, $text, $reply);
}

/* Hourly from cron: from 10:00 Istanbul time, the reminder for tomorrow's confirmed bookings. Returns how many were sent. */
function bilet_reminders(?DateTimeImmutable $now = null): int {
  $now = ($now ?? new DateTimeImmutable('now'))->setTimezone(new DateTimeZone('Europe/Istanbul'));
  if ((int)$now->format('G') < BILET_REMIND_HOUR) return 0;
  $tomorrow = $now->modify('+1 day')->format('Y-m-d');
  $files = glob(private_dir() . '/biletler/IDC-*.json') ?: [];
  $S = null; $n = 0;
  foreach ($files as $f) {
    $st = read_json($f);
    if (!$st || ($st['status'] ?? '') !== 'onayli' || ($st['b']['date'] ?? '') !== $tomorrow) continue;
    $mail = empty($st['mail']['reminder']) && bilet_email_of($st) !== '';
    $wa = empty($st['wa']['reminder']) && wa_on() && wa_number((string)($st['b']['phone'] ?? '')) !== '' && empty($st['wa']['reminderTried']);
    if (!$mail && !$wa) continue;
    try { $S = $S ?? load_settings(); } catch (Throwable $e) { error_log('bilet reminders ' . $e->getMessage()); return $n; }
    if ($mail && bilet_send('reminder', $st, $S)) { $st['mail']['reminder'] = gmdate('c'); $n++; }
    if ($wa) { [$ok] = wa_voucher('reminder', $st, $S); if ($ok) { $st['wa']['reminder'] = gmdate('c'); $n++; } else $st['wa']['reminderTried'] = gmdate('c'); }
    write_json($f, $st);
  }
  return $n;
}

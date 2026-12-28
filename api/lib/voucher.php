<?php
/* The voucher: what the guest gets by e-mail once the booking is "Onaylandı", and what bilet.php shows / prints.
   One layout for both (tables + inline styles, so Gmail, Outlook and Apple Mail show it the same way).
   voucher_data() gathers everything; voucher_html() draws it. Texts per language in VOUCHER_T (English fallback). */
declare(strict_types=1);

const VOUCHER_T = [
  'en' => ['voucher' => 'Voucher', 'no' => 'Voucher no', 'ok' => 'Confirmed', 'cancelled' => 'Cancelled', 'pending' => 'Not confirmed yet',
    'hi' => 'Dear {name}, your table is booked. Please show this voucher when boarding.', 'hiR' => 'Dear {name}, see you tomorrow evening! Your voucher is below.',
    'boarding' => 'Boarding', 'departure' => 'Departure', 'back' => 'Back at the pier', 'about' => 'about {t}',
    'guest' => 'Lead guest', 'guests' => 'Guests', 'booking' => 'Your booking', 'table' => 'Table', 'drinks' => 'Drinks', 'cake' => 'Celebration cake', 'note' => 'Your note',
    'pickup' => 'Hotel pick-up', 'area' => 'Area', 'hotel' => 'Hotel', 'puTime' => 'Pick-up time', 'puTbd' => 'We will send it by WhatsApp the day before.',
    'meet' => 'Meeting point', 'meetNote' => 'We send the exact pier and a map pin by WhatsApp.', 'map' => 'Open in Maps',
    'qr' => 'Show this code at the pier, printed or on your phone.',
    'pay' => 'Payment', 'total' => 'Total', 'paid' => 'Paid by card', 'due' => 'To pay on board', 'payNote' => 'Cash (EUR, USD, TRY) or card on board.',
    'inc' => 'Included', 'know' => 'Good to know',
    'k1' => 'Please be at the pier by {t}.', 'k2' => 'Smart casual. Evenings on the water can be cool, bring a light jacket.',
    'k3' => 'Free cancellation or date change up to 24 hours before departure: just message us.', 'k4' => 'Vegetarian, vegan or gluten-free menu? Tell us before the day.',
    'help' => 'Questions or changes', 'view' => 'Open the voucher online', 'print' => 'Print or save as PDF', 'yes' => 'Yes',
    'ad' => 'adult|adults', 'kid' => 'child|children', 'baby' => 'baby|babies', 'std' => 'Standard table', 'win' => 'Window table', 'vip' => 'VIP table by the stage',
    'soft' => 'Unlimited soft drinks', 'alc' => 'Alcohol package', 'lic' => 'TÜRSAB licence', 'days' => 'Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday',
    'months' => 'January|February|March|April|May|June|July|August|September|October|November|December', 'dfmt' => '{wd}, {d} {m} {y}'],
  'tr' => ['voucher' => 'Voucher', 'no' => 'Voucher no', 'ok' => 'Onaylandı', 'cancelled' => 'İptal edildi', 'pending' => 'Henüz onaylanmadı',
    'hi' => 'Sayın {name}, masanız ayrıldı. Biniş sırasında bu voucher\'ı gösterin.', 'hiR' => 'Sayın {name}, yarın akşam görüşüyoruz! Voucher\'ınız aşağıda.',
    'boarding' => 'Biniş', 'departure' => 'Kalkış', 'back' => 'İskeleye dönüş', 'about' => 'yaklaşık {t}',
    'guest' => 'Rezervasyon sahibi', 'guests' => 'Kişi', 'booking' => 'Rezervasyonunuz', 'table' => 'Masa', 'drinks' => 'İçecek', 'cake' => 'Kutlama pastası', 'note' => 'Notunuz',
    'pickup' => 'Otelden alış', 'area' => 'Bölge', 'hotel' => 'Otel', 'puTime' => 'Alış saati', 'puTbd' => 'Bir gün önce WhatsApp\'tan bildireceğiz.',
    'meet' => 'Buluşma noktası', 'meetNote' => 'Kesin iskeleyi ve konumu WhatsApp\'tan gönderiyoruz.', 'map' => 'Haritada aç',
    'qr' => 'Bu kodu iskelede gösterin: çıktı ya da telefonunuzdan.',
    'pay' => 'Ödeme', 'total' => 'Toplam', 'paid' => 'Kartla ödenen', 'due' => 'Teknede ödenecek', 'payNote' => 'Teknede nakit (EUR, USD, TL) ya da kartla.',
    'inc' => 'Dahil olanlar', 'know' => 'Bilmeniz gerekenler',
    'k1' => 'Lütfen saat {t}\'e kadar iskelede olun.', 'k2' => 'Şık ama rahat giyinin. Deniz akşamları serin olabilir, ince bir ceket alın.',
    'k3' => 'Kalkıştan 24 saat öncesine kadar ücretsiz iptal ya da tarih değişikliği: bize yazmanız yeterli.', 'k4' => 'Vejetaryen, vegan ya da glütensiz menü mü istiyorsunuz? Turdan önce haber verin.',
    'help' => 'Soru ve değişiklikler', 'view' => 'Voucher\'ı internette açın', 'print' => 'Yazdır ya da PDF kaydet', 'yes' => 'Evet',
    'ad' => 'yetişkin|yetişkin', 'kid' => 'çocuk|çocuk', 'baby' => 'bebek|bebek', 'std' => 'Standart masa', 'win' => 'Cam kenarı masa', 'vip' => 'Sahne önü VIP masa',
    'soft' => 'Sınırsız meşrubat', 'alc' => 'Alkollü paket', 'lic' => 'TÜRSAB belge no', 'days' => 'Pazar|Pazartesi|Salı|Çarşamba|Perşembe|Cuma|Cumartesi',
    'months' => 'Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık', 'dfmt' => '{d} {m} {y}, {wd}'],
  'de' => ['voucher' => 'Voucher', 'no' => 'Voucher-Nr.', 'ok' => 'Bestätigt', 'cancelled' => 'Storniert', 'pending' => 'Noch nicht bestätigt',
    'hi' => 'Hallo {name}, Ihr Tisch ist reserviert. Bitte zeigen Sie diesen Voucher beim Einsteigen.', 'hiR' => 'Hallo {name}, bis morgen Abend! Hier ist Ihr Voucher.',
    'boarding' => 'Einstieg', 'departure' => 'Abfahrt', 'back' => 'Zurück am Anleger', 'guest' => 'Gast', 'guests' => 'Personen', 'table' => 'Tisch', 'cake' => 'Feiertorte',
    'pickup' => 'Abholung am Hotel', 'meet' => 'Treffpunkt', 'qr' => 'Zeigen Sie diesen Code am Anleger, ausgedruckt oder auf dem Handy.',
    'due' => 'An Bord zu zahlen', 'paid' => 'Mit Karte bezahlt', 'k1' => 'Bitte seien Sie bis {t} Uhr am Anleger.',
    'k3' => 'Kostenlose Stornierung oder Datumsänderung bis 24 Stunden vor Abfahrt: schreiben Sie uns einfach.', 'view' => 'Voucher online öffnen', 'print' => 'Drucken oder als PDF speichern',
    'ad' => 'Erwachsener|Erwachsene', 'kid' => 'Kind|Kinder', 'baby' => 'Baby|Babys', 'std' => 'Standardtisch', 'win' => 'Fenstertisch', 'vip' => 'VIP-Tisch an der Bühne', 'alc' => 'Alkoholpaket',
    'lic' => 'TÜRSAB-Lizenz', 'days' => 'Sonntag|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag',
    'months' => 'Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember', 'dfmt' => '{wd}, {d}. {m} {y}'],
  'ru' => ['voucher' => 'Ваучер', 'no' => 'Номер ваучера', 'ok' => 'Подтверждено', 'cancelled' => 'Отменено', 'pending' => 'Ещё не подтверждено',
    'hi' => '{name}, ваш столик забронирован. Покажите этот ваучер при посадке.', 'hiR' => '{name}, ждём вас завтра вечером! Ваш ваучер ниже.',
    'boarding' => 'Посадка', 'departure' => 'Отправление', 'back' => 'Возвращение', 'guest' => 'Гость', 'guests' => 'Гости', 'table' => 'Столик', 'cake' => 'Праздничный торт',
    'pickup' => 'Трансфер из отеля', 'meet' => 'Место встречи', 'qr' => 'Покажите этот код на причале, распечатанным или на телефоне.',
    'due' => 'Оплата на борту', 'paid' => 'Оплачено картой', 'k1' => 'Пожалуйста, будьте на причале до {t}.',
    'k3' => 'Бесплатная отмена или перенос даты за 24 часа до отправления: просто напишите нам.', 'view' => 'Открыть ваучер онлайн', 'print' => 'Распечатать или сохранить в PDF',
    'ad' => 'взрослый|взрослых', 'kid' => 'ребёнок|детей', 'baby' => 'младенец|младенцев', 'std' => 'Стандартный столик', 'win' => 'Столик у окна', 'vip' => 'VIP-столик у сцены', 'alc' => 'Алкогольный пакет',
    'lic' => 'Лицензия TÜRSAB', 'days' => 'воскресенье|понедельник|вторник|среда|четверг|пятница|суббота',
    'months' => 'января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря', 'dfmt' => '{d} {m} {y}, {wd}'],
  'es' => ['voucher' => 'Voucher', 'no' => 'N.º de voucher', 'ok' => 'Confirmada', 'cancelled' => 'Cancelada', 'pending' => 'Aún no confirmada',
    'hi' => '{name}, tu mesa está reservada. Muestra este voucher al embarcar.', 'hiR' => '{name}, ¡nos vemos mañana por la noche! Aquí tienes tu voucher.',
    'boarding' => 'Embarque', 'departure' => 'Salida', 'back' => 'Regreso al muelle', 'guest' => 'Titular', 'guests' => 'Personas', 'table' => 'Mesa', 'cake' => 'Tarta de celebración',
    'pickup' => 'Recogida en el hotel', 'meet' => 'Punto de encuentro', 'qr' => 'Muestra este código en el muelle, impreso o en el móvil.',
    'due' => 'A pagar a bordo', 'paid' => 'Pagado con tarjeta', 'k1' => 'Por favor, llega al muelle antes de las {t}.',
    'k3' => 'Cancelación o cambio de fecha gratis hasta 24 horas antes de la salida: solo escríbenos.', 'view' => 'Abrir el voucher en línea', 'print' => 'Imprimir o guardar como PDF',
    'ad' => 'adulto|adultos', 'kid' => 'niño|niños', 'baby' => 'bebé|bebés', 'std' => 'Mesa estándar', 'win' => 'Mesa junto a la ventana', 'vip' => 'Mesa VIP junto al escenario', 'alc' => 'Paquete de alcohol',
    'lic' => 'Licencia TÜRSAB', 'days' => 'domingo|lunes|martes|miércoles|jueves|viernes|sábado',
    'months' => 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre', 'dfmt' => '{wd}, {d} de {m} de {y}'],
  'ar' => ['voucher' => 'قسيمة الحجز', 'no' => 'رقم القسيمة', 'ok' => 'مؤكد', 'cancelled' => 'ملغى', 'pending' => 'لم يُؤكَّد بعد',
    'hi' => '{name}، تم حجز طاولتك. يرجى إظهار هذه القسيمة عند الصعود.', 'hiR' => '{name}، نراك مساء الغد! قسيمتك أدناه.',
    'boarding' => 'الصعود', 'departure' => 'الانطلاق', 'back' => 'العودة إلى الرصيف', 'guest' => 'صاحب الحجز', 'guests' => 'الضيوف', 'table' => 'الطاولة', 'cake' => 'كعكة احتفال',
    'pickup' => 'الاستلام من الفندق', 'meet' => 'نقطة اللقاء', 'qr' => 'أظهر هذا الرمز عند الرصيف، مطبوعًا أو على هاتفك.',
    'due' => 'يُدفع على القارب', 'paid' => 'مدفوع بالبطاقة', 'k1' => 'يرجى الحضور إلى الرصيف قبل الساعة {t}.',
    'k3' => 'إلغاء أو تغيير الموعد مجانًا حتى 24 ساعة قبل الانطلاق: راسلنا فقط.', 'view' => 'افتح القسيمة على الإنترنت', 'print' => 'اطبع أو احفظ بصيغة PDF',
    'ad' => 'بالغ|بالغين', 'kid' => 'طفل|أطفال', 'baby' => 'رضيع|رضّع', 'std' => 'طاولة عادية', 'win' => 'طاولة بجانب النافذة', 'vip' => 'طاولة VIP قرب المسرح', 'alc' => 'باقة الكحول',
    'lic' => 'ترخيص TÜRSAB', 'days' => 'الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت',
    'months' => 'يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر', 'dfmt' => '{wd}، {d} {m} {y}'],
];

function voucher_t(string $l, string $k): string { return VOUCHER_T[$l][$k] ?? VOUCHER_T['en'][$k] ?? $k; }
function voucher_e(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function voucher_date(string $ymd, string $l): string {
  if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $ymd, $m)) return $ymd;
  $w = (int)date('w', mktime(12, 0, 0, (int)$m[2], (int)$m[3], (int)$m[1]));
  return strtr(voucher_t($l, 'dfmt'), ['{wd}' => explode('|', voucher_t($l, 'days'))[$w], '{d}' => (string)(int)$m[3],
    '{m}' => explode('|', voucher_t($l, 'months'))[(int)$m[2] - 1], '{y}' => $m[1]]);
}
function voucher_hm(string $t, int $addMin): string {
  if (!preg_match('/^(\d{1,2}):(\d{2})$/', $t, $m)) return '';
  $x = ((int)$m[1] * 60 + (int)$m[2] + $addMin + 1440) % 1440;
  return sprintf('%02d:%02d', intdiv($x, 60), $x % 60);
}

/* $v: ref, status (onayli|iptal|''), lang, name, adults, kids, babies, tour, date, departure, boarding, back, table, drinks, cake, note,
   transfer, area, hotel, pickup, meet, map, total, paid, due, included[], url, qr, wa, phone, email, license, logo, kind (confirm|reminder|page)
   Ticket style: header, tour + date + times, a few key fields, a torn-off stub with the QR code, one line of contacts. */
function voucher_html(array $v): string {
  $l = $v['lang']; $T = fn($k) => voucher_t($l, $k); $e = 'voucher_e';
  $rtl = $l === 'ar'; $al = $rtl ? 'right' : 'left'; $ar = $rtl ? 'left' : 'right';
  $navy = '#0a1730'; $navy2 = '#13284c'; $gold = '#f6c04f'; $ink = '#0e1a2e'; $mute = '#5b6780'; $line = '#e3e8ef'; $paper = '#f4f1ea';
  $serif = "Marcellus,Georgia,'Times New Roman',serif"; $sans = "Figtree,'Segoe UI',Helvetica,Arial,sans-serif";
  $pl = function (int $n, string $k) use ($T) { [$a, $b] = explode('|', $T($k)); return $n . ' ' . ($n === 1 ? $a : $b); };
  $guests = implode(', ', array_filter([$v['adults'] ? $pl($v['adults'], 'ad') : '', $v['kids'] ? $pl($v['kids'], 'kid') : '', $v['babies'] ? $pl($v['babies'], 'baby') : '']));
  $st = $v['status'] === 'onayli' ? [$T('ok'), '#1d7a43', '#e3f5ea'] : ($v['status'] === 'iptal' ? [$T('cancelled'), '#a92a21', '#fbe4e2'] : [$T('pending'), '#7a5a00', '#fff4c9']);
  $cell = fn($k, $x) => '<td width="50%" style="vertical-align:top;padding:8px 10px 8px 0"><div style="font:600 11px/1.3 ' . $sans . ';letter-spacing:.09em;text-transform:uppercase;color:' . $mute . '">' . $e($k) . '</div>'
    . '<div style="font:600 15px/1.35 ' . $sans . ';color:' . $ink . ';margin-top:3px">' . $e($x) . '</div></td>';

  /* key fields, two per row */
  $extras = array_filter([$T($v['table']), $v['drinks'] === 'alc' ? $T('alc') : '', $v['cake'] ? $T('cake') : '']);
  $f = [[$T('guest'), $v['name']], [$T('guests'), $guests], [$T('table'), implode(' · ', $extras)]];
  if ($v['transfer']) $f[] = [$T('pickup'), ($v['pickup'] !== '' ? $v['pickup'] . ' · ' : '') . ($v['hotel'] !== '' ? $v['hotel'] : $v['area'])];
  else $f[] = [$T('meet'), $v['meet']];
  $f[] = [$T('due'), $v['due'] . ($v['paid'] !== '' ? ' (' . $T('paid') . ': ' . $v['paid'] . ')' : '')];
  if ($v['transfer']) $f[] = [$T('meet'), $v['meet']];
  $rows = ''; foreach (array_chunk($f, 2) as $r) $rows .= '<tr>' . $cell(...$r[0]) . (isset($r[1]) ? $cell(...$r[1]) : '<td></td>') . '</tr>';

  $times = array_values(array_filter([[$T('boarding'), $v['boarding']], [$T('departure'), $v['departure']], [$T('back'), $v['back'] ? '~' . $v['back'] : '']], fn($x) => $x[1] !== ''));
  $tiles = '';
  foreach ($times as $i => [$k, $x]) $tiles .= '<td style="padding:10px 6px;text-align:center;' . ($i ? 'border-' . $al . ':1px solid #2a4372;' : '') . '">'
    . '<div style="font:600 10px/1.3 ' . $sans . ';letter-spacing:.09em;text-transform:uppercase;color:#aebbd4">' . $e($k) . '</div><div style="font:400 22px/1.2 ' . $serif . ';color:#ffffff;margin-top:3px">' . $e($x) . '</div></td>';

  $o = '<!DOCTYPE html><html lang="' . $l . '" dir="' . ($rtl ? 'rtl' : 'ltr') . '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    . '<meta name="color-scheme" content="light only"><title>' . $e($T('voucher') . ' ' . $v['ref']) . '</title>'
    . '<style>@media print{.np{display:none!important}body,.pp{background:#fff!important}}</style></head>'
    . '<body style="margin:0;padding:0;background:' . $paper . '">'
    . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="pp" style="background:' . $paper . '"><tr><td align="center" style="padding:20px 10px">'
    . ($v['kind'] !== 'page' ? '<p style="max-width:520px;margin:0 auto 12px;font:400 15px/1.5 ' . $sans . ';color:' . $ink . ';text-align:' . $al . '">' . $e(strtr($T($v['kind'] === 'reminder' ? 'hiR' : 'hi'), ['{name}' => $v['name']])) . '</p>' : '')
    . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:18px;overflow:hidden;text-align:' . $al . ';box-shadow:0 6px 24px rgba(10,23,48,.10)">'

    /* header + tour */
    . '<tr><td style="background:' . $navy . ';padding:18px 22px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
    . '<td style="vertical-align:middle;white-space:nowrap"><img src="' . $e($v['logo']) . '" width="40" height="40" alt="" style="display:inline-block;vertical-align:middle;border-radius:50%;border:2px solid ' . $gold . '">'
    . '<span style="display:inline-block;vertical-align:middle;margin-' . $al . ':10px;font:400 17px/1.2 ' . $serif . ';color:#ffffff">Istanbul <span style="color:' . $gold . '">Dinner Cruise</span></span></td>'
    . '<td style="vertical-align:middle;text-align:' . $ar . ';font:700 11px/1 ' . $sans . ';letter-spacing:.18em;text-transform:uppercase;color:' . $gold . '">' . $e($T('voucher')) . '</td></tr></table>'
    . '<div style="font:400 23px/1.2 ' . $serif . ';color:#ffffff;margin-top:16px">' . $e($v['tour']) . '</div>'
    . '<div style="font:600 15px/1.4 ' . $sans . ';color:' . $gold . ';margin-top:4px">' . $e(voucher_date($v['date'], $l)) . '</div>'
    . ($tiles ? '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' . $navy2 . ';border-radius:10px;margin-top:14px"><tr>' . $tiles . '</tr></table>' : '')
    . '</td></tr>'

    /* fields */
    . '<tr><td style="padding:14px 22px 10px"><span style="display:inline-block;padding:4px 12px;border-radius:999px;background:' . $st[2] . ';color:' . $st[1] . ';font:700 12px/1.2 ' . $sans . '">&#10003; ' . $e($st[0]) . '</span>'
    . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px">' . $rows . '</table></td></tr>'

    /* tear line */
    . '<tr><td style="padding:0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
    . '<td width="14" style="background:' . $paper . ';border-radius:' . ($rtl ? '14px 0 0 14px' : '0 14px 14px 0') . ';height:28px;font-size:0">&nbsp;</td>'
    . '<td style="border-top:2px dashed ' . $line . ';font-size:0;height:0">&nbsp;</td>'
    . '<td width="14" style="background:' . $paper . ';border-radius:' . ($rtl ? '0 14px 14px 0' : '14px 0 0 14px') . ';height:28px;font-size:0">&nbsp;</td></tr></table></td></tr>'

    /* stub: QR + number */
    . '<tr><td style="padding:4px 22px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
    . '<td width="128" style="vertical-align:middle"><img src="' . $e($v['qr']) . '" width="120" height="120" alt="QR ' . $e($v['ref']) . '" style="display:block"></td>'
    . '<td style="vertical-align:middle;padding-' . $al . ':14px"><div style="font:600 11px/1.3 ' . $sans . ';letter-spacing:.09em;text-transform:uppercase;color:' . $mute . '">' . $e($T('no')) . '</div>'
    . '<div style="font:700 22px/1.2 ' . $sans . ';color:' . $navy . ';letter-spacing:.05em;margin-top:2px;white-space:nowrap" dir="ltr">' . $e($v['ref']) . '</div>'
    . '<div style="font:400 13px/1.45 ' . $sans . ';color:' . $mute . ';margin-top:6px">' . $e($T('qr')) . '</div></td></tr></table></td></tr>'

    /* contact strip */
    . '<tr><td style="background:' . $navy . ';padding:12px 22px;font:400 13px/1.5 ' . $sans . ';color:#d6deec">'
    . ($v['wa'] ? '<a href="https://wa.me/' . $e($v['wa']) . '" style="color:#ffffff;text-decoration:none;font-weight:600" dir="ltr">WhatsApp ' . $e($v['phone']) . '</a>' : '')
    . ($v['license'] ? '<span style="color:#8f9cb5"> &middot; ' . $e($T('lic')) . ' ' . $e($v['license']) . '</span>' : '')
    . '</td></tr></table>'

    /* under the ticket */
    . '<p style="max-width:520px;margin:12px auto 0;font:400 12px/1.5 ' . $sans . ';color:' . $mute . ';text-align:' . $al . '">' . $e(($v['boarding'] ? strtr($T('k1'), ['{t}' => $v['boarding']]) . ' ' : '') . $T('k3')) . '</p>'
    . ($v['kind'] !== 'page'
      ? '<p style="margin:16px 0 0"><a href="' . $e($v['url']) . '" style="display:inline-block;background:#c8372d;color:#ffffff;text-decoration:none;font:700 14px ' . $sans . ';padding:11px 22px;border-radius:999px">' . $e($T('view')) . '</a></p>'
      : '<p class="np" style="margin:16px 0 0"><button type="button" onclick="print()" style="background:#c8372d;color:#fff;border:0;font:700 14px ' . $sans . ';padding:11px 22px;border-radius:999px;cursor:pointer">' . $e($T('print')) . '</button></p>')
    . '</td></tr></table></body></html>';
  return $o;
}

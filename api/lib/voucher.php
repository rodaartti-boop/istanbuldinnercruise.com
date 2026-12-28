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
    'ad' => 'adult|adults', 'kid' => 'child|children', 'baby' => 'baby|babies', 'std' => 'Standard', 'win' => 'Window table', 'vip' => 'VIP table by the stage',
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
    'ad' => 'yetişkin|yetişkin', 'kid' => 'çocuk|çocuk', 'baby' => 'bebek|bebek', 'std' => 'Standart', 'win' => 'Cam kenarı masa', 'vip' => 'Sahne önü VIP masa',
    'soft' => 'Sınırsız meşrubat', 'alc' => 'Alkollü paket', 'lic' => 'TÜRSAB belge no', 'days' => 'Pazar|Pazartesi|Salı|Çarşamba|Perşembe|Cuma|Cumartesi',
    'months' => 'Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık', 'dfmt' => '{d} {m} {y}, {wd}'],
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
   transfer, area, hotel, pickup, meet, map, total, paid, due, included[], url, qr, wa, phone, email, license, logo, kind (confirm|reminder|page) */
function voucher_html(array $v): string {
  $l = $v['lang']; $T = fn($k) => voucher_t($l, $k); $e = 'voucher_e';
  $rtl = $l === 'ar'; $al = $rtl ? 'right' : 'left'; $ar = $rtl ? 'left' : 'right';
  $navy = '#0a1730'; $navy2 = '#13284c'; $gold = '#f6c04f'; $ink = '#0e1a2e'; $mute = '#5b6780'; $line = '#e3e8ef'; $paper = '#f4f1ea';
  $serif = "Marcellus,Georgia,'Times New Roman',serif"; $sans = "Figtree,'Segoe UI',Helvetica,Arial,sans-serif";
  $pl = function (int $n, string $k) use ($T) { [$a, $b] = explode('|', $T($k)); return $n . ' ' . ($n === 1 ? $a : $b); };
  $guests = implode(', ', array_filter([$v['adults'] ? $pl($v['adults'], 'ad') : '', $v['kids'] ? $pl($v['kids'], 'kid') : '', $v['babies'] ? $pl($v['babies'], 'baby') : '']));
  $st = $v['status'] === 'onayli' ? [$T('ok'), '#1d7a43', '#e3f5ea'] : ($v['status'] === 'iptal' ? [$T('cancelled'), '#a92a21', '#fbe4e2'] : [$T('pending'), '#7a5a00', '#fff4c9']);
  $lbl = fn($s) => '<div style="font:600 11px/1.3 ' . $sans . ';letter-spacing:.09em;text-transform:uppercase;color:' . $mute . '">' . $e($s) . '</div>';
  $val = fn($s, $size = 16) => '<div style="font:600 ' . $size . 'px/1.35 ' . $sans . ';color:' . $ink . ';margin-top:3px">' . $e($s) . '</div>';
  $h = fn($s) => '<div style="font:400 19px/1.2 ' . $serif . ';color:' . $navy . ';margin:0 0 12px">' . $e($s) . '</div>';
  $box = fn($inner, $bg = '#ffffff') => '<tr><td style="padding:0 28px 18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ' . $line . ';border-radius:14px;background:' . $bg . '"><tr><td style="padding:18px 20px">' . $inner . '</td></tr></table></td></tr>';
  $kv = function (array $rows) use ($lbl, $val) {
    $o = '';
    foreach ($rows as [$k, $x]) $o .= '<tr><td style="padding:6px 0">' . $lbl($k) . $val($x, 15) . '</td></tr>';
    return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' . $o . '</table>';
  };

  /* times: three tiles */
  $times = array_values(array_filter([[$T('boarding'), $v['boarding']], [$T('departure'), $v['departure']], [$T('back'), $v['back'] ? strtr($T('about'), ['{t}' => $v['back']]) : '']], fn($x) => $x[1] !== ''));
  $tiles = '';
  foreach ($times as $i => [$k, $x]) $tiles .= '<td width="' . floor(100 / max(1, count($times))) . '%" style="padding:12px 8px;text-align:center;' . ($i ? 'border-' . $al . ':1px solid #2a4372;' : '') . '">'
    . '<div style="font:600 11px/1.3 ' . $sans . ';letter-spacing:.09em;text-transform:uppercase;color:#aebbd4">' . $e($k) . '</div><div style="font:400 24px/1.2 ' . $serif . ';color:#ffffff;margin-top:4px">' . $e($x) . '</div></td>';

  /* booking details */
  $bk = [[$T('table'), $T($v['table'])]];
  if ($v['drinks']) $bk[] = [$T('drinks'), $T($v['drinks'])];
  if ($v['cake']) $bk[] = [$T('cake'), $T('yes')];
  if ($v['note'] !== '') $bk[] = [$T('note'), $v['note']];

  $o = '<!DOCTYPE html><html lang="' . $l . '" dir="' . ($rtl ? 'rtl' : 'ltr') . '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    . '<meta name="color-scheme" content="light only"><title>' . $e($T('voucher') . ' ' . $v['ref']) . '</title>'
    . '<style>@media print{.np{display:none!important}body{background:#fff!important}}@media (max-width:520px){.c2>tbody>tr>td,.c2>tr>td{display:block;width:100%!important;padding-left:0!important;padding-right:0!important;padding-bottom:14px!important}.hd td{display:block;text-align:' . $al . '!important}.hd td+td{padding-top:12px}}</style></head>'
    . '<body style="margin:0;padding:0;background:' . $paper . '">'
    . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' . $paper . '"><tr><td align="center" style="padding:24px 10px">'
    . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border-radius:18px;overflow:hidden;text-align:' . $al . '">'

    /* header */
    . '<tr><td style="background:' . $navy . ';padding:22px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="hd"><tr>'
    . '<td style="vertical-align:middle"><img src="' . $e($v['logo']) . '" width="52" height="52" alt="" style="display:inline-block;vertical-align:middle;border-radius:50%;border:2px solid ' . $gold . '">'
    . '<span style="display:inline-block;vertical-align:middle;margin-' . $al . ':12px;font:400 20px/1.2 ' . $serif . ';color:#ffffff">Istanbul <span style="color:' . $gold . '">Dinner Cruise</span></span></td>'
    . '<td style="vertical-align:middle;text-align:' . $ar . '"><div style="font:600 11px/1 ' . $sans . ';letter-spacing:.18em;text-transform:uppercase;color:' . $gold . '">' . $e($T('voucher')) . '</div>'
    . '<div style="font:700 17px/1.3 ' . $sans . ';color:#ffffff;margin-top:6px;letter-spacing:.04em;white-space:nowrap" dir="ltr">' . $e($v['ref']) . '</div></td></tr></table></td></tr>'
    . '<tr><td style="background:' . $gold . ';height:4px;line-height:4px;font-size:0">&nbsp;</td></tr>'

    /* greeting + status */
    . '<tr><td style="padding:24px 28px 8px"><span style="display:inline-block;padding:5px 14px;border-radius:999px;background:' . $st[2] . ';color:' . $st[1] . ';font:700 13px/1.2 ' . $sans . '">&#10003; ' . $e($st[0]) . '</span>'
    . '<p style="font:400 16px/1.55 ' . $sans . ';color:' . $ink . ';margin:14px 0 6px">' . $e(strtr($T($v['kind'] === 'reminder' ? 'hiR' : 'hi'), ['{name}' => $v['name']])) . '</p></td></tr>'

    /* tour, date, times */
    . '<tr><td style="padding:8px 28px 18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' . $navy . ';border-radius:14px"><tr><td style="padding:20px 20px 6px">'
    . '<div style="font:400 24px/1.2 ' . $serif . ';color:#ffffff">' . $e($v['tour']) . '</div>'
    . '<div style="font:600 16px/1.4 ' . $sans . ';color:' . $gold . ';margin-top:6px">' . $e(voucher_date($v['date'], $l)) . '</div></td></tr>'
    . ($tiles ? '<tr><td style="padding:6px 12px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' . $navy2 . ';border-radius:10px"><tr>' . $tiles . '</tr></table></td></tr>' : '')
    . '</table></td></tr>'

    /* guest | booking */
    . '<tr><td style="padding:0 28px 18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="c2"><tr>'
    . '<td width="50%" style="vertical-align:top;padding-' . $ar . ':10px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ' . $line . ';border-radius:14px"><tr><td style="padding:16px 18px">'
    . $kv([[$T('guest'), $v['name']], [$T('guests'), $guests]]) . '</td></tr></table></td>'
    . '<td width="50%" style="vertical-align:top;padding-' . $al . ':10px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ' . $line . ';border-radius:14px"><tr><td style="padding:16px 18px">'
    . $kv($bk) . '</td></tr></table></td></tr></table></td></tr>';

  if ($v['transfer']) $o .= $box($h($T('pickup')) . $kv(array_values(array_filter([[$T('area'), $v['area']], $v['hotel'] !== '' ? [$T('hotel'), $v['hotel']] : null,
    [$T('puTime'), $v['pickup'] !== '' ? $v['pickup'] : $T('puTbd')]]))));

  /* meeting point + QR */
  $o .= '<tr><td style="padding:0 28px 18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="c2"><tr>'
    . '<td style="vertical-align:top;padding-' . $ar . ':10px">' . $h($T('meet'))
    . '<div style="font:600 16px/1.4 ' . $sans . ';color:' . $ink . '">' . $e($v['meet']) . '</div>'
    . '<div style="font:400 14px/1.5 ' . $sans . ';color:' . $mute . ';margin-top:6px">' . $e($T('meetNote')) . '</div>'
    . ($v['map'] ? '<div style="margin-top:10px"><a href="' . $e($v['map']) . '" style="font:600 14px ' . $sans . ';color:#157f86">' . $e($T('map')) . ' &rsaquo;</a></div>' : '')
    . '</td><td width="190" style="vertical-align:top;text-align:center;padding-' . $al . ':10px"><table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;border:1px solid ' . $line . ';border-radius:14px"><tr><td style="padding:12px 12px 10px;text-align:center">'
    . '<img src="' . $e($v['qr']) . '" width="156" height="156" alt="QR ' . $e($v['ref']) . '" style="display:block;margin:0 auto">'
    . '<div style="font:700 13px/1.3 ' . $sans . ';color:' . $navy . ';margin-top:6px;letter-spacing:.06em" dir="ltr">' . $e($v['ref']) . '</div></td></tr></table>'
    . '<div style="font:400 12px/1.4 ' . $sans . ';color:' . $mute . ';margin-top:8px">' . $e($T('qr')) . '</div></td></tr></table></td></tr>';

  /* payment */
  $pay = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">'
    . '<tr><td style="padding:4px 0;font:400 15px ' . $sans . ';color:' . $mute . '">' . $e($T('total')) . '</td><td style="padding:4px 0;text-align:' . $ar . ';font:600 15px ' . $sans . ';color:' . $ink . '">' . $e($v['total']) . '</td></tr>'
    . ($v['paid'] !== '' ? '<tr><td style="padding:4px 0;font:400 15px ' . $sans . ';color:' . $mute . '">' . $e($T('paid')) . '</td><td style="padding:4px 0;text-align:' . $ar . ';font:600 15px ' . $sans . ';color:#1d7a43">' . $e($v['paid']) . '</td></tr>' : '')
    . '<tr><td style="padding:10px 0 4px;border-top:1px solid ' . $line . ';font:700 16px ' . $sans . ';color:' . $ink . '">' . $e($T('due')) . '</td><td style="padding:10px 0 4px;border-top:1px solid ' . $line . ';text-align:' . $ar . ';font:400 22px ' . $serif . ';color:' . $navy . '">' . $e($v['due']) . '</td></tr></table>'
    . '<div style="font:400 13px/1.5 ' . $sans . ';color:' . $mute . ';margin-top:6px">' . $e($T('payNote')) . '</div>';
  $o .= $box($h($T('pay')) . $pay, '#fbfaf6');

  /* included + good to know */
  $inc = implode('', array_map(fn($x) => '<tr><td style="padding:3px 0;font:400 14px/1.45 ' . $sans . ';color:' . $ink . '"><span style="color:' . $gold . ';font-weight:700">&#10003;</span>&nbsp; ' . $e($x) . '</td></tr>', $v['included']));
  $know = implode('', array_map(fn($x) => '<tr><td style="padding:3px 0;font:400 14px/1.45 ' . $sans . ';color:' . $ink . '"><span style="color:' . $navy . '">&bull;</span>&nbsp; ' . $e($x) . '</td></tr>',
    array_filter([$v['boarding'] ? strtr($T('k1'), ['{t}' => $v['boarding']]) : '', $T('k2'), $T('k3'), $T('k4')])));
  $o .= '<tr><td style="padding:0 28px 18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="c2"><tr>'
    . ($inc ? '<td width="45%" style="vertical-align:top;padding-' . $ar . ':10px">' . $h($T('inc')) . '<table role="presentation" cellpadding="0" cellspacing="0">' . $inc . '</table></td>' : '')
    . '<td style="vertical-align:top;padding-' . $al . ':10px">' . $h($T('know')) . '<table role="presentation" cellpadding="0" cellspacing="0">' . $know . '</table></td></tr></table></td></tr>';

  /* buttons (e-mail) */
  if ($v['kind'] !== 'page') $o .= '<tr><td style="padding:4px 28px 22px;text-align:center"><a href="' . $e($v['url']) . '" style="display:inline-block;background:#c8372d;color:#ffffff;text-decoration:none;font:700 15px ' . $sans . ';padding:13px 26px;border-radius:999px">' . $e($T('view')) . '</a></td></tr>';
  else $o .= '<tr class="np"><td style="padding:4px 28px 22px;text-align:center"><button type="button" onclick="print()" style="background:#c8372d;color:#fff;border:0;font:700 15px ' . $sans . ';padding:13px 26px;border-radius:999px;cursor:pointer">' . $e($T('print')) . '</button></td></tr>';

  /* contact footer */
  $o .= '<tr><td style="background:' . $navy . ';padding:20px 28px;color:#d6deec;font:400 14px/1.6 ' . $sans . '">'
    . '<div style="font:600 11px/1.3 ' . $sans . ';letter-spacing:.09em;text-transform:uppercase;color:' . $gold . ';margin-bottom:6px">' . $e($T('help')) . '</div>'
    . ($v['wa'] ? '<a href="https://wa.me/' . $e($v['wa']) . '" style="color:#ffffff;text-decoration:none;font-weight:600" dir="ltr">WhatsApp ' . $e($v['phone']) . '</a><br>' : '')
    . ($v['email'] ? '<a href="mailto:' . $e($v['email']) . '" style="color:#d6deec;text-decoration:none">' . $e($v['email']) . '</a> &middot; ' : '')
    . '<a href="https://www.istanbuldinnercruise.com/" style="color:#d6deec;text-decoration:none">istanbuldinnercruise.com</a>'
    . ($v['license'] ? '<div style="color:#8f9cb5;font-size:12px;margin-top:8px">' . $e($T('lic')) . ' ' . $e($v['license']) . '</div>' : '')
    . '</td></tr></table></td></tr></table></body></html>';
  return $o;
}

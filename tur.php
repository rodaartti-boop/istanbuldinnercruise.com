<?php
/* Tour pages, built from data/products.json (edited in the admin panel, "Ürünler").
   Addresses (see .htaccess):
     /tours/                  list of tours (EN)      /tr/turlar/  /de/tours/  /ru/tours/  /es/tours/  /ar/tours/
     /tours/<slug>/           one tour (EN)           /tr/turlar/<slug>/  /de/tours/<slug>/ ...
     /sitemap-tours.xml       sitemap of these pages (listed in robots.txt)
   A product whose "links" field has an address for a language (for example the New Year's pages)
   uses that address in that language; its page here then redirects there. */
declare(strict_types=1);
ini_set('display_errors', '0');

const SITE = 'https://www.istanbuldinnercruise.com';
const LANGS = ['en', 'tr', 'de', 'ru', 'es', 'ar'];
const LOCALES = ['en' => 'en_GB', 'tr' => 'tr_TR', 'de' => 'de_DE', 'ru' => 'ru_RU', 'es' => 'es_ES', 'ar' => 'ar_AR'];

$U = [
 'en' => ['home' => 'Home', 'tours' => 'Tours', 'h1' => 'Our Bosphorus Cruises', 'lead' => 'Choose your evening on the Bosphorus. Each tour has its own page with prices, what is included and photos.', 'book' => 'Book now', 'ask' => 'Ask on WhatsApp', 'navwa' => 'Book on WhatsApp', 'pp' => 'per person', 'from' => 'from', 'prices' => 'Prices', 'adult' => 'Adult', 'child' => 'Child (4–11)', 'baby' => 'Baby (0–3)', 'free' => 'Free', 'inc' => "What's included", 'extras' => 'Optional extras', 'drinks' => 'Alcoholic drinks package', 'transfer' => 'Hotel transfer', 'window' => 'Window table', 'vip' => 'VIP table', 'pa' => 'per adult', 'pb' => 'per booking', 'photos' => 'Photos', 'other' => 'Other tours', 'details' => 'See details →', 'passed' => 'This date has passed. Please see our other tours below.', 'daily' => 'Every day', 'payoff' => 'No prepayment: you pay on board.', 'payon' => 'Pay on board, or secure your table online with a card deposit.', 'nf' => 'This tour was not found.', 'wamsg' => 'Hello, I would like to book: {t}. Date: Guests: ', 'about' => 'About this tour'],
 'tr' => ['home' => 'Ana sayfa', 'tours' => 'Turlar', 'h1' => 'Boğaz Turlarımız', 'lead' => 'Boğaz\'da akşamınızı seçin. Her turun fiyatları, dahil olanları ve fotoğraflarıyla kendi sayfası var.', 'book' => 'Rezervasyon yap', 'ask' => 'WhatsApp\'tan sor', 'navwa' => 'WhatsApp ile rezervasyon', 'pp' => 'kişi başı', 'from' => 'kişi başı', 'prices' => 'Fiyatlar', 'adult' => 'Yetişkin', 'child' => 'Çocuk (4–11 yaş)', 'baby' => 'Bebek (0–3 yaş)', 'free' => 'Ücretsiz', 'inc' => 'Dahil olanlar', 'extras' => 'İsteğe bağlı ekstralar', 'drinks' => 'Alkollü içecek paketi', 'transfer' => 'Otel transferi', 'window' => 'Cam kenarı masa', 'vip' => 'VIP masa', 'pa' => 'yetişkin başı', 'pb' => 'rezervasyon başı', 'photos' => 'Fotoğraflar', 'other' => 'Diğer turlar', 'details' => 'Detayları gör →', 'passed' => 'Bu tarih geçti. Diğer turlarımıza aşağıdan bakabilirsiniz.', 'daily' => 'Her gün', 'payoff' => 'Ön ödeme yok: ücreti teknede ödersiniz.', 'payon' => 'Teknede ödeyebilir ya da masanızı kartla kapora ödeyerek ayırtabilirsiniz.', 'nf' => 'Bu tur bulunamadı.', 'wamsg' => 'Merhaba, rezervasyon yapmak istiyorum: {t}. Tarih: Kişi sayısı: ', 'about' => 'Tur hakkında'],
 'de' => ['home' => 'Startseite', 'tours' => 'Touren', 'h1' => 'Unsere Bosporus-Touren', 'lead' => 'Wählen Sie Ihren Abend auf dem Bosporus. Jede Tour hat eine eigene Seite mit Preisen, Leistungen und Fotos.', 'book' => 'Jetzt buchen', 'ask' => 'Per WhatsApp fragen', 'navwa' => 'Über WhatsApp buchen', 'pp' => 'pro Person', 'from' => 'ab', 'prices' => 'Preise', 'adult' => 'Erwachsene', 'child' => 'Kind (4–11)', 'baby' => 'Baby (0–3)', 'free' => 'Kostenlos', 'inc' => 'Inklusive', 'extras' => 'Optionale Extras', 'drinks' => 'Alkoholisches Getränkepaket', 'transfer' => 'Hoteltransfer', 'window' => 'Fenstertisch', 'vip' => 'VIP-Tisch', 'pa' => 'pro Erwachsenem', 'pb' => 'pro Buchung', 'photos' => 'Fotos', 'other' => 'Weitere Touren', 'details' => 'Details ansehen →', 'passed' => 'Dieser Termin ist vorbei. Unten finden Sie unsere weiteren Touren.', 'daily' => 'Täglich', 'payoff' => 'Keine Vorauszahlung: Sie zahlen an Bord.', 'payon' => 'Zahlen Sie an Bord oder sichern Sie Ihren Tisch online mit einer Kartenanzahlung.', 'nf' => 'Diese Tour wurde nicht gefunden.', 'wamsg' => 'Hallo, ich möchte buchen: {t}. Datum: Personen: ', 'about' => 'Über diese Tour'],
 'ru' => ['home' => 'Главная', 'tours' => 'Туры', 'h1' => 'Наши круизы по Босфору', 'lead' => 'Выберите свой вечер на Босфоре. У каждого тура своя страница с ценами, тем, что включено, и фотографиями.', 'book' => 'Забронировать', 'ask' => 'Спросить в WhatsApp', 'navwa' => 'Бронь в WhatsApp', 'pp' => 'за человека', 'from' => 'от', 'prices' => 'Цены', 'adult' => 'Взрослый', 'child' => 'Ребёнок (4–11)', 'baby' => 'Малыш (0–3)', 'free' => 'Бесплатно', 'inc' => 'Что включено', 'extras' => 'Дополнительно', 'drinks' => 'Алкогольный пакет', 'transfer' => 'Трансфер из отеля', 'window' => 'Столик у окна', 'vip' => 'VIP-столик', 'pa' => 'за взрослого', 'pb' => 'за бронь', 'photos' => 'Фото', 'other' => 'Другие туры', 'details' => 'Подробнее →', 'passed' => 'Эта дата уже прошла. Другие туры смотрите ниже.', 'daily' => 'Ежедневно', 'payoff' => 'Без предоплаты: вы платите на борту.', 'payon' => 'Оплатите на борту или забронируйте столик онлайн с депозитом по карте.', 'nf' => 'Тур не найден.', 'wamsg' => 'Здравствуйте, хочу забронировать: {t}. Дата: Гостей: ', 'about' => 'О туре'],
 'es' => ['home' => 'Inicio', 'tours' => 'Tours', 'h1' => 'Nuestros cruceros por el Bósforo', 'lead' => 'Elija su noche en el Bósforo. Cada tour tiene su propia página con precios, qué incluye y fotos.', 'book' => 'Reservar ahora', 'ask' => 'Preguntar por WhatsApp', 'navwa' => 'Reservar por WhatsApp', 'pp' => 'por persona', 'from' => 'desde', 'prices' => 'Precios', 'adult' => 'Adulto', 'child' => 'Niño (4–11)', 'baby' => 'Bebé (0–3)', 'free' => 'Gratis', 'inc' => 'Qué incluye', 'extras' => 'Extras opcionales', 'drinks' => 'Paquete de bebidas alcohólicas', 'transfer' => 'Traslado al hotel', 'window' => 'Mesa junto a la ventana', 'vip' => 'Mesa VIP', 'pa' => 'por adulto', 'pb' => 'por reserva', 'photos' => 'Fotos', 'other' => 'Otros tours', 'details' => 'Ver detalles →', 'passed' => 'Esta fecha ya pasó. Consulte nuestros otros tours abajo.', 'daily' => 'Todos los días', 'payoff' => 'Sin pago por adelantado: paga a bordo.', 'payon' => 'Pague a bordo o asegure su mesa online con un depósito con tarjeta.', 'nf' => 'No se encontró este tour.', 'wamsg' => 'Hola, quiero reservar: {t}. Fecha: Personas: ', 'about' => 'Sobre este tour'],
 'ar' => ['home' => 'الرئيسية', 'tours' => 'الجولات', 'h1' => 'رحلاتنا في البوسفور', 'lead' => 'اختر أمسيتك على البوسفور. لكل جولة صفحتها الخاصة بالأسعار وما تشمله والصور.', 'book' => 'احجز الآن', 'ask' => 'اسأل عبر واتساب', 'navwa' => 'احجز عبر واتساب', 'pp' => 'للشخص', 'from' => 'من', 'prices' => 'الأسعار', 'adult' => 'بالغ', 'child' => 'طفل (4–11)', 'baby' => 'رضيع (0–3)', 'free' => 'مجاناً', 'inc' => 'ما تشمله الجولة', 'extras' => 'إضافات اختيارية', 'drinks' => 'باقة المشروبات الكحولية', 'transfer' => 'النقل من الفندق', 'window' => 'طاولة بجانب النافذة', 'vip' => 'طاولة VIP', 'pa' => 'لكل بالغ', 'pb' => 'لكل حجز', 'photos' => 'الصور', 'other' => 'جولات أخرى', 'details' => 'عرض التفاصيل ←', 'passed' => 'انتهى هذا الموعد. اطلع على جولاتنا الأخرى أدناه.', 'daily' => 'يومياً', 'payoff' => 'لا دفع مسبق: تدفع على متن القارب.', 'payon' => 'ادفع على متن القارب أو احجز طاولتك عبر الإنترنت بعربون بالبطاقة.', 'nf' => 'لم يتم العثور على هذه الجولة.', 'wamsg' => 'مرحباً، أود حجز: {t}. التاريخ: عدد الأشخاص: ', 'about' => 'عن هذه الجولة'],
];

/* SEO: list page title (differs from the H1) and intro text below the cards. */
$U['en'] += ['ltitle' => 'Bosphorus Cruise Tours in Istanbul: Prices and Dates', 'introh' => 'How our Bosphorus cruises work', 'intro' => ['Every evening our boat leaves from Kabataş or Eminönü pier in the heart of Istanbul. Boarding starts at 20:00 and the cruise runs from 21:00 to 23:45, past Dolmabahçe Palace, the Ortaköy Mosque and the lit-up Bosphorus Bridge up to Rumeli Fortress and back.', 'Dinner is served at your table while a live Turkish night show plays on stage: a whirling dervish, Anatolian folk dances and a belly dancer, followed by a DJ. Children aged 4–11 pay a reduced price and ages 0–3 are free. Hotel pick-up from central districts can be added for €5 per person.', 'Our 38-metre boat has two decks and a heated, closed dining room, so the cruise runs in winter too. We are licensed by TÜRSAB (no. 14210) and have welcomed more than 18,000 guests since 2019. Pick a tour above to see its prices, what is included and how to book on WhatsApp.']];
$U['tr'] += ['ltitle' => 'İstanbul Boğaz Turları: Yemekli Tekne Turu Fiyatları', 'introh' => 'Boğaz turlarımız nasıl işliyor?', 'intro' => ['Teknemiz her akşam İstanbul\'un merkezindeki Kabataş veya Eminönü iskelesinden kalkar. Biniş 20:00\'de başlar, tur 21:00 ile 23:45 arasında Dolmabahçe Sarayı, Ortaköy Camii ve ışıklı Boğaz Köprüsü\'nün önünden Rumeli Hisarı\'na kadar gidip döner.', 'Yemek masanıza servis edilirken sahnede canlı Türk gecesi gösterisi var: semazen, Anadolu halk dansları ve oryantal, ardından DJ. 4–11 yaş çocuklar indirimli, 0–3 yaş ücretsizdir. Merkezi semtlerden otel transferi kişi başı 5 € karşılığında eklenebilir.', '38 metrelik iki katlı teknemizin kapalı ve ısıtmalı bir salonu var, bu yüzden tur kışın da yapılır. TÜRSAB belgeliyiz (belge no. 14210) ve 2019\'dan beri 18.000\'den fazla misafir ağırladık. Fiyatları, dahil olanları ve WhatsApp\'tan rezervasyonu görmek için yukarıdan bir tur seçin.']];
$U['de'] += ['ltitle' => 'Bosporus-Touren in Istanbul: Preise und Termine', 'introh' => 'So laufen unsere Bosporus-Touren ab', 'intro' => ['Unser Boot legt jeden Abend am Anleger Kabataş oder Eminönü im Zentrum Istanbuls ab. Der Einstieg beginnt um 20:00 Uhr, die Fahrt dauert von 21:00 bis 23:45 Uhr: vorbei am Dolmabahçe-Palast, der Ortaköy-Moschee und der beleuchteten Bosporusbrücke bis zur Festung Rumeli Hisarı und zurück.', 'Das Abendessen wird am Tisch serviert, während auf der Bühne die türkische Nacht läuft: tanzender Derwisch, anatolische Volkstänze und Bauchtanz, danach legt ein DJ auf. Kinder von 4 bis 11 Jahren zahlen weniger, Kinder bis 3 Jahre fahren kostenlos. Ein Hoteltransfer aus den zentralen Stadtteilen kostet 5 € pro Person.', 'Unser 38 Meter langes Boot hat zwei Decks und einen geschlossenen, beheizten Speisesaal, daher fahren wir auch im Winter. Wir sind bei TÜRSAB lizenziert (Nr. 14210) und haben seit 2019 mehr als 18.000 Gäste begrüßt. Wählen Sie oben eine Tour, um Preise, Leistungen und die Buchung per WhatsApp zu sehen.']];
$U['ru'] += ['ltitle' => 'Туры по Босфору в Стамбуле: цены и даты', 'introh' => 'Как проходят наши круизы по Босфору', 'intro' => ['Каждый вечер наш теплоход отправляется от причала Кабаташ или Эминёню в центре Стамбула. Посадка начинается в 20:00, круиз идёт с 21:00 до 23:45: мимо дворца Долмабахче, мечети Ортакёй и подсвеченного Босфорского моста до крепости Румелихисар и обратно.', 'Ужин подают за столик, а на сцене идёт живое шоу «Турецкая ночь»: кружащийся дервиш, анатолийские народные танцы и танец живота, затем DJ. Дети 4–11 лет платят меньше, дети до 3 лет бесплатно. Трансфер из отеля в центральных районах можно добавить за 5 € с человека.', 'Наш 38-метровый теплоход имеет две палубы и закрытый отапливаемый зал, поэтому круизы проходят и зимой. У нас есть лицензия TÜRSAB (№ 14210), и с 2019 года мы приняли более 18 000 гостей. Выберите тур выше, чтобы увидеть цены, что включено и как забронировать через WhatsApp.']];
$U['es'] += ['ltitle' => 'Tours por el Bósforo en Estambul: precios y fechas', 'introh' => 'Cómo son nuestros cruceros por el Bósforo', 'intro' => ['Cada noche nuestro barco sale del muelle de Kabataş o de Eminönü, en el centro de Estambul. El embarque empieza a las 20:00 y el crucero va de 21:00 a 23:45: pasa por el Palacio de Dolmabahçe, la Mezquita de Ortaköy y el puente del Bósforo iluminado hasta la Fortaleza de Rumeli y vuelve.', 'La cena se sirve en su mesa mientras en el escenario hay una noche turca en directo: derviche giróvago, danzas folclóricas de Anatolia y danza del vientre, y después un DJ. Los niños de 4 a 11 años pagan menos y los de 0 a 3 no pagan. Puede añadir el traslado desde hoteles del centro por 5 € por persona.', 'Nuestro barco de 38 metros tiene dos cubiertas y un salón cerrado y con calefacción, así que el crucero también sale en invierno. Tenemos licencia TÜRSAB (n.º 14210) y desde 2019 hemos recibido a más de 18.000 pasajeros. Elija un tour arriba para ver precios, qué incluye y cómo reservar por WhatsApp.']];
$U['ar'] += ['ltitle' => 'جولات البوسفور في إسطنبول: الأسعار والمواعيد', 'introh' => 'كيف تسير رحلاتنا في البوسفور', 'intro' => ['ينطلق قاربنا كل مساء من رصيف كاباتاش أو أمين أونو في قلب إسطنبول. يبدأ الصعود في الساعة 20:00 وتستمر الرحلة من 21:00 حتى 23:45، مروراً بقصر دولمة بهجة وجامع أورتاكوي وجسر البوسفور المضاء حتى قلعة روملي حصار ثم العودة.', 'يُقدَّم العشاء على طاولتك بينما يُعرض على المسرح عرض الليلة التركية الحي: رقصة الدراويش والرقصات الشعبية الأناضولية والرقص الشرقي، ثم دي جي. يدفع الأطفال من 4 إلى 11 سنة سعراً مخفضاً، والأطفال حتى 3 سنوات مجاناً. يمكن إضافة النقل من الفنادق في الأحياء المركزية مقابل 5 يورو للشخص.', 'يبلغ طول قاربنا 38 متراً وله طابقان وصالة طعام مغلقة ومدفأة، لذا تعمل الرحلة في الشتاء أيضاً. نحن مرخصون من TÜRSAB (رقم 14210) واستقبلنا أكثر من 18,000 ضيف منذ 2019. اختر جولة من الأعلى لترى الأسعار وما تشمله وطريقة الحجز عبر واتساب.']];

function jread(string $f): array { $d = is_file($f) ? json_decode((string)file_get_contents($f), true) : null; return is_array($d) ? $d : []; }
function h($s): string { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function tx($o, string $l): string { if (is_string($o)) return $o; if (!is_array($o)) return ''; foreach ([$l, 'en', 'tr'] as $k) if (!empty($o[$k]) && is_string($o[$k])) return trim($o[$k]); return ''; }
function txOnly($o, string $l): string { return is_array($o) && isset($o[$l]) && is_string($o[$l]) ? trim($o[$l]) : ''; }
function home(string $l): string { return $l === 'en' ? '/' : '/' . $l; }
function base(string $l): string { return $l === 'en' ? '/tours/' : ($l === 'tr' ? '/tr/turlar/' : "/$l/tours/"); }
function slug(array $p): string { $s = strtolower(trim((string)($p['slug'] ?? ''))); return preg_match('/^[a-z0-9-]{1,60}$/', $s) ? $s : (string)$p['id']; }
function link_override(array $p, string $l): string { $u = txOnly($p['links'] ?? null, $l); return preg_match('#^/[^/\s]#', $u) ? $u : ''; }
function purl(array $p, string $l): string { return link_override($p, $l) ?: base($l) . slug($p) . '/'; }
function eur($n): string { $n = (float)$n; return '€' . (floor($n) == $n ? number_format($n, 0, '.', ',') : number_format($n, 2, '.', ',')); }
function img_abs(string $p): string { return preg_match('#^https?://#', $p) ? $p : SITE . '/' . ltrim($p, '/'); }
function istanbul_today(): string { return (new DateTime('now', new DateTimeZone('Europe/Istanbul')))->format('Y-m-d'); }
function passed(array $p): bool { return ($p['type'] ?? '') === 'date' && !empty($p['date']) && $p['date'] < istanbul_today(); }
function fmt_date(string $d, string $l): string {
  if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $d, $m)) return $d;
  $mo = ['en' => ['January','February','March','April','May','June','July','August','September','October','November','December'], 'tr' => ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'], 'de' => ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'], 'ru' => ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'], 'es' => ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'], 'ar' => ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']][$l];
  $day = (int)$m[3]; $mon = $mo[(int)$m[2] - 1];
  return $l === 'en' ? "$day $mon {$m[1]}" : ($l === 'es' ? "$day de $mon de {$m[1]}" : ($l === 'de' ? "$day. $mon {$m[1]}" : "$day $mon {$m[1]}"));
}
/* Panel text -> HTML: blank line = new paragraph, "## " = heading, "- " = bullet. */
function rich(string $t): string {
  $out = ''; $list = false;
  foreach (preg_split('/\R/', trim($t)) as $line) {
    $s = trim($line);
    if (preg_match('/^[-•*]\s+(.*)$/u', $s, $m)) { if (!$list) { $out .= '<ul class="check">'; $list = true; } $out .= '<li>' . h($m[1]) . '</li>'; continue; }
    if ($list) { $out .= '</ul>'; $list = false; }
    if ($s === '') continue;
    if (preg_match('/^#{2,3}\s+(.*)$/u', $s, $m)) { $out .= '<h2>' . h($m[1]) . '</h2>'; continue; }
    $out .= '<p>' . h($s) . '</p>';
  }
  return $out . ($list ? '</ul>' : '');
}

$root = __DIR__;
$S = jread("$root/data/settings.json");
$PDATA = jread("$root/data/products.json");
$ALL = array_values(array_filter($PDATA['products'] ?? [], fn($p) => is_array($p) && !empty($p['id'])));
$PRODS = array_values(array_filter($ALL, fn($p) => ($p['active'] ?? true) !== false));
$MENU = jread("$root/data/menu.json")['items'] ?? null;
$pay = !empty($S['payment']['enabled']);

$l = in_array($_GET['l'] ?? '', LANGS, true) ? $_GET['l'] : 'en';
$want = strtolower((string)($_GET['p'] ?? ''));
$mode = isset($_GET['sitemap']) ? 'sitemap' : ($want === '' ? 'list' : 'tour');
header('Cache-Control: no-cache');

/* ---------- sitemap ---------- */
if ($mode === 'sitemap') {
  header('Content-Type: application/xml; charset=utf-8');
  $today = istanbul_today();
  $lm = max(@filemtime("$root/data/products.json") ?: 0, @filemtime(__FILE__) ?: 0);
  $mod = date('Y-m-d', $lm ?: time());
  $sets = [array_combine(LANGS, array_map('base', LANGS))];
  foreach ($PRODS as $p) if (!passed($p)) $sets[] = array_combine(LANGS, array_map(fn($x) => purl($p, $x), LANGS));
  echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' . "\n";
  $seen = [];
  foreach ($sets as $set) {
    foreach ($set as $x => $u) {
      if (!str_starts_with($u, base($x)) || isset($seen[$u])) continue;   // own pages only (overrides already have their own sitemap entry)
      $seen[$u] = 1;
      echo "  <url>\n    <loc>" . h(SITE . $u) . "</loc>\n    <lastmod>$mod</lastmod>\n";
      foreach ($set as $y => $v) echo '    <xhtml:link rel="alternate" hreflang="' . $y . '" href="' . h(SITE . $v) . '"/>' . "\n";
      echo '    <xhtml:link rel="alternate" hreflang="x-default" href="' . h(SITE . $set['en']) . '"/>' . "\n  </url>\n";
    }
  }
  echo "</urlset>\n";
  exit;
}

$T = $U[$l];
$p = null;
if ($mode === 'tour') {
  foreach ($PRODS as $x) if (slug($x) === $want) { $p = $x; break; }
  if (!$p) foreach ($PRODS as $x) if ($x['id'] === $want) { $p = $x; break; }
  if ($p && (slug($p) !== $want || link_override($p, $l))) { header('Location: ' . SITE . purl($p, $l), true, 301); exit; }
  if (!$p) { http_response_code(404); $mode = 'nf'; }
}

/* ---------- shared pieces ---------- */
function menu_html(?array $items, string $l, array $T): string {
  if (!$items) $items = [['label' => ['en' => 'The cruise', 'tr' => 'Tur'], 'url' => '#cruise'], ['label' => ['en' => 'Tours', 'tr' => 'Turlar'], 'url' => '/tours/', 'urls' => ['tr' => '/tr/turlar/', 'de' => '/de/tours/', 'ru' => '/ru/tours/', 'es' => '/es/tours/', 'ar' => '/ar/tours/']], ['label' => 'Blog', 'url' => '/blog/', 'urls' => ['tr' => '/blog/tr/', 'de' => '/blog/de/', 'ru' => '/blog/ru/', 'es' => '/blog/es/', 'ar' => '/blog/ar/']]];
  $out = '<a href="' . h(home($l)) . '">' . h($T['home']) . '</a>';
  $s = $GLOBALS['S'] ?? []; $hasRv = !empty($s['reviews']) || array_filter((array)($s['reviewLinks'] ?? [])) || array_filter(array_map(fn($x) => $x['rating'] ?? 0, (array)($s['reviewScores'] ?? [])));
  foreach ($items as $it) {
    if (!is_array($it) || (($it['active'] ?? true) === false)) continue;
    $label = tx($it['label'] ?? '', $l); $u = txOnly($it['urls'] ?? null, $l) ?: trim((string)($it['url'] ?? ''));
    if ($label === '' || $u === '') continue;
    if ($u === '#reviews' && !$hasRv) continue;   // the home page hides an empty reviews section
    if ($u[0] === '#') $u = home($l) . $u;
    if (!preg_match('#^(/|https?://|mailto:|tel:)#', $u)) continue;
    $cur = rtrim($u, '/') === rtrim(strtok($_SERVER['REQUEST_URI'] ?? '', '?'), '/') || ($u === base($l) && str_starts_with($_SERVER['REQUEST_URI'] ?? '', base($l)));
    $out .= '<a href="' . h($u) . '"' . ($cur ? ' aria-current="page"' : '') . (!empty($it['newTab']) ? ' target="_blank" rel="noopener"' : '') . '>' . h($label) . '</a>';
  }
  return $out;
}
function wa_link(array $S, string $msg): string { return 'https://wa.me/' . preg_replace('/\D/', '', (string)($S['whatsapp'] ?? '905414885188')) . '?text=' . rawurlencode($msg); }
function card(array $p, string $l, array $T): string {
  $ph = $p['photos'][0]['image'] ?? 'img/hero.jpg';
  $chips = array_filter([tx($p['badge'] ?? '', $l), tx($p['when'] ?? '', $l) ?: (($p['type'] ?? '') === 'date' ? fmt_date((string)$p['date'], $l) : '')]);
  return '<a href="' . h(purl($p, $l)) . '"><img src="/' . h(ltrim($ph, '/')) . '" alt="' . h(tx($p['name'], $l)) . '" loading="lazy" width="640" height="360"><div>'
    . ($chips ? '<p class="chips">' . implode('', array_map(fn($c) => '<span>' . h($c) . '</span>', $chips)) . '</p>' : '')
    . '<h3>' . h(tx($p['name'], $l)) . '</h3><p>' . h(tx($p['description'] ?? '', $l)) . '</p>'
    . '<p class="pr">' . h($T['from']) . ' <b>' . eur($p['prices']['adult'] ?? 0) . '</b> ' . ($T['from'] === $T['pp'] ? '' : h($T['pp'])) . '</p><span class="more">' . h($T['details']) . '</span></div></a>';
}

/* ---------- page data ---------- */
$self = $mode === 'tour' ? purl($p, $l) : base($l);
if ($mode === 'tour') {
  $name = tx($p['name'], $l);
  $title = txOnly($p['seo']['title'] ?? null, $l) ?: $name . ' | Istanbul Dinner Cruise';
  $desc = txOnly($p['seo']['description'] ?? null, $l) ?: tx($p['description'] ?? '', $l);
  $img = $p['photos'][0]['image'] ?? 'img/hero.jpg';
  $alts = array_combine(LANGS, array_map(fn($x) => purl($p, $x), LANGS));
  $robots = passed($p) ? 'noindex, follow' : 'index, follow, max-image-preview:large';
} elseif ($mode === 'list') {
  $title = txOnly($PDATA['listSeo']['title'] ?? null, $l) ?: $T['ltitle'];   // panel: Ürünler → Tur listesi sayfası
  $desc = txOnly($PDATA['listSeo']['description'] ?? null, $l) ?: $T['lead'];
  $img = 'img/hero.jpg';
  $alts = array_combine(LANGS, array_map('base', LANGS));
  $robots = $PRODS ? 'index, follow, max-image-preview:large' : 'noindex, follow';
} else {
  $title = $T['nf'] . ' | Istanbul Dinner Cruise'; $desc = ''; $img = 'img/hero.jpg'; $alts = []; $robots = 'noindex, follow';
}
if (mb_strlen($desc) > 160) $desc = rtrim(mb_substr($desc, 0, 157)) . '…';

/* structured data */
$org = ['@id' => SITE . '/#org'];
$graph = [];
$crumbs = [['@type' => 'ListItem', 'position' => 1, 'name' => $T['home'], 'item' => SITE . home($l)], ['@type' => 'ListItem', 'position' => 2, 'name' => $T['tours'], 'item' => SITE . base($l)]];
if ($mode === 'tour') {
  $crumbs[] = ['@type' => 'ListItem', 'position' => 3, 'name' => $name, 'item' => SITE . $self];
  $offer = ['@type' => 'Offer', 'price' => (string)(float)($p['prices']['adult'] ?? 0), 'priceCurrency' => 'EUR', 'availability' => passed($p) ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock', 'url' => SITE . $self, 'seller' => $org];
  $images = array_values(array_map(fn($x) => img_abs((string)$x['image']), array_filter($p['photos'] ?? [], fn($x) => !empty($x['image']))));
  if (!$images) $images = [SITE . '/img/hero.jpg'];
  if (($p['type'] ?? '') === 'date' && !empty($p['date'])) {
    $graph[] = ['@type' => 'Event', '@id' => SITE . $self . '#event', 'name' => $name, 'description' => $desc, 'startDate' => $p['date'], 'eventStatus' => 'https://schema.org/EventScheduled', 'eventAttendanceMode' => 'https://schema.org/OfflineEventAttendanceMode', 'image' => $images, 'inLanguage' => $l,
      'location' => ['@type' => 'Place', 'name' => 'Bosphorus, Istanbul', 'address' => ['@type' => 'PostalAddress', 'addressLocality' => 'Istanbul', 'addressCountry' => 'TR']], 'organizer' => $org, 'offers' => $offer];
  } else {
    $graph[] = ['@type' => 'TouristTrip', '@id' => SITE . $self . '#trip', 'name' => $name, 'description' => $desc, 'image' => $images, 'inLanguage' => $l, 'touristType' => 'Sightseeing', 'provider' => $org, 'offers' => $offer];
  }
} elseif ($mode === 'list') {
  $graph[] = ['@type' => 'ItemList', 'itemListElement' => array_map(fn($x, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'url' => SITE . purl($x, $l), 'name' => tx($x['name'], $l)], $PRODS, array_keys($PRODS))];
}
if ($mode !== 'nf') $graph[] = ['@type' => 'BreadcrumbList', 'itemListElement' => $crumbs];

$others = $mode === 'tour' ? array_values(array_filter($PRODS, fn($x) => $x['id'] !== $p['id'] && !passed($x))) : array_values(array_filter($PRODS, fn($x) => !passed($x)));
$waText = str_replace('{t}', $mode === 'tour' ? $name : $T['tours'], $T['wamsg']);
$bookUrl = $mode === 'tour' ? home($l) . '?book=' . rawurlencode($p['id']) : home($l) . '#cruise';
?>
<!DOCTYPE html>
<html lang="<?= $l ?>"<?= $l === 'ar' ? ' dir="rtl"' : '' ?>>
<head><meta charset="utf-8">

<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= h($title) ?></title>
<?php if ($desc !== ''): ?><meta name="description" content="<?= h($desc) ?>">
<?php endif; ?>
<meta name="robots" content="<?= $robots ?>">
<?php if ($mode !== 'nf'): ?>
<link rel="canonical" href="<?= h(SITE . $self) ?>">
<?php foreach ($alts as $x => $u): ?><link rel="alternate" hreflang="<?= $x ?>" href="<?= h(SITE . $u) ?>">
<?php endforeach; ?><link rel="alternate" hreflang="x-default" href="<?= h(SITE . $alts['en']) ?>">
<meta property="og:type" content="website">
<meta property="og:locale" content="<?= LOCALES[$l] ?>">
<meta property="og:site_name" content="Istanbul Dinner Cruise">
<meta property="og:url" content="<?= h(SITE . $self) ?>">
<meta property="og:title" content="<?= h($title) ?>">
<meta property="og:description" content="<?= h($desc) ?>">
<meta property="og:image" content="<?= h(img_abs($img)) ?>">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">
<?= json_encode(['@context' => 'https://schema.org', '@graph' => $graph], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT | JSON_HEX_TAG) ?>

</script>
<?php endif; ?>
<link rel="icon" href="/img/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Marcellus&family=Figtree:wght@400;600;700<?= $l === 'ar' ? '&family=Noto+Sans+Arabic:wght@400;600;700' : '' ?>&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/tur.css?v=20261222b">
<?php if ($l === 'ar'): ?><style>body{font-family:"Noto Sans Arabic",Figtree,system-ui,sans-serif}h1,h2,h3{font-family:"Noto Sans Arabic",Georgia,serif;font-weight:700}</style>
<?php endif; ?>
</head>
<body>
<header class="top">
  <div class="wrap">
    <a class="brand" href="<?= h(home($l)) ?>"><img src="/img/logo-96.png" width="40" height="40" alt="">Istanbul Dinner Cruise</a>
    <nav aria-label="Menu"><?= menu_html($MENU, $l, $T) ?></nav>
    <a class="navwa" href="<?= h(wa_link($S, $waText)) ?>" rel="nofollow"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg><span><?= h($T['navwa']) ?></span></a>
  </div>
</header>
<main>
<?php if ($mode === 'nf'): ?>
<section class="band"><div class="wrap"><h1><?= h($T['nf']) ?></h1><p style="margin-top:18px"><a class="btn" href="<?= h(base($l)) ?>"><?= h($T['tours']) ?></a></p></div></section>
<?php if ($others): ?><section class="band alt"><div class="wrap"><div class="cards"><?php foreach ($others as $x) echo card($x, $l, $T); ?></div></div></section><?php endif; ?>
<?php elseif ($mode === 'list'): ?>
<section class="hero">
  <div class="wrap">
    <p class="crumbs"><a href="<?= h(home($l)) ?>"><?= h($T['home']) ?></a> › <?= h($T['tours']) ?></p>
    <h1><?= h($T['h1']) ?></h1>
    <p class="lead"><?= h($T['lead']) ?></p>
  </div>
</section>
<section class="band alt"><div class="wrap"><div class="cards"><?php foreach ($others as $x) echo card($x, $l, $T); ?></div></div></section>
<section class="band"><div class="wrap post" style="max-width:820px"><h2><?= h($T['introh']) ?></h2><?php foreach ($T['intro'] as $para) echo '<p>' . h($para) . '</p>'; ?></div></section>
<?php else:
  $pr = $p['prices'] ?? []; $tb = $p['tables'] ?? []; $per = ($tb['mode'] ?? 'booking') === 'perAdult';
  $feats = array_values(array_filter(array_map(fn($f) => tx(is_array($f) && array_key_exists('text', $f) ? $f['text'] : $f, $l), $p['features'] ?? [])));
  $chips = array_values(array_filter([tx($p['badge'] ?? '', $l), tx($p['when'] ?? '', $l) ?: (($p['type'] ?? '') === 'date' ? fmt_date((string)$p['date'], $l) : $T['daily'])]));
  $extras = [];
  if (!empty($p['drinks'])) $extras[] = [$T['drinks'], '+' . eur($p['drinks']) . ' ' . $T['pa']];
  if (!empty($p['transfer']) && !empty($S['prices']['transfer'])) $extras[] = [$T['transfer'], '+' . eur($S['prices']['transfer']) . ' ' . $T['pp']];
  foreach (['win' => 'window', 'vip' => 'vip'] as $k => $lab) if (isset($tb[$k]) && $tb[$k] !== null && $tb[$k] !== '') {
    $v = $per ? (float)$tb[$k] - (float)($pr['adult'] ?? 0) : (float)$tb[$k];
    if ($v > 0) $extras[] = [$T[$lab], '+' . eur($v) . ' ' . ($per ? $T['pa'] : $T['pb'])];
  }
  $content = txOnly($p['content'] ?? null, $l);
  $photos = array_values(array_filter($p['photos'] ?? [], fn($x) => !empty($x['image'])));
?>
<section class="hero tour" style="background-image:linear-gradient(180deg,rgba(10,23,48,.55),rgba(10,23,48,.92)),url('/<?= h(ltrim($img, '/')) ?>')">
  <div class="wrap">
    <p class="crumbs"><a href="<?= h(home($l)) ?>"><?= h($T['home']) ?></a> › <a href="<?= h(base($l)) ?>"><?= h($T['tours']) ?></a> › <?= h($name) ?></p>
    <h1><?= h($name) ?></h1>
    <?php if ($chips): ?><ul class="badges"><?php foreach ($chips as $i => $c) echo '<li' . ($i || !tx($p['badge'] ?? '', $l) ? ' class="alt"' : '') . '>' . h($c) . '</li>'; ?></ul><?php endif; ?>
    <p class="lead"><?= h(tx($p['description'] ?? '', $l)) ?></p>
    <p class="price" style="margin-top:22px"><b><?= eur($pr['adult'] ?? 0) ?></b> <?= h($T['pp']) ?></p>
    <?php if (!passed($p)): ?><div class="btns"><a class="btn" href="<?= h($bookUrl) ?>" rel="nofollow"><?= h($T['book']) ?></a><a class="btn wa" href="<?= h(wa_link($S, $waText)) ?>" rel="nofollow"><?= h($T['ask']) ?></a></div>
    <p class="note"><?= h($pay ? $T['payon'] : $T['payoff']) ?></p><?php endif; ?>
  </div>
</section>
<section class="band">
  <div class="wrap tour-grid">
    <div class="post">
      <?php if (passed($p)): ?><p class="alert"><?= h($T['passed']) ?></p><?php endif; ?>
      <?php if ($feats): ?><h2><?= h($T['inc']) ?></h2><ul class="check"><?php foreach ($feats as $f) echo '<li>' . h($f) . '</li>'; ?></ul><?php endif; ?>
      <?php if ($content !== ''): ?><?= rich($content) ?><?php endif; ?>
      <?php if ($photos): ?><h2><?= h($T['photos']) ?></h2>
      <div class="photos"><?php foreach ($photos as $ph) { $c = tx($ph['caption'] ?? '', $l); echo '<figure><img src="/' . h(ltrim((string)$ph['image'], '/')) . '" alt="' . h($c ?: $name) . '" loading="lazy" width="640" height="480">' . ($c ? '<figcaption>' . h($c) . '</figcaption>' : '') . '</figure>'; } ?></div><?php endif; ?>
    </div>
    <aside class="side">
      <div class="card">
        <h2><?= h($T['prices']) ?></h2>
        <table>
          <tr><th><?= h($T['adult']) ?></th><td><?= eur($pr['adult'] ?? 0) ?></td></tr>
          <?php if (isset($pr['child']) && $pr['child'] !== null && $pr['child'] !== ''): ?><tr><th><?= h($T['child']) ?></th><td><?= (float)$pr['child'] > 0 ? eur($pr['child']) : h($T['free']) ?></td></tr><?php endif; ?>
          <?php if (isset($pr['baby']) && $pr['baby'] !== null && $pr['baby'] !== ''): ?><tr><th><?= h($T['baby']) ?></th><td><?= (float)$pr['baby'] > 0 ? eur($pr['baby']) : h($T['free']) ?></td></tr><?php endif; ?>
        </table>
        <?php if ($extras): ?><h3 style="font-size:19px;margin-top:14px"><?= h($T['extras']) ?></h3>
        <table><?php foreach ($extras as [$a, $b]) echo '<tr><th>' . h($a) . '</th><td>' . h($b) . '</td></tr>'; ?></table><?php endif; ?>
        <?php if (!passed($p)): ?><div class="btns"><a class="btn" href="<?= h($bookUrl) ?>" rel="nofollow"><?= h($T['book']) ?></a><a class="btn ghost" href="<?= h(wa_link($S, $waText)) ?>" rel="nofollow"><?= h($T['ask']) ?></a></div>
        <small><?= h($pay ? $T['payon'] : $T['payoff']) ?></small><?php endif; ?>
      </div>
    </aside>
  </div>
</section>
<?php if ($others): ?><section class="band alt"><div class="wrap"><h2 style="font-size:clamp(26px,3vw,34px);margin-bottom:22px"><?= h($T['other']) ?></h2><div class="cards"><?php foreach ($others as $x) echo card($x, $l, $T); ?></div></div></section><?php endif; ?>
<?php endif; ?>
<?php if ($mode !== 'nf'): ?>
<nav class="band" aria-label="Languages" style="padding:22px 0;border-top:1px solid var(--line)"><div class="wrap" style="display:flex;flex-wrap:wrap;gap:8px 18px;font-size:15px">
<?php foreach ($alts as $x => $u) if ($x !== $l) echo '<a href="' . h($u) . '" hreflang="' . $x . '" lang="' . $x . '">' . ['en' => 'English', 'tr' => 'Türkçe', 'de' => 'Deutsch', 'ru' => 'Русский', 'es' => 'Español', 'ar' => 'العربية'][$x] . '</a>'; ?>
</div></nav>
<?php endif; ?>
</main>
<footer class="foot">
  <div class="wrap">
    <span>© <?= date('Y') ?> istanbuldinnercruise.com<?= !empty($S['license']) ? ' · TÜRSAB ' . h($S['license']) : '' ?></span>
    <span><a href="tel:<?= h(preg_replace('/[^0-9+]/', '', (string)($S['phone'] ?? ''))) ?>" dir="ltr"><?= h($S['phone'] ?? '') ?></a> · <a href="mailto:<?= h($S['email'] ?? '') ?>"><?= h($S['email'] ?? '') ?></a><?= !empty($S['instagram']) ? ' · <a href="https://www.instagram.com/' . h($S['instagram']) . '/" rel="noopener">Instagram</a>' : '' ?></span>
  </div>
</footer>
<?php $waFabL = ['en' => 'Chat with us on WhatsApp', 'tr' => 'WhatsApp\'tan yazın', 'de' => 'Schreiben Sie uns auf WhatsApp', 'ru' => 'Напишите нам в WhatsApp', 'es' => 'Escríbenos por WhatsApp', 'ar' => 'راسلنا على واتساب'][$l] ?? 'WhatsApp'; $waFabM = ['en' => 'Hello, I\'d like to book the Bosphorus dinner cruise. Date: Guests: ', 'tr' => 'Merhaba, yemekli Boğaz turu için rezervasyon yapmak istiyorum. Tarih: Kişi sayısı: ', 'de' => 'Hallo, ich möchte die Bosporus-Dinner-Kreuzfahrt buchen. Datum: Personen: ', 'ru' => 'Здравствуйте, хочу забронировать ужин-круиз по Босфору. Дата: Гостей: ', 'es' => 'Hola, quiero reservar el crucero con cena por el Bósforo. Fecha: Personas: ', 'ar' => 'مرحبًا، أود حجز رحلة العشاء في البوسفور. التاريخ: عدد الأشخاص: '][$l] ?? ''; ?>
<!--wa-fab--><a class="wa-fab" href="<?= h(wa_link($S, $waFabM)) ?>" target="_blank" rel="nofollow noopener" aria-label="<?= h($waFabL) ?>" title="<?= h($waFabL) ?>"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg><i></i></a><style>.wa-fab{position:fixed;inset-inline-end:18px;bottom:14px;z-index:45;width:58px;height:58px;border-radius:50%;background:#1f9d55;color:#fff;display:grid;place-items:center;box-shadow:0 10px 24px rgb(0 0 0 / .3);text-decoration:none}.wa-fab:hover{background:#178a49}.wa-fab i{position:absolute;top:4px;inset-inline-end:4px;width:13px;height:13px;border-radius:50%;background:#7CFC9A;border:2px solid #1f9d55}@media print{.wa-fab{display:none}}</style><!--/wa-fab-->
</body>
</html>

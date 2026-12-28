# Yönetim paneli rehberi

Panel adresi: **https://istanbuldinnercruise.com/admin** (şifreyle girilir)

Panel açılınca **Genel bakış** ekranı gelir: her bölüm bir kutu, tıklayınca açılır. Sol menü işe göre gruplanmıştır:

- **Satış:** Rezervasyonlar, Ürünler (turlar), Ödeme ayarları
- **Site içeriği:** Fotoğraflar, Metinler (dillere göre), Site menüsü
- **Google ve blog:** Blog yazıları, Sayfaların Google bilgileri (ana sayfalar, yılbaşı, blog listeleri)
- **Ayarlar:** Fiyatlar ve ayarlar (iletişim, ekstralar ve kurlar, rezervasyon kuralları, şirket bilgileri, yorumlar başlıklar halinde)

Panelden şunları değiştirebilirsiniz:

- **Ürünler (turlar):** her tur ayrı bir ürün. Tur ekleyin, silin, gizleyin; adı, açıklaması, dahil olanlar, fotoğrafları ve fiyatları (yetişkin, çocuk, bebek, masa seçenekleri, alkol paketi) her tur için ayrı.
- **Fiyatlar ve ayarlar:** tüm turlar için ortak ekstralar (otel transferi, pasta), döviz kurları, WhatsApp / telefon / e-posta, transfer bölgeleri, gerçek misafir yorumları.
- **Fotoğraflar:** gösteri slaytı ve galeri. Fotoğraf ekleyin, silin, sürükleyerek sırasını değiştirin, her dilde açıklama yazın.
- **Metinler:** her dil için ayrı sayfa (Türkçe, English, Deutsch, Русский, Español, العربية). Üst bölüm yazısı, menü, akşam programı, dahil olanlar, sık sorulan sorular.

Değişiklikleri yaptıktan sonra sağ üstteki **Kaydet** düğmesine basın. Site **hemen** güncellenir. Her kayıttan önce eski hâli `idc-private/yedek/` klasörüne saklanır; yanlış bir şey olursa oradan geri alınabilir.

Telefondan da kullanabilirsiniz. Büyük telefon fotoğrafları yüklenirken otomatik küçültülür.

## Hostinge yükleme (ShockHosting / cPanel)

Zip dosyasının içinde iki klasör var:

- `public_html` → sitenin kendisi
- `idc-private` → şifre ve iyzico anahtarlarının durduğu gizli klasör. **public_html'in dışında** durur, internetten açılamaz.

**Adımlar:**

1. ShockHosting müşteri panelinden **cPanel**'e girin → **File Manager (Dosya Yöneticisi)**'ni açın.
2. Sol üstte ev klasörünüzde olun (`/home/kullaniciadiniz`, içinde `public_html` klasörünü görürsünüz). `public_html`'in **içine girmeyin**.
3. Üstte **Upload (Yükle)** → zip dosyasını seçin. Yükleme bitince File Manager'a dönün.
4. Zip dosyasına sağ tıklayın → **Extract (Çıkart)** → klasör olarak ev klasörünüz kalsın (`/home/kullaniciadiniz`) → **Extract Files**. `public_html` içindeki dosyalar sitenin dosyalarıyla değişir; `idc-private` klasörü yanına açılır. (public_html'de eski bir site varsa önce yedekleyin.)
5. **Şifre:** `idc-private` klasörüne girin → `config.php`'ye sağ tıklayın → **Edit (Düzenle)**. `'admin_password' => ''` satırındaki tırnakların arasına panel şifrenizi yazın (ör. `'admin_password' => 'Bogaz-Gecesi-2026!'`). **Save Changes**.
6. **SSL:** cPanel → **SSL/TLS Status** sayfasında alan adınız için **Run AutoSSL** deyin (genelde kendiliğinden açıktır). Site `https://` ile açılmalı; kartla ödeme için şart.
7. https://istanbuldinnercruise.com/admin adresini açın, şifrenizle girin.

Zip dosyasını Extract ettikten sonra silebilirsiniz.

**Güncelleme gelirse:** yeni zip'i aynı şekilde yükleyip çıkartın. Dikkat: `public_html/data/` klasörü paneldeki fiyat, ürün ve metinlerinizdir. Güncellemeden önce cPanel'de bu klasörü indirip saklayın, çıkarttıktan sonra geri yükleyin. `idc-private/config.php` için de aynı şey geçerli (ya da zip'ten çıkan yeni config.php'yi kendi şifre ve anahtarlarınızla tekrar doldurun).

## Ürünler (turlar)

**Ürünler → Turlar ve fiyatları** sayfasında her tur bir kutudur. Kutuyu açıp değiştirin, en alttaki **Ekle** ile yeni tur ekleyin, sürükleyerek sırasını değiştirin.

- **Kısa kod:** turun sistemdeki adı (ör. `gun-batimi`). Sadece küçük harf, rakam ve tire. Bir kez kaydettikten sonra değiştirmeyin, rezervasyon ve ödeme bu kodla çalışır.
- **Sitede göster:** kapatırsanız tur siteden kalkar ama silinmez. Sezonluk turlar için kullanın.
- **Ne zaman?** "Her gün" ya da "Belli bir tarihte". Belli tarihli turda misafir tarih seçmez, sizin yazdığınız tarih kullanılır.
- **Fiyat:** yetişkin, çocuk (4–11), bebek (0–3), kişi başı EUR. Sitede ve kartla ödemede bu fiyat kullanılır.
- **Masa seçenekleri:** cam kenarı ve VIP. Boş bırakırsanız o masa bu turda sunulmaz. "Rezervasyon başına ek ücret" (gece turu gibi, +10 €) ya da "Yetişkin başına tam fiyat" (yılbaşı gibi, 195 €) seçin.
- **Alkol paketi:** boş bırakırsanız bu turda alkol seçeneği çıkmaz.

Kodu `nye` olan tur (yılbaşı) sitede kendi özel yılbaşı bölümünde gösterilir; tarih ve fiyatlar oradan gelir. Diğer turlar "Tur" bölümünde alt alta kart olarak çıkar. Listedeki ilk günlük turun fiyatı sitenin üstünde "…den itibaren" olarak yazar.

## Rezervasyon tablosu (Google E-Tablolar, ücretsiz)

Rezervasyonlar yine WhatsApp / Telegram'a gider. Bu ayarla ek olarak her talep bir Google E-Tablo'ya da yazılır. Tabloda **Durum** sütunundan her talebi "Yeni / Arandı / Onaylandı / İptal / Geldi" olarak işaretlersiniz. Telefondaki Google E-Tablolar uygulamasından da bakabilirsiniz.

1. https://sheets.new adresinde yeni bir tablo açın, adını "Rezervasyonlar" yapın.
2. Menüden **Uzantılar → Apps Script**'i açın.
3. İçindeki yazıyı silin, `admin/rezervasyon-apps-script.gs` dosyasının tamamını yapıştırın. Yeni talepte e-posta almak isterseniz en üstteki `BILDIRIM_EPOSTA = ""` tırnaklarının arasına adresinizi yazın. Kaydedin.
4. Üstte işlev olarak **kurulum**'u seçip **Çalıştır**'a basın. Google izin isteyecek: hesabınızı seçin → "Gelişmiş" → "projeye git" → İzin ver.
5. **Dağıt → Yeni dağıtım** → tür: **Web uygulaması**.
   - Şu kullanıcı olarak çalıştır: **Ben**
   - Erişimi olanlar: **Herkes**
   - **Dağıt**'a basın ve çıkan `https://script.google.com/macros/s/.../exec` adresini kopyalayın.
6. Panelde **Fiyatlar ve ayarlar → Rezervasyon tablosu adresi** alanına yapıştırıp kaydedin.

Bundan sonra sitede biri WhatsApp veya Telegram düğmesine bastığında talep tabloya da düşer. Not: Müşteri düğmeye basıp mesajı göndermezse de satır oluşur, bu yüzden "Yeni" satırları WhatsApp'la karşılaştırın.

## Online kartla ödeme (iyzico)

Rezervasyon penceresinin son adımında WhatsApp / Telegram düğmelerinin üstüne **"Şimdi kartla öde"** düğmesi eklenir. Misafir iyzico'nun güvenli ödeme sayfasında kartıyla öder, siteye geri döner ve rezervasyon numarasını görür. Kart bilgileri hiçbir zaman sitemize gelmez, iyzico'da kalır.

Tutarı her zaman sunucu, paneldeki fiyatlardan yeniden hesaplar. Misafir sayfayla oynayıp fiyatı değiştiremez. Ödeme iyzico'dan doğrulanmadan "ödendi" sayılmaz.

**Gerekenler:**

1. Site `https://` ile açılmalı (yukarıdaki SSL adımı).
2. **iyzico üye işyeri hesabı.** https://www.iyzico.com adresinden başvurun (şahıs veya limited şirket, vergi levhası, IBAN istenir). Yabancı kartlardan euro/dolar/sterlin almak istiyorsanız başvuruda **yabancı para birimiyle satış** açtırın.
3. **Test için:** https://sandbox-merchant.iyzipay.com adresinden ücretsiz test hesabı açın. Ayarlar sayfasında **API anahtarı** ve **Güvenlik anahtarı** vardır.

**Kurulum:**

1. cPanel → File Manager → `idc-private/config.php` → **Edit**. Şunları doldurun:
   - `iyzico_api_key` = iyzico API anahtarı
   - `iyzico_secret_key` = iyzico güvenlik anahtarı
   - `tablo_anahtari` = kendi uydurduğunuz uzun rastgele bir yazı (ör. `k7Hq2-Zp91-xLm4-Ru8w`). Rezervasyon tablosuna "Ödendi" satırını sadece sitenin yazabilmesi içindir.
   - Test anahtarlarıyla başlayın (`iyzico_base_url` test adresinde kalsın). Canlıya geçerken anahtarları canlı olanlarla değiştirin ve `iyzico_base_url` satırını `'https://api.iyzipay.com'` yapın.
   - **Save Changes**. Bu dosya public_html dışında olduğu için anahtarlar internetten görünmez.
2. Rezervasyon tablosu kullanıyorsanız Apps Script'e `admin/rezervasyon-apps-script.gs` dosyasının **yeni hâlini** yapıştırın, en üstteki `ODEME_ANAHTARI = ""` tırnaklarına aynı `tablo_anahtari` yazısını yazın, kaydedin. Sonra **Dağıt → Dağıtımları yönet → kalem → Sürüm: Yeni sürüm → Dağıt** (adres değişmez).
3. Panelde **Fiyatlar ve ayarlar → Online kartla ödeme** bölümünde **"Kartla öde" düğmesini göster**'i açın, para birimini seçin (varsayılan EUR), kaydedin.
   - **Kapora (%):** Kartla sadece toplamın bu yüzdesi alınır (varsayılan %20, tam euroya yuvarlanır), kalanı teknede ödenir. Rezervasyon penceresi "Şimdi kapora" ve "Teknede ödenecek" tutarlarını misafire gösterir; tabloda "Ödenen tutar" sütununa ör. `13 EUR kapora, kalan €52` yazılır. 0 veya 100 yazarsanız tutarın tamamı kartla alınır.

**Test etmek:** Test anahtarları takılıyken sitede bir rezervasyon yapıp "Şimdi kartla öde"ye basın. iyzico test kartı: `5528 7900 0000 0008`, son kullanma ileri bir tarih (ör. 12/30), CVC `123`. 3D Secure ekranında şifre `283126`. Gerçek para çekilmez.

**Ödemeleri nerede görürüm?**
- iyzico üye işyeri panelinde (tutar, kart, iade işlemleri).
- Rezervasyon tablosunda: kanal **"Kart ödeme"**, durum **"Ödendi"**, ödenen tutar ve rezervasyon numarası (ör. `IDC-7K3M9Q`) ile. E-posta bildirimi açıksa "Kartla ödendi" başlıklı e-posta gelir.
- Misafire onayı yine siz WhatsApp'tan gönderirsiniz (telefon numarası tabloda).

**İade:** iyzico panelinden yapılır. Sitede iptal/iade düğmesi yoktur.

## Sorun olursa

- Değişiklik sitede görünmüyorsa sayfayı yenileyin (telefonda sayfayı kapatıp açın).
- Panel "Dosya yazılamadı" derse: File Manager'da `public_html/data` ve `public_html/img/uploads` klasörlerine sağ tıklayın → **Change Permissions** → 755 yapın.
- Şifrenizi unutursanız: `idc-private/config.php` içinde yenisini yazın. 8 kez yanlış girilirse panel 15 dakika bekletir.
- Bir kaydı geri almak için: `idc-private/yedek/` içindeki eski dosyayı (ör. `data-products.json.20261212-101500.json`) indirip adını `products.json` yapın ve `public_html/data/` içine yükleyin.
- Bir alanı tamamen boş bırakırsanız sitede eski (varsayılan) metin görünür.
- "Kartla ödeme şu an kullanılamıyor" yazıyorsa: `idc-private/config.php` içindeki iyzico anahtarlarını ve paneldeki "Kartla öde" düğmesinin açık olduğunu kontrol edin. Hata ayrıntıları cPanel → **Errors** (veya public_html içindeki `error_log` dosyası) bölümünde görünür.


## Tur sayfaları, site menüsü ve ödeme ayarları (20 Aralık 2026)
- **Ürünler (turlar):** her tur bir kart. Her aktif turun sitede kendi sayfası var: `/tours/ADRES/` (EN), `/tr/turlar/ADRES/`, `/de/tours/ADRES/` ... ADRES = "Sayfa adresi" alanı (boşsa kısa kod). Tur listesi: `/tours/`, `/tr/turlar/` ...
  Sayfa `tur.php` ile panel verisinden üretilir: başlık, açıklama, canonical, hreflang (6 dil), şema (TouristTrip / tarihli turlarda Event). Google başlığı/açıklaması ve uzun anlatım panelden yazılır.
  "Başka sayfaya yönlendir" doluysa o dilde kart ve menü o sayfaya gider (ör. yılbaşı: /yilbasi-bogaz-turu/).
  Gizli turun sayfası 404 verir. Tarihi geçmiş turun sayfası "tarih geçti" der ve Google'a kapatılır (noindex).
  Site haritası: `/sitemap-tours.xml` (robots.txt'de). Ana `sitemap.xml` ayrı.
- **Site menüsü:** `data/menu.json`. Ana sayfanın, dil sayfalarının ve tur sayfalarının üst menüsü. Blog yazılarının menüsü sabittir.
- **Ödeme ayarları:** "Kartla öde" düğmesi, kapora %, para birimi ve iyzico anahtarları. Anahtarlar `idc-private/iyzico.json` dosyasına yazılır (site dışında, 0600), ekrana geri gelmez. Dosya yoksa eski `config.php` anahtarları kullanılır. Anahtar yokken kartla ödeme açılamaz.

## Sayfalar: blog yazıları (21 Aralık 2026)
- Panelde **Sayfalar**: sitedeki tüm blog yazıları (`/blog/...`). Arama ve dil filtresi var. Yazıya tıklayınca düzenlenir.
- Düzenlenebilenler: sayfa başlığı (H1), Google başlığı (title), Google açıklaması, blog listesindeki özet, kapak fotoğrafı ve içerik.
  İçerik sayfadaki gibi görünür; araç çubuğunda başlık, kalın, liste, link, fotoğraf ve **+ SSS sorusu** var. "</> HTML" ile kod da düzenlenebilir.
  Kaydedince aynı anda güncellenir: sosyal medya etiketleri, Google yapısal verisi (SSS soruları dahil), blog listesindeki kart, site haritası tarihi.
- **+ Yeni yazı:** dil, başlık, adres ve açıklama girilir. Yazı aynı dildeki diğer yazıların menüsü ve tasarımıyla açılır, blog listesinin en üstüne ve site haritasına eklenir.
  Adres: EN ve TR için `/blog/ADRES/`, diğer diller için `/blog/de/ADRES/` gibi.
- **Bu yazıyı sil:** sayfa, blog listesindeki kartı, site haritası kaydı ve diğer dillerdeki "Diğer diller" linkleri kaldırılır. Başka yazılarda bu yazıya verilmiş link varsa silmeden önce uyarı çıkar.
- Her kayıt ve silmede eski dosya `idc-private/yedek/blog/` içinde saklanır. Geri almak için o dosyayı indirip adını `index.html` yapın ve yazının klasörüne yükleyin.
- Kod: `api/lib/blog.php` (sunucu tarafı), `admin/admin.js` (Sayfalar ekranı).
- **Sayfaların Google bilgileri (menüde ayrı bölüm):** ana sayfalar (6 dil), yemekli Boğaz turu, yılbaşı sayfaları ve blog listeleri için Google başlığı, açıklaması ve paylaşım fotoğrafı. Sosyal medya başlığı/açıklaması sadece değiştirilen alan için güncellenir.
- **Turlar:** her turun Google bilgisi Ürünler → tur → "Google (SEO)". Tur listesi sayfasınınki (/tours/, /tr/turlar/ …) Ürünler'in en altında "Tur listesi sayfası" (`products.json` → `listSeo`, `tur.php` okur).

## Yorumlar (Google ve Tripadvisor)

**Fiyatlar ve ayarlar → Misafir yorumları** kartında:

- **Google ve Tripadvisor puanı:** Google'daki ve Tripadvisor'daki sayfanızda görünen genel puanı (ör. 4.8) ve yorum sayısını yazın. Sitede yorumlar bölümünün üstünde kart olarak görünür; tıklayan misafir o sayfaya gider. Puan değiştikçe buradan güncelleyin.
- **Yorum sitesi bağlantıları:** Google profil linkiniz ve Tripadvisor sayfanızın linki.
- **Misafir yorumları:** Sitede görünmesini istediğiniz gerçek yorumları kopyalayıp ekleyin, **Kaynak** olarak Google ya da Tripadvisor seçin.

Not: Google, başka sitelerden alınan puanların "yıldızlı arama sonucu" için kullanılmasına izin vermiyor. Bu yüzden bu puanlar sadece sayfada gösterilir, Google'a yapısal veri olarak bildirilmez. Sitenin SEO ayarları bundan etkilenmez.

## Onay e-postası, QR kodlu e-bilet ve hatırlatma

Misafir siteden rezervasyon talebi gönderirken e-posta adresini yazdıysa:

1. Panelde **Rezervasyonlar** sayfasında rezervasyonun durumunu **Onaylandı** yapıp **Kaydet**'e basın.
2. Misafire kendi dilinde **onay e-postası** gider: tur, tarih, saat, kişi sayısı, masa, transfer bilgisi, **QR kod** ve **e-bilet** linki. Kartta "onay e-postası gitti" ve **E-bilet** linki görünür.
3. Turdan **bir gün önce saat 10:00'dan sonra** misafire otomatik **hatırlatma e-postası** gider (cPanel'de her saat çalışan bir zamanlayıcı yapar).

Bilmeniz gerekenler:

- Durumu Google E-Tablo'dan elle değiştirirseniz e-posta gitmez. Onayı paneldeki Rezervasyonlar sayfasından verin.
- Tarihi panelde değiştirirseniz misafire yeni tarihle tekrar onay e-postası gider. **İptal** yaparsanız hatırlatma gitmez ve e-bilette "iptal edildi" yazar.
- Otelden alış saatini panelde girerseniz e-bilette ve hatırlatmada görünür.
- WhatsApp'tan gelen rezervasyonlarda misafirin e-postası olmadığı için e-posta gitmez. Bunlar için Rezervasyonlar kartında **Onay mesajı (WhatsApp)** ve yarınki turlar için **Hatırlatma mesajı (yarın)** linkleri var: tıklayınca mesaj misafirin dilinde hazır açılır, siz gönderirsiniz.
- E-postalar info@istanbuldinnercruise.com adresinden gider. Misafir yanıtlarsa yanıt, **Fiyatlar ve ayarlar → İletişim bilgileri → E-posta** alanındaki adrese gider. Bu adres için cPanel → **Email Accounts**'ta bir posta kutusu açın ya da o alana okuduğunuz bir adresi (ör. Gmail) yazın.
- QR kod, misafirin e-bilet sayfasını açar. Biniş sırasında okutunca rezervasyonun bilgileri ve "Onaylandı" yazısı görünür.

## Kullanıcılar, roller ve şifre (21 Aralık 2026)
- Girişte **kullanıcı adı** sorulur. Ana hesap: `admin` (boş bırakılırsa da ana hesap kabul edilir). Şifresi önce `idc-private/config.php` içindekidir; panelden değiştirilince yenisi şifrelenmiş olarak `idc-private/admin-sifre.json` dosyasına yazılır ve config.php'deki artık geçmez.
- **Ayarlar → Şifremi değiştir:** her kullanıcı kendi şifresini değiştirir (şu anki şifre + yeni şifre, en az 8 karakter).
- **Ayarlar → Kullanıcılar** (sadece Yönetici): kullanıcı ekle, adını/rolünü/şifresini değiştir, sil. Kullanıcılar `idc-private/admin-kullanicilar.json` dosyasında (şifreler şifrelenmiş).
- Roller: **Yönetici** her şey; **İçerik editörü** turlar, fotoğraflar, metinler, site menüsü, blog ve Google bilgileri; **Rezervasyon görevlisi** sadece Rezervasyonlar. Kısıtlar sunucuda da uygulanır (`admin/api.php`, `ROLES`). Silinen veya rolü değişen kullanıcının açık oturumu bir sonraki tıklamada buna göre davranır.
- Şifre unutulursa: cPanel → File Manager → `idc-private/admin-sifre.json` dosyasını silin; ana hesap yine config.php'deki şifreyle girer.
## Otomatik WhatsApp mesajı (voucher ile)

Meta'nın WhatsApp Cloud API anahtarları `idc-private/config.php`'ye (`wa_token`, `wa_phone_id`) girilince, panelde **Onaylandı** yapılan her rezervasyonda misafire WhatsApp'tan voucher linkli mesaj gider. Turdan bir gün önce saat 10:00'dan sonra da hatırlatma gider. Kullanılan şablonlar `voucher_onay` ve `voucher_hatirlatma`. Bu şablonların Meta'da onaylı olması gerekir. Adımlar ve şablon metinleri ayrı kurulum notunda. Anahtar yoksa hiçbir şey gönderilmez. Google E-Tablo script'indeki `WA_TOKEN` / `WA_PHONE_ID` ayarlarını boş bırakın, yoksa misafire iki mesaj gider.

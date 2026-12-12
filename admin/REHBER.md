# Yönetim paneli rehberi

Panel adresi: **https://istanbuldinnercruise.com/admin**

Panelden şunları değiştirebilirsiniz:

- **Ürünler (turlar):** her tur ayrı bir ürün. Tur ekleyin, silin, gizleyin; adı, açıklaması, dahil olanlar, fotoğrafları ve fiyatları (yetişkin, çocuk, bebek, masa seçenekleri, alkol paketi) her tur için ayrı.
- **Fiyatlar ve ayarlar:** tüm turlar için ortak ekstralar (otel transferi, pasta), döviz kurları, WhatsApp / telefon / e-posta, transfer bölgeleri, gerçek misafir yorumları.
- **Fotoğraflar:** gösteri slaytı ve galeri. Fotoğraf ekleyin, silin, sürükleyerek sırasını değiştirin, her dilde açıklama yazın.
- **Metinler:** her dil için ayrı sayfa (Türkçe, English, Deutsch, Русский, Español, العربية). Üst bölüm yazısı, menü, akşam programı, dahil olanlar, sık sorulan sorular.

Değişiklikleri yaptıktan sonra sağ üstteki **Kaydet (Save)** düğmesine basın. Site yaklaşık 1–2 dakika içinde kendiliğinden güncellenir. Her kayıt GitHub'da saklanır, yanlış bir şey olursa eski hâline dönülebilir.

Telefondan fotoğraf yükleyebilirsiniz: büyük fotoğraflar yüklenirken otomatik küçültülür.

## Ürünler (turlar)

**Ürünler → Turlar ve fiyatları** sayfasında her tur bir kutudur. Kutuyu açıp değiştirin, en alttaki **Ekle** ile yeni tur ekleyin, sürükleyerek sırasını değiştirin.

- **Kısa kod:** turun sistemdeki adı (ör. `gun-batimi`). Sadece küçük harf, rakam ve tire. Bir kez kaydettikten sonra değiştirmeyin, rezervasyon ve ödeme bu kodla çalışır.
- **Sitede göster:** kapatırsanız tur siteden kalkar ama silinmez. Sezonluk turlar için kullanın.
- **Ne zaman?** "Her gün" ya da "Belli bir tarihte". Belli tarihli turda misafir tarih seçmez, sizin yazdığınız tarih kullanılır.
- **Fiyat:** yetişkin, çocuk (4–11), bebek (0–3), kişi başı EUR. Sitede ve kartla ödemede bu fiyat kullanılır.
- **Masa seçenekleri:** cam kenarı ve VIP. Boş bırakırsanız o masa bu turda sunulmaz. "Rezervasyon başına ek ücret" (gece turu gibi, +10 €) ya da "Yetişkin başına tam fiyat" (yılbaşı gibi, 195 €) seçin.
- **Alkol paketi:** boş bırakırsanız bu turda alkol seçeneği çıkmaz.

Kodu `nye` olan tur (yılbaşı) sitede kendi özel yılbaşı bölümünde gösterilir; tarih ve fiyatlar oradan gelir. Diğer turlar "Tur" bölümünde alt alta kart olarak çıkar. Listedeki ilk günlük turun fiyatı sitenin üstünde "…den itibaren" olarak yazar.

## İlk giriş (bir kez)

Panel GitHub hesabınızla açılır. Ek bir ücretli hesap gerekmez.

1. https://istanbuldinnercruise.com/admin adresini açın.
2. **Sign In Using Access Token** düğmesine basın. Açılan pencerede GitHub'a giden bağlantıya tıklayın.
3. GitHub'da gerekli izinler hazır gelir. Sadece şunlara bakın:
   - **Repository access:** "Only select repositories" → `istanbuldinnercruise.com`
   - **Contents:** Read and write
   - **Expiration (son kullanma):** 1 yıl
4. **Generate token** düğmesine basın, çıkan kodu kopyalayın, panele yapıştırın.

Aynı tarayıcıda bir daha giriş istemez. Başka bir telefonda veya bilgisayarda bu adımları tekrarlayın. Kod bir yıl sonra dolunca aynı şekilde yenisini alırsınız.

> Site Netlify'da yayınlanırsa **Sign In with GitHub** düğmesi de tek tıkla çalışacak şekilde ayarlanabilir.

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

1. **Site Netlify'da yayında olmalı.** Ödeme için küçük bir sunucu kodu gerekir (`netlify/functions`). GitHub Pages bunu çalıştıramaz. Netlify'ın ücretsiz planı yeterli.
2. **iyzico üye işyeri hesabı.** https://www.iyzico.com adresinden başvurun (şahıs veya limited şirket, vergi levhası, IBAN istenir). Yabancı kartlardan euro/dolar/sterlin almak istiyorsanız başvuruda **yabancı para birimiyle satış** açtırın.
3. **Test için:** https://sandbox-merchant.iyzipay.com adresinden ücretsiz test hesabı açın. Ayarlar sayfasında **API anahtarı** ve **Güvenlik anahtarı** vardır.

**Kurulum:**

1. Netlify'da sitenizi açın → **Site configuration → Environment variables → Add a variable** ile şunları ekleyin:
   - `IYZICO_API_KEY` = iyzico API anahtarı
   - `IYZICO_SECRET_KEY` = iyzico güvenlik anahtarı
   - `TABLO_ANAHTARI` = kendi uydurduğunuz uzun rastgele bir yazı (ör. `k7Hq2-Zp91-xLm4-Ru8w`). Rezervasyon tablosuna "Ödendi" satırını sadece sitenin yazabilmesi içindir.
   - Test anahtarlarıyla başlayın. Canlıya geçerken anahtarları canlı olanlarla değiştirin ve `IYZICO_BASE_URL` = `https://api.iyzipay.com` ekleyin. (Bu değişken yoksa test ortamı kullanılır.)
2. Rezervasyon tablosu kullanıyorsanız Apps Script'e `admin/rezervasyon-apps-script.gs` dosyasının **yeni hâlini** yapıştırın, en üstteki `ODEME_ANAHTARI = ""` tırnaklarına aynı `TABLO_ANAHTARI` yazısını yazın, kaydedin. Sonra **Dağıt → Dağıtımları yönet → kalem → Sürüm: Yeni sürüm → Dağıt** (adres değişmez).
3. Netlify'da **Deploys → Trigger deploy** ile siteyi yeniden yayınlayın.
4. Panelde **Fiyatlar ve ayarlar → Online kartla ödeme** bölümünde **"Kartla öde" düğmesini göster**'i açın, para birimini seçin (varsayılan EUR), kaydedin.

**Test etmek:** Test anahtarları takılıyken sitede bir rezervasyon yapıp "Şimdi kartla öde"ye basın. iyzico test kartı: `5528 7900 0000 0008`, son kullanma ileri bir tarih (ör. 12/30), CVC `123`. 3D Secure ekranında şifre `283126`. Gerçek para çekilmez.

**Ödemeleri nerede görürüm?**
- iyzico üye işyeri panelinde (tutar, kart, iade işlemleri).
- Rezervasyon tablosunda: kanal **"Kart ödeme"**, durum **"Ödendi"**, ödenen tutar ve rezervasyon numarası (ör. `IDC-7K3M9Q`) ile. E-posta bildirimi açıksa "Kartla ödendi" başlıklı e-posta gelir.
- Misafire onayı yine siz WhatsApp'tan gönderirsiniz (telefon numarası tabloda).

**İade:** iyzico panelinden yapılır. Sitede iptal/iade düğmesi yoktur.

## Sorun olursa

- Değişiklik sitede görünmüyorsa 2 dakika bekleyip sayfayı yenileyin.
- Bir alanı tamamen boş bırakırsanız sitede eski (varsayılan) metin görünür.
- "Kartla ödeme şu an kullanılamıyor" yazıyorsa: Netlify'daki iyzico anahtarlarını ve paneldeki "Kartla öde" düğmesinin açık olduğunu kontrol edin. Netlify → **Logs → Functions** bölümünde hata mesajı görünür.

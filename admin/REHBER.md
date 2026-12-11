# Yönetim paneli rehberi

Panel adresi: **https://istanbuldinnercruise.com/admin**

Panelden şunları değiştirebilirsiniz:

- **Fiyatlar ve ayarlar:** yetişkin, çocuk, bebek fiyatları, ekstralar (alkol, transfer, cam kenarı, VIP, pasta), yılbaşı fiyatları, döviz kurları, WhatsApp / telefon / e-posta, transfer bölgeleri, gerçek misafir yorumları.
- **Fotoğraflar:** paket bölümü, gösteri slaytı ve galeri. Fotoğraf ekleyin, silin, sürükleyerek sırasını değiştirin, her dilde açıklama yazın.
- **Metinler:** her dil için ayrı sayfa (Türkçe, English, Deutsch, Русский, Español, العربية). Üst bölüm yazısı, menü, akşam programı, dahil olanlar, sık sorulan sorular.

Değişiklikleri yaptıktan sonra sağ üstteki **Kaydet (Save)** düğmesine basın. Site yaklaşık 1–2 dakika içinde kendiliğinden güncellenir. Her kayıt GitHub'da saklanır, yanlış bir şey olursa eski hâline dönülebilir.

Telefondan fotoğraf yükleyebilirsiniz: büyük fotoğraflar yüklenirken otomatik küçültülür.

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

## Sorun olursa

- Değişiklik sitede görünmüyorsa 2 dakika bekleyip sayfayı yenileyin.
- Bir alanı tamamen boş bırakırsanız sitede eski (varsayılan) metin görünür.

/* Translations. Keys match data-i18n attributes in index.html and lookups in main.js.
   {adult}, {child}, {nye} … inside a string are replaced with prices from config.js.
   A key missing in a language falls back to English. */
window.I18N = {};

I18N.en = {
  "hero.online": "Replies within minutes · 09:00–23:30 · any language",
  demo: "Preview: prices, phone number, boat details and photos are placeholders.",
  promo: "New Year's Eve 2026 gala on the Bosphorus.", "promo.cta": "See tables →",
  "nav.cruise": "The cruise", "nav.menu": "Menu", "nav.boat": "Our boat", "nav.show": "The show", "nav.gallery": "Gallery", "nav.reviews": "Reviews", "nav.faq": "FAQ", "nav.nye": "New Year's Eve",
  "cta.book": "Book now", "cta.question": "Ask a question",
  "hero.chip": "Every night of the year · 3 hours on the Bosphorus",
  "hero.title": "Istanbul dinner cruise on the Bosphorus: dinner, a live show and the city lit up on both shores",
  "hero.lead": "A four-course Turkish dinner, folk dances and belly dance on stage, and the palaces and bridges of two continents passing by your table.",
  "hero.cta": "Book your table", "hero.ask": "Ask on WhatsApp",
  heroInfo: [
    { b: "20:30 – 23:30", s: "Boarding from 20:15" },
    { b: "Pay on board", s: "Card or cash, no deposit" },
    { b: "Free cancellation", s: "Up to 24 hours before" }
  ],
  "plan.title": "Plan your night", "plan.go": "Continue",
  "plan.kids": "0–3 years free · 4–11 years {child}.",
  "tag.instant": "Confirmed on WhatsApp", "tag.nopre": "No prepayment",
  "f.date": "Date", "f.adults": "Adults", "f.adults.n": "12+ years", "f.kids": "Children", "f.kids.n": "4–11 years", "f.babies": "Babies", "f.babies.n": "0–3 years, free",
  "f.total": "Estimated total", "f.name": "Full name", "f.phone": "Phone / WhatsApp", "f.hotel": "Hotel (for pick-up)", "f.note": "Note (allergies, celebration…)",
  trust: [
    { b: "Pay on board", s: "Nothing to pay online" },
    { b: "Free cancellation", s: "Up to 24 h before" },
    { b: "Halal kitchen", s: "Vegetarian on request" },
    { b: "Hotel transfer", s: "From central districts" },
    { b: "Fast replies", s: "09:00 – 23:30, every day" },
    { b: "Six languages", s: "Our team speaks yours" }
  ],
  "pk.eyebrow": "The cruise", "pk.title": "One evening, everything included",
  "pk.popular": "Most booked", "pk.when": "3 h · daily 20:30",
  "pk.name": "Bosphorus Dinner & Show",
  "per.adult": "per adult", "per.person": "per person", "per.booking": "per booking", free: "free",
  pkFeat: ["Four-course dinner", "Live show and DJ", "Unlimited soft drinks"],
  "pk.menu": "On the menu", "pk.addons": "Add to your night",
  menu: [
    { n: "Welcome", d: "Fresh juice on boarding" },
    { n: "Cold meze", d: "Hummus, haydari, ezme, stuffed vine leaves" },
    { n: "Salad", d: "Seasonal greens with pomegranate dressing" },
    { n: "Hot starter", d: "Crispy cheese rolls" },
    { n: "Main course", d: "Grilled chicken, beef köfte or sea bass, with pilaf" },
    { n: "Dessert", d: "Baklava and seasonal fruit" },
    { n: "Tea & coffee", d: "Turkish tea or coffee" }
  ],
  "ex.drinks": "Alcohol package (wine, beer, rakı)", "ex.transfer": "Hotel pick-up and drop-off", "ex.window": "Window table", "ex.vip": "VIP table by the stage", "ex.cake": "Celebration cake",
  "kids.note": "Children: 0–3 free · 4–11 {child} · 12+ adult price",
  slides: ["The boat at the pier", "Your table by the window", "Meze to begin", "Belly dance on stage", "Under the bridge", "Maiden's Tower at night"],
  "ev.eyebrow": "Your evening", "ev.title": "From the pier to the last song",
  timeline: [
    { t: "19:30", h: "Hotel pick-up", d: "For transfer guests, from the central districts." },
    { t: "20:15", h: "Boarding", d: "Welcome drink and your table ready by name." },
    { t: "20:30", h: "Departure", d: "Dinner is served as we pass Dolmabahçe Palace." },
    { t: "21:15", h: "Show time", d: "Four acts on stage, then the DJ." },
    { t: "23:30", h: "Return", d: "Back at the pier, transfer guests to their hotel." }
  ],
  "how.eyebrow": "How it works", "how.title": "Booked in three steps",
  how: [
    { h: "Choose your night", d: "Pick a date, the number of guests and any extras. The total updates as you go." },
    { h: "Send it on WhatsApp", d: "Your request arrives as a ready message. We confirm your table within minutes." },
    { h: "Enjoy and pay on board", d: "Come to the pier, show your name, and pay at the end by card or cash." }
  ],
  "how.cta": "Start booking",
  "boat.eyebrow": "Our boat", "boat.title": "A dining yacht built for the Bosphorus",
  "boat.sub": "Two decks: a heated, glass-walled dining room with the stage, and an open top deck for photos under the bridges.",
  specs: [
    { k: "Length", c: "length" }, { k: "Guests", c: "capacity" }, { k: "Decks", c: "decks" },
    { k: "Climate", v: "Heated & air-conditioned" }, { k: "View", v: "Panoramic windows" }, { k: "Bar", v: "Full bar on board" }
  ],
  "boat.gallery": "See the gallery →",
  "inc.eyebrow": "What's included", "inc.title": "Everything for a full evening",
  inc: [
    { h: "Four-course dinner", d: "Meze, salad, hot starter, main course and dessert." },
    { h: "Live Turkish night show", d: "Folk dances, whirling dervish and belly dance." },
    { h: "Unlimited soft drinks", d: "Water, juice, soda, tea and coffee all evening." },
    { h: "Three-hour route", d: "From the old city to Rumeli Fortress and back." },
    { h: "DJ and dance floor", d: "After the show the floor is yours." },
    { h: "Friendly crew", d: "Hosts who speak English, Spanish, Russian, German and Arabic." }
  ],
  "show.eyebrow": "The show", "show.title": "Four acts and a dance floor",
  "show.sub": "The show starts after the main course and runs for about an hour and a half.",
  acts: [
    { h: "Whirling dervish", d: "The Sema ceremony, slow and hypnotic." },
    { h: "Caucasian dances", d: "Fast steps and swords from the Caucasus." },
    { h: "Anatolian folk dances", d: "Colourful costumes from across Türkiye, with the audience joining in." },
    { h: "Belly dance", d: "The highlight of the night." },
    { h: "DJ", d: "Turkish and international hits until we reach the pier." }
  ],
  "gal.eyebrow": "Gallery", "gal.title": "A look at the evening",
  gallery: ["The boat at the pier", "Dining room", "Window table", "Meze", "Main course", "Dessert and tea", "Whirling dervish", "Folk dance", "Belly dance", "The bridge at night", "Maiden's Tower", "Top deck"],
  "gal.soon": "Photo coming soon",
  "rv.eyebrow": "Reviews", "rv.title": "What our guests say",
  "rv.empty": "We are collecting our first reviews. Read them, or leave yours, on:",
  "rv.count": "{n} reviews", "rv.google": "Google reviews", "rv.trip": "Tripadvisor",
  "why.eyebrow": "Why book with us", "why.title": "Looked after before, during and after",
  why: [
    { h: "Before", items: ["Answers in minutes on WhatsApp", "No prepayment, nothing to lose", "Hotel pick-up arranged for you"] },
    { h: "During", items: ["Table reserved in your name", "Dietary needs prepared in advance", "Celebrations announced and caked"] },
    { h: "After", items: ["Drop-off back at your hotel", "Photos shared on request", "Help with your next Istanbul plans"] }
  ],
  "nye.eyebrow": "31 December 2026", "nye.title": "New Year's Eve gala on the Bosphorus",
  "nye.sub": "Gala dinner, open bar, live show and DJ, and midnight fireworks seen from the water.",
  tiers: [
    { name: "Standard", items: ["Gala dinner", "Open bar", "Live show and DJ"] },
    { name: "Window", items: ["Everything in Standard", "Table by the window", "Champagne toast"] },
    { name: "VIP", items: ["Everything in Window", "Front table by the stage", "Premium drinks"] }
  ],
  "nye.book": "Reserve", "nye.fine": "Tables are limited. A table is held once confirmed on WhatsApp.",
  "faq.eyebrow": "FAQ", "faq.title": "Questions guests ask",
  faq: [
    { q: "Do I pay in advance?", a: "No. You book by WhatsApp or Telegram and pay on board, in cash (euro, dollar or lira) or by card." },
    { q: "Where do we board?", a: "At the pier shown in your confirmation, with a map pin. Please arrive 15 minutes early." },
    { q: "Can I cancel or change the date?", a: "Yes, free of charge up to 24 hours before departure. Just send us a message." },
    { q: "Is hotel pick-up available?", a: "Yes, from central districts such as Sultanahmet, Sirkeci, Taksim and Beşiktaş. Same-day pick-up must be booked before 17:00." },
    { q: "Can I book for tonight?", a: "Yes, until 19:00. After that, message us on WhatsApp and we will check availability." },
    { q: "Is it suitable for children?", a: "Yes. Babies up to 3 are free, children from 4 to 11 pay a reduced price. Child menus are available." },
    { q: "Is the food halal? Vegetarian?", a: "All meat is halal. Vegetarian, vegan and gluten-free menus are prepared if you tell us when booking." },
    { q: "Are drinks included?", a: "Unlimited soft drinks, tea and coffee are included. Alcohol is available as a package or from the bar." },
    { q: "Is there a dress code?", a: "Smart casual. Evenings on the water can be cool, so bring a light jacket." },
    { q: "What if the weather is bad?", a: "The dining room is enclosed and heated. If the port authority stops boats, we move your booking or cancel at no cost." },
    { q: "Can you help with a birthday or proposal?", a: "Yes. Tell us in the booking note: we prepare a cake, a window table and an announcement." },
    { q: "Is the boat accessible?", a: "The dining deck is on the main level. Tell us in advance and the crew will help with boarding." }
  ],
  "end.title": "Your table on the Bosphorus is waiting",
  "end.sub": "Book in two minutes, pay on board, cancel for free up to 24 hours before.",
  "ft.about": "Bosphorus dinner cruises with a live show, every night of the year.",
  "ft.explore": "Explore", "ft.contact": "Contact", "ft.legal": "Legal",
  "lg.privacy": "Privacy policy", "lg.terms": "Terms & conditions", "lg.cancel": "Cancellation policy",
  policy: {
    privacy: ["We only use the details you send us (name, phone, hotel) to arrange your booking and pick-up.", "We do not sell or share your data with third parties, other than the driver for your transfer.", "Ask us on WhatsApp or by email to delete your details at any time."],
    terms: ["Bookings are requests until we confirm them on WhatsApp or Telegram.", "Payment is made on board, by card or cash. Prices shown in other currencies are approximate.", "Departure times may change slightly due to port traffic or weather."],
    cancel: ["Free cancellation up to 24 hours before departure.", "Later cancellations or no-shows may not be rebooked on busy dates.", "If the port authority stops sailings, we move your booking or cancel at no cost."]
  },
  "sticky.from": "from", "chat.online": "Online now", "chat.hi": "Hello! How can we help you plan your evening on the Bosphorus?",
  "bk.title": "Book your table", steps: ["Date & guests", "Extras", "Your details", "Summary"],
  "bk.night": "Dinner cruise", "bk.nye": "New Year's Eve gala",
  "bk.table": "Table", tables: { std: ["Standard", "Good view of the stage"], win: ["Window", "Right by the glass"], vip: ["VIP", "Front row by the stage"] },
  "bk.drinks": "Drinks", drinks: { soft: ["Soft drinks", "Included"], alc: ["Alcohol package", "Wine, beer, rakı"] },
  "bk.transfer": "Hotel transfer", yes: "Yes", no: "No", "bk.area": "Pick-up area",
  "bk.payinfo": "Nothing is charged now. We confirm your table by message and you pay on board.",
  "f.email": "Email (for the card receipt)", "bk.card": "Pay by card now", "bk.payinfo2": "Pay securely by card now (iyzico), or send your request by WhatsApp / Telegram and pay on board.", "bk.payinfo3": "Pay a {pct}% deposit ({dep}) securely by card now and the rest ({rest}) on board. Or send your request by WhatsApp / Telegram and pay everything on board.", "bk.card.dep": "Pay {dep} deposit by card", "sum.dep": "Deposit now ({pct}%)", "sum.rest": "To pay on board", "bk.site": "Send booking request", "req.ok": "Request received", "req.ok.p": "Thank you! Your request number is {ref}.\nWe will confirm your table by WhatsApp or phone shortly. You pay on board.", "req.down": "Your request could not be sent right now. Please send it by WhatsApp.", "f.email2": "Email (for your confirmation)", "err.email": "Please check your email address.", "err.email.card": "Please enter your email address to pay by card.", "pay.down": "Card payment is not available right now. Please send your request by WhatsApp.", "pay.ok": "Payment received", "pay.ok.p": "Thank you! Your booking number is {ref}.\nWe will send your confirmation by WhatsApp shortly.", "pay.fail": "Payment not completed", "pay.fail.p": "No money was taken. You can try again, or send your request by WhatsApp.",
  "bk.back": "Back", "bk.next": "Next",
  "err.date": "Please choose a date.", "err.past": "This date has passed.", "err.closed": "There are no bookings for this date. Please choose another night.", "err.cutoff": "Bookings for tonight close at 19:00. Please message us on WhatsApp.",
  "err.transfer": "Same-day hotel pick-up closes at 17:00.", "err.name": "Please enter your name.", "err.phone": "Please enter a phone number.",
  msg: { hello: "Hello, I would like to book.", product: "Cruise", date: "Date", adults: "Adults", kids: "Children (4–11)", babies: "Babies (0–3)", table: "Table", drinks: "Drinks", transfer: "Transfer", cake: "Cake", name: "Name", phone: "Phone", hotel: "Hotel", note: "Note", total: "Estimated total", ask: "Hello, I have a question about the dinner cruise." }
};

I18N.tr = {
  "hero.online": "Dakikalar içinde yanıt · 09:00–23:30 · her dilde",
  demo: "Önizleme: fiyatlar, telefon, tekne bilgileri ve fotoğraflar geçicidir.",
  promo: "Boğaz'da 2026 yılbaşı galası.", "promo.cta": "Masaları gör →",
  "nav.cruise": "Tur", "nav.menu": "Menü", "nav.boat": "Teknemiz", "nav.show": "Gösteri", "nav.gallery": "Galeri", "nav.reviews": "Yorumlar", "nav.faq": "SSS", "nav.nye": "Yılbaşı",
  "cta.book": "Rezervasyon", "cta.question": "Soru sor",
  "hero.chip": "Yılın her akşamı · Boğaz'da 3 saat",
  "hero.title": "Akşam yemekli Boğaz turu: yemek, canlı Türk gecesi ve iki yakası ışıl ışıl İstanbul",
  "hero.lead": "Dört çeşit Türk yemeği, sahnede halk dansları ve oryantal, masanızın önünden geçen iki kıtanın sarayları ve köprüleri.",
  "hero.cta": "Masanı ayırt", "hero.ask": "WhatsApp'tan sor",
  heroInfo: [
    { b: "20:30 – 23:30", s: "Biniş 20:15'ten itibaren" },
    { b: "Teknede ödeme", s: "Kart veya nakit, kapora yok" },
    { b: "Ücretsiz iptal", s: "24 saat öncesine kadar" }
  ],
  "plan.title": "Gecenizi planlayın", "plan.go": "Devam et",
  "plan.kids": "0–3 yaş ücretsiz · 4–11 yaş {child}.",
  "tag.instant": "WhatsApp'ta onay", "tag.nopre": "Ön ödeme yok",
  "f.date": "Tarih", "f.adults": "Yetişkin", "f.adults.n": "12 yaş ve üstü", "f.kids": "Çocuk", "f.kids.n": "4–11 yaş", "f.babies": "Bebek", "f.babies.n": "0–3 yaş, ücretsiz",
  "f.total": "Tahmini toplam", "f.name": "Ad soyad", "f.phone": "Telefon / WhatsApp", "f.hotel": "Otel (transfer için)", "f.note": "Not (alerji, kutlama…)",
  trust: [
    { b: "Teknede ödeme", s: "Online ödeme yok" },
    { b: "Ücretsiz iptal", s: "24 saat öncesine kadar" },
    { b: "Helal mutfak", s: "İstek üzerine vejetaryen" },
    { b: "Otel transferi", s: "Merkezi semtlerden" },
    { b: "Hızlı yanıt", s: "Her gün 09:00 – 23:30" },
    { b: "Altı dil", s: "Ekibimiz sizin dilinizi konuşur" }
  ],
  "pk.eyebrow": "Tur", "pk.title": "Tek akşam, her şey dahil",
  "pk.popular": "En çok tercih edilen", "pk.when": "3 saat · her gün 20:30",
  "pk.name": "Boğaz'da Yemek ve Gösteri",
  "per.adult": "yetişkin başı", "per.person": "kişi başı", "per.booking": "rezervasyon başı", free: "ücretsiz",
  pkFeat: ["Dört çeşit yemek", "Canlı gösteri ve DJ", "Sınırsız meşrubat"],
  "pk.menu": "Menüde", "pk.addons": "Gecenize ekleyin",
  menu: [
    { n: "Karşılama", d: "Binişte taze meyve suyu" },
    { n: "Soğuk mezeler", d: "Humus, haydari, ezme, yaprak sarma" },
    { n: "Salata", d: "Nar ekşili mevsim yeşillikleri" },
    { n: "Ara sıcak", d: "Sigara böreği" },
    { n: "Ana yemek", d: "Izgara tavuk, dana köfte veya levrek, pilav ile" },
    { n: "Tatlı", d: "Baklava ve mevsim meyveleri" },
    { n: "Çay ve kahve", d: "Türk çayı veya Türk kahvesi" }
  ],
  "ex.drinks": "Alkol paketi (şarap, bira, rakı)", "ex.transfer": "Otelden alış ve bırakış", "ex.window": "Cam kenarı masa", "ex.vip": "Sahne önü VIP masa", "ex.cake": "Kutlama pastası",
  "kids.note": "Çocuklar: 0–3 ücretsiz · 4–11 {child} · 12+ yetişkin fiyatı",
  slides: ["İskeledeki teknemiz", "Cam kenarındaki masanız", "Başlangıçta mezeler", "Sahnede oryantal", "Köprünün altında", "Gece Kız Kulesi"],
  "ev.eyebrow": "Akşam programı", "ev.title": "İskeleden son şarkıya kadar",
  timeline: [
    { t: "19:30", h: "Otelden alış", d: "Transferli misafirler için merkezi semtlerden." },
    { t: "20:15", h: "Biniş", d: "Karşılama içeceği ve adınıza hazır masa." },
    { t: "20:30", h: "Kalkış", d: "Dolmabahçe Sarayı önünden geçerken yemek servisi." },
    { t: "21:15", h: "Gösteri", d: "Sahnede dört bölüm, ardından DJ." },
    { t: "23:30", h: "Dönüş", d: "İskeleye varış, transferli misafirler otellerine." }
  ],
  "how.eyebrow": "Nasıl çalışır", "how.title": "Üç adımda rezervasyon",
  how: [
    { h: "Gecenizi seçin", d: "Tarih, kişi sayısı ve ekstraları seçin. Toplam fiyat anında güncellenir." },
    { h: "WhatsApp'tan gönderin", d: "Talebiniz hazır bir mesaj olarak gelir. Masanızı dakikalar içinde onaylarız." },
    { h: "Keyfini çıkarın, teknede ödeyin", d: "İskeleye gelin, adınızı söyleyin, ödemeyi sonunda kart veya nakit yapın." }
  ],
  "how.cta": "Rezervasyona başla",
  "boat.eyebrow": "Teknemiz", "boat.title": "Boğaz için yapılmış bir yemek yatı",
  "boat.sub": "İki kat: sahnenin olduğu ısıtmalı, cam duvarlı yemek salonu ve köprülerin altında fotoğraf için açık üst güverte.",
  specs: [
    { k: "Uzunluk", c: "length" }, { k: "Kapasite", c: "capacity" }, { k: "Kat", c: "decks" },
    { k: "İklim", v: "Isıtma ve klima" }, { k: "Manzara", v: "Panoramik camlar" }, { k: "Bar", v: "Tam donanımlı bar" }
  ],
  "boat.gallery": "Galeriyi gör →",
  "inc.eyebrow": "Neler dahil", "inc.title": "Dolu dolu bir akşam için her şey",
  inc: [
    { h: "Dört çeşit yemek", d: "Meze, salata, ara sıcak, ana yemek ve tatlı." },
    { h: "Canlı Türk gecesi", d: "Halk dansları, semazen ve oryantal." },
    { h: "Sınırsız meşrubat", d: "Akşam boyunca su, meyve suyu, gazoz, çay ve kahve." },
    { h: "Üç saatlik rota", d: "Tarihi yarımadadan Rumeli Hisarı'na ve geri." },
    { h: "DJ ve dans pisti", d: "Gösteriden sonra pist sizin." },
    { h: "Güler yüzlü ekip", d: "İngilizce, İspanyolca, Rusça, Almanca ve Arapça konuşan ev sahipleri." }
  ],
  "show.eyebrow": "Gösteri", "show.title": "Dört bölüm ve bir dans pisti",
  "show.sub": "Gösteri ana yemekten sonra başlar ve yaklaşık bir buçuk saat sürer.",
  acts: [
    { h: "Semazen", d: "Sema töreni, ağır ve büyüleyici." },
    { h: "Kafkas dansları", d: "Hızlı adımlar ve kılıçlar." },
    { h: "Anadolu halk dansları", d: "Türkiye'nin dört bir yanından renkli kostümler, seyirci de katılır." },
    { h: "Oryantal", d: "Gecenin en çok beklenen anı." },
    { h: "DJ", d: "İskeleye varana kadar Türkçe ve yabancı hitler." }
  ],
  "gal.eyebrow": "Galeri", "gal.title": "Akşamdan kareler",
  gallery: ["İskeledeki teknemiz", "Yemek salonu", "Cam kenarı masa", "Mezeler", "Ana yemek", "Tatlı ve çay", "Semazen", "Halk dansları", "Oryantal", "Gece köprü", "Kız Kulesi", "Üst güverte"],
  "gal.soon": "Fotoğraf yakında",
  "rv.eyebrow": "Yorumlar", "rv.title": "Misafirlerimiz ne diyor",
  "rv.empty": "İlk yorumlarımızı topluyoruz. Okumak ya da yorum bırakmak için:",
  "rv.count": "{n} yorum", "rv.google": "Google yorumları", "rv.trip": "Tripadvisor",
  "why.eyebrow": "Neden biz", "why.title": "Öncesinde, sırasında ve sonrasında yanınızdayız",
  why: [
    { h: "Öncesi", items: ["WhatsApp'ta dakikalar içinde yanıt", "Ön ödeme yok, kaybınız yok", "Otel transferi bizden"] },
    { h: "Sırası", items: ["Adınıza ayrılmış masa", "Özel beslenme önceden hazır", "Kutlamalar anons ve pastayla"] },
    { h: "Sonrası", items: ["Otelinize geri bırakma", "İsterseniz fotoğraflar", "Sonraki İstanbul planlarınızda yardım"] }
  ],
  "nye.eyebrow": "31 Aralık 2026", "nye.title": "Boğaz'da yılbaşı galası",
  "nye.sub": "Gala yemeği, açık bar, canlı gösteri ve DJ, gece yarısı havai fişekleri denizden.",
  tiers: [
    { name: "Standart", items: ["Gala yemeği", "Açık bar", "Canlı gösteri ve DJ"] },
    { name: "Cam kenarı", items: ["Standart'taki her şey", "Cam kenarında masa", "Şampanya ile kadeh kaldırma"] },
    { name: "VIP", items: ["Cam kenarı'ndaki her şey", "Sahne önünde ön masa", "Premium içkiler"] }
  ],
  "nye.book": "Ayırt", "nye.fine": "Masalar sınırlıdır. Masa, WhatsApp'ta onaylandığında ayrılır.",
  "faq.eyebrow": "SSS", "faq.title": "Misafirlerimizin sorduğu sorular",
  faq: [
    { q: "Önceden ödeme yapıyor muyum?", a: "Hayır. WhatsApp veya Telegram'dan rezervasyon yaparsınız, teknede nakit (euro, dolar, TL) ya da kartla ödersiniz." },
    { q: "Nereden biniyoruz?", a: "Onay mesajında konum pini ile belirtilen iskeleden. Lütfen 15 dakika önce gelin." },
    { q: "İptal veya tarih değişikliği yapabilir miyim?", a: "Evet, kalkıştan 24 saat öncesine kadar ücretsiz. Mesaj atmanız yeterli." },
    { q: "Otelden alış var mı?", a: "Evet, Sultanahmet, Sirkeci, Taksim ve Beşiktaş gibi merkezi semtlerden. Aynı gün transfer 17:00'ye kadar ayarlanır." },
    { q: "Bu akşam için rezervasyon yapabilir miyim?", a: "Evet, 19:00'a kadar. Sonrasında WhatsApp'tan yazın, yer durumuna bakalım." },
    { q: "Çocuklar için uygun mu?", a: "Evet. 0–3 yaş ücretsiz, 4–11 yaş indirimli. Çocuk menüsü vardır." },
    { q: "Yemekler helal mi? Vejetaryen var mı?", a: "Tüm etler helaldir. Rezervasyonda belirtirseniz vejetaryen, vegan ve glütensiz menü hazırlanır." },
    { q: "İçecekler dahil mi?", a: "Sınırsız meşrubat, çay ve kahve dahildir. Alkol paket olarak ya da bardan alınabilir." },
    { q: "Kıyafet kuralı var mı?", a: "Şık ve rahat. Akşamları deniz serin olabilir, ince bir ceket getirin." },
    { q: "Hava kötü olursa?", a: "Yemek salonu kapalı ve ısıtmalıdır. Liman otoritesi seferleri durdurursa rezervasyonu taşır ya da ücretsiz iptal ederiz." },
    { q: "Doğum günü veya evlilik teklifi için yardım eder misiniz?", a: "Evet. Rezervasyon notuna yazın: pasta, cam kenarı masa ve anons hazırlarız." },
    { q: "Tekne engelli misafirler için uygun mu?", a: "Yemek salonu ana kattadır. Önceden haber verin, ekibimiz binişte yardımcı olur." }
  ],
  "end.title": "Boğaz'daki masanız sizi bekliyor",
  "end.sub": "İki dakikada rezervasyon, teknede ödeme, 24 saat öncesine kadar ücretsiz iptal.",
  "ft.about": "Yılın her akşamı canlı gösterili Boğaz yemek turları.",
  "ft.explore": "Keşfet", "ft.contact": "İletişim", "ft.legal": "Yasal",
  "lg.privacy": "Gizlilik politikası", "lg.terms": "Şartlar ve koşullar", "lg.cancel": "İptal politikası",
  policy: {
    privacy: ["Gönderdiğiniz bilgileri (ad, telefon, otel) yalnızca rezervasyon ve transfer için kullanırız.", "Verilerinizi transfer şoförü dışında kimseyle paylaşmayız ve satmayız.", "Bilgilerinizin silinmesini istediğiniz zaman WhatsApp veya e-postayla isteyebilirsiniz."],
    terms: ["Rezervasyonlar, WhatsApp veya Telegram'da onaylanana kadar taleptir.", "Ödeme teknede, kart veya nakit yapılır. Diğer para birimlerindeki fiyatlar yaklaşıktır.", "Kalkış saatleri liman trafiği veya hava nedeniyle biraz değişebilir."],
    cancel: ["Kalkıştan 24 saat öncesine kadar ücretsiz iptal.", "Daha geç iptallerde veya gelinmediğinde yoğun tarihlerde yeni tarih verilemeyebilir.", "Liman otoritesi seferleri durdurursa rezervasyonu taşır ya da ücretsiz iptal ederiz."]
  },
  "sticky.from": "", "chat.online": "Şu an çevrimiçi", "chat.hi": "Merhaba! Boğaz'daki akşamınızı planlamanıza nasıl yardımcı olabiliriz?",
  "bk.title": "Masanızı ayırtın", steps: ["Tarih ve kişi", "Ekstralar", "Bilgileriniz", "Özet"],
  "bk.night": "Yemekli tur", "bk.nye": "Yılbaşı galası",
  "bk.table": "Masa", tables: { std: ["Standart", "Sahneyi iyi görür"], win: ["Cam kenarı", "Camın hemen yanında"], vip: ["VIP", "Sahne önü ilk sıra"] },
  "bk.drinks": "İçecekler", drinks: { soft: ["Meşrubat", "Dahil"], alc: ["Alkol paketi", "Şarap, bira, rakı"] },
  "bk.transfer": "Otel transferi", yes: "Evet", no: "Hayır", "bk.area": "Alış bölgesi",
  "bk.payinfo": "Şimdi hiçbir ücret alınmaz. Masanızı mesajla onaylarız, ödemeyi teknede yaparsınız.",
  "f.email": "E-posta (kart makbuzu için)", "bk.card": "Şimdi kartla öde", "bk.payinfo2": "Şimdi kartla güvenle ödeyin (iyzico) ya da talebinizi WhatsApp / Telegram'dan gönderip teknede ödeyin.", "bk.payinfo3": "Şimdi %{pct} kaporayı ({dep}) kartla güvenle ödeyin, kalanını ({rest}) teknede ödeyin. Ya da talebinizi WhatsApp / Telegram'dan gönderip tamamını teknede ödeyin.", "bk.card.dep": "{dep} kaporayı kartla öde", "sum.dep": "Şimdi kapora (%{pct})", "sum.rest": "Teknede ödenecek", "bk.site": "Rezervasyon talebini gönder", "req.ok": "Talebiniz alındı", "req.ok.p": "Teşekkürler! Talep numaranız {ref}.\nMasanızı birazdan WhatsApp ya da telefonla onaylayacağız. Ödeme teknede.", "req.down": "Talebiniz şu an gönderilemedi. Lütfen WhatsApp'tan gönderin.", "f.email2": "E-posta (onay e-postası için)", "err.email": "Lütfen e-posta adresinizi kontrol edin.", "err.email.card": "Kartla ödemek için e-posta adresinizi yazın.", "pay.down": "Kartla ödeme şu an kullanılamıyor. Lütfen talebinizi WhatsApp'tan gönderin.", "pay.ok": "Ödemeniz alındı", "pay.ok.p": "Teşekkürler! Rezervasyon numaranız {ref}.\nOnay mesajını birazdan WhatsApp'tan göndereceğiz.", "pay.fail": "Ödeme tamamlanmadı", "pay.fail.p": "Kartınızdan para çekilmedi. Tekrar deneyebilir ya da talebinizi WhatsApp'tan gönderebilirsiniz.",
  "bk.back": "Geri", "bk.next": "İleri",
  "err.date": "Lütfen bir tarih seçin.", "err.past": "Bu tarih geçti.", "err.closed": "Bu tarih için rezervasyon alınmıyor. Lütfen başka bir gece seçin.", "err.cutoff": "Bu akşam için rezervasyon 19:00'da kapanır. Lütfen WhatsApp'tan yazın.",
  "err.transfer": "Aynı gün otel transferi 17:00'de kapanır.", "err.name": "Lütfen adınızı yazın.", "err.phone": "Lütfen telefon numaranızı yazın.",
  msg: { hello: "Merhaba, rezervasyon yapmak istiyorum.", product: "Tur", date: "Tarih", adults: "Yetişkin", kids: "Çocuk (4–11)", babies: "Bebek (0–3)", table: "Masa", drinks: "İçecek", transfer: "Transfer", cake: "Pasta", name: "İsim", phone: "Telefon", hotel: "Otel", note: "Not", total: "Tahmini toplam", ask: "Merhaba, Boğaz yemek turu hakkında bir sorum var." }
};

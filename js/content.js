/* Business content that changes most often: menu, pier and evening times.
   Edit here; these values replace the matching texts in the language files.
   For lists given as { index: value } only those items are replaced (0 = first). */
(() => {
  const C = {
    en: {
      "hero.chip": "The official Istanbul Dinner Cruise website",
      "off.eyebrow": "Official Website", "off.title": "Book Direct with Istanbul Dinner Cruise",
      "off.sub": "This is our own website. Your request comes straight to our team, and the same team confirms your table and answers your questions.",
      offList: [{ h: "One team from start to finish", d: "You write to the people who arrange your evening." }, { h: "A clear total before you send", d: "Table, drinks and transfer are added up on screen as you choose." }, { h: "Easy to change", d: "Change or cancel free of charge up to 24 hours before, with one message." }],
      "off.channels": "Our official channels", "off.note": "Not sure a message really comes from us? Ask us on this WhatsApp number.",
      offLabels: { site: "Website", mail: "Email", wa: "WhatsApp and phone", ig: "Instagram", lic: "TÜRSAB licence no." },
      quick: ["Tonight", "Tomorrow"],
      showPhotos: ["Whirling dervish", "Anatolian folk dance", "Dancer in traditional costume"],
      "hero.video": "Watch video",
      trust: [{ b: "Turkish cuisine", s: "Vegetarian on request" }, { b: "Family friendly", s: "Babies 0–3 years free" }, { b: "Pay on board", s: "Cash or card · no deposit" }, { b: "Free cancellation", s: "Up to 24 h before" }, { b: "Fast replies", s: "WhatsApp · Every language" }],
      trustLicense: { b: "Licensed operator", s: "TÜRSAB {no}" },
      trustGuests: { b: "{n}+ Guests", s: "Since {y}" },
      trustGuestsNoYear: { b: "{n}+ Guests", s: "With us so far" },
      "boat.watch": "Watch the boat video",
      "pk.sub": "Dinner, the live show and unlimited soft drinks are included. Alcohol and hotel transfer are optional extras.",
      pkPhotos: ["Dinner with a Bosphorus view", "Turkish mezze plate", "Main dishes: chicken, fish or meatballs", "Candlelit window table", "Table for two"],
      "hero.lead": "A full Turkish dinner, folk dances and belly dance on stage, and the palaces and bridges of two continents passing by your table.",
      heroInfo: { 0: { b: "21:00 – 23:45", s: "Boarding from 20:00" } },
      "pk.when": "≈3 Hours · Daily 21:00",
      pkFeat: ["Dinner menu", "Live show and DJ", "Unlimited soft drinks"],
      menu: [
        { n: "Starter", d: "Turkish appetizer mezze plate" },
        { n: "Hot appetizers", d: "The speciality of the day" },
        { n: "Main dishes", d: "Grilled chicken breast, grilled seasonal fish fillet or grilled meatballs, served with vegetables and rice" },
        { n: "Salad", d: "Salad from our garden" },
        { n: "Fruit", d: "Seasonal fresh fruits" },
        { n: "Drinks", d: "Unlimited soft drinks" }
      ],
      timeline: [
        { t: "19:15", h: "Hotel pick-up", d: "For transfer guests, from the central districts." },
        { t: "20:00", h: "Boarding", d: "At Kabataş or Eminönü pier. Show your WhatsApp confirmation and take your table, the mezze is already served." },
        { t: "21:00", h: "Departure and dinner", d: "We sail past Dolmabahçe Palace. The main dish arrives as the lit Bosphorus Bridge comes into view." },
        { t: "22:00", h: "Live show", d: "Whirling dervish, Anatolian folk dances and belly dance, then the DJ." },
        { t: "23:45", h: "Back at the pier", d: "We return to the same pier between 23:45 and 00:00. Transfer guests are taken to their hotel." }
      ],
      inc: { 0: { h: "Dinner menu", d: "Mezze plate, hot appetizer, main dish, garden salad and fresh fruit." }, 2: { h: "Unlimited soft drinks", d: "Water, juice and soft drinks all evening." } },
      gallery: { 0: "Dinner with a Bosphorus view", 1: "Table for two", 2: "Candlelit window table", 3: "Mezze", 4: "Main dishes", 5: "Dining room" },
      faq: { 1: { q: "Where do we board?", a: "Usually at Kabataş or Eminönü pier. The exact pier and a map pin come with your WhatsApp confirmation. Please arrive by 20:00." }, 7: { q: "Are drinks included?", a: "Unlimited soft drinks are included. Alcohol is available as a package or from the bar." } }
    },
    tr: {
      "hero.chip": "Istanbul Dinner Cruise resmi web sitesi",
      "off.eyebrow": "Resmi Web Sitesi", "off.title": "Doğrudan Istanbul Dinner Cruise'dan rezervasyon yapın",
      "off.sub": "Burası bizim kendi sitemiz. Talebiniz doğrudan ekibimize gelir; masanızı onaylayan da sorularınızı yanıtlayan da aynı ekiptir.",
      offList: [{ h: "Baştan sona tek ekip", d: "Akşamınızı hazırlayan kişilerle yazışırsınız." }, { h: "Göndermeden önce net toplam", d: "Masa, içecek ve transfer seçtikçe ekranda toplanır." }, { h: "Değiştirmesi kolay", d: "24 saat öncesine kadar tek mesajla ücretsiz değiştirin veya iptal edin." }],
      "off.channels": "Resmi kanallarımız", "off.note": "Gelen mesajın bizden olduğundan emin değil misiniz? Bu WhatsApp numarasından bize sorun.",
      offLabels: { site: "Web sitesi", mail: "E-posta", wa: "WhatsApp ve telefon", ig: "Instagram", lic: "TÜRSAB belge no" },
      quick: ["Bu akşam", "Yarın"],
      showPhotos: ["Semazen gösterisi", "Anadolu halk dansı", "Geleneksel kostümlü dansçı"],
      "hero.video": "Videoyu izle",
      trust: [{ b: "Türk mutfağı", s: "İsteğe göre vejetaryen" }, { b: "Aileye uygun", s: "0–3 yaş bebekler ücretsiz" }, { b: "Teknede ödeyin", s: "Nakit veya kart · kapora yok" }, { b: "Ücretsiz iptal", s: "24 saat öncesine kadar" }, { b: "Hızlı yanıt", s: "WhatsApp · Her dilde" }],
      trustLicense: { b: "Lisanslı operatör", s: "TÜRSAB {no}" },
      trustGuests: { b: "{n}+ misafir", s: "{y} yılından beri" },
      trustGuestsNoYear: { b: "{n}+ misafir", s: "Bugüne kadar bizimle" },
      "boat.watch": "Teknemizin videosunu izleyin",
      "pk.sub": "Akşam yemeği, canlı gösteri ve sınırsız meşrubat dahil. Alkol ve otel transferi isteğe bağlı ekstradır.",
      pkPhotos: ["Boğaz manzaralı akşam yemeği", "Türk meze tabağı", "Ana yemekler: tavuk, balık veya köfte", "Mum ışığında cam kenarı masa", "İki kişilik masa"],
      "hero.lead": "Zengin bir Türk sofrası, sahnede halk dansları ve oryantal, masanızın önünden geçen iki kıtanın sarayları ve köprüleri.",
      heroInfo: { 0: { b: "21:00 – 23:45", s: "Biniş 20:00'den itibaren" } },
      "pk.when": "≈3 saat · her gün 21:00",
      pkFeat: ["Akşam yemeği menüsü", "Canlı gösteri ve DJ", "Sınırsız meşrubat"],
      menu: [
        { n: "Başlangıç", d: "Türk meze tabağı" },
        { n: "Ara sıcaklar", d: "günün özel lezzeti" },
        { n: "Ana yemekler", d: "ızgara tavuk göğsü, ızgara mevsim balığı fileto veya ızgara köfte; sebze ve pilav ile" },
        { n: "Salata", d: "bahçemizden salata" },
        { n: "Meyve", d: "mevsim meyveleri" },
        { n: "İçecekler", d: "sınırsız meşrubat" }
      ],
      timeline: [
        { t: "19:15", h: "Otelden alış", d: "Transferli misafirler için merkezi semtlerden." },
        { t: "20:00", h: "Biniş", d: "Kabataş veya Eminönü iskelesinde. WhatsApp onayınızı gösterin, masanıza geçin; mezeler hazır." },
        { t: "21:00", h: "Kalkış ve yemek", d: "Dolmabahçe Sarayı önünden geçiyoruz. Işıklı Boğaziçi Köprüsü göründüğünde ana yemek gelir." },
        { t: "22:00", h: "Canlı gösteri", d: "Semazen, Anadolu halk dansları ve oryantal, ardından DJ." },
        { t: "23:45", h: "İskeleye dönüş", d: "23:45 ile 00:00 arasında aynı iskeleye dönüyoruz. Transferli misafirler otellerine bırakılır." }
      ],
      inc: { 0: { h: "Akşam yemeği menüsü", d: "Meze tabağı, ara sıcak, ana yemek, bahçe salatası ve mevsim meyveleri." }, 2: { h: "Sınırsız meşrubat", d: "Akşam boyunca su, meyve suyu ve meşrubat." } },
      gallery: { 0: "Boğaz manzaralı akşam yemeği", 1: "İki kişilik masa", 2: "Mum ışığında cam kenarı", 3: "Mezeler", 4: "Ana yemekler", 5: "Yemek salonu" },
      faq: { 1: { q: "Nereden biniyoruz?", a: "Genellikle Kabataş veya Eminönü iskelesinden. Kesin iskele ve konum pini WhatsApp onayıyla gelir. Lütfen 20:00'de iskelede olun." }, 7: { q: "İçecekler dahil mi?", a: "Sınırsız meşrubat dahildir. Alkol paket olarak ya da bardan alınabilir." } }
    },
    de: {
      "hero.chip": "Die offizielle Website von Istanbul Dinner Cruise",
      "off.eyebrow": "Offizielle Website", "off.title": "Direkt bei Istanbul Dinner Cruise buchen",
      "off.sub": "Dies ist unsere eigene Website. Ihre Anfrage geht direkt an unser Team, und dasselbe Team bestätigt Ihren Tisch und beantwortet Ihre Fragen.",
      offList: [{ h: "Ein Team von Anfang bis Ende", d: "Sie schreiben mit den Menschen, die Ihren Abend vorbereiten." }, { h: "Klarer Gesamtpreis vor dem Absenden", d: "Tisch, Getränke und Transfer werden bei der Auswahl sofort addiert." }, { h: "Einfach zu ändern", d: "Bis 24 Stunden vorher mit einer Nachricht kostenlos ändern oder stornieren." }],
      "off.channels": "Unsere offiziellen Kanäle", "off.note": "Nicht sicher, ob eine Nachricht von uns stammt? Fragen Sie uns unter dieser WhatsApp-Nummer.",
      offLabels: { site: "Website", mail: "E-Mail", wa: "WhatsApp und Telefon", ig: "Instagram", lic: "TÜRSAB-Lizenznr." },
      quick: ["Heute Abend", "Morgen"],
      showPhotos: ["Tanzender Derwisch", "Anatolischer Volkstanz", "Tänzerin in traditioneller Tracht"],
      "hero.video": "Video ansehen",
      trust: [{ b: "Türkische Küche", s: "Vegetarisch auf Wunsch" }, { b: "Familienfreundlich", s: "Babys 0–3 Jahre gratis" }, { b: "Zahlung an Bord", s: "Bar oder Karte · keine Anzahlung" }, { b: "Kostenlos stornieren", s: "Bis 24 h vorher" }, { b: "Schnelle Antwort", s: "WhatsApp · In jeder Sprache" }],
      trustLicense: { b: "Lizenzierter Anbieter", s: "TÜRSAB {no}" },
      trustGuests: { b: "{n}+ Gäste", s: "Seit {y}" },
      trustGuestsNoYear: { b: "{n}+ Gäste", s: "Bisher an Bord" },
      "boat.watch": "Video vom Boot ansehen",
      "pk.sub": "Abendessen, Live-Show und unbegrenzt Softdrinks sind inklusive. Alkohol und Hoteltransfer sind optionale Extras.",
      pkPhotos: ["Abendessen mit Bosporus-Blick", "Türkischer Meze-Teller", "Hauptgerichte: Hähnchen, Fisch oder Köfte", "Fenstertisch bei Kerzenlicht", "Tisch für zwei"],
      "hero.lead": "Ein türkisches Abendessen, Volkstanz und Bauchtanz auf der Bühne, und die Paläste und Brücken zweier Kontinente direkt vor Ihrem Tisch.",
      heroInfo: { 0: { b: "21:00 – 23:45", s: "Einstieg ab 20:00" } },
      "pk.when": "≈3 Std · täglich 21:00",
      pkFeat: ["Abendmenü", "Live-Show und DJ", "Softdrinks unbegrenzt"],
      menu: [
        { n: "Vorspeise", d: "Türkischer Meze-Teller" },
        { n: "Warme Vorspeisen", d: "Spezialität des Tages" },
        { n: "Hauptgerichte", d: "gegrillte Hähnchenbrust, gegrilltes Fischfilet der Saison oder gegrillte Köfte, mit Gemüse und Reis" },
        { n: "Salat", d: "Salat aus unserem Garten" },
        { n: "Obst", d: "frisches Obst der Saison" },
        { n: "Getränke", d: "Softdrinks unbegrenzt" }
      ],
      timeline: [
        { t: "19:15", h: "Abholung im Hotel", d: "Für Transfergäste aus zentralen Vierteln." },
        { t: "20:00", h: "Einstieg", d: "Am Anleger Kabataş oder Eminönü. WhatsApp-Bestätigung zeigen, Platz nehmen, die Meze stehen bereit." },
        { t: "21:00", h: "Ablegen und Essen", d: "Vorbei am Dolmabahçe-Palast. Der Hauptgang kommt, wenn die beleuchtete Bosporus-Brücke auftaucht." },
        { t: "22:00", h: "Live-Show", d: "Tanzender Derwisch, anatolische Volkstänze und Bauchtanz, danach der DJ." },
        { t: "23:45", h: "Zurück am Anleger", d: "Rückkehr zum selben Anleger zwischen 23:45 und 00:00. Transfergäste fahren zum Hotel." }
      ],
      inc: { 0: { h: "Abendmenü", d: "Meze-Teller, warme Vorspeise, Hauptgericht, Gartensalat und frisches Obst." }, 2: { h: "Softdrinks unbegrenzt", d: "Wasser, Saft und Softdrinks den ganzen Abend." } },
      gallery: { 0: "Abendessen mit Bosporus-Blick", 1: "Tisch für zwei", 2: "Fenstertisch bei Kerzenlicht", 3: "Meze", 4: "Hauptgerichte", 5: "Speisesaal" },
      faq: { 1: { q: "Wo steigen wir ein?", a: "Meist am Anleger Kabataş oder Eminönü. Genauer Anleger und Kartenpunkt kommen mit der WhatsApp-Bestätigung. Bitte bis 20:00 da sein." }, 7: { q: "Sind Getränke inklusive?", a: "Softdrinks unbegrenzt. Alkohol als Paket oder an der Bar." } }
    },
    ru: {
      "hero.chip": "Официальный сайт Istanbul Dinner Cruise",
      "off.eyebrow": "Официальный сайт", "off.title": "Бронируйте напрямую у Istanbul Dinner Cruise",
      "off.sub": "Это наш собственный сайт. Ваш запрос приходит сразу нашей команде, и та же команда подтверждает столик и отвечает на вопросы.",
      offList: [{ h: "Одна команда от начала до конца", d: "Вы переписываетесь с теми, кто готовит ваш вечер." }, { h: "Точная сумма до отправки", d: "Столик, напитки и трансфер сразу суммируются на экране." }, { h: "Легко изменить", d: "Бесплатное изменение или отмена за 24 часа, одним сообщением." }],
      "off.channels": "Наши официальные каналы", "off.note": "Не уверены, что сообщение от нас? Спросите нас по этому номеру WhatsApp.",
      offLabels: { site: "Сайт", mail: "E-mail", wa: "WhatsApp и телефон", ig: "Instagram", lic: "Лицензия TÜRSAB №" },
      quick: ["Сегодня", "Завтра"],
      showPhotos: ["Кружащийся дервиш", "Анатолийский народный танец", "Танцовщица в традиционном костюме"],
      "hero.video": "Смотреть видео",
      trust: [{ b: "Турецкая кухня", s: "Вегетарианское по запросу" }, { b: "Для всей семьи", s: "Дети 0–3 лет бесплатно" }, { b: "Оплата на борту", s: "Наличные или карта · без депозита" }, { b: "Бесплатная отмена", s: "За 24 ч" }, { b: "Быстрый ответ", s: "WhatsApp · На любом языке" }],
      trustLicense: { b: "Лицензированный оператор", s: "TÜRSAB {no}" },
      trustGuests: { b: "{n}+ гостей", s: "С {y} года" },
      trustGuestsNoYear: { b: "{n}+ гостей", s: "Уже побывали у нас" },
      "boat.watch": "Смотреть видео о корабле",
      "pk.sub": "Ужин, живое шоу и безлимитные безалкогольные напитки включены. Алкоголь и трансфер оплачиваются отдельно по желанию.",
      pkPhotos: ["Ужин с видом на Босфор", "Турецкое ассорти мезе", "Основные блюда: курица, рыба или кёфте", "Столик у окна при свечах", "Столик на двоих"],
      "hero.lead": "Турецкий ужин, народные танцы и танец живота на сцене, а мимо вашего столика проплывают дворцы и мосты двух континентов.",
      heroInfo: { 0: { b: "21:00 – 23:45", s: "Посадка с 20:00" } },
      "pk.when": "≈3 ч · ежедневно 21:00",
      pkFeat: ["Ужин", "Живое шоу и DJ", "Безлимитные напитки"],
      menu: [
        { n: "Закуска", d: "турецкое ассорти мезе" },
        { n: "Горячие закуски", d: "блюдо дня" },
        { n: "Основные блюда", d: "куриная грудка на гриле, филе сезонной рыбы на гриле или кёфте на гриле, с овощами и рисом" },
        { n: "Салат", d: "салат из нашего сада" },
        { n: "Фрукты", d: "свежие сезонные фрукты" },
        { n: "Напитки", d: "безлимитные безалкогольные напитки" }
      ],
      timeline: [
        { t: "19:15", h: "Трансфер из отеля", d: "Для гостей с трансфером, из центральных районов." },
        { t: "20:00", h: "Посадка", d: "На причале Кабаташ или Эминёню. Покажите подтверждение из WhatsApp, мезе уже на столе." },
        { t: "21:00", h: "Отправление и ужин", d: "Проходим дворец Долмабахче. Основное блюдо подают, когда появляется мост через Босфор в огнях." },
        { t: "22:00", h: "Живое шоу", d: "Кружащийся дервиш, анатолийские народные танцы и танец живота, затем DJ." },
        { t: "23:45", h: "Возвращение", d: "Возвращаемся на тот же причал между 23:45 и 00:00. Гостей с трансфером отвозим в отель." }
      ],
      inc: { 0: { h: "Ужин", d: "Ассорти мезе, горячая закуска, основное блюдо, салат из сада и свежие фрукты." }, 2: { h: "Безлимитные напитки", d: "Вода, сок и безалкогольные напитки весь вечер." } },
      gallery: { 0: "Ужин с видом на Босфор", 1: "Столик на двоих", 2: "Столик у окна при свечах", 3: "Мезе", 4: "Основные блюда", 5: "Зал ресторана" },
      faq: { 1: { q: "Где посадка?", a: "Обычно на причале Кабаташ или Эминёню. Точный причал и метку на карте пришлём с подтверждением в WhatsApp. Приходите к 20:00." }, 7: { q: "Напитки включены?", a: "Безлимитные безалкогольные напитки включены. Алкоголь пакетом или в баре." } }
    },
    es: {
      "hero.chip": "El sitio web oficial de Istanbul Dinner Cruise",
      "off.eyebrow": "Sitio web oficial", "off.title": "Reserva directamente con Istanbul Dinner Cruise",
      "off.sub": "Este es nuestro propio sitio web. Tu solicitud llega directamente a nuestro equipo, que confirma tu mesa y responde a tus preguntas.",
      offList: [{ h: "Un solo equipo de principio a fin", d: "Escribes a las personas que preparan tu noche." }, { h: "Total claro antes de enviar", d: "Mesa, bebidas y traslado se suman en pantalla mientras eliges." }, { h: "Fácil de cambiar", d: "Cambia o cancela gratis hasta 24 horas antes con un solo mensaje." }],
      "off.channels": "Nuestros canales oficiales", "off.note": "¿No sabes si un mensaje es nuestro? Pregúntanos en este número de WhatsApp.",
      offLabels: { site: "Sitio web", mail: "Correo", wa: "WhatsApp y teléfono", ig: "Instagram", lic: "Licencia TÜRSAB n.º" },
      quick: ["Esta noche", "Mañana"],
      showPhotos: ["Derviche giróvago", "Danza folclórica de Anatolia", "Bailarina con traje tradicional"],
      "hero.video": "Ver vídeo",
      trust: [{ b: "Cocina turca", s: "Vegetariano a petición" }, { b: "Para familias", s: "Bebés de 0–3 años gratis" }, { b: "Pago a bordo", s: "Efectivo o tarjeta · sin depósito" }, { b: "Cancelación gratis", s: "Hasta 24 h antes" }, { b: "Respuesta rápida", s: "WhatsApp · En cualquier idioma" }],
      trustLicense: { b: "Operador con licencia", s: "TÜRSAB {no}" },
      trustGuests: { b: "{n}+ huéspedes", s: "Desde {y}" },
      trustGuestsNoYear: { b: "{n}+ huéspedes", s: "Ya navegaron con nosotros" },
      "boat.watch": "Ver el vídeo del barco",
      "pk.sub": "La cena, el espectáculo y los refrescos ilimitados están incluidos. El alcohol y el traslado son extras opcionales.",
      pkPhotos: ["Cena con vistas al Bósforo", "Plato de meze turco", "Platos principales: pollo, pescado o albóndigas", "Mesa junto a la ventana con velas", "Mesa para dos"],
      "hero.lead": "Una cena turca completa, danzas folclóricas y danza del vientre en el escenario, y los palacios y puentes de dos continentes pasando junto a tu mesa.",
      heroInfo: { 0: { b: "21:00 – 23:45", s: "Embarque desde las 20:00" } },
      "pk.when": "≈3 h · cada día 21:00",
      pkFeat: ["Menú de cena", "Espectáculo y DJ", "Refrescos ilimitados"],
      menu: [
        { n: "Entrante", d: "plato de meze turco" },
        { n: "Entrantes calientes", d: "especialidad del día" },
        { n: "Platos principales", d: "pechuga de pollo a la parrilla, filete de pescado de temporada a la parrilla o albóndigas a la parrilla, con verduras y arroz" },
        { n: "Ensalada", d: "ensalada de nuestro huerto" },
        { n: "Fruta", d: "fruta fresca de temporada" },
        { n: "Bebidas", d: "refrescos ilimitados" }
      ],
      timeline: [
        { t: "19:15", h: "Recogida en el hotel", d: "Para quienes reservan traslado, desde los barrios céntricos." },
        { t: "20:00", h: "Embarque", d: "En el muelle de Kabataş o Eminönü. Muestra tu confirmación de WhatsApp y siéntate, el meze ya está servido." },
        { t: "21:00", h: "Salida y cena", d: "Pasamos el Palacio de Dolmabahçe. El plato principal llega cuando aparece el puente del Bósforo iluminado." },
        { t: "22:00", h: "Espectáculo", d: "Derviche giróvago, danzas folclóricas de Anatolia y danza del vientre, después el DJ." },
        { t: "23:45", h: "Regreso al muelle", d: "Volvemos al mismo muelle entre las 23:45 y las 00:00. Los traslados llevan a cada uno a su hotel." }
      ],
      inc: { 0: { h: "Menú de cena", d: "Plato de meze, entrante caliente, plato principal, ensalada del huerto y fruta fresca." }, 2: { h: "Refrescos ilimitados", d: "Agua, zumo y refrescos toda la noche." } },
      gallery: { 0: "Cena con vistas al Bósforo", 1: "Mesa para dos", 2: "Mesa con velas junto a la ventana", 3: "Meze", 4: "Platos principales", 5: "Comedor" },
      faq: { 1: { q: "¿Dónde embarcamos?", a: "Normalmente en el muelle de Kabataş o Eminönü. El muelle exacto y la ubicación llegan con tu confirmación de WhatsApp. Llega antes de las 20:00." }, 7: { q: "¿Las bebidas están incluidas?", a: "Refrescos ilimitados incluidos. El alcohol va en paquete o en el bar." } }
    },
    ar: {
      "hero.chip": "الموقع الرسمي لـ Istanbul Dinner Cruise",
      "off.eyebrow": "الموقع الرسمي", "off.title": "احجز مباشرة مع Istanbul Dinner Cruise",
      "off.sub": "هذا موقعنا الخاص. يصل طلبك مباشرة إلى فريقنا، والفريق نفسه يؤكد طاولتك ويجيب عن أسئلتك.",
      offList: [{ h: "فريق واحد من البداية إلى النهاية", d: "تتواصل مع الأشخاص الذين يجهزون أمسيتك." }, { h: "مجموع واضح قبل الإرسال", d: "تُجمع الطاولة والمشروبات والنقل على الشاشة أثناء اختيارك." }, { h: "تغيير سهل", d: "غيّر أو ألغِ مجاناً حتى 24 ساعة قبل الموعد برسالة واحدة." }],
      "off.channels": "قنواتنا الرسمية", "off.note": "لست متأكداً أن الرسالة منا؟ اسألنا على رقم الواتساب هذا.",
      offLabels: { site: "الموقع", mail: "البريد الإلكتروني", wa: "واتساب والهاتف", ig: "إنستغرام", lic: "رقم ترخيص TÜRSAB" },
      quick: ["الليلة", "غداً"],
      showPhotos: ["الدراويش المولوية", "رقص شعبي أناضولي", "راقصة بزي تقليدي"],
      "hero.video": "شاهد الفيديو",
      trust: [{ b: "مطبخ تركي", s: "نباتي عند الطلب" }, { b: "مناسب للعائلات", s: "الأطفال 0–3 سنوات مجاناً" }, { b: "الدفع على القارب", s: "نقداً أو بطاقة · بدون عربون" }, { b: "إلغاء مجاني", s: "حتى 24 ساعة" }, { b: "رد سريع", s: "واتساب · بكل اللغات" }],
      trustLicense: { b: "مشغل مرخّص", s: "TÜRSAB {no}" },
      trustGuests: { b: "+{n} ضيف", s: "منذ {y}" },
      trustGuestsNoYear: { b: "+{n} ضيف", s: "أبحروا معنا حتى الآن" },
      "boat.watch": "شاهد فيديو القارب",
      "pk.sub": "العشاء والعرض الحي والمشروبات الغازية بلا حدود مشمولة. الكحول والنقل من الفندق إضافات اختيارية.",
      pkPhotos: ["عشاء بإطلالة على البوسفور", "طبق مزة تركية", "الأطباق الرئيسية: دجاج أو سمك أو كفتة", "طاولة بجانب النافذة على ضوء الشموع", "طاولة لشخصين"],
      "hero.lead": "عشاء تركي كامل، رقصات شعبية ورقص شرقي على المسرح، وقصور وجسور قارتين تمر أمام طاولتك.",
      heroInfo: { 0: { b: "21:00 – 23:45", s: "الصعود من 20:00" } },
      "pk.when": "≈3 ساعات · يومياً 21:00",
      pkFeat: ["قائمة العشاء", "عرض حي ودي جي", "مشروبات غازية بلا حدود"],
      menu: [
        { n: "المقبلات", d: "طبق مقبلات (مزة) تركية" },
        { n: "مقبلات ساخنة", d: "طبق اليوم" },
        { n: "الأطباق الرئيسية", d: "صدر دجاج مشوي أو فيليه سمك موسمي مشوي أو كفتة مشوية، مع خضار وأرز" },
        { n: "سلطة", d: "سلطة من حديقتنا" },
        { n: "فواكه", d: "فواكه موسمية طازجة" },
        { n: "المشروبات", d: "مشروبات غازية بلا حدود" }
      ],
      timeline: [
        { t: "19:15", h: "الاستلام من الفندق", d: "لضيوف النقل، من الأحياء المركزية." },
        { t: "20:00", h: "الصعود", d: "من رصيف كاباتاش أو أمينونو. أظهر تأكيد واتساب واجلس، المقبلات جاهزة على الطاولة." },
        { t: "21:00", h: "الإبحار والعشاء", d: "نمر بقصر دولمة بهجة، ويُقدَّم الطبق الرئيسي مع ظهور جسر البوسفور المضاء." },
        { t: "22:00", h: "العرض الحي", d: "المولوية ورقصات الأناضول الشعبية والرقص الشرقي، ثم الدي جي." },
        { t: "23:45", h: "العودة إلى الرصيف", d: "نعود إلى نفس الرصيف بين 23:45 و00:00، ونوصل ضيوف النقل إلى فنادقهم." }
      ],
      inc: { 0: { h: "قائمة العشاء", d: "طبق مزة، مقبلات ساخنة، طبق رئيسي، سلطة الحديقة وفواكه طازجة." }, 2: { h: "مشروبات غازية بلا حدود", d: "ماء وعصير ومشروبات غازية طوال المساء." } },
      gallery: { 0: "عشاء بإطلالة على البوسفور", 1: "طاولة لشخصين", 2: "طاولة على ضوء الشموع", 3: "المزة", 4: "الأطباق الرئيسية", 5: "صالة الطعام" },
      faq: { 1: { q: "من أين نصعد؟", a: "عادة من رصيف كاباتاش أو أمينونو. يصلك الرصيف المحدد وموقع الخريطة مع تأكيد واتساب. يرجى الحضور بحلول 20:00." }, 7: { q: "هل المشروبات مشمولة؟", a: "المشروبات الغازية بلا حدود مشمولة. الكحول متوفر كباقة أو من البار." } }
    }
  };
  /* English headings, labels, buttons, badges, captions and menu items use Title Case;
     sentences (descriptions, answers) stay in sentence case. */
  const MINOR = new Set("a an and as at but by for from in into nor of on or per the to via vs with".split(" "));
  const cap = w => w.replace(/^([^A-Za-z]*)([a-z])/, (m, p, c) => p + c.toUpperCase());
  const tc = str => String(str).split(" ").map((w, i, a) => {
    if (/[A-Z].*[A-Z]/.test(w) || /\d/.test(w)) return w;            // VIP, FAQ, 21:00 …
    const bare = w.toLowerCase().replace(/[^a-z]/g, "");
    const afterColon = i > 0 && /[:·]$/.test(a[i - 1]);
    if (i > 0 && !afterColon && i < a.length - 1 && MINOR.has(bare)) return w.toLowerCase();
    return w.split("-").map(cap).join("-");
  }).join(" ");
  const EN = window.I18N.en;
  const TITLE_KEYS = Object.keys(EN).filter(k => /^(nav|cta)\.|\.(title|eyebrow)$|^(plan\.go|hero\.cta|hero\.ask|hero\.chip|tag\.|pk\.(popular|name|menu|addons)|ex\.|f\.(date|adults|kids|babies|total|name|phone|hotel|note)$|bk\.(night|nye|table|drinks|transfer|area|back|next)|boat\.watch|boat\.gallery|nye\.book|ft\.|lg\.|rv\.(google|trip)|promo\.cta|chat\.online)/.test(k));
  const fixEn = () => {
    TITLE_KEYS.forEach(k => { if (typeof EN[k] === "string") EN[k] = tc(EN[k]); });
    const arr = (k, f) => { if (Array.isArray(EN[k])) EN[k] = EN[k].map(f); };
    ["pkFeat", "pkPhotos", "showPhotos", "gallery", "steps"].forEach(k => arr(k, tc));
    arr("menu", x => ({ n: tc(x.n), d: tc(x.d) }));
    ["heroInfo", "trust"].forEach(k => arr(k, x => ({ ...x, b: tc(x.b) })));
    ["timeline", "how", "inc", "acts", "why"].forEach(k => arr(k, x => ({ ...x, h: tc(x.h) })));
    arr("tiers", x => ({ ...x, name: tc(x.name) }));
    arr("specs", x => ({ ...x, k: tc(x.k), v: x.v && tc(x.v) }));
    ["tables", "drinks"].forEach(k => { for (const o in EN[k]) EN[k][o] = [tc(EN[k][o][0]), EN[k][o][1]]; });
  };
  const isPatch = v => v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).every(k => /^\d+$/.test(k));
  for (const [lang, vals] of Object.entries(C)) {
    const T = window.I18N[lang]; if (!T) continue;
    for (const [k, v] of Object.entries(vals)) {
      if (isPatch(v) && Array.isArray(T[k])) { T[k] = T[k].slice(); for (const [i, x] of Object.entries(v)) T[k][+i] = x; }
      else T[k] = v;
    }
  }
  fixEn();
})();

/* Business details. Edit this file to change prices and contact info.
   Everything marked TODO is a placeholder until the real values are confirmed. */
window.SITE = {
  demo: true,                         // TODO: set to false when real prices/phone/photos are in

  whatsapp: "905414885188",           // WhatsApp number, digits only, with country code
  telegram: "istanbuldinnercruise",   // TODO: Telegram username (without @)
  phone: "+90 541 488 51 88",
  email: "info@istanbuldinnercruise.com",
  address: "Kabataş / Eminönü Pier, Istanbul",

  /* Prices are in EUR. Other currencies are converted with the rates below. */
  prices: {                           // TODO: confirm all prices
    adult: 30, child: 15, baby: 0,    // nightly cruise, per person
    drinks: 15,                       // alcohol package, per adult
    transfer: 5,                      // hotel transfer, per person (babies free)
    window: 10,                       // window table, per booking
    vip: 30,                          // VIP table by the stage, per booking
    cake: 20                          // celebration cake, per booking
  },
  nye: {                              // New Year's Eve gala, 31 December, per person
    date: "2026-12-31",
    std: 165, win: 195, vip: 250, child: 80
  },
  currencies: {                       // TODO: update rates now and then
    EUR: { s: "€", r: 1 },
    USD: { s: "$", r: 1.08 },
    GBP: { s: "£", r: 0.85 },
    TRY: { s: "₺", r: 37 }
  },
  sameDayCutoff: 19,                  // same-day bookings close at this hour (Istanbul time)
  transferCutoff: 17,                 // same-day hotel pick-up closes at this hour
  transferAreas: ["Sultanahmet", "Sirkeci", "Eminönü", "Karaköy", "Beyoğlu / Taksim", "Beşiktaş", "Şişli", "Fatih"],
  maxGuests: 30,

  /* Opening language. By default it is chosen from the visitor's time zone and browser language.
     For a true IP lookup, put here a URL that returns a 2-letter country code as plain text
     (for example a small Cloudflare Worker that returns request.cf.country). Leave "" to skip. */
  geoUrl: "",

  /* Hero background video. Put an .mp4 (and optionally .webm) file in the video/ folder
     and write its path here, e.g. "video/hero.mp4". Leave "" to show the illustration.
     Tips: 10–30 s loop, 1920×1080, under ~8 MB, no sound needed (it plays muted). */
  heroVideo: "video/hero.mp4",
  heroVideoWebm: "",                  // optional, smaller file for Chrome/Android
  heroPoster: "img/hero.jpg",                   // optional still image shown while the video loads, e.g. "img/hero.jpg"

  /* Video in the "Our boat" section: a picture with a play button; the video loads only when clicked. */
  boatVideo: "video/boat.mp4",
  boatPoster: "img/boat-poster.jpg",

  /* Real photos in img/photos/ (NAME.jpg and a small NAME-sm.jpg). Remove a line to fall back to the drawing. */
  /* Show slideshow (img/photos/NAME.jpg + NAME-sm.jpg). Empty list = illustration. */
  showPhotos: ["show-dervish", "show-folk", "show-troupe", "show-couple"],

  photos: {
    "bosphorus-table": "bosphorus-table",
    "mezze": "mezze",
    "main-dishes": "main-dishes",
    "window-table": "window-table",
    "table-for-two": "table-for-two",
    "dining-room": "dining-room",
    "dervish": "dervish",
    "folk-dance": "folk-dance",
    "belly-dance": "belly-dance",
    "bridge-night": "bridge-night",
    "maidens-tower": "maidens-tower",
    "top-deck": "top-deck"
  },

  /* Trust bar. Fill these only with your own real numbers; while empty, other items are shown. */
  license: "",                        // TODO: TÜRSAB licence no., e.g. "A-12345"
  guests: "18000", since: "",         // guest count; since = founding year (optional)

  boat: { length: "38 m", capacity: "250", decks: "2" },  // TODO: real boat specs

  /* Real reviews only. Each: { name, country, stars (1-5), date "2026-11", text }.
     While empty, the reviews section shows links to the review sites instead. */
  reviews: [   // sent by the owner, Dec 2026; shown in the original language
    { name: "Jessica W.", stars: 5, date: "2026-08", text: "Booking through WhatsApp was quick and easy. We paid on board without any hassle. The dinner exceeded our expectations, and the whirling dervish performance beneath the Bosphorus Bridge was truly memorable." },
    { name: "Daniel & Sophie", stars: 5, date: "2026-08", text: "A wonderful evening from beginning to end. Our hotel transfer arrived on time, we enjoyed a lovely window table, and the entertainment created a fantastic atmosphere throughout the night." },
    { name: "Ahmed K.", stars: 5, date: "2026-08", text: "A fantastic experience for our family. The staff were attentive, the food was delicious, and our children were welcomed warmly. Seeing Dolmabahçe Palace illuminated at night was absolutely beautiful." },
    { name: "Natalia V.", stars: 5, date: "2026-07", text: "A beautiful way to celebrate our anniversary. The romantic table decorations, flowers, candles and surprise cake made the evening special. We especially enjoyed the music and dancing after dinner." },
    { name: "Ananya & Arjun", stars: 4, date: "2026-07", text: "Excellent value for money. Our vegetarian meals were arranged without any difficulty. We recommend arriving early if you would like a good window seat." },
    { name: "Adam P.", stars: 5, date: "2026-07", text: "Communication was excellent, and the meeting instructions were very clear. The cruise departed on time, and the traditional Turkish dances and belly dance performance were fantastic." },
    { name: "Haruka S.", stars: 5, date: "2026-06", text: "The team was very helpful and answered our questions in Japanese. Enjoying the illuminated Bosphorus Bridge from the open deck was one of the most memorable moments of our evening." }
  ],
  reviewLinks: { google: "", tripadvisor: "" }   // TODO: profile URLs
};

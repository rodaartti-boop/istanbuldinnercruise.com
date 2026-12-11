/* Business details. Edit this file to change prices and contact info.
   Everything marked TODO is a placeholder until the real values are confirmed. */
window.SITE = {
  demo: true,                         // TODO: set to false when real prices/phone/photos are in

  whatsapp: "905000000000",           // TODO: WhatsApp number, digits only, with country code
  telegram: "istanbuldinnercruise",   // TODO: Telegram username (without @)
  phone: "+90 500 000 00 00",         // TODO
  email: "info@istanbuldinnercruise.com",
  address: "Kabataş Pier, Beşiktaş, Istanbul",  // TODO: real boarding pier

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

  boat: { length: "38 m", capacity: "250", decks: "2" },  // TODO: real boat specs

  /* Real reviews only. Each: { name, country, stars (1-5), date "2026-11", text }.
     While empty, the reviews section shows links to the review sites instead. */
  reviews: [],
  reviewLinks: { google: "", tripadvisor: "" }   // TODO: profile URLs
};

# istanbuldinnercruise.com

Static one-page website for a Bosphorus dinner cruise. No build step: plain HTML, CSS and JavaScript.

## Admin panel
`/admin` (Sveltia CMS, free, GitHub sign-in) edits the JSON files in `data/`; each save is a commit and the host republishes.
- `data/products.json` – tour packages (panel → Ürünler): name, texts, photos, prices, table options, alcohol package, transfer; `nye` renders in the gala section. Price formula: `js/price.js`, shared with the payment server
- `data/settings.json` – extras shared by all tours (transfer, cake), currency rates, contact, transfer areas, trust numbers, real reviews, `reservationsUrl`
- `data/photos.json` – show slideshow, gallery (image + caption in every language + size)
- `data/texts/<lang>.json` – hero, menu, evening programme, trust strip, included items, FAQ for each language
- `js/data.js` loads these over the defaults in `config.js` / `content.js`, then starts `main.js`. **Edit content in `data/` (or the panel), not in `config.js` / `content.js`, or the panel values will win.**
- Uploads go to `img/uploads/` (converted to WebP, max 1800 px).
- Booking requests can also be copied to a Google Sheet: `admin/rezervasyon-apps-script.gs`.
- Owner guide (Turkish): `admin/REHBER.md`.

## Online card payment (iyzico)
Off by default. When `payment.enabled` is true in `data/settings.json` (panel: *Online kartla ödeme*), the booking summary shows **Pay by card**.
- `netlify/functions/odeme-baslat.mjs` – `POST /api/odeme/baslat`: re-computes the price from `data/settings.json` (`netlify/lib/fiyat.mjs`, same formula as `total()` in `js/main.js`), stores the booking in Netlify Blobs, opens an iyzico Checkout Form and returns its `paymentPageUrl`.
- `netlify/functions/odeme-sonuc.mjs` – `POST /api/odeme/sonuc?ref=…`: iyzico's callback. Retrieves the result with the secret key, checks status, basket, currency and amount, marks the booking paid, copies it to the Google Sheet and redirects to `/?odeme=ok&ref=…` or `/?odeme=hata`.
- Environment variables on Netlify: `IYZICO_API_KEY`, `IYZICO_SECRET_KEY`, `TABLO_ANAHTARI` (shared with the Apps Script), optional `IYZICO_BASE_URL` (default sandbox; live `https://api.iyzipay.com`).
- Tests (no network): `npm install && npm test`.
- Needs Netlify (or another host with functions); GitHub Pages can only serve the static part.

## Files
- `index.html` – page structure
- `css/style.css` – design
- `js/config.js` – **prices, WhatsApp number, phone, email** (edit here)
- `js/i18n.js` – English and Turkish texts; `js/i18n-more.js` – German, Russian, Arabic; `js/i18n-es.js` – Spanish
- `js/content.js` – **menu, pier and evening times** in every language (overrides the language files; edit here)
- `js/geo.js` – picks the opening language from the visitor's country (time zone, or `geoUrl` in config for an IP lookup), then browser language, else English
- `js/art.js` – illustrated placeholder pictures (to be replaced by real photos)
- `js/main.js` – language and currency switch, 4-step booking window (WhatsApp / Telegram), carousel, gallery lightbox, chat button, sticky bar

## Before going live
1. Put the real prices, WhatsApp/Telegram, phone, pier, boat specs, currency rates and review links in `js/config.js` and set `demo: false`.
2. Check pier, times and menu texts in `js/i18n.js`.
3. Add real photos (gallery currently shows illustrated placeholders).
4. Optional hero video: put `hero.mp4` in `video/` and set `heroVideo` in `js/config.js`. It plays muted and looped; the illustration shows until it loads.

## Run locally
Open `index.html` in a browser, or `python3 -m http.server` in this folder.

## Hosting
Works on any static host (GitHub Pages, Netlify, Cloudflare Pages). Online card payment needs Netlify (`netlify.toml`).

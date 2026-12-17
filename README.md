# istanbuldinnercruise.com

Static one-page website for a Bosphorus dinner cruise. No build step: plain HTML, CSS and JavaScript.

## Hosting: cPanel (PHP)
Built for shared cPanel hosting (ShockHosting). No build step, no Node on the server.
- `admin/` – admin panel: `index.html` + `admin.js` (forms built from `schema.json`), `api.php` (password login, save `data/*.json`, photo upload with resize to WebP). Each save backs up the old file.
- `api/odeme-baslat.php`, `api/odeme-sonuc.php` – iyzico card payment (Checkout Form). The price is recomputed on the server (`api/lib/price.php`, a PHP copy of `js/price.js`). `api/lib/` is not web-accessible (`.htaccess`).
- Secrets live outside the web root in `~/idc-private/config.php` (template: `tools/cpanel/config.php`): admin password, iyzico keys, sheet key. Card bookings: `~/idc-private/odemeler/`, panel backups: `~/idc-private/yedek/`.
- `tools/build-cpanel-zip.sh` builds the upload zip (`public_html/` + `idc-private/`). Owner guide in Turkish: `admin/REHBER.md`.
- Tests: `php tests/payment-test.php` (payment flow with fake iyzico), `node tests/price-parity.mjs` (page and server prices agree).

## Pages Google reads (SEO)
The page text is drawn by JavaScript, so a ready-made copy of every language is saved as plain HTML:
`index.html` (`/`, English) and `tr.html`, `de.html`, `ru.html`, `es.html`, `ar.html` (`/tr` … `/ar`; `.htaccess` maps the short address to the file).
Each has its own title, description, canonical and `hreflang` links, Open Graph tags and JSON-LD
(TravelAgency, TouristTrip, Event for dated products, FAQPage). `sitemap.xml` lists them; `robots.txt` points to it.
`.htaccess` also sends http:// and www. to the one address `https://istanbuldinnercruise.com` (except `api/`).
Visitors still get the JavaScript, which redraws the page with the latest panel data.

**Edit `tools/page.html`, not the generated pages**, then rebuild them:

```
node tools/prerender.mjs --live   # downloads the live data/*.json, writes the 6 pages + sitemap.xml (needs Playwright)
```

Rebuild after changing the page or texts in `js/`, or after big text changes in the panel
(visitors see panel changes at once anyway; Google also runs the JavaScript, only later).

## Content
- `data/products.json` – tour packages (panel → Ürünler): name, texts, photos, prices, table options, alcohol package, transfer; `nye` renders in the gala section. Price formula: `js/price.js`
- `data/settings.json` – extras shared by all tours (transfer, cake), currency rates, contact, transfer areas, trust numbers, real reviews, `reservationsUrl`, `payment`
- `data/photos.json` – show slideshow, gallery (image + caption in every language + size)
- `data/texts/<lang>.json` – hero, menu, evening programme, trust strip, included items, FAQ for each language
- `js/data.js` loads these over the defaults in `config.js` / `content.js`, then starts `main.js`. **Edit content in `data/` (or the panel), not in `config.js` / `content.js`, or the panel values will win.**
- Booking requests can also be copied to a Google Sheet: `admin/rezervasyon-apps-script.gs`.

## Files
- `tools/page.html` – page structure (template; `index.html` and the language pages are built from it)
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
`python3 -m http.server` in this folder, then open `/index.html` (the short `/tr` addresses need the `.htaccess` rules).

## Hosting
cPanel shared hosting with PHP (see "Hosting: cPanel" above). The static pages alone also work on any static host, without the panel and card payment.

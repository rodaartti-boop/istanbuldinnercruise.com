# istanbuldinnercruise.com

Static one-page website for a Bosphorus dinner cruise. No build step: plain HTML, CSS and JavaScript.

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
Works on any static host (GitHub Pages, Netlify, Cloudflare Pages).

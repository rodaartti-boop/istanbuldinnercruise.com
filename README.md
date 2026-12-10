# istanbuldinnercruise.com

Static one-page website for a Bosphorus dinner cruise. No build step: plain HTML, CSS and JavaScript.

## Files
- `index.html` – page structure
- `css/style.css` – design
- `js/config.js` – **prices, WhatsApp number, phone, email** (edit here)
- `js/i18n.js` – texts in English, Turkish, German, Russian and Arabic
- `js/main.js` – language switch, booking calculator, WhatsApp message, gallery

## Before going live
1. Put the real prices, WhatsApp number and phone in `js/config.js` and set `demo: false`.
2. Check pier, times and menu texts in `js/i18n.js`.
3. Add real photos (gallery currently shows illustrated placeholders).

## Run locally
Open `index.html` in a browser, or `python3 -m http.server` in this folder.

## Hosting
Works on any static host (GitHub Pages, Netlify, Cloudflare Pages).

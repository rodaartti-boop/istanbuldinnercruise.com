/* Builds the ready-made pages that Google reads: index.html (English), tr.html, de.html, ru.html, es.html, ar.html,
   plus sitemap.xml. Each page is tools/page.html with all text already filled in by the site's own JavaScript,
   in one language, with its own title, description, links to the other languages and structured data.
   The JavaScript still runs for visitors and redraws the page with the latest data from the admin panel.

   Run after changing tools/page.html, the texts or the data files:
     node tools/prerender.mjs                 (uses the data/ folder in this repo)
     node tools/prerender.mjs --live          (first downloads data/*.json from the live site)
   Needs Node 18+ and Playwright with Chromium. */
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://istanbuldinnercruise.com/";
const LANGS = ["en", "tr", "de", "ru", "es", "ar"];
const urlOf = l => SITE + (l === "en" ? "" : l);
const fileOf = l => (l === "en" ? "index" : l) + ".html";
const LOCALE = { en: "en_US", tr: "tr_TR", de: "de_DE", ru: "ru_RU", es: "es_ES", ar: "ar_AR" };

/* Title and description shown in Google results. {p} = lowest nightly adult price. */
const META = {
  en: { title: "Istanbul Dinner Cruise on the Bosphorus | Dinner, Live Show & Drinks",
        desc: "Bosphorus dinner cruise in Istanbul: 3 hours on the water with dinner, a live Turkish night show and unlimited soft drinks. From {p} per person. Book by WhatsApp.",
        price: p => "€" + p },
  tr: { title: "İstanbul Boğaz Yemekli Tekne Turu | Akşam Yemeği ve Türk Gecesi",
        desc: "Boğaz'da yemekli tekne turu: akşam yemeği, canlı Türk gecesi gösterisi ve sınırsız meşrubatla 3 saat. Kişi başı {p}'dan başlayan fiyatlar. WhatsApp ile rezervasyon.",
        price: p => "€" + p },
  de: { title: "Bosporus Dinner Cruise Istanbul | Abendessen, Live-Show & Getränke",
        desc: "Dinner-Bootsfahrt auf dem Bosporus in Istanbul: 3 Stunden mit Abendessen, türkischer Live-Show und unbegrenzt Softdrinks. Ab {p} pro Person. Buchung per WhatsApp.",
        price: p => p + " €" },
  ru: { title: "Ужин-круиз по Босфору в Стамбуле | Ужин, шоу и напитки",
        desc: "Вечерний круиз по Босфору в Стамбуле: 3 часа на воде, ужин, живое шоу «Турецкая ночь» и безлимитные безалкогольные напитки. От {p} с человека. Бронь в WhatsApp.",
        price: p => p + " €" },
  es: { title: "Crucero con cena por el Bósforo en Estambul | Cena y espectáculo",
        desc: "Crucero con cena por el Bósforo en Estambul: 3 horas con cena, espectáculo de noche turca en vivo y refrescos ilimitados. Desde {p} por persona. Reserva por WhatsApp.",
        price: p => p + " €" },
  ar: { title: "رحلة عشاء في البوسفور إسطنبول | عشاء وعرض حي ومشروبات",
        desc: "رحلة عشاء بحرية في البوسفور بإسطنبول: 3 ساعات مع العشاء وعرض الليلة التركية الحي ومشروبات غازية بلا حدود. ابتداءً من {p} للشخص. احجز عبر واتساب.",
        price: p => p + " يورو" }
};

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

async function downloadLiveData() {
  const files = ["settings.json", "products.json", "photos.json", ...LANGS.map(l => `texts/${l}.json`)];
  for (const f of files) {
    const r = await fetch(SITE + "data/" + f, { cache: "no-store" });
    if (!r.ok) { console.log("skip", f, r.status); continue; }
    const txt = await r.text(); JSON.parse(txt);
    fs.mkdirSync(path.dirname(path.join(ROOT, "data", f)), { recursive: true });
    fs.writeFileSync(path.join(ROOT, "data", f), txt);
    console.log("data/" + f);
  }
}

/* Small static server over the repo; "/__page-xx.html" is the template marked for language xx. */
function serve(template) {
  const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
    ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".mp4": "video/mp4" };
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, "http://x");
    const m = /^\/__page-([a-z]{2})\.html$/.exec(u.pathname);
    if (m) { res.writeHead(200, { "content-type": TYPES[".html"] }); return res.end(template.replace("<html ", `<html data-page="${m[1]}" `)); }
    if (u.pathname.endsWith(".mp4")) { res.writeHead(404); return res.end(); }   // video is not needed for text
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(ok => srv.listen(0, "127.0.0.1", () => ok(srv)));
}

/* Runs inside the page after the site's JavaScript has drawn it: undoes what only matters while it runs,
   and returns the HTML plus what the structured data needs. */
function snapshot() {
  const de = document.documentElement;
  de.removeAttribute("style");
  document.body.removeAttribute("class");
  document.querySelectorAll('script[src*="js/main.js"]').forEach(s => s.remove());
  const hv = document.getElementById("heroVideo"); hv.innerHTML = ""; hv.hidden = true;
  document.querySelector(".hero").classList.remove("has-video");
  document.querySelectorAll('input[type="date"]').forEach(i => { i.removeAttribute("min"); i.removeAttribute("value"); });
  document.querySelectorAll("dialog[open]").forEach(d => d.removeAttribute("open"));
  document.querySelectorAll("#lang option").forEach(o => o.toggleAttribute("selected", o.value === de.lang));
  document.querySelectorAll("#cur option").forEach(o => o.toggleAttribute("selected", o.value === "EUR"));
  const faq = [...document.querySelectorAll("#faqList details")].map(d => ({ q: d.querySelector("summary").textContent.trim(), a: d.querySelector("p").textContent.trim() }));
  const L = de.lang, lt = o => typeof o === "string" ? o : (o && (o[L] || o.en || o.tr)) || "";
  const S = window.SITE;
  const prods = window.IDC_PRICE.products(window.PRODUCT_LIST, S).map(p => ({ id: p.id, type: p.type, date: p.date, adult: p.adult, child: p.child,
    name: lt(p.name), description: lt(p.description) }));
  const site = { phone: S.phone, whatsapp: S.whatsapp, email: S.email, address: S.address, instagram: S.instagram, since: S.since, license: S.license };
  return { html: "<!DOCTYPE html>\n" + de.outerHTML + "\n", faq, prods, site, h1: document.querySelector("h1").textContent };
}

function headFor(l, d) {
  const daily = d.prods.filter(p => p.type === "daily" && p.adult > 0);
  const from = daily.length ? Math.min(...daily.map(p => p.adult)) : null;
  const M = META[l], desc = M.desc.replace("{p}", from != null ? M.price(from) : "").replace(/ +/g, " ");
  const url = urlOf(l), biz = SITE + "#business";
  const today = new Date().toISOString().slice(0, 10);
  const graph = [
    { "@type": "TravelAgency", "@id": biz, name: "Istanbul Dinner Cruise", url: SITE, logo: SITE + "img/logo-192.png", image: [SITE + "img/hero.jpg"],
      telephone: d.site.phone ? d.site.phone.replace(/[^\d+]/g, "") : undefined, email: d.site.email || undefined,
      address: { "@type": "PostalAddress", streetAddress: d.site.address, addressLocality: "Istanbul", addressCountry: "TR" },
      sameAs: d.site.instagram ? ["https://www.instagram.com/" + d.site.instagram + "/"] : undefined,
      foundingDate: d.site.since || undefined, priceRange: "€€" },
    { "@type": "WebSite", "@id": SITE + "#website", url: SITE, name: "Istanbul Dinner Cruise", inLanguage: LANGS },
    { "@type": "WebPage", "@id": url + "#page", url, name: M.title, description: desc, inLanguage: l,
      isPartOf: { "@id": SITE + "#website" }, about: { "@id": biz }, primaryImageOfPage: SITE + "img/hero.jpg" },
    ...daily.map(p => ({ "@type": "TouristTrip", name: p.name, description: p.description || desc, image: SITE + "img/hero.jpg",
      provider: { "@id": biz },
      offers: { "@type": "Offer", price: p.adult, priceCurrency: "EUR", availability: "https://schema.org/InStock", url } })),
    ...d.prods.filter(p => p.type === "date" && p.date >= today).map(p => ({ "@type": "Event", name: p.name, description: p.description || desc,
      startDate: p.date, eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      image: SITE + "img/hero.jpg", organizer: { "@id": biz },
      location: { "@type": "Place", name: "Bosphorus, Istanbul", address: { "@type": "PostalAddress", streetAddress: d.site.address, addressLocality: "Istanbul", addressCountry: "TR" } },
      offers: { "@type": "Offer", price: p.adult, priceCurrency: "EUR", availability: "https://schema.org/InStock", url: url + "#nye" } })),
    ...(d.faq.length ? [{ "@type": "FAQPage", "@id": url + "#faq", inLanguage: l,
      mainEntity: d.faq.map(x => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }] : [])
  ];
  const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return [
    `<title>${esc(M.title)}</title>`,
    `<meta name="description" content="${esc(desc)}">`,
    `<meta name="robots" content="index, follow, max-image-preview:large">`,
    `<link rel="canonical" href="${url}">`,
    ...LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${urlOf(x)}">`),
    `<link rel="alternate" hreflang="x-default" href="${SITE}">`,
    `<meta name="theme-color" content="#0a1730">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Istanbul Dinner Cruise">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${esc(M.title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:image" content="${SITE}img/hero.jpg">`,
    `<meta property="og:locale" content="${LOCALE[l]}">`,
    ...LANGS.filter(x => x !== l).map(x => `<meta property="og:locale:alternate" content="${LOCALE[x]}">`),
    `<meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json">${ld}</script>`
  ].join("\n");
}

function sitemap() {
  const today = new Date().toISOString().slice(0, 10);
  const alt = LANGS.map(x => `    <xhtml:link rel="alternate" hreflang="${x}" href="${urlOf(x)}"/>`).join("\n") +
    `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}"/>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map(l => `  <url>
    <loc>${urlOf(l)}</loc>
    <lastmod>${today}</lastmod>
${alt}
  </url>`).join("\n")}
</urlset>
`;
}

if (process.argv.includes("--live")) await downloadLiveData();
const template = fs.readFileSync(path.join(ROOT, "tools/page.html"), "utf8");
if (!template.includes("<!--SEO-->")) throw new Error("tools/page.html needs the <!--SEO--> marker in <head>");
const srv = await serve(template);
const base = `http://127.0.0.1:${srv.address().port}/`;
const browser = await chromium.launch();
try {
  for (const l of LANGS) {
    const ctx = await browser.newContext({ timezoneId: "Europe/London", locale: "en-GB", viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(`${base}__page-${l}.html?lang=${l}`, { waitUntil: "load" });
    await page.waitForFunction(lang => document.documentElement.lang === lang && document.querySelector("#faqList details") && document.querySelector("h1").textContent.trim(), l, { timeout: 15000 });
    await page.waitForTimeout(300);
    if (errors.length) throw new Error(`${l}: ${errors.join("; ")}`);
    const d = await page.evaluate(snapshot);
    const html = d.html.replace("<!--SEO-->", headFor(l, d));
    fs.writeFileSync(path.join(ROOT, fileOf(l)), html);
    console.log(fileOf(l).padEnd(11), (html.length / 1024).toFixed(0) + " KB", "·", d.h1);
    await ctx.close();
  }
} finally {
  await browser.close(); srv.close();
}
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap());
console.log("sitemap.xml");

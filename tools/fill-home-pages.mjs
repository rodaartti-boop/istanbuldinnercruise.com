/* Usage: node tools/fill-home-pages.mjs <site folder with live html + data> <output folder>
   Renders the 6 home pages with the live data and writes the filled <body> back, keeping each <head> (edited in the panel) as is. */
// Fills the JS-only sections of the 6 language home pages with the text the site's JS draws, keeping each file's <head> as is.
import { createRequire } from "node:module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const ROOT = process.argv[2], OUT = process.argv[3];
const PAGES = { en: "index", tr: "tr", de: "de", ru: "ru", es: "es", ar: "ar" };
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2" };
const srv = http.createServer((req, res) => { const u = new URL(req.url, "http://x"); let p = decodeURIComponent(u.pathname);
  if (p.endsWith(".mp4") || p.endsWith(".webm")) { res.writeHead(404); return res.end(); }
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
await new Promise(ok => srv.listen(0, "127.0.0.1", ok)); const base = `http://127.0.0.1:${srv.address().port}/`;
function snapshot() {
  document.body.removeAttribute("class");
  document.querySelectorAll('script[src*="js/main.js"]').forEach(s => s.remove());
  const hv = document.getElementById("heroVideo"); if (hv) { hv.innerHTML = ""; hv.hidden = false; hv.setAttribute("style", "background:#0a1730 url(img/hero.jpg) center/cover"); }   // photo from the first paint, never the drawn ship
  document.querySelector(".hero")?.classList.add("has-video");
  document.querySelectorAll('input[type="date"]').forEach(i => { i.removeAttribute("min"); i.removeAttribute("value"); });
  document.querySelectorAll("[data-quick]").forEach(q => { q.innerHTML = ""; q.hidden = false; });   // dates are drawn in the browser
  document.querySelectorAll("dialog[open]").forEach(d => d.removeAttribute("open"));
  document.querySelectorAll("#lang option").forEach(o => o.toggleAttribute("selected", o.value === document.documentElement.lang));
  document.querySelectorAll("#cur option").forEach(o => o.toggleAttribute("selected", o.value === "EUR"));
  return document.body.outerHTML;
}
const browser = await chromium.launch();
for (const [l, f] of Object.entries(PAGES)) {
  const ctx = await browser.newContext({ timezoneId: "Europe/London", locale: "en-GB", viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage(); const errors = []; page.on("pageerror", e => errors.push(e.message));
  await page.route(/^(?!http:\/\/127\.0\.0\.1)/, r => r.abort());   // no outside requests (fonts, geo)
  await page.goto(`${base}${f}.html${l === "en" ? "?lang=en" : ""}`, { waitUntil: "load" });
  await page.waitForFunction(lang => document.documentElement.lang === lang && document.querySelector("#faqList details") && document.querySelector("#pkgs")?.children.length, l, { timeout: 20000 });
  await page.waitForTimeout(800);
  if (errors.length) throw new Error(l + ": " + errors.join("; "));
  const body = await page.evaluate(snapshot);
  const src = fs.readFileSync(path.join(ROOT, f + ".html"), "utf8");
  const a = src.indexOf("<body"), b = src.lastIndexOf("</body>") + 7;
  const out = src.slice(0, a) + body + src.slice(b);
  fs.writeFileSync(path.join(OUT, f + ".html"), out);
  console.log(f, (src.length / 1024).toFixed(0) + "KB ->", (out.length / 1024).toFixed(0) + "KB");
  await ctx.close();
}
await browser.close(); srv.close();

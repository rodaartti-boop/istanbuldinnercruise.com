/* Run: npm test   (no network: iyzico, the site and the Google Sheet are faked) */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { total, clean, amount } from "../lib/fiyat.mjs";
import { authHeader, money } from "../lib/iyzico.mjs";
import { handle as baslat } from "../functions/odeme-baslat.mjs";
import { handle as sonuc } from "../functions/odeme-sonuc.mjs";

const SETTINGS = JSON.parse(readFileSync(new URL("../../data/settings.json", import.meta.url)));
const PRODUCTS = JSON.parse(readFileSync(new URL("../../data/products.json", import.meta.url))).products;
const S = { ...SETTINGS, products: PRODUCTS, payment: { enabled: true, currency: "EUR" }, reservationsUrl: "https://script.google.com/macros/s/X/exec" };
const ENV = { IYZICO_API_KEY: "sandbox-key", IYZICO_SECRET_KEY: "sandbox-secret", TABLO_ANAHTARI: "k123" };
const NOW = { date: "2026-12-12", hour: 10 };
const BOOK = { product: "night", date: "2026-12-20", adults: 2, kids: 1, babies: 0, table: "win", drinks: "alc", transfer: true, area: "Sultanahmet", cake: false,
  name: "Anna Maria Schmidt", phone: "+49 170 1234567", email: "anna@example.com", hotel: "Hotel Arcadia", note: "", lang: "de" };

const memDb = () => { const m = new Map(); return { m, setJSON: async (k, v) => m.set(k, structuredClone(v)), get: async k => (m.has(k) ? structuredClone(m.get(k)) : null) }; };
function fakeFetch(settings, iyz) {
  const calls = [];
  const f = async (url, opt = {}) => {
    calls.push({ url, opt });
    if (url.endsWith("/data/settings.json")) return new Response(JSON.stringify(settings));
    if (url.endsWith("/data/products.json")) return settings.products ? new Response(JSON.stringify({ products: settings.products })) : new Response("", { status: 404 });
    if (url.startsWith("https://sandbox-api.iyzipay.com")) return new Response(JSON.stringify(iyz(url, JSON.parse(opt.body), opt)));
    if (url.startsWith("https://script.google.com")) return new Response("ok");
    throw new Error("unexpected " + url);
  };
  f.calls = calls;
  return f;
}
const post = (url, body) => new Request(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("price matches the site's formula", () => {
  // 2 adults 30 + 1 child 15 + alcohol 2x15 + window 10 + transfer 3x5 = 130
  assert.equal(total(BOOK, S), 130);
  assert.equal(total({ ...BOOK, product: "nye", table: "vip", transfer: false }, S), 2 * 250 + 80);
  assert.deepEqual(amount(130, { ...S, payment: { currency: "TRY" } }), { currency: "TRY", price: 4810 });
  assert.equal(money(60), "60.0"); assert.equal(money(61.255), "61.26");
});

test("booking checks", () => {
  assert.equal(clean({ ...BOOK, email: "x" }, S, NOW).err, "email");
  assert.equal(clean({ ...BOOK, date: "2026-12-01" }, S, NOW).err, "past");
  assert.equal(clean({ ...BOOK, date: "2026-12-12" }, S, { date: "2026-12-12", hour: 20 }).err, "cutoff");
  assert.equal(clean({ ...BOOK, adults: 0 }, S, NOW).err, "bad");
  assert.equal(clean({ ...BOOK, area: "Mars" }, S, NOW).err, "bad");
  assert.equal(clean({ ...BOOK, product: "nye", date: "2027-01-05" }, S, NOW).b.date, PRODUCTS.find(p => p.id === "nye").date);
});

test("IYZWSv2 header", () => {
  const h = authHeader({ apiKey: "a", secretKey: "s" }, "/p", "{}", "r1");
  const sig = createHmac("sha256", "s").update("r1/p{}").digest("hex");
  assert.equal(h, "IYZWSv2 " + Buffer.from(`apiKey:a&randomKey:r1&signature:${sig}`).toString("base64"));
});

test("full payment: start, pay, callback, sheet", async () => {
  const db = memDb();
  let init;
  const f = fakeFetch(S, (url, body, opt) => {
    assert.match(opt.headers.Authorization, /^IYZWSv2 /);
    if (url.endsWith("/initialize/auth/ecom")) { init = body; return { status: "success", token: "tok-1", paymentPageUrl: "https://sandbox-cpp.iyzipay.com?token=tok-1" }; }
    return { status: "success", paymentStatus: "SUCCESS", fraudStatus: 1, basketId: body.conversationId, price: 130, paidPrice: 130, currency: "EUR", paymentId: "999" };
  });
  const r = await baslat(post("https://site.test/api/odeme/baslat", { ...BOOK, total: 1 }), { fetchFn: f, db, env: ENV, now: NOW });
  const d = await r.json();
  assert.equal(r.status, 200);
  assert.equal(d.url, "https://sandbox-cpp.iyzipay.com?token=tok-1");
  assert.equal(init.price, "130.0"); assert.equal(init.paidPrice, "130.0"); assert.equal(init.currency, "EUR");
  assert.equal(init.basketItems[0].price, "130.0");
  assert.equal(init.buyer.name, "Anna Maria"); assert.equal(init.buyer.surname, "Schmidt");
  assert.equal(init.callbackUrl, `https://site.test/api/odeme/sonuc?ref=${d.ref}`);
  assert.equal(db.m.get(d.ref).state, "bekliyor");

  const cb = new Request(`https://site.test/api/odeme/sonuc?ref=${d.ref}`, { method: "POST", body: new URLSearchParams({ token: "tok-1" }) });
  const r2 = await sonuc(cb, { fetchFn: f, db, env: ENV });
  assert.equal(r2.status, 303);
  assert.equal(r2.headers.get("Location"), `https://site.test/?odeme=ok&ref=${d.ref}&lang=de`);
  assert.equal(db.m.get(d.ref).state, "odendi");
  const sheet = f.calls.find(c => c.url.startsWith("https://script.google.com"));
  const row = JSON.parse(sheet.opt.body);
  assert.equal(row.channel, "Kart ödeme"); assert.equal(row.paid, "130 EUR"); assert.equal(row.key, "k123"); assert.equal(row.ref, d.ref);

  // iyzico or the guest hitting the callback again does not log twice
  const n = f.calls.length;
  const r3 = await sonuc(new Request(cb.url, { method: "POST", body: new URLSearchParams({ token: "tok-1" }) }), { fetchFn: f, db, env: ENV });
  assert.equal(r3.headers.get("Location"), `https://site.test/?odeme=ok&ref=${d.ref}&lang=de`);
  assert.equal(f.calls.length, n);
});

test("failed or tampered payments are not marked paid", async () => {
  for (const bad of [{ paymentStatus: "FAILURE" }, { price: 1 }, { currency: "TRY" }, { basketId: "IDC-OTHER1" }, { status: "failure" }]) {
    const db = memDb();
    const f = fakeFetch(S, (url, body) => url.endsWith("/initialize/auth/ecom")
      ? { status: "success", token: "tok-2", paymentPageUrl: "https://x" }
      : { status: "success", paymentStatus: "SUCCESS", basketId: body.conversationId, price: 130, paidPrice: 130, currency: "EUR", ...bad });
    const { ref } = await (await baslat(post("https://site.test/api/odeme/baslat", BOOK), { fetchFn: f, db, env: ENV, now: NOW })).json();
    const r = await sonuc(new Request(`https://site.test/api/odeme/sonuc?ref=${ref}`, { method: "POST", body: new URLSearchParams({ token: "tok-2" }) }), { fetchFn: f, db, env: ENV });
    assert.match(r.headers.get("Location"), /odeme=hata/, JSON.stringify(bad));
    assert.equal(db.m.get(ref).state, "basarisiz");
    assert.ok(!f.calls.some(c => c.url.startsWith("https://script.google.com")));
  }
  // wrong token
  const db = memDb();
  const f = fakeFetch(S, () => ({ status: "success", token: "tok-3", paymentPageUrl: "https://x" }));
  const { ref } = await (await baslat(post("https://site.test/api/odeme/baslat", BOOK), { fetchFn: f, db, env: ENV, now: NOW })).json();
  const r = await sonuc(new Request(`https://site.test/api/odeme/sonuc?ref=${ref}`, { method: "POST", body: new URLSearchParams({ token: "nope" }) }), { fetchFn: f, db, env: ENV });
  assert.match(r.headers.get("Location"), /odeme=hata/);
});

test("off when the panel switch is off or keys are missing", async () => {
  const db = memDb();
  const f = fakeFetch({ ...S, payment: { enabled: false } }, () => { throw new Error("must not call iyzico"); });
  assert.equal((await baslat(post("https://site.test/api/odeme/baslat", BOOK), { fetchFn: f, db, env: ENV, now: NOW })).status, 503);
  assert.equal((await baslat(post("https://site.test/api/odeme/baslat", BOOK), { fetchFn: fakeFetch(S, () => ({})), db, env: {}, now: NOW })).status, 503);
});

test("products from the panel drive the price and the checks", async () => {
  const tour = { id: "gun-batimi", active: true, type: "daily", name: { tr: "Gün batımı turu", en: "Sunset cruise" },
    prices: { adult: 40, child: 20, baby: 0 }, tables: { mode: "booking", win: 5, vip: "" }, drinks: "", transfer: false };
  const P2 = [...PRODUCTS.map(p => p.id === "night" ? { ...p, prices: { ...p.prices, adult: 35 } } : p), tour, { ...tour, id: "kapali", active: false }];
  const S2 = { ...S, products: P2 };
  // price change in the panel: 2 x 35 + 15 + 2 x 15 + 10 + 3 x 5 = 140
  assert.equal(total(BOOK, S2), 140);
  // new tour: no alcohol, no transfer, no VIP offered
  const b = { ...BOOK, product: "gun-batimi", table: "win" };
  const c = clean(b, S2, NOW).b;
  assert.equal(c.drinks, "soft"); assert.equal(c.transfer, false);
  assert.equal(total(c, S2), 2 * 40 + 20 + 5);
  assert.equal(clean({ ...b, table: "vip" }, S2, NOW).err, "bad");
  assert.equal(clean({ ...BOOK, product: "kapali" }, S2, NOW).err, "bad");
  assert.equal(clean({ ...BOOK, product: "yok" }, S2, NOW).err, "bad");
  // the server reads data/products.json and charges the new price
  let init;
  const f = fakeFetch(S2, (url, body) => { init = body; return { status: "success", token: "t", paymentPageUrl: "https://x" }; });
  const r = await baslat(post("https://site.test/api/odeme/baslat", { ...b, total: 1 }), { fetchFn: f, db: memDb(), env: ENV, now: NOW });
  assert.equal(r.status, 200);
  assert.equal(init.price, "105.0");
  assert.equal(init.basketItems[0].name, "Sunset cruise 2026-12-20");
  assert.equal(init.basketItems[0].id, "gun-batimi");
});

test("without data/products.json the old prices in settings still work", () => {
  const old = { prices: { adult: 30, child: 15, baby: 0, drinks: 15, transfer: 5, window: 10, vip: 30, cake: 20 }, nye: { date: "2026-12-31", std: 165, win: 195, vip: 250, child: 80 } };
  assert.equal(total(BOOK, old), 130);
  assert.equal(total({ ...BOOK, product: "nye", table: "vip", transfer: false }, old), 2 * 250 + 80);
});

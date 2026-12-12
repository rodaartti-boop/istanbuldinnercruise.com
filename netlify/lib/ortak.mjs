/* Shared helpers for the payment functions. */
import { getStore } from "@netlify/blobs";
import { productsOf } from "./fiyat.mjs";

/* Prices and settings as the panel saved them on the live site:
   data/settings.json, plus the tours in data/products.json (S.products). */
export async function loadSettings(origin, fetchFn = fetch) {
  const get = f => fetchFn(origin + f, { headers: { "Cache-Control": "no-cache" } });
  const r = await get("/data/settings.json");
  if (!r.ok) throw new Error("settings " + r.status);
  const S = await r.json();
  const rp = await get("/data/products.json").catch(() => null);
  if (rp && rp.ok) {
    const d = await rp.json();
    if (!Array.isArray(d.products)) throw new Error("products");
    S.products = d.products;
  } else if (rp && rp.status !== 404) throw new Error("products " + rp.status);
  const ok = n => n == null || n === "" || (typeof n === "number" && n >= 0);
  const prods = productsOf(S);
  if (!prods.length || !prods.every(p => [p.adult, p.child, p.baby, p.win, p.vip, p.drinks].every(ok))) throw new Error("product prices");
  if (![S.prices?.transfer, S.prices?.cake].every(ok)) throw new Error("settings prices");
  return S;
}

/* Paid and pending card bookings, kept by Netlify (Blobs), one entry per booking number. */
export const store = () => getStore({ name: "odemeler", consistency: "strong" });

/* Copy to the owner's Google Sheet (same Apps Script as the WhatsApp/Telegram requests). Never throws. */
export async function logToSheet(S, row, fetchFn = fetch) {
  if (!/^https:\/\/script\.google\.com\//.test(S.reservationsUrl || "")) return;
  try {
    await fetchFn(S.reservationsUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(row), redirect: "follow" });
  } catch (e) { console.error("sheet", e.message); }
}

export const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

/* Booking number shown to the guest, e.g. IDC-7K3M9Q */
export function newRef() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "IDC-" + Array.from(crypto.getRandomValues(new Uint8Array(6)), x => a[x % a.length]).join("");
}

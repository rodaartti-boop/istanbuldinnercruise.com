/* POST /api/odeme/sonuc?ref=IDC-...
   iyzico sends the guest's browser here after the payment page (success or failure) with a token.
   We ask iyzico for the result with our secret key (the browser's word is never trusted),
   check the amount, mark the booking paid, copy it to the Google Sheet and send the guest
   back to the site with ?odeme=ok or ?odeme=hata. */
import { keys, retrieve } from "../lib/iyzico.mjs";
import { loadSettings, store, logToSheet } from "../lib/ortak.mjs";
import { productOf } from "../lib/fiyat.mjs";

const back = (origin, q) => new Response(null, { status: 303, headers: { Location: `${origin}/?${q}`, "Cache-Control": "no-store" } });

export async function handle(req, deps = {}) {
  const { fetchFn = fetch, db = store(), env = process.env } = deps;
  const url = new URL(req.url), origin = url.origin;
  const ref = (url.searchParams.get("ref") || "").slice(0, 20);
  if (req.method !== "POST" || !/^IDC-[A-Z0-9]{6}$/.test(ref)) return back(origin, "odeme=hata");

  const k = keys(env);
  const rec = await db.get(ref, { type: "json" });
  if (!k || !rec) return back(origin, "odeme=hata");
  const lang = /^[a-z]{2}$/.test(rec.booking?.lang || "") ? `&lang=${rec.booking.lang}` : "";
  if (rec.state === "odendi") return back(origin, `odeme=ok&ref=${ref}${lang}`);

  let token = "";
  try { token = String((await req.formData()).get("token") || ""); } catch (e) {}
  if (!token || token !== rec.token) return back(origin, `odeme=hata&ref=${ref}${lang}`);

  const r = await retrieve(k, { locale: "tr", conversationId: ref, token }, fetchFn);
  const ok = r.status === "success" && r.paymentStatus === "SUCCESS" && r.basketId === ref
    && r.currency === rec.currency && Math.abs(Number(r.price) - rec.price) < 0.01
    && (r.fraudStatus == null || Number(r.fraudStatus) === 1);
  if (!ok) {
    console.error("payment not ok", ref, r.status, r.paymentStatus, r.errorCode, r.errorMessage);
    await db.setJSON(ref, { ...rec, state: "basarisiz", tried: new Date().toISOString(), error: r.errorMessage || r.paymentStatus || "" });
    return back(origin, `odeme=hata&ref=${ref}${lang}`);
  }

  const paid = { ...rec, state: "odendi", paidAt: new Date().toISOString(), paymentId: r.paymentId, paidPrice: Number(r.paidPrice) };
  await db.setJSON(ref, paid);

  try {
    const S = await loadSettings(origin, fetchFn);
    const b = rec.booking;
    await logToSheet(S, {
      channel: "Kart ödeme", product: b.product, date: b.date, adults: b.adults, kids: b.kids, babies: b.babies, table: b.table,
      productName: (productOf(b.product, S)?.name || {}).tr || "", drinks: productOf(b.product, S)?.drinks ? b.drinks : "", transfer: b.transfer ? b.area : "", cake: b.cake,
      name: b.name, phone: b.phone, hotel: b.hotel, note: b.note, totalEur: rec.totalEur, currency: rec.currency, lang: b.lang,
      email: b.email, paid: `${paid.paidPrice} ${rec.currency}`, ref, paymentId: r.paymentId, key: env.TABLO_ANAHTARI || ""
    }, fetchFn);
  } catch (e) { console.error("sheet copy", e.message); }

  return back(origin, `odeme=ok&ref=${ref}${lang}`);
}

export default req => handle(req);
export const config = { path: "/api/odeme/sonuc" };

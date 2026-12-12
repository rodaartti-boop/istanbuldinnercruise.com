/* POST /api/odeme/baslat
   The booking window sends the booking here when the guest presses "Pay by card".
   Works out the price from data/settings.json, saves the booking, opens an iyzico payment page
   and returns its address. The guest pays on iyzico's page, then iyzico calls /api/odeme/sonuc. */
import { clean, total, amount, productOf } from "../lib/fiyat.mjs";
import { keys, initialize, money } from "../lib/iyzico.mjs";
import { loadSettings, store, json, newRef } from "../lib/ortak.mjs";

const PRODUCT_NAME = { night: "Bosphorus dinner cruise", nye: "New Year's Eve gala cruise" };
const nameOf = (p, id) => String((p && p.name && (p.name.en || p.name.tr)) || PRODUCT_NAME[id] || id).slice(0, 80);

export async function handle(req, deps = {}) {
  const { fetchFn = fetch, db = store(), env = process.env, now } = deps;
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const k = keys(env);
  if (!k) return json({ error: "off" }, 503);
  const origin = new URL(req.url).origin;

  let S;
  try { S = await loadSettings(origin, fetchFn); } catch (e) { console.error(e.message); return json({ error: "server" }, 500); }
  if (!S.payment?.enabled) return json({ error: "off" }, 503);

  let raw;
  try { raw = await req.json(); } catch (e) { return json({ error: "bad" }, 400); }
  const { b, err } = clean(raw, S, now);
  if (err) return json({ error: err }, 400);

  const totalEur = total(b, S);
  if (!(totalEur > 0)) return json({ error: "bad" }, 400);
  const { currency, price } = amount(totalEur, S);
  const ref = newRef();
  const ip = req.headers.get("x-nf-client-connection-ip") || (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "85.34.78.112";
  const parts = b.name.split(/\s+/);
  const surname = parts.length > 1 ? parts.pop() : parts[0];
  const address = b.hotel || "Istanbul";
  const item = `${nameOf(productOf(b.product, S), b.product)} ${b.date}`;

  const res = await initialize(k, {
    locale: b.lang === "tr" ? "tr" : "en",
    conversationId: ref,
    price: money(price),
    paidPrice: money(price),
    currency,
    basketId: ref,
    paymentGroup: "PRODUCT",
    callbackUrl: `${origin}/api/odeme/sonuc?ref=${ref}`,
    enabledInstallments: [1],
    buyer: {
      id: ref, name: parts.join(" "), surname, email: b.email, gsmNumber: b.phone.replace(/[^\d+]/g, ""),
      identityNumber: "11111111111",   // iyzico accepts this for guests without a Turkish ID number
      registrationAddress: address, city: "Istanbul", country: "Turkey", ip
    },
    billingAddress: { contactName: b.name, city: "Istanbul", country: "Turkey", address },
    basketItems: [{ id: b.product, name: item, category1: "Tour", itemType: "VIRTUAL", price: money(price) }]
  }, fetchFn);

  if (res.status !== "success" || !res.paymentPageUrl) {
    console.error("iyzico initialize", res.errorCode, res.errorMessage);
    return json({ error: "provider" }, 502);
  }
  await db.setJSON(ref, { ref, state: "bekliyor", created: new Date().toISOString(), booking: b, totalEur, currency, price, token: res.token });
  return json({ url: res.paymentPageUrl, ref });
}

export default req => handle(req);
export const config = { path: "/api/odeme/baslat" };

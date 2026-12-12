/* Price and booking checks on the server. The price is always worked out here
   from data/settings.json, never taken from the browser.
   Keep total() the same as total() in js/main.js. */

export const PRODUCTS = ["night", "nye"];
export const TABLES = ["std", "win", "vip"];
export const DRINKS = ["soft", "alc"];
export const CURRENCIES = ["EUR", "USD", "GBP", "TRY"];

export function total(b, S) {
  const P = S.prices, N = S.nye;
  const pax = b.adults + b.kids;
  let x = b.transfer ? pax * P.transfer : 0;
  if (b.cake) x += P.cake;
  if (b.product === "nye") return x + b.adults * N[b.table] + b.kids * N.child;
  x += b.adults * P.adult + b.kids * P.child + b.babies * P.baby;
  if (b.drinks === "alc") x += b.adults * P.drinks;
  if (b.table === "win") x += P.window;
  if (b.table === "vip") x += P.vip;
  return x;
}

/* Amount to charge, in the currency set in the panel (EUR by default), with 2 decimals. */
export function amount(totalEur, S) {
  const cur = CURRENCIES.includes(S.payment?.currency) ? S.payment.currency : "EUR";
  const rate = cur === "EUR" ? 1 : +(S.rates || {})[cur];
  if (!(rate > 0)) throw new Error("rate");
  return { currency: cur, price: Math.round(totalEur * rate * 100) / 100 };
}

export function istNow(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false }).formatToParts(d).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: +p.hour % 24 };
}

const str = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
const int = v => { const n = Number(v); return Number.isInteger(n) ? n : NaN; };

/* Cleans the booking sent by the browser. Returns { b } or { err } (an error code the page translates). */
export function clean(raw, S, now = istNow()) {
  if (!raw || typeof raw !== "object") return { err: "bad" };
  const b = {
    product: raw.product, table: raw.table, drinks: raw.drinks,
    adults: int(raw.adults), kids: int(raw.kids), babies: int(raw.babies),
    transfer: raw.transfer === true, cake: raw.cake === true,
    date: str(raw.date, 10), area: str(raw.area, 60),
    name: str(raw.name, 80), phone: str(raw.phone, 30), email: str(raw.email, 100),
    hotel: str(raw.hotel, 120), note: str(raw.note, 500), lang: str(raw.lang, 2)
  };
  if (!PRODUCTS.includes(b.product) || !TABLES.includes(b.table)) return { err: "bad" };
  if (b.product === "nye") { b.date = S.nye.date; b.drinks = "soft"; }
  if (!DRINKS.includes(b.drinks)) return { err: "bad" };
  const max = S.maxGuests || 30;
  if (![b.adults, b.kids, b.babies].every(n => n >= 0 && n <= max) || b.adults < 1 || b.adults + b.kids + b.babies > max) return { err: "bad" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date)) return { err: "date" };
  if (b.date < now.date) return { err: "past" };
  if (b.date === now.date && now.hour >= (S.sameDayCutoff ?? 19)) return { err: "cutoff" };
  if (b.transfer) {
    if (!(S.transferAreas || []).includes(b.area)) return { err: "bad" };
    if (b.date === now.date && now.hour >= (S.transferCutoff ?? 17)) return { err: "transfer" };
  } else b.area = "";
  if (!b.name) return { err: "name" };
  if (b.phone.replace(/\D/g, "").length < 7) return { err: "phone" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(b.email)) return { err: "email" };
  return { b };
}

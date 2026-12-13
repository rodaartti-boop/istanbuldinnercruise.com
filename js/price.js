/* Products (tour packages) and the price formula, shared by the page (js/main.js)
   and, as a PHP copy, the payment server (api/lib/price.php; tests/price-parity.mjs checks they agree).
   Products come from data/products.json (panel → Ürünler). Without that file they are
   built from prices / nye in config.js or data/settings.json. */
(function (root) {
  "use strict";
  const num = v => (v === "" || v == null || isNaN(+v) ? null : +v);
  const TABLES = ["std", "win", "vip"];

  /* Old settings (prices + nye) as products, so nothing breaks without data/products.json. */
  function fromSettings(S) {
    const P = S.prices || {}, N = S.nye || {};
    const out = [{ id: "night", active: true, type: "daily", prices: { adult: P.adult, child: P.child, baby: P.baby },
      tables: { mode: "booking", win: P.window, vip: P.vip }, drinks: P.drinks, transfer: true, showMenu: true }];
    if (N.std != null) out.push({ id: "nye", active: true, type: "date", date: N.date, prices: { adult: N.std, child: N.child, baby: 0 },
      tables: { mode: "perAdult", win: N.win, vip: N.vip }, drinks: null, transfer: true });
    return out;
  }

  /* Cleans the product list. Returns only products that are switched on and have a valid code and adult price. */
  function products(list, S) {
    const src = Array.isArray(list) && list.length ? list : fromSettings(S || {});
    const seen = new Set();
    return src.filter(p => p && p.active !== false).map(p => {
      const pr = p.prices || {}, tb = p.tables || {};
      return { ...p,
        id: String(p.id || "").trim().toLowerCase(),
        type: p.type === "date" ? "date" : "daily",
        date: p.type === "date" ? String(p.date || "").slice(0, 10) : "",
        adult: num(pr.adult), child: num(pr.child) ?? 0, baby: num(pr.baby) ?? 0,
        tableMode: tb.mode === "perAdult" ? "perAdult" : "booking",
        win: num(tb.win), vip: num(tb.vip),
        drinks: num(p.drinks) || null,
        transfer: p.transfer !== false };
    }).filter(p => /^[a-z0-9-]{1,40}$/.test(p.id) && p.adult != null && p.adult >= 0 && !seen.has(p.id) && seen.add(p.id));
  }

  /* Tables a product offers: standard always, window / VIP only when they have a price. */
  const tables = p => TABLES.filter(k => k === "std" || p[k] != null);

  /* Adult price for a table (perAdult mode) or the extra per booking (booking mode). */
  const tablePrice = (p, k) => (k === "std" ? (p.tableMode === "perAdult" ? p.adult : 0) : p[k] ?? 0);

  /* Total in EUR. b = { product, adults, kids, babies, table, drinks, transfer, cake }, S.prices has transfer and cake. */
  function total(b, list, S) {
    const p = list.find(x => x.id === b.product) || list[0];
    if (!p) return 0;
    const X = (S && S.prices) || {};
    const pax = b.adults + b.kids;
    let x = b.transfer && p.transfer ? pax * (+X.transfer || 0) : 0;
    if (b.cake) x += +X.cake || 0;
    const tb = tables(p).includes(b.table) ? b.table : "std";
    x += b.adults * (p.tableMode === "perAdult" ? tablePrice(p, tb) : p.adult) + b.kids * p.child + b.babies * p.baby;
    if (p.tableMode === "booking") x += tablePrice(p, tb);
    if (b.drinks === "alc" && p.drinks) x += b.adults * p.drinks;
    return x;
  }

  root.IDC_PRICE = { products, tables, tablePrice, total };
})(typeof window !== "undefined" ? window : globalThis);

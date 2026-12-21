/* Loads the content edited in the admin panel (/admin) from data/*.json,
   puts it over the defaults in config.js / content.js, then starts main.js.
   If the files can't be read (for example when index.html is opened from disk),
   the site still starts with the defaults. */
(() => {
  const S = window.SITE, I = window.I18N;
  const get = f => fetch(f, { cache: "no-cache" }).then(r => r.ok ? r.json() : null).catch(() => null);
  const isObj = v => v && typeof v === "object" && !Array.isArray(v);
  const TEXT_KEYS = { heroLead: "hero.lead", pkWhen: "pk.when", pkSub: "pk.sub" };
  const start = () => { const s = document.createElement("script"); s.src = "js/main.js?v=20261220u"; document.body.append(s); };
  const langs = Object.keys(I);
  Promise.all([get("data/settings.json"), get("data/photos.json"), get("data/products.json"), get("data/menu.json"), ...langs.map(l => get(`data/texts/${l}.json`))])
    .then(([set, photos, prods, menu, ...texts]) => {
      if (menu && Array.isArray(menu.items) && menu.items.length) window.MENU = menu.items;
      if (prods && Array.isArray(prods.products) && prods.products.length) window.PRODUCT_LIST = prods.products;
      if (isObj(set)) {
        const { rates, ...rest } = set;
        for (const [k, v] of Object.entries(rest)) {
          if (v == null) continue;
          if (isObj(v) && isObj(S[k])) Object.assign(S[k], Object.fromEntries(Object.entries(v).filter(([, x]) => x != null && x !== "")));
          else S[k] = v;
        }
        if (isObj(rates)) for (const [k, r] of Object.entries(rates)) if (S.currencies[k] && +r > 0) S.currencies[k].r = +r;
      }
      if (isObj(photos)) window.PHOTOS = photos;
      texts.forEach((tx, i) => {
        if (!isObj(tx)) return;
        const T = I[langs[i]];
        for (const [k, v] of Object.entries(tx)) {
          if (v == null || v === "" || (Array.isArray(v) && !v.length)) continue;
          T[TEXT_KEYS[k] || k] = v;
        }
      });
    })
    .catch(() => {})
    .then(start);
})();

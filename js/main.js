{
const S = window.SITE, P = S.prices, D = window.I18N, EN = D.en;
/* Products (tour packages) from data/products.json, see js/price.js */
const PR = window.IDC_PRICE;
let PRODS = PR.products(window.PRODUCT_LIST, S);
if (!PRODS.length) PRODS = PR.products(null, S);
const prod = id => PRODS.find(p => p.id === id) || PRODS[0];
const MAIN = PRODS.find(p => p.type === "daily") || PRODS[0], NYE = PRODS.find(p => p.id === "nye");
let slIdx = 0, slTimer = null, slSeen = false;   // show slideshow state
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

let L = "en", T = EN, CUR = store.get("idc-cur") || "EUR";
if (!S.currencies[CUR]) CUR = "EUR";
const t = k => T[k] ?? EN[k] ?? "";
const money = eur => { const c = S.currencies[CUR]; return c.s + Math.round(eur * c.r).toLocaleString("en-US"); };
const lt = o => typeof o === "string" ? o : (o && (o[L] || o.en || o.tr)) || "";   // text in the current language
const PRICE = { adult: MAIN.adult, child: MAIN.child, baby: MAIN.baby, drinks: MAIN.drinks, window: MAIN.win, vip: MAIN.vip, transfer: P.transfer, cake: P.cake, nye: NYE && NYE.adult, nyeChild: NYE && NYE.child };
const PAY = !!(S.payment && S.payment.enabled);   // online card payment (iyzico, api/odeme-*.php)
/* Deposit: the card button charges only this share (panel "payment.deposit", %), the rest is paid on board.
   Same formula as deposit_eur() in api/lib/price.php. Empty, 0 or 100 = full price. */
const DEP = (d => d >= 1 && d <= 100 ? d : 100)(Math.round(+((S.payment || {}).deposit) || 0));
const depositEur = tot => DEP >= 100 ? tot : Math.max(1, Math.min(tot, Math.round(tot * DEP / 100)));
const fill = s => String(s).replace(/\{(\w+)\}/g, (_, k) => PRICE[k] != null ? money(PRICE[k]) : "");

/* ---------- Istanbul time ---------- */
function istNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: +p.hour % 24 };
}

/* ---------- booking state ---------- */
const st = { product: MAIN.id, date: "", adults: 2, kids: 0, babies: 0, table: "std", drinks: "soft", transfer: false, area: S.transferAreas[0], cake: false };
const total = (s = st) => PR.total(s, PRODS, S);
const pName = p => lt(p.name) || t(p.id === "nye" ? "bk.nye" : "bk.night");

/* ---------- render text ---------- */
function applyText() {
  $$("[data-i18n]").forEach(el => { el.textContent = fill(t(el.dataset.i18n)); });
  $$("[data-price]").forEach(el => { el.textContent = money(PRICE[el.dataset.price]); });
}
const list = (sel, arr, fn) => { $(sel).innerHTML = (arr || []).map(fn).join(""); };
const ico = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;

function renderAll() {
  applyText();
  list("#heroInfo", t("heroInfo"), x => `<li>${ico("i-check")}${esc(x.b)} · ${esc(x.s)}</li>`);
  const tr = t("trust").slice(0, 5), sub = (o, m) => ({ b: o.b.replace(/\{(\w+)\}/g, (_, k) => m[k]), s: o.s.replace(/\{(\w+)\}/g, (_, k) => m[k]) });
  if (S.license) tr[0] = sub(t("trustLicense"), { no: S.license });          // only real numbers from config.js
  if (S.guests) tr[1] = sub(t(S.since ? "trustGuests" : "trustGuestsNoYear"), { n: (+String(S.guests).replace(/\D/g, "")).toLocaleString(L === "ar" ? "en" : L), y: S.since });
  list("#trust", tr, (x, i) => `<li>${ico([S.license ? "i-shield" : "i-dish", "i-people", "i-card", "i-clock", "i-chat"][i])}<div><b>${esc(x.b)}</b><span>${esc(x.s)}</span></div></li>`);
  renderPackages();
  renderMenu();
  renderOfficial();
  renderQuick();
  list("#timeline", t("timeline"), x => `<li><time>${esc(x.t)}</time><h3>${esc(x.h)}</h3><p>${esc(x.d)}</p></li>`);
  list("#howList", t("how"), (x, i) => `<li><span class="num">${i + 1}</span><h3>${esc(x.h)}</h3><p>${esc(x.d)}</p></li>`);
  list("#specs", t("specs"), x => `<li><span>${esc(x.k)}</span><b>${esc(x.c ? S.boat[x.c] : x.v)}</b></li>`);
  $("#boatArt").innerHTML = S.boatVideo
    ? `<button type="button" class="vid" id="boatVid" aria-label="${esc(t("boat.watch"))}"><img src="${esc(S.boatPoster)}" alt="" loading="lazy" decoding="async"><span class="play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span><span class="vid-l">${esc(t("boat.watch"))}</span></button>`
    : ART("boatSide", t("boat.title"));
  list("#incList", t("inc"), (x, i) => `<li><span class="ic">${INC_ICONS[i] || ""}</span><h3>${esc(x.h)}</h3><p>${esc(x.d)}</p></li>`);
  const SP = showList();
  $("#showArt").innerHTML = SP.length
    ? `<div class="slides" id="slides">${SP.map((it, i) => { const big = src(it.image), sm = small(big), c = esc(capOf(it.caption)); return `<figure class="sl${i ? "" : " on"}"><img src="${esc(sm)}"${sm !== big ? ` srcset="${esc(sm)} 560w, ${esc(big)} 1080w" sizes="(max-width:900px) 92vw, 560px"` : ""} alt="${c}" loading="lazy" decoding="async"><figcaption>${c}</figcaption></figure>`; }).join("")}
      <button type="button" class="sl-nav prev" aria-label="‹">‹</button><button type="button" class="sl-nav next" aria-label="›">›</button>
      <div class="sl-dots">${SP.map((_, i) => `<button type="button" aria-label="${i + 1}"${i ? "" : ' class="on"'}></button>`).join("")}</div></div>`
    : ART("stage", t("show.title"));
  initSlides();
  list("#acts", t("acts"), x => `<li><h3>${esc(x.h)}</h3><p>${esc(x.d)}</p></li>`);
  list("#gal", galList(), (it, i) => `<button type="button" class="gi${it.size === "big" || it.size === "wide" ? " " + it.size : ""}" data-g="${i}">${pic(it, it.size !== "big" && it.size !== "wide")}<span class="cap"><b>${esc(capOf(it.caption))}</b>${S.demo && !it.image ? `<small>${esc(t("gal.soon"))}</small>` : ""}</span></button>`);
  renderReviews();
  list("#whyList", t("why"), (x, i) => `<article><span class="num">${i + 1}</span><h3>${esc(x.h)}</h3><ul>${x.items.map(y => `<li>${ico("i-check")}${esc(y)}</li>`).join("")}</ul></article>`);
  $("#nye").hidden = $("#promo").hidden = !NYE; $$('footer a[href="/new-years-eve-bosphorus-cruise/"], footer a[href="/yilbasi-bogaz-turu/"]').forEach(a => { a.hidden = !NYE; }); $$('a[href="#nye"]').forEach(a => { a.hidden = !NYE; });
  if (NYE && /^\d{4}-\d{2}-\d{2}$/.test(NYE.date)) { try { $('#nye [data-i18n="nye.eyebrow"]').textContent = new Date(NYE.date + "T12:00:00").toLocaleDateString(L === "ar" ? "ar-EG" : L, { day: "numeric", month: "long", year: "numeric" }); } catch (e) {} }
  list("#tiers", NYE ? t("tiers").filter((x, i) => PR.tables(NYE).includes(["std", "win", "vip"][i])) : [], x => { const i = t("tiers").indexOf(x), k = ["std", "win", "vip"][i]; return `<article class="tier${i === 2 ? " vip" : ""}"><h3>${esc(x.name)}</h3><p class="price"><b>${money(NYE.tableMode === "perAdult" ? PR.tablePrice(NYE, k) : NYE.adult + PR.tablePrice(NYE, k))}</b> <span>${esc(t("per.person"))}</span></p><ul>${x.items.map(y => `<li>${ico("i-check")}${esc(y)}</li>`).join("")}</ul><button type="button" class="btn${i === 2 ? "" : " glass"}" data-open="nye" data-table="${k}">${esc(t("nye.book"))}</button></article>`; });
  list("#faqList", t("faq"), x => `<details><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`);
  $("#ftLic").textContent = S.license ? ` · TÜRSAB ${L === "tr" ? "Belge No" : "Licence No"}: ${S.license}` : "";
  $("#contactLine").innerHTML = `<a href="tel:${esc(S.phone.replace(/\s/g, ""))}">${esc(S.phone)}</a> · <a href="mailto:${esc(S.email)}">${esc(S.email)}</a> · <span>${esc(S.address)}</span>`;
  const fc = (ic, html) => `<li class="fc"><span class="fc-i fc-${ic}">${ico("i-" + ic)}</span>${html}</li>`;
  $("#ftContact").innerHTML = [
    fc("wa", `<a href="#" data-wa>WhatsApp</a>`),
    fc("tg", `<a href="#" data-tg>Telegram</a>`),
    S.instagram ? fc("ig", `<a href="https://www.instagram.com/${esc(S.instagram)}/" target="_blank" rel="noopener">@${esc(S.instagram)}</a>`) : "",
    fc("phone", `<a href="tel:${esc(S.phone.replace(/\s/g, ""))}">${esc(S.phone)}</a>`),
    fc("mail", `<a href="mailto:${esc(S.email)}">${esc(S.email)}</a>`),
    fc("pin", `<span>${esc(S.address)}</span>`)
  ].join("");
  renderModal();
  updateTotals();
}

/* ---------- official site: only channels that are filled in the panel ---------- */
const LICENCE_URL = "https://www.tursab.org.tr/registered-travel-agencies";   // public list of licensed agencies
function renderOfficial() {
  list("#offList", t("offList"), x => `<li>${ico("i-check")}<div><b>${esc(x.h)}</b><span>${esc(x.d)}</span></div></li>`);
  const lb = t("offLabels"), row = (ic, k, html) => `<div>${ico(ic)}<dt>${esc(k)}</dt><dd>${html}</dd></div>`;
  $("#offChannels").innerHTML = [
    row("i-shield", lb.site, `<bdi>istanbuldinnercruise.com</bdi>`),
    S.phone ? row("i-phone", lb.wa, `<a href="tel:${esc(S.phone.replace(/\s/g, ""))}"><bdi>${esc(S.phone)}</bdi></a>`) : "",
    S.email ? row("i-mail", lb.mail, `<a href="mailto:${esc(S.email)}"><bdi>${esc(S.email)}</bdi></a>`) : "",
    S.instagram ? row("i-ig", lb.ig, `<a href="https://www.instagram.com/${esc(S.instagram)}/" target="_blank" rel="noopener"><bdi>@${esc(S.instagram)}</bdi></a>`) : "",
    S.license ? row("i-card", lb.lic, `<a href="${LICENCE_URL}" target="_blank" rel="noopener">${esc(S.license)}</a>`) : ""
  ].join("");
}

/* nights closed in the panel ("closedDates"); the server checks them too (clean_booking in api/lib/price.php) */
const isClosed = d => (S.closedDates || []).some(x => String(x).slice(0, 10) === d);

/* ---------- quick dates: tonight (while same-day booking is open), tomorrow, next Saturday ---------- */
function renderQuick() {
  const now = istNow(), add = n => { const d = new Date(now.date + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d; };
  const iso = d => d.toISOString().slice(0, 10), [tonight, tomorrow] = t("quick"), out = [];
  if (now.hour < S.sameDayCutoff) out.push([now.date, tonight]);
  out.push([iso(add(1)), tomorrow]);
  let n = (6 - add(0).getUTCDay() + 7) % 7; if (n < 2) n += 7;
  const sat = add(n);
  out.push([iso(sat), sat.toLocaleDateString(L === "ar" ? "ar-EG" : L === "en" ? "en-GB" : L, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })]);
  const fixed = prod(st.product).type === "date";
  for (let i = out.length; i--;) if (isClosed(out[i][0])) out.splice(i, 1);
  $$("[data-quick]").forEach(box => {
    box.hidden = fixed && !!box.closest("dialog");
    box.innerHTML = out.map(([d, l]) => `<button type="button" data-date="${d}" aria-pressed="${d === st.date}">${esc(l)}</button>`).join("");
  });
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-quick] [data-date]"); if (!b) return;
  st.date = qDate.value = b.dataset.date;
  if (!bDate.disabled) bDate.value = st.date;
  $("#bkErr").hidden = true;
  renderQuick();
});

const ADD_IC = [
  '<svg viewBox="0 0 24 24"><path d="M8 3h8l-1 7a3 3 0 0 1-6 0zM12 13v7M8 21h8"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M5 17V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v9M5 13h14M7 21v-2M17 21v-2M4 17h16"/></svg>',
  '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M4 12h16"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>'
];
const INC_ICONS = [
  '<svg viewBox="0 0 24 24"><path d="M4 11h16a8 8 0 0 1-16 0zM12 3v5M8 5v3M16 5v3"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M7 3h10l-1 18H8zM7.5 8h9"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M3 17h18l-3 4H6zM6 17V9h12v8M9 9V5h6v4"/></svg>',
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>',
  '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/></svg>'
];
const GAL = ["boat", "dining", "window", "meze", "main", "dining", "dervish", "folk", "belly", "bridge", "tower", "deck"];
const GAL_PH = ["bosphorus-table", "table-for-two", "window-table", "mezze", "main-dishes", "dining-room", "dervish", "folk-dance", "belly-dance", "bridge-night", "maidens-tower"];

/* ---------- photos ----------
   Lists come from data/photos.json (admin panel) when present: { image, caption: { tr, en, ... }, size }.
   Otherwise they are built from config.js (photos, showPhotos) and the captions in the language files. */
const PH = S.photos || {}, PHOTOS = window.PHOTOS || {};
const src = s => String(s || "").replace(/^\/+/, "");
const small = s => /^img\/photos\/[^/]+\.jpg$/.test(s) && !/-sm\.jpg$/.test(s) ? s.replace(/\.jpg$/, "-sm.jpg") : s;   // img/photos/NAME.jpg has a NAME-sm.jpg
const capOf = lt;
const phImg = k => PH[k] ? `img/photos/${PH[k]}.jpg` : "";
const PK_PHOTOS = ["bosphorus-table", "mezze", "main-dishes", "window-table", "table-for-two"];
const pkList = p => Array.isArray(p.photos) ? p.photos.filter(x => x && x.image) : p === MAIN && !window.PRODUCT_LIST ? PK_PHOTOS.map((k, i) => ({ image: phImg(k), art: "dining", caption: t("pkPhotos")[i] || "" })) : [];
const showList = () => Array.isArray(PHOTOS.show) ? PHOTOS.show.filter(x => x && x.image) : (S.showPhotos || []).map((n, i) => ({ image: `img/photos/${n}.jpg`, caption: t("showPhotos")[i] || "" }));
const galList = () => Array.isArray(PHOTOS.gallery) ? PHOTOS.gallery.map((x, i) => ({ art: GAL[i % GAL.length], ...x }))
  : t("gallery").slice(0, 11).map((c, i) => ({ image: phImg(GAL_PH[i]), art: GAL[i], size: i === 0 ? "big" : i === 7 || i === 10 ? "wide" : "", caption: c }));
const pic = (it, sm, eager) => it.image
  ? `<img src="${esc(sm ? small(src(it.image)) : src(it.image))}" alt="${esc(capOf(it.caption))}"${eager ? "" : ' loading="lazy"'} decoding="async">`
  : ART(it.art || "dining", capOf(it.caption));


/* ---------- tour pages (tur.php) and the menu from the panel (data/menu.json) ---------- */
const TOURS_BASE = l => l === "en" ? "/tours/" : l === "tr" ? "/tr/turlar/" : `/${l}/tours/`;
const tourUrl = p => { const o = (p.links || {})[L]; if (typeof o === "string" && /^\/[^\/\s]/.test(o)) return o; const sl = /^[a-z0-9-]{1,60}$/.test(p.slug || "") ? p.slug : p.id; return TOURS_BASE(L) + sl + "/"; };
const DETAILS = { en: "Tour details →", tr: "Tur detayları →", de: "Details zur Tour →", ru: "Подробнее о туре →", es: "Detalles del tour →", ar: "تفاصيل الجولة ←" };
function renderMenu() {
  const M = window.MENU; if (!Array.isArray(M)) return;
  const html = M.filter(it => it && it.active !== false).map(it => {
    const lab = lt(it.label), o = (it.urls || {})[L];
    let u = (typeof o === "string" && o.trim()) || String(it.url || "").trim();
    if (!lab || !u) return "";
    if (!/^(#|\/|https?:\/\/|mailto:|tel:)/.test(u)) return "";
    return `<a href="${esc(u)}"${it.newTab ? ' target="_blank" rel="noopener"' : ""}>${esc(lab)}</a>`;
  }).join("");
  if (html) $("#nav").innerHTML = html;
}
/* wide night photo behind the main tour, and the four small photos over its lower edge
   (three of the tour's own photos and one of the show). Other tours: their first photo, then the rest. */
const TOUR_BG = "img/photos/bridge-night.jpg";
const tourPics = p => {
  const ph = pkList(p);
  if (p !== MAIN) return { bg: ph[0] ? src(ph[0].image) : TOUR_BG, row: ph.slice(1, 5) };
  const show = showList(); return { bg: TOUR_BG, row: [...ph.slice(1, 4), show[1] || show[0] || ph[4]].filter(Boolean) };
};
/* ---------- package cards: one per product (the New Year's gala "nye" has its own section) ---------- */
function renderPackages() {
  const cards = PRODS.filter(p => p !== NYE);
  $("#pkgs").innerHTML = cards.map((p, n) => {
    const old = !window.PRODUCT_LIST && p === MAIN;   // no data/products.json: texts from the language files
    const ph = tourPics(PRODS.find(x => x.id === p.id)), feats = old ? t("pkFeat") : (p.features || []).map(f => lt(f && f.text !== undefined ? f.text : f)).filter(Boolean);
    if (old) p = { ...p, name: t("pk.name"), badge: t("pk.popular"), when: t("pk.when"), description: t("pk.sub") };
    const fixed = p.type === "date" && p.date ? (() => { try { return new Date(p.date + "T12:00:00").toLocaleDateString(L === "ar" ? "ar-EG" : L, { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return p.date; } })() : "";
    const per = p.tableMode === "perAdult" ? "per.person" : "per.booking";
    const adds = [
      p.drinks ? ["ex.drinks", p.drinks, "per.adult", ADD_IC[0]] : null,
      p.transfer && P.transfer ? ["ex.transfer", P.transfer, "per.person", ADD_IC[1]] : null,
      p.win != null ? ["ex.window", p.tableMode === "perAdult" ? p.win - p.adult : p.win, p.tableMode === "perAdult" ? "per.adult" : per, ADD_IC[2]] : null,
      p.vip != null ? ["ex.vip", p.tableMode === "perAdult" ? p.vip - p.adult : p.vip, p.tableMode === "perAdult" ? "per.adult" : per, ADD_IC[3]] : null
    ].filter(a => a && a[1] > 0);
    const badges = [lt(p.badge), lt(p.when) || fixed].filter(Boolean);
    const menu = p.showMenu ? `<div class="pk-menu"><h4>${esc(t("pk.menu"))}</h4><dl>${t("menu").map(x => `<div><dt>${esc(x.n)}</dt><dd>${esc(x.d)}</dd></div>`).join("")}</dl></div>` : "";
    const addHtml = `<div class="pk-extra"><h4>${esc(t("pk.addons"))}</h4>${adds.length ? `<ul>${adds.map(a => `<li><span class="ai">${a[3]}</span><b>${esc(t(a[0]))}</b><p><bdi>+${money(a[1])}</bdi><small>${esc(t(a[2]))}</small></p></li>`).join("")}</ul>` : ""}<p class="kids-note">${esc(String(t("kids.note")).replace(/\{child\}/g, money(p.child)))}</p></div>`;
    return `<div class="pkg" data-pid="${esc(p.id)}">
      <div class="pk-hero"><img class="pk-bg" src="${esc(ph.bg)}" alt="" loading="lazy" decoding="async"><div class="wrap">
        ${badges.length ? `<p class="pk-when">${badges.map((b, i) => `<span${i || !lt(p.badge) ? "" : ' class="badge"'}>${esc(b)}</span>`).join("")}</p>` : ""}
        <h3>${esc(pName(p))}</h3><p class="pn">${esc(lt(p.description))}</p>
        ${feats.length ? `<ul class="feat">${feats.map(x => `<li>${ico("i-check")}${esc(x)}</li>`).join("")}</ul>` : ""}
        <div class="pk-buy"><p class="price"><b>${money(p.adult)}</b><span>${esc(t("per.person"))}</span></p><button class="btn big" type="button" data-open="${esc(p.id)}">${esc(t("cta.book"))}</button><a class="btn big ghost" href="#" data-wa>${esc(t("cta.question"))}</a></div>
      </div></div>
      <div class="wrap pk-under">${ph.row.length ? `<div class="pk-row">${ph.row.map((it, i) => `<button type="button" class="ph" data-ph="${i}">${pic(it, true)}<span>${esc(capOf(it.caption))}</span></button>`).join("")}</div>` : ""}
      <div class="pk-body${menu ? "" : " solo"}"${n === 0 ? ' id="menu"' : ""}>${menu}${addHtml}</div>
      ${window.PRODUCT_LIST ? `<a class="pk-more" href="${esc(tourUrl(p))}">${esc(DETAILS[L] || DETAILS.en)}</a>` : ""}
    </div></div>`;
  }).join("");
}
$("#pkgs").addEventListener("click", e => {
  const b = e.target.closest("[data-ph]"); if (!b) return;
  const p = prod(b.closest("[data-pid]").dataset.pid), it = tourPics(p).row[+b.dataset.ph]; if (!it) return;
  openLb(`<figure class="lb-fig">${pic(it)}<figcaption>${esc(capOf(it.caption))}</figcaption></figure>`);
});

/* ---------- reviews ---------- */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-rv]"); if (!b) return;
  const g = $(".rv-grid"); if (!g) return;
  g.scrollBy({ left: +b.dataset.rv * (document.dir === "rtl" ? -1 : 1) * (g.querySelector(".rv").offsetWidth + 18), behavior: "smooth" });
});
const rvDate = d => { if (!/^\d{4}-\d{2}$/.test(d || "")) return d || ""; try { return new Date(d + "-15").toLocaleDateString(L === "ar" ? "ar-EG" : L, { month: "long", year: "numeric" }); } catch { return d; } };
function renderReviews() {
  const R = S.reviews || [], LK = S.reviewLinks || {}, SC = S.reviewScores || {};
  const loc = L === "ar" ? "ar-EG" : L, num = n => { try { return (+n).toLocaleString(loc); } catch { return String(n); } };
  const starRow = r => `<span class="stars part" aria-hidden="true"><span class="off">${ico("i-star").repeat(5)}</span><span class="on" style="width:${Math.max(0, Math.min(100, r / 5 * 100))}%">${ico("i-star").repeat(5)}</span></span>`;
  const plats = [["google", "Google"], ["tripadvisor", "Tripadvisor"]];
  const badges = plats.map(([k, name]) => {
    const sc = SC[k] || {}, r = +sc.rating, n = +sc.count, u = LK[k];
    if (!(r > 0 && r <= 5)) return "";
    const inner = `<span class="rv-src rv-${k}">${name}</span><b>${r.toFixed(1)}</b>${starRow(r)}${n > 0 ? `<small>${esc(t("rv.count").replace("{n}", num(n)))}</small>` : ""}`;
    return u ? `<a class="rv-plat" href="${esc(u)}" target="_blank" rel="noopener" aria-label="${esc(name)} ${r.toFixed(1)}/5">${inner}</a>` : `<div class="rv-plat">${inner}</div>`;
  }).join("");
  const links = plats.filter(([k]) => LK[k]).map(([k]) => `<a class="btn ghost" href="${esc(LK[k])}" target="_blank" rel="noopener">${esc(t(k === "google" ? "rv.google" : "rv.trip"))}</a>`).join("");
  /* nothing to show yet (no reviews, score or link in the panel): the section and its menu links stay hidden */
  const none = !R.length && !badges && !links;
  $("#reviews").hidden = none; $$('a[href="#reviews"]').forEach(x => { x.hidden = none; });
  if (none) { $("#rvBody").innerHTML = ""; return; }
  if (!R.length && !badges) {
    $("#rvBody").innerHTML = `<div class="rv-empty"><p>${esc(t("rv.empty"))}</p><div class="row-btns">${links}</div></div>`;
    return;
  }
  const nav = R.length > 1 ? `<div class="rv-nav"><button type="button" data-rv="-1" aria-label="‹">‹</button><button type="button" data-rv="1" aria-label="›">›</button></div>` : "";
  let head;
  if (badges) head = `<div class="rv-stats rv-plats">${badges}${nav}</div>`;
  else {
    const avg = (R.reduce((a, r) => a + r.stars, 0) / R.length).toFixed(1);
    head = `<div class="rv-stats"><div><b>${avg}</b><span>${ico("i-star").repeat(5)}</span></div><div><b>${R.length}</b><span>${esc(t("nav.reviews"))}</span></div>${nav}</div>`;
  }
  const src = r => { const k = String(r.source || "").toLowerCase(); return k === "google" ? "Google" : k === "tripadvisor" ? "Tripadvisor" : ""; };
  const card = r => { const st = Math.max(1, Math.min(5, +r.stars || 5)), sn = src(r);
    return `<article class="rv"><div class="stars" aria-label="${st}/5">${ico("i-star").repeat(st)}${`<span class="off">${ico("i-star")}</span>`.repeat(5 - st)}${sn ? `<span class="rv-src rv-${sn.toLowerCase()}">${sn}</span>` : ""}</div><p>${esc(r.text)}</p><footer><b>${esc(r.name)}</b><span>${esc([r.country, rvDate(r.date)].filter(Boolean).join(" · "))}</span></footer></article>`; };
  $("#rvBody").innerHTML = head + (R.length ? `<div class="rv-grid">${R.map(card).join("")}</div>` : "") + (links ? `<div class="row-btns rv-links">${links}</div>` : "");
}

/* ---------- steppers (shared by planner and modal) ---------- */
function syncCounters() {
  $$(".step[data-k]").forEach(s => { s.querySelector("output").textContent = st[s.dataset.k]; });
}
document.addEventListener("click", e => {
  const b = e.target.closest(".step[data-k] button");
  if (!b) return;
  const k = b.closest(".step").dataset.k, d = +b.dataset.d;
  if (d > 0 && st.adults + st.kids + st.babies >= S.maxGuests) return;
  st[k] = Math.max(k === "adults" ? 1 : 0, st[k] + d);
  syncCounters(); updateTotals();
});
function updateTotals() {
  syncCounters();
  $("#q-total").textContent = money(total());
  $("#bkTotal").textContent = money(total());
  payTexts();
}

/* ---------- planner ---------- */
const qDate = $("#q-date"), bDate = $("#b-date");
function setMin() { const d = istNow().date; qDate.min = d; bDate.min = d; }
qDate.addEventListener("change", () => { st.date = qDate.value; renderQuick(); });
$("#planner").addEventListener("submit", e => { e.preventDefault(); st.date = qDate.value; openBk(MAIN.id); });

/* ---------- booking modal ---------- */
const bk = $("#bk");
let step = 0;
function renderModal() {
  list("#steps", t("steps"), (x, i) => `<li class="${i === step ? "on" : i < step ? "done" : ""}"><span>${i + 1}</span>${esc(x)}</li>`);
  const tb = t("tables"), dr = t("drinks");
  const p = prod(st.product);
  const tPrice = k => p.tableMode === "perAdult" ? `${money(PR.tablePrice(p, k))} ${t("per.person")}` : (k === "std" ? "" : "+" + money(PR.tablePrice(p, k)));
  list("#product", PRODS.length > 1 ? PRODS : [], x => `<button type="button" data-v="${esc(x.id)}" class="${x.id === st.product ? "on" : ""}">${esc(pName(x))}</button>`);
  $("#product").hidden = PRODS.length < 2;
  list("#tableOpts", PR.tables(p), k => `<button type="button" class="opt${st.table === k ? " on" : ""}" data-table-opt="${k}"><b>${esc(tb[k][0])}</b><small>${esc(tb[k][1])}</small><em>${esc(tPrice(k))}</em></button>`);
  list("#drinkOpts", ["soft", "alc"], k => `<button type="button" class="opt${st.drinks === k ? " on" : ""}" data-drink-opt="${k}"><b>${esc(dr[k][0])}</b><small>${esc(dr[k][1])}</small><em>${k === "alc" ? "+" + money(p.drinks || 0) + " " + esc(t("per.adult")) : ""}</em></button>`);
  $("#drinkBox").hidden = !p.drinks;
  $("#transfer").hidden = !p.transfer; $("#transfer").previousElementSibling.hidden = !p.transfer;
  $$("#transfer button").forEach(b => b.classList.toggle("on", (b.dataset.v === "1") === st.transfer));
  $("#areaBox").hidden = !st.transfer || !p.transfer;
  $("#b-area").innerHTML = S.transferAreas.map(a => `<option${a === st.area ? " selected" : ""}>${esc(a)}</option>`).join("");
  $("#cakeP").textContent = "+" + money(P.cake);
  $("#b-cake").checked = st.cake;
  bDate.value = st.date; bDate.disabled = p.type === "date"; renderQuick();
  $$(".pane").forEach(p => { p.hidden = +p.dataset.pane !== step; });
  $("#back").style.visibility = step ? "visible" : "hidden";
  $("#next").hidden = step === 3; $("#send").hidden = step !== 3;
  $("#sendCard").hidden = !PAY; $("#emailBox").hidden = false; $("#emailBox span").textContent = t("f.email2") || t("f.email");
  payTexts();
  if (step === 3) renderSummary();
}
/* Card button and the line under it: with a deposit they show what is charged now and what is left for the boat. */
function payTexts() {
  const dep = PAY && DEP < 100, tot = total(), d = depositEur(tot);
  const f = k => t(k).replace("{pct}", DEP).replace("{dep}", money(d)).replace("{rest}", money(tot - d));
  $("#payInfo").textContent = PAY ? f(dep ? "bk.payinfo3" : "bk.payinfo2") : t("bk.payinfo");
  const sp = $("#sendCard span"); if (sp) sp.textContent = dep ? f("bk.card.dep") : t("bk.card");
}
function setProduct(id) {
  const prev = prod(st.product), p = prod(id);
  st.product = p.id;
  if (p.type === "date") st.date = p.date;
  else if (prev.type === "date" && st.date === prev.date) st.date = qDate.value || "";
  if (!p.drinks) st.drinks = "soft";
  if (!p.transfer) st.transfer = false;
  if (!PR.tables(p).includes(st.table)) st.table = "std";
}
function openBk(product, table) {
  setProduct(product);
  if (table && PR.tables(prod(st.product)).includes(table)) st.table = table;
  step = 0; $("#bkErr").hidden = true;
  renderModal(); updateTotals();
  if (typeof bk.showModal === "function") bk.showModal(); else bk.setAttribute("open", "");
}
document.addEventListener("click", e => {
  const o = e.target.closest("[data-open]");
  if (o) { e.preventDefault(); openBk(o.dataset.open, o.dataset.table); }
});
const closeBk = () => bk.close ? bk.close() : bk.removeAttribute("open");
$("#bkClose").onclick = closeBk;
bk.addEventListener("click", e => { if (e.target === bk) closeBk(); });
$("#product").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { setProduct(b.dataset.v); renderModal(); updateTotals(); } });
$("#tableOpts").addEventListener("click", e => { const b = e.target.closest("[data-table-opt]"); if (b) { st.table = b.dataset.tableOpt; renderModal(); updateTotals(); } });
$("#drinkOpts").addEventListener("click", e => { const b = e.target.closest("[data-drink-opt]"); if (b) { st.drinks = b.dataset.drinkOpt; renderModal(); updateTotals(); } });
$("#transfer").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { st.transfer = b.dataset.v === "1"; renderModal(); updateTotals(); } });
$("#b-area").addEventListener("change", e => { st.area = e.target.value; });
$("#b-cake").addEventListener("change", e => { st.cake = e.target.checked; updateTotals(); });
bDate.addEventListener("change", () => { st.date = bDate.value; qDate.value = bDate.value; renderQuick(); });

function check() {
  const now = istNow();
  if (step === 0) {
    if (!st.date) return t("err.date");
    if (st.date < now.date) return t("err.past");
    if (isClosed(st.date)) return t("err.closed");
    if (st.date === now.date && now.hour >= S.sameDayCutoff) return t("err.cutoff");
  }
  if (step === 1 && st.transfer && st.date === now.date && now.hour >= S.transferCutoff) return t("err.transfer");
  if (step === 2) {
    if (!$("#b-name").value.trim()) return t("err.name");
    if ($("#b-phone").value.replace(/\D/g, "").length < 7) return t("err.phone");
    const em = $("#b-email").value.trim();
    if (em && !EMAIL.test(em)) return t("err.email");
  }
  return "";
}
$("#next").onclick = () => {
  const err = check();
  $("#bkErr").textContent = err; $("#bkErr").hidden = !err;
  if (err) return;
  step++; renderModal();
};
$("#back").onclick = () => { step = Math.max(0, step - 1); $("#bkErr").hidden = true; renderModal(); };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function rows() {
  const m = t("msg"), tb = t("tables"), dr = t("drinks");
  const r = [
    [m.product, pName(prod(st.product))],
    [m.date, st.date],
    [m.adults, st.adults],
    st.kids ? [m.kids, st.kids] : null,
    st.babies ? [m.babies, st.babies] : null,
    [m.table, tb[st.table][0]],
    prod(st.product).drinks ? [m.drinks, dr[st.drinks][0]] : null,
    prod(st.product).transfer ? [m.transfer, st.transfer ? `${t("yes")} · ${st.area}` : t("no")] : null,
    st.cake ? [m.cake, t("yes")] : null,
    [m.name, $("#b-name").value.trim()],
    [m.phone, $("#b-phone").value.trim()],
    $("#b-email").value.trim() ? [t("f.email"), $("#b-email").value.trim()] : null,
    $("#b-hotel").value.trim() ? [m.hotel, $("#b-hotel").value.trim()] : null,
    $("#b-note").value.trim() ? [m.note, $("#b-note").value.trim()] : null
  ];
  return r.filter(Boolean);
}
function renderSummary() {
  $("#sum").innerHTML = rows().map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("") + `<div class="grand"><dt>${esc(t("msg").total)}</dt><dd>${money(total())}${CUR !== "EUR" ? ` <small>(€${total()})</small>` : ""}</dd></div>`
    + (PAY && DEP < 100 ? [[t("sum.dep").replace("{pct}", DEP), depositEur(total())], [t("sum.rest"), total() - depositEur(total())]]
      .map(([k, v]) => `<div class="dep"><dt>${esc(k)}</dt><dd>${money(v)}${CUR !== "EUR" ? ` <small>(€${v})</small>` : ""}</dd></div>`).join("") : "");
}
function message() {
  const m = t("msg");
  return [m.hello, "", ...rows().map(([k, v]) => `${k}: ${v}`), `${m.total}: ${money(total())}${CUR !== "EUR" ? ` (€${total()})` : ""}`].join("\n");
}

/* ---------- WhatsApp / Telegram ---------- */
const waUrl = text => `https://wa.me/${S.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}`;
const tgUrl = () => `https://t.me/${S.telegram}`;
function go(url) {
  let w = null;
  try { w = window.open(url, "_blank", "noopener"); } catch (e) {}
  if (!w) location.href = url;
}
/* Copy of each booking request to the owner's Google Sheet (reservationsUrl, see admin/REHBER.md). Never blocks the booking. */
function logBooking(channel) {
  const v = id => ($(id) ? $(id).value.trim() : "");
  const sheet = () => {
    if (!/^https:\/\/script\.google\.com\//.test(S.reservationsUrl || "")) return;
    const data = { channel, product: st.product, date: st.date, adults: st.adults, kids: st.kids, babies: st.babies, table: st.table,
      productName: (prod(st.product).name || {}).tr || pName(prod(st.product)), drinks: prod(st.product).drinks ? st.drinks : "", transfer: st.transfer ? st.area : "", cake: st.cake,
      name: v("#b-name"), phone: v("#b-phone"), hotel: v("#b-hotel"), note: v("#b-note"), totalEur: total(), currency: CUR, lang: L, email: v("#b-email") };
    try { fetch(S.reservationsUrl, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) }).catch(() => {}); } catch (e) {}
  };
  /* through the site's server first: it gives the request a number and keeps the e-mail, so the voucher can be sent once it is confirmed */
  try {
    fetch("api/talep.php", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      channel, product: st.product, date: st.date, adults: st.adults, kids: st.kids, babies: st.babies, table: st.table, drinks: st.drinks,
      transfer: st.transfer, area: st.area, cake: st.cake, name: v("#b-name"), phone: v("#b-phone"), email: v("#b-email"),
      hotel: v("#b-hotel"), note: v("#b-note"), lang: L, currency: CUR, website: v("#b-website") }) })
      .then(r => r.json()).then(d => { if (!d.ok && d.error !== "closed") sheet(); }).catch(sheet);
  } catch (e) { sheet(); }
}
/* ---------- online card payment ----------
   The server works out the price again, opens an iyzico payment page and we go there.
   After paying, iyzico sends the guest back to /?odeme=ok&ref=... or /?odeme=hata. */
const showErr = msg => { $("#bkErr").textContent = msg; $("#bkErr").hidden = !msg; };
$("#sendCard").onclick = async () => {
  const btn = $("#sendCard");
  if (btn.getAttribute("aria-busy") === "true") return;
  const v = id => $(id).value.trim();
  if (!EMAIL.test(v("#b-email"))) { step = 2; renderModal(); showErr(t("err.email.card")); $("#b-email").focus(); return; }
  showErr("");
  btn.setAttribute("aria-busy", "true");
  try {
    const r = await fetch("api/odeme-baslat.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      product: st.product, date: st.date, adults: st.adults, kids: st.kids, babies: st.babies, table: st.table, drinks: st.drinks,
      transfer: st.transfer, area: st.area, cake: st.cake, name: v("#b-name"), phone: v("#b-phone"), email: v("#b-email"),
      hotel: v("#b-hotel"), note: v("#b-note"), lang: L }) });
    const d = await r.json().catch(() => ({}));
    if (d.url) { location.href = d.url; return; }
    const known = { date: "err.date", past: "err.past", closed: "err.closed", cutoff: "err.cutoff", transfer: "err.transfer", name: "err.name", phone: "err.phone", email: "err.email.card" };
    showErr(known[d.error] ? t(known[d.error]) : t("pay.down"));
  } catch (e) { showErr(t("pay.down")); }
  btn.removeAttribute("aria-busy");
};
/* ---------- booking request sent from the site (no WhatsApp needed) ----------
   api/talep.php works out the price again, writes the request to the Google Sheet and returns a request number. */
$("#sendSite").onclick = async () => {
  const btn = $("#sendSite");
  if (btn.getAttribute("aria-busy") === "true") return;
  const v = id => ($(id) ? $(id).value.trim() : "");
  showErr("");
  btn.setAttribute("aria-busy", "true");
  try {
    const r = await fetch("api/talep.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      product: st.product, date: st.date, adults: st.adults, kids: st.kids, babies: st.babies, table: st.table, drinks: st.drinks,
      transfer: st.transfer, area: st.area, cake: st.cake, name: v("#b-name"), phone: v("#b-phone"), email: v("#b-email"),
      hotel: v("#b-hotel"), note: v("#b-note"), lang: L, currency: CUR, website: v("#b-website") }) });
    const d = await r.json().catch(() => ({}));
    if (d.ok && d.ref) {
      $("#payResT").textContent = t("req.ok");
      $("#payResP").textContent = t("req.ok.p").replace("{ref}", d.ref.replace(/-/g, "\u2011"));
      const dlg = $("#payRes");
      if (bk.close) bk.close(); else bk.removeAttribute("open");
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
      btn.removeAttribute("aria-busy");
      return;
    }
    const known = { date: "err.date", past: "err.past", closed: "err.closed", cutoff: "err.cutoff", transfer: "err.transfer", name: "err.name", phone: "err.phone", email: "err.email" };
    if (known[d.error]) { step = ["name", "phone", "email"].includes(d.error) ? 2 : 0; renderModal(); }
    showErr(known[d.error] ? t(known[d.error]) : t("req.down"));
  } catch (e) { showErr(t("req.down")); }
  btn.removeAttribute("aria-busy");
};
function payResult() {
  const q = new URLSearchParams(location.search), res = q.get("odeme");
  if (!res) return;
  const ref = (q.get("ref") || "").replace(/[^A-Z0-9-]/g, "");
  const ok = res === "ok";
  $("#payResT").textContent = t(ok ? "pay.ok" : "pay.fail");
  $("#payResP").textContent = t(ok ? "pay.ok.p" : "pay.fail.p").replace("{ref}", ref.replace(/-/g, "\u2011"));
  history.replaceState(null, "", location.pathname + location.hash);
  const dlg = $("#payRes");
  if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
}
$("[data-close-pay]").onclick = () => { const d = $("#payRes"); d.close ? d.close() : d.removeAttribute("open"); };
$("#sendWa").onclick = () => { logBooking("WhatsApp"); go(waUrl(message())); };
$("#sendTg").onclick = async () => {
  logBooking("Telegram");
  try { await navigator.clipboard.writeText(message()); } catch (e) {}
  go(tgUrl());
};
document.addEventListener("click", e => {
  const w = e.target.closest("[data-wa]"), g = e.target.closest("[data-tg]");
  if (w) { e.preventDefault(); go(waUrl(t("msg").ask)); }
  if (g) { e.preventDefault(); go(tgUrl()); }
});

/* ---------- lightbox & policies ---------- */
const lb = $("#lb");
const openLb = html => { $("#lbBody").innerHTML = html; lb.showModal ? lb.showModal() : lb.setAttribute("open", ""); };
lb.addEventListener("click", e => { if (e.target === lb || e.target.closest("[data-close]")) lb.close(); });
$("#gal").addEventListener("click", e => {
  const b = e.target.closest("[data-g]"); if (!b) return;
  const it = galList()[+b.dataset.g]; if (!it) return;
  openLb(`<figure class="lb-fig">${pic(it)}<figcaption>${esc(capOf(it.caption))}</figcaption></figure>`);
});
document.addEventListener("click", e => {
  const p = e.target.closest("[data-policy]"); if (!p) return;
  e.preventDefault();
  const k = p.dataset.policy, name = t({ privacy: "lg.privacy", terms: "lg.terms", cancel: "lg.cancel" }[k]);
  openLb(`<div class="policy"><h2>${esc(name)}</h2>${(t("policy")[k] || []).map(x => `<p>${esc(x)}</p>`).join("")}</div>`);
});

document.addEventListener("click", e => {
  if (!e.target.closest("#boatVid, [data-video]")) return;
  openLb(`<video class="lb-video" src="${esc(S.boatVideo)}" poster="${esc(S.boatPoster)}" controls autoplay playsinline preload="auto"></video>`);
  const v = $("#lbBody video"); if (v) v.play().catch(() => {});
});
lb.addEventListener("close", () => { const v = $("#lbBody video"); if (v) { v.pause(); v.removeAttribute("src"); v.load(); } $("#lbBody").innerHTML = ""; });

/* ---------- header, chat, sticky ---------- */
const burger = $("#burger"), nav = $("#nav");
burger.onclick = () => { const o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
nav.addEventListener("click", e => { if (e.target.tagName === "A") { nav.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });
const chat = $("#chat"), chatBtn = $("#chatBtn");
const toggleChat = open => { chat.hidden = !open; chatBtn.setAttribute("aria-expanded", open); };
chatBtn.onclick = () => toggleChat(chat.hidden);
$("#chatX").onclick = () => toggleChat(false);
const onScroll = () => {
  const y = scrollY;
  $("#top").classList.toggle("solid", y > 30);
  document.body.classList.toggle("past-hero", y > $(".hero").offsetHeight - 80);
};
addEventListener("scroll", onScroll, { passive: true });

/* ---------- currency & language ---------- */
$("#cur").innerHTML = Object.entries(S.currencies).map(([k, c]) => `<option value="${k}">${k}</option>`).join("");
$("#cur").value = CUR;
$("#cur").addEventListener("change", e => { CUR = e.target.value; store.set("idc-cur", CUR); renderAll(); });
function setLang(l, auto) {
  L = D[l] ? l : "en"; T = D[L];
  document.documentElement.lang = L;
  document.documentElement.dir = L === "ar" ? "rtl" : "ltr";
  $("#lang").value = L;
  if (!auto) store.set("idc-lang", L);
  renderAll();
}
/* each language has its own address (/, /tr, /de, /ru, /es, /ar): the menu goes there */
$("#lang").addEventListener("change", e => { const l = e.target.value; store.set("idc-lang", l); location.href = (l === "en" ? "/" : "/" + l) + location.hash; });

/* ---------- hero video ---------- */
(() => {
  if (!S.heroVideo) return;
  const net = navigator.connection || {};
  if (net.saveData || /2g/.test(net.effectiveType || "")) return;   // data saver or slow network: keep the still picture
  const box = $("#heroVideo"), v = document.createElement("video");
  v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
  v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("preload", "metadata");
  if (S.heroPoster) v.poster = S.heroPoster;
  if (S.heroVideoWebm) { const w = document.createElement("source"); w.src = S.heroVideoWebm; w.type = "video/webm"; v.append(w); }
  const m = document.createElement("source"); m.src = matchMedia("(max-width: 767px)").matches ? S.heroVideo.replace(/\.mp4$/, "-mobile.mp4") : S.heroVideo; m.type = "video/mp4"; v.append(m);   // phones get the small file (video/hero-mobile.mp4)
  box.append(v);
  const show = () => { box.hidden = false; document.querySelector(".hero").classList.add("has-video"); };
  v.addEventListener("loadeddata", show, { once: true });
  if (S.heroPoster) show();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) v.autoplay = false; else v.play().catch(() => {});
})();

/* scale sections proportionally so they line up with the trust strip (max 1320px, so the page never looks oversized) */
const setZoom = () => { const pad = Math.max(innerWidth * .015, 12), w = Math.min(1320, innerWidth - 2 * pad); document.documentElement.style.setProperty("--wz", Math.max(1, w / 1200).toFixed(4)); };
setZoom(); addEventListener("resize", setZoom);

$("#yr").textContent = new Date().getFullYear();
$("#demo").hidden = true;   // preview banner off: the site is live
setMin();
const FIXED = document.documentElement.dataset.lang;   // language pages (/tr, /de ...) always show their own language
const saved = store.get("idc-lang");
setLang(FIXED || GEO.initial(saved), true);
if (!FIXED && !saved && !/[?&]lang=/.test(location.search)) GEO.refine(S.geoUrl, L, l => setLang(l, true));
payResult();
(() => {   /* tour pages link to /?book=<id>: open the booking window for that tour */
  const b = new URLSearchParams(location.search).get("book");
  if (!b) return;
  history.replaceState(null, "", location.pathname + location.hash);
  if (PRODS.some(p => p.id === b)) openBk(b);
})();
onScroll();

/* show slideshow: fades every 5 s while visible, pauses on hover */
function initSlides() {
  clearInterval(slTimer); slTimer = null;
  const box = $("#slides"); if (!box) return;
  const figs = [...box.querySelectorAll(".sl")], dots = [...box.querySelectorAll(".sl-dots button")];
  const go = i => { slIdx = (i + figs.length) % figs.length; figs.forEach((f, k) => f.classList.toggle("on", k === slIdx)); dots.forEach((d, k) => d.classList.toggle("on", k === slIdx)); };
  go(slIdx);
  const stop = () => { clearInterval(slTimer); slTimer = null; };
  const start = () => { stop(); if (slSeen && !matchMedia("(prefers-reduced-motion: reduce)").matches) slTimer = setInterval(() => go(slIdx + 1), 5000); };
  box.querySelector(".prev").onclick = () => { go(slIdx - 1); start(); };
  box.querySelector(".next").onclick = () => { go(slIdx + 1); start(); };
  dots.forEach((d, k) => d.onclick = () => { go(k); start(); });
  box.onmouseenter = stop; box.onmouseleave = start;
  let x0 = null;
  box.ontouchstart = e => { x0 = e.touches[0].clientX; };
  box.ontouchend = e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(slIdx + (dx < 0 ? 1 : -1) * (document.dir === "rtl" ? -1 : 1)); start(); } x0 = null; };
  if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => { slSeen = e.isIntersecting; slSeen ? start() : stop(); }), { threshold: .3 }).observe(box);
  else { slSeen = true; start(); }
}
}

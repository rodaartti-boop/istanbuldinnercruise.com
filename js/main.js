{
const S = window.SITE, D = window.I18N, P = S.prices;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => S.currency + n;
let L = "en", T = D.en;

/* ---------- language ---------- */
function pickLang() {
  let saved = null;
  try { saved = localStorage.getItem("idc-lang"); } catch (e) {}
  if (saved && D[saved]) return saved;
  const nav = (navigator.language || "en").slice(0, 2).toLowerCase();
  return D[nav] ? nav : "en";
}
const fill = s => String(s).replace(/\{(\w+)\}/g, (_, k) => money(P[k] ?? ""));

function setLang(l) {
  L = D[l] ? l : "en"; T = D[L];
  document.documentElement.lang = L;
  document.documentElement.dir = L === "ar" ? "rtl" : "ltr";
  $("#lang").value = L;
  try { localStorage.setItem("idc-lang", L); } catch (e) {}
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const v = T[el.dataset.i18n] ?? D.en[el.dataset.i18n];
    if (typeof v === "string") el.textContent = fill(v);
  });
  renderPlans(); renderCourses(); renderTimeline(); renderGallery(); renderFaq(); renderExtras(); update();
}

/* ---------- sections ---------- */
function renderPlans() {
  const rows = [
    { price: P.adult, unit: T["per.adult"], pick: {} },
    { price: P.adult + P.drinks, unit: T["per.adult"], pick: { drinks: 1 }, hot: 1 },
    { price: P.adult, unit: T["per.adult"], extra: "+ " + money(P.window + P.cake) + " " + T["per.booking"], pick: { window: 1, cake: 1 } }
  ];
  $("#plans").innerHTML = T.plans.map((p, i) => {
    const r = rows[i];
    return `<article class="plan${r.hot ? " hot" : ""}">
      ${r.hot ? `<span class="badge">${esc(T["plan.popular"])}</span>` : ""}
      <h3>${esc(p.name)}</h3><p class="pn">${esc(p.note)}</p>
      <p class="price"><b>${money(r.price)}</b> <span>${esc(r.unit)}</span></p>
      ${r.extra ? `<p class="pe">${esc(r.extra)}</p>` : ""}
      <ul>${p.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      <button type="button" class="btn ${r.hot ? "" : "ghost"}" data-plan="${i}">${esc(T["plan.pick"])}</button>
    </article>`;
  }).join("");
  $("#plans").querySelectorAll("[data-plan]").forEach(b => b.onclick = () => {
    const pk = rows[b.dataset.plan].pick;
    $("#x-drinks").checked = !!pk.drinks;
    $("#x-cake").checked = !!pk.cake;
    $("#f-table").value = pk.window ? "win" : "std";
    update();
    $("#book").scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => $("#f-date").focus({ preventScroll: true }), 500);
  });
}
const renderCourses = () => $("#courses").innerHTML = T.courses.map(c => `<li><h3>${esc(c.n)}</h3><p>${esc(c.d)}</p></li>`).join("");
const renderTimeline = () => $("#timeline").innerHTML = T.timeline.map(e => `<li><time>${esc(e.t)}</time><div><h3>${esc(e.h)}</h3><p>${esc(e.d)}</p></div></li>`).join("");
const renderFaq = () => $("#faqlist").innerHTML = T.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");

/* placeholder art for gallery slots until real photos are added (img/gallery-1.jpg …) */
const ART = [
  ["#16325a", "#c8372d", '<path d="M40 150h240l-26 26H66z" fill="#f2efe6"/><rect x="70" y="122" width="180" height="28" rx="3" fill="#e7e2d4"/><g fill="#f6c04f"><rect x="84" y="130" width="16" height="10"/><rect x="110" y="130" width="16" height="10"/><rect x="136" y="130" width="16" height="10"/><rect x="162" y="130" width="16" height="10"/><rect x="188" y="130" width="16" height="10"/><rect x="214" y="130" width="16" height="10"/></g>'],
  ["#0f2547", "#2fa4a9", '<rect x="60" y="40" width="200" height="90" rx="10" fill="#1e3c6b"/><circle cx="210" cy="70" r="14" fill="#fff4d6"/><path d="M60 150h200" stroke="#f2efe6" stroke-width="8"/><circle cx="120" cy="140" r="10" fill="#f6c04f"/><circle cx="200" cy="140" r="10" fill="#f6c04f"/>'],
  ["#7a2a22", "#f6c04f", '<circle cx="160" cy="110" r="70" fill="#f2efe6"/><circle cx="130" cy="95" r="18" fill="#e0b56a"/><circle cx="180" cy="90" r="16" fill="#c8372d"/><circle cx="165" cy="135" r="18" fill="#7aa35a"/><circle cx="125" cy="135" r="12" fill="#fff"/>'],
  ["#3a1240", "#c8372d", '<circle cx="160" cy="60" r="16" fill="#f6c04f"/><path d="M160 76l-30 70h60z" fill="#c8372d"/><path d="M110 100q50-30 100 0" stroke="#f6c04f" stroke-width="4" fill="none"/>'],
  ["#123a3d", "#2fa4a9", '<g fill="#f2efe6"><circle cx="110" cy="70" r="12"/><circle cx="160" cy="64" r="12"/><circle cx="210" cy="70" r="12"/><path d="M98 84h24l6 60h-36zM148 78h24l6 66h-36zM198 84h24l6 60h-36z"/></g>'],
  ["#07142b", "#f6c04f", '<path d="M0 150q160-110 320 0" stroke="#7d8fb8" stroke-width="3" fill="none"/><path d="M0 150h320" stroke="#2b3f6a" stroke-width="8"/><g fill="#f6c04f"><circle cx="40" cy="146" r="3"/><circle cx="100" cy="146" r="3"/><circle cx="160" cy="146" r="3"/><circle cx="220" cy="146" r="3"/><circle cx="280" cy="146" r="3"/></g>'],
  ["#1b2f55", "#f2efe6", '<rect x="120" y="120" width="80" height="30" fill="#e7e2d4"/><rect x="146" y="70" width="28" height="50" fill="#f2efe6"/><path d="M142 70l18-30 18 30z" fill="#c8372d"/><path d="M60 160h200" stroke="#2fa4a9" stroke-width="3" opacity=".5"/>'],
  ["#5a3a1a", "#f6c04f", '<path d="M90 90h140l-20 60h-100z" fill="#f2efe6"/><path d="M100 104h120l-6 14H106z" fill="#e0a640"/><path d="M220 80c20 0 20 30 0 30" stroke="#f2efe6" stroke-width="6" fill="none"/><path d="M120 60q10-20 0-30M160 60q10-20 0-30" stroke="#f2efe6" stroke-width="3" fill="none" opacity=".6"/>']
];
function renderGallery() {
  $("#gal").innerHTML = T.gallery.map((cap, i) => {
    const [bg, ac, art] = ART[i % ART.length];
    return `<figure class="gi"><svg viewBox="0 0 320 200" aria-hidden="true"><rect width="320" height="200" fill="${bg}"/><circle cx="270" cy="40" r="60" fill="${ac}" opacity=".18"/>${art}</svg>
      <figcaption><b>${esc(cap)}</b>${S.demo ? `<span>${esc(T["gal.soon"])}</span>` : ""}</figcaption></figure>`;
  }).join("");
}
function renderExtras() {
  $("#p-drinks").textContent = "+" + money(P.drinks) + " " + T["per.adult"];
  $("#p-transfer").textContent = "+" + money(P.transfer) + " " + T["per.person"];
  $("#p-cake").textContent = "+" + money(P.cake);
}

/* ---------- booking ---------- */
const count = { adults: 2, kids: 0, babies: 0 };
document.querySelectorAll("[data-step]").forEach(b => b.addEventListener("click", () => {
  const k = b.dataset.step, min = k === "adults" ? 1 : 0;
  const total = count.adults + count.kids + count.babies + +b.dataset.d;
  if (+b.dataset.d > 0 && total > S.maxGuests) return;
  count[k] = Math.max(min, count[k] + +b.dataset.d);
  update();
}));

function calc() {
  const win = $("#f-table").value === "win";
  let t = count.adults * P.adult + count.kids * P.child + count.babies * P.baby;
  if ($("#x-drinks").checked) t += count.adults * P.drinks;
  if ($("#x-transfer").checked) t += (count.adults + count.kids) * P.transfer;
  if ($("#x-cake").checked) t += P.cake;
  if (win) t += P.window;
  return t;
}
function update() {
  for (const k in count) $("#" + k).textContent = count[k];
  $("#total").textContent = money(calc());
  const winOpt = $("#f-table").options[1];
  winOpt.textContent = T["book.table.win"] + " (+" + money(P.window) + ")";
}
["#f-table", "#x-drinks", "#x-transfer", "#x-cake"].forEach(s => $(s).addEventListener("change", update));

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
$("#f-date").min = today();

const waUrl = text => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`;
function go(url) {
  let w = null;
  try { w = window.open(url, "_blank", "noopener"); } catch (e) {}
  if (!w) location.href = url;
}

$("#book").addEventListener("submit", e => {
  e.preventDefault();
  const err = $("#err"), date = $("#f-date").value;
  err.hidden = true;
  if (!date || date < today()) { err.textContent = T["err.date"]; err.hidden = false; $("#f-date").focus(); return; }
  const m = T.msg, ex = [];
  if ($("#x-drinks").checked) ex.push(T["ex.drinks"]);
  if ($("#x-transfer").checked) ex.push(T["ex.transfer"]);
  if ($("#x-cake").checked) ex.push(T["ex.cake"]);
  const lines = [
    m.hello, "",
    `${m.date}: ${date}`,
    `${m.adults}: ${count.adults}`,
    count.kids ? `${m.kids}: ${count.kids}` : "",
    count.babies ? `${m.babies}: ${count.babies}` : "",
    `${m.table}: ${$("#f-table").selectedOptions[0].textContent}`,
    `${m.extras}: ${ex.length ? ex.join(", ") : m.none}`,
    $("#f-name").value.trim() ? `${m.name}: ${$("#f-name").value.trim()}` : "",
    `${m.total}: ${money(calc())}`
  ].filter((l, i) => l || i === 1);
  go(waUrl(lines.join("\n")));
});

/* ---------- gallery scroller ---------- */
const gal = $("#gal");
const slide = dir => gal.scrollBy({ left: dir * gal.clientWidth * 0.8 * (document.dir === "rtl" ? -1 : 1), behavior: "smooth" });
$("#g-prev").onclick = () => slide(-1);
$("#g-next").onclick = () => slide(1);
gal.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") { e.preventDefault(); slide(document.dir === "rtl" ? -1 : 1); }
  if (e.key === "ArrowLeft") { e.preventDefault(); slide(document.dir === "rtl" ? 1 : -1); }
});

/* ---------- header, contact ---------- */
const burger = $("#burger"), nav = $("#nav");
burger.onclick = () => {
  const open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
};
nav.addEventListener("click", e => { if (e.target.tagName === "A") { nav.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });
const header = $("#top");
const onScroll = () => header.classList.toggle("solid", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true }); onScroll();

const askWa = e => { e.preventDefault(); go(waUrl(T.msg.ask)); };
$("#c-wa").onclick = askWa; $("#c-wa").href = waUrl("");
$("#float-wa").onclick = askWa; $("#float-wa").href = waUrl("");
$("#c-tel").href = "tel:" + S.phone.replace(/\s/g, "");
$("#c-tel-t").textContent = S.phone;
$("#c-mail").href = "mailto:" + S.email; $("#c-mail").textContent = S.email;
$("#yr").textContent = new Date().getFullYear();
$("#demo").hidden = !S.demo;

$("#lang").addEventListener("change", e => setLang(e.target.value));
setLang(pickLang());
}

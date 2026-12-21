/* Admin panel (no framework). Forms are built from schema.json; data is read and saved through api.php. */
(() => {
  const $ = s => document.querySelector(s);
  const API = "api.php";
  let SCHEMA = [], CSRF = "", cur = null, data = null, dirty = false;

  const api = async (a, opt = {}, q = "") => {
    const r = await fetch(`${API}?a=${a}${q}`, { credentials: "same-origin", ...opt, headers: { ...(opt.headers || {}), ...(CSRF ? { "X-CSRF": CSRF } : {}) } });
    const d = await r.json().catch(() => ({ error: "server" }));
    if (r.status === 401 && a !== "login") { showLogin(); throw new Error("auth"); }
    return { ok: r.ok, ...d };
  };
  const el = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, "");
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    kids.flat().forEach(c => c != null && e.append(c));
    return e;
  };
  const changed = () => { dirty = true; $("#save").disabled = false; msg("Kaydedilmemiş değişiklik var", ""); };
  const msg = (t, cls) => { const m = $("#saveMsg"); m.textContent = t; m.className = "msg " + (cls || ""); };
  const req = f => f.required !== false;

  /* ---------- login ---------- */
  function showLogin(text) { $("#app").hidden = true; $("#login").hidden = false; $("#loginMsg").textContent = text || ""; $("#pw").focus(); }
  $("#loginForm").addEventListener("submit", async e => {
    e.preventDefault();
    const r = await api("login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: $("#pw").value }) });
    if (r.ok) { CSRF = r.csrf; $("#pw").value = ""; start(); return; }
    $("#loginMsg").textContent = { wrong: "Şifre yanlış.", wait: "Çok fazla deneme. 15 dakika sonra tekrar deneyin.", setup: "Önce idc-private/config.php dosyasına bir şifre yazın (rehbere bakın)." }[r.error] || "Bir sorun oldu, tekrar deneyin.";
  });
  $("#logout").onclick = async () => { if (dirty && !confirm("Kaydedilmemiş değişiklikler silinsin mi?")) return; await api("logout", { method: "POST" }); CSRF = ""; dirty = false; showLogin(); };

  /* ---------- navigation ---------- */
  function buildNav() {
    const nav = $("#nav"); nav.innerHTML = "";
    nav.append(el("button", { type: "button", "data-f": "rez", onclick: () => openRez() }, "Rezervasyonlar"));
    SCHEMA.forEach(col => {
      const btn = f => el("button", { type: "button", "data-f": f.f, onclick: () => open(f, col) }, col.files.length > 1 ? f.label : col.label);
      if (col.files.length > 1) {
        nav.append(el("details", { class: "grp" }, el("summary", {}, col.label), el("div", { class: "sub" }, col.files.map(btn))));
      } else col.files.forEach(f => nav.append(btn(f)));
      if (col.files[0] && col.files[0].f === "settings") nav.append(el("button", { type: "button", "data-f": "pay", onclick: () => openPay() }, "Ödeme ayarları"));
    });
    nav.append(el("button", { type: "button", "data-f": "blog", onclick: () => openBlog() }, "Sayfalar"));
  }
  /* Bookings from the Google Sheet (rezervasyonlar.html in embedded mode, through api.php?a=rez). */
  function openRez() {
    if (dirty && !confirm("Kaydedilmemiş değişiklikler silinsin mi?")) return;
    dirty = false; cur = null; customSave = null;
    document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.f === "rez"));
    $(".side").classList.remove("open");
    $("#title").textContent = "Rezervasyonlar"; $("#save").hidden = true; msg("", "");
    $("#form").innerHTML = "";
    $("#form").append(el("iframe", { src: "rezervasyonlar.html?embed=1", title: "Rezervasyonlar", style: "width:100%;min-height:calc(100vh - 110px);border:0;grid-column:1/-1" }));
    $("#form").style.maxWidth = "none";
    location.hash = "rez";
  }
  /* Payment settings: card button, deposit, iyzico keys. Keys are kept on the server (idc-private), never sent back. */
  async function openPay() {
    if (dirty && !confirm("Kaydedilmemiş değişiklikler silinsin mi?")) return;
    dirty = false; cur = null; customSave = null;
    document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.f === "pay"));
    $(".side").classList.remove("open");
    $("#title").textContent = "Ödeme ayarları"; $("#save").hidden = true; $("#form").style.maxWidth = ""; msg("", "");
    location.hash = "pay";
    const F = $("#form"); F.innerHTML = "Yükleniyor…";
    const r = await api("pay_get").catch(() => ({}));
    if (!r.ok) { F.innerHTML = "Ayarlar okunamadı, sayfayı yenileyin."; return; }
    F.innerHTML = "";
    const st = el("p", { class: "paystat " + (r.hasKeys ? "ok" : "warn") }, r.hasKeys
      ? `iyzico anahtarları kayıtlı (${r.mode === "live" ? "CANLI" : "TEST"} ortam, API key …${r.apiKeyEnd}).`
      : "iyzico anahtarları henüz girilmedi. Kartla ödeme açılamaz; misafirler WhatsApp / site talebiyle rezervasyon yapar.");
    const en = el("input", { type: "checkbox", checked: !!r.enabled });
    const dep = el("input", { type: "number", min: 0, max: 100, step: 1, value: r.deposit ?? 20, inputmode: "numeric" });
    const cu = el("select", {}, ["EUR", "USD", "GBP", "TRY"].map(c => el("option", { selected: c === r.currency }, c)));
    const md = el("select", {}, el("option", { value: "test", selected: r.mode !== "live" }, "Test (sandbox): gerçek para çekilmez"), el("option", { value: "live", selected: r.mode === "live" }, "Canlı: gerçek ödeme"));
    const ak = el("input", { type: "text", autocomplete: "off", spellcheck: "false", placeholder: r.hasKeys ? "Kayıtlı. Değiştirmek için yenisini yazın" : "iyzico API Anahtarı" });
    const sk = el("input", { type: "password", autocomplete: "new-password", placeholder: r.secretSet ? "Kayıtlı (gizli). Değiştirmek için yenisini yazın" : "iyzico Güvenlik Anahtarı (Secret key)" });
    const out = el("p", { class: "msg", role: "status" });
    const save = el("button", { type: "button", class: "btn" }, "Kaydet");
    const test = el("button", { type: "button", class: "btn ghost" }, "Bağlantıyı test et");
    const lab = (t, i, hint) => el("label", { class: "f" }, el("span", { class: "lb" }, t), i, hint ? el("small", { class: "hint" }, hint) : null);
    F.append(st,
      el("div", { class: "obj" }, el("div", { class: "lb" }, "Sitede kartla ödeme"),
        el("label", { class: "f chk" }, en, el("span", { class: "lb" }, "Rezervasyon penceresinde \"Kartla öde\" düğmesini göster")),
        lab("Kartla alınacak kapora (%)", dep, "Kartla toplamın bu yüzdesi alınır (tam euroya yuvarlanır), kalanı teknede ödenir. 0 veya 100 = tutarın tamamı."),
        lab("Karttan çekilecek para birimi", cu, "EUR dışındaysa tutar 'Fiyatlar ve ayarlar'daki kurla çevrilir.")),
      el("div", { class: "obj" }, el("div", { class: "lb" }, "iyzico hesabı"),
        el("small", { class: "hint" }, "Anahtarlar iyzico panelinde: Ayarlar → Firma Ayarları → API Anahtarları. Sunucuda gizli klasörde saklanır, sitede görünmez ve bu ekrana bir daha gelmez."),
        lab("Ortam", md), lab("API Anahtarı (API key)", ak), lab("Güvenlik Anahtarı (Secret key)", sk)),
      el("div", { class: "row" }, save, test), out);
    const say = (t, c) => { out.textContent = t; out.className = "msg " + (c || ""); };
    const E = { keys: "Önce iyzico anahtarlarını girin; anahtar yokken kartla ödeme açılamaz.", deposit: "Kapora 0 ile 100 arasında olmalı.", write: "Kaydedilemedi (dosya izni).", nokeys: "Kayıtlı anahtar yok.", auth: "Oturum kapandı, tekrar giriş yapın." };
    save.onclick = async () => {
      save.disabled = true; say("Kaydediliyor…");
      const b = { enabled: en.checked, deposit: dep.value === "" ? 0 : parseInt(dep.value, 10), currency: cu.value, mode: md.value, apiKey: ak.value.trim(), secretKey: sk.value.trim() };
      const x = await api("pay_save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).catch(() => ({}));
      save.disabled = false;
      if (x.ok) { ak.value = ""; sk.value = ""; say("Kaydedildi. Site güncellendi.", "ok"); setTimeout(openPay, 900); }
      else say(E[x.error] || "Kaydedilemedi, tekrar deneyin.", "err");
    };
    test.onclick = async () => {
      test.disabled = true; say("iyzico'ya bağlanılıyor…");
      const x = await api("pay_test", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).catch(() => ({}));
      test.disabled = false;
      if (x.ok) say(`Bağlantı başarılı (${x.mode === "live" ? "canlı" : "test"} ortam). Anahtarlar doğru.`, "ok");
      else say(E[x.error] || ("iyzico cevabı: " + (x.message || "bağlanılamadı")), "err");
    };
  }
  async function open(f, col) {
    if (dirty && !confirm("Kaydedilmemiş değişiklikler silinsin mi?")) return;
    customSave = null; dirty = false;
    $("#save").hidden = false; $("#form").style.maxWidth = "";
    document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.f === f.f));
    document.querySelectorAll("#nav details.grp").forEach(g => { if (g.querySelector(".on")) g.open = true; });
    $(".side").classList.remove("open");
    $("#title").textContent = col.files.length > 1 ? `${col.label} · ${f.label}` : f.label;
    $("#form").innerHTML = "Yükleniyor…";
    const r = await api("load", {}, "&f=" + encodeURIComponent(f.f));
    cur = f; data = r.data && typeof r.data === "object" ? r.data : {}; dirty = false; $("#save").disabled = true; msg("", "");
    $("#form").innerHTML = "";
    f.fields.forEach(fd => $("#form").append(field(fd, data)));
    location.hash = f.f;
  }

  /* ---------- Sayfalar: blog pages (api.php?a=blog_*) ---------- */
  const LANG_NAMES = { en: "English", tr: "Türkçe", de: "Deutsch", ru: "Русский", es: "Español", ar: "العربية" };
  const BLOG_ERR = { notfound: "Sayfa bulunamadı (silinmiş olabilir).", exists: "Bu adreste zaten bir sayfa var. Başka bir adres yazın.", write: "Dosya yazılamadı (klasör izinlerini kontrol edin).", format: "Bu sayfanın yapısı tanınmadı.", auth: "Oturum kapandı, tekrar giriş yapın." };
  const BLOG_FIELD = { title: "Google başlığı", description: "Google açıklaması", h1: "Sayfa başlığı", summary: "Blog listesindeki özet", image: "Kapak fotoğrafı", content: "İçerik (boş olamaz; script, iframe veya style içeremez)", slug: "Sayfa adresi", lang: "Dil" };
  const blogErr = r => r.error === "field" ? `Bu alanı kontrol edin: ${BLOG_FIELD[r.field] || r.field}` : (BLOG_ERR[r.error] || "Kaydedilemedi, tekrar deneyin.");
  const slugify = s => s.toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, c => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" }[c]))
    .replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
  const postUrl = (lang, slug) => "/blog/" + (["en", "tr"].includes(lang) ? "" : lang + "/") + (slug || "…") + "/";
  let customSave = null, blogFilter = { q: "", lang: "" };

  function leave() {
    if (dirty && !confirm("Kaydedilmemiş değişiklikler silinsin mi?")) return false;
    dirty = false; cur = null; customSave = null; msg("", "");
    document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.f === "blog"));
    $(".side").classList.remove("open"); $("#form").style.maxWidth = "";
    return true;
  }
  const counter = (input, max) => {
    const c = el("small", { class: "count" });
    const upd = () => { const n = input.value.length; c.textContent = `${n} / ~${max} karakter`; c.classList.toggle("over", n > max); };
    input.addEventListener("input", upd); upd(); return c;
  };

  async function openBlog() {
    if (!leave()) return;
    $("#title").textContent = "Sayfalar"; $("#save").hidden = true;
    location.hash = "blog";
    const F = $("#form"); F.innerHTML = "Yükleniyor…";
    const r = await api("blog_list").catch(() => ({}));
    if (!r.ok) { F.innerHTML = "Sayfalar okunamadı, sayfayı yenileyin."; return; }
    F.innerHTML = "";
    const q = el("input", { type: "search", placeholder: "Başlıkta veya adreste ara…", value: blogFilter.q });
    const langs = [...new Set(r.posts.map(p => p.lang))];
    const ls = el("select", {}, el("option", { value: "" }, "Tüm diller"), langs.map(l => el("option", { value: l, selected: l === blogFilter.lang }, LANG_NAMES[l] || l)));
    const list = el("div", { class: "blist" });
    const draw = () => {
      blogFilter = { q: q.value, lang: ls.value };
      const needle = q.value.trim().toLocaleLowerCase("tr");
      const rows = r.posts.filter(p => (!ls.value || p.lang === ls.value) && (!needle || (p.h1 + " " + p.url).toLocaleLowerCase("tr").includes(needle)));
      list.innerHTML = "";
      if (!rows.length) list.append(el("p", { class: "hint" }, "Bu aramayla eşleşen sayfa yok."));
      rows.forEach(p => list.append(el("button", { type: "button", class: "brow", onclick: () => openPost(p.path) },
        el("span", { class: "lang" }, p.lang.toUpperCase()),
        el("span", { class: "t" }, el("b", {}, p.h1), el("small", {}, p.url)),
        el("small", { class: "d" }, p.modified ? "Güncelleme: " + p.modified.split("-").reverse().join(".") : ""))));
    };
    q.oninput = draw; ls.onchange = draw;
    const pages = el("div", { class: "blist" }, (r.pages || []).map(pg => el("button", { type: "button", class: "brow", onclick: () => openSeo(pg.file) },
      el("span", { class: "lang" }, pg.lang.toUpperCase()), el("span", { class: "t" }, el("b", {}, pg.label), el("small", {}, pg.url + " · " + pg.title)))));
    F.append(el("details", { class: "obj" }, el("summary", {}, `Site sayfaları: Google başlığı ve açıklaması (${(r.pages || []).length})`),
        el("small", { class: "hint" }, "Ana sayfalar, yemekli Boğaz turu, yılbaşı ve blog listesi sayfaları. Tur sayfalarının Google bilgileri Ürünler (turlar) bölümünde, her turun içinde ve en altta \"Tur listesi sayfası\" alanında."), pages),
      el("h3", { class: "sec" }, "Blog yazıları"),
      el("p", { class: "hint" }, `Sitedeki ${r.posts.length} blog yazısı. Düzenlemek istediğinize tıklayın.`),
      el("div", { class: "row btools" }, q, ls, el("button", { type: "button", class: "btn", onclick: () => newPost() }, "+ Yeni yazı")), list);
    draw();
  }

  function newPost() {
    if (!leave()) return;
    $("#title").textContent = "Sayfalar · Yeni yazı"; $("#save").hidden = true;
    location.hash = "blog";
    const F = $("#form"); F.innerHTML = "";
    const v = { image: "" };
    const lang = el("select", {}, Object.entries(LANG_NAMES).map(([k, n]) => el("option", { value: k, selected: k === (blogFilter.lang || "en") }, n)));
    const h1 = el("input", { type: "text", placeholder: "Örn. Bosphorus Dinner Cruise with Kids" });
    const slug = el("input", { type: "text", placeholder: "otomatik", spellcheck: "false" });
    const desc = el("textarea", { placeholder: "Google sonuçlarında başlığın altında görünen 1-2 cümle." });
    const urlp = el("small", { class: "hint" });
    let slugTouched = false;
    const upd = () => { if (!slugTouched) slug.value = slugify(h1.value); urlp.textContent = "Adres: istanbuldinnercruise.com" + postUrl(lang.value, slugify(slug.value)); };
    h1.oninput = upd; lang.onchange = upd; slug.oninput = () => { slugTouched = true; upd(); }; upd();
    const out = el("p", { class: "msg", role: "status" });
    const go = el("button", { type: "button", class: "btn" }, "Oluştur ve düzenle");
    const lab = (t, i, ...rest) => el("label", { class: "f" }, el("span", { class: "lb" }, t), i, ...rest);
    F.append(el("p", {}, el("button", { type: "button", class: "link", onclick: openBlog }, "← Tüm sayfalar")),
      el("div", { class: "obj" },
        lab("Dil", lang, el("small", { class: "hint" }, "Sayfanın menüsü ve alt kısmı bu dildeki diğer yazılarla aynı olur.")),
        lab("Sayfa başlığı (H1)", h1, counter(h1, 70)),
        lab("Sayfa adresi", slug, urlp),
        lab("Google açıklaması", desc, counter(desc, 155)),
        image({ name: "image", label: "Kapak fotoğrafı", hint: "Boş bırakırsanız aynı dildeki bir yazının fotoğrafı kullanılır." }, v, "Kapak fotoğrafı", null)),
      el("div", { class: "row" }, go), out);
    dirty = false; $("#save").disabled = true; msg("", "");
    go.onclick = async () => {
      if (!h1.value.trim() || !desc.value.trim()) { out.textContent = "Sayfa başlığı ve Google açıklaması gerekli."; out.className = "msg err"; return; }
      go.disabled = true; out.textContent = "Oluşturuluyor…"; out.className = "msg";
      const r = await api("blog_new", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang: lang.value, slug: slugify(slug.value || h1.value), h1: h1.value, title: h1.value, description: desc.value, summary: "", image: v.image, content: "<p>…</p>" }) }).catch(() => ({}));
      go.disabled = false;
      if (r.ok) { dirty = false; openPost(r.path, "Yazı oluşturuldu ve blog listesinin en üstüne eklendi. Şimdi içeriğini yazıp Kaydet'e basın."); }
      else { out.textContent = blogErr(r); out.className = "msg err"; }
    };
  }

  async function openPost(path, note) {
    if (!leave()) return;
    $("#title").textContent = "Sayfalar"; $("#save").hidden = false; $("#save").disabled = true;
    location.hash = "blog:" + path;
    const F = $("#form"); F.innerHTML = "Yükleniyor…";
    const r = await api("blog_get", {}, "&p=" + encodeURIComponent(path)).catch(() => ({}));
    if (!r.ok) { F.innerHTML = ""; F.append(el("p", {}, BLOG_ERR[r.error] || "Sayfa okunamadı."), el("button", { type: "button", class: "link", onclick: openBlog }, "← Tüm sayfalar")); return; }
    const P = r.post, v = { title: P.title, description: P.description, h1: P.h1, summary: P.summary, image: P.image };
    $("#title").textContent = "Sayfalar · " + P.h1;
    F.innerHTML = "";
    const inp = (k, tag = "input") => { const i = el(tag, tag === "input" ? { type: "text" } : {}); i.value = v[k] || ""; i.oninput = () => { v[k] = i.value; changed(); }; return i; };
    const lab = (t, i, hint, ...rest) => el("label", { class: "f" }, el("span", { class: "lb" }, t), i, hint ? el("small", { class: "hint" }, hint) : null, ...rest);
    const iH1 = inp("h1"), iT = inp("title"), iD = inp("description", "textarea"), iS = inp("summary", "textarea");
    const ed = editor(P);
    const del = el("button", { type: "button", class: "btn danger small" }, "Bu yazıyı sil");
    F.append(
      el("div", { class: "row ptools" }, el("button", { type: "button", class: "link", onclick: openBlog }, "← Tüm sayfalar"),
        el("a", { href: ".." + P.url, target: "_blank", rel: "noopener" }, "Sayfayı sitede aç ↗"), el("small", { class: "hint" }, `${LANG_NAMES[P.lang] || P.lang} · ${P.url}`)),
      note ? el("p", { class: "paystat ok" }, note) : "",
      el("div", { class: "obj" }, el("div", { class: "lb" }, "Başlık ve Google"),
        lab("Sayfa başlığı (H1)", iH1, "Sayfanın en üstündeki büyük başlık. Blog listesindeki kartta da bu görünür.", counter(iH1, 70)),
        lab("Google başlığı (title)", iT, "Google sonuçlarında ve tarayıcı sekmesinde görünen başlık. 60 karakteri geçmemesi iyi olur.", counter(iT, 60)),
        lab("Google açıklaması (description)", iD, "Google sonuçlarında başlığın altındaki 1-2 cümle.", counter(iD, 155)),
        lab("Blog listesindeki özet", iS, P.summary ? "Blog sayfasındaki kartta başlığın altında görünür." : "Bu yazının blog listesinde kartı yok; bu alan kullanılmaz."),
        image({ name: "image", label: "Kapak fotoğrafı" }, v, "Kapak fotoğrafı", el("small", { class: "hint" }, "Paylaşımlarda (WhatsApp, Facebook) ve blog listesindeki kartta görünür."))),
      el("div", { class: "f" }, el("span", { class: "lb" }, "İçerik"), el("small", { class: "hint" }, "Yazının metni. Sayfadaki gibi görünür; doğrudan üzerine yazabilirsiniz. Sık sorulan sorular (SSS) Google için otomatik işlenir."), ed.box),
      el("div", { class: "row" }, del));
    customSave = async () => {
      const content = ed.html();
      if (!v.h1.trim() || !v.title.trim() || !v.description.trim()) { msg("Sayfa başlığı, Google başlığı ve açıklama boş olamaz.", "err"); return; }
      $("#save").disabled = true; msg("Kaydediliyor…", "");
      const x = await api("blog_save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: P.path, ...v, content }) }).catch(() => ({}));
      if (x.ok) { dirty = false; P.h1 = v.h1; $("#title").textContent = "Sayfalar · " + v.h1; msg("Kaydedildi. Sayfa sitede güncellendi.", "ok"); }
      else { $("#save").disabled = false; msg(blogErr(x), "err"); }
    };
    del.onclick = async () => {
      const refs = r.links || [];
      const warn = refs.length ? `\n\nDikkat: ${refs.length} yazıda bu sayfaya link var, o linkler çalışmaz hale gelir:\n` + refs.slice(0, 8).map(x => "• " + x.h1).join("\n") : "";
      if (!confirm(`"${P.h1}" silinsin mi?\n\nSayfa siteden, blog listesinden ve site haritasından kaldırılır. Bir yedeği sunucuda saklanır.` + warn)) return;
      del.disabled = true;
      const x = await api("blog_delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: P.path }) }).catch(() => ({}));
      if (x.ok) { dirty = false; await openBlog(); msg("Yazı silindi.", "ok"); }
      else { del.disabled = false; msg(blogErr(x), "err"); }
    };
  }

  /* Google title, description and share photo of the site's other pages. */
  async function openSeo(file) {
    if (!leave()) return;
    $("#title").textContent = "Sayfalar"; $("#save").hidden = false; $("#save").disabled = true;
    location.hash = "seo:" + file;
    const F = $("#form"); F.innerHTML = "Yükleniyor…";
    const r = await api("seo_get", {}, "&f=" + encodeURIComponent(file)).catch(() => ({}));
    if (!r.ok) { F.innerHTML = ""; F.append(el("p", {}, "Sayfa okunamadı."), el("button", { type: "button", class: "link", onclick: openBlog }, "← Tüm sayfalar")); return; }
    const P = r.page, v = { title: P.title, description: P.description, image: P.image };
    $("#title").textContent = "Sayfalar · " + P.label;
    const inp = (k, tag = "input") => { const i = el(tag, tag === "input" ? { type: "text" } : {}); i.value = v[k] || ""; i.oninput = () => { v[k] = i.value; changed(); }; return i; };
    const lab = (t, i, hint, ...rest) => el("label", { class: "f" }, el("span", { class: "lb" }, t), i, hint ? el("small", { class: "hint" }, hint) : null, ...rest);
    const iT = inp("title"), iD = inp("description", "textarea");
    F.innerHTML = "";
    F.append(el("div", { class: "row ptools" }, el("button", { type: "button", class: "link", onclick: openBlog }, "← Tüm sayfalar"),
        el("a", { href: ".." + P.url, target: "_blank", rel: "noopener" }, "Sayfayı sitede aç ↗"), el("small", { class: "hint" }, P.url)),
      el("div", { class: "obj" }, el("div", { class: "lb" }, "Google bilgileri"),
        lab("Google başlığı (title)", iT, "Google sonuçlarında ve tarayıcı sekmesinde görünen başlık. 60 karakteri geçmemesi iyi olur.", counter(iT, 60)),
        lab("Google açıklaması (description)", iD, "Google sonuçlarında başlığın altındaki 1-2 cümle.", counter(iD, 155)),
        image({ name: "image", label: "Paylaşım fotoğrafı" }, v, "Paylaşım fotoğrafı", el("small", { class: "hint" }, "Link WhatsApp, Facebook gibi yerlerde paylaşılınca görünen fotoğraf."))),
      el("p", { class: "hint" }, "Sayfadaki yazılar Metinler bölümünden değişir; burada sadece Google'da ve paylaşımlarda görünen bilgiler var."));
    customSave = async () => {
      if (!v.title.trim() || !v.description.trim()) { msg("Google başlığı ve açıklaması boş olamaz.", "err"); return; }
      $("#save").disabled = true; msg("Kaydediliyor…", "");
      const x = await api("seo_save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ file, ...v }) }).catch(() => ({}));
      if (x.ok) { dirty = false; msg("Kaydedildi. Sayfa sitede güncellendi.", "ok"); }
      else { $("#save").disabled = false; msg(blogErr(x), "err"); }
    };
  }

  /* WYSIWYG editor: the article inside an iframe with the page's own styles. */
  function editor(P) {
    const rtl = P.lang === "ar";
    const frame = el("iframe", { class: "edframe", title: "İçerik" });
    const code = el("textarea", { class: "edcode", spellcheck: "false", hidden: true });
    let doc = null, art = null, saved = null, htmlMode = false;
    frame.srcdoc = `<!DOCTYPE html><html lang="${P.lang}"${rtl ? ' dir="rtl"' : ""}><head><meta charset="utf-8"><base href="/" target="_blank"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Marcellus&family=Figtree:wght@400;600;700&display=swap"><style>${P.css.replace(/<\/style/gi, "")}</style>
<style>html,body{background:#fff!important;margin:0}.wrap{padding:0 18px!important}article.post{outline:none;min-height:320px;padding:14px 0 40px}article.post details{border:1px dashed #b8c4d4}article.post a{cursor:text}</style></head>
<body><div class="wrap"><article class="post" contenteditable="true"></article></div></body></html>`;
    const fit = () => { if (doc) frame.style.height = Math.max(420, doc.documentElement.scrollHeight + 4) + "px"; };
    frame.onload = () => {
      doc = frame.contentDocument; art = doc.querySelector("article");
      art.innerHTML = P.content.replace(/^\s*<p>…<\/p>\s*$/, "") || "<p><br></p>"; fit();
      doc.execCommand("defaultParagraphSeparator", false, "p");
      art.addEventListener("input", () => { changed(); fit(); });
      art.addEventListener("click", e => { if (e.target.closest("a")) e.preventDefault(); });
      art.addEventListener("paste", e => {   // plain text only: no fonts or colors copied from Word or websites
        e.preventDefault();
        const t = (e.clipboardData || frame.contentWindow.clipboardData).getData("text/plain");
        const parts = t.replace(/\r/g, "").split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
        const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
        if (parts.length > 1) doc.execCommand("insertHTML", false, parts.map(p => `<p>${esc(p)}</p>`).join(""));
        else doc.execCommand("insertText", false, t);
      });
      doc.addEventListener("selectionchange", () => { const s = doc.getSelection(); if (s.rangeCount && art.contains(s.anchorNode)) saved = s.getRangeAt(0).cloneRange(); });
      new ResizeObserver(fit).observe(doc.body);
    };
    const restore = () => { frame.contentWindow.focus(); if (saved) { const s = doc.getSelection(); s.removeAllRanges(); s.addRange(saved); } };
    const cmd = (c, a = null) => { if (htmlMode || !doc) return; restore(); doc.execCommand(c, false, a); changed(); fit(); };
    const imgIn = el("input", { type: "file", accept: "image/*", hidden: true, onchange: async e => {
      const fl = e.target.files[0]; if (!fl) return; e.target.value = "";
      msg("Fotoğraf yükleniyor…", "");
      const fd = new FormData(); fd.append("file", fl);
      const x = await api("upload", { method: "POST", body: fd }).catch(() => ({}));
      if (!x.path) { msg(x.error === "type" ? "Bu dosya bir fotoğraf değil." : "Fotoğraf yüklenemedi.", "err"); return; }
      const alt = (prompt("Fotoğrafı kısaca anlatın (Google için, boş bırakılabilir):") || "").replace(/"/g, "&quot;").replace(/</g, "&lt;");
      cmd("insertHTML", `<img src="/${x.path}" alt="${alt}" loading="lazy">`); msg("Fotoğraf eklendi. Kaydet'e basmayı unutmayın.", "");
    } });
    const B = (label, title, fn) => el("button", { type: "button", title, onmousedown: e => e.preventDefault(), onclick: fn }, label);
    const htmlBtn = B("</> HTML", "HTML kodunu düzenle", () => {
      htmlMode = !htmlMode;
      if (htmlMode) { code.value = art.innerHTML; code.style.height = Math.max(420, frame.offsetHeight) + "px"; }
      else { art.innerHTML = code.value; setTimeout(fit, 50); }
      frame.hidden = htmlMode; code.hidden = !htmlMode; htmlBtn.classList.toggle("on", htmlMode);
      tb.querySelectorAll("button").forEach(b => { if (b !== htmlBtn) b.disabled = htmlMode; });
    });
    code.oninput = changed;
    const tb = el("div", { class: "edtb" },
      B("Paragraf", "Normal metin", () => cmd("formatBlock", "<p>")),
      B("Başlık", "Ara başlık (H2)", () => cmd("formatBlock", "<h2>")),
      B("Alt başlık", "Küçük başlık (H3)", () => cmd("formatBlock", "<h3>")),
      B("K", "Kalın", () => cmd("bold")), B("İ", "İtalik", () => cmd("italic")),
      B("• Liste", "Madde işaretli liste", () => cmd("insertUnorderedList")),
      B("1. Liste", "Numaralı liste", () => cmd("insertOrderedList")),
      B("Link", "Seçili metne link ver", () => {
        const u = prompt("Link adresi (örn. /blog/... veya https://...):", "https://"); if (!u || u === "https://") return;
        if (/^\s*javascript:/i.test(u)) return;
        cmd("createLink", u.trim());
      }),
      B("Link kaldır", "Seçili metindeki linki kaldır", () => cmd("unlink")),
      B("Fotoğraf", "Fotoğraf ekle", () => { imgIn.click(); }),
      B("+ SSS sorusu", "Sık sorulan soru ekle (Google'da soru-cevap olarak görünür)", () => {   // added after the current block, never inside a paragraph
        if (htmlMode || !doc) return; restore();
        let n = doc.getSelection().anchorNode; while (n && n.parentNode !== art) n = n.parentNode;
        const d = doc.createElement("details"); d.open = true; d.innerHTML = "<summary>Soru?</summary><p>Cevap.</p>";
        n ? n.after(d) : art.append(d);
        if (!d.nextSibling) d.after(Object.assign(doc.createElement("p"), { innerHTML: "<br>" }));
        const r = doc.createRange(); r.selectNodeContents(d.querySelector("summary")); const sl = doc.getSelection(); sl.removeAllRanges(); sl.addRange(r);
        changed(); fit();
      }),
      B("↶", "Geri al", () => cmd("undo")), B("↷", "Yinele", () => cmd("redo")),
      htmlBtn);
    const html = () => {
      if (htmlMode) art.innerHTML = code.value;
      const c = art.cloneNode(true);
      c.querySelectorAll("[contenteditable]").forEach(n => n.removeAttribute("contenteditable"));
      c.querySelectorAll("details[open]").forEach(n => n.removeAttribute("open"));
      c.querySelectorAll("span[style],font").forEach(n => n.replaceWith(...n.childNodes));   // leftovers of browser editing
      c.querySelectorAll("[style]").forEach(n => { if (!n.closest(".box")) n.removeAttribute("style"); });
      return c.innerHTML.replace(/<p>(\s|<br>)*<\/p>/g, "").trim();
    };
    return { box: el("div", { class: "ed" }, tb, frame, code, imgIn), html };
  }

  /* ---------- form engine ---------- */
  const defaultOf = f => {
    if ("default" in f) return f.default;
    if (f.widget === "object") { const o = {}; (f.fields || []).forEach(x => { o[x.name] = defaultOf(x); }); return o; }
    if (f.widget === "list") return [];
    if (f.widget === "boolean") return false;
    if (f.widget === "number") return null;
    return "";
  };
  const optsOf = f => (f.options || []).map(o => typeof o === "object" ? o : { label: String(o), value: o });
  const get = (o, path) => path.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
  const summary = (tpl, v) => tpl ? tpl.replace(/\{\{fields\.([\w.]+)\}\}/g, (_, p) => { const x = get(v, p); return x == null ? "" : String(x); }).replace(/\(\s*€?\s*\)/g, "").trim() : "";

  /* field(f, holder): edits holder[f.name] in place */
  function field(f, holder) {
    if (!(f.name in holder) || holder[f.name] === undefined) holder[f.name] = defaultOf(f);
    const label = f.label || f.name;
    const hint = f.hint ? el("small", { class: "hint" }, f.hint) : null;
    const set = v => { holder[f.name] = v; changed(); };
    const v = holder[f.name];
    switch (f.widget) {
      case "object": {
        if (!v || typeof v !== "object" || Array.isArray(v)) holder[f.name] = defaultOf(f);
        const box = el(f.collapsed ? "details" : "div", { class: "obj" }, el(f.collapsed ? "summary" : "div", { class: "lb" }, label), hint);
        (f.fields || []).forEach(x => box.append(field(x, holder[f.name])));
        return box;
      }
      case "list": return list(f, holder, label, hint);
      case "boolean": return el("label", { class: "f chk" }, el("input", { type: "checkbox", checked: !!v, onchange: e => set(e.target.checked) }), el("span", { class: "lb" }, label), hint);
      case "select": {
        if (optsOf(f).length && !optsOf(f).some(o => o.value === v)) holder[f.name] = optsOf(f)[0].value;
        const s = el("select", { onchange: e => { const o = optsOf(f)[e.target.selectedIndex]; set(o ? o.value : ""); } }, optsOf(f).map(o => el("option", { selected: o.value === holder[f.name] }, o.label)));
        return el("label", { class: "f" }, el("span", { class: "lb" }, label), s, hint);
      }
      case "number": {
        const i = el("input", { type: "number", step: f.value_type === "int" ? "1" : "any", min: f.min, max: f.max, value: v == null ? "" : v, inputmode: "decimal",
          oninput: e => set(e.target.value === "" ? null : (f.value_type === "int" ? parseInt(e.target.value, 10) : parseFloat(e.target.value))) });
        i._f = f; return el("label", { class: "f" }, el("span", { class: "lb" }, label), i, hint);
      }
      case "datetime": {
        const i = el("input", { type: "date", value: v || "", oninput: e => set(e.target.value) }); i._f = f;
        return el("label", { class: "f" }, el("span", { class: "lb" }, label), i, hint);
      }
      case "image": return image(f, holder, label, hint);
      case "text": { const i = el("textarea", { oninput: e => set(e.target.value) }); i.value = v || ""; i._f = f; return el("label", { class: "f" }, el("span", { class: "lb" }, label), i, hint); }
      default: { const i = el("input", { type: "text", value: v == null ? "" : v, oninput: e => set(e.target.value) }); i._f = f; return el("label", { class: "f" }, el("span", { class: "lb" }, label), i, hint); }
    }
  }

  /* Product card in the list: photo, name, price, shown/hidden, link to its page on the site */
  const tourLink = p => { const o = (p.links || {}).en; if (typeof o === "string" && /^\/[^\/\s]/.test(o)) return ".." + o; const sl = /^[a-z0-9-]{1,60}$/.test(p.slug || "") ? p.slug : p.id; return sl ? `../tours/${sl}/` : ""; };
  function cardSum(box, p, i) {
    p = p || {};
    const ph = ((p.photos || [])[0] || {}).image;
    const nm = (p.name && (p.name.tr || p.name.en)) || `${i + 1}. tur`;
    const pr = p.prices && p.prices.adult != null ? `${p.prices.adult} €` : "";
    const when = p.type === "date" ? (p.date || "tarih yok") : "Her gün";
    const link = p.id ? tourLink(p) : "";
    box.innerHTML = "";
    box.append(ph ? el("img", { src: "../" + String(ph).replace(/^\/+/, ""), alt: "", loading: "lazy" }) : el("span", { class: "noimg" }, "Fotoğraf yok"),
      el("span", { class: "pc-t" }, el("b", {}, nm), el("small", {}, [when, pr ? "yetişkin " + pr : ""].filter(Boolean).join(" · ")),
        el("span", { class: "pc-b" }, el("em", { class: p.active === false ? "off" : "on" }, p.active === false ? "Gizli" : "Yayında"),
          link ? el("a", { href: link, target: "_blank", rel: "noopener", onclick: e => e.stopPropagation() }, "Sayfası ↗") : null)));
  }
  function list(f, holder, label, hint) {
    if (!Array.isArray(holder[f.name])) holder[f.name] = [];
    const arr = holder[f.name];
    const single = !f.fields && f.field;           // list of plain values
    const wrap = el("div", { class: "list" + (f.cards ? " cards" : "") });
    const box = el("div", { class: "f" }, el("span", { class: "lb" }, label), hint, wrap);
    const draw = (openIdx = -1) => {
      wrap.innerHTML = "";
      arr.forEach((it, i) => {
        const sum = el("span", { class: "sum" });
        const upd = () => {
          if (f.cards) return cardSum(sum, arr[i], i);
          sum.textContent = (single ? String(arr[i] ?? "") : summary(f.summary, it)) || `${i + 1}. öğe`;
        };
        const tools = el("span", { class: "tools" },
          el("button", { type: "button", title: "Yukarı", onclick: e => { e.preventDefault(); if (i) { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); changed(); draw(i - 1); } } }, "↑"),
          el("button", { type: "button", title: "Aşağı", onclick: e => { e.preventDefault(); if (i < arr.length - 1) { arr.splice(i + 1, 0, arr.splice(i, 1)[0]); changed(); draw(i + 1); } } }, "↓"),
          el("button", { type: "button", title: "Sil", onclick: e => { e.preventDefault(); if (confirm("Bu öğe silinsin mi?")) { arr.splice(i, 1); changed(); draw(); } } }, "Sil"));
        const inner = el("div", { class: "in", oninput: upd, onchange: upd });
        if (single) { const h = { v: arr[i] }; const fe = field({ ...single, name: "v", label: single.label }, h); inner.append(fe); inner.addEventListener("input", () => { arr[i] = h.v; upd(); }); }
        else { if (!it || typeof it !== "object") arr[i] = {}; (f.fields || []).forEach(x => inner.append(field(x, arr[i]))); }
        const d = el("details", { class: "item" + (f.cards ? " pcard" : ""), open: i === openIdx || (f.collapsed !== true && single) }, el("summary", {}, sum, tools), inner);
        upd(); wrap.append(d);
      });
      const max = f.max && arr.length >= f.max;
      if (!max) wrap.append(el("div", {}, el("button", { type: "button", class: "btn ghost small", onclick: () => {
        arr.push(single ? defaultOf(single) : defaultOf({ widget: "object", fields: f.fields })); changed(); draw(arr.length - 1);
      } }, "+ Ekle")));
    };
    draw();
    return box;
  }

  function image(f, holder, label, hint) {
    const v = holder[f.name] || "";
    const prev = el("img", { alt: "", src: v ? "../" + String(v).replace(/^\/+/, "") : "" });
    const path = el("input", { type: "text", value: v, placeholder: "img/uploads/…", oninput: e => { holder[f.name] = e.target.value; prev.src = "../" + e.target.value.replace(/^\/+/, ""); changed(); } });
    const st = el("small", { class: "hint" });
    const file = el("input", { type: "file", accept: "image/*", hidden: true, onchange: async e => {
      const fl = e.target.files[0]; if (!fl) return;
      st.textContent = "Yükleniyor…";
      const fd = new FormData(); fd.append("file", fl);
      const r = await api("upload", { method: "POST", body: fd }).catch(() => ({}));
      if (r.path) { holder[f.name] = r.path; path.value = r.path; prev.src = "../" + r.path; st.textContent = "Yüklendi. Kaydet'e basmayı unutmayın."; changed(); }
      else st.textContent = r.error === "type" ? "Bu dosya bir fotoğraf değil." : "Yüklenemedi, tekrar deneyin.";
      e.target.value = "";
    } });
    return el("div", { class: "f" }, el("span", { class: "lb" }, label),
      el("div", { class: "img" }, prev, el("div", { class: "col" }, el("div", {}, el("button", { type: "button", class: "btn ghost small", onclick: () => file.click() }, "Fotoğraf seç / yükle")), path, st)), file, hint);
  }

  /* ---------- save ---------- */
  function problems() {
    const bad = [];
    document.querySelectorAll("#form input, #form textarea").forEach(i => {
      i.classList.remove("bad");
      const f = i._f; if (!f) return;
      const val = i.value.trim();
      let err = "";
      if (!val && req(f) && f.widget !== "number") err = "boş";
      else if (!val && req(f) && f.widget === "number") err = "boş";
      else if (val && f.pattern && !new RegExp(f.pattern[0]).test(val)) err = f.pattern[1];
      else if (val && f.widget === "number" && ((f.min != null && +val < f.min) || (f.max != null && +val > f.max))) err = "sınır dışında";
      if (err) { i.classList.add("bad"); bad.push(`${f.label || f.name}: ${err}`); }
    });
    return bad;
  }
  $("#save").onclick = async () => {
    if (customSave) return customSave();
    const bad = problems();
    if (bad.length) { msg("Kırmızı alanları düzeltin: " + bad.slice(0, 3).join(" · "), "err"); document.querySelector(".bad").scrollIntoView({ block: "center" }); return; }
    $("#save").disabled = true; msg("Kaydediliyor…", "");
    const r = await api("save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ f: cur.f, data }) }).catch(() => ({}));
    if (r.ok) { dirty = false; msg("Kaydedildi. Site güncellendi.", "ok"); }
    else { $("#save").disabled = false; msg(r.error === "write" ? "Dosya yazılamadı (klasör izinlerini kontrol edin)." : "Kaydedilemedi, tekrar deneyin.", "err"); }
  };
  addEventListener("beforeunload", e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
  $("#menuBtn").onclick = () => $(".side").classList.toggle("open");

  /* ---------- start ---------- */
  async function start() {
    $("#login").hidden = true; $("#app").hidden = false;
    if (!SCHEMA.length) { SCHEMA = await (await fetch("schema.json", { cache: "no-cache" })).json(); buildNav(); }
    const want = location.hash.slice(1);
    if (want === "rez") return openRez();
    if (want === "pay") return openPay();
    if (want === "blog") return openBlog();
    if (want.startsWith("blog:")) return openPost(decodeURIComponent(want.slice(5)));
    if (want.startsWith("seo:")) return openSeo(decodeURIComponent(want.slice(4)));
    for (const col of SCHEMA) for (const f of col.files) if (f.f === want) return open(f, col);
    open(SCHEMA[0].files[0], SCHEMA[0]);
  }
  api("me").then(r => { if (r.ok) { CSRF = r.csrf; start(); } else showLogin(r.setup ? "Önce idc-private/config.php dosyasına bir şifre yazın (rehbere bakın)." : ""); }).catch(() => showLogin());
})();
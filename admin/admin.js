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
  }
  /* Bookings from the Google Sheet (rezervasyonlar.html in embedded mode, through api.php?a=rez). */
  function openRez() {
    if (dirty && !confirm("Kaydedilmemiş değişiklikler silinsin mi?")) return;
    dirty = false; cur = null;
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
    dirty = false; cur = null;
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
    for (const col of SCHEMA) for (const f of col.files) if (f.f === want) return open(f, col);
    open(SCHEMA[0].files[0], SCHEMA[0]);
  }
  api("me").then(r => { if (r.ok) { CSRF = r.csrf; start(); } else showLogin(r.setup ? "Önce idc-private/config.php dosyasına bir şifre yazın (rehbere bakın)." : ""); }).catch(() => showLogin());
})();
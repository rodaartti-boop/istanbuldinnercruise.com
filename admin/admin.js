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
  const setupText = m => m.why === "missing" ? "config.php bulunamadı. idc-private klasörü site klasörünün yanında olmalı. Aranan yerler: " + (m.looked || []).join("  ·  ")
    : m.why === "invalid" ? "config.php okunamadı: dosyada yazım hatası var. Tırnakları ve satır sonlarındaki virgülleri kontrol edin (rehberdeki örneğe bakın)."
    : "config.php bulundu ama şifre boş. 'admin_password' => '' satırında tırnakların arasına şifrenizi yazıp kaydedin.";
  function showLogin(text) { $("#app").hidden = true; $("#login").hidden = false; $("#loginMsg").textContent = text || ""; $("#pw").focus(); }
  $("#loginForm").addEventListener("submit", async e => {
    e.preventDefault();
    const r = await api("login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: $("#pw").value }) });
    if (r.ok) { CSRF = r.csrf; $("#pw").value = ""; start(); return; }
    if (r.error === "setup") { const m = await api("me"); $("#loginMsg").textContent = setupText(m); return; }
    $("#loginMsg").textContent = { wrong: "Şifre yanlış.", wait: "Çok fazla deneme. 15 dakika sonra tekrar deneyin." }[r.error] || "Bir sorun oldu, tekrar deneyin.";
  });
  $("#logout").onclick = async () => { if (dirty && !confirm("Kaydedilmemiş değişiklikler silinsin mi?")) return; await api("logout", { method: "POST" }); CSRF = ""; dirty = false; showLogin(); };

  /* ---------- navigation ---------- */
  function buildNav() {
    const nav = $("#nav"); nav.innerHTML = "";
    SCHEMA.forEach(col => {
      const btn = f => el("button", { type: "button", "data-f": f.f, onclick: () => open(f, col) }, col.files.length > 1 ? f.label : col.label);
      if (col.files.length < 2) { col.files.forEach(f => nav.append(btn(f))); return; }
      const grp = el("details", { class: "grp" }, el("summary", {}, col.label));
      col.files.forEach(f => grp.append(btn(f)));
      nav.append(grp);
    });
  }
  async function open(f, col) {
    if (dirty && !confirm("Kaydedilmemiş değişiklikler silinsin mi?")) return;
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

  function list(f, holder, label, hint) {
    if (!Array.isArray(holder[f.name])) holder[f.name] = [];
    const arr = holder[f.name];
    const single = !f.fields && f.field;           // list of plain values
    const wrap = el("div", { class: "list" });
    const box = el("div", { class: "f" }, el("span", { class: "lb" }, label), hint, wrap);
    const draw = (openIdx = -1) => {
      wrap.innerHTML = "";
      arr.forEach((it, i) => {
        const sum = el("span", { class: "sum" });
        const upd = () => { sum.textContent = (single ? String(arr[i] ?? "") : summary(f.summary, it)) || `${i + 1}. öğe`; };
        const tools = el("span", { class: "tools" },
          el("button", { type: "button", title: "Yukarı", onclick: e => { e.preventDefault(); if (i) { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); changed(); draw(i - 1); } } }, "↑"),
          el("button", { type: "button", title: "Aşağı", onclick: e => { e.preventDefault(); if (i < arr.length - 1) { arr.splice(i + 1, 0, arr.splice(i, 1)[0]); changed(); draw(i + 1); } } }, "↓"),
          el("button", { type: "button", title: "Sil", onclick: e => { e.preventDefault(); if (confirm("Bu öğe silinsin mi?")) { arr.splice(i, 1); changed(); draw(); } } }, "Sil"));
        const inner = el("div", { class: "in", oninput: upd, onchange: upd });
        if (single) { const h = { v: arr[i] }; const fe = field({ ...single, name: "v", label: single.label }, h); inner.append(fe); inner.addEventListener("input", () => { arr[i] = h.v; upd(); }); }
        else { if (!it || typeof it !== "object") arr[i] = {}; (f.fields || []).forEach(x => inner.append(field(x, arr[i]))); }
        const d = el("details", { class: "item", open: i === openIdx || (f.collapsed !== true && single) }, el("summary", {}, sum, tools), inner);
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
    for (const col of SCHEMA) for (const f of col.files) if (f.f === want) return open(f, col);
    open(SCHEMA[0].files[0], SCHEMA[0]);
  }
  api("me").then(r => { if (r.ok) { CSRF = r.csrf; start(); } else showLogin(r.setup ? setupText(r) : ""); }).catch(() => showLogin());
})();

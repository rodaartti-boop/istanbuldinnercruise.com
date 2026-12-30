/* Admin panel (no framework). Forms are built from schema.json; data is read and saved through api.php. */
(() => {
  const $ = s => document.querySelector(s);
  const API = "api.php";
  let SCHEMA = [], CSRF = "", ME = null, PERMS = [], cur = null, data = null, dirty = false;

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
    const lb = $("#loginBtn"); lb.disabled = true; lb.textContent = "Giriş yapılıyor…"; $("#loginMsg").textContent = "";
    const r = await api("login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ user: $("#user").value.trim(), password: $("#pw").value }) });
    lb.disabled = false; lb.textContent = "Giriş yap";
    if (r.ok) { CSRF = r.csrf; ME = r.user; PERMS = r.perms || []; $("#pw").value = ""; start(); return; }
    $("#loginMsg").textContent = { wrong: "Şifre yanlış.", wait: "Çok fazla deneme. 15 dakika sonra tekrar deneyin.", setup: "Önce idc-private/config.php dosyasına bir şifre yazın (rehbere bakın)." }[r.error] || "Bir sorun oldu, tekrar deneyin.";
  });
  $("#pwShow").onclick = () => { const i = $("#pw"), show = i.type === "password"; i.type = show ? "text" : "password"; $("#pwShow").classList.toggle("on", show); $("#pwShow").setAttribute("aria-label", show ? "Şifreyi gizle" : "Şifreyi göster"); i.focus(); };
  $("#logout").onclick = async () => { if (dirty && !confirm("Kaydedilmemiş değişiklikler silinsin mi?")) return; await api("logout", { method: "POST" }); CSRF = ""; dirty = false; showLogin(); };

  /* ---------- navigation ---------- */
  /* Line icons (fixed strings, drawn with currentColor) */
  const ICON = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    rez: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    products: '<path d="M2 19c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M4 16l-1-4h18l-2 4M7 12V8h10v4M12 8V4"/>',
    pay: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    photos: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
    texts: '<path d="M4 6h16M4 12h16M4 18h10"/>',
    menu: '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    blog: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    seo: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.6.8 2.6 2.5 3 5.2"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    settings: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'
  };
  const ic = n => { const s = el("span", { class: "ic", "aria-hidden": "true" }); s.innerHTML = `<svg viewBox="0 0 24 24">${ICON[n] || ICON.settings}</svg>`; return s; };
  /* What each part of the panel is for: shown under the page title and on the overview tiles */
  const INFO = {
    home: "Panelin bütün bölümleri. Açmak istediğinize tıklayın.",
    rez: "Siteden gelen rezervasyon talepleri ve kartla ödemeler.",
    products: "Turlar: adı, fotoğrafları, fiyatları, tur sayfası ve Google bilgileri.",
    pay: "Kartla ödeme düğmesi, kapora oranı ve iyzico anahtarları.",
    photos: "Ana sayfadaki gösteri slaytı ve galeri fotoğrafları.",
    texts: "Ana sayfanın yazıları, her dil için ayrı: üst bölüm, menü, akşam programı, sık sorulan sorular.",
    menu: "Sitenin en üstündeki menü bağlantıları.",
    blog: "Blog yazılarını düzenleyin, yeni yazı ekleyin veya silin.",
    seo: "Ana sayfalar, yılbaşı ve blog listesi sayfalarının Google başlığı ve açıklaması.",
    pw: "Panele girerken kullandığınız şifreyi değiştirin.",
    users: "Panele girebilecek kişileri ekleyin, her birine bir rol verin.",
    settings: "İletişim bilgileri, ekstralar, döviz kurları, rezervasyon kuralları, misafir yorumları."
  };
  /* Menu: grouped by job. Sections in schema.json that are not placed here show up under "Diğer". */
  function navGroups() {
    const find = id => { for (const col of SCHEMA) for (const f of col.files) if (f.f === id) return { f, col }; return null; };
    const sch = (id, label, icon) => { const x = find(id); return x && { id, label, icon, go: () => open(x.f, x.col) }; };
    const texts = SCHEMA.find(c => c.files.length && c.files.every(f => f.f.startsWith("texts/")));
    const placed = new Set(["products", "settings", "photos", "menu"]);
    const groups = [
      [null, [{ id: "home", label: "Genel bakış", icon: "home", go: openHome }]],
      ["Satış", [{ id: "rez", label: "Rezervasyonlar", icon: "rez", go: openRez }, sch("products", "Ürünler (turlar)", "products"), { id: "pay", label: "Ödeme ayarları", icon: "pay", go: openPay }]],
      ["Site içeriği", [sch("photos", "Fotoğraflar", "photos"),
        texts && { id: "texts", label: texts.label, icon: "texts", sub: texts.files.map(f => ({ id: f.f, label: f.label, go: () => open(f, texts) })) },
        sch("menu", "Site menüsü", "menu")]],
      ["Google ve blog", [{ id: "blog", label: "Blog yazıları", icon: "blog", go: openBlog }, { id: "seo", label: "Sayfaların Google bilgileri", icon: "seo", go: openSeoList }]],
      ["Ayarlar", [sch("settings", "Fiyatlar ve ayarlar", "settings"), { id: "users", label: "Kullanıcılar", icon: "users", go: openUsers }, { id: "pw", label: "Şifremi değiştir", icon: "lock", go: openPw }]]
    ];
    const extra = [];
    SCHEMA.forEach(col => { if (col !== texts) col.files.forEach(f => { if (!placed.has(f.f)) extra.push({ id: f.f, label: col.files.length > 1 ? f.label : col.label, icon: "settings", go: () => open(f, col) }); }); });
    if (extra.length) groups.push(["Diğer", extra]);
    return groups.map(([h, items]) => [h, items.filter(it => it && allowed(it.id))]).filter(([, items]) => items.length);
  }
  const goTo = id => { for (const [, items] of navGroups()) for (const it of items) { if (it.id === id) return (it.go || it.sub[0].go)(); } };
  function buildNav() {
    const nav = $("#nav"); nav.innerHTML = "";
    navGroups().forEach(([h, items]) => {
      if (h) nav.append(el("p", {}, h));
      items.forEach(it => {
        if (it.sub) nav.append(el("details", { class: "grp" }, el("summary", {}, ic(it.icon), el("span", {}, it.label)),
          el("div", { class: "sub" }, it.sub.map(s => el("button", { type: "button", "data-f": s.id, onclick: s.go }, s.label)))));
        else nav.append(el("button", { type: "button", "data-f": it.id, onclick: it.go }, ic(it.icon), el("span", {}, it.label)));
      });
    });
  }
  /* Marks the open page in the menu, sets the line under the title, closes the menu on phones */
  function setActive(id) {
    document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.f === id));
    document.querySelectorAll("#nav details.grp").forEach(g => { if (g.querySelector(".on")) g.open = true; });
    $("#sub").textContent = INFO[id] || INFO[id.split("/")[0]] || "";
    $(".side").classList.remove("open"); $("#shade").classList.remove("on");
  }
  /* Overview: one tile per part of the panel */
  function openHome() {
    if (!leave("home")) return;
    $("#title").textContent = "Genel bakış"; $("#save").hidden = true;
    location.hash = "home";
    const F = $("#form"); F.innerHTML = "";
    navGroups().forEach(([h, items]) => {
      if (!h) return;
      F.append(el("h3", { class: "sec" }, h), el("div", { class: "tiles" }, items.map(it =>
        el("button", { type: "button", class: "tile", onclick: it.go || it.sub[0].go }, ic(it.icon), el("b", {}, it.label), el("small", {}, INFO[it.id] || "")))));
    });
  }
  /* Roles: what each one may open. The server checks the same rules (api.php, ROLES). */
  const ROLE_NAMES = { yonetici: "Yönetici", editor: "İçerik editörü", rezervasyon: "Rezervasyon görevlisi" };
  const ROLE_INFO = {
    yonetici: "Her şey: ayarlar, ödeme, kullanıcılar dahil.",
    editor: "Turlar, fotoğraflar, metinler, site menüsü, blog ve Google bilgileri. Ayarlar, ödeme ve kullanıcılar kapalı.",
    rezervasyon: "Sadece Rezervasyonlar."
  };
  const PAGE_PERM = { home: null, pw: null, rez: "rez", pay: "admin", users: "admin", settings: "settings" };   // every other page: "content"
  const allowed = id => { const p = id in PAGE_PERM ? PAGE_PERM[id] : "content"; return !p || PERMS.includes(p); };

  /* Users and roles (api.php?a=users_*) */
  async function openUsers() {
    if (!leave("users")) return;
    $("#title").textContent = "Kullanıcılar"; $("#save").hidden = true;
    location.hash = "users";
    const F = $("#form"); F.innerHTML = "Yükleniyor…";
    const r = await api("users_list").catch(() => ({}));
    if (!r.ok) { F.innerHTML = "Kullanıcılar okunamadı, sayfayı yenileyin."; return; }
    F.innerHTML = "";
    const E = { username: "Kullanıcı adı 3-30 karakter olmalı: küçük harf, rakam, nokta, tire.", exists: "Bu kullanıcı adı zaten var.", short: "Şifre en az 8 karakter olmalı.", main: "Ana yönetici hesabı buradan değişmez; şifresi \"Şifremi değiştir\" bölümünde.", write: "Kaydedilemedi (sunucu klasör izni).", notfound: "Kullanıcı bulunamadı.", role: "Bu işlem için yetkiniz yok." };
    const roleSel = v => el("select", {}, Object.entries(ROLE_NAMES).map(([k, n]) => el("option", { value: k, selected: k === v }, n)));
    const lab = (t, i, hint) => el("label", { class: "f" }, el("span", { class: "lb" }, t), i, hint ? el("small", { class: "hint" }, hint) : null);
    const post = (a, b) => api(a, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).catch(() => ({}));
    const say = (out, t, c) => { out.textContent = t; out.className = "msg " + (c || ""); };
    const list = el("div", { class: "ulist" });
    r.users.forEach(u => {
      const row = el("details", { class: "item" });
      const sumEl = el("summary", {}, el("span", { class: "uav" }, (u.name || u.u).slice(0, 1).toLocaleUpperCase("tr")),
        el("span", { class: "sum" }, el("b", {}, u.name || u.u), el("small", {}, ` ${u.u}`)),
        el("em", { class: "role r-" + u.role }, ROLE_NAMES[u.role] || u.role), u.u === r.me ? el("small", { class: "you" }, "siz") : null);
      row.append(sumEl);
      if (u.main) {
        row.append(el("div", { class: "in" }, el("p", { class: "hint wide" }, "Ana yönetici hesabı. Silinemez ve rolü değişmez. Şifresini bu hesapla girip \"Şifremi değiştir\" bölümünden değiştirin.")));
      } else {
        const nm = el("input", { type: "text", value: u.name }), rs = roleSel(u.role), pw = el("input", { type: "password", autocomplete: "new-password", placeholder: "Değiştirmek için yazın" });
        const out = el("p", { class: "msg wide", role: "status" });
        const sv = el("button", { type: "button", class: "btn small" }, "Kaydet");
        const del = el("button", { type: "button", class: "btn danger small" }, "Kullanıcıyı sil");
        sv.onclick = async () => {
          sv.disabled = true; say(out, "Kaydediliyor…");
          const x = await post("users_save", { u: u.u, name: nm.value, role: rs.value, password: pw.value });
          sv.disabled = false;
          if (x.ok) { pw.value = ""; say(out, "Kaydedildi.", "ok"); u.name = nm.value; u.role = rs.value; sumEl.querySelector("b").textContent = nm.value || u.u; const em = sumEl.querySelector("em"); em.textContent = ROLE_NAMES[rs.value]; em.className = "role r-" + rs.value; }
          else say(out, E[x.error] || "Kaydedilemedi, tekrar deneyin.", "err");
        };
        del.onclick = async () => {
          if (!confirm(`"${u.name || u.u}" silinsin mi? Bu kişi panele bir daha giremez.`)) return;
          const x = await post("users_delete", { u: u.u });
          if (x.ok) { row.remove(); msg("Kullanıcı silindi.", "ok"); } else say(out, E[x.error] || "Silinemedi.", "err");
        };
        row.append(el("div", { class: "in" }, lab("Adı", nm), lab("Rol", rs, ROLE_INFO[u.role]), lab("Yeni şifre", pw, "Boş bırakırsanız şifresi değişmez."),
          el("div", { class: "row wide" }, sv, del), out));
        rs.onchange = () => { rs.parentNode.querySelector(".hint").textContent = ROLE_INFO[rs.value]; };
      }
      list.append(row);
    });
    /* new user */
    const nu = el("input", { type: "text", autocapitalize: "none", spellcheck: "false", placeholder: "ör. ayse" }), nn = el("input", { type: "text", placeholder: "ör. Ayşe Yılmaz" });
    const nr = roleSel("editor"), np = el("input", { type: "password", autocomplete: "new-password", placeholder: "En az 8 karakter" });
    const nhint = el("small", { class: "hint" }, ROLE_INFO.editor); nr.onchange = () => { nhint.textContent = ROLE_INFO[nr.value]; };
    const nout = el("p", { class: "msg", role: "status" }), add = el("button", { type: "button", class: "btn" }, "Kullanıcıyı ekle");
    add.onclick = async () => {
      add.disabled = true; say(nout, "Ekleniyor…");
      const x = await post("users_save", { create: true, u: nu.value.trim().toLowerCase(), name: nn.value, role: nr.value, password: np.value });
      add.disabled = false;
      if (x.ok) { await openUsers(); msg(`Kullanıcı eklendi. Giriş bilgilerini kendisine iletin: kullanıcı adı "${nu.value.trim().toLowerCase()}" ve verdiğiniz şifre.`, "ok"); }
      else say(nout, E[x.error] || "Eklenemedi, tekrar deneyin.", "err");
    };
    F.append(
      el("section", { class: "fsec" }, el("h3", { class: "fsec-h" }, `Panel kullanıcıları (${r.users.length})`),
        el("p", { class: "hint" }, "Bir kullanıcıya tıklayınca adını, rolünü ve şifresini değiştirebilirsiniz."), list),
      el("section", { class: "fsec" }, el("h3", { class: "fsec-h" }, "Yeni kullanıcı ekle"),
        el("div", { class: "fsec-b" }, lab("Kullanıcı adı (girişte yazılır)", nu), lab("Adı soyadı", nn), el("label", { class: "f" }, el("span", { class: "lb" }, "Rol"), nr, nhint), lab("Şifre", np)),
        el("div", { class: "row" }, add), nout),
      el("section", { class: "fsec" }, el("h3", { class: "fsec-h" }, "Roller ne yapabilir?"),
        el("div", { class: "roles" }, Object.entries(ROLE_NAMES).map(([k, n]) => el("div", {}, el("em", { class: "role r-" + k }, n), el("p", { class: "hint" }, ROLE_INFO[k]))))));
  }

  /* Change your own password (api.php?a=pw_change) */
  function openPw() {
    if (!leave("pw")) return;
    $("#title").textContent = "Panel şifresi"; $("#save").hidden = true;
    location.hash = "pw";
    const F = $("#form"); F.innerHTML = "";
    const pw = (ac, ph) => el("input", { type: "password", autocomplete: ac, placeholder: ph || "" });
    const cur = pw("current-password"), n1 = pw("new-password", "En az 8 karakter"), n2 = pw("new-password");
    const out = el("p", { class: "msg", role: "status" });
    const go = el("button", { type: "button", class: "btn" }, "Şifreyi değiştir");
    const lab = (t, i) => el("label", { class: "f" }, el("span", { class: "lb" }, t), i);
    F.append(el("section", { class: "fsec" }, el("h3", { class: "fsec-h" }, "Şifreyi değiştir"),
      el("p", { class: "hint" }, "Yeni şifre hemen geçerli olur. Bir sonraki girişte yeni şifreyi kullanın. Harf, rakam ve işaret karışık, en az 8 karakterli bir şifre seçin."),
      el("div", { class: "fsec-b" }, lab("Şu anki şifre", cur), el("span"), lab("Yeni şifre", n1), lab("Yeni şifre (tekrar)", n2)),
      el("div", { class: "row" }, go), out));
    const say = (t, c) => { out.textContent = t; out.className = "msg " + (c || ""); };
    go.onclick = async () => {
      if (!cur.value) return say("Şu anki şifrenizi yazın.", "err");
      if (n1.value.length < 8) return say("Yeni şifre en az 8 karakter olmalı.", "err");
      if (n1.value !== n2.value) return say("Yeni şifreler birbirini tutmuyor.", "err");
      if (n1.value === cur.value) return say("Yeni şifre eskisiyle aynı.", "err");
      go.disabled = true; say("Kaydediliyor…");
      const x = await api("pw_change", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ current: cur.value, new: n1.value }) }).catch(() => ({}));
      go.disabled = false;
      if (x.ok) { cur.value = n1.value = n2.value = ""; say("Şifre değiştirildi. Bir sonraki girişte yeni şifreyi kullanın.", "ok"); }
      else say({ wrong: "Şu anki şifre yanlış.", wait: "Çok fazla deneme. 15 dakika sonra tekrar deneyin.", short: "Yeni şifre en az 8 karakter olmalı.", write: "Şifre kaydedilemedi (sunucu klasör izni)." }[x.error] || "Değiştirilemedi, tekrar deneyin.", "err");
    };
  }
  /* Bookings from the Google Sheet (rezervasyonlar.html in embedded mode, through api.php?a=rez). */
  function openRez() {
    if (!leave("rez")) return;
    $("#title").textContent = "Rezervasyonlar"; $("#save").hidden = true;
    $("#form").innerHTML = "";
    $("#form").append(el("iframe", { src: "rezervasyonlar.html?embed=1", title: "Rezervasyonlar", style: "width:100%;min-height:calc(100vh - 110px);border:0;grid-column:1/-1" }));
    $("#form").style.maxWidth = "none";
    location.hash = "rez";
  }
  /* Payment settings: card button, deposit, iyzico keys. Keys are kept on the server (idc-private), never sent back. */
  async function openPay() {
    if (!leave("pay")) return;
    $("#title").textContent = "Ödeme ayarları"; $("#save").hidden = true;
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
    setActive(f.f);
    $("#title").textContent = col.files.length > 1 ? `${col.label} · ${f.label}` : f.label;
    $("#form").innerHTML = "Yükleniyor…";
    const r = await api("load", {}, "&f=" + encodeURIComponent(f.f));
    cur = f; data = r.data && typeof r.data === "object" ? r.data : {}; dirty = false; $("#save").disabled = true; msg("", "");
    $("#form").innerHTML = "";
    $("#form").append(...renderFields(f.fields, data, f.f, true));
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

  function leave(id) {
    if (dirty && !confirm("Kaydedilmemiş değişiklikler silinsin mi?")) return false;
    dirty = false; cur = null; customSave = null; msg("", "");
    setActive(id); $("#form").style.maxWidth = "";
    return true;
  }
  const counter = (input, max) => {
    const c = el("small", { class: "count" });
    const upd = () => { const n = input.value.length; c.textContent = `${n} / ~${max} karakter`; c.classList.toggle("over", n > max); };
    input.addEventListener("input", upd); upd(); return c;
  };

  async function openBlog() {
    if (!leave("blog")) return;
    $("#title").textContent = "Blog yazıları"; $("#save").hidden = true;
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
    F.append(el("div", { class: "row btools" }, q, ls, el("button", { type: "button", class: "btn", onclick: () => newPost() }, "+ Yeni yazı")),
      el("p", { class: "hint" }, `Sitedeki ${r.posts.length} blog yazısı. Düzenlemek istediğinize tıklayın. Ana sayfaların Google bilgileri: `,
        el("button", { type: "button", class: "link", onclick: openSeoList }, "Sayfaların Google bilgileri"), "."), list);
    draw();
  }

  /* List of the site's other pages (home pages, cruise, NYE, blog lists) for their Google title and description */
  async function openSeoList() {
    if (!leave("seo")) return;
    $("#title").textContent = "Sayfaların Google bilgileri"; $("#save").hidden = true;
    location.hash = "seo";
    const F = $("#form"); F.innerHTML = "Yükleniyor…";
    const r = await api("blog_list").catch(() => ({}));
    if (!r.ok) { F.innerHTML = "Sayfalar okunamadı, sayfayı yenileyin."; return; }
    F.innerHTML = "";
    F.append(el("p", { class: "hint" }, "Bir sayfaya tıklayın: Google başlığı, açıklaması ve paylaşım fotoğrafı değişir."),
      el("div", { class: "blist" }, (r.pages || []).map(pg => el("button", { type: "button", class: "brow", onclick: () => openSeo(pg.file) },
        el("span", { class: "lang" }, pg.lang.toUpperCase()), el("span", { class: "t" }, el("b", {}, pg.label), el("small", {}, pg.url + " · " + pg.title))))),
      el("section", { class: "fsec" }, el("h3", { class: "fsec-h" }, "Diğer sayfaların Google bilgileri"),
        el("p", { class: "hint" }, "Tur sayfaları: ", el("button", { type: "button", class: "link", onclick: () => goTo("products") }, "Ürünler (turlar)"),
          " bölümünde, her turun içinde \"Tur sayfası ve Google\" kısmında. Tüm turların listelendiği sayfa (/tours/, /tr/turlar/ …) aynı bölümün en altında."),
        el("p", { class: "hint" }, "Blog yazıları: ", el("button", { type: "button", class: "link", onclick: openBlog }, "Blog yazıları"), " bölümünde, her yazının içinde.")));
  }

  function newPost() {
    if (!leave("blog")) return;
    $("#title").textContent = "Blog yazıları · Yeni yazı"; $("#save").hidden = true;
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
    F.append(el("p", {}, el("button", { type: "button", class: "link", onclick: openBlog }, "← Tüm yazılar")),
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
    if (!leave("blog")) return;
    $("#title").textContent = "Blog yazıları"; $("#save").hidden = false; $("#save").disabled = true;
    location.hash = "blog:" + path;
    const F = $("#form"); F.innerHTML = "Yükleniyor…";
    const r = await api("blog_get", {}, "&p=" + encodeURIComponent(path)).catch(() => ({}));
    if (!r.ok) { F.innerHTML = ""; F.append(el("p", {}, BLOG_ERR[r.error] || "Sayfa okunamadı."), el("button", { type: "button", class: "link", onclick: openBlog }, "← Tüm yazılar")); return; }
    const P = r.post, v = { title: P.title, description: P.description, h1: P.h1, summary: P.summary, image: P.image };
    $("#title").textContent = "Blog yazıları · " + P.h1;
    F.innerHTML = "";
    const inp = (k, tag = "input") => { const i = el(tag, tag === "input" ? { type: "text" } : {}); i.value = v[k] || ""; i.oninput = () => { v[k] = i.value; changed(); }; return i; };
    const lab = (t, i, hint, ...rest) => el("label", { class: "f" }, el("span", { class: "lb" }, t), i, hint ? el("small", { class: "hint" }, hint) : null, ...rest);
    const iH1 = inp("h1"), iT = inp("title"), iD = inp("description", "textarea"), iS = inp("summary", "textarea");
    const ed = editor(P);
    const del = el("button", { type: "button", class: "btn danger small" }, "Bu yazıyı sil");
    F.append(
      el("div", { class: "row ptools" }, el("button", { type: "button", class: "link", onclick: openBlog }, "← Tüm yazılar"),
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
      if (x.ok) { dirty = false; P.h1 = v.h1; $("#title").textContent = "Blog yazıları · " + v.h1; msg("Kaydedildi. Sayfa sitede güncellendi.", "ok"); }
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
    if (!leave("seo")) return;
    $("#title").textContent = "Sayfaların Google bilgileri"; $("#save").hidden = false; $("#save").disabled = true;
    location.hash = "seo:" + file;
    const F = $("#form"); F.innerHTML = "Yükleniyor…";
    const r = await api("seo_get", {}, "&f=" + encodeURIComponent(file)).catch(() => ({}));
    if (!r.ok) { F.innerHTML = ""; F.append(el("p", {}, "Sayfa okunamadı."), el("button", { type: "button", class: "link", onclick: openSeoList }, "← Tüm sayfalar")); return; }
    const P = r.page, v = { title: P.title, description: P.description, image: P.image };
    $("#title").textContent = "Google bilgileri · " + P.label;
    const inp = (k, tag = "input") => { const i = el(tag, tag === "input" ? { type: "text" } : {}); i.value = v[k] || ""; i.oninput = () => { v[k] = i.value; changed(); }; return i; };
    const lab = (t, i, hint, ...rest) => el("label", { class: "f" }, el("span", { class: "lb" }, t), i, hint ? el("small", { class: "hint" }, hint) : null, ...rest);
    const iT = inp("title"), iD = inp("description", "textarea");
    F.innerHTML = "";
    F.append(el("div", { class: "row ptools" }, el("button", { type: "button", class: "link", onclick: openSeoList }, "← Tüm sayfalar"),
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

  /* Long forms are split into titled cards. Fields not listed here (e.g. added later to schema.json) go into "Diğer". */
  const GROUPS = {
    settings: [
      ["İletişim bilgileri", "Sitede, alt kısımda ve iletişim düğmelerinde görünür.", ["whatsapp", "telegram", "phone", "instagram", "email", "address"]],
      ["Ekstralar ve döviz kurları", "", ["prices", "rates"]],
      ["Rezervasyon kuralları", "", ["closedDates", "sameDayCutoff", "transferCutoff", "maxGuests", "transferAreas", "reservationsUrl"]],
      ["Şirket ve tekne bilgileri", "", ["license", "since", "guests", "boat"]],
      ["Misafir yorumları", "Google ve Tripadvisor puanınız, sayfa linkleriniz ve sitede görünen gerçek misafir yorumları.", ["reviewScores", "reviewLinks", "reviews"]]
    ],
    "products[]": [
      ["Genel", "", ["id", "slug", "active", "type", "date"]],
      ["Adı ve anlatımı", "", ["name", "badge", "when", "times", "description", "features", "showMenu"]],
      ["Fotoğraflar", "", ["photos"]],
      ["Fiyatlar", "", ["prices", "tables", "drinks", "transfer"]],
      ["Tur sayfası ve Google", "", ["content", "seo", "links"]]
    ]
  };
  const WIDE = ["object", "list", "text", "image"];
  const fieldNode = (x, holder) => { const n = field(x, holder); if (WIDE.includes(x.widget)) n.classList.add("wide"); return n; };
  const section = (title, hint, nodes) => el("section", { class: "fsec wide" }, title ? el("h3", { class: "fsec-h" }, title) : null,
    hint ? el("p", { class: "hint" }, hint) : null, el("div", { class: "fsec-b" }, nodes));
  /* renderFields(fields, holder, key, top): the form for one file (top) or for one list item */
  function renderFields(fields, holder, key, top) {
    const G = GROUPS[key];
    if (G) {
      const byName = Object.fromEntries(fields.map(x => [x.name, x])), used = new Set();
      const out = G.map(([t, h, names]) => {
        const fs = names.filter(n => byName[n]); fs.forEach(n => used.add(n));
        return fs.length ? section(t, h, fs.map(n => fieldNode(byName[n], holder))) : null;
      }).filter(Boolean);
      const rest = fields.filter(x => !used.has(x.name));
      if (rest.length) out.push(section("Diğer", "", rest.map(x => fieldNode(x, holder))));
      return out;
    }
    if (!top) return fields.map(x => fieldNode(x, holder));
    /* page level: each list, text or open object gets its own card; short fields next to each other share one */
    const out = []; let simple = [];
    const flush = () => { if (simple.length) { out.push(section("", "", simple)); simple = []; } };
    fields.forEach(x => {
      if (x.widget === "list" || x.widget === "text" || (x.widget === "object" && !x.collapsed)) { flush(); const n = field({ ...x, _bare: true }, holder); n.classList.add("wide"); out.push(section(x.label || x.name, x.hint, [n])); }
      else if (x.widget === "object") { flush(); out.push(fieldNode(x, holder)); }   // a collapsed object is already a card
      else simple.push(fieldNode(x, holder));
    });
    flush();
    return out;
  }

  /* field(f, holder): edits holder[f.name] in place. f._bare: no label or hint (the card around it shows them). */
  function field(f, holder) {
    if (!(f.name in holder) || holder[f.name] === undefined) holder[f.name] = defaultOf(f);
    const label = f.label || f.name;
    const hint = f.hint && !f._bare ? el("small", { class: "hint" }, f.hint) : null;
    const set = v => { holder[f.name] = v; changed(); };
    const v = holder[f.name];
    switch (f.widget) {
      case "object": {
        if (!v || typeof v !== "object" || Array.isArray(v)) holder[f.name] = defaultOf(f);
        const box = el(f.collapsed ? "details" : "div", { class: "obj" + (f._bare ? " bare" : "") }, f._bare ? null : el(f.collapsed ? "summary" : "div", { class: "lb" }, label), hint);
        const kids = (f.fields || []).map(x => field(x, holder[f.name]));
        if (kids.length > 1 && (f.fields || []).every(x => !WIDE.includes(x.widget))) box.append(el("div", { class: "ogrid" }, kids));   // short fields side by side
        else box.append(...kids);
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
      case "text": { const i = el("textarea", { oninput: e => set(e.target.value) }); i.value = v || ""; i._f = f; return el("label", { class: "f" }, f._bare ? null : el("span", { class: "lb" }, label), i, hint); }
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
    const box = el("div", { class: "f" }, f._bare ? null : el("span", { class: "lb" }, label), hint, wrap);
    const draw = (openIdx = -1) => {
      wrap.innerHTML = "";
      arr.forEach((it, i) => {
        const sum = el("span", { class: "sum" });
        const upd = () => {
          if (f.cards) return cardSum(sum, arr[i], i);
          sum.textContent = summary(f.summary, it) || `${i + 1}. öğe`;
        };
        const tools = el("span", { class: "tools" },
          el("button", { type: "button", title: "Yukarı", onclick: e => { e.preventDefault(); if (i) { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); changed(); draw(i - 1); } } }, "↑"),
          el("button", { type: "button", title: "Aşağı", onclick: e => { e.preventDefault(); if (i < arr.length - 1) { arr.splice(i + 1, 0, arr.splice(i, 1)[0]); changed(); draw(i + 1); } } }, "↓"),
          el("button", { type: "button", title: "Sil", onclick: e => { e.preventDefault(); if (confirm("Bu öğe silinsin mi?")) { arr.splice(i, 1); changed(); draw(); } } }, "Sil"));
        if (single) {   // list of plain values: one compact row per value
          const h = { v: arr[i] }; const fe = field({ ...single, name: "v", label: single.label }, h);
          fe.addEventListener("input", () => { arr[i] = h.v; });
          wrap.append(el("div", { class: "srow" }, fe, tools)); return;
        }
        const inner = el("div", { class: "in", oninput: upd, onchange: upd });
        if (!it || typeof it !== "object") arr[i] = {};
        inner.append(...renderFields(f.fields || [], arr[i], f.name + "[]", false));
        const d = el("details", { class: "item" + (f.cards ? " pcard" : ""), open: i === openIdx }, el("summary", {}, sum, tools), inner);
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
  $("#menuBtn").onclick = () => { $(".side").classList.toggle("open"); $("#shade").classList.toggle("on", $(".side").classList.contains("open")); };
  $("#shade").onclick = () => { $(".side").classList.remove("open"); $("#shade").classList.remove("on"); };

  /* ---------- start ---------- */
  async function start() {
    $("#login").hidden = true; $("#app").hidden = false;
    if (!SCHEMA.length) SCHEMA = await (await fetch("schema.json", { cache: "no-cache" })).json();
    buildNav();   // again on every sign-in: the menu depends on the user's role
    $("#who").textContent = ME ? `${ME.main ? ME.u : ME.name} · ${ROLE_NAMES[ME.role] || ME.role}` : "";
    const want = location.hash.slice(1);
    if (want && !allowed(want.split(":")[0])) return openHome();
    if (want === "" || want === "home") return openHome();
    if (want === "seo") return openSeoList();
    if (want === "pw") return openPw();
    if (want === "users") return openUsers();
    if (want === "rez") return openRez();
    if (want === "pay") return openPay();
    if (want === "blog") return openBlog();
    if (want.startsWith("blog:")) return openPost(decodeURIComponent(want.slice(5)));
    if (want.startsWith("seo:")) return openSeo(decodeURIComponent(want.slice(4)));
    for (const col of SCHEMA) for (const f of col.files) if (f.f === want) return open(f, col);
    openHome();
  }
  api("me").then(r => { if (r.ok) { CSRF = r.csrf; ME = r.user; PERMS = r.perms || []; start(); } else showLogin(r.setup ? "Önce idc-private/config.php dosyasına bir şifre yazın (rehbere bakın)." : ""); }).catch(() => showLogin());
})();
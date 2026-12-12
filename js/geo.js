/* Picks the opening language from where the visitor is.
   Order: the visitor's own earlier choice → ?lang=xx in the link → country → browser language → English.
   Country comes from SITE.geoUrl if set (an endpoint that returns a 2-letter country code,
   e.g. a Cloudflare Worker returning the CF-IPCountry header), otherwise from the device time zone.
   Visitors whose device is already on Istanbul time (tourists in the city) are not forced
   to Turkish: their browser language decides. */
window.GEO = (() => {
  const COUNTRY_LANG = {};
  const set = (lang, list) => list.split(" ").forEach(c => { COUNTRY_LANG[c] = lang; });
  set("ru", "RU BY KZ KG");
  set("es", "ES MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY PR GQ");
  set("de", "DE AT CH LI");
  set("ar", "SA AE QA KW BH OM JO LB SY IQ EG LY TN DZ MA YE SD PS");
  set("tr", "TR CY");
  // everything else (US, GB, IE, CA, AU, NZ, …) → English

  const TZ_COUNTRY = {};
  const tz = (c, list) => list.split(" ").forEach(z => { TZ_COUNTRY[z] = c; });
  tz("RU", "Europe/Moscow Europe/Kaliningrad Europe/Samara Europe/Volgograd Europe/Saratov Europe/Ulyanovsk Europe/Kirov Europe/Astrakhan Asia/Yekaterinburg Asia/Omsk Asia/Novosibirsk Asia/Barnaul Asia/Tomsk Asia/Novokuznetsk Asia/Krasnoyarsk Asia/Irkutsk Asia/Chita Asia/Yakutsk Asia/Khandyga Asia/Vladivostok Asia/Ust-Nera Asia/Magadan Asia/Sakhalin Asia/Srednekolymsk Asia/Kamchatka Asia/Anadyr");
  tz("BY", "Europe/Minsk"); tz("KZ", "Asia/Almaty Asia/Qostanay Asia/Aqtobe Asia/Aqtau Asia/Atyrau Asia/Oral Asia/Qyzylorda"); tz("KG", "Asia/Bishkek");
  tz("ES", "Europe/Madrid Atlantic/Canary Africa/Ceuta");
  tz("MX", "America/Mexico_City America/Cancun America/Merida America/Monterrey America/Matamoros America/Chihuahua America/Ciudad_Juarez America/Ojinaga America/Mazatlan America/Bahia_Banderas America/Hermosillo America/Tijuana");
  tz("AR", "America/Buenos_Aires America/Argentina/Buenos_Aires America/Argentina/Cordoba America/Argentina/Salta America/Argentina/Jujuy America/Argentina/Tucuman America/Argentina/Catamarca America/Argentina/La_Rioja America/Argentina/San_Juan America/Argentina/Mendoza America/Argentina/San_Luis America/Argentina/Rio_Gallegos America/Argentina/Ushuaia");
  tz("CO", "America/Bogota"); tz("CL", "America/Santiago America/Punta_Arenas Pacific/Easter"); tz("PE", "America/Lima");
  tz("VE", "America/Caracas"); tz("EC", "America/Guayaquil Pacific/Galapagos"); tz("GT", "America/Guatemala"); tz("CU", "America/Havana");
  tz("BO", "America/La_Paz"); tz("DO", "America/Santo_Domingo"); tz("HN", "America/Tegucigalpa"); tz("PY", "America/Asuncion");
  tz("SV", "America/El_Salvador"); tz("NI", "America/Managua"); tz("CR", "America/Costa_Rica"); tz("PA", "America/Panama");
  tz("UY", "America/Montevideo"); tz("PR", "America/Puerto_Rico");
  tz("DE", "Europe/Berlin Europe/Busingen"); tz("AT", "Europe/Vienna"); tz("CH", "Europe/Zurich");
  tz("SA", "Asia/Riyadh"); tz("AE", "Asia/Dubai"); tz("QA", "Asia/Qatar"); tz("KW", "Asia/Kuwait"); tz("BH", "Asia/Bahrain");
  tz("OM", "Asia/Muscat"); tz("JO", "Asia/Amman"); tz("LB", "Asia/Beirut"); tz("IQ", "Asia/Baghdad"); tz("EG", "Africa/Cairo");
  tz("MA", "Africa/Casablanca"); tz("DZ", "Africa/Algiers"); tz("TN", "Africa/Tunis"); tz("LY", "Africa/Tripoli");

  const supported = l => !!window.I18N[l];
  function fromTimezone() {
    try { return TZ_COUNTRY[Intl.DateTimeFormat().resolvedOptions().timeZone] || ""; } catch (e) { return ""; }
  }
  function fromBrowser() {
    for (const l of navigator.languages || [navigator.language || ""]) {
      const c = String(l).slice(0, 2).toLowerCase();
      if (supported(c)) return c;
    }
    return "";
  }
  function fromLink() {
    const m = /[?&]lang=([a-z]{2})/i.exec(location.search);
    return m && supported(m[1].toLowerCase()) ? m[1].toLowerCase() : "";
  }
  const langFor = country => { const l = COUNTRY_LANG[String(country).toUpperCase()]; return l && supported(l) ? l : "en"; };

  /* Synchronous first guess, so the page never flashes in the wrong language. */
  function initial(saved) {
    if (saved && supported(saved)) return saved;
    const link = fromLink(); if (link) return link;
    const c = fromTimezone(); if (c) return langFor(c);
    return fromBrowser() || "en";
  }
  /* Optional IP lookup; calls back only if it gives a different answer. */
  function refine(url, current, cb) {
    if (!url) return;
    fetch(url, { cache: "force-cache" }).then(r => r.ok ? r.text() : "").then(t => {
      const c = (t || "").trim().slice(0, 2);
      if (!/^[A-Za-z]{2}$/.test(c)) return;
      const l = langFor(c);
      if (l !== current) cb(l);
    }).catch(() => {});
  }
  return { initial, refine };
})();

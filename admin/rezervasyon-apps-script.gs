/**
 * Rezervasyon tablosu – Google Apps Script
 * Sitedeki her rezervasyon talebini (WhatsApp/Telegram'a gönderilirken) ve kartla ödenen her rezervasyonu
 * bu Google E-Tablo'ya yeni satır olarak ekler. Kartla ödenenler "Ödendi" durumuyla gelir.
 * Kurulum adımları: admin/REHBER.md → "Rezervasyon tablosu".
 */

// Yeni talepte e-posta almak isterseniz adresinizi yazın (boş bırakırsanız e-posta gönderilmez).
const BILDIRIM_EPOSTA = "";

// Kartla ödeme: idc-private/config.php içindeki tablo_anahtari ile aynı uzun rastgele yazı (rehber: "Online kartla ödeme").
// Sadece bu anahtarı bilen sunucu satırı "Ödendi" diye yazabilir; başkası sahte ödeme satırı ekleyemez.
const ODEME_ANAHTARI = "";

const BASLIKLAR = ["Geliş zamanı", "Durum", "Kanal", "Tur", "Tarih", "Yetişkin", "Çocuk", "Bebek", "Masa", "İçecek",
  "Transfer bölgesi", "Pasta", "İsim", "Telefon", "Otel", "Not", "Toplam (EUR)", "Para birimi", "Dil",
  "E-posta", "Ödenen tutar", "Rezervasyon no", "iyzico ödeme no"];
const DURUMLAR = ["Yeni", "Ödendi", "Arandı", "Onaylandı", "İptal", "Geldi"];
const TUR = { night: "Gece turu", nye: "Yılbaşı" };
const MASA = { std: "Standart", win: "Cam kenarı", vip: "VIP" };
const ICECEK = { soft: "Meşrubat", alc: "Alkollü" };

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const s = (v, n) => String(v == null ? "" : v).slice(0, n || 200);
    const num = v => Math.max(0, Math.min(999, parseInt(v, 10) || 0));
    if (!s(d.name).trim() || !s(d.phone).trim()) return out("eksik");
    const sh = sayfa();
    const odendi = !!ODEME_ANAHTARI && d.key === ODEME_ANAHTARI && !!s(d.paid).trim();
    if (!odendi) { d.paid = ""; d.paymentId = ""; }
    sh.appendRow([new Date(), odendi ? "Ödendi" : "Yeni", s(d.channel, 20), s(d.productName, 60) || TUR[d.product] || s(d.product, 20), s(d.date, 10),
      num(d.adults), num(d.kids), num(d.babies), MASA[d.table] || s(d.table, 10), ICECEK[d.drinks] || "",
      s(d.transfer, 60), d.cake ? "Evet" : "", s(d.name, 80), "'" + s(d.phone, 30), s(d.hotel, 120), s(d.note, 500),
      Number(d.totalEur) || 0, s(d.currency, 3), s(d.lang, 2),
      s(d.email, 100), s(d.paid, 30), s(d.ref, 20), s(d.paymentId, 30)]);
    if (BILDIRIM_EPOSTA) {
      MailApp.sendEmail(BILDIRIM_EPOSTA, (odendi ? "Kartla ödendi: " : "Yeni rezervasyon talebi: ") + s(d.name, 80) + " · " + s(d.date, 10),
        [s(d.productName, 60) || TUR[d.product] || "", "Tarih: " + s(d.date, 10), "Kişi: " + num(d.adults) + " yetişkin, " + num(d.kids) + " çocuk, " + num(d.babies) + " bebek",
         "Telefon: " + s(d.phone, 30), "Kanal: " + s(d.channel, 20), "Toplam: €" + (Number(d.totalEur) || 0),
         odendi ? "Ödenen: " + s(d.paid, 30) + " · Rezervasyon no: " + s(d.ref, 20) : ""].join("\n"));
    }
    return out("ok");
  } catch (err) {
    return out("hata");
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return out("Rezervasyon tablosu çalışıyor."); }

function sayfa() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName("Rezervasyonlar");
  if (!sh) {
    sh = ss.insertSheet("Rezervasyonlar", 0);
    sh.appendRow(BASLIKLAR);
    sh.setFrozenRows(1);
    sh.getRange("A2:A").setNumberFormat("dd.mm.yyyy hh:mm");
    bicim(sh);
  } else if (sh.getRange(1, BASLIKLAR.length).getValue() !== BASLIKLAR[BASLIKLAR.length - 1]) {
    // Eski tablo: yeni sütun başlıklarını ve "Ödendi" durumunu ekle.
    sh.getRange(1, 1, 1, BASLIKLAR.length).setValues([BASLIKLAR]);
    bicim(sh);
  }
  return sh;
}

function bicim(sh) {
  sh.getRange(1, 1, 1, BASLIKLAR.length).setFontWeight("bold").setBackground("#0e2a47").setFontColor("#ffffff");
  sh.getRange("B2:B").setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(DURUMLAR, true).build());
  const r = sh.getRange(2, 1, sh.getMaxRows() - 1, BASLIKLAR.length);
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$B2="Yeni"').setBackground("#fff4c2").setRanges([r]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$B2="Ödendi"').setBackground("#c8ecf7").setRanges([r]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$B2="Onaylandı"').setBackground("#d9f2dd").setRanges([r]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$B2="İptal"').setBackground("#f6d5d5").setRanges([r]).build()
  ]);
}

/** Kurulumda bir kez çalıştırın: tabloyu hazırlar ve izin ister. */
function kurulum() { sayfa(); }

function out(t) { return ContentService.createTextOutput(t); }

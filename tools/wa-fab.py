#!/usr/bin/env python3
"""Adds (or refreshes) the fixed round WhatsApp button on static pages that don't have the main site's chat button.
Usage: python3 tools/wa-fab.py NUMBER FILE...   The block sits between <!--wa-fab--> and <!--/wa-fab--> so it can be re-run."""
import re, sys, urllib.parse
LABEL = {"en": "Chat with us on WhatsApp", "tr": "WhatsApp'tan yazın", "de": "Schreiben Sie uns auf WhatsApp",
         "ru": "Напишите нам в WhatsApp", "es": "Escríbenos por WhatsApp", "ar": "راسلنا على واتساب"}
MSG = {"en": "Hello, I'd like to book the Bosphorus dinner cruise. Date: Guests: ",
       "tr": "Merhaba, yemekli Boğaz turu için rezervasyon yapmak istiyorum. Tarih: Kişi sayısı: ",
       "de": "Hallo, ich möchte die Bosporus-Dinner-Kreuzfahrt buchen. Datum: Personen: ",
       "ru": "Здравствуйте, хочу забронировать ужин-круиз по Босфору. Дата: Гостей: ",
       "es": "Hola, quiero reservar el crucero con cena por el Bósforo. Fecha: Personas: ",
       "ar": "مرحبًا، أود حجز رحلة العشاء في البوسفور. التاريخ: عدد الأشخاص: "}
ICON = '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>'
CSS = ('<style>.wa-fab{position:fixed;inset-inline-end:18px;bottom:14px;z-index:45;width:58px;height:58px;border-radius:50%;background:#1f9d55;color:#fff;'
       'display:grid;place-items:center;box-shadow:0 10px 24px rgb(0 0 0 / .3);text-decoration:none}.wa-fab:hover{background:#178a49}'
       '.wa-fab i{position:absolute;top:4px;inset-inline-end:4px;width:13px;height:13px;border-radius:50%;background:#7CFC9A;border:2px solid #1f9d55}'
       '@media print{.wa-fab{display:none}}</style>')
BLOCK = re.compile(r"\n?<!--wa-fab-->.*?<!--/wa-fab-->", re.S)

def block(lang, number):
    href = "https://wa.me/%s?text=%s" % (number, urllib.parse.quote(MSG[lang]))
    return ('<!--wa-fab--><a class="wa-fab" href="%s" target="_blank" rel="nofollow noopener" aria-label="%s" title="%s">%s<i></i></a>%s<!--/wa-fab-->'
            % (href, LABEL[lang], LABEL[lang], ICON, CSS))

def main():
    number, files = sys.argv[1], sys.argv[2:]
    for f in files:
        s = open(f, encoding="utf-8").read()
        if 'id="chatBtn"' in s: continue
        m = re.search(r'<html[^>]*\blang="([a-z]{2})', s)
        lang = m.group(1) if m and m.group(1) in LABEL else "en"
        s2 = BLOCK.sub("", s)
        i = s2.rindex("</body>")
        s2 = s2[:i] + block(lang, number) + "\n" + s2[i:]
        if s2 != s:
            open(f, "w", encoding="utf-8").write(s2); print("ok", lang, f)

if __name__ == "__main__": main()

<?php
/* Istanbul Dinner Cruise – gizli ayarlar.
   Bu dosya public_html'in DIŞINDA durur (/home/KULLANICI/idc-private/config.php), internetten açılamaz.
   Değiştirdikten sonra kaydetmeniz yeterli. */
return [

  /* Yönetim paneli şifresi (site.com/admin). Uzun ve tahmin edilmesi zor bir şey yazın. */
  'admin_password' => '',

  /* iyzico kartla ödeme. iyzico panelinde Ayarlar → API anahtarları.
     Önce test (sandbox) anahtarlarıyla deneyin. Canlıya geçerken canlı anahtarları yazın
     ve alttaki adresi 'https://api.iyzipay.com' yapın. */
  'iyzico_api_key'    => '',
  'iyzico_secret_key' => '',
  'iyzico_base_url'   => 'https://sandbox-api.iyzipay.com',

  /* Rezervasyon tablosuna "Ödendi" satırını sadece sitenin yazabilmesi için uzun rastgele bir yazı.
     Apps Script'teki ODEME_ANAHTARI ile aynı olmalı. */
  'tablo_anahtari' => '',
];

<?php
/* POST api/odeme-sonuc.php?ref=IDC-... : iyzico sends the guest's browser here after the payment page, with a token.
   We ask iyzico for the result with our secret key, check the amount, mark it paid and send the guest back to the site. */
declare(strict_types=1);
require __DIR__ . '/lib/odeme.php';
$to = (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST')
  ? odeme_sonuc(substr((string)($_GET['ref'] ?? ''), 0, 20), substr((string)($_POST['token'] ?? ''), 0, 200))
  : origin() . '/?odeme=hata';
header('Cache-Control: no-store');
header('Location: ' . $to, true, 303);

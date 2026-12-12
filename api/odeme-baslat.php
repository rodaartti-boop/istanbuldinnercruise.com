<?php
/* POST api/odeme-baslat.php : the booking window sends the booking here when the guest presses "Pay by card". */
declare(strict_types=1);
require __DIR__ . '/lib/odeme.php';
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { json_out(['error' => 'method'], 405); exit; }
[$status, $data] = odeme_baslat((string)file_get_contents('php://input', false, null, 0, 20000));
json_out($data, $status);

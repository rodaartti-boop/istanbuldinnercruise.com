<?php
/* POST api/talep.php : the booking window sends the request here when the guest presses "Send booking request". */
declare(strict_types=1);
require __DIR__ . '/lib/talep.php';
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { json_out(['error' => 'method'], 405); exit; }
[$status, $data] = talep_gonder((string)file_get_contents('php://input', false, null, 0, 20000));
json_out($data, $status);

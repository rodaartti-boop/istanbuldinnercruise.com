<?php
/* Day-before reminder e-mails. cPanel → Cron Jobs runs this every hour:
     php /home/USER/istanbuldinnercruise.com/api/lib/hatirlatma.php
   Only from the command line; api/lib is closed to the web by its .htaccess anyway. */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/bilet.php';
$n = bilet_reminders();
if ($n) error_log("hatirlatma: $n e-posta gönderildi");

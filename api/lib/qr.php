<?php
/* Small QR code maker for the e-ticket (byte mode, error correction level M, versions 1–10, enough for ~200 characters).
   qr_matrix() gives rows of true (dark) / false (light); qr_png() turns it into a PNG without needing the GD extension.
   Follows ISO/IEC 18004 the same way as Project Nayuki's reference implementation. */
declare(strict_types=1);

const QR_ECC_M = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];   // error correction codewords per block, by version
const QR_BLOCKS_M = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];          // number of blocks, by version

function qr_raw_modules(int $v): int {
  $r = (16 * $v + 128) * $v + 64;
  if ($v >= 2) { $n = intdiv($v, 7) + 2; $r -= (25 * $n - 10) * $n - 55; if ($v >= 7) $r -= 36; }
  return $r;
}
function qr_data_codewords(int $v): int { return intdiv(qr_raw_modules($v), 8) - QR_ECC_M[$v] * QR_BLOCKS_M[$v]; }

function qr_gf_mul(int $x, int $y): int {
  $z = 0;
  for ($i = 7; $i >= 0; $i--) { $z = (($z << 1) ^ (($z >> 7) * 0x11D)) & 0xFF; $z ^= (($y >> $i) & 1) * $x; }
  return $z;
}
function qr_rs_divisor(int $deg): array {
  $r = array_fill(0, $deg, 0); $r[$deg - 1] = 1; $root = 1;
  for ($i = 0; $i < $deg; $i++) {
    for ($j = 0; $j < $deg; $j++) { $r[$j] = qr_gf_mul($r[$j], $root); if ($j + 1 < $deg) $r[$j] ^= $r[$j + 1]; }
    $root = qr_gf_mul($root, 0x02);
  }
  return $r;
}
function qr_rs_remainder(array $data, array $div): array {
  $r = array_fill(0, count($div), 0);
  foreach ($data as $b) {
    $f = $b ^ array_shift($r); $r[] = 0;
    foreach ($div as $i => $d) $r[$i] ^= qr_gf_mul($d, $f);
  }
  return $r;
}

function qr_align_positions(int $v, int $size): array {
  if ($v === 1) return [];
  $n = intdiv($v, 7) + 2;
  $step = (int)(ceil(($v * 4 + 4) / ($n * 2 - 2)) * 2);
  $r = [6];
  for ($pos = $size - 7; count($r) < $n; $pos -= $step) array_splice($r, 1, 0, [$pos]);
  return $r;
}

function qr_matrix(string $text): array {
  $bytes = array_values(unpack('C*', $text) ?: []);
  $len = count($bytes);
  for ($v = 1; $v <= 10; $v++) if (4 + ($v < 10 ? 8 : 16) + 8 * $len <= qr_data_codewords($v) * 8) break;
  if ($v > 10) throw new InvalidArgumentException('qr: text too long');
  $size = $v * 4 + 17;

  /* data bits */
  $bits = [];
  $put = function (int $val, int $n) use (&$bits) { for ($i = $n - 1; $i >= 0; $i--) $bits[] = ($val >> $i) & 1; };
  $put(4, 4); $put($len, $v < 10 ? 8 : 16); foreach ($bytes as $b) $put($b, 8);
  $cap = qr_data_codewords($v) * 8;
  $put(0, min(4, $cap - count($bits)));
  $put(0, (8 - count($bits) % 8) % 8);
  for ($pad = 0xEC; count($bits) < $cap; $pad ^= 0xEC ^ 0x11) $put($pad, 8);
  $data = [];
  for ($i = 0; $i < count($bits); $i += 8) { $c = 0; for ($j = 0; $j < 8; $j++) $c = ($c << 1) | $bits[$i + $j]; $data[] = $c; }

  /* error correction + interleaving */
  $nb = QR_BLOCKS_M[$v]; $ecl = QR_ECC_M[$v]; $raw = intdiv(qr_raw_modules($v), 8);
  $nShort = $nb - $raw % $nb; $shortLen = intdiv($raw, $nb);
  $div = qr_rs_divisor($ecl); $blocks = []; $k = 0;
  for ($i = 0; $i < $nb; $i++) {
    $dl = $shortLen - $ecl + ($i < $nShort ? 0 : 1);
    $dat = array_slice($data, $k, $dl); $k += $dl;
    $ecc = qr_rs_remainder($dat, $div);
    if ($i < $nShort) $dat[] = 0;
    $blocks[] = array_merge($dat, $ecc);
  }
  $cw = [];
  for ($i = 0; $i < count($blocks[0]); $i++)
    foreach ($blocks as $j => $bl) if ($i !== $shortLen - $ecl || $j >= $nShort) $cw[] = $bl[$i];

  /* function patterns */
  $m = array_fill(0, $size, array_fill(0, $size, false));
  $fn = array_fill(0, $size, array_fill(0, $size, false));
  $set = function (int $x, int $y, bool $d) use (&$m, &$fn) { $m[$y][$x] = $d; $fn[$y][$x] = true; };
  for ($i = 0; $i < $size; $i++) { $set(6, $i, $i % 2 === 0); $set($i, 6, $i % 2 === 0); }
  foreach ([[3, 3], [$size - 4, 3], [3, $size - 4]] as [$cx, $cy])
    for ($dy = -4; $dy <= 4; $dy++) for ($dx = -4; $dx <= 4; $dx++) {
      $x = $cx + $dx; $y = $cy + $dy; $d = max(abs($dx), abs($dy));
      if ($x >= 0 && $x < $size && $y >= 0 && $y < $size) $set($x, $y, $d !== 2 && $d !== 4);
    }
  $al = qr_align_positions($v, $size); $na = count($al);
  for ($i = 0; $i < $na; $i++) for ($j = 0; $j < $na; $j++) {
    if (($i === 0 && $j === 0) || ($i === 0 && $j === $na - 1) || ($i === $na - 1 && $j === 0)) continue;
    for ($dy = -2; $dy <= 2; $dy++) for ($dx = -2; $dx <= 2; $dx++) $set($al[$i] + $dx, $al[$j] + $dy, max(abs($dx), abs($dy)) !== 1);
  }
  $format = function (int $mask) use ($set, $size) {
    $d = (0 << 3) | $mask;   // level M = 00
    $r = $d; for ($i = 0; $i < 10; $i++) $r = ($r << 1) ^ (($r >> 9) * 0x537);
    $b = (($d << 10) | $r) ^ 0x5412;
    $g = fn(int $i) => (($b >> $i) & 1) === 1;
    for ($i = 0; $i <= 5; $i++) $set(8, $i, $g($i));
    $set(8, 7, $g(6)); $set(8, 8, $g(7)); $set(7, 8, $g(8));
    for ($i = 9; $i < 15; $i++) $set(14 - $i, 8, $g($i));
    for ($i = 0; $i < 8; $i++) $set($size - 1 - $i, 8, $g($i));
    for ($i = 8; $i < 15; $i++) $set(8, $size - 15 + $i, $g($i));
    $set(8, $size - 8, true);
  };
  $format(0);
  if ($v >= 7) {
    $r = $v; for ($i = 0; $i < 12; $i++) $r = ($r << 1) ^ (($r >> 11) * 0x1F25);
    $b = ($v << 12) | $r;
    for ($i = 0; $i < 18; $i++) { $bit = (($b >> $i) & 1) === 1; $a = $size - 11 + $i % 3; $c = intdiv($i, 3); $set($a, $c, $bit); $set($c, $a, $bit); }
  }

  /* codewords, zigzag */
  $i = 0; $total = count($cw) * 8;
  for ($right = $size - 1; $right >= 1; $right -= 2) {
    if ($right === 6) $right = 5;
    for ($vert = 0; $vert < $size; $vert++) for ($j = 0; $j < 2; $j++) {
      $x = $right - $j; $up = (($right + 1) & 2) === 0; $y = $up ? $size - 1 - $vert : $vert;
      if (!$fn[$y][$x] && $i < $total) { $m[$y][$x] = (($cw[$i >> 3] >> (7 - ($i & 7))) & 1) === 1; $i++; }
    }
  }

  /* masks: keep the one with the lowest penalty */
  $best = null; $bestScore = PHP_INT_MAX; $base = $m;
  for ($mask = 0; $mask < 8; $mask++) {
    $m = $base;
    for ($y = 0; $y < $size; $y++) for ($x = 0; $x < $size; $x++) {
      if ($fn[$y][$x]) continue;
      switch ($mask) {
        case 0: $inv = ($x + $y) % 2 === 0; break;
        case 1: $inv = $y % 2 === 0; break;
        case 2: $inv = $x % 3 === 0; break;
        case 3: $inv = ($x + $y) % 3 === 0; break;
        case 4: $inv = (intdiv($x, 3) + intdiv($y, 2)) % 2 === 0; break;
        case 5: $inv = $x * $y % 2 + $x * $y % 3 === 0; break;
        case 6: $inv = ($x * $y % 2 + $x * $y % 3) % 2 === 0; break;
        default: $inv = (($x + $y) % 2 + $x * $y % 3) % 2 === 0;
      }
      if ($inv) $m[$y][$x] = !$m[$y][$x];
    }
    $format($mask);
    $s = qr_penalty($m, $size);
    if ($s < $bestScore) { $bestScore = $s; $best = $m; }
  }
  return $best;
}

/* Rules 1 (runs), 2 (2x2 blocks), 3 (finder-like patterns) and 4 (dark balance). */
function qr_penalty(array $m, int $n): int {
  $p = 0; $dark = 0;
  for ($pass = 0; $pass < 2; $pass++) for ($a = 0; $a < $n; $a++) {
    $run = 0; $prev = null; $line = '';
    for ($b = 0; $b < $n; $b++) {
      $c = $pass ? $m[$b][$a] : $m[$a][$b];
      $line .= $c ? '1' : '0';
      if ($c === $prev) { $run++; if ($run === 5) $p += 3; elseif ($run > 5) $p++; } else { $run = 1; $prev = $c; }
    }
    $p += 40 * (substr_count('0000' . $line . '0000', '00001011101') + substr_count('0000' . $line . '0000', '10111010000'));
  }
  for ($y = 0; $y < $n; $y++) for ($x = 0; $x < $n; $x++) {
    if ($m[$y][$x]) $dark++;
    if ($x < $n - 1 && $y < $n - 1 && $m[$y][$x] === $m[$y][$x + 1] && $m[$y][$x] === $m[$y + 1][$x] && $m[$y][$x] === $m[$y + 1][$x + 1]) $p += 3;
  }
  $t = $n * $n; $k = intdiv(abs($dark * 20 - $t * 10) + $t - 1, $t) - 1;
  if ($k > 0) $p += $k * 10;
  return $p;
}

/* Black on white PNG, $scale pixels per module, 4-module quiet zone. */
function qr_png(string $text, int $scale = 8): string {
  $m = qr_matrix($text); $n = count($m); $q = 4; $w = ($n + 2 * $q) * $scale;
  $raw = '';
  for ($y = 0; $y < $w; $y++) {
    $my = intdiv($y, $scale) - $q; $row = "\0";
    for ($x = 0; $x < $w; $x++) {
      $mx = intdiv($x, $scale) - $q;
      $row .= ($my >= 0 && $my < $n && $mx >= 0 && $mx < $n && $m[$my][$mx]) ? "\x00" : "\xFF";
    }
    $raw .= $row;
  }
  $chunk = fn(string $t, string $d) => pack('N', strlen($d)) . $t . $d . pack('N', crc32($t . $d));
  return "\x89PNG\r\n\x1a\n" . $chunk('IHDR', pack('NNCCCCC', $w, $w, 8, 0, 0, 0, 0)) . $chunk('IDAT', (string)gzcompress($raw, 9)) . $chunk('IEND', '');
}

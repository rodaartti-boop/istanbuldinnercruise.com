<?php
/* Blog pages editor for the admin panel ("Sayfalar"): reads and rewrites the static pages in blog/.
   A post is blog/<slug>/index.html or blog/<lang>/<slug>/index.html with one <article class="post">.
   Saving changes the page's own title, description, headline, cover photo and article text, and keeps
   what depends on them in step: social tags, structured data (incl. the FAQ), the card on the blog
   list and the sitemap date. Every change keeps the previous file in ~/idc-private/yedek/blog/. */
declare(strict_types=1);

const BLOG_SITE = 'https://www.istanbuldinnercruise.com';
const BLOG_LANGS = ['en', 'tr', 'de', 'ru', 'es', 'ar'];

function blog_dir(): string { return site_root() . '/blog'; }
function blog_ok_path(string $p): bool { return (bool)preg_match('#^(?:(?:en|tr|de|ru|es|ar)/)?[a-z0-9]+(?:-[a-z0-9]+)*$#', $p) && !in_array($p, BLOG_LANGS, true); }
function blog_file(string $p): string { return blog_dir() . '/' . $p . '/index.html'; }
function blog_url(string $p): string { return BLOG_SITE . '/blog/' . $p . '/'; }
function blog_index_of(string $lang): string { return blog_dir() . ($lang === 'en' ? '' : '/' . $lang) . '/index.html'; }
function blog_index_files(): array { return array_values(array_filter(array_merge([blog_dir() . '/index.html'], array_map(fn($l) => blog_dir() . "/$l/index.html", BLOG_LANGS)), 'is_file')); }

function h(string $s): string { return htmlspecialchars($s, ENT_COMPAT | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8'); }
function unh(string $s): string { return html_entity_decode($s, ENT_QUOTES | ENT_HTML5, 'UTF-8'); }
function txt(string $html): string { return trim(preg_replace('/\s+/u', ' ', unh(strip_tags($html)))); }

function blog_backup(string $file, string $tag): void {
  if (!is_file($file)) return;
  $d = private_dir() . '/yedek/blog';
  if (!is_dir($d)) @mkdir($d, 0750, true);
  @copy($file, $d . '/' . str_replace('/', '-', $tag) . '.' . date('Ymd-His') . '.html');
}
function blog_write(string $file, string $html): bool {
  $tmp = $file . '.tmp' . bin2hex(random_bytes(3));
  if (@file_put_contents($tmp, $html) === false) return false;
  return @rename($tmp, $file);
}

/* All posts, newest first within each language. */
function blog_list(): array {
  $out = [];
  $scan = function (string $dir, string $prefix) use (&$out) {
    foreach (glob($dir . '/*/index.html') ?: [] as $f) {
      $slug = basename(dirname($f));
      if ($prefix === '' && in_array($slug, BLOG_LANGS, true)) continue;
      $p = $prefix . $slug;
      if (!blog_ok_path($p)) continue;
      $s = (string)file_get_contents($f);
      if (strpos($s, '<article class="post">') === false) continue;
      preg_match('/<html lang="([a-z]+)"/', $s, $l);
      preg_match('/<h1[^>]*>(.*?)<\/h1>/s', $s, $t);
      preg_match('/"dateModified":\s*"([0-9-]+)"/', $s, $d);
      $out[] = ['path' => $p, 'url' => '/blog/' . $p . '/', 'lang' => $l[1] ?? 'en', 'h1' => txt($t[1] ?? $p), 'modified' => $d[1] ?? ''];
    }
  };
  $scan(blog_dir(), '');
  foreach (BLOG_LANGS as $l) if (is_dir(blog_dir() . "/$l")) $scan(blog_dir() . "/$l", "$l/");
  usort($out, fn($a, $b) => [array_search($a['lang'], BLOG_LANGS), $b['modified'], $a['h1']] <=> [array_search($b['lang'], BLOG_LANGS), $a['modified'], $b['h1']]);
  return $out;
}

function blog_article_bounds(string $s): ?array {
  $a = strpos($s, '<article class="post">'); $m = strpos($s, '</main>');
  if ($a === false || $m === false) return null;
  $a += strlen('<article class="post">');
  $b = strrpos(substr($s, 0, $m), '</article>');
  return $b === false || $b < $a ? null : [$a, $b];
}
function blog_meta(string $s, string $attr, string $name): ?string {
  return preg_match('/<meta ' . $attr . '="' . preg_quote($name, '/') . '" content="([^"]*)"/', $s, $m) ? unh($m[1]) : null;
}
function blog_set_meta(string $s, string $attr, string $name, string $val): string {
  return preg_replace_callback('/(<meta ' . $attr . '="' . preg_quote($name, '/') . '" content=")[^"]*(")/', fn($m) => $m[1] . h($val) . $m[2], $s, 1);
}
function blog_ld(string $s): ?array {
  if (!preg_match('/<script type="application\/ld\+json">(.*?)<\/script>/s', $s, $m)) return null;
  $d = json_decode($m[1], true);
  return is_array($d) ? $d : null;
}
function blog_set_ld(string $s, array $d): string {
  $j = json_encode($d, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  $j = str_replace('</', '<\/', preg_replace_callback('/^( +)/m', fn($m) => str_repeat(' ', intdiv(strlen($m[1]), 4)), $j));
  return preg_replace_callback('/(<script type="application\/ld\+json">).*?(<\/script>)/s', fn($m) => $m[1] . "\n" . $j . "\n" . $m[2], $s, 1);
}
function blog_card(string $path): ?array {
  $href = preg_quote('/blog/' . $path . '/', '/');
  foreach (blog_index_files() as $f) {
    $s = (string)file_get_contents($f);
    if (preg_match('/<a href="' . $href . '"><img src="([^"]*)"[^>]*><div><h3>(.*?)<\/h3><p>(.*?)<\/p><\/div><\/a>/s', $s, $m)) return ['img' => $m[1], 'h3' => txt($m[2]), 'p' => txt($m[3])];
  }
  return null;
}
function rel_img(string $u): string { return ltrim(preg_replace('#^https?://[^/]+#', '', $u), '/'); }
function abs_img(string $p): string { return preg_match('#^https?://#', $p) ? $p : BLOG_SITE . '/' . ltrim($p, '/'); }

function blog_get(string $path): ?array {
  $f = blog_file($path);
  if (!blog_ok_path($path) || !is_file($f)) return null;
  $s = (string)file_get_contents($f);
  $b = blog_article_bounds($s);
  if (!$b) return null;
  preg_match('/<title>(.*?)<\/title>/s', $s, $t);
  preg_match('/<h1[^>]*>(.*?)<\/h1>/s', $s, $h1);
  preg_match('/<html lang="([a-z]+)"/', $s, $l);
  preg_match_all('/<style[^>]*>(.*?)<\/style>/s', $s, $css);
  $card = blog_card($path);
  $ld = blog_ld($s) ?? [];
  $post = null; foreach (($ld['@graph'] ?? []) as $g) if (($g['@type'] ?? '') === 'BlogPosting') $post = $g;
  return ['path' => $path, 'url' => '/blog/' . $path . '/', 'lang' => $l[1] ?? 'en',
    'title' => unh(trim($t[1] ?? '')), 'description' => blog_meta($s, 'name', 'description') ?? '',
    'h1' => unh(trim($h1[1] ?? '')), 'image' => rel_img(blog_meta($s, 'property', 'og:image') ?? ''),
    'summary' => $card['p'] ?? '', 'published' => (string)($post['datePublished'] ?? ''), 'modified' => (string)($post['dateModified'] ?? ''),
    'content' => trim(substr($s, $b[0], $b[1] - $b[0])), 'css' => implode("\n", $css[1])];
}

/* Questions written as <details><summary>Q</summary>answer</details> in the text become the FAQ for Google. */
function blog_faq(string $content): array {
  preg_match_all('/<details[^>]*>\s*<summary[^>]*>(.*?)<\/summary>(.*?)<\/details>/s', $content, $m, PREG_SET_ORDER);
  $out = [];
  foreach ($m as $x) { $q = txt($x[1]); $a = txt($x[2]); if ($q !== '' && $a !== '') $out[] = ['@type' => 'Question', 'name' => $q, 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $a]]; }
  return $out;
}

function blog_clean(array $in): array|string {
  $v = [];
  foreach (['title' => 200, 'description' => 400, 'h1' => 250, 'summary' => 400, 'image' => 300] as $k => $max) {
    $v[$k] = trim(preg_replace('/\s+/u', ' ', (string)($in[$k] ?? '')));
    if ((function_exists('mb_strlen') ? mb_strlen($v[$k]) : strlen($v[$k])) > $max) return $k;
  }
  foreach (['title', 'description', 'h1'] as $k) if ($v[$k] === '') return $k;
  if ($v['image'] !== '' && !preg_match('#^(https?://\S+|/?[A-Za-z0-9_./-]+\.(jpe?g|png|webp|gif))$#i', $v['image'])) return 'image';
  $c = trim((string)($in['content'] ?? ''));
  if ($c === '' || strlen($c) > 400000) return 'content';
  if (preg_match('/<\/?(article|main|body|html|head)\b|<script\b|<\/?style\b|<iframe\b/i', $c) || preg_match('/<[^>]+\son[a-z]+\s*=|(href|src)\s*=\s*["\']?\s*javascript:/i', $c)) return 'content';
  $v['content'] = $c;
  return $v;
}

/* Writes the fields into a page's HTML. */
function blog_apply(string $s, string $path, array $v, string $today): string {
  $s = preg_replace_callback('/<title>.*?<\/title>/s', fn() => '<title>' . h($v['title']) . '</title>', $s, 1);
  $s = blog_set_meta($s, 'name', 'description', $v['description']);
  foreach (['og:title' => 'title', 'og:description' => 'description'] as $k => $f) $s = blog_set_meta($s, 'property', $k, $v[$f]);
  foreach (['twitter:title' => 'title', 'twitter:description' => 'description'] as $k => $f) $s = blog_set_meta($s, 'name', $k, $v[$f]);
  if ($v['image'] !== '') $s = blog_set_meta($s, 'property', 'og:image', abs_img($v['image']));
  $s = preg_replace_callback('/(<h1[^>]*>).*?(<\/h1>)/s', fn($m) => $m[1] . h($v['h1']) . $m[2], $s, 1);
  $b = blog_article_bounds($s);
  $s = substr($s, 0, $b[0]) . $v['content'] . substr($s, $b[1]);
  $ld = blog_ld($s);
  if ($ld && isset($ld['@graph'])) {
    $faq = blog_faq($v['content']); $hasFaq = false;
    foreach ($ld['@graph'] as $i => &$g) {
      $t = $g['@type'] ?? '';
      if ($t === 'BlogPosting') {
        $g['headline'] = $v['h1']; $g['description'] = $v['description']; $g['dateModified'] = $today;
        if ($v['image'] !== '') $g['image'] = abs_img($v['image']);
      } elseif ($t === 'FAQPage') {
        if ($faq) { $g['mainEntity'] = $faq; $hasFaq = true; } else unset($ld['@graph'][$i]);
      }
    }
    unset($g);
    if ($faq && !$hasFaq) {
      preg_match('/<html lang="([a-z]+)"/', $s, $l);
      $ld['@graph'][] = ['@type' => 'FAQPage', '@id' => blog_url($path) . '#faq', 'inLanguage' => $l[1] ?? 'en', 'mainEntity' => $faq];
    }
    $ld['@graph'] = array_values($ld['@graph']);
    $s = blog_set_ld($s, $ld);
  }
  return $s;
}

/* Card on the blog list: headline, summary, photo. Returns the updated list page or null if the post has no card there. */
function blog_card_apply(string $s, string $path, array $v): ?string {
  $href = preg_quote('/blog/' . $path . '/', '/');
  $n = 0;
  $s = preg_replace_callback('/(<a href="' . $href . '"><img src=")([^"]*)("[^>]*><div><h3>)(.*?)(<\/h3><p>).*?(<\/p><\/div><\/a>)/s', function ($m) use ($v) {
    $img = $v['image'] !== '' ? '/' . ltrim(rel_img($v['image']), '/') : $m[2];
    $h3 = !empty($v['keep_card_h3']) ? $m[4] : h($v['h1']);   // a shorter card headline stays until the page headline changes
    return $m[1] . h($img) . $m[3] . $h3 . $m[5] . h($v['summary'] !== '' ? $v['summary'] : $v['description']) . $m[6];
  }, $s, -1, $n);
  return $n ? $s : null;
}

/* The blog list's structured data names its posts (Blog.blogPost). */
function blog_index_posts(string $s, string $url, bool $add): string {
  $ld = blog_ld($s);
  if (!$ld || !isset($ld['@graph'])) return $s;
  $id = $url . '#post'; $hit = false;
  foreach ($ld['@graph'] as &$g) {
    if (($g['@type'] ?? '') !== 'Blog') continue;
    $list = array_values(array_filter((array)($g['blogPost'] ?? []), fn($x) => ($x['@id'] ?? '') !== $id));
    if ($add) array_unshift($list, ['@id' => $id]);
    if ($list !== ($g['blogPost'] ?? [])) { $g['blogPost'] = $list; $hit = true; }
  }
  unset($g);
  return $hit ? blog_set_ld($s, $ld) : $s;
}

function blog_sitemap(callable $fn): void {
  $f = site_root() . '/sitemap.xml';
  if (!is_file($f)) return;
  $s = (string)file_get_contents($f); $new = $fn($s);
  if ($new !== null && $new !== $s) { blog_backup($f, 'sitemap.xml'); blog_write($f, $new); }
}
function blog_sitemap_touch(string $path, string $today): void {
  $loc = preg_quote(blog_url($path), '#');
  blog_sitemap(fn($s) => preg_replace('#(<loc>' . $loc . '</loc>\s*<lastmod>)[0-9-]+(</lastmod>)#', '${1}' . $today . '${2}', $s, 1));
}

function blog_save(string $path, array $in): array {
  $f = blog_file($path);
  if (!blog_ok_path($path) || !is_file($f)) return ['error' => 'notfound'];
  $v = blog_clean($in);
  if (is_string($v)) return ['error' => 'field', 'field' => $v];
  $s = (string)file_get_contents($f);
  if (!blog_article_bounds($s)) return ['error' => 'format'];
  $today = date('Y-m-d');
  preg_match('/<h1[^>]*>(.*?)<\/h1>/s', $s, $oh);
  $v['keep_card_h3'] = txt($oh[1] ?? '') === $v['h1'];
  $new = blog_apply($s, $path, $v, $today);
  blog_backup($f, 'blog-' . $path);
  if (!blog_write($f, $new)) return ['error' => 'write'];
  foreach (blog_index_files() as $ix) {
    $s = (string)file_get_contents($ix);
    $n = blog_card_apply($s, $path, $v);
    if ($n !== null && $n !== $s) { blog_backup($ix, 'blog-list-' . substr($ix, strlen(blog_dir()) + 1)); blog_write($ix, $n); }
  }
  blog_sitemap_touch($path, $today);
  return ['ok' => true];
}

function blog_slugify(string $s): string {
  $s = strtr(function_exists('mb_strtolower') ? mb_strtolower($s, 'UTF-8') : strtolower($s), ['ç' => 'c', 'ğ' => 'g', 'ı' => 'i', 'İ' => 'i', 'ö' => 'o', 'ş' => 's', 'ü' => 'u', 'â' => 'a', 'î' => 'i', 'û' => 'u', 'ä' => 'a', 'ß' => 'ss', 'é' => 'e', 'è' => 'e', 'á' => 'a', 'í' => 'i', 'ó' => 'o', 'ú' => 'u', 'ñ' => 'n']);
  if (function_exists('transliterator_transliterate')) $s = (string)transliterator_transliterate('Any-Latin; Latin-ASCII; Lower()', $s);
  return trim(preg_replace('/[^a-z0-9]+/', '-', $s), '-');
}
function blog_date_text(string $lang, string $ymd): string {
  [$y, $m, $d] = array_map('intval', explode('-', $ymd));
  $M = ['en' => ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
        'tr' => ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
        'de' => ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
        'ru' => ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
        'es' => ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
        'ar' => ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']][$lang];
  $mn = $M[$m - 1];
  return match ($lang) { 'de' => "$d. $mn $y", 'es' => "$d de $mn de $y", default => "$d $mn $y" };
}

/* New post: a copy of another post in the same language (same header, menu, footer and styles), with new text. */
function blog_create(array $in): array {
  $lang = (string)($in['lang'] ?? '');
  if (!in_array($lang, BLOG_LANGS, true)) return ['error' => 'field', 'field' => 'lang'];
  $slug = blog_slugify((string)($in['slug'] ?? '') ?: (string)($in['h1'] ?? ''));
  if ($slug === '' || strlen($slug) > 80) return ['error' => 'field', 'field' => 'slug'];
  $path = in_array($lang, ['en', 'tr'], true) ? $slug : "$lang/$slug";
  if (!blog_ok_path($path)) return ['error' => 'field', 'field' => 'slug'];
  if (file_exists(blog_dir() . '/' . $path)) return ['error' => 'exists'];
  $in += ['title' => (string)($in['h1'] ?? ''), 'content' => '<p></p>'];
  if (trim((string)$in['content']) === '') $in['content'] = '<p></p>';
  $v = blog_clean($in);
  if (is_string($v)) return ['error' => 'field', 'field' => $v];
  $tpl = null;
  foreach (blog_list() as $p) if ($p['lang'] === $lang) { $tpl = $p['path']; break; }
  if (!$tpl) foreach (blog_list() as $p) if ($p['lang'] === 'en') { $tpl = $p['path']; break; }
  if (!$tpl) return ['error' => 'format'];
  $s = (string)file_get_contents(blog_file($tpl));
  $old = blog_url($tpl); $url = blog_url($path); $today = date('Y-m-d');
  // address of the page: canonical, og:url, structured data
  $s = preg_replace('/<link rel="alternate" hreflang="[^"]*" href="[^"]*">\s*/', '', $s);
  $s = preg_replace('/<link rel="canonical" href="[^"]*">/', '<link rel="canonical" href="' . h($url) . '">' . "\n" . '<link rel="alternate" hreflang="' . $lang . '" href="' . h($url) . '">', $s, 1);
  $s = blog_set_meta($s, 'property', 'og:url', $url);
  $s = preg_replace('/<p class="langs">.*?<\/p>/s', '', $s);
  $s = preg_replace_callback('/(<p class="meta">)[^·<]*( ·)/u', fn($m) => $m[1] . blog_date_text($lang, $today) . $m[2], $s, 1);
  $s = preg_replace_callback('/(<p class="crumbs">.*›\s*)([^<›]*)(<\/p>)/u', fn($m) => $m[1] . h($v['h1']) . $m[3], $s, 1);
  $s = preg_replace('/ aria-current="page"/', '', $s);
  $ld = blog_ld($s);
  if ($ld && isset($ld['@graph'])) {
    foreach ($ld['@graph'] as &$g) {
      if (($g['@type'] ?? '') === 'BlogPosting') { $g['@id'] = $url . '#post'; $g['mainEntityOfPage'] = $url; $g['datePublished'] = $today; }
      if (($g['@type'] ?? '') === 'FAQPage') $g['@id'] = $url . '#faq';
      if (($g['@type'] ?? '') === 'BreadcrumbList' && $g['itemListElement']) { $k = count($g['itemListElement']) - 1; $g['itemListElement'][$k]['name'] = $v['h1']; $g['itemListElement'][$k]['item'] = $url; }
    }
    unset($g);
    $s = blog_set_ld($s, $ld);
  }
  $s = str_replace($old, $url, $s);
  if ($v['image'] === '') $v['image'] = rel_img(blog_meta($s, 'property', 'og:image') ?? '');
  $s = blog_apply($s, $path, $v, $today);
  $dir = blog_dir() . '/' . $path;
  if (!@mkdir($dir, 0755, true) || !blog_write("$dir/index.html", $s)) return ['error' => 'write'];
  // card at the top of the language's blog list
  $ix = blog_index_of($lang);
  if (is_file($ix)) {
    $x = (string)file_get_contents($ix);
    $img = '/' . ltrim(rel_img($v['image']), '/');
    $card = '<a href="/blog/' . $path . '/"><img src="' . h($img) . '" alt="" width="640" height="360" loading="lazy"><div><h3>' . h($v['h1']) . '</h3><p>' . h($v['summary'] !== '' ? $v['summary'] : $v['description']) . '</p></div></a>';
    $n = preg_replace('/<div class="cards">/', '<div class="cards">' . $card, $x, 1);
    $n = blog_index_posts($n, $url, true);
    if ($n !== $x) { blog_backup($ix, 'blog-list-' . $lang); blog_write($ix, $n); }
  }
  blog_sitemap(function ($s) use ($url, $today) {
    if (strpos($s, "<loc>$url</loc>") !== false) return null;
    return preg_replace('#</urlset>#', "  <url>\n    <loc>$url</loc>\n    <lastmod>$today</lastmod>\n  </url>\n</urlset>", $s, 1);
  });
  return ['ok' => true, 'path' => $path];
}

/* Delete a post: the page, its card, its sitemap entry and the language links to it from its translations. */
function blog_links_to(string $path): array {
  $url = '/blog/' . $path . '/'; $refs = [];
  foreach (blog_list() as $p) {
    if ($p['path'] === $path) continue;
    $s = (string)file_get_contents(blog_file($p['path']));
    $b = blog_article_bounds($s);
    if ($b && strpos(substr($s, $b[0], $b[1] - $b[0]), 'href="' . $url) !== false) $refs[] = ['path' => $p['path'], 'h1' => $p['h1']];
  }
  return $refs;
}
function blog_delete(string $path): array {
  $f = blog_file($path);
  if (!blog_ok_path($path) || !is_file($f)) return ['error' => 'notfound'];
  blog_backup($f, 'silinen-blog-' . $path);
  $dir = dirname($f);
  if (!@unlink($f)) return ['error' => 'write'];
  if (!glob($dir . '/*')) @rmdir($dir);
  $url = blog_url($path); $rel = '/blog/' . $path . '/';
  $card = '/<a href="' . preg_quote($rel, '/') . '"><img [^>]*><div><h3>.*?<\/h3><p>.*?<\/p><\/div><\/a>/s';
  foreach (blog_index_files() as $ix) {
    $s = (string)file_get_contents($ix); $n = preg_replace($card, '', $s); $n = blog_index_posts($n, $url, false);
    if ($n !== $s) { blog_backup($ix, 'blog-list-' . substr($ix, strlen(blog_dir()) + 1)); blog_write($ix, $n); }
  }
  foreach (blog_list() as $p) {   // translations: hreflang tags and the "also in" links
    $pf = blog_file($p['path']); $s = (string)file_get_contents($pf);
    $n = preg_replace('/<link rel="alternate" hreflang="[^"]*" href="' . preg_quote($url, '/') . '">\s*/', '', $s);
    $n = preg_replace('/<a href="' . preg_quote($rel, '/') . '" hreflang="[^"]*"[^>]*>[^<]*<\/a>/', '', $n);
    $n = preg_replace('/<p class="langs">[^<:]*:\s*<\/p>/u', '', $n);
    if ($n !== $s) { blog_backup($pf, 'blog-' . $p['path']); blog_write($pf, $n); }
  }
  blog_sitemap(fn($s) => preg_replace('#\s*<url>\s*<loc>' . preg_quote($url, '#') . '</loc>.*?</url>#s', '', $s, 1));
  return ['ok' => true];
}

/* Other pages of the site (home pages, landing pages, blog lists): Google title, description and share photo only. */
const SEO_PAGES = [
  'index.html' => ['Ana sayfa (English)', 'en'], 'tr.html' => ['Ana sayfa (Türkçe)', 'tr'], 'de.html' => ['Ana sayfa (Deutsch)', 'de'],
  'ru.html' => ['Ana sayfa (Русский)', 'ru'], 'es.html' => ['Ana sayfa (Español)', 'es'], 'ar.html' => ['Ana sayfa (العربية)', 'ar'],
  'yemekli-bogaz-turu/index.html' => ['Yemekli Boğaz Turu sayfası', 'tr'],
  'yilbasi-bogaz-turu/index.html' => ['Yılbaşı Boğaz Turu sayfası', 'tr'],
  'new-years-eve-bosphorus-cruise/index.html' => ['New Year\'s Eve sayfası', 'en'],
  'blog/index.html' => ['Blog listesi (English)', 'en'], 'blog/tr/index.html' => ['Blog listesi (Türkçe)', 'tr'],
  'blog/de/index.html' => ['Blog listesi (Deutsch)', 'de'], 'blog/ru/index.html' => ['Blog listesi (Русский)', 'ru'],
  'blog/es/index.html' => ['Blog listesi (Español)', 'es'], 'blog/ar/index.html' => ['Blog listesi (العربية)', 'ar'],
];
function seo_url(string $f): string {
  if (preg_match('/^(tr|de|ru|es|ar)\.html$/', $f, $m)) return '/' . $m[1];
  return '/' . preg_replace('#index\.html$#', '', $f);
}
function seo_list(): array {
  $out = [];
  foreach (SEO_PAGES as $f => [$label, $lang]) {
    $file = site_root() . '/' . $f;
    if (!is_file($file)) continue;
    preg_match('/<title>(.*?)<\/title>/s', (string)file_get_contents($file), $t);
    $out[] = ['file' => $f, 'label' => $label, 'lang' => $lang, 'url' => seo_url($f), 'title' => unh(trim($t[1] ?? ''))];
  }
  return $out;
}
function seo_get(string $f): ?array {
  if (!isset(SEO_PAGES[$f]) || !is_file(site_root() . '/' . $f)) return null;
  $s = (string)file_get_contents(site_root() . '/' . $f);
  preg_match('/<title>(.*?)<\/title>/s', $s, $t);
  return ['file' => $f, 'label' => SEO_PAGES[$f][0], 'lang' => SEO_PAGES[$f][1], 'url' => seo_url($f), 'title' => unh(trim($t[1] ?? '')),
    'description' => blog_meta($s, 'name', 'description') ?? '', 'image' => rel_img(blog_meta($s, 'property', 'og:image') ?? '')];
}
function seo_save(string $f, array $in): array {
  if (!isset(SEO_PAGES[$f]) || !is_file(site_root() . '/' . $f)) return ['error' => 'notfound'];
  $v = [];
  foreach (['title' => 200, 'description' => 400, 'image' => 300] as $k => $max) {
    $v[$k] = trim(preg_replace('/\s+/u', ' ', (string)($in[$k] ?? '')));
    if (strlen($v[$k]) > $max * 4 || ($k !== 'image' && $v[$k] === '')) return ['error' => 'field', 'field' => $k];
  }
  if ($v['image'] !== '' && !preg_match('#^(https?://\S+|/?[A-Za-z0-9_./-]+\.(jpe?g|png|webp|gif))$#i', $v['image'])) return ['error' => 'field', 'field' => 'image'];
  $file = site_root() . '/' . $f; $s = (string)file_get_contents($file);
  $old = seo_get($f);   // social tags follow only the fields that were changed (some pages have their own wording there)
  $v2 = ['title' => $v['title'] !== $old['title'], 'description' => $v['description'] !== $old['description']];
  $s = preg_replace_callback('/<title>.*?<\/title>/s', fn() => '<title>' . h($v['title']) . '</title>', $s, 1);
  $s = blog_set_meta($s, 'name', 'description', $v['description']);
  foreach (['og:title' => 'title', 'og:description' => 'description'] as $k => $x) if ($v2[$x]) $s = blog_set_meta($s, 'property', $k, $v[$x]);
  foreach (['twitter:title' => 'title', 'twitter:description' => 'description'] as $k => $x) if ($v2[$x]) $s = blog_set_meta($s, 'name', $k, $v[$x]);
  if ($v['image'] !== '') { $s = blog_set_meta($s, 'property', 'og:image', abs_img($v['image'])); $s = blog_set_meta($s, 'name', 'twitter:image', abs_img($v['image'])); }
  blog_backup($file, 'sayfa-' . $f);
  return blog_write($file, $s) ? ['ok' => true] : ['error' => 'write'];
}

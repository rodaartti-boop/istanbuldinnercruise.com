#!/bin/sh
# Builds dist/istanbuldinnercruise-cpanel.zip: upload it to your cPanel home folder and extract.
#   public_html/   the site
#   idc-private/   config.php (password, iyzico keys) + card bookings + panel backups, outside the web folder
set -e
# Web folder name: public_html (main domain) or the addon domain's folder, e.g. ./tools/build-cpanel-zip.sh istanbuldinnercruise.com
WEB="${1:-public_html}"
cd "$(dirname "$0")/.."
rm -rf dist/pkg && mkdir -p dist/pkg/"$WEB" dist/pkg/idc-private
git ls-files -z | grep -zv -E '^(tests/|tools/|README\.md$|\.gitignore$)' | xargs -0 -I{} cp --parents {} dist/pkg/"$WEB"/
cp tools/cpanel/config.php dist/pkg/idc-private/config.php
printf "Require all denied\n" > dist/pkg/idc-private/.htaccess
cp admin/REHBER.md dist/pkg/KURULUM-REHBERI.md
mkdir -p dist/pkg/"$WEB"/img/uploads
rm -f dist/istanbuldinnercruise-cpanel.zip
(cd dist/pkg && zip -qr -X ../istanbuldinnercruise-cpanel.zip "$WEB" idc-private KURULUM-REHBERI.md)
echo "dist/istanbuldinnercruise-cpanel.zip"

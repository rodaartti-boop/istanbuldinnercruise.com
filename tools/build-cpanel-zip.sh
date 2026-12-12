#!/bin/sh
# Builds dist/istanbuldinnercruise-cpanel.zip: upload it to your cPanel home folder and extract.
#   public_html/   the site
#   idc-private/   config.php (password, iyzico keys) + card bookings + panel backups, outside the web folder
set -e
cd "$(dirname "$0")/.."
rm -rf dist/pkg && mkdir -p dist/pkg/public_html dist/pkg/idc-private
git ls-files -z | grep -zv -E '^(tests/|tools/|README\.md$|\.gitignore$)' | xargs -0 -I{} cp --parents {} dist/pkg/public_html/
cp tools/cpanel/config.php dist/pkg/idc-private/config.php
printf "Require all denied\n" > dist/pkg/idc-private/.htaccess
cp admin/REHBER.md dist/pkg/KURULUM-REHBERI.md
mkdir -p dist/pkg/public_html/img/uploads
rm -f dist/istanbuldinnercruise-cpanel.zip
(cd dist/pkg && zip -qr -X ../istanbuldinnercruise-cpanel.zip public_html idc-private KURULUM-REHBERI.md)
echo "dist/istanbuldinnercruise-cpanel.zip"

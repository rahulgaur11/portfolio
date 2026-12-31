#!/bin/sh
# Builds the site into public/: unchanged files come from the live deployment
# (checksum-verified), new and edited files come from this repo.
set -eu
BASE=https://rahul-gaur-portfolio-8df6xjk57-rahulgaur86431-6950.vercel.app
rm -rf public && mkdir public
while read -r sum path; do
  curl -fsS --retry 3 --create-dirs -o "public/$path" "$BASE/$path"
done < live-files.sha1
(cd public && sha1sum -c --quiet ../live-files.sha1)
cp index.html script.js public/
cp -r assets/. public/assets/

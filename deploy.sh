#!/usr/bin/env bash
# Builds the website and publishes it on GitHub Pages. Run: bash deploy.sh
set -e
cd "$(dirname "${BASH_SOURCE[0]}")"
export BASE_PATH="${BASE_PATH:-/jay-bhavani-borewell/}"
url=$(git remote get-url origin)

npm test
npm run build

# GitHub Pages has no fallback for client-side routes, so each page gets its own file.
cd dist
for page in services rental projects about company contact; do cp index.html "$page.html"; done
mkdir -p services
for slug in $(grep -oP "^    slug: '\K[^']+" ../src/data/services.ts); do cp index.html "services/$slug.html"; done
cp index.html 404.html

# These stay in the project but the pages no longer use them.
rm -f video/hero.mp4 video/hero-tall.* images/strata*.webp logo.svg logo-full.svg
touch .nojekyll

# The branch holds only the newest build, so it is replaced each time.
name=$(git log -1 --format=%an) email=$(git log -1 --format=%ae) from=$(git rev-parse --short HEAD)
rm -rf .git
git init -q -b gh-pages
git add -A
git -c user.name="$name" -c user.email="$email" commit -q -m "Publish $from"
git push -f "$url" gh-pages
rm -rf .git

#!/usr/bin/env bash
# Starts the website on this computer. Run: bash start.sh
# Stop it with Ctrl+C.
set -e
cd "$(dirname "${BASH_SOURCE[0]}")"

# Load nvm if node is not already available.
if ! command -v node >/dev/null && [ -s "$HOME/.nvm/nvm.sh" ]; then
  . "$HOME/.nvm/nvm.sh"
fi

if ! command -v node >/dev/null || ! command -v npm >/dev/null; then
  echo "Node.js is not installed. Install version 22.12 or newer from https://nodejs.org and run this again."
  exit 1
fi

if ! node -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>22||(a===22&&b>=12)?0:1)'; then
  echo "This needs Node.js 22.12 or newer. You have $(node -v)."
  echo "With nvm: nvm install 22 && nvm use 22"
  exit 1
fi

# Install packages the first time, and again when package-lock.json changes.
if [ ! -f node_modules/.package-lock.json ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  echo "Installing packages..."
  # Some external drives do not support links, so retry without them.
  npm install || npm install --no-bin-links
  touch node_modules/.package-lock.json
fi

echo "Starting the website. Press Ctrl+C to stop."
exec node node_modules/vite/bin/vite.js --open

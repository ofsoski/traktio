#!/bin/sh
out=$(npx tsc --ignoreConfig --allowJs --checkJs --noEmit --target es2022 --lib es2022,dom,dom.iterable \
  --skipLibCheck public/stremio.js public/configure.js | grep -E 'TS2304|TS2552')
if [ -n "$out" ]; then
  echo "$out"
  exit 1
fi

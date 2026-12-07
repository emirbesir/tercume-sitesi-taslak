#!/usr/bin/env bash
# og.png ve iki sekme simgesini yerel Edge headless ile yeniden üretir.
set -euo pipefail
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -W)"
SITE="${HERE%/tools}/site"

shot() { # shot <genişlik> <yükseklik> <çıktı> <url> [saydam]
  "$EDGE" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=6000 \
    --window-size="$1,$2" ${5:+--default-background-color=00000000} \
    --screenshot="$3" "$4" >/dev/null 2>&1 || true
}

# --logo: yalnızca Google İşletme Profili logosu. Sitede kullanılmıyor, repoya girmeyen docs/ altına yazılır.
if [[ "${1:-}" == "--logo" ]]; then
  mkdir -p "${HERE%/tools}/docs"
  shot 720 720 "${HERE%/tools}/docs/google-logo-720.png" "file:///$HERE/icon.html?s=720&square=1"
  echo "docs/google-logo-720.png üretildi"
  exit 0
fi

shot 1200 630 "$SITE/og.png" "file:///$HERE/og-image.html"
shot 32 32 "$SITE/favicon-32.png" "file:///$HERE/icon.html?s=32" t
shot 180 180 "$SITE/apple-touch-icon.png" "file:///$HERE/icon.html?s=180" t
echo "og.png, favicon-32.png, apple-touch-icon.png üretildi"

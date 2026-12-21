#!/usr/bin/env bash
# Creates deck/brand/logo.svg locally from a public flyer of Hochschule Hof and
# checks both checksums against docs/logo-provenance.json. .gitignore keeps the
# file out of the repository. Use an approved logo file as soon as the
# university's communications team provides one.
# Needs: curl, pdftocairo (Poppler, e.g. brew install poppler), python3, shasum.
# Tested with Poppler 26.11.0 and cairo 1.18.6; other versions may create an SVG
# file that is formatted differently but equivalent.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PDF_URL="https://www.hof-university.de/fileadmin/user_upload/hochschulkommunikation/2026-10_flyer_a5_kommunikationsdesign_digital.pdf"
PDF_SHA="f9ece051f1931a2f6c6d149068d073d0774c084fa546c965d568810f1c2b59b6"
LOGO_SHA="056a93489cdabd3e13e2f0009e7c882add5d6c1fe65a700062bb375560ef12b1"
COMMENT="Hochschule Hof logo, German wordmark. Vector paths copied verbatim from page 1 of ${PDF_URL} (pdftocairo -svg); retrieved 2026-11-08. Usage rights not cleared."

for tool in curl pdftocairo python3 shasum; do
  command -v "$tool" > /dev/null || { echo "Missing: $tool" >&2; exit 1; }
done

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

curl -fsSL --max-time 120 -o "$WORK/flyer.pdf" "$PDF_URL"
echo "$PDF_SHA  $WORK/flyer.pdf" | shasum -a 256 -c --status \
  || { echo "The flyer has changed (different checksum). Please check the provenance again." >&2; exit 1; }

pdftocairo -svg -f 1 -l 1 "$WORK/flyer.pdf" "$WORK/page.svg"
mkdir -p "$ROOT/deck/brand"
python3 -I "$ROOT/scripts/logo-from-pdf.py" "$WORK/page.svg" "$WORK/logo.svg" 257.0 503.6 364.7 552.1 49 "$COMMENT"

if ! echo "$LOGO_SHA  $WORK/logo.svg" | shasum -a 256 -c --status; then
  echo "The result differs from the documented file." >&2
  echo "  actual:   $(shasum -a 256 "$WORK/logo.svg" | cut -d' ' -f1)" >&2
  echo "  expected: $LOGO_SHA" >&2
  echo "  $(pdftocairo -v 2>&1 | head -1); cairo $(pkg-config --modversion cairo 2>/dev/null || echo unknown)" >&2
  exit 1
fi
mv "$WORK/logo.svg" "$ROOT/deck/brand/logo.svg"
echo "deck/brand/logo.svg created and verified."

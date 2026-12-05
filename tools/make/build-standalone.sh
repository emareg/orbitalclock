#!/usr/bin/env bash
# build-standalone.sh
# Produces build/solar-system-standalone.html, a single self-contained file that
# works when opened directly from the file system (file:// protocol) without a
# web server. All planet SVG sprites are inlined as base64 data URIs.
# Bash counterpart of build-standalone.ps1.
#
# Usage:  ./tools/make/build-standalone.sh   (or: make build)
# Output: build/solar-system-standalone.html

set -euo pipefail
# Bash 5.2+: keep "&" literal in ${var//pattern/replacement}
shopt -u patsub_replacement 2>/dev/null || true

die() { echo "Error: $*" >&2; exit 1; }

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
svg_path=$root/src/solar-system.svg
html_path=$root/src/solar-system.html
sprite_dir=$root/res/img/svg
out_path=$root/build/solar-system-standalone.html
bom=$'\xef\xbb\xbf'

# Read a whole file into the named variable, keeping trailing newlines, without BOM
read_file() {
  local content
  [[ -r $2 ]] || die "cannot read $2"
  IFS= read -r -d '' content < "$2" || true
  printf -v "$1" '%s' "${content#"$bom"}"
}

read_file svg  "$svg_path"
read_file html "$html_path"

# ── 1. Strip the SVG's own <script> block (the wall-clock init that runs when
#       the SVG is opened directly).  The HTML already does this work.
script_open='<script type="text/javascript">'
script_close='</script>'
[[ $svg == *"$script_open"*"$script_close"* ]] || die "no <script> block found in $svg_path"
head=${svg%%"$script_open"*}
tail=${svg#*"$script_open"}
tail=${tail#*"$script_close"}
head=${head%"${head##*[![:space:]]}"}   # trim trailing whitespace
tail=${tail#"${tail%%[![:space:]]*}"}   # trim leading whitespace
[[ $tail == '</svg>'* ]] || die "the <script> block must be the last element of $svg_path"
svg=$head$'\n'$tail

# ── 2. Inline all planet SVG sprites referenced as <image href="../res/img/svg/...">
for sprite in "$sprite_dir"/*.svg; do
  ref=../res/img/svg/${sprite##*/}
  [[ $svg == *"$ref"* ]] || continue
  data_uri=data:image/svg+xml\;base64,$(base64 < "$sprite" | tr -d '\r\n')
  svg=${svg//"$ref"/"$data_uri"}
done
if [[ $svg =~ \.\./res/img/svg/[^\"]* ]]; then
  die "missing sprite: ${BASH_REMATCH[0]}"
fi

# ── 3. Replace the fetch() loader with the inlined SVG + a tiny shim
fetch_block=$(cat <<'EOF'
  // Fetch SVG text and inject it inline so we have direct DOM access
  fetch('solar-system.svg')
    .then(r => r.text())
    .then(txt => {
      const container = document.getElementById('svg-container');
      container.innerHTML = txt;
      inlineSvg = container.querySelector('svg');
      // Run the SVG's own init script context doesn't carry over with innerHTML,
      // so we manually activate clock mode here, then apply sliders.
      applyToSvg();
    });
EOF
)

inline_block=$(cat <<'EOF'
  // SVG is already inlined in the DOM — no fetch needed (works on file://)
  (function () {
    const container = document.getElementById('svg-container');
    container.innerHTML = INLINE_SVG;
    inlineSvg = container.querySelector('svg');
    applyToSvg();
  })();
EOF
)

# Match the line endings of the HTML file (CRLF or LF)
if [[ $html == *$'\r\n'* ]]; then
  fetch_block=${fetch_block//$'\n'/$'\r\n'}
  inline_block=${inline_block//$'\n'/$'\r\n'}
fi
[[ $html == *"$fetch_block"* ]] || die "fetch() loader in $html_path does not match the one in this script"

# Escape the SVG for embedding inside a JS template literal
bs='\' bt='`' interp='${'
svg=${svg//"$bs"/"$bs$bs"}
svg=${svg//"$bt"/"$bs$bt"}
svg=${svg//"$interp"/"$bs$interp"}

replacement="  const INLINE_SVG = $bt$svg$bt;"$'\n\n'$inline_block
html=${html//"$fetch_block"/"$replacement"}

# ── 4. Update <title>
old_title='<title>Solar System</title>'
new_title='<title>Orbital Clock (standalone)</title>'
html=${html//"$old_title"/"$new_title"}

# ── 5. Write output (UTF-8 with BOM, same as the PowerShell script)
mkdir -p "${out_path%/*}"
printf '%s%s' "$bom" "$html" > "$out_path"
echo "Built: $out_path ($(( ($(wc -c < "$out_path") + 512) / 1024 )) KB)"

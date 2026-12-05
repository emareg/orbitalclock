# build-standalone.ps1
# Produces solar-system-standalone.html — a single self-contained file that works
# when opened directly from the file system (file:// protocol) without a web server.
# All planet SVG sprites are inlined as base64 data URIs so no external files are needed.
#
# Usage:  .\tools\make\build-standalone.ps1   (or: make build)
# Output: build\solar-system-standalone.html

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path

$svgPath  = Join-Path $root 'src\solar-system.svg'
$htmlPath = Join-Path $root 'src\solar-system.html'
$outPath  = Join-Path $root 'build\solar-system-standalone.html'

$svgText  = Get-Content $svgPath  -Raw -Encoding UTF8
$htmlText = Get-Content $htmlPath -Raw -Encoding UTF8

# ── 1. Strip the SVG's own <script> block (the wall-clock init that runs when
#       the SVG is opened directly).  The HTML already does this work.
$svgText = $svgText -replace '(?s)\s*<script type="text/javascript">.*?</script>\s*(?=\s*</svg>)', "`n"

# ── 2. Inline all planet SVG sprites referenced as <image href="../res/img/svg/...">
#       Replace each href with a base64 data URI.
$spriteDir = Join-Path $root 'res\img\svg'
Get-ChildItem $spriteDir -Filter '*.svg' | ForEach-Object {
    $fileName  = $_.Name
    $bytes     = [System.IO.File]::ReadAllBytes($_.FullName)
    $b64       = [Convert]::ToBase64String($bytes)
    $dataUri   = "data:image/svg+xml;base64,$b64"
    $svgText   = $svgText -replace ([regex]::Escape("../res/img/svg/$fileName")), $dataUri
}

# ── 3. Replace the fetch() loader with the inlined SVG + a tiny shim that
#       makes inlineSvg point at it, then calls applyToSvg().
$fetchBlock = @"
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
"@

# Build the replacement: inline SVG injected at load time
$inlineBlock = @"
  // SVG is already inlined in the DOM — no fetch needed (works on file://)
  (function () {
    const container = document.getElementById('svg-container');
    container.innerHTML = INLINE_SVG;
    inlineSvg = container.querySelector('svg');
    applyToSvg();
  })();
"@

# Escape the SVG for embedding inside a JS template literal
$svgEscaped = $svgText -replace '\\', '\\' -replace '`', '\`' -replace '\$\{', '\${'

$svgConstBlock = "  const INLINE_SVG = ``$svgEscaped``;"

# Insert the SVG constant right before the fetch block
$htmlText = $htmlText -replace [regex]::Escape($fetchBlock), "$svgConstBlock`n`n$inlineBlock"

# ── 4. Update <title>
$htmlText = $htmlText -replace '<title>Solar System</title>', '<title>Orbital Clock (standalone)</title>'

# ── 5. Write output
New-Item -ItemType Directory -Force (Split-Path $outPath) | Out-Null
[System.IO.File]::WriteAllText($outPath, $htmlText, [System.Text.Encoding]::UTF8)
Write-Host "Built: $outPath  ($([math]::Round((Get-Item $outPath).Length / 1KB)) KB)"

# Simple static link checker for key components (navbar and footer).
# Scans files for href="/..." and checks whether the target exists as a route or public file.

$projectRoot = "C:\Projects\pdfmesh"
# find all relevant source files under src and public
$filesToScan = Get-ChildItem -Path "$projectRoot\src" -Recurse -Include *.tsx,*.ts,*.js,*.jsx -File | Select-Object -ExpandProperty FullName
$filesToScan += Get-ChildItem -Path "$projectRoot\public" -Recurse -Include *.* -File -ErrorAction SilentlyContinue | Select-Object -ExpandProperty FullName

function Resolve-PathForHref($href) {
  if (-not $href) { return $null }
  # ignore external and non-file schemes
  if ($href -match '^(https?:|mailto:|tel:|#|javascript:)') { return $null }
  if ($href -eq "/") { return "$projectRoot\src\app\page.tsx" }
  # strip leading slash
  $p = $href.TrimStart('/')
  if (-not $p) { return $null }
  # if href contains query or hash, remove
  $p = $p.Split("?")[0].Split("#")[0]

  # handle known static files
  $staticMap = @{
    "robots.txt" = "$projectRoot\public\robots.txt"
    "sitemap.xml" = "$projectRoot\public\sitemap.xml"
    "rss" = "$projectRoot\src\app\rss\route.ts"
    "rss.xml" = "$projectRoot\src\app\rss.xml\route.ts"
  }
  if ($staticMap.ContainsKey($p)) { return $staticMap[$p] }

  # check app routes: src/app/<p>/page.tsx or route.ts
  $candidates = @(
    "$projectRoot\src\app\$p\page.tsx",
    "$projectRoot\src\app\$p\page.ts",
    "$projectRoot\src\app\$p\route.ts",
    "$projectRoot\src\app\$p\route.js",
    "$projectRoot\src\app\$p\layout.tsx"
  )
  foreach ($c in $candidates) { if (Test-Path $c) { return $c } }

  # if not found, also check public folder
  $pub = "$projectRoot\public\$p"
  if (Test-Path $pub) { return $pub }

  return $null
}

$errors = @()

foreach ($file in $filesToScan) {
  if (-not (Test-Path $file)) { Write-Host "Skipping missing file: $file"; continue }
  $content = Get-Content $file -Raw
  # find href="..." matches
  $matches1 = [regex]::Matches($content, 'href\s*=\s*"([^"]*)"')
  foreach ($m in $matches1) {
    $href = $m.Groups[1].Value
    if (-not $href) { continue }
    if ($href -match '^(https?:|mailto:|tel:|#|javascript:)') { continue }
    $resolved = Resolve-PathForHref $href
    if (-not $resolved) { $errors += "Missing target for $href referenced in $file" }
  }
  # find href='...'
  $matches2 = [regex]::Matches($content, "href\s*=\s*'([^']*)'")
  foreach ($m in $matches2) {
    $href = $m.Groups[1].Value
    if (-not $href) { continue }
    if ($href -match '^(https?:|mailto:|tel:|#|javascript:)') { continue }
    $resolved = Resolve-PathForHref $href
    if (-not $resolved) { $errors += "Missing target for $href referenced in $file" }
  }
}

if ($errors.Count -eq 0) {
  Write-Host "No broken internal hrefs found in scanned files." -ForegroundColor Green
  exit 0
} else {
  Write-Host "Found potential broken links:" -ForegroundColor Yellow
  $errors | ForEach-Object { Write-Host $_ }
  exit 2
}

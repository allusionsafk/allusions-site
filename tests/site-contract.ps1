$ErrorActionPreference = 'Stop'

$siteRoot = Split-Path -Parent $PSScriptRoot
$failures = [System.Collections.Generic.List[string]]::new()

function Assert-True {
    param([bool]$Condition, [string]$Message)
    if (-not $Condition) { $failures.Add($Message) }
}

$requiredFiles = @(
    'index.html',
    '404.html',
    '_headers',
    'robots.txt',
    '.well-known/security.txt',
    'assets/models.css',
    'assets/models/thread.svg',
    'README.md',
    'PRODUCT.md',
    'DESIGN.md',
    '.impeccable/design.json',
    'assets/site.css',
    'assets/favicon.svg',
    'assets/fonts/bricolage-grotesque-latin-var.woff2',
    'assets/fonts/OFL-Bricolage-Grotesque.txt',
    'assets/fonts/ibm-plex-mono-400-latin.woff2',
    'assets/fonts/ibm-plex-mono-500-latin.woff2',
    'assets/fonts/ibm-plex-mono-600-latin.woff2',
    'assets/fonts/OFL-IBM-Plex-Mono.txt',
    'assets/captures/PROVENANCE.md'
)

foreach ($relativePath in $requiredFiles) {
    Assert-True (Test-Path -LiteralPath (Join-Path $siteRoot $relativePath)) "Missing required file: $relativePath"
}

$indexPath = Join-Path $siteRoot 'index.html'
$cssPath = Join-Path $siteRoot 'assets/site.css'
$headersPath = Join-Path $siteRoot '_headers'

if (Test-Path -LiteralPath $indexPath) {
    $html = Get-Content -LiteralPath $indexPath -Raw
    Assert-True ([regex]::Matches($html, '<h1(?:\s|>)', 'IgnoreCase').Count -eq 1) 'index.html must contain exactly one H1'
    Assert-True ($html -match '<html\s+lang="en"') 'Document language must be declared'
    Assert-True ($html -match '<title>ALLUSIONS · Booklet printing, local AI and file transfer for Windows</title>') 'Document title is incorrect'
    Assert-True ($html -match '<link\s+rel="canonical"\s+href="https://allusions\.pages\.dev/">') 'Production canonical URL is missing or incorrect'
    Assert-True ($html -match '<meta\s+property="og:title"\s+content="ALLUSIONS · Booklet printing, local AI and file transfer for Windows">') 'Open Graph title is missing or incorrect'
    Assert-True ($html -match '<meta\s+property="og:description"\s+content="Print PDF and EPUB booklets with Quire, run local AI on Windows with AFK AI or swap PC and Android folders with Castling\. Try the free booklet planner\.">') 'Open Graph description is missing or incorrect'
    Assert-True ($html -match '<meta\s+property="og:url"\s+content="https://allusions\.pages\.dev/">') 'Open Graph URL is missing or incorrect'
    Assert-True ($html -match '<meta\s+name="twitter:card"\s+content="summary_large_image">') 'Twitter card metadata is missing or incorrect'
    Assert-True ($html -match 'class="skip-link"\s+href="#main"') 'Skip link must target main content'
    Assert-True ($html -match '<nav[^>]+aria-label=') 'Navigation must have an accessible name'
    Assert-True ($html -match '<main\s+id="main"') 'Main landmark must be present and targetable'
    Assert-True ($html -match '<footer') 'Footer landmark must be present'
    Assert-True ($html -match '>Products<') 'Products navigation label is missing'
    Assert-True ($html -match 'href="/support/">Support<') 'Support navigation is missing'
    Assert-True ($html -match '>GitHub<') 'GitHub navigation label is missing'
    Assert-True ($html -match 'Independent software by Jidan' -and $html -match '@allusionsafk') 'Imprint and handle are missing'
    Assert-True ($html -match '<h1[^>]*>ALLUSIONS</h1>') 'The wordmark must be the page heading'
    Assert-True ($html -match 'AFK AI' -and $html -match 'DemiMedia' -and $html -match 'ValClips' -and $html -match 'Quire' -and $html -match 'Castling') 'Project register is incomplete'
    Assert-True ($html -match 'Beta · <span class="machine">0\.2\.0-rc1</span> prerelease' -and $html -match 'In development · no release yet' -and $html -match 'Private development · no public download' -and $html -match 'Released · <span class="machine">\d+\.\d+\.\d+</span>') 'Product statuses are incorrect'
    $contents = [regex]::Match($html, '(?s)<ul class="contents"[^>]*>(.*?)</ul>').Groups[1].Value
    foreach ($entry in @(
        @{ Name = 'AFK AI'; Route = '/ai/'; Summary = 'Beta · Local AI chat' },
        @{ Name = 'DemiMedia'; Route = '/demimedia/'; Summary = 'In development · Film playback' },
        @{ Name = 'ValClips'; Route = '/valclips/'; Summary = 'Private development · Gameplay stories' },
        @{ Name = 'Quire'; Route = '/quire/'; Summary = 'Released · Print and bind books' },
        @{ Name = 'CurbCheck TO'; Route = '/curbcheck-to/'; Summary = 'Development preview · Toronto parking' },
        @{ Name = 'Castling'; Route = '/castling/'; Summary = 'Preview · Swap folders with a phone' }
    )) {
        $link = '<a href="{0}">{1}</a> <span>{2}</span>' -f $entry.Route, $entry.Name, $entry.Summary
        Assert-True ($contents.Contains($link)) "$($entry.Name) must link directly to its product page and show its job and status in the opening list"
    }
    Assert-True ($html.Contains('href="https://allusions-quire.pages.dev/practice/"') -and $html.Contains('href="https://allusions-quire.pages.dev/tools/booklet-calculator/"')) 'Practice and planning actions missing'
    # The folded model has four leaves. Sheet 1 is leaves 1/2 and 7/8, sheet 2 is 3/4 and 5/6: fronts 8|1 and 6|3, backs 2|7 and 4|5.
    $leaves = [regex]::Matches($html,'class="page l\d sheet(\d)" data-leaf="(\d/\d)"')
    Assert-True ((($leaves | ForEach-Object { $_.Groups[1].Value + ':' + $_.Groups[2].Value }) -join ',') -eq '1:1/2,2:3/4,2:5/6,1:7/8') 'Booklet leaves must match eight-page saddle imposition'
    # Five products are shown by a model on the homepage, plus the booklet at the top. Each says it is a diagram, never a capture.
    $models = [regex]::Matches($html, '(?s)<figure class="model.*?</figure>')
    Assert-True ($models.Count -eq 6) 'Homepage must carry the six product models'
    foreach ($model in $models) {
        Assert-True ($model.Value -notmatch '<img|captures/' -and $model.Value -match '<figcaption>[^<]*(?:diagram|invented|arithmetic)') 'A model must say it is a diagram and must not borrow a capture'
        Assert-True ($model.Value -match 'role="img" aria-label="[^"]{80,}"' -and $model.Value -match '<legend>') 'A model needs a text description and a named control'
    }
    # The catalogue retains direct actions and native disclosure without JavaScript.
    Assert-True ([regex]::Matches($html, '<article class="product product-').Count -eq 6) 'Homepage must present six products'
    Assert-True ([regex]::Matches($html, '<details class="product-details">').Count -eq 6) 'Each product must retain the optional description and compatibility'
    Assert-True ([regex]::Matches($html, '<p class="links"><a href="/(?:ai|demimedia|valclips|quire|castling|curbcheck-to)/"').Count -eq 6) 'Each product must offer a direct product action'
    # The Quire page is where a release is recorded; the studio register must repeat its version,
    # not a literal frozen here (1.2.1 and 1.2.2 shipped while this test still pinned 1.2.0).
    foreach ($route in @('','quire','castling','castling/pc-and-phone-full','valclips','demimedia','curbcheck-to','privacy','security','licenses','support','terms','accessibility')) {
        $page = Get-Content (Join-Path $siteRoot ("./" + $route + "/index.html")) -Raw
        Assert-True ($page.Contains('href="https://www.linkedin.com/in/jidankhan/"')) "Founder link missing on $route"
        Assert-True ($page -notmatch '<script|storage is full|stops if a file changes|Nothing is published until|It does not record') "Unsafe or unsupported claim on $route"
        if ($route -eq 'curbcheck-to') {
            Assert-True ($page -match 'OpenStreetMap' -and $page -match 'Open Government Licence' -and $page -match 'No public release' -and $page -match 'posted signs and your operator' -and $page -notmatch 'fine today' -and $page -notmatch '(?i)communauto' -and $page -notmatch 'github.com/allusionsafk/curbcheck|href="[^"]*download') 'Preview boundaries'
        }
    }
    $quirePagePath = Join-Path $siteRoot 'quire/index.html'
    if (Test-Path -LiteralPath $quirePagePath) {
        $quirePage = Get-Content -LiteralPath $quirePagePath -Raw
        $pageVersion = [regex]::Match($quirePage, 'Released · <span class="machine">(\d+\.\d+\.\d+)</span>').Groups[1].Value
        $factVersion = [regex]::Match($quirePage, '<dt>Version</dt><dd><span class="machine">(\d+\.\d+\.\d+)</span>').Groups[1].Value
        $homeVersion = [regex]::Match($html, '(?s)id="qr-title".*?Released · <span class="machine">(\d+\.\d+\.\d+)</span>').Groups[1].Value
        Assert-True ($pageVersion -and $pageVersion -eq $factVersion) "Quire page disagrees with itself: headline '$pageVersion', download facts '$factVersion'"
        Assert-True ($homeVersion -eq $pageVersion) "Studio register says Quire '$homeVersion' but the Quire page says '$pageVersion'"
        $expectedDownload = 'https://github.com/allusionsafk/quire-download/releases/download/v{0}/Quire.exe' -f $factVersion
        $download = [regex]::Match($quirePage, '<a class="button" href="([^"]+)">Download Quire').Groups[1].Value
        Assert-True ($factVersion -and $download -ceq $expectedDownload) 'Quire download button must link to the exact advertised release'
        foreach ($route in @('/guide/', '/practice/', '/#download')) {
            Assert-True ($quirePage.Contains("href=`"https://allusions-quire.pages.dev$route`"")) "Quire page must link to the official Quire site route $route"
        }
        $quireOpening = [regex]::Match($quirePage, '(?s)<section class="open"[^>]*>.*?</section>').Value
        Assert-True ($quireOpening.Contains('href="https://allusions-quire.pages.dev/tools/booklet-calculator/">Estimate paper for your print run</a>')) 'Quire opening must lead to the sheet calculator'
        Assert-True ($quireOpening -match 'href="#download">Download for Windows</a>') 'Quire opening must lead to the Windows download'
        Assert-True ($quireOpening -match 'href="https://allusions-quire.pages.dev/practice/">Print an eight-page booklet on A4 or Letter</a>') 'Quire opening must lead to the practice booklet'
        Assert-True ($quirePage -notmatch 'exactly as it will print' -and $quirePage -match 'imposed PDF' -and $quirePage -match 'Actual size \(100%\)') 'Quire must distinguish the digital preview from printer verification'
    }
    Assert-True ($html -match 'href="/ai/"') 'AFK destination must be its /ai/ route'
    Assert-True ($html -match 'href="/demimedia/"') 'DemiMedia destination must be its product page'
    Assert-True ($html -match 'href="/valclips/"') 'ValClips destination must be its product page'
    Assert-True ($html -match 'href="/quire/"') 'Quire destination must be its product page'
    Assert-True ($html -notmatch 'github\.com/allusionsafk/valclips') 'The private ValClips repository must not be linked'
    Assert-True ($html -notmatch 'Adaptive Media|Demi Player|Allusions — Independent software studio') 'Stale public identity text remains in index.html'
    Assert-True ($html -notmatch '(?i)friend beta') 'Retired Friend Beta terminology must not appear'
    Assert-True ($html -notmatch '<script(?:\s|>)') 'JavaScript is not permitted in the production candidate'
    Assert-True ($html -notmatch '\sstyle=') 'Inline styles are forbidden by CSP'
    Assert-True ($html -notmatch '(?i)(?:src|href)="https?://[^\"]+\.(?:js|css|woff2?|ttf|otf)') 'Remote executable or font assets are forbidden'
    Assert-True ($html -match '<link\s+rel="icon"\s+href="assets/favicon\.svg"') 'Self-hosted favicon link is missing'
    # Real captures only: every product image exists, has text and dimensions, and says which build it shows.
    $provenancePath = Join-Path $siteRoot 'assets/captures/PROVENANCE.md'
    $provenance = if (Test-Path -LiteralPath $provenancePath) { Get-Content -LiteralPath $provenancePath -Raw } else { '' }
    $figures = [regex]::Matches($html, '(?s)<figure class="plate[^>]*>.*?</figure>')
    Assert-True ($figures.Count -eq 5) 'Each product must show exactly one real capture'
    foreach ($figure in $figures) {
        $img = [regex]::Match($figure.Value, '<img[^>]+>').Value
        foreach ($file in [regex]::Matches($figure.Value, 'assets/captures/[a-z-]+\.webp')) {
            Assert-True (Test-Path -LiteralPath (Join-Path $siteRoot $file.Value)) "Missing capture file $($file.Value)"
        }
        Assert-True ($img -match 'alt="[^"]{40,}"') "Capture needs descriptive alt text: $img"
        Assert-True ($img -match 'width="\d+"' -and $img -match 'height="\d+"') "Capture needs intrinsic dimensions: $img"
        Assert-True ($figure.Value -match '<figcaption>[^<]*(?:<span class="machine">[0-9a-f]{7}</span>)') 'Every capture caption must name the build it shows'
        foreach ($src in [regex]::Matches($img, 'assets/captures/([a-z-]+)-(?:800|1600)\.webp')) {
            Assert-True (Test-Path -LiteralPath (Join-Path $siteRoot "assets/captures/$($src.Groups[1].Value)-1600.webp")) "Missing capture $($src.Value)"
            Assert-True ($provenance -match [regex]::Escape("$($src.Groups[1].Value)-*.webp")) "Capture $($src.Groups[1].Value) has no provenance entry"
        }
    }
}

$bricolageLicensePath = Join-Path $siteRoot 'assets/fonts/OFL-Bricolage-Grotesque.txt'
if (Test-Path -LiteralPath $bricolageLicensePath) {
    $bricolageLicense = Get-Content -LiteralPath $bricolageLicensePath -Raw
    Assert-True ($bricolageLicense -match 'Copyright 2022 The Bricolage Grotesque Project Authors \(https://github\.com/ateliertriay/bricolage\)') 'Bricolage Grotesque upstream copyright notice is missing'
    Assert-True ($bricolageLicense -match 'SIL OPEN FONT LICENSE Version 1\.1 - 26 February 2007') 'Bricolage Grotesque OFL 1.1 text is missing'
}

$plexLicensePath = Join-Path $siteRoot 'assets/fonts/OFL-IBM-Plex-Mono.txt'
if (Test-Path -LiteralPath $plexLicensePath) {
    $plexLicense = Get-Content -LiteralPath $plexLicensePath -Raw
    Assert-True ($plexLicense -match 'Copyright © 2017 IBM Corp\. with Reserved Font Name "Plex"') 'IBM Plex Mono upstream copyright notice is missing'
    Assert-True ($plexLicense -match 'SIL OPEN FONT LICENSE Version 1\.1 - 26 February 2007') 'IBM Plex Mono OFL 1.1 text is missing'
}

if (Test-Path -LiteralPath $cssPath) {
    $css = Get-Content -LiteralPath $cssPath -Raw
    Assert-True ($css -match '@font-face') 'Self-hosted font declarations are missing'
    Assert-True ($css -match ':focus-visible') 'Visible keyboard focus styles are missing'
    Assert-True ($css -match 'prefers-reduced-motion:\s*(?:reduce|no-preference)') 'Reduced-motion handling is missing'
    Assert-True ($css -match 'min-height:\s*44px') 'Interactive targets must provide a practical 44px minimum height'
    Assert-True ($css -notmatch '(?i)url\(["'']?https?://') 'CSS must not load remote assets'
    Assert-True ($css -match '(?s)\.skip-link\s*\{[^}]*background:\s*var\(--ink\);[^}]*color:\s*var\(--paper\)') 'Skip link must keep paper-on-ink contrast'
    Assert-True ($css -notmatch '(?i)oklch\([^)]*\s0\.0*[1-9]') 'The studio frame must stay achromatic'
}

if (Test-Path -LiteralPath $headersPath) {
    $headers = Get-Content -LiteralPath $headersPath -Raw
    Assert-True ($headers -match "default-src 'none'") 'CSP must default-deny all resource types'
    Assert-True ($headers -match "style-src 'self'") 'CSP must allow only self-hosted styles'
    Assert-True ($headers -match "font-src 'self'") 'CSP must allow only self-hosted fonts'
    Assert-True ($headers -match "frame-ancestors 'none'") 'CSP must prevent framing'
    Assert-True ($headers -notmatch "unsafe-inline|unsafe-eval") 'CSP must not use unsafe-inline or unsafe-eval'
    Assert-True ($headers -match 'X-Content-Type-Options:\s*nosniff') 'nosniff header is missing'
    Assert-True ($headers -match 'Referrer-Policy:\s*no-referrer') 'Referrer policy is missing'
}

# Product pages hosted in this repository: each is a real, separate page with its own stylesheet,
# real captures listed in its own PROVENANCE.md, and the same CSP and no-script rules.
foreach ($product in @(@{ Dir = 'demimedia'; Title = 'DemiMedia' }, @{ Dir = 'valclips'; Title = 'ValClips' }, @{ Dir = 'quire'; Title = 'Quire' }, @{ Dir = 'castling'; Title = 'Castling' }, @{ Dir = 'curbcheck-to'; Title = 'CurbCheck TO' })) {
    $page = Join-Path $siteRoot "$($product.Dir)/index.html"
    Assert-True (Test-Path -LiteralPath $page) "$($product.Title) page is missing"
    if (-not (Test-Path -LiteralPath $page)) { continue }
    $p = Get-Content -LiteralPath $page -Raw
    if ($product.Dir -ceq 'demimedia') {
        Assert-True ($p -match 'no release yet · <a href="https://github.com/allusionsafk/adaptive-media">Follow development on GitHub</a>') 'DemiMedia opening link must describe the development destination'
    }
    if ($product.Dir -ceq 'castling') {
        # Files are never split (src/plan.rs), so the page must say the largest one has to fit.
        Assert-True ($p -match 'at least as big as your largest file') 'Castling must say that its largest file has to fit'
        # Castling deletes originals, so the page must say how little it has been tested, and that the download is unsigned.
        Assert-True ($p -match 'tested on one phone, a Galaxy S26 Ultra' -and $p -match 'The app is unsigned') 'Castling must name the one phone it was tested on and say the download is unsigned'
        Assert-True ($p -match 'href="https://github\.com/allusionsafk/castling/releases/download/v([\d.]+)/Castling-\1-windows\.zip"' -and $p -match '<dt>SHA-256</dt><dd><span class="machine">[0-9a-f]{64}<') 'Castling must link its own release and give the SHA-256'
        Assert-True ([regex]::Matches($p, '(?s)<figcaption>[^<]*simulated').Count -eq 2) 'Every Castling capture with a phone must say it is simulated'
        Assert-True ([regex]::Matches($p, '(?s)<figcaption>[^<]*no phone connected').Count -eq 1 -and [regex]::Matches($p, '<figure class="window').Count -eq 3) 'The connection guide capture must say no phone is connected'
    }
    $prov = Join-Path $siteRoot "$($product.Dir)/captures/PROVENANCE.md"
    $provText = if (Test-Path -LiteralPath $prov) { Get-Content -LiteralPath $prov -Raw } else { '' }
    Assert-True ([regex]::Matches($p, '<h1(?:\s|>)').Count -eq 1) "$($product.Title) page must have one H1"
    Assert-True ($p -match "default-src 'none'") "$($product.Title) page must carry the default-deny CSP"
    Assert-True ($p -notmatch '<script(?:\s|>)|\sstyle=') "$($product.Title) page must not use scripts or inline styles"
    Assert-True ($p -match ('href="/{0}/{0}\.css"' -f $product.Dir)) "$($product.Title) page must use its own stylesheet"
    Assert-True ($p -match 'href="/"') "$($product.Title) page must link back to the studio"
    Assert-True ($p -match 'status as of \d{1,2} \w+ \d{4}') "$($product.Title) page must date its status"
    foreach ($figure in [regex]::Matches($p, '(?s)<figure(?! class="(?:model|scale))[^>]*>.*?</figure>')) {
        $img = [regex]::Match($figure.Value, '<img[^>]+>').Value
        Assert-True ($img -match 'alt="[^"]{40,}"' -and $img -match 'width="\d+"' -and $img -match 'height="\d+"') "$($product.Title) capture needs alt text and dimensions: $img"
        Assert-True ($figure.Value -match '<figcaption>') "$($product.Title) capture needs a caption"
        foreach ($file in [regex]::Matches($figure.Value, "/$($product.Dir)/captures/([a-z-]+?)-(?:\d{3,4}|phone)\.webp")) {
            Assert-True (Test-Path -LiteralPath (Join-Path $siteRoot $file.Value.TrimStart('/'))) "Missing capture file $($file.Value)"
            Assert-True ($provText -match [regex]::Escape("$($file.Groups[1].Value)-*.webp")) "$($file.Groups[1].Value) has no provenance entry"
        }
    }
}

# Share cards: a link preview may only be a composition of real captures, listed with its hash and the
# captures it uses, at the size the metadata declares. An unlisted or altered image fails.
$socialDir = Join-Path $siteRoot 'assets/social'
$socialProvPath = Join-Path $socialDir 'PROVENANCE.md'
$socialProv = if (Test-Path -LiteralPath $socialProvPath) { Get-Content -LiteralPath $socialProvPath -Raw } else { '' }
$captureProv = if (Test-Path -LiteralPath (Join-Path $siteRoot 'assets/captures/PROVENANCE.md')) { Get-Content -LiteralPath (Join-Path $siteRoot 'assets/captures/PROVENANCE.md') -Raw } else { '' }
Assert-True ($socialProv -ne '') 'assets/social/PROVENANCE.md is missing'
$socialCards = @(
    @{ Page = 'index.html'; Card = 'studio' },
    @{ Page = 'quire/index.html'; Card = 'quire' },
    @{ Page = 'demimedia/index.html'; Card = 'demimedia' },
    @{ Page = 'valclips/index.html'; Card = 'valclips' },
    @{ Page = 'curbcheck-to/index.html'; Card = 'curbcheck-to' },
    @{ Page = 'castling/index.html'; Card = 'castling' }
)
foreach ($entry in $socialCards) {
    $pagePath = Join-Path $siteRoot $entry.Page
    if (-not (Test-Path -LiteralPath $pagePath)) { continue }
    $p = Get-Content -LiteralPath $pagePath -Raw
    $url = "https://allusions.pages.dev/assets/social/$($entry.Card).png"
    $label = "$($entry.Page) share card"
    Assert-True ([regex]::Matches($p, 'property="og:image"').Count -eq 1) "$label must declare exactly one og:image"
    Assert-True ($p -match ('<meta\s+property="og:image"\s+content="{0}">' -f [regex]::Escape($url))) "$label must point at $url"
    Assert-True ($p -match ('<meta\s+name="twitter:image"\s+content="{0}">' -f [regex]::Escape($url))) "$label twitter:image must match og:image"
    Assert-True ($p -match '<meta\s+name="twitter:card"\s+content="summary_large_image">') "$label must use a large-image card"
    Assert-True ($p -match '<meta\s+property="og:image:width"\s+content="1200">' -and $p -match '<meta\s+property="og:image:height"\s+content="630">') "$label must declare 1200x630"
    Assert-True ($p -match '<meta\s+property="og:image:alt"\s+content="[^"]{40,}">') "$label needs descriptive og:image:alt"
    $png = Join-Path $socialDir "$($entry.Card).png"
    Assert-True (Test-Path -LiteralPath $png) "$label image file is missing"
    if (-not (Test-Path -LiteralPath $png)) { continue }
    $bytes = [System.IO.File]::ReadAllBytes($png)
    $isPng = $bytes.Length -gt 24 -and $bytes[1] -eq 0x50 -and $bytes[2] -eq 0x4E -and $bytes[3] -eq 0x47
    $w = if ($isPng) { ([int]$bytes[16] -shl 24) -bor ([int]$bytes[17] -shl 16) -bor ([int]$bytes[18] -shl 8) -bor [int]$bytes[19] } else { 0 }
    $h = if ($isPng) { ([int]$bytes[20] -shl 24) -bor ([int]$bytes[21] -shl 16) -bor ([int]$bytes[22] -shl 8) -bor [int]$bytes[23] } else { 0 }
    Assert-True ($isPng -and $w -eq 1200 -and $h -eq 630) "$label must be a 1200x630 PNG (found ${w}x${h})"
    $sha = (Get-FileHash -LiteralPath $png -Algorithm SHA256).Hash.ToLowerInvariant()
    $row = [regex]::Match($socialProv, ('(?m)^\|\s*`{0}\.png`.*$' -f [regex]::Escape($entry.Card))).Value
    Assert-True ($row -ne '') "$label has no row in assets/social/PROVENANCE.md"
    Assert-True ($row -match $sha) "$label hash does not match its provenance row (regenerate the row)"
    $captures = [regex]::Matches($row, '`([a-z-]+)-\*\.webp`')
    if ($entry.Card -eq 'curbcheck-to') {
        Assert-True ($row -match 'Original street illustration' -and $p -match 'Illustrated street') 'CurbCheck must label its illustration'
        continue
    }
    Assert-True ($captures.Count -ge 1) "$label provenance row must name the captures it uses"
    foreach ($c in $captures) {
        Assert-True ($captureProv -match [regex]::Escape("$($c.Groups[1].Value)-*.webp")) "$label uses $($c.Groups[1].Value), which has no capture provenance"
    }
}
$extraSocial = Get-ChildItem -LiteralPath $socialDir -File -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -ne 'PROVENANCE.md' -and ($socialCards.Card -notcontains $_.BaseName -or $_.Extension -ne '.png') }
Assert-True (-not $extraSocial) "Unlisted file in assets/social: $($extraSocial.Name -join ', ')"

$textFiles = Get-ChildItem -LiteralPath $siteRoot -Recurse -File |
    Where-Object {
        $_.FullName -notlike "$PSScriptRoot*" -and
        ($_.Extension -in @('.html', '.css', '.md', '.txt') -or $_.Name -eq '_headers')
    }
foreach ($file in $textFiles) {
    $content = Get-Content -LiteralPath $file.FullName -Raw
    Assert-True ($content -notmatch '(?i)(?:C:\\Users\\|/Users/|\.codex|\.claude)') "Private development path leaked in $($file.Name)"
}

if ($failures.Count -gt 0) {
    $failures | ForEach-Object { Write-Error $_ -ErrorAction Continue }
    throw "Site contract failed with $($failures.Count) issue(s)."
}

& (Join-Path $PSScriptRoot 'release-identity-local.ps1')
Write-Output "Site contract passed: $($requiredFiles.Count) required files and all content/security assertions verified."

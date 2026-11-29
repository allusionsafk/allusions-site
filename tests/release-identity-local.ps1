# Run with pwsh -NoProfile -File tests/release-identity-local.ps1.
$ErrorActionPreference = 'Stop'
$checker = Join-Path $PSScriptRoot 'release-identity.ps1'
$fixture = Join-Path ([IO.Path]::GetTempPath()) ('allusions-release-' + [guid]::NewGuid())
$requests = [System.Collections.Generic.List[string]]::new()
$taggedDownload = 'https://github.com/allusionsafk/quire-download/releases/download/v1.2.2/Quire.exe'
$taggedRelease = 'https://api.github.com/repos/allusionsafk/quire-download/releases/tags/v1.2.2'
$redirect = 'https://release-assets.githubusercontent.com/fixture/Quire.exe'
$fixtureBytes = [byte[]]::new(42)
$fixtureDigest = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($fixtureBytes)).ToLowerInvariant()
$assetExists = $true
$downloadRequests = [System.Collections.Generic.List[object]]::new()

function Invoke-WebRequest {
    param([string]$Uri, [string]$OutFile, [int]$MaximumRedirection = -1)
    $requests.Add($Uri)
    if ($OutFile) {
        $downloadRequests.Add([pscustomobject]@{ Uri = $Uri; MaximumRedirection = $MaximumRedirection })
        if ($Uri -ceq 'https://release-assets.githubusercontent.com/fixture/Quire.exe' -and $MaximumRedirection -eq 0) {
            [IO.File]::WriteAllBytes($OutFile, $fixtureBytes)
        }
        return
    }
    if ($Uri -ceq $taggedDownload) {
        return [pscustomobject]@{ StatusCode = 302; Headers = @{ Location = $redirect } }
    }
    return $null
}
function Invoke-RestMethod {
    param([string]$Uri)
    $requests.Add($Uri)
    if ($Uri -ceq $taggedRelease) {
        return [pscustomobject]@{
            tag_name = 'v1.2.2'
            prerelease = $false
            assets = if ($assetExists) {
                @([pscustomobject]@{ name = 'Quire.exe'; size = 42; digest = "sha256:$fixtureDigest" })
            } else { @() }
        }
    }
    return $null
}

function Assert-LocalFailure([string]$Expected) {
    $requests.Clear()
    $result = & $checker -SiteRoot $fixture -Origin 'https://example.invalid'
    if ($LASTEXITCODE -ne 1 -or ($result -join "`n") -notlike "*$Expected*") {
        throw "Expected local failure: $Expected. Got: $result"
    }
    if ($requests.Count -ne 0) { throw 'Invalid local input caused a network request.' }
}

function Invoke-QuireFixture([string]$Download, [int]$ExpectedExit, [switch]$HashDownloads) {
    Set-Content -LiteralPath (Join-Path $fixture 'index.html') -Value 'id="qr-title" Released · <span class="machine">1.2.2</span>'
    Set-Content -LiteralPath (Join-Path $fixture 'quire/index.html') -Value @"
Released · <span class="machine">1.2.2</span>
<dt>Version</dt><dd><span class="machine">1.2.2</span></dd>
Quire.exe</span>, 42 bytes
<span class="machine hash">$fixtureDigest</span>
<a class="button" href="$Download">Download Quire.exe</a>
"@
    $requests.Clear()
    $downloadRequests.Clear()
    $result = & $checker -SiteRoot $fixture -Origin 'https://example.invalid' -HashDownloads:$HashDownloads
    if ($LASTEXITCODE -ne $ExpectedExit) { throw "Unexpected release verification result for '$Download': $result" }
    if (-not $requests.Contains($taggedRelease)) { throw 'The GitHub API was not queried for the advertised tag.' }
    if ($requests.Contains($Download) -ne ($Download -ceq $taggedDownload)) {
        throw "Unexpected request behavior for '$Download'."
    }
}

try {
    New-Item -ItemType Directory -Path (Join-Path $fixture 'quire') | Out-Null
    Assert-LocalFailure 'Required local page is missing'
    Set-Content -LiteralPath (Join-Path $fixture 'index.html') -Value '<html>Local studio</html>'
    Assert-LocalFailure 'Required local page is missing'
    Set-Content -LiteralPath (Join-Path $fixture 'quire/index.html') -Value ' '
    Assert-LocalFailure 'Required local page is empty'
    Set-Content -LiteralPath (Join-Path $fixture 'quire/index.html') -Value '<html>Local Quire</html>'
    $requests.Clear()
    & $checker -SiteRoot $fixture -Origin 'https://example.invalid' | Out-Null
    if ($requests -notcontains 'https://example.invalid/ai/' -or
        $requests -contains 'https://example.invalid/' -or
        $requests -contains 'https://example.invalid/quire/') {
        throw 'Local pages and the live AFK proxy were not kept separate.'
    }
    # The synthetic AFK endpoint contributes unavailable evidence, so the valid Quire fixture exits 2.
    Invoke-QuireFixture $taggedDownload 2 -HashDownloads
    if ($downloadRequests.Count -ne 1 -or $downloadRequests[0].Uri -cne $redirect -or
        $downloadRequests[0].MaximumRedirection -ne 0 -or @($requests | Where-Object { $_ -ceq $taggedDownload }).Count -ne 1) {
        throw 'Hashing must fetch only the previously validated CDN location without following redirects.'
    }
    Invoke-QuireFixture ($taggedDownload.Replace('download/v1.2.2', 'latest/download')) 1
    Invoke-QuireFixture ($taggedDownload.Replace('v1.2.2', 'v1.2.3')) 1
    Invoke-QuireFixture ($taggedDownload.Replace('github.com/', 'example.invalid/')) 1
    $redirect = 'https://release-assets.githubusercontent.com.example.invalid/Quire.exe'
    Invoke-QuireFixture $taggedDownload 1 -HashDownloads
    if ($downloadRequests.Count) { throw 'An invalid CDN location triggered a download.' }
    $redirect = 'https://release-assets.githubusercontent.com/fixture/Quire.exe'
    $assetExists = $false
    Invoke-QuireFixture $taggedDownload 1
    Write-Output 'Release identity local mode: ten regression cases passed.'
} finally {
    if (Test-Path -LiteralPath $fixture) {
        Get-ChildItem -LiteralPath (Join-Path $fixture 'quire') -File | Remove-Item
        Remove-Item -LiteralPath (Join-Path $fixture 'quire')
        if (Test-Path -LiteralPath (Join-Path $fixture 'index.html')) {
            Remove-Item -LiteralPath (Join-Path $fixture 'index.html')
        }
        Remove-Item -LiteralPath $fixture
    }
}

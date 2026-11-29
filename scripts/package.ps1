$ErrorActionPreference = 'Stop'
$experimentRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$bundlePath = Join-Path $experimentRoot 'atlas-ztracenych-minulosti.zip'
$bundleEntries = @(
    'index.html', 'lab.html', 'math.html', 'codes.html', 'prior.html', 'horizon.html',
    'report.html', 'evidence.html', 'journal.html', 'plan.html', 'readme.html', 'SITE_PLAN.md', 'README.md', 'REPORT.md', 'JOURNAL.md', 'EVIDENCE.md',
    'MATH.md', 'PRIOR.md', 'HORIZON.md', 'CODES.md', 'PRUVODCE.md', 'PLAN.md', 'package.json', '.gitignore',
    'src', 'test', 'scripts', 'web', 'data', 'evidence'
)
$bundleSources = foreach ($entry in $bundleEntries) {
    $absolute = [IO.Path]::GetFullPath((Join-Path $experimentRoot $entry))
    if (-not $absolute.StartsWith($experimentRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
        throw "Bundle path escaped the experiment root: $entry"
    }
    if (-not (Test-Path -LiteralPath $absolute)) { throw "Missing bundle entry: $entry" }
    $absolute
}
Compress-Archive -LiteralPath $bundleSources -DestinationPath $bundlePath -CompressionLevel Optimal -Force
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [IO.Compression.ZipFile]::OpenRead($bundlePath)
try {
    $forbidden = @($archive.Entries | Where-Object { $_.FullName.Replace('\','/') -match '(^|/)(ABOUT_ME\.md|\.git|\.browser-profile|\.browser-mobile-profile|\.plot-tools|\.qa-tools)(/|$)' })
    if ($forbidden.Count) { throw 'Unexpected private or temporary data in bundle' }
    foreach ($pageName in @($bundleEntries | Where-Object { $_.EndsWith('.html') })) {
        $pageEntry = $archive.GetEntry($pageName)
        if ($null -eq $pageEntry) { throw "No offline page in bundle: $pageName" }
        $stream = $pageEntry.Open()
        try {
            $hash = [Security.Cryptography.SHA256]::Create()
            try { $zipHash = [BitConverter]::ToString($hash.ComputeHash($stream)).Replace('-','') } finally { $hash.Dispose() }
        } finally { $stream.Dispose() }
        $sourceHash = (Get-FileHash -LiteralPath (Join-Path $experimentRoot $pageName) -Algorithm SHA256).Hash
        if ($zipHash -ne $sourceHash) { throw "Archived HTML differs from the verified build: $pageName" }
    }
    Write-Output "Bundle verified: $($archive.Entries.Count) entries; no personal profile or temporary tools."
} finally { $archive.Dispose() }
$bundleHash = (Get-FileHash -LiteralPath $bundlePath -Algorithm SHA256).Hash.ToLowerInvariant()
[IO.File]::WriteAllText($bundlePath + '.sha256', $bundleHash + '  atlas-ztracenych-minulosti.zip' + [Environment]::NewLine, [Text.UTF8Encoding]::new($false))
Get-Item -LiteralPath $bundlePath | Select-Object Name, Length

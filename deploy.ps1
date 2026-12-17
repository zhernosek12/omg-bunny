$root = $PSScriptRoot
Set-Location $root

$status = git status --porcelain
if (-not $status) {
    Write-Host "Nothing to commit." -ForegroundColor Yellow
    exit 0
}

$changed = git diff --name-only HEAD
$new = git ls-files --others --exclude-standard

$files = @()
if ($changed) { $files += $changed -split "`n" | Where-Object { $_ } }
if ($new)     { $files += $new     -split "`n" | Where-Object { $_ } }

$files = $files | Sort-Object -Unique

$grouped = $files | Group-Object { ($_ -split '[/\\]')[0] }
$parts = $grouped | ForEach-Object {
    $dir = $_.Name
    $names = $_.Group | ForEach-Object { ($_ -split '[/\\]')[-1] } | Sort-Object -Unique
    if ($_.Group.Count -eq 1) {
        "$dir/$($names[0])"
    } else {
        "$dir ($($names -join ', '))"
    }
}

$date = Get-Date -Format "yyyy-MM-dd"
$msg = "$date`: $($parts -join '; ')"

git add -A
git commit -m $msg
git push origin HEAD

Write-Host "`nDone: $msg" -ForegroundColor Green

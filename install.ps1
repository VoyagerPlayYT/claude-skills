#Requires -Version 5.1
<#
  Installs all skills from https://github.com/VoyagerPlayYT/claude-skills
  into the local Claude Code skills folder (default: $HOME\.claude\skills).

  Usage (one-liner, run in PowerShell):
    irm https://raw.githubusercontent.com/VoyagerPlayYT/claude-skills/main/install.ps1 | iex

  Or download and run with a custom destination:
    .\install.ps1 -Destination "D:\some\path\.claude\skills"
#>

param(
    [string]$Destination = (Join-Path $HOME ".claude\skills")
)

$ErrorActionPreference = "Stop"

$RepoZipUrl = "https://github.com/VoyagerPlayYT/claude-skills/archive/refs/heads/main.zip"
$TempDir    = Join-Path ([System.IO.Path]::GetTempPath()) ("claude-skills-install-" + [guid]::NewGuid())
$ZipPath    = Join-Path $TempDir "claude-skills.zip"
$ExtractDir = Join-Path $TempDir "extracted"

# Files/folders at the repo root that are installer metadata, not skills.
$Exclude = @(".git", ".gitignore", "install.ps1", "install.sh", "README.md")

Write-Host "Claude skills installer" -ForegroundColor Cyan
Write-Host "Target folder: $Destination"

New-Item -ItemType Directory -Path $TempDir -Force | Out-Null

try {
    Write-Host "Downloading skill pack..." -ForegroundColor Yellow
    Invoke-WebRequest -Uri $RepoZipUrl -OutFile $ZipPath -UseBasicParsing

    Write-Host "Extracting..." -ForegroundColor Yellow
    Expand-Archive -Path $ZipPath -DestinationPath $ExtractDir -Force

    $SourceRoot = Get-ChildItem -Path $ExtractDir -Directory | Select-Object -First 1
    if (-not $SourceRoot) {
        throw "Could not find extracted repository contents."
    }

    if (-not (Test-Path $Destination)) {
        New-Item -ItemType Directory -Path $Destination -Force | Out-Null
    }

    Write-Host "Installing skills into $Destination ..." -ForegroundColor Yellow
    $items = Get-ChildItem -Path $SourceRoot.FullName -Force | Where-Object { $Exclude -notcontains $_.Name }
    $count = 0
    foreach ($item in $items) {
        $dest = Join-Path $Destination $item.Name
        Copy-Item -Path $item.FullName -Destination $dest -Recurse -Force
        $count++
    }

    Write-Host ""
    Write-Host "Done! Installed/updated $count items into:" -ForegroundColor Green
    Write-Host "  $Destination" -ForegroundColor Green
    Write-Host "Restart Claude Code (or open a new session) to pick up the new skills."
}
finally {
    if (Test-Path $TempDir) {
        Remove-Item -Path $TempDir -Recurse -Force -ErrorAction SilentlyContinue
    }
}

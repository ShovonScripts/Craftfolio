$ErrorActionPreference = "Stop"

$RootDir = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$OutDir = Join-Path $RootDir "dist\craftfolio-$Timestamp"
$BackendOut = Join-Path $OutDir "backend"
$FrontendOut = Join-Path $OutDir "frontend"

Write-Host "Packaging CraftFolio release into $OutDir..."

New-Item -ItemType Directory -Force -Path $BackendOut, $FrontendOut | Out-Null

# 1. Build frontend
Push-Location (Join-Path $RootDir "frontend")
try {
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "Frontend build failed" }
} finally {
    Pop-Location
}

# 2. Copy backend (excluding local .env, tests, logs, sqlite)
robocopy (Join-Path $RootDir "backend") $BackendOut /E /XD node_modules tests .git /XF .env database.sqlite *.log | Out-Null
if ($LASTEXITCODE -ge 8) { throw "Robocopy backend failed with code $LASTEXITCODE" }

# 3. Copy frontend (excluding .env.local, node_modules)
robocopy (Join-Path $RootDir "frontend") $FrontendOut /E /XD node_modules .git /XF .env.local | Out-Null
if ($LASTEXITCODE -ge 8) { throw "Robocopy frontend failed with code $LASTEXITCODE" }

Copy-Item (Join-Path $RootDir "docs\08-CPANEL-DEPLOYMENT.md") (Join-Path $OutDir "DEPLOYMENT.md")

Write-Host "Release packaged at $OutDir"

param([switch]$Mobile)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw 'Install and start Docker Desktop (Linux containers), then reopen PowerShell.'
}
docker info --format '{{.ServerVersion}}'
if ($LASTEXITCODE -ne 0) { throw 'Start Docker Desktop and wait until its engine is ready.' }
$envFile = Join-Path $PSScriptRoot '.env'
if (-not (Test-Path -LiteralPath $envFile)) {
    $databasePassword = [guid]::NewGuid().ToString('N')
    $jwtSecret = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
    @("POSTGRES_PASSWORD=$databasePassword", "JWT_SECRET_KEY=$jwtSecret", 'WEB_PORT=8080') | Set-Content -LiteralPath $envFile -Encoding ascii
}
$backupPath = Join-Path $PSScriptRoot 'docker-data\initial-data.json'
if (-not (Test-Path -LiteralPath $backupPath)) {
    $pythonPath = Join-Path $PSScriptRoot 'backend\venv\Scripts\python.exe'
    if (-not (Test-Path -LiteralPath $pythonPath)) {
        throw 'Missing local backend environment for database transfer. See DOCKER.md for a fresh installation.'
    }
    Push-Location (Join-Path $PSScriptRoot 'backend')
    try {
        & $pythonPath -m app.transfer_db export $backupPath
        if ($LASTEXITCODE -ne 0) { throw 'Database export failed. Check that the original PostgreSQL is running.' }
    } finally { Pop-Location }
}
docker compose up --build -d
if ($LASTEXITCODE -ne 0) { throw 'Docker startup failed. Check docker compose logs.' }
Write-Host 'Website: http://localhost:8080 ; API docs: http://localhost:8080/api/docs'
if ($Mobile) {
    Write-Host 'Starting Expo Go mode. Scan the QR below. Stop any local Expo on port 8084 first.'
    docker compose --profile mobile run --build --rm --service-ports expo
    if ($LASTEXITCODE -ne 0) { throw 'Expo Go startup failed. See DOCKER.md.' }
}

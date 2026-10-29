$ErrorActionPreference = 'Stop'
$projectRoot = $PSScriptRoot
$backendPath = Join-Path $projectRoot 'backend'
$mobilePath = Join-Path $projectRoot 'mobile'
$pythonPath = Join-Path $backendPath 'venv\Scripts\python.exe'
$expoPath = Join-Path $mobilePath 'node_modules\expo\bin\cli'
$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCommand) { throw 'Install Node.js 24 LTS first.' }
$nodePath = $nodeCommand.Source
$nodeVersion = & $nodePath -p 'process.versions.node'
$version = [version]$nodeVersion
if ($version -lt [version]'22.13.0') {
    $bundledNode = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe'
    if (Test-Path -LiteralPath $bundledNode) {
        $nodePath = $bundledNode
        $nodeVersion = & $nodePath -p 'process.versions.node'
        $version = [version]$nodeVersion
    }
}
if ($version.Major -lt 20 -or ($version.Major -eq 20 -and $version -lt [version]'20.19.4') -or ($version.Major -eq 22 -and $version -lt [version]'22.13.0')) {
    throw "Node.js $nodeVersion is too old. Install Node.js 24 LTS, then reopen PowerShell."
}
if (-not (Test-Path -LiteralPath $pythonPath)) { throw 'Missing backend/venv. Create the environment and install backend/requirements.txt.' }
if (-not (Test-Path -LiteralPath $expoPath)) { throw 'Missing mobile dependencies. Run npm install in mobile first.' }
$ownedBackend = $null
$previousProxy = $env:EXPO_PACKAGER_PROXY_URL
function Test-Backend {
    try {
        $health = Invoke-RestMethod 'http://127.0.0.1:8000/health' -TimeoutSec 2
        return $health.status -eq 'ok' -and $health.database -eq 'connected'
    } catch { return $false }
}
try {
    if (-not (Test-Backend)) {
        $logsPath = Join-Path $backendPath 'uploads\dev-logs'
        New-Item -ItemType Directory -Path $logsPath -Force | Out-Null
        $ownedBackend = Start-Process -FilePath $pythonPath -WorkingDirectory $backendPath -WindowStyle Hidden -PassThru `
            -ArgumentList @('-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', '8000') `
            -RedirectStandardOutput (Join-Path $logsPath 'backend.log') -RedirectStandardError (Join-Path $logsPath 'backend-error.log')
        $ready = $false
        for ($attempt = 0; $attempt -lt 20; $attempt++) {
            if ($ownedBackend.HasExited) { break }
            if (Test-Backend) { $ready = $true; break }
            Start-Sleep -Milliseconds 500
        }
        if (-not $ready) { throw "Backend did not start. Check PostgreSQL and $logsPath\backend-error.log" }
    }
    Write-Host 'Backend and database are ready. Starting Expo; scan the new QR in this window.'
    Remove-Item Env:EXPO_PACKAGER_PROXY_URL -ErrorAction SilentlyContinue
    Push-Location $mobilePath
    try { & $nodePath $expoPath start --tunnel --port 8084 --clear }
    finally { Pop-Location }
} finally {
    if ($ownedBackend -and -not $ownedBackend.HasExited) { Stop-Process -Id $ownedBackend.Id -ErrorAction SilentlyContinue }
    if ($null -ne $previousProxy) { $env:EXPO_PACKAGER_PROXY_URL = $previousProxy }
    else { Remove-Item Env:EXPO_PACKAGER_PROXY_URL -ErrorAction SilentlyContinue }
}

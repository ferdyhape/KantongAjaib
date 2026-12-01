# Menjalankan backend (Laravel) dan frontend (Vite) sekaligus dengan port bebas yang dipilih otomatis.
# Pakai: .\dev.ps1   (Ctrl+C untuk menghentikan keduanya)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot

function Get-FreePort {
    $l = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
    $l.Start()
    $port = $l.LocalEndpoint.Port
    $l.Stop()
    return $port
}

$apiPort = Get-FreePort
$webPort = Get-FreePort

# Env proses menimpa .env: Sanctum perlu tahu host SPA agar cookie sesi aktif.
$env:SANCTUM_STATEFUL_DOMAINS = "localhost:$webPort,127.0.0.1:$webPort"
$env:BACKEND_URL = "http://127.0.0.1:$apiPort"

$procs = @()
try {
    $procs += Start-Process php -WorkingDirectory "$root\backend" -NoNewWindow -PassThru `
        -ArgumentList 'artisan', 'serve', '--host=127.0.0.1', "--port=$apiPort"
    $procs += Start-Process npm.cmd -WorkingDirectory "$root\frontend" -NoNewWindow -PassThru `
        -ArgumentList 'run', 'dev', '--', '--port', $webPort, '--strictPort', '--host', 'localhost'

    Write-Host ""
    Write-Host "Buka aplikasi : http://localhost:$webPort" -ForegroundColor Green
    Write-Host "API (backend) : http://127.0.0.1:$apiPort"
    Write-Host "Ctrl+C untuk berhenti."
    Wait-Process -Id ($procs | ForEach-Object Id)
}
finally {
    foreach ($p in $procs) {
        if ($p -and -not $p.HasExited) { & taskkill /T /F /PID $p.Id *> $null }
    }
}

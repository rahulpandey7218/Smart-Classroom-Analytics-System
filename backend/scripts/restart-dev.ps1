$ErrorActionPreference = 'Stop'

$port = if ($env:PORT) { [int]$env:PORT } else { 5000 }
$connections = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
$processIds = @($connections | Select-Object -ExpandProperty OwningProcess -Unique)

foreach ($processId in $processIds) {
  if ($processId -and $processId -ne $PID) {
    $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
    if ($process) {
      Write-Host "Stopping existing process $processId on port $port..."
      Stop-Process -Id $processId -Force
      Wait-Process -Id $processId -ErrorAction SilentlyContinue
    }
  }
}

Start-Sleep -Seconds 2
npx nodemon --signal SIGINT --delay 2 server.js

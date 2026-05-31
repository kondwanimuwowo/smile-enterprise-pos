$base = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $base

# Start backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd `"$base\backend`"; npm run dev" -WindowStyle Normal

# Wait briefly to let backend boot
Start-Sleep -Seconds 2

# Start frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd `"$base\frontend`"; npm run dev" -WindowStyle Normal

Write-Host "Backend and frontend launching in separate windows..."

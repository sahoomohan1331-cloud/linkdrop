# LinkDrop — Start Both Servers
# Run this script from the linkdrop folder

Write-Host "🚀 Starting LinkDrop..." -ForegroundColor Cyan

# Start backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-ExecutionPolicy Bypass -Scope Process; `$env:PATH += ';C:\Program Files\nodejs'; cd '$PSScriptRoot\server'; npx prisma migrate dev --name init --skip-generate; npm run dev"

Start-Sleep -Seconds 3

# Start frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-ExecutionPolicy Bypass -Scope Process; `$env:PATH += ';C:\Program Files\nodejs'; cd '$PSScriptRoot\client'; npm install; npm run dev"

Write-Host ""
Write-Host "✅ Both servers starting!" -ForegroundColor Green
Write-Host "   Backend:  http://localhost:3001" -ForegroundColor Yellow
Write-Host "   Frontend: http://localhost:5173" -ForegroundColor Yellow
Write-Host ""
Write-Host "Open http://localhost:5173 in your browser" -ForegroundColor Cyan

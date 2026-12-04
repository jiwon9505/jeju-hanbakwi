# 로컬 시작 — DB(Docker) → 서버(8000) → 웹(3000)을 한 번에 켜요.
#   실행:  .\dev\start.ps1        (또는 루트의 start.cmd 더블클릭)
#   끄기:  .\dev\stop.ps1
# 처음 한 번 필요한 것(가상환경 · 패키지 설치)은 없으면 알아서 합니다.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$run = Join-Path $PSScriptRoot ".run"        # 프로세스 번호(pid)와 로그를 두는 곳 (git 에 안 올라가요)
New-Item -ItemType Directory -Force $run | Out-Null

function Test-Port($port) { [bool](Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) }
function Wait-Url($url, $seconds) {
  for ($i = 0; $i -lt $seconds; $i++) {
    try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 $url | Out-Null; return $true } catch { Start-Sleep 1 }
  }
  return $false
}

# 1) 필요한 설정 파일
if (-not (Test-Path "$root\api\.env")) { throw "api\.env 가 없어요. api\.env.example 을 복사해 값을 채워 주세요(README 참고)." }
if (-not (Test-Path "$root\web\.env.local")) {
  Copy-Item "$root\web\.env.local.example" "$root\web\.env.local"
  (Get-Content "$root\web\.env.local") -replace "^NEXT_PUBLIC_API_URL=.*", "NEXT_PUBLIC_API_URL=http://localhost:8000" | Set-Content "$root\web\.env.local"
  Write-Host "web\.env.local 을 새로 만들었어요(서버 주소 localhost:8000)."
}

# 2) 처음 한 번: 설치
if (-not (Test-Path "$root\api\.venv\Scripts\python.exe")) {
  Write-Host "서버 가상환경 만드는 중..."
  python -m venv "$root\api\.venv"
  & "$root\api\.venv\Scripts\python.exe" -m pip install -q -r "$root\api\requirements-dev.txt"
}
if (-not (Test-Path "$root\web\node_modules")) {
  Write-Host "웹 패키지 설치 중(처음 한 번, 몇 분 걸려요)..."
  Push-Location "$root\web"; npm install; Pop-Location
}

# 3) DB — docker 확인은 cmd 로(PowerShell 5.1 + Stop 에서는 docker 의 오류 글이 스크립트를 멈춰요) (Docker Desktop 이 꺼져 있으면 켜요)
cmd /c "docker info >nul 2>&1"
if ($LASTEXITCODE -ne 0) {
  Write-Host "Docker Desktop 켜는 중..."
  Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
  for ($i = 0; $i -lt 90; $i++) { cmd /c "docker info >nul 2>&1"; if ($LASTEXITCODE -eq 0) { break }; Start-Sleep 2 }
  if ($LASTEXITCODE -ne 0) { throw "Docker 가 아직 안 켜졌어요. Docker Desktop 을 직접 켠 뒤 다시 실행해 주세요." }
}
docker compose -f "$PSScriptRoot\docker-compose.yml" up -d | Out-Null
Write-Host "DB 켜짐 (localhost:54321)"

# 4) 서버
if (Test-Port 8000) { Write-Host "서버: 이미 8000 번이 쓰이고 있어요(그대로 사용)." } else {
  $p = Start-Process "$root\api\.venv\Scripts\python.exe" -ArgumentList "-m", "uvicorn", "main:app", "--port", "8000" `
    -WorkingDirectory "$root\api" -WindowStyle Hidden -PassThru -RedirectStandardOutput "$run\api.log" -RedirectStandardError "$run\api.err.log"
  $p.Id | Set-Content "$run\api.pid"
}
# 5) 웹
if (Test-Port 3000) { Write-Host "웹: 이미 3000 번이 쓰이고 있어요(그대로 사용)." } else {
  $p = Start-Process "cmd.exe" -ArgumentList "/c", "npm run dev" `
    -WorkingDirectory "$root\web" -WindowStyle Hidden -PassThru -RedirectStandardOutput "$run\web.log" -RedirectStandardError "$run\web.err.log"
  $p.Id | Set-Content "$run\web.pid"
}

Write-Host "기다리는 중..."
$apiOk = Wait-Url "http://localhost:8000/health" 90
$webOk = Wait-Url "http://localhost:3000" 90
Write-Host ("서버  http://localhost:8000/docs  " + $(if ($apiOk) { "OK" } else { "안 열려요 → dev\.run\api.err.log 확인" }))
Write-Host ("웹    http://localhost:3000       " + $(if ($webOk) { "OK" } else { "안 열려요 → dev\.run\web.err.log 확인" }))
if ($webOk) { Start-Process "http://localhost:3000" }

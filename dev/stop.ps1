# 로컬 종료 — start.ps1 로 켠 서버 · 웹을 끄고 DB(Docker)도 멈춰요. DB 데이터는 남아 있어요.
#   실행:  .\dev\stop.ps1        (또는 루트의 stop.cmd 더블클릭)
#   DB 는 그대로 두고 싶으면:  .\dev\stop.ps1 -KeepDb
param([switch]$KeepDb)
$run = Join-Path $PSScriptRoot ".run"

foreach ($name in "api", "web") {
  $file = "$run\$name.pid"
  if (Test-Path $file) {
    $id = [int](Get-Content $file)
    taskkill /PID $id /T /F *> $null            # /T: 그 프로세스가 띄운 자식(npm → node)까지
    Remove-Item $file
    Write-Host "$name 종료"
  }
}
# pid 파일 없이 켠 것(포트로 확인): 서버 8000 · 웹 3000
foreach ($port in 8000, 3000) {
  Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | ForEach-Object {
    taskkill /PID $_.OwningProcess /T /F *> $null
    Write-Host "포트 $port 사용 프로세스 종료"
  }
}
if (-not $KeepDb) {
  docker info *> $null
  if ($LASTEXITCODE -eq 0) { docker compose -f "$PSScriptRoot\docker-compose.yml" stop | Out-Null; Write-Host "DB 멈춤(데이터는 남아 있어요)" }
}
Write-Host "끝."

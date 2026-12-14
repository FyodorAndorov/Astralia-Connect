<#
.SYNOPSIS
  Helper script to push Astralia Connect to GitHub (Windows PowerShell).
.USAGE
  .\deploy-to-github.ps1 -RepoUrl "https://github.com/YOUR_USERNAME/astralia-connect.git"
#>
param(
  [string]$RepoUrl = "",
  [string]$Branch = "main",
  [string]$CommitMessage = "feat: deploy Astralia Connect portal & Admin CMS"
)

$ErrorActionPreference = "Stop"

Write-Host "=== Astralia Connect — GitHub Upload Helper ===" -ForegroundColor Cyan

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Write-Host "[!] ไม่พบคำสั่ง 'git' ในเครื่องนี้" -ForegroundColor Yellow
  Write-Host "คุณสามารถเลือกทำได้ 2 วิธี:" -ForegroundColor White
  Write-Host "  1. ติดตั้ง Git for Windows จาก https://git-scm.com/download/win แล้วรันสคริปต์นี้อีกครั้ง" -ForegroundColor Gray
  Write-Host "  2. ใช้โปรแกรม GitHub Desktop (https://desktop.github.com/) แล้ว Add Local Repository โฟลเดอร์นี้และกด Publish" -ForegroundColor Gray
  exit 1
}

Write-Host "[1/4] ตรวจสอบ Unit Tests และ Production Build..." -ForegroundColor SkyBlue
npm.cmd test
if ($LASTEXITCODE -ne 0) { throw "Unit tests failed" }

npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw "Production build failed" }

if (-not (Test-Path ".git")) {
  Write-Host "[2/4] กำลังสร้าง Git Repository (branch: $Branch)..." -ForegroundColor Cyan
  git init -b $Branch
} else {
  Write-Host "[2/4] พบ Git Repository แล้ว กำลังสลับไปยัง branch: $Branch..." -ForegroundColor Cyan
  git branch -M $Branch
}

Write-Host "[3/4] กำลังจัดเตรียมไฟล์และสร้าง Commit..." -ForegroundColor Cyan
git add .
git status --short

$status = git status --porcelain
if ($status) {
  git commit -m $CommitMessage
} else {
  Write-Host "ไม่มีไฟล์ใหม่ที่ต้อง Commit" -ForegroundColor Gray
}

if (-not $RepoUrl) {
  $RepoUrl = Read-Host "กรุณาวางลิงก์ GitHub Repository (เช่น https://github.com/username/astralia-connect.git)"
}

if ($RepoUrl) {
  $hasOrigin = git remote | Select-String -Pattern "^origin$"
  if ($hasOrigin) {
    git remote set-url origin $RepoUrl
  } else {
    git remote add origin $RepoUrl
  }

  Write-Host "[4/4] กำลัง Push ขึ้น GitHub ($Branch)..." -ForegroundColor Cyan
  git push -u origin $Branch
  Write-Host ""
  Write-Host "เสร็จสมบูรณ์! ไปที่ GitHub Repo > Settings > Pages > Source เลือก 'GitHub Actions'" -ForegroundColor Green
} else {
  Write-Host "ข้ามการ Push เนื่องจากไม่ได้ระบุลิงก์ Repository" -ForegroundColor Yellow
}

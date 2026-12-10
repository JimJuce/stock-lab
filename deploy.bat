@echo off
REM 一键部署脚本 - Windows 版本
REM 用法: deploy.bat [vercel|netlify|cloudflare|all]

setlocal enabledelayedexpansion

set PROJECT_DIR=%~dp0
cd /d "%PROJECT_DIR%"

set TARGET=%1
if "%TARGET%"=="" set TARGET=all

echo 🚀 StockLab 一键部署
echo ================================
echo 目标平台: %TARGET%
echo.

REM 检查 pnpm
where pnpm >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 缺少 pnpm，请先安装: npm install -g pnpm
    exit /b 1
)

REM 安装依赖
echo 📦 安装依赖...
pnpm install --frozen-lockfile
if %errorlevel% neq 0 (
    echo ❌ 依赖安装失败
    exit /b 1
)

REM 类型检查 + 构建
echo 🔨 类型检查 + 构建...
pnpm run typecheck
if %errorlevel% neq 0 (
    echo ❌ 类型检查失败
    exit /b 1
)

pnpm build
if %errorlevel% neq 0 (
    echo ❌ 构建失败
    exit /b 1
)

echo ✅ 构建完成，输出目录: dist/
echo.

REM 部署函数
:deploy_vercel
where vercel >nul 2>nul
if %errorlevel% neq 0 (
    echo 📥 安装 Vercel CLI...
    pnpm add -g vercel@latest
)
echo 🌐 部署到 Vercel...
vercel --prod --token="%VERCEL_TOKEN%" --scope="%VERCEL_ORG_ID%"
goto :eof

:deploy_netlify
where netlify >nul 2>nul
if %errorlevel% neq 0 (
    echo 📥 安装 Netlify CLI...
    pnpm add -g netlify-cli@latest
)
echo 🌐 部署到 Netlify...
netlify deploy --prod --dir=dist --auth="%NETLIFY_AUTH_TOKEN%" --site="%NETLIFY_SITE_ID%"
goto :eof

:deploy_cloudflare
where wrangler >nul 2>nul
if %errorlevel% neq 0 (
    echo 📥 安装 Wrangler...
    pnpm add -g wrangler@latest
)
echo 🌐 部署到 Cloudflare Pages...
wrangler pages deploy dist --project-name=stock-lab --commit-dirty=true
goto :eof

REM 执行部署
if /i "%TARGET%"=="vercel" (
    call :deploy_vercel
) else if /i "%TARGET%"=="netlify" (
    call :deploy_netlify
) else if /i "%TARGET%"=="cloudflare" (
    call :deploy_cloudflare
) else if /i "%TARGET%"=="all" (
    echo 📋 可用平台: vercel ^| netlify ^| cloudflare
    echo    请指定平台: deploy.bat vercel
) else (
    echo ❌ 未知平台: %TARGET%
    echo 用法: deploy.bat [vercel^|netlify^|cloudflare^|all]
    exit /b 1
)

echo.
echo 🎉 部署完成！
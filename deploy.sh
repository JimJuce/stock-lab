#!/usr/bin/env bash
# 一键部署脚本 - 支持 Vercel / Netlify / Cloudflare Pages
# 用法: ./deploy.sh [vercel|netlify|cloudflare|all]

set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

TARGET="${1:-all}"

echo "🚀 StockLab 一键部署"
echo "================================"
echo "目标平台: $TARGET"
echo ""

# 检查依赖
check_cmd() {
  if ! command -v "$1" &>/dev/null; then
    echo "❌ 缺少 $1，请先安装"
    exit 1
  fi
}

check_cmd pnpm
check_cmd node

# 安装依赖
echo "📦 安装依赖..."
pnpm install --frozen-lockfile

# 类型检查 + 构建
echo "🔨 类型检查 + 构建..."
pnpm run typecheck
pnpm build

echo "✅ 构建完成，输出目录: dist/"
echo ""

# 部署函数
deploy_vercel() {
  if ! command -v vercel &>/dev/null; then
    echo "📥 安装 Vercel CLI..."
    pnpm add -g vercel@latest
  fi
  echo "🌐 部署到 Vercel..."
  vercel --prod --token="$VERCEL_TOKEN" --scope="$VERCEL_ORG_ID"
}

deploy_netlify() {
  if ! command -v netlify &>/dev/null; then
    echo "📥 安装 Netlify CLI..."
    pnpm add -g netlify-cli@latest
  fi
  echo "🌐 部署到 Netlify..."
  netlify deploy --prod --dir=dist --auth="$NETLIFY_AUTH_TOKEN" --site="$NETLIFY_SITE_ID"
}

deploy_cloudflare() {
  if ! command -v wrangler &>/dev/null; then
    echo "📥 安装 Wrangler..."
    pnpm add -g wrangler@latest
  fi
  echo "🌐 部署到 Cloudflare Pages..."
  wrangler pages deploy dist --project-name=stock-lab --commit-dirty=true
}

# 执行部署
case "$TARGET" in
  vercel)
    deploy_vercel
    ;;
  netlify)
    deploy_netlify
    ;;
  cloudflare)
    deploy_cloudflare
    ;;
  all)
    echo "📋 可用平台: vercel | netlify | cloudflare"
    echo "   请指定平台: ./deploy.sh vercel"
    ;;
  *)
    echo "❌ 未知平台: $TARGET"
    echo "用法: ./deploy.sh [vercel|netlify|cloudflare|all]"
    exit 1
    ;;
esac

echo ""
echo "🎉 部署完成！"
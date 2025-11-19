#!/bin/bash
# auto-fix-eslint.sh
# 批量 ESLint 自動修復腳本 / Bulk ESLint Auto-fix Script
# 用於自動修復多個儲存庫中的 ESLint 問題
# Automatically fix ESLint issues in multiple repositories

set -e

echo "🔧 開始 ESLint 自動修復... / Starting ESLint auto-fix..."

# 檢查是否存在 package.json
if [ ! -f "package.json" ]; then
    echo "⚠️  未找到 package.json，跳過此儲存庫 / package.json not found, skipping"
    exit 0
fi

# 安裝依賴（優化：檢查 package-lock.json 是否新於 node_modules）
# Install dependencies (optimized: check if package-lock.json is newer than node_modules)
if [ ! -d "node_modules" ] || [ "package-lock.json" -nt "node_modules" ]; then
    echo "📦 安裝/更新依賴... / Installing/updating dependencies..."
    npm install --silent --prefer-offline --no-audit || {
        echo "⚠️  依賴安裝失敗，嘗試使用 pnpm... / npm install failed, trying pnpm..."
        if command -v pnpm &> /dev/null; then
            pnpm install --silent || true
        fi
    }
else
    echo "✅ 依賴已是最新 / Dependencies are up to date"
fi

# 執行 ESLint 修復
echo "🛠️  執行 ESLint 自動修復..."
if [ -f "eslint.config.mjs" ] || [ -f ".eslintrc.js" ] || [ -f ".eslintrc.json" ]; then
    npx eslint . --fix --ext .js,.jsx,.ts,.tsx || true
else
    echo "⚠️  未找到 ESLint 配置，跳過 ESLint 修復"
fi

# 執行 Prettier 格式化
echo "✨ 執行 Prettier 格式化... / Running Prettier formatting..."
if [ -f ".prettierrc.json" ] || [ -f ".prettierrc.js" ] || [ -f "prettier.config.js" ] || \
   [ -f ".prettierrc.yml" ] || [ -f ".prettierrc.yaml" ] || [ -f ".prettierrc" ] || \
   grep -q "prettier" package.json 2>/dev/null; then
    npx prettier --write "**/*.{js,jsx,ts,tsx,json,css,md}" --ignore-unknown || true
else
    echo "⚠️  未找到 Prettier 配置，跳過格式化 / Prettier config not found, skipping"
fi

# 檢查是否有變更
if git diff --quiet; then
    echo "✅ 無需修復，跳過此儲存庫"
    exit 0
fi

echo "✅ 修復完成"
exit 0

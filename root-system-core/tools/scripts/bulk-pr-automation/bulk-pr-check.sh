#!/bin/bash
# bulk-pr-check.sh
# 批量 PR 狀態檢查腳本 / Bulk PR Status Check Script
# 用於檢查所有開放 PR 的狀態並識別可自動修復的 PR
# Check status of all open PRs and identify auto-fixable ones

set -e

# 可自動修復的關鍵字（可通過環境變數配置）
# Auto-fixable keywords (configurable via environment variable)
AUTO_FIX_KEYWORDS="${PR_AUTO_FIX_KEYWORDS:-lint|format|prettier|eslint|style|whitespace|indentation}"

echo "📊 檢查所有 PR 狀態..."

# 檢查 gh CLI 是否可用
if ! command -v gh &> /dev/null; then
    echo "❌ 未找到 GitHub CLI (gh)，請先安裝"
    echo "   訪問: https://cli.github.com/"
    exit 1
fi

# 創建輸出目錄
mkdir -p /tmp/pr-analysis

# 獲取所有開放的 PR
echo "🔍 獲取所有開放的 PR..."
gh pr list --state open --json number,title,headRefName,statusCheckRollup,mergeable --limit 100 > /tmp/pr-analysis/prs.json

# 檢查是否有 PR
if [ ! -s /tmp/pr-analysis/prs.json ] || [ "$(cat /tmp/pr-analysis/prs.json)" == "[]" ]; then
    echo "✅ 沒有開放的 PR"
    exit 0
fi

echo "📋 找到 $(jq length /tmp/pr-analysis/prs.json) 個開放的 PR"

# 分析 PR 狀態
echo "🔍 分析 PR 狀態..."

# 找出失敗的 PR
jq -r '.[] | select(.statusCheckRollup != null and (.statusCheckRollup | map(select(.state == "FAILURE")) | length > 0)) | "\(.number):\(.title)"' /tmp/pr-analysis/prs.json > /tmp/pr-analysis/failed-prs.txt

if [ -s /tmp/pr-analysis/failed-prs.txt ]; then
    echo "❌ 失敗的 PR 清單："
    cat /tmp/pr-analysis/failed-prs.txt
else
    echo "✅ 沒有失敗的 PR"
    exit 0
fi

# 檢查可自動修復的 PR
echo ""
echo "🔍 檢查可自動修復的錯誤..."
> /tmp/pr-analysis/auto-fixable-prs.txt

while IFS=: read -r pr_number pr_title; do
    pr_num=$(echo "$pr_number" | xargs)
    
    echo "  檢查 PR #${pr_num}..."
    
    # 獲取 PR 檢查詳情
    gh pr checks "$pr_num" --json name,conclusion,detailsUrl > "/tmp/pr-analysis/pr-${pr_num}-checks.json" 2>/dev/null || continue
    
    # 檢查是否為可自動修復的錯誤（使用配置的關鍵字）
    if jq -e ".[] | select(.name | ascii_downcase | test(\"${AUTO_FIX_KEYWORDS}\"))" "/tmp/pr-analysis/pr-${pr_num}-checks.json" > /dev/null 2>&1; then
        echo "    🛠️  PR #${pr_num} 可自動修復"
        echo "$pr_num" >> /tmp/pr-analysis/auto-fixable-prs.txt
    else
        echo "    ⚠️  PR #${pr_num} 需要手動處理"
    fi
done < /tmp/pr-analysis/failed-prs.txt

# 顯示摘要
echo ""
echo "📊 分析摘要："
echo "  總 PR 數: $(jq length /tmp/pr-analysis/prs.json)"
echo "  失敗 PR 數: $(wc -l < /tmp/pr-analysis/failed-prs.txt)"
if [ -s /tmp/pr-analysis/auto-fixable-prs.txt ]; then
    echo "  可自動修復: $(wc -l < /tmp/pr-analysis/auto-fixable-prs.txt)"
    echo ""
    echo "✅ 可自動修復的 PR 已保存到: /tmp/pr-analysis/auto-fixable-prs.txt"
else
    echo "  可自動修復: 0"
fi

echo ""
echo "💡 提示: 使用 bulk-auto-fix.sh 腳本批量修復這些 PR"

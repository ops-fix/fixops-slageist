#!/bin/bash

# 清理已合併到 main 的遠端分支腳本

echo "🔍 檢查已合併到 main 的遠端分支..."

# 取得所有已合併的遠端分支（排除 main 和 HEAD）
merged_branches=$(git branch -r --merged origin/main | grep -v "HEAD\|main" | sed 's/origin\///' | xargs)

if [ -z "$merged_branches" ]; then
    echo "✅ 沒有發現需要清理的已合併分支"
    exit 0
fi

echo "📋 發現以下已合併的分支："
echo "$merged_branches" | tr ' ' '\n'

echo ""
read -p "❓ 是否要刪除這些遠端分支？ (y/N): " confirm

if [[ $confirm =~ ^[Yy]$ ]]; then
    echo "🗑️  開始刪除遠端分支..."
    for branch in $merged_branches; do
        echo "  刪除: origin/$branch"
        git push origin --delete "$branch" 2>/dev/null
        if [ $? -eq 0 ]; then
            echo "    ✅ 成功"
        else
            echo "    ⚠️  失敗或已刪除"
        fi
    done
    
    echo ""
    echo "🧹 清理本地遠端追蹤分支..."
    git remote prune origin
    
    echo ""
    echo "✅ 清理完成！"
else
    echo "❌ 取消操作"
    exit 0
fi

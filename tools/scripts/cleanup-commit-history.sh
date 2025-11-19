#!/bin/bash

# 清理 Git 提交歷史中的噪音提交
# 警告：這會重寫歷史！只在確認所有重要工作已備份後使用

echo "⚠️  警告：此操作將重寫 Git 歷史！"
echo ""
echo "📊 統計資訊："
echo "  - 總提交數: $(git rev-list --count HEAD)"
echo "  - 自動更新提交: $(git log --oneline | grep -E '📚 Auto-update|📝 Auto-update' | wc -l)"
echo ""

# 找出第一個有意義的提交（非自動更新的提交）
echo "🔍 分析提交歷史..."
meaningful_commits=$(git log --oneline -50 | grep -v -E '📚 Auto-update|📝 Auto-update' | head -10)
echo ""
echo "最近的有意義提交："
echo "$meaningful_commits"
echo ""

read -p "❓ 是否要使用互動式 rebase 清理最近 50 個提交？ (y/N): " confirm

if [[ $confirm =~ ^[Yy]$ ]]; then
    echo ""
    echo "📝 提示："
    echo "  - 在編輯器中，將要刪除的提交標記為 'drop' 或 'd'"
    echo "  - 將要保留的提交標記為 'pick' 或 'p'"
    echo "  - 將要合併的提交標記為 'squash' 或 's'"
    echo "  - 保存並關閉編輯器以應用更改"
    echo ""
    read -p "按 Enter 繼續..."
    
    # 使用互動式 rebase
    git rebase -i HEAD~50
    
    echo ""
    echo "✅ Rebase 完成！"
    echo ""
    echo "⚠️  注意：歷史已被重寫。若要推送到遠端，需使用："
    echo "   git push --force-with-lease origin main"
else
    echo "❌ 取消操作"
    exit 0
fi

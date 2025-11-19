#!/bin/bash

# 建立一個乾淨的分支，過濾掉自動更新提交

echo "🧹 建立乾淨的 Git 歷史"
echo ""

# 備份當前分支
current_branch=$(git branch --show-current)
backup_branch="${current_branch}-backup-$(date +%Y%m%d-%H%M%S)"

echo "📦 備份當前分支到: $backup_branch"
git branch "$backup_branch"

echo ""
echo "選擇清理方式："
echo "1) 建立新的乾淨分支（保留原始歷史）"
echo "2) 使用 filter-branch 移除自動更新提交（重寫歷史）"
echo "3) 壓縮最近的自動更新提交為一個"
echo "4) 僅列出噪音提交，不做更改"
echo ""
read -p "請選擇 (1-4): " choice

case $choice in
    1)
        echo ""
        echo "🌿 建立新的乾淨分支..."
        clean_branch="main-clean-$(date +%Y%m%d)"
        
        # 找出最近一個非自動更新的提交
        last_meaningful=$(git log --oneline | grep -v -E '📚 Auto-update|📝 Auto-update' | head -1 | awk '{print $1}')
        
        echo "  最後一個有意義的提交: $last_meaningful"
        git checkout -b "$clean_branch" "$last_meaningful"
        
        echo ""
        echo "✅ 已建立乾淨分支: $clean_branch"
        echo "   原始分支: $current_branch"
        echo "   備份分支: $backup_branch"
        ;;
        
    2)
        echo ""
        echo "⚠️  這將重寫整個 Git 歷史！"
        read -p "確認繼續？ (yes/NO): " confirm
        
        if [[ "$confirm" == "yes" ]]; then
            echo "🔄 使用 filter-branch 移除自動更新提交..."
            git filter-branch --commit-filter '
                if git log -1 --pretty=%B $GIT_COMMIT | grep -qE "📚 Auto-update|📝 Auto-update"; then
                    skip_commit "$@"
                else
                    git commit-tree "$@"
                fi
            ' HEAD~50..HEAD
            
            echo ""
            echo "✅ 完成！已移除自動更新提交"
            echo "⚠️  使用 'git push --force-with-lease' 推送更改"
        else
            echo "❌ 取消操作"
        fi
        ;;
        
    3)
        echo ""
        echo "📦 壓縮最近的自動更新提交..."
        
        # 找出最近的非自動更新提交
        commits_to_squash=$(git log --oneline -20 | grep -E '📚 Auto-update|📝 Auto-update' | wc -l)
        
        echo "  發現 $commits_to_squash 個自動更新提交"
        
        if [ "$commits_to_squash" -gt 0 ]; then
            git reset --soft HEAD~"$commits_to_squash"
            git commit -m "chore: consolidate automatic KB updates"
            
            echo "✅ 已將 $commits_to_squash 個提交壓縮為一個"
        else
            echo "ℹ️  沒有找到需要壓縮的提交"
        fi
        ;;
        
    4)
        echo ""
        echo "📋 噪音提交列表："
        echo ""
        git log --oneline --all | grep -E '📚 Auto-update|📝 Auto-update' | head -20
        echo ""
        echo "總計: $(git log --oneline --all | grep -E '📚 Auto-update|📝 Auto-update' | wc -l) 個自動更新提交"
        ;;
        
    *)
        echo "❌ 無效的選擇"
        exit 1
        ;;
esac

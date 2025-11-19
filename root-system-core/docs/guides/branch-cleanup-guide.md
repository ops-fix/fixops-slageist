# 分支清理指南 (Branch Cleanup Guide)

## 問題概述

CI系統出現毀滅性混亂，部分原因是存在多個分支。本指南將幫助您清理所有不必要的分支。

## 快速清理步驟

### 方法一：使用清理腳本（推薦）

1. **合併此PR到main分支**
2. **切換到main分支並執行清理腳本：**

```bash
git checkout main
git pull origin main
chmod +x scripts/cleanup-branches.sh
./scripts/cleanup-branches.sh
```

### 方法二：使用GitHub網頁界面

1. 訪問：https://github.com/root-gov-dev/regulatory-agency-proxy/branches
2. 點擊每個分支旁邊的刪除圖標（垃圾桶）
3. 確認刪除

### 方法三：手動使用Git命令

```bash
# 切換到main分支
git checkout main
git pull origin main

# 刪除所有其他分支
git branch -D auto-compliance-fixes
git branch -D claude/architect-continue-development-011CUmLVaAuQxH8kRXpEyB8a
git branch -D copilot/create-regulatory-agency-proxy
git branch -D copilot/delete-all-branches
git branch -D copilot/extract-architect-spark-prototype
git branch -D copilot/fix-237707864-1087765734-2e1f3824-0d04-4f88-901e-23468483b49c
git branch -D copilot/fix-237707864-1087765734-77b10498-93c1-489b-9acb-7e2a4c114e82
git branch -D copilot/fix-237707864-1087765734-f2a41764-154e-4825-ad44-0dc7950bb6ef
git branch -D copilot/fix-237707864-1087765734-f96f5240-3053-49eb-a2e7-087872c594e9

# 刪除遠程分支
git push origin --delete auto-compliance-fixes
git push origin --delete claude/architect-continue-development-011CUmLVaAuQxH8kRXpEyB8a
git push origin --delete copilot/create-regulatory-agency-proxy
git push origin --delete copilot/delete-all-branches
git push origin --delete copilot/extract-architect-spark-prototype
git push origin --delete copilot/fix-237707864-1087765734-2e1f3824-0d04-4f88-901e-23468483b49c
git push origin --delete copilot/fix-237707864-1087765734-77b10498-93c1-489b-9acb-7e2a4c114e82
git push origin --delete copilot/fix-237707864-1087765734-f2a41764-154e-4825-ad44-0dc7950bb6ef
git push origin --delete copilot/fix-237707864-1087765734-f96f5240-3053-49eb-a2e7-087872c594e9

# 清理追蹤分支
git fetch --prune
git remote prune origin
```

## 需要刪除的分支清單

1. `auto-compliance-fixes`
2. `claude/architect-continue-development-011CUmLVaAuQxH8kRXpEyB8a`
3. `copilot/create-regulatory-agency-proxy`
4. `copilot/delete-all-branches` (此PR分支)
5. `copilot/extract-architect-spark-prototype`
6. `copilot/fix-237707864-1087765734-2e1f3824-0d04-4f88-901e-23468483b49c`
7. `copilot/fix-237707864-1087765734-77b10498-93c1-489b-9acb-7e2a4c114e82`
8. `copilot/fix-237707864-1087765734-f2a41764-154e-4825-ad44-0dc7950bb6ef`
9. `copilot/fix-237707864-1087765734-f96f5240-3053-49eb-a2e7-087872c594e9`

**保留的分支：** 僅保留 `main` 分支

## 清理後的下一步

### 1. 驗證清理結果

```bash
git branch -a
```

應該只顯示 `main` 分支

### 2. 處理CI/CD工作流程

- 檢查 `.github/workflows/` 目錄中的工作流程配置
- 移除對已刪除分支的引用（特別是 `develop` 分支）
- 更新工作流程觸發器，僅針對 `main` 分支

### 3. 測試CI管道

- 創建一個測試PR
- 驗證所有工作流程正確運行
- 檢查是否有任何遺漏或損壞的工作流程

## 相關文件

- **英文詳細指南：** `BRANCH_CLEANUP_GUIDE.md`
- **CI清理計劃：** `CI_CLEANUP_PLAN.md`
- **清理腳本：** `scripts/cleanup-branches.sh`

## 重要提醒

⚠️ **在刪除分支之前：**

- 確保已將所有必要的更改合併到main分支
- 檢查是否有來自這些分支的開放PR
- 與可能在本地檢出這些分支的團隊成員協調
- 所有列出的分支都未受保護，可以安全刪除

## 支援

如果遇到問題，請查看 `CI_CLEANUP_PLAN.md` 了解詳細的故障排除步驟。

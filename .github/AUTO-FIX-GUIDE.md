# 🤖 Auto-Fix Check Failures - 使用指南

## 概述

這個自動修復系統提供 **L5 自主自愈** 能力，能夠主動監控、檢測並自動修復 GitHub Actions 工作流程中的失敗檢查。

## 核心組件

### 1. auto-fix-checks.yml

**L5 自主自愈工作流程**

自動檢測並修復失敗的檢查，創建修復 PR。

**觸發方式：**

- ✅ 任何工作流完成時自動觸發
- ✅ 每 2 小時定期檢查
- ✅ 手動觸發

### 2. automation-monitor.yml

**自動化監控與健康檢查**

定期監控系統健康狀態，檢測 main 分支的失敗檢查。

**觸發方式：**

- ✅ 每 6 小時定期檢查
- ✅ 手動觸發

## 如何使用

### 自動模式（推薦）

系統會自動運行，無需人工干預：

1. **持續監控**: automation-monitor.yml 每 6 小時檢查系統健康
2. **檢測失敗**: 發現 main 分支有失敗檢查時自動觸發 auto-fix
3. **應用修復**: auto-fix-checks.yml 自動修復常見問題
4. **創建 PR**: 自動創建帶詳細信息的 Pull Request
5. **人工審查**: 團隊成員審查並合併 PR

### 手動觸發

#### 方式 1: GitHub Actions UI

1. 進入 **Actions** 頁面
2. 選擇 **🤖 Auto-Fix Check Failures** 工作流程
3. 點擊 **Run workflow**
4. 選擇分支（默認：main）
5. 點擊 **Run workflow** 確認

#### 方式 2: GitHub CLI

```bash
# 檢查並修復 main 分支
gh workflow run auto-fix-checks.yml -f branch=main

# 強制修復（即使無失敗）
gh workflow run auto-fix-checks.yml -f branch=main -f force-fix=true

# 檢查特定分支
gh workflow run auto-fix-checks.yml -f branch=develop
```

#### 方式 3: API 調用

```bash
curl -X POST \
  -H "Accept: application/vnd.github+json" \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  https://api.github.com/repos/root-gov-dev/ops-core-root-system/actions/workflows/auto-fix-checks.yml/dispatches \
  -d '{"ref":"main","inputs":{"branch":"main","force-fix":"false"}}'
```

## 自動修復能力

| 失敗類型           | 自動修復動作                  | 成功率 |
| ------------------ | ----------------------------- | ------ |
| ✅ ESLint 錯誤     | 運行 `npm run lint -- --fix`  | 高     |
| ✅ Prettier 格式   | 運行 `npx prettier --write .` | 高     |
| ✅ 依賴問題        | 運行 `npm ci` 重新安裝        | 中     |
| ⚠️ TypeScript 錯誤 | 檢測並標記（需人工審查）      | 低     |
| ⚠️ 測試失敗        | 檢測並標記（需人工審查）      | 低     |

## 工作流程

```
┌─────────────────────────────────────────┐
│  1. 觸發器                               │
│  • 工作流完成                            │
│  • 定期檢查 (每 2 小時)                  │
│  • 手動觸發                              │
└───────────────┬─────────────────────────┘
                ↓
┌─────────────────────────────────────────┐
│  2. 檢測失敗                             │
│  • 獲取 commit 的所有 check runs         │
│  • 篩選失敗的檢查                        │
│  • 收集失敗信息                          │
└───────────────┬─────────────────────────┘
                ↓
┌─────────────────────────────────────────┐
│  3. 分析並修復                           │
│  • 創建修復分支                          │
│  • 根據失敗類型應用修復                   │
│  • 提交變更                              │
└───────────────┬─────────────────────────┘
                ↓
┌─────────────────────────────────────────┐
│  4. 創建 Pull Request                    │
│  • 生成 PR 描述                          │
│  • 添加標籤 (auto-fix, bot)              │
│  • 附加失敗詳情                          │
└───────────────┬─────────────────────────┘
                ↓
┌─────────────────────────────────────────┐
│  5. 生成報告                             │
│  • 修復摘要                              │
│  • 執行狀態                              │
│  • PR 鏈接                               │
└─────────────────────────────────────────┘
```

## 生成的 Pull Request

### PR 特徵

- **標題**: 🤖 Auto-fix: Resolve N check failure(s) on [branch]
- **標籤**:
  - `auto-fix` - 自動修復標識
  - `bot` - 機器人生成
  - `automated-pr` - 自動化 PR

### PR 內容包含

1. **失敗摘要**: 顯示失敗檢查數量、目標分支、提交 SHA
2. **應用的修復**: 列出實際應用的修復動作
3. **驗證結果**: 說明已驗證的修復
4. **下一步建議**: 引導審查者如何處理 PR
5. **詳細失敗信息**: 表格形式展示所有失敗檢查

## 監控和報告

### GitHub Actions Summary

每次運行都會生成詳細的摘要報告：

- ✅ 檢測結果（失敗數量、分支、SHA）
- ✅ 修復結果（應用的修復、修復分支）
- ✅ PR 結果（PR 號碼、鏈接）
- ✅ 整體狀態（成功/失敗/跳過）

### 查看報告

1. 進入 **Actions** 頁面
2. 選擇相關工作流運行
3. 查看 **Summary** 標籤頁
4. 查看各個 job 的詳細日誌

## 最佳實踐

### ✅ 推薦做法

1. **定期檢查**: 讓 automation-monitor 每 6 小時自動運行
2. **及時審查**: 收到自動 PR 後盡快審查
3. **反饋改進**: 對無法自動修復的問題提供反饋
4. **保持更新**: 定期更新修復規則和策略

### ⚠️ 注意事項

1. **人工審查必需**: 即使是自動修復，也需要人工審查 PR
2. **測試驗證**: 合併前確保所有檢查通過
3. **複雜問題**: 對於 TypeScript 錯誤和測試失敗，需要人工介入
4. **避免循環**: 如果修復導致新的失敗，需要手動處理

## 故障排查

### 問題 1: 工作流程沒有觸發

**可能原因:**

- 沒有檢測到失敗
- 觸發條件未滿足

**解決方案:**

```bash
# 手動觸發檢查
gh workflow run auto-fix-checks.yml -f branch=main -f force-fix=true
```

### 問題 2: 修復未應用

**可能原因:**

- 依賴安裝失敗
- 修復工具不可用

**解決方案:**

1. 檢查工作流程日誌
2. 驗證 npm scripts 是否正確
3. 確認 package.json 配置

### 問題 3: PR 創建失敗

**可能原因:**

- 權限不足
- 分支衝突

**解決方案:**

1. 檢查工作流程權限設置
2. 確認 GITHUB_TOKEN 有足夠權限
3. 檢查分支保護規則

## 配置選項

### auto-fix-checks.yml 輸入參數

| 參數        | 類型    | 默認值 | 說明                   |
| ----------- | ------- | ------ | ---------------------- |
| `branch`    | string  | main   | 要檢查和修復的分支     |
| `force-fix` | boolean | false  | 強制修復（即使無失敗） |

### automation-monitor.yml 輸入參數

| 參數     | 類型   | 默認值 | 說明                         |
| -------- | ------ | ------ | ---------------------------- |
| `action` | choice | check  | 監控動作 (check/heal/report) |

## 權限要求

工作流程需要以下權限：

```yaml
permissions:
  contents: write # 創建分支和提交
  pull-requests: write # 創建 PR 和添加標籤
  actions: write # 觸發其他工作流程
  checks: read # 讀取檢查狀態
  issues: write # 添加評論
```

## 與其他工作流程的集成

### ci-core-unified.yml

- 失敗時自動觸發 auto-fix-checks
- AI 失敗分析提供修復建議

### automation-monitor.yml

- 檢測到 main 分支失敗時觸發 auto-fix
- 每 6 小時定期健康檢查

### governance-unified.yml

- 治理檢查失敗可能觸發修復
- 策略違規需要人工審查

## 進階使用

### 擴展修復規則

修改 `auto-fix-checks.yml` 中的修復邏輯：

```bash
case "$CHECK_NAME" in
  *"Your-Check-Name"*)
    echo "  🔧 Applying custom fix..."
    # 添加你的修復命令
    ;;
esac
```

### 自定義 PR 模板

修改 `create-pr` job 中的 PR body 內容。

### 集成外部工具

在 `analyze-and-fix` job 中添加外部工具調用。

## 參考資源

- [GitHub Actions 文檔](https://docs.github.com/actions)
- [GitHub Script Action](https://github.com/actions/github-script)
- [KB.md - 知識庫](.github/KB.md)
- [WORKFLOW_REDESIGN_COMPLETE.md](.github/WORKFLOW_REDESIGN_COMPLETE.md)

## 支持

遇到問題？

1. 查看工作流程日誌
2. 檢查 GitHub Actions Summary
3. 提交 Issue 報告問題
4. 聯繫團隊尋求幫助

---

**最後更新**: 2025-11-09
**版本**: 1.0
**維護者**: GitHub Copilot + AI Governance Engine

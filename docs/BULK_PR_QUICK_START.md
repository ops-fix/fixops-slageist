# 批量 PR 自動化 - 快速開始指南

## 立即開始使用

### 方法 1: GitHub Actions (推薦)

最簡單的使用方式是通過 GitHub Actions：

1. 進入您的儲存庫
2. 點擊 **Actions** 標籤
3. 選擇 **Bulk PR Automation - 批量 PR 自動化處理**
4. 點擊 **Run workflow**
5. 選擇執行模式：
   - `classify` - 僅分類 PR（安全，推薦首次使用）
   - `auto-fix` - 分類並自動修復
   - `full` - 完整處理流程
6. 設置最大處理 PR 數（建議從 5-10 個開始）
7. 點擊 **Run workflow** 開始執行

### 方法 2: 本地命令列

如果您想在本地運行：

```bash
# 1. 確保已安裝必要工具
gh --version  # GitHub CLI
python3 --version  # Python 3
jq --version  # JSON 處理器

# 2. 認證 GitHub CLI
gh auth login

# 3. 運行 PR 分類
cd /path/to/regulatory-agency-proxy
python3 tools/scripts/bulk-pr-automation/pr-classifier.py

# 4. 查看結果
cat /tmp/pr-analysis/pr-classification.json | jq '.'

# 5. 如果有可修復的 PR，執行自動修復
bash tools/scripts/bulk-pr-automation/bulk-auto-fix.sh
```

## 工具說明

### 🔍 PR 分類器 (pr-classifier.py)

**功能**: 智能分類所有開放的 PR

**分類結果**:
- `auto_fixable` - 可自動修復（Lint/Format 問題）
- `needs_review` - 需要人工審查
- `has_conflicts` - 有合併衝突
- `ready_to_merge` - 準備合併

**輸出**:
- `/tmp/pr-analysis/pr-classification.json` - 完整分類結果
- `/tmp/pr-analysis/auto-fixable-prs.txt` - 可自動修復的 PR 列表

### 🔧 批量自動修復 (bulk-auto-fix.sh)

**功能**: 批量修復可修復的 PR

**執行內容**:
1. 檢出每個 PR 分支
2. 運行 ESLint 自動修復
3. 運行 Prettier 格式化
4. 提交變更
5. 推送到遠程
6. 添加 PR 評論

### 📊 批量 PR 檢查 (bulk-pr-check.sh)

**功能**: 使用 GitHub CLI 檢查所有 PR 狀態

**輸出**:
- 失敗的 PR 列表
- 可自動修復的 PR 列表
- 詳細的檢查結果

## 典型工作流程

### 場景 1: 每日維護（推薦）

```bash
# 每天運行一次，防止 PR 積壓
# 通過 GitHub Actions 定時執行（已配置為每天凌晨 2 點）
# 無需手動操作
```

### 場景 2: 一次性批量處理

```bash
# Step 1: 分析現狀
python3 tools/scripts/bulk-pr-automation/pr-classifier.py

# Step 2: 查看分類
jq '.auto_fixable | length' /tmp/pr-analysis/pr-classification.json
# 輸出: 15（假設有 15 個可修復的 PR）

# Step 3: 分批處理（建議）
head -n 5 /tmp/pr-analysis/auto-fixable-prs.txt > /tmp/limited.txt
mv /tmp/limited.txt /tmp/pr-analysis/auto-fixable-prs.txt

# Step 4: 執行修復
bash tools/scripts/bulk-pr-automation/bulk-auto-fix.sh

# Step 5: 觀察結果，然後處理下一批
```

### 場景 3: 持續監控

```bash
# 設置每週報告
# 在 GitHub Actions 中已配置，會自動創建 Issue 報告
```

## 安全檢查清單

在首次使用前，請確認：

- [ ] 已在測試環境驗證工具
- [ ] 了解工具會自動提交和推送代碼
- [ ] 設置了適當的標籤（`auto-fix`, `automated`）
- [ ] 團隊成員知曉自動化工具的使用
- [ ] 有辦法回滾不當的自動修復
- [ ] 設置了合理的處理數量限制

## 限制和注意事項

### ✅ 工具可以做什麼

- 自動修復 ESLint 可修復的問題
- 自動格式化代碼（Prettier）
- 智能分類 PR
- 生成詳細報告

### ❌ 工具不能做什麼

- 解決複雜的合併衝突（僅簡單衝突）
- 修復邏輯錯誤
- 理解業務需求
- 替代人工代碼審查

### ⚠️ 需要注意

- 自動修復可能改變代碼行為（雖然很少見）
- 建議從小批量開始（5-10 個 PR）
- 定期檢查自動修復的質量
- 保持團隊溝通

## 故障排除

### 問題: 找不到 gh 命令

```bash
# macOS
brew install gh

# Ubuntu/Debian  
sudo apt install gh

# 認證
gh auth login
```

### 問題: Python 腳本失敗

```bash
# 檢查 Python 版本（需要 3.6+）
python3 --version

# 測試腳本
python3 -m py_compile tools/scripts/bulk-pr-automation/pr-classifier.py
```

### 問題: 權限被拒絕

```bash
# 確保腳本可執行
chmod +x tools/scripts/bulk-pr-automation/*.sh

# 檢查 GitHub Token 權限
gh auth status
```

## 獲取幫助

- 📖 完整文檔: [docs/BULK_PR_AUTOMATION_GUIDE.md](./BULK_PR_AUTOMATION_GUIDE.md)
- 🔧 工具文檔: [tools/scripts/bulk-pr-automation/README.md](../tools/scripts/bulk-pr-automation/README.md)
- 🐛 報告問題: [GitHub Issues](https://github.com/root-gov-dev/regulatory-agency-proxy/issues)

## 下一步

1. ✅ 試運行分類器（不會修改任何內容）
2. ✅ 查看分類結果
3. ✅ 從小批量開始自動修復（5 個 PR）
4. ✅ 觀察結果並調整
5. ✅ 逐步擴大處理範圍
6. ✅ 設置定期自動執行

---

## Stage 2: 進階自動修復功能 🚀

Stage 2 提供更強大的自動修復能力，包含智能錯誤檢測、依賴更新、TypeScript 修復等。

### 方法 3: 使用進階自動修復腳本

適合需要更深入修復的場景：

```bash
# 1. 使用進階自動修復處理特定 PR
bash tools/scripts/bulk-pr-automation/advanced-auto-fix.sh <PR_NUMBER>

# 2. 批量處理多個 PR
for pr in $(cat /tmp/pr-analysis/auto-fixable-prs.txt | head -5); do
  echo "處理 PR #$pr"
  bash tools/scripts/bulk-pr-automation/advanced-auto-fix.sh $pr
done
```

**進階修復包含的階段：**
1. 🔧 基本程式碼修復（ESLint + Prettier）
2. 📦 自動更新依賴（安全的次版本更新）
3. 🔍 TypeScript 類型錯誤檢測
4. 🧪 測試檔案修復（移除 .only 標記）
5. 🧹 清理暫存檔案
6. ✅ 檢查和報告結果

### 方法 4: 使用錯誤模式修復器

針對特定錯誤模式進行批量修復：

```bash
# 1. 分析錯誤模式（模擬運行）
python3 tools/scripts/bulk-pr-automation/error-pattern-fixer.py --dry-run

# 2. 應用修復
python3 tools/scripts/bulk-pr-automation/error-pattern-fixer.py

# 3. 指定檔案類型
python3 tools/scripts/bulk-pr-automation/error-pattern-fixer.py --extensions .ts .tsx .js .jsx
```

**可修復的錯誤模式：**
- ❌ console 語句 → ✅ 添加 eslint-disable 註解
- ❌ var 聲明 → ✅ 改為 let/const
- ❌ 行尾空白 → ✅ 自動移除
- ❌ 多餘空行 → ✅ 規範化
- ❌ 重複導入 → ✅ 合併或移除

### 方法 5: GitHub Copilot Autofix 工作流程

自動化 AI 驅動的修復，無需手動介入：

1. **自動觸發**: 
   - PR 開啟或更新時自動運行
   - 自動檢測並修復程式碼問題
   - 自動提交並添加評論

2. **手動觸發**:
   ```bash
   # 使用 GitHub CLI 觸發
   gh workflow run copilot-autofix.yml
   
   # 指定特定 PR
   gh workflow run copilot-autofix.yml -f pr_number=123
   ```

3. **在 GitHub Actions 頁面**:
   - 進入 Actions 標籤
   - 選擇 "Copilot Auto Fix"
   - 點擊 "Run workflow"

## Stage 2 典型工作流程

### 場景 4: 深度修復積壓 PR

適用於長期積壓的 PR，需要更全面的修復：

```bash
# Step 1: 分析 PR
python3 tools/scripts/bulk-pr-automation/pr-classifier.py

# Step 2: 查看可修復的 PR
cat /tmp/pr-analysis/auto-fixable-prs.txt

# Step 3: 使用進階修復（限制數量）
for pr in $(cat /tmp/pr-analysis/auto-fixable-prs.txt | head -3); do
  echo "🔧 深度修復 PR #$pr"
  bash tools/scripts/bulk-pr-automation/advanced-auto-fix.sh $pr
  
  # 等待並檢查結果
  sleep 5
  gh pr view $pr --json statusCheckRollup
done

# Step 4: 檢查修復效果
gh pr list --state open --json number,title,statusCheckRollup
```

### 場景 5: 程式碼品質提升

批量提升整個儲存庫的程式碼品質：

```bash
# Step 1: 運行錯誤模式修復器
python3 tools/scripts/bulk-pr-automation/error-pattern-fixer.py

# Step 2: 檢查變更
git status
git diff --stat

# Step 3: 創建改進 PR
git checkout -b chore/code-quality-improvements
git add .
git commit -m "🤖 自動修復: 程式碼品質改進

- 修復常見錯誤模式
- 統一程式碼風格
- 移除冗餘代碼

由錯誤模式修復器自動生成"

# Step 4: 推送並創建 PR
git push origin chore/code-quality-improvements
gh pr create --title "🤖 自動修復: 程式碼品質改進" \
  --body "此 PR 由自動化工具生成，包含批量程式碼品質改進。" \
  --label "automated,code-quality"
```

### 場景 6: CI/CD 集成自動修復

完全自動化的修復流程：

1. **配置已完成**: 
   - `copilot-autofix.yml` 已部署
   - `bulk-pr-automation.yml` 已配置

2. **自動運行**:
   - PR 開啟/更新 → Copilot Autofix 自動修復
   - 每天凌晨 2 點 → 批量 PR 自動化處理
   - 檢測到新問題 → 自動分類和修復

3. **監控**:
   ```bash
   # 查看最近的工作流程運行
   gh run list --workflow=copilot-autofix.yml --limit 5
   
   # 查看詳細日誌
   gh run view <RUN_ID> --log
   ```

## Stage 2 工具對比

| 工具 | 適用場景 | 優點 | 限制 |
|------|---------|------|------|
| **進階自動修復** | 複雜修復需求 | 多階段處理，全面 | 需要更多時間 |
| **錯誤模式修復器** | 特定模式修復 | 快速、精準 | 僅處理已知模式 |
| **Copilot Autofix** | 自動化 CI | 完全自動化 | 需要 GitHub Actions |
| **基本自動修復** | 簡單修復 | 快速、簡單 | 功能較基礎 |

## Stage 2 安全檢查清單

在使用 Stage 2 工具前，請確認：

- [ ] 已測試進階修復腳本的效果
- [ ] 了解依賴更新的影響
- [ ] 配置適當的錯誤模式規則
- [ ] Copilot Autofix 工作流程權限正確
- [ ] 設置了修復結果的監控機制
- [ ] 團隊知曉 Stage 2 工具的使用
- [ ] 準備好回滾策略

## Stage 2 最佳實踐 💡

### 1. 漸進式部署

```bash
# 階段 1: 測試單個 PR
bash tools/scripts/bulk-pr-automation/advanced-auto-fix.sh 123

# 階段 2: 小批量測試（3-5 個 PR）
for pr in 123 124 125; do
  bash tools/scripts/bulk-pr-automation/advanced-auto-fix.sh $pr
done

# 階段 3: 批量處理
# 使用 GitHub Actions 定時執行
```

### 2. 監控和調整

```bash
# 查看工作流程執行狀態
gh run list --workflow=copilot-autofix.yml

# 查看修復統計
python3 tools/scripts/bulk-pr-automation/error-pattern-fixer.py --dry-run

# 生成報告
gh pr list --state open --json number,title,statusCheckRollup --jq '.[] | select(.statusCheckRollup[].state == "SUCCESS")'
```

### 3. 自定義配置

```bash
# 複製並自定義配置
cp auto-fix-config.js my-custom-config.js

# 編輯配置以符合專案需求
vi my-custom-config.js

# 使用自定義配置
bash tools/scripts/bulk-pr-automation/advanced-auto-fix.sh 123 --config my-custom-config.js
```

## Stage 2 故障排除

### 問題: 進階修復腳本失敗

```bash
# 檢查腳本權限
ls -la tools/scripts/bulk-pr-automation/advanced-auto-fix.sh

# 添加執行權限
chmod +x tools/scripts/bulk-pr-automation/advanced-auto-fix.sh

# 查看詳細日誌
bash -x tools/scripts/bulk-pr-automation/advanced-auto-fix.sh 123 2>&1 | tee /tmp/debug.log
```

### 問題: 錯誤模式修復器無法運行

```bash
# 檢查 Python 版本（需要 3.7+）
python3 --version

# 測試腳本語法
python3 -m py_compile tools/scripts/bulk-pr-automation/error-pattern-fixer.py

# 查看幫助
python3 tools/scripts/bulk-pr-automation/error-pattern-fixer.py --help
```

### 問題: Copilot Autofix 工作流程失敗

```bash
# 查看工作流程狀態
gh run list --workflow=copilot-autofix.yml

# 查看失敗的運行日誌
gh run view <RUN_ID> --log-failed

# 檢查工作流程配置
cat .github/workflows/copilot-autofix.yml
```

## 獲取 Stage 2 幫助

- 📖 Stage 2 完整文檔: [tools/scripts/bulk-pr-automation/README.md](../tools/scripts/bulk-pr-automation/README.md#stage-2-進階自動修復機制)
- 🔧 配置文檔: 查看 `auto-fix-config.js` 中的註釋
- 🐛 報告問題: [GitHub Issues](https://github.com/root-gov-dev/regulatory-agency-proxy/issues)
- 💬 討論: [GitHub Discussions](https://github.com/root-gov-dev/regulatory-agency-proxy/discussions)

## Stage 2 下一步

1. ✅ 閱讀 Stage 2 工具文檔
2. ✅ 在測試分支試用進階修復
3. ✅ 配置 Copilot Autofix 工作流程
4. ✅ 運行錯誤模式修復器（dry-run）
5. ✅ 逐步應用到生產環境
6. ✅ 監控和優化修復規則

---

**提示**: Stage 1 提供基礎修復，Stage 2 提供進階能力。根據需求選擇合適的工具。從 Stage 1 開始，熟悉後再使用 Stage 2 功能。

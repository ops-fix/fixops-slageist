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

**提示**: 從分類開始，熟悉工具後再使用自動修復功能。

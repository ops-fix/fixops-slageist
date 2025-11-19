# GitHub 大量 PR 積壓自動化處理指南

## 目錄

- [概述](#概述)
- [現況分析與解決策略](#現況分析與解決策略)
- [工具架構](#工具架構)
- [快速開始](#快速開始)
- [詳細使用說明](#詳細使用說明)
- [最佳實踐](#最佳實踐)
- [故障排除](#故障排除)

## 概述

本指南介紹如何使用批量 PR 自動化工具系統性地解決大量 Pull Request 積壓問題。通過自動化檢測、分類和修復，大幅提升開發團隊的整體效率。

### 核心能力

- ✅ **智能分類**: 自動將 PR 分類為可自動修復、需要審查、有衝突、準備合併四種狀態
- ✅ **批量修復**: 自動修復 ESLint、Prettier 等常見程式碼問題
- ✅ **並行處理**: 支援批量處理多個 PR，提高處理效率
- ✅ **完整追蹤**: 生成詳細報告，追蹤每個 PR 的處理狀態
- ✅ **GitHub 整合**: 與 GitHub Actions 無縫整合，自動化運行

## 現況分析與解決策略

### 積壓 PR 問題分析

當專案發展到一定規模時，經常會面臨大量 PR 積壓的困境。這些積壓通常源於：

#### 常見積壓原因

- **驗證機制過於嚴格**: 雖然品質控制重要，但過度複雜的檢查流程會造成瓶頸
- **人工審查速度跟不上開發速度**: 團隊成員無法及時處理所有 PR 審查
- **自動化工具限制**: 現有 CI/CD 無法自動修復簡單的格式或語法錯誤
- **衝突累積**: 長時間未合併導致分支間產生大量衝突
- **技術債務**: 歷史遺留的程式碼品質問題在新 PR 中反覆出現

### 批量處理策略

面對大量積壓 PR，我們採用分層處理策略：

#### 第一層：自動化快速修復

- 利用工具自動修復格式錯誤（ESLint、Prettier）
- 自動解決簡單的程式碼品質問題
- 批量更新依賴版本和配置檔案

#### 第二層：智能分類與優先級

- 依據 PR 內容、影響範圍、緊急程度自動分類
- 建立優先級評分系統
- 識別可以批量處理的相似 PR

#### 第三層：批量合併策略

- 設置自動合併條件
- 利用 Merge Queue 管理大量合併請求
- 建立衝突自動解決機制

## 工具架構

### 系統組件

```
┌─────────────────────────────────────────────────────────┐
│                    批量 PR 自動化系統                      │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │  PR 分類器   │  │  自動修復器   │  │  報告生成器   │ │
│  │              │  │              │  │              │ │
│  │ - 智能分類   │  │ - ESLint修復 │  │ - 詳細報告   │ │
│  │ - 狀態檢測   │  │ - 格式化     │  │ - Issue創建  │ │
│  │ - 優先級     │  │ - 依賴更新   │  │ - 統計分析   │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │          GitHub Actions 工作流程整合             │   │
│  │  - 定時執行                                      │   │
│  │  - 手動觸發                                      │   │
│  │  - 與現有 CI/CD 整合                            │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 核心工具

1. **Multi-gitter 配置** (`.github/multi-gitter-config.yaml`)
   - 批量更新多個儲存庫
   - 統一配置管理
   - 並行處理支援

2. **PR 分類器** (`tools/scripts/bulk-pr-automation/pr-classifier.py`)
   - Python 實現的智能分類工具
   - 四類分類：可修復、需審查、有衝突、準備合併
   - JSON 格式輸出

3. **ESLint 自動修復** (`tools/scripts/bulk-pr-automation/auto-fix-eslint.sh`)
   - 自動修復 ESLint 問題
   - Prettier 格式化
   - 依賴安裝管理

4. **批量 PR 檢查** (`tools/scripts/bulk-pr-automation/bulk-pr-check.sh`)
   - 使用 GitHub CLI 檢查 PR 狀態
   - 識別失敗的檢查
   - 生成可操作清單

5. **批量自動修復** (`tools/scripts/bulk-pr-automation/bulk-auto-fix.sh`)
   - 批量處理可修復的 PR
   - 自動提交和推送
   - PR 評論通知

6. **GitHub Actions 工作流程** (`.github/workflows/bulk-pr-automation.yml`)
   - 定時自動執行
   - 手動觸發支援
   - 完整報告生成

## 快速開始

### 前置需求

確保已安裝以下工具：

```bash
# 1. GitHub CLI
brew install gh  # macOS
# 或
sudo apt install gh  # Ubuntu/Debian

# 2. 認證
gh auth login

# 3. Node.js (18+)
node --version

# 4. Python 3
python3 --version

# 5. jq (JSON 處理器)
brew install jq  # macOS
# 或
sudo apt install jq  # Ubuntu/Debian
```

### 基本使用流程

#### 1. 本地使用

```bash
# Step 1: 分類 PR
cd /path/to/repository
python3 tools/scripts/bulk-pr-automation/pr-classifier.py

# Step 2: 查看分類結果
cat /tmp/pr-analysis/pr-classification.json

# Step 3: 批量自動修復
bash tools/scripts/bulk-pr-automation/bulk-auto-fix.sh
```

#### 2. GitHub Actions 使用

通過 GitHub Actions 介面手動觸發：

1. 進入 **Actions** 標籤
2. 選擇 **Bulk PR Automation** 工作流程
3. 點擊 **Run workflow**
4. 選擇執行模式：
   - `classify`: 僅分類 PR
   - `auto-fix`: 分類並自動修復
   - `full`: 完整處理流程

## 詳細使用說明

### PR 分類器使用

PR 分類器是核心工具，負責智能分類所有開放的 PR。

#### 分類邏輯

```python
# 分類流程
PR → 檢查衝突 → 有衝突 → 'has_conflicts'
  → 無衝突 → 檢查 CI 狀態
    → 無檢查 → 'needs_review'
    → 有失敗 → 檢查類型
      → Lint/Format 失敗 → 'auto_fixable'
      → 其他失敗 → 'needs_review'
    → 全部通過 → 'ready_to_merge'
```

#### 輸出格式

```json
{
  "auto_fixable": [
    {
      "number": 123,
      "title": "Add new feature",
      "headRefName": "feature/new-feature",
      "statusCheckRollup": [...],
      "mergeable": "MERGEABLE"
    }
  ],
  "needs_review": [...],
  "has_conflicts": [...],
  "ready_to_merge": [...]
}
```

#### 使用範例

```bash
# 基本使用
python3 tools/scripts/bulk-pr-automation/pr-classifier.py

# 查看可自動修復的 PR
cat /tmp/pr-analysis/auto-fixable-prs.txt

# 查看完整分類
jq '.' /tmp/pr-analysis/pr-classification.json
```

### 批量自動修復使用

批量自動修復工具會逐個處理可修復的 PR。

#### 工作流程

1. 讀取可修復 PR 清單
2. 對每個 PR：
   - 檢出分支
   - 執行 ESLint 修復
   - 執行 Prettier 格式化
   - 提交變更
   - 推送到遠程
   - 添加 PR 評論
3. 返回原始分支

#### 使用範例

```bash
# 完整流程
bash tools/scripts/bulk-pr-automation/bulk-pr-check.sh
bash tools/scripts/bulk-pr-automation/bulk-auto-fix.sh

# 只處理前 5 個 PR
head -n 5 /tmp/pr-analysis/auto-fixable-prs.txt > /tmp/pr-analysis/auto-fixable-prs-limited.txt
mv /tmp/pr-analysis/auto-fixable-prs-limited.txt /tmp/pr-analysis/auto-fixable-prs.txt
bash tools/scripts/bulk-pr-automation/bulk-auto-fix.sh
```

### Multi-gitter 使用（進階）

Multi-gitter 允許跨多個儲存庫批量執行操作。

#### 安裝

```bash
# 使用 Go
go install github.com/lindell/multi-gitter@latest

# 或使用 Docker
docker pull lindell/multi-gitter
```

#### 配置

編輯 `.github/multi-gitter-config.yaml`：

```yaml
repositories:
  - owner: your-org
    name: repo-* # 支援萬用字元

base-branch: main
branch-name: auto-fix-{{.Date}}

# PR 配置
pr-title: '🤖 自動修復: {{.RepoName}}'
labels:
  - auto-fix
  - automated
```

#### 使用

```bash
# 預覽模式（不實際創建 PR）
multi-gitter run ./auto-fix-eslint.sh \
  --config .github/multi-gitter-config.yaml \
  --token $GITHUB_TOKEN \
  --dry-run

# 實際運行
multi-gitter run ./auto-fix-eslint.sh \
  --config .github/multi-gitter-config.yaml \
  --token $GITHUB_TOKEN
```

## 最佳實踐

### 1. 分階段處理

不要一次處理所有 PR：

```bash
# 第一階段：處理 10 個 PR
head -n 10 /tmp/pr-analysis/auto-fixable-prs.txt > /tmp/limited.txt
# ... 處理並觀察結果

# 第二階段：處理更多
head -n 20 /tmp/pr-analysis/auto-fixable-prs.txt > /tmp/limited.txt
# ... 繼續處理
```

### 2. 定期執行

建議設置定期執行：

- **每日執行**: 防止 PR 積壓
- **週報生成**: 追蹤處理進度
- **月度分析**: 識別系統性問題

### 3. 監控和追蹤

保持詳細記錄：

```bash
# 記錄處理日誌
bash bulk-auto-fix.sh 2>&1 | tee -a /var/log/pr-automation-$(date +%Y%m%d).log

# 追蹤成功率
grep "✅" /var/log/pr-automation-*.log | wc -l
```

### 4. 審查自動修復

在推送前審查變更：

```bash
# 在自動修復前創建檢查點
git branch backup-$(date +%Y%m%d)

# 審查變更
git diff HEAD~1

# 如果有問題，回滾
git reset --hard backup-$(date +%Y%m%d)
```

### 5. 與團隊溝通

- 通知團隊自動化工具的使用
- 設置清晰的標籤（`auto-fix`, `automated`）
- 在 PR 中說明自動修復的內容

## 故障排除

### 常見問題

#### 問題 1: GitHub CLI 未認證

**症狀**: `gh` 命令失敗，提示認證問題

**解決方案**:

```bash
gh auth login
gh auth status  # 驗證認證狀態
```

#### 問題 2: 權限不足

**症狀**: 無法推送到分支或創建 PR

**解決方案**:

```bash
# 檢查 Token 權限
gh auth status

# 需要以下權限：
# - repo (完整儲存庫訪問)
# - workflow (更新 workflows)
# - write:discussion (創建評論)
```

#### 問題 3: ESLint 配置未找到

**症狀**: 跳過 ESLint 修復

**解決方案**:

```bash
# 確認配置文件存在
ls -la eslint.config.mjs .eslintrc.*

# 如果不存在，創建基本配置
npm init @eslint/config
```

#### 問題 4: 依賴安裝失敗

**症狀**: `npm install` 失敗

**解決方案**:

```bash
# 清理並重新安裝
rm -rf node_modules package-lock.json
npm install

# 或使用 pnpm
pnpm install
```

#### 問題 5: PR 檢出失敗

**症狀**: `gh pr checkout` 失敗

**解決方案**:

```bash
# 確保在正確的儲存庫
pwd
git remote -v

# 拉取最新變更
git fetch --all

# 檢查分支是否存在
git branch -a | grep PR_BRANCH_NAME
```

### 調試技巧

#### 啟用詳細日誌

```bash
# Bash 腳本調試
bash -x tools/scripts/bulk-pr-automation/bulk-auto-fix.sh

# Python 腳本調試
python3 -u tools/scripts/bulk-pr-automation/pr-classifier.py
```

#### 檢查中間文件

```bash
# 查看生成的文件
ls -la /tmp/pr-analysis/

# 查看分類結果
jq '.' /tmp/pr-analysis/pr-classification.json

# 查看失敗的 PR
cat /tmp/pr-analysis/failed-prs.txt
```

#### GitHub Actions 調試

在工作流程中添加調試步驟：

```yaml
- name: Debug Information
  run: |
    echo "Current directory: $(pwd)"
    echo "Git status:"
    git status
    echo "Environment:"
    env | sort
```

## 附錄

### A. 工具選擇標準

在選擇批量處理工具時，我們考慮了：

#### 效率性要求

- 能同時處理多個儲存庫
- 支援批量操作指令
- 具備並行處理能力

#### 準確性要求

- 能識別不同類型的錯誤
- 提供可靠的自動修復
- 具備回滾機制

#### 可控性要求

- 允許細緻的配置選項
- 提供詳細的操作日誌
- 支援手動介入機制

#### 整合性要求

- 與現有 GitHub 工作流程無縫整合
- 支援現有的 CI/CD 工具鏈
- 可與團隊協作工具連接

### B. 參考資源

- [GitHub CLI 文檔](https://cli.github.com/manual/)
- [Multi-gitter 文檔](https://github.com/lindell/multi-gitter)
- [ESLint 文檔](https://eslint.org/)
- [Prettier 文檔](https://prettier.io/)
- [GitHub Actions 文檔](https://docs.github.com/en/actions)

### C. 更新日誌

- **2025-11-06**: 初始版本發布
  - PR 分類器
  - 批量自動修復工具
  - GitHub Actions 整合
  - 完整文檔

---

## 支援

如有問題或建議，請：

- 查看 [GitHub Issues](../../issues)
- 參考 [工具文檔](../../tools/scripts/bulk-pr-automation/README.md)
- 聯繫團隊負責人

**記住**: 批量 PR 處理是一個持續改進的過程。定期審查和優化您的工作流程，以獲得最佳效果。

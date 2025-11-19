# 批量 PR 處理自動化工具

這個目錄包含用於批量處理大量積壓 PR 的自動化工具和腳本。

## 工具概述

### 1. Multi-gitter 配置

**文件**: `../../.github/multi-gitter-config.yaml`

Multi-gitter 是專門設計用於批量更新多個儲存庫的強大工具。

#### 安裝 Multi-gitter

```bash
# 使用 Go 安裝
go install github.com/lindell/multi-gitter@latest

# 或使用 Docker
docker pull lindell/multi-gitter
```

#### 使用方式

```bash
# 批量運行腳本
multi-gitter run ./auto-fix-eslint.sh \
  --config ../../.github/multi-gitter-config.yaml \
  --token $GITHUB_TOKEN

# 預覽模式（不實際創建 PR）
multi-gitter run ./auto-fix-eslint.sh \
  --config ../../.github/multi-gitter-config.yaml \
  --token $GITHUB_TOKEN \
  --dry-run
```

### 2. ESLint 自動修復腳本

**文件**: `auto-fix-eslint.sh`

自動修復 ESLint 和 Prettier 問題的腳本。

#### 功能

- 自動檢測 package.json 和相關配置文件
- 安裝必要的依賴
- 執行 ESLint 自動修復
- 執行 Prettier 格式化
- 檢測是否有實際變更

#### 使用方式

```bash
# 在單個儲存庫中運行
cd /path/to/repository
bash auto-fix-eslint.sh

# 或配合 multi-gitter 使用
multi-gitter run ./auto-fix-eslint.sh --config ../../.github/multi-gitter-config.yaml
```

### 3. 批量 PR 檢查腳本

**文件**: `bulk-pr-check.sh`

檢查所有開放 PR 的狀態並識別可自動修復的 PR。

#### 功能

- 獲取所有開放的 PR
- 分析 CI 檢查狀態
- 識別失敗的檢查
- 標記可自動修復的 PR
- 生成可操作的報告

#### 使用方式

```bash
# 檢查所有 PR
bash bulk-pr-check.sh

# 輸出文件
# - /tmp/pr-analysis/prs.json - 所有 PR 數據
# - /tmp/pr-analysis/failed-prs.txt - 失敗的 PR 列表
# - /tmp/pr-analysis/auto-fixable-prs.txt - 可自動修復的 PR
```

### 4. 批量自動修復腳本

**文件**: `bulk-auto-fix.sh`

批量修復可自動修復的 PR。

#### 功能

- 自動檢出每個 PR 分支
- 執行自動修復
- 提交並推送修復
- 添加 PR 評論
- 自動返回原始分支

#### 使用方式

```bash
# 首先運行檢查腳本
bash bulk-pr-check.sh

# 然後運行自動修復
bash bulk-auto-fix.sh
```

### 5. PR 分類工具

**文件**: `pr-classifier.py`

智能分類 PR 並生成詳細報告的 Python 工具。

#### 功能

- 智能分類 PR 到四個類別：
  - **auto_fixable**: 可自動修復（lint/format 問題）
  - **needs_review**: 需要人工審查
  - **has_conflicts**: 有合併衝突
  - **ready_to_merge**: 準備合併
- 生成詳細的分類報告
- 保存可操作的文件列表

#### 使用方式

```bash
# 運行 PR 分類
python3 pr-classifier.py

# 或使其可執行
chmod +x pr-classifier.py
./pr-classifier.py

# 輸出文件
# - /tmp/pr-analysis/pr-classification.json - 完整分類結果
# - /tmp/pr-analysis/auto-fixable-prs.txt - 可自動修復的 PR 列表
```

## 完整工作流程

### 場景 1: 批量處理積壓 PR

1. **分析現有 PR**

   ```bash
   # 使用 Python 分類器進行智能分析
   python3 pr-classifier.py
   ```

2. **查看分析結果**

   ```bash
   # 查看分類報告
   cat /tmp/pr-analysis/pr-classification.json
   ```

3. **批量自動修復**
   ```bash
   # 自動修復可修復的 PR
   bash bulk-auto-fix.sh
   ```

### 場景 2: 使用 Multi-gitter 批量更新

1. **配置 Multi-gitter**
   - 編輯 `../../.github/multi-gitter-config.yaml`
   - 設置目標儲存庫和分支

2. **運行批量更新**

   ```bash
   # 設置 GitHub Token
   export GITHUB_TOKEN=your_token_here

   # 預覽模式
   multi-gitter run ./auto-fix-eslint.sh \
     --config ../../.github/multi-gitter-config.yaml \
     --dry-run

   # 實際運行
   multi-gitter run ./auto-fix-eslint.sh \
     --config ../../.github/multi-gitter-config.yaml
   ```

### 場景 3: 定期維護

建議設置定期任務（cron job 或 GitHub Actions）：

```bash
# 每天檢查並自動修復
0 2 * * * cd /path/to/repo && bash bulk-pr-check.sh && bash bulk-auto-fix.sh
```

## 前置需求

### 必需工具

1. **GitHub CLI (gh)**

   ```bash
   # macOS
   brew install gh

   # Ubuntu/Debian
   curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
   echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
   sudo apt update
   sudo apt install gh

   # 認證
   gh auth login
   ```

2. **Node.js 和 npm**

   ```bash
   # 安裝 Node.js 18 或更高版本
   # 訪問: https://nodejs.org/
   ```

3. **Python 3**

   ```bash
   # 大多數系統預裝
   python3 --version
   ```

4. **jq（JSON 處理器）**

   ```bash
   # macOS
   brew install jq

   # Ubuntu/Debian
   sudo apt install jq
   ```

### 可選工具

1. **Multi-gitter**
   ```bash
   go install github.com/lindell/multi-gitter@latest
   ```

## 配置

### GitHub Token

確保有適當的 GitHub Token：

```bash
# 設置環境變數
export GITHUB_TOKEN=your_token_here

# 或在 ~/.bashrc 或 ~/.zshrc 中添加
echo 'export GITHUB_TOKEN=your_token_here' >> ~/.bashrc
```

Token 需要以下權限：

- `repo` - 完整的儲存庫訪問
- `workflow` - 更新 GitHub Actions workflows
- `write:discussion` - 創建和修改討論

### 腳本權限

確保腳本有執行權限：

```bash
chmod +x auto-fix-eslint.sh
chmod +x bulk-pr-check.sh
chmod +x bulk-auto-fix.sh
chmod +x pr-classifier.py
```

## 最佳實踐

### 1. 分階段處理

不要一次處理所有 PR，建議：

- 先處理 10-20 個 PR 測試
- 觀察結果和影響
- 逐步擴大範圍

### 2. 保持追蹤

記錄處理過程：

```bash
# 保存處理日誌
bash bulk-auto-fix.sh 2>&1 | tee -a /tmp/pr-fix-$(date +%Y%m%d).log
```

### 3. 定期清理

定期清理臨時文件：

```bash
# 清理分析結果
rm -rf /tmp/pr-analysis
```

### 4. 監控結果

處理後檢查：

- CI 是否通過
- 是否引入新問題
- PR 審查者反饋

## 故障排除

### 問題: GitHub CLI 未認證

**解決方案**:

```bash
gh auth login
# 選擇 HTTPS 或 SSH
# 選擇認證方式
```

### 問題: 權限不足

**解決方案**:

```bash
# 檢查 Token 權限
gh auth status

# 重新生成 Token
# 訪問: https://github.com/settings/tokens
```

### 問題: 腳本執行失敗

**解決方案**:

```bash
# 檢查腳本權限
ls -la *.sh

# 添加執行權限
chmod +x *.sh

# 使用 bash 顯式運行
bash script-name.sh
```

### 問題: PR 檢出失敗

**解決方案**:

```bash
# 確保在正確的儲存庫目錄
pwd

# 檢查遠程配置
git remote -v

# 拉取最新變更
git fetch origin
```

## 安全考慮

1. **Token 安全**: 永遠不要在腳本中硬編碼 Token
2. **審查變更**: 在推送前審查自動修復的變更
3. **備份**: 在批量操作前創建備份
4. **權限**: 只授予必要的最小權限

## 進階使用

### 自定義修復腳本

創建自己的修復腳本：

```bash
#!/bin/bash
# custom-fix.sh

# 你的自定義邏輯
echo "Running custom fixes..."

# 例如：更新依賴版本
npm update --save

# 提交變更
git add package.json package-lock.json
```

### 與 CI/CD 集成

在 GitHub Actions 中使用：

```yaml
name: Batch PR Auto-fix

on:
  schedule:
    - cron: '0 2 * * *' # 每天凌晨 2 點
  workflow_dispatch:

jobs:
  auto-fix:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run PR Classifier
        run: python3 tools/scripts/bulk-pr-automation/pr-classifier.py
      - name: Run Auto-fix
        run: bash tools/scripts/bulk-pr-automation/bulk-auto-fix.sh
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

## 支援

如有問題或建議，請：

- 查看 GitHub Issues
- 聯繫團隊負責人
- 參考 GitHub CLI 文檔: https://cli.github.com/manual/

## 相關文檔

- [GitHub CLI 手冊](https://cli.github.com/manual/)
- [Multi-gitter 文檔](https://github.com/lindell/multi-gitter)
- [ESLint 文檔](https://eslint.org/)
- [Prettier 文檔](https://prettier.io/)

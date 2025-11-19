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
    - cron: '0 2 * * *'  # 每天凌晨 2 點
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

## Stage 2: 進階自動修復機制

### 6. 進階自動修復腳本

**文件**: `advanced-auto-fix.sh`

提供多階段智能修復功能的進階腳本。

#### 功能

- **階段 1**: 基本程式碼修復（ESLint + Prettier）
- **階段 2**: 自動更新依賴（安全的次版本更新）
- **階段 3**: TypeScript 類型錯誤修復
- **階段 4**: 測試檔案修復（移除 .only 標記等）
- **階段 5**: 清理暫存檔案
- **階段 6**: 檢查和報告修復結果

#### 使用方式

```bash
# 修復特定 PR
bash advanced-auto-fix.sh 123

# 修復特定 PR 並指定儲存庫路徑
bash advanced-auto-fix.sh 123 /path/to/repo

# 使用自定義配置
bash advanced-auto-fix.sh 123 . --use-custom-config
```

#### 特色

- 彩色日誌輸出，易於閱讀
- 智能依賴檢測和更新
- 完整的錯誤處理和報告
- 支援多種 ESLint 配置格式
- 自動檢測並使用 auto-fix-config.js

### 7. 自動修復配置檔

**文件**: `../../../auto-fix-config.js`

專門設計的 ESLint 配置，包含可自動修復的規則。

#### 特點

- **全面的規則集**: 包含 ESLint、TypeScript、React 規則
- **可自動修復**: 所有規則都支援 `--fix` 選項
- **TypeScript 優化**: 特別為 TypeScript 專案優化
- **Import 管理**: 自動排序和組織導入
- **一致性**: 確保程式碼風格一致

#### 包含的規則類別

1. **格式化規則**: 縮排、引號、分號、逗號等
2. **TypeScript 規則**: 類型安全、導入管理
3. **React 規則**: JSX 使用、Hooks 規則
4. **最佳實踐**: no-var、prefer-const、箭頭函數等

### 8. 錯誤模式修復器

**文件**: `error-pattern-fixer.py`

智能識別和修復常見程式碼錯誤模式的 Python 工具。

#### 功能

- **模式檢測**: 自動檢測常見的錯誤模式
- **智能修復**: 基於規則的自動修復
- **多種類別**: 支援 ESLint、TypeScript、格式化、導入管理
- **統計報告**: 詳細的修復統計和摘要

#### 支援的錯誤模式

1. **ESLint 相關**
   - console 語句（添加 eslint-disable 註解）
   - var 轉 let/const
   - 未使用變數標記

2. **TypeScript 相關**
   - 缺少返回類型
   - any 類型替換
   - 隱式 any 警告

3. **格式化相關**
   - 行尾空白
   - 多餘空行
   - 檔案結尾換行

4. **導入管理**
   - 重複導入
   - 未使用導入

#### 使用方式

```bash
# 修復當前目錄
python3 error-pattern-fixer.py

# 修復特定目錄
python3 error-pattern-fixer.py /path/to/repo

# 指定檔案類型
python3 error-pattern-fixer.py --extensions .js .jsx .ts .tsx .vue

# 模擬運行（不修改檔案）
python3 error-pattern-fixer.py --dry-run

# 使其可執行
chmod +x error-pattern-fixer.py
./error-pattern-fixer.py
```

### 9. GitHub Copilot Autofix 工作流程

**文件**: `../../../.github/workflows/copilot-autofix.yml`

自動化的 GitHub Actions 工作流程，利用 AI 修復程式碼問題。

#### 功能

- **自動觸發**: PR 開啟或更新時自動運行
- **三階段處理**:
  1. 代碼分析與檢測
  2. 自動修復並提交
  3. 驗證修復結果
- **智能評論**: 自動在 PR 添加修復摘要
- **權限管理**: 精細的權限控制

#### 工作流程階段

**階段 1: 代碼分析**
- 運行 ESLint 和 Prettier 檢查
- 檢測可修復的問題
- 生成分析報告

**階段 2: 自動修復**
- 應用 ESLint 和 Prettier 修復
- 提交並推送變更
- 添加 PR 評論

**階段 3: 驗證**
- 重新運行檢查
- 確認修復成功
- 生成驗證報告

#### 手動觸發

```bash
# 使用 GitHub CLI
gh workflow run copilot-autofix.yml

# 指定 PR
gh workflow run copilot-autofix.yml -f pr_number=123
```

## Stage 2 完整工作流程

### 場景 4: 使用進階自動修復

適用於複雜的修復需求，包含依賴更新和類型檢查。

```bash
# 1. 分析 PR
python3 pr-classifier.py

# 2. 使用進階修復
for pr in $(cat /tmp/pr-analysis/auto-fixable-prs.txt); do
  echo "修復 PR #$pr"
  bash advanced-auto-fix.sh $pr
done

# 3. 檢查修復結果
git status
git diff
```

### 場景 5: 使用錯誤模式修復器

適用於批量修復特定類型的程式碼問題。

```bash
# 1. 分析儲存庫中的錯誤模式
python3 error-pattern-fixer.py --dry-run

# 2. 應用修復
python3 error-pattern-fixer.py

# 3. 檢查結果
git status
git diff

# 4. 提交修復
git add .
git commit -m "🤖 自動修復: 錯誤模式修復"
```

### 場景 6: CI/CD 自動化修復

透過 GitHub Actions 自動修復 PR。

1. **PR 開啟時自動觸發**
   - Copilot Autofix 工作流程自動運行
   - 檢測並修復程式碼問題
   - 自動提交修復

2. **定期批量處理**
   - 每天運行 Bulk PR Automation
   - 分類並修復所有開放的 PR
   - 生成詳細報告

3. **手動觸發**
   - 在 GitHub Actions 頁面手動觸發
   - 指定特定的 PR 或處理模式

## Stage 2 配置與整合

### 使用自定義配置

將 `auto-fix-config.js` 複製到專案根目錄：

```bash
cp auto-fix-config.js /path/to/your/project/
```

修改配置以符合專案需求：

```javascript
// 在 auto-fix-config.js 中
module.exports = {
  // ... 現有配置
  rules: {
    // 添加或修改規則
    'your-custom-rule': 'error',
  }
};
```

### 整合到 CI/CD

在 `.github/workflows/bulk-pr-automation.yml` 中整合 Stage 2 工具：

```yaml
# 添加進階修復步驟
- name: 使用進階自動修復
  run: |
    bash tools/scripts/bulk-pr-automation/advanced-auto-fix.sh $PR_NUMBER

# 添加錯誤模式修復
- name: 執行錯誤模式修復
  run: |
    python3 tools/scripts/bulk-pr-automation/error-pattern-fixer.py
```

### 與現有工具協作

Stage 2 工具可以與 Stage 1 工具無縫協作：

1. **優先使用 Stage 2 工具**: 對於複雜修復
2. **回退到 Stage 1 工具**: 對於簡單修復
3. **組合使用**: 根據需求選擇合適的工具

## Stage 2 最佳實踐

### 1. 逐步部署

- 先在測試分支測試 Stage 2 工具
- 確認修復效果後再批量應用
- 監控修復後的 CI 狀態

### 2. 自定義配置

- 根據專案需求調整 `auto-fix-config.js`
- 在 `error-pattern-fixer.py` 中啟用/禁用特定模式
- 保持配置與團隊編碼規範一致

### 3. 監控和調整

- 定期檢查修復效果
- 收集團隊反饋
- 持續優化修復規則

### 4. 安全第一

- 始終在隔離環境測試
- 審查自動修復的變更
- 保留人工審查關鍵變更

## 相關文檔

- [GitHub CLI 手冊](https://cli.github.com/manual/)
- [Multi-gitter 文檔](https://github.com/lindell/multi-gitter)
- [ESLint 文檔](https://eslint.org/)
- [Prettier 文檔](https://prettier.io/)
- [GitHub Actions 文檔](https://docs.github.com/en/actions)
- [TypeScript 文檔](https://www.typescriptlang.org/)

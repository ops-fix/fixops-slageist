# CI 失敗處理指南

## 概述

當 CI 檢查失敗時，請使用以下方法修復，而不是依賴自動化工作流程。

## 為什麼不使用自動修復工作流程？

我們曾考慮實施 `auto-fix-checks.yml` 工作流程來自動修復 CI 失敗，但經過評估發現：

### ❌ 問題

1. **資源浪費** - 每次工作流完成都觸發，每天額外運行數十次
2. **PR 泛濫** - 自動創建大量修復 PR
3. **循環觸發** - CI 失敗 → 自動修復 → 創建 PR → 觸發 CI → 可能再次失敗
4. **失去控制** - 開發者無法控制修復過程
5. **增加複雜度** - 添加 500+ 行代碼和額外的工作流程

### ✅ 更好的方案

**手動修復 + 本地工具** = 更快、更可控、更高效

## 快速修復指南

### 方法 1: 使用修復腳本（推薦）

我們提供了本地修復腳本，可以快速修復常見問題：

```bash
# 運行修復腳本
./scripts/fix-ci-failures.sh
```

腳本會自動：
- ✅ 修復 ESLint 錯誤
- ✅ 修復 Prettier 格式問題
- ✅ 重新安裝依賴（可選）
- ✅ 檢查 TypeScript 錯誤（報告）

### 方法 2: 手動修復

#### 修復 ESLint 錯誤

```bash
npm run lint -- --fix
```

#### 修復 Prettier 格式

```bash
npx prettier --write .
```

#### 修復依賴問題

```bash
# 清理並重新安裝
rm -rf node_modules package-lock.json
npm install

# 或使用 ci 命令（更快）
npm ci
```

#### 檢查 TypeScript 錯誤

```bash
npx tsc --noEmit
```

### 方法 3: 使用編輯器集成

**VS Code:**
1. 安裝 ESLint 和 Prettier 擴展
2. 啟用 "Format On Save"
3. 配置自動修復：
   ```json
   {
     "editor.formatOnSave": true,
     "editor.codeActionsOnSave": {
       "source.fixAll.eslint": true
     }
   }
   ```

**其他編輯器:**
- WebStorm: 內建 ESLint 和 Prettier 支持
- Vim/Neovim: 使用 ALE 或 COC 插件

## 完整工作流程

### 1. 本地開發

```bash
# 提交前檢查
npm run lint
npm run test
npm run build

# 如果有錯誤，運行修復腳本
./scripts/fix-ci-failures.sh

# 或手動修復
npm run lint -- --fix
npx prettier --write .
```

### 2. CI 失敗時

```bash
# 1. 查看 CI 錯誤日誌
# 2. 拉取最新代碼
git pull

# 3. 運行修復腳本
./scripts/fix-ci-failures.sh

# 4. 本地測試
npm run lint
npm run test

# 5. 查看修改
git diff

# 6. 提交修復
git add .
git commit -m "fix: resolve CI failures"
git push
```

### 3. 使用預提交鉤子（推薦）

安裝 husky 和 lint-staged：

```bash
npm install --save-dev husky lint-staged
npx husky install
```

配置 `package.json`:

```json
{
  "lint-staged": {
    "*.{js,jsx,ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ],
    "*.{json,md,yml,yaml}": [
      "prettier --write"
    ]
  },
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged",
      "pre-push": "npm run test"
    }
  }
}
```

這樣可以在提交前自動修復問題，避免 CI 失敗。

## 常見 CI 失敗類型

### 1. ESLint 錯誤

**症狀：**
```
Error: 'variable' is assigned a value but never used
Error: Missing semicolon
```

**修復：**
```bash
npm run lint -- --fix
```

### 2. Prettier 格式錯誤

**症狀：**
```
Error: Code style issues found
Error: Replace `'string'` with `"string"`
```

**修復：**
```bash
npx prettier --write .
```

### 3. TypeScript 錯誤

**症狀：**
```
Error: Type 'string' is not assignable to type 'number'
Error: Property 'x' does not exist on type 'Y'
```

**修復：**
- 這些錯誤需要手動修復
- 檢查類型定義
- 運行 `npx tsc --noEmit` 查看詳情

### 4. 測試失敗

**症狀：**
```
FAIL src/component.test.ts
Expected: 5, Received: 4
```

**修復：**
- 需要手動檢查測試邏輯
- 可能是代碼變更導致
- 更新測試或修復代碼

### 5. 構建失敗

**症狀：**
```
Error: Cannot find module 'xxx'
Error: Build failed with errors
```

**修復：**
```bash
# 重新安裝依賴
npm ci

# 清理構建緩存
rm -rf dist .next

# 重新構建
npm run build
```

## 預防 CI 失敗

### 1. 開發時持續檢查

```bash
# 啟動 watch 模式
npm run lint -- --watch
npm run test -- --watch
```

### 2. 使用 Git 鉤子

確保提交前代碼已經過檢查：

```bash
# .git/hooks/pre-commit
#!/bin/sh
npm run lint && npm run test
```

### 3. 編輯器配置

確保編輯器配置正確：
- 啟用 ESLint
- 啟用 Prettier
- 配置保存時自動格式化

### 4. 定期更新依賴

```bash
# 檢查過時的包
npm outdated

# 更新依賴
npm update

# 或使用 npm-check-updates
npx npm-check-updates -u
npm install
```

## 性能比較

### 使用自動修復工作流程（不推薦）

```
CI 失敗 (5分鐘)
  ↓
自動修復工作流觸發 (30分鐘)
  ↓
創建 PR (5分鐘)
  ↓
審查 PR (10分鐘)
  ↓
合併 PR (5分鐘)
  ↓
觸發 CI (5分鐘)
────────────────
總計: 60分鐘 + 人工審查
```

### 使用本地修復（推薦）

```
CI 失敗 (5分鐘)
  ↓
本地運行修復腳本 (1分鐘)
  ↓
提交並推送 (1分鐘)
  ↓
觸發 CI (5分鐘)
────────────────
總計: 12分鐘，無需審查
```

**效率提升：5倍**

## 資源

- 📝 [修復腳本](../scripts/fix-ci-failures.sh)
- 📘 [工作流程簡化策略](./WORKFLOW-SIMPLIFICATION.md)
- 📋 [PR #81 審查反饋](./PR-81-REVIEW-FEEDBACK.md)
- 📚 [工作流程知識庫](./KB.md)

## 總結

### ✅ 推薦做法

1. 使用本地修復腳本
2. 配置編輯器自動格式化
3. 使用 Git 預提交鉤子
4. 手動處理複雜問題

### ❌ 不推薦做法

1. 依賴自動修復工作流程
2. 自動創建修復 PR
3. 在 CI 中運行修復邏輯

### 核心原則

- **快速** - 本地修復比等待 CI 更快
- **可控** - 開發者完全控制修復過程
- **高效** - 避免資源浪費
- **簡潔** - 保持工作流程簡單

---

**最後更新**: 2025-11-09  
**維護者**: DevOps Team

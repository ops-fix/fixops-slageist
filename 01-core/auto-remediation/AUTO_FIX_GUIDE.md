# 01-core Auto-Remediation System

**完全無需GitHub Token的自動修復系統**

## 概述

這個自動修復系統可以檢測並修復01-core模塊中的結構問題，完全本地運行，**不需要任何GitHub Token或外部API**。

## 特點

- ✅ **完全本地運行** - 不依賴外部服務
- ✅ **無需Token** - 不需要GitHub Token或其他憑證
- ✅ **安全的DRY RUN模式** - 默認先檢測，不做修改
- ✅ **自動檢測問題** - 掃描所有01-core模塊
- ✅ **自動生成修復** - 創建缺失的層級結構
- ✅ **友好的交互界面** - 清晰的輸出和確認提示

## 快速開始

### 1. 掃描問題（Dry Run模式）

```bash
# 從倉庫根目錄運行
./scripts/run-auto-fix.sh

# 或者從任何地方運行
cd 01-core/auto-remediation/auto-remediation-L1
npm start
```

這將掃描所有問題並顯示修復策略，但**不會做任何修改**。

### 2. 應用修復

```bash
# 運行修復並自動提交
DRY_RUN=false ./scripts/run-auto-fix.sh

# 或者手動控制
cd 01-core/auto-remediation/auto-remediation-L1
DRY_RUN=false npm run start:live
```

這將：

1. 檢測所有問題
2. 自動修復問題
3. 詢問是否提交更改
4. 顯示push命令供你使用

### 3. 使用腳本創建層級結構

```bash
# 運行腳本創建所有缺失的L2-L5層級
./scripts/create-01-core-tiers.sh
```

## 檢測的問題類型

### 1. 缺失的層級結構

檢測模塊是否缺少L1-L5任何一層。

**自動修復：**

- 創建缺失的層級目錄
- 生成標準子目錄（src/, contracts/, manifests/, tests/）
- 創建層級專用README

### 2. 缺失的標準目錄

檢測現有層級是否缺少標準子目錄。

**自動修復：**

- 創建缺失的src/、contracts/、manifests/、tests/目錄
- 添加適當的README文件

## 目錄結構

```
01-core/
├── auto-remediation/              # 自動修復引擎
│   ├── auto-remediation-L1/       # L1實現
│   │   ├── src/
│   │   │   ├── auto-fix-engine.js # 核心引擎（純JavaScript，無依賴）
│   │   │   └── cli.js             # 命令行界面
│   │   ├── package.json
│   │   └── README.md
│   ├── auto-remediation-L2/       # L2 Kubernetes部署
│   ├── auto-remediation-L3/       # L3 企業治理
│   ├── auto-remediation-L4/       # L4 多雲支持
│   ├── auto-remediation-L5/       # L5 完全自主
│   ├── module.yaml
│   └── README.md
└── [other modules]/
```

## 本地開發工作流

### 典型的開發流程：

1. **檢測當前狀態**

   ```bash
   ./scripts/run-auto-fix.sh
   ```

2. **查看需要修復的問題**

   ```
   Found 11 issue(s):
   1. [low] Missing directories in brain-L1: contracts, manifests, tests
   2. [low] Missing directories in dialogue-L1: contracts, manifests, tests
   ...
   ```

3. **應用修復**

   ```bash
   DRY_RUN=false ./scripts/run-auto-fix.sh
   ```

4. **查看變更**

   ```bash
   git status
   git diff
   ```

5. **提交變更**
   ```bash
   git add .
   git commit -m "Fix: Complete 01-core tier structures"
   git push origin your-branch
   ```

## 在CI/CD中使用

### GitHub Actions

工作流文件已創建：`.github/workflows/core-auto-remediation.yml`

**特點：**

- ✅ 不需要額外的GitHub Token
- ✅ 使用標準的`GITHUB_TOKEN`進行git操作
- ✅ 自動創建分支並推送
- ✅ 提供PR鏈接供手動創建

**觸發方式：**

1. 自動：每6小時運行一次
2. 手動：在Actions頁面手動觸發
3. Push：推送到01-core/時運行掃描

### 本地定期運行

使用cron job在本地定期檢測：

```bash
# 編輯crontab
crontab -e

# 添加：每天凌晨2點運行掃描
0 2 * * * cd /path/to/repo && ./scripts/run-auto-fix.sh >> /tmp/auto-fix.log 2>&1
```

## 配置選項

### 環境變量

- `DRY_RUN` - 設為`false`以應用修復（默認：`true`）
- `REPO_ROOT` - 倉庫根目錄（自動檢測）

### 修改檢測邏輯

編輯 `01-core/auto-remediation/auto-remediation-L1/src/auto-fix-engine.js`：

```javascript
// 添加新的問題檢測
async scanModule(moduleName, modulePath) {
  const issues = [];

  // 你的檢測邏輯

  return issues;
}

// 添加新的修復策略
generateFixStrategy(issue) {
  switch (issue.type) {
    case 'your-issue-type':
      return this.generateYourFix(issue);
    default:
      return null;
  }
}
```

## 常見問題

### Q: 需要GitHub Token嗎？

**A:** 不需要！系統完全本地運行，使用標準git命令。

### Q: 會自動創建PR嗎？

**A:** 在CI中會自動創建分支並推送，但需要手動創建PR（提供鏈接）。本地運行時可以手動提交和推送。

### Q: 安全嗎？

**A:** 是的。默認DRY RUN模式不會做任何修改。即使在LIVE模式下，也會在提交前詢問確認。

### Q: 會覆蓋現有代碼嗎？

**A:** 不會。只創建缺失的目錄和文件，不會修改現有內容。

### Q: 能添加自定義檢測嗎？

**A:** 可以。編輯auto-fix-engine.js添加新的掃描和修復邏輯。

### Q: 支持其他模塊嗎？

**A:** 目前專注於01-core，但可以輕易擴展到02-13的其他模塊。

## 擴展到其他模塊

要支持其他模塊（如02-intelligence、03-ai-governance等）：

1. 修改掃描目錄：

   ```javascript
   const coreDir = path.join(this.repoRoot, '02-intelligence'); // 改變目標目錄
   ```

2. 調整層級要求：

   ```javascript
   const expectedTiers = ['L1', 'L2', 'L3', 'L4', 'L5'];
   ```

3. 運行掃描：
   ```bash
   npm start
   ```

## 效益

### 節省成本

- ❌ 不需要AI代理反復修復簡單問題
- ❌ 不需要手動創建重複的結構
- ✅ 一次性自動化解決結構問題

### 提升效率

- 自動檢測和修復問題
- 標準化的模塊結構
- 減少人工錯誤

### 開發友好

- 本地運行，無需網絡
- 不依賴外部服務
- 清晰的輸出和日誌

## 未來擴展

計劃中的功能：

1. **更多檢測類型**
   - 命名規範違規
   - 合約錯誤
   - 測試失敗

2. **L2-L5擴展**
   - L2: Kubernetes CRD驗證
   - L3: 策略合規檢查
   - L4: 多雲部署驗證
   - L5: AI驅動的預測性修復

3. **集成增強**
   - Slack/Discord通知
   - 詳細報告生成
   - 度量收集

## 貢獻

歡迎貢獻新的檢測和修復邏輯！請參考現有代碼模式。

## 授權

MIT License - 查看倉庫根目錄的LICENSE文件

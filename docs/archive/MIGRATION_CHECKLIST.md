# 遷移檢查清單

## Core 架構整合遷移追蹤

使用此清單追蹤從舊根目錄結構遷移到 Core 架構的進度。

## 階段 1: 整合完成 ✅

- [x] CI/CD 模組整合到 `root-system-core/ci/`
- [x] 治理模組整合到 `root-system-core/governance/`
- [x] 政策整合到 `root-system-core/governance/policies/`
- [x] 合規性整合到 `root-system-core/governance/compliance/`
- [x] 供應鏈整合到 `root-system-core/supplychain/`
- [x] 可觀測性整合到 `root-system-core/observability/`
- [x] 安全模組整合到 `root-system-core/security/`
- [x] 創建整合文檔 (INTEGRATION_GUIDE.md)
- [x] 創建 CI/CD 整合指南 (CI_CD_INTEGRATION.md)
- [x] 更新根目錄 README.md

## 階段 2: 配置更新

### 2.1 Package.json 更新

- [ ] 驗證所有 npm scripts 路徑
- [ ] 更新 build 腳本路徑
- [ ] 更新 test 腳本路徑
- [ ] 更新 lint 腳本路徑

### 2.2 TypeScript 配置更新

- [ ] 檢查 tsconfig.json 路徑
- [ ] 檢查 tsconfig.core.json 路徑
- [ ] 更新模組解析路徑

### 2.3 Makefile 更新

- [ ] 驗證 Makefile 中的路徑引用
- [ ] 更新 governance 目標
- [ ] 更新 sbom 目標
- [ ] 更新 validate 目標

## 階段 3: CI/CD 工作流更新

### 3.1 GitHub Actions 工作流

- [ ] 審查所有 .github/workflows/\*.yml 檔案
- [ ] 更新 governance.yml 引用
- [ ] 更新 supply-chain.yml 引用
- [ ] 更新 continuous-compliance.yml 引用
- [ ] 更新其他自定義工作流

### 3.2 工作流測試

- [ ] 本地測試工作流 (使用 act)
- [ ] 在測試分支測試
- [ ] 驗證所有工作流通過

## 階段 4: 文檔更新

### 4.1 README 檔案

- [ ] 更新根目錄 README.md 中的路徑
- [ ] 更新 root-system-core/README.md 引用
- [ ] 更新 docs/ 中的文檔

### 4.2 KB (Knowledge Base) 檔案

- [ ] 驗證所有 KB.md 檔案路徑
- [ ] 更新交叉引用

### 4.3 API 文檔

- [ ] 更新 API 文檔中的模組路徑
- [ ] 更新範例程式碼

## 階段 5: 程式碼引用更新

### 5.1 Import 語句

- [ ] 檢查並更新 TypeScript import 路徑
- [ ] 檢查並更新 JavaScript require 路徑
- [ ] 使用 IDE 全域搜尋檢查遺漏

### 5.2 配置檔案引用

- [ ] 更新 YAML 配置中的路徑
- [ ] 更新 JSON 配置中的路徑
- [ ] 更新環境變數檔案

## 階段 6: 測試與驗證

### 6.1 單元測試

- [ ] 運行所有單元測試
- [ ] 修復失敗的測試
- [ ] 確保測試覆蓋率維持

### 6.2 整合測試

- [ ] 運行整合測試
- [ ] 驗證 CI/CD 管道
- [ ] 驗證部署流程

### 6.3 端到端測試

- [ ] 測試完整的治理流程
- [ ] 測試供應鏈驗證
- [ ] 測試合規檢查

## 階段 7: 部署與監控

### 7.1 部署準備

- [ ] 備份當前配置
- [ ] 準備回滾計劃
- [ ] 通知相關團隊

### 7.2 部署執行

- [ ] 部署到測試環境
- [ ] 驗證測試環境
- [ ] 部署到生產環境

### 7.3 監控與驗證

- [ ] 監控錯誤日誌
- [ ] 驗證指標收集
- [ ] 確認所有服務正常

## 階段 8: 清理與歸檔

### 8.1 舊目錄處理

- [ ] 備份舊目錄內容
- [ ] 在 Git 中標記為已廢棄
- [ ] 移動到 archive/ 目錄 (可選)

### 8.2 文檔歸檔

- [ ] 歸檔舊的 README 檔案
- [ ] 保留遷移歷史記錄
- [ ] 更新 CHANGELOG.md

### 8.3 通知與培訓

- [ ] 發送遷移完成通知
- [ ] 提供新結構培訓
- [ ] 更新開發者文檔

## 詳細任務

### 更新 GitHub Actions 工作流

針對每個工作流檔案:

```bash
# 1. 備份原始檔案
cp .github/workflows/governance.yml .github/workflows/governance.yml.bak

# 2. 更新路徑引用
sed -i 's|ci/|core/ci/|g' .github/workflows/governance.yml
sed -i 's|governance/|core/governance/|g' .github/workflows/governance.yml
sed -i 's|supplychain/|core/supplychain/|g' .github/workflows/governance.yml

# 3. 驗證語法
yamllint .github/workflows/governance.yml

# 4. 提交變更
git add .github/workflows/governance.yml
git commit -m "Update governance workflow to use root-system-core/ structure"
```

### 更新 Import 路徑

使用 IDE 或命令行工具:

```bash
# 查找需要更新的檔案
grep -r "from '../governance" --include="*.ts" --include="*.tsx"
grep -r "from '../supplychain" --include="*.ts" --include="*.tsx"

# 批量替換 (謹慎使用)
find . -name "*.ts" -o -name "*.tsx" | xargs sed -i 's|from '"'"'../governance|from '"'"'../core/governance|g'
```

### 驗證構建

```bash
# 清理並重新構建
npm run clean
npm install
npm run build

# 運行測試
npm test

# 檢查 lint
npm run lint
```

## 常見問題與解決方案

### 問題 1: Import 路徑錯誤

**症狀**: TypeScript 編譯錯誤，找不到模組

**解決方案**:

```bash
# 檢查 tsconfig.json 中的 paths
# 更新 baseUrl 和 paths 配置
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@core/*": ["core/*"],
      "@governance/*": ["core/governance/*"]
    }
  }
}
```

### 問題 2: CI/CD 工作流失敗

**症狀**: GitHub Actions 工作流找不到檔案

**解決方案**:

```yaml
# 確保 checkout 動作包含完整歷史
- uses: actions/checkout@v4
  with:
    fetch-depth: 0

# 驗證路徑存在
- name: Verify Core Structure
  run: |
    ls -la root-system-core/
    ls -la root-system-core/ci/
    ls -la root-system-core/governance/
```

### 問題 3: 相對路徑問題

**症狀**: 執行腳本時找不到相對路徑的檔案

**解決方案**:

```bash
# 使用絕對路徑或從專案根目錄執行
cd "$(git rev-parse --show-toplevel)"
./core/supplychain/scripts/auto_fix.sh
```

## 回滾計劃

如果需要回滾:

1. **恢復配置檔案**

   ```bash
   git checkout HEAD~1 -- package.json
   git checkout HEAD~1 -- Makefile
   git checkout HEAD~1 -- .github/workflows/
   ```

2. **恢復程式碼引用**

   ```bash
   git revert <commit-hash>
   ```

3. **重新部署**
   ```bash
   npm install
   npm run build
   # 部署到環境
   ```

## 進度追蹤

| 階段               | 開始日期   | 完成日期   | 負責人 | 狀態      |
| ------------------ | ---------- | ---------- | ------ | --------- |
| 階段 1: 整合完成   | 2025-11-06 | 2025-11-06 | System | ✅ 完成   |
| 階段 2: 配置更新   |            |            |        | ⏳ 待處理 |
| 階段 3: CI/CD 更新 |            |            |        | ⏳ 待處理 |
| 階段 4: 文檔更新   |            |            |        | ⏳ 待處理 |
| 階段 5: 程式碼引用 |            |            |        | ⏳ 待處理 |
| 階段 6: 測試驗證   |            |            |        | ⏳ 待處理 |
| 階段 7: 部署監控   |            |            |        | ⏳ 待處理 |
| 階段 8: 清理歸檔   |            |            |        | ⏳ 待處理 |

## 下一步行動

1. **立即**: 完成階段 2 (配置更新)
2. **本週**: 完成階段 3 和 4 (CI/CD 和文檔更新)
3. **下週**: 完成階段 5 和 6 (程式碼更新和測試)
4. **兩週內**: 完成階段 7 (部署)
5. **一個月內**: 完成階段 8 (清理)

## 參考資源

- [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) - 詳細整合指南
- [CI_CD_INTEGRATION.md](./CI_CD_INTEGRATION.md) - CI/CD 整合參考
- [CORE_INTEGRATION.md](./CORE_INTEGRATION.md) - Core 整合說明
- [core/README.md](./core/README.md) - Core 模組文檔
- [core/CORE_STRUCTURE.md](./core/CORE_STRUCTURE.md) - Core 架構詳情

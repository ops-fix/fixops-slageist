# GitHub Actions 工作流程中心

## 🎯 重大更新 (2025-11-09)

**✅ CI/CD 重新設計完成**: 成功將 **56 個工作流程整合為 5 個統一流水線** (減少 91%)

- ✅ 消除工作流程衝突和重複
- ✅ 新增 AI 驅動的自我修復能力
- ✅ CI 警報從 10+ 降至接近零
- 📖 完整詳情請見 [WORKFLOW_REDESIGN_COMPLETE.md](./WORKFLOW_REDESIGN_COMPLETE.md)

---

## 📋 統一工作流程架構

基於 **01-core L1-L5 成熟度模型**設計的 5 個核心流水線：

### 1. 🚀 Core CI Pipeline - 核心 CI 流水線

**文件**: `ci-core-unified.yml`

**功能**:

- 代碼質量檢查 (TypeScript, ESLint, Prettier)
- 單元測試與覆蓋率
- 構建驗證
- AI 故障分析

**觸發條件**:

- Push 到 main/develop/feature/copilot 分支
- Pull Request 到 main/develop

**關鍵特性**:

- ✅ 智能預檢查 - 只運行必要的步驟
- ✅ 並行執行 - 最大化效率
- ✅ AI 自動分析失敗原因
- ✅ 詳細的摘要報告

---

### 2. 🏛️ Governance & Compliance - 治理與合規流水線

**文件**: `governance-unified.yml`

**功能**:

- 模組結構驗證 (L1-L5)
- 架構合規檢查
- OPA/Conftest 策略驗證
- AI 治理事件處理
- 自動修復低風險問題

**觸發條件**:

- Push/PR 到核心目錄
- 每日定時檢查 (02:00 UTC)
- 手動觸發

**執行級別**:

```yaml
enforcement-level:
  - advisory # 僅建議
  - enforce # 強制執行
  - strict # 嚴格模式
```

---

### 3. 🔐 Security & Supply Chain - 安全與供應鏈流水線

**文件**: `security-unified.yml`

**功能**:

- SAST 靜態應用安全測試 (Semgrep)
- SCA 軟件組成分析 (npm audit)
- 秘密檢測 (TruffleHog)
- 容器安全掃描 (Trivy)
- SBOM 生成 (CycloneDX)
- 風險評分與安全門檻

**觸發條件**:

- Push/PR
- 每週定時掃描 (Monday 02:00 UTC)
- 手動觸發

**掃描級別**:

```yaml
scan-level:
  - quick # 快速掃描
  - standard # 標準掃描
  - comprehensive # 全面掃描
```

---

### 4. 🚀 Deployment & Operations - 部署與運維流水線

**文件**: `deployment-unified.yml`

**功能**:

- 預部署檢查
- 配置漂移檢測
- 分層部署 (L1-L5)
- 環境管理
- 滾動更新

**觸發條件**:

- Push 到 main (自動部署到 staging)
- 手動觸發 (選擇環境)

**部署選項**:

```yaml
environment: [staging, production]
tier: [L1, L2, L3, L4, L5]
```

---

### 5. 🤖 Automation & Self-Healing Monitor - 自動化與自愈監控

**文件**: `automation-monitor.yml`

**功能**:

- 工作流程健康檢查
- 知識庫自動更新
- 自愈機制
- 系統健康報告

**觸發條件**:

- 每 6 小時定時執行
- 手動觸發

**監控動作**:

```yaml
action:
  - check # 健康檢查
  - heal # 執行修復
  - report # 生成報告
```

---

## 📁 目錄結構

```
.github/
├── workflows/                          # GitHub Actions 工作流程
│   ├── ci-core-unified.yml            # 核心 CI 流水線
│   ├── governance-unified.yml         # 治理與合規流水線
│   ├── security-unified.yml           # 安全與供應鏈流水線
│   ├── deployment-unified.yml         # 部署與運維流水線
│   └── automation-monitor.yml         # 自動化監控流水線
├── actions/                            # 自定義 GitHub Actions
├── agents/                             # AI 代理配置
├── KB.md                              # 知識庫文檔
├── WORKFLOW_REDESIGN_COMPLETE.md      # 重新設計完整報告
├── WORKFLOW_CLEANUP_PLAN.md           # 清理計劃
└── README.md                          # 本文檔
```

---

## 🚀 快速開始

### 手動觸發工作流程

```bash
# 運行核心 CI
gh workflow run ci-core-unified.yml

# 運行治理檢查（嚴格模式）
gh workflow run governance-unified.yml \
  -f enforcement-level=strict \
  -f scan-scope=full-repository

# 運行安全掃描（全面掃描）
gh workflow run security-unified.yml \
  -f scan-level=comprehensive

# 部署到 staging (L3 層級)
gh workflow run deployment-unified.yml \
  -f environment=staging \
  -f tier=L3

# 執行健康檢查與修復
gh workflow run automation-monitor.yml \
  -f action=heal
```

### 本地開發測試

```bash
# 安裝依賴
npm ci

# 運行本地質量檢查
npm run lint
npx tsc --noEmit
npx prettier --check .

# 運行測試
npm test

# 構建
npm run build
```

---

## 📊 工作流程狀態監控

### 查看工作流程運行狀態

```bash
# 查看最近的運行
gh run list --limit 20

# 查看特定工作流程
gh run list --workflow=ci-core-unified.yml

# 查看運行詳情
gh run view <run-id>

# 查看失敗日誌
gh run view <run-id> --log-failed
```

### 工作流程指標

- **平均執行時間**: 5-15 分鐘 (根據變更範圍)
- **並行作業數**: 3-5 個
- **成功率目標**: > 95%
- **自動修復率**: > 80% (低風險問題)

---

## 🛠️ 故障排除

### CI 失敗處理流程

1. **查看 AI 故障分析**
   - CI 失敗時自動生成分析報告
   - 檢查 `failure-analysis` artifact

2. **常見問題與解決方案**

   **TypeScript 錯誤**:

   ```bash
   npm run type-check
   # 修復類型錯誤後重新提交
   ```

   **ESLint 錯誤**:

   ```bash
   npm run lint -- --fix
   git add .
   git commit -m "fix: ESLint issues"
   ```

   **測試失敗**:

   ```bash
   npm test
   # 修復測試後重新提交
   ```

   **構建失敗**:

   ```bash
   npm ci
   npm run build
   # 檢查構建日誌
   ```

3. **手動重試**
   ```bash
   gh run rerun <run-id>
   ```

### 治理問題處理

**模組結構問題**:

- 檢查 `module-validation-report` artifact
- 確保每個 L\* 目錄都有 `module.yaml`
- 遵循命名規範（小寫、使用連字符）

**架構合規問題**:

- 檢查層級依賴關係
- 確保不違反 L1-L5 架構原則

### 安全問題處理

**高風險漏洞**:

1. 查看 `security-gate` 報告
2. 優先處理 CRITICAL 和 HIGH 級別
3. 更新依賴或應用補丁
4. 重新運行安全掃描驗證

**依賴漏洞**:

```bash
npm audit
npm audit fix
# 或手動更新特定包
npm update <package-name>
```

---

## 📚 相關文檔

### 核心文檔

- [01-core README](../01-core/README.md) - 核心架構設計
- [TIER_STRUCTURE_GUIDE](../TIER_STRUCTURE_GUIDE.md) - L1-L5 成熟度模型
- [MODULE_CATALOG](../MODULE_CATALOG.md) - 模組目錄
- [OPERATIONS_MANUAL](../OPERATIONS_MANUAL.md) - 運維手冊

### 工作流程文檔

- [WORKFLOW_REDESIGN_COMPLETE](./WORKFLOW_REDESIGN_COMPLETE.md) - 重新設計完整報告
- [WORKFLOW_CLEANUP_PLAN](./WORKFLOW_CLEANUP_PLAN.md) - 原始清理計劃
- [KB.md](./KB.md) - 知識庫

### 開發與協作文檔

- [CODE_REVIEW_GUIDE](./CODE_REVIEW_GUIDE.md) - 代碼審查指南（含 Copilot 使用）
- [copilot-instructions.md](./copilot-instructions.md) - GitHub Copilot 配置與最佳實踐
- [CI-FAILURE-HANDLING](./CI-FAILURE-HANDLING.md) - CI 失敗處理指南
- [AUTO-FIX-GUIDE](./AUTO-FIX-GUIDE.md) - 自動修復指南

### GitHub Actions 資源

- [GitHub Actions 官方文檔](https://docs.github.com/en/actions)
- [Workflow 語法](https://docs.github.com/en/actions/reference/workflow-syntax-for-github-actions)
- [GitHub CLI](https://cli.github.com/)

---

## 🔐 權限與安全

### 工作流程權限

所有工作流程遵循**最小權限原則**:

```yaml
permissions:
  contents: read # 讀取代碼
  pull-requests: write # PR 評論
  checks: write # 檢查狀態
  issues: write # Issue 管理（限特定流水線）
  security-events: write # 安全事件（限安全流水線）
```

### Secrets 管理

- ❌ **禁止**在工作流程中硬編碼秘密
- ✅ 使用 GitHub Secrets 存儲敏感信息
- ✅ 定期輪換 tokens 和 keys
- ✅ 使用秘密掃描工具驗證

---

## 📈 持續改進

### 短期目標 (1-2 週)

- [ ] 監控新工作流程執行情況
- [ ] 收集團隊反饋
- [ ] 優化執行時間
- [ ] 完善錯誤處理

### 中期目標 (1 個月)

- [ ] 增強 AI 分析能力
- [ ] 擴展自愈機制
- [ ] 集成更多安全工具
- [ ] 建立 SLA 監控

### 長期目標 (3 個月)

- [ ] 實現完全自主運維 (L5)
- [ ] 機器學習故障預測
- [ ] 跨倉庫治理能力
- [ ] 建立最佳實踐模板

---

## 🤝 貢獻指南

### 修改工作流程

1. 創建功能分支
2. 修改工作流程文件
3. 本地測試（如可能）
4. 提交 PR 並說明變更原因
5. 等待自動檢查通過
6. 請求審核

### 最佳實踐

- ✅ 保持工作流程簡潔明了
- ✅ 添加適當的注釋和文檔
- ✅ 使用可復用的 actions
- ✅ 設置合理的超時時間
- ✅ 提供清晰的錯誤信息
- ❌ 避免不必要的複雜性

---

## 📞 支援

- **團隊**: Platform Engineering Team
- **文檔**: 本 README 及相關文檔
- **Issues**: [GitHub Issues](https://github.com/root-gov-dev/ops-core-root-system/issues)

---

**最後更新**: 2025-11-09  
**維護者**: GitHub Copilot & Platform Team  
**版本**: 2.0 (統一架構)

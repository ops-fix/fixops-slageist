# 版本規則與相容性政策

## 語義化版本 (Semantic Versioning)

本專案採用語義化版本規範：`MAJOR.MINOR.PATCH`

### 版本號規則

- **MAJOR (主版本號)**：不兼容的 API 變更、架構重大改動
- **MINOR (次版本號)**：向下兼容的功能新增或重大改進
- **PATCH (修訂號)**：向下兼容的缺陷修復

### 範例

- `1.0.0` → `1.0.1`：修復 bug，完全兼容
- `1.0.0` → `1.1.0`：新增功能，向下兼容
- `1.0.0` → `2.0.0`：架構變更，不兼容

## 版本生命週期

### 版本狀態

| 狀態           | 說明       | 支援期限           |
| -------------- | ---------- | ------------------ |
| **Alpha**      | 實驗性版本 | 不保證穩定性       |
| **Beta**       | 測試版本   | 功能凍結，修復 bug |
| **Stable**     | 穩定版本   | 長期支援 (LTS)     |
| **Deprecated** | 已棄用     | 6 個月後移除       |
| **Retired**    | 已退役     | 不再支援           |

### 支援政策

- **LTS 版本**：支援 2 年（安全更新 + 缺陷修復）
- **標準版本**：支援 6 個月
- **棄用通知**：至少提前 6 個月通知

## 相容性政策

### API 相容性

- **v1alpha1**：不保證穩定，可能隨時變更
- **v1beta1**：相對穩定，儘量保持兼容
- **v1**：穩定版本，保證向下兼容

### 配置相容性

- **配置文件格式**：向下兼容，新版本可讀取舊版本配置
- **破壞性變更**：需要 MAJOR 版本升級
- **棄用欄位**：至少保留 2 個 MINOR 版本

### CRD 相容性

- **新增欄位**：向下兼容（Optional 欄位）
- **移除欄位**：需要 MAJOR 版本升級
- **欄位類型變更**：需要 MAJOR 版本升級

## 升級指南

### 升級前檢查清單

1. ✓ 閱讀 CHANGELOG
2. ✓ 檢查破壞性變更
3. ✓ 備份現有配置
4. ✓ 在影子環境中測試
5. ✓ 準備回滾計畫

### 升級步驟

#### PATCH 升級（例如：1.0.0 → 1.0.1）

```bash
# 1. 更新模組版本
vim envs/prod/.architect.modules.yaml

# 2. 應用更新（自動滾動更新）
kubectl apply -f envs/prod/.architect.modules.yaml

# 3. 驗證健康狀態
make verify
```

#### MINOR 升級（例如：1.0.0 → 1.1.0）

```bash
# 1. 閱讀升級指南
cat docs/upgrades/1.0-to-1.1.md

# 2. 在影子環境中測試
make test-upgrade ENV=shadow

# 3. 執行升級（Canary 發布）
make upgrade VERSION=1.1.0

# 4. 監控指標與告警
make monitor
```

#### MAJOR 升級（例如：1.x.x → 2.0.0）

```bash
# 1. 詳細閱讀遷移指南
cat docs/migrations/v1-to-v2.md

# 2. 評估影響範圍
make assess-upgrade-impact

# 3. 執行預升級檢查
make pre-upgrade-check

# 4. 創建完整備份
make backup

# 5. 執行升級（Progressive Canary）
make major-upgrade VERSION=2.0.0

# 6. 驗證所有功能
make test-e2e

# 7. 如有問題，執行回滾
make rollback
```

## 回滾策略

### 自動回滾觸發條件

- Error Rate > 1%
- Latency p99 > 500ms
- Availability < 99%
- Fitness Score < 0.85

### 手動回滾

```bash
# 回滾到上一個版本
make rollback

# 回滾到特定版本
make rollback VERSION=1.0.5
```

## 版本追蹤

### 模組版本矩陣

| Component          | v1.0.x | v1.1.x | v2.0.x |
| ------------------ | ------ | ------ | ------ |
| Control Plane      | ✓      | ✓      | ✓      |
| OPA Engine         | 0.58.0 | 0.60.0 | 0.62.0 |
| Gate Executor      | ✓      | ✓      | ✓      |
| Provenance Manager | ✓      | ✓      | ✓      |
| Healing Engine     | ✓      | ✓      | ✓      |

### 依賴版本

- **Kubernetes**: 1.28+
- **Istio**: 1.20+
- **Vault**: 1.15+
- **OPA**: 0.58+

## 棄用政策

### 棄用通知

棄用功能將在以下位置通知：

1. Release Notes
2. API 響應中的 `Deprecated` 標頭
3. 日誌中的 Warning 級別訊息
4. 文檔中的明顯標記

### 棄用時間表

```
T+0:   宣布棄用
T+3個月: 開始顯示棄用警告
T+6個月: 預設禁用（可手動啟用）
T+12個月: 完全移除
```

## 實驗性功能

實驗性功能標記為 `alpha` 或 `beta`：

- **Alpha**: 預設禁用，可能隨時變更或移除
- **Beta**: 預設啟用，向穩定版演進

### 啟用實驗性功能

```yaml
# envs/prod/.architect.config.yaml
spec:
  experimental_features:
    quantum_resistant_crypto: true # Alpha
    ai_driven_policy_generation: true # Beta
```

## 版本發布流程

1. **開發** → feature branch
2. **測試** → dev environment
3. **預發布** → staging environment
4. **發布候選 (RC)** → rc branch (2 週穩定期)
5. **正式發布** → main branch + Git tag
6. **部署到生產** → Progressive Canary (5% → 25% → 50% → 100%)

## 變更日誌

所有版本變更記錄於 `CHANGELOG.md`，包含：

- ✨ **New Features**: 新功能
- 🐛 **Bug Fixes**: 缺陷修復
- 💥 **Breaking Changes**: 破壞性變更
- 📚 **Documentation**: 文檔更新
- ⚡ **Performance**: 性能優化
- 🔒 **Security**: 安全修復

## 聯絡

版本相關問題請聯繫：

- **架構問題**: architecture@enterprise.com
- **升級支援**: platform-team@enterprise.com
- **緊急回滾**: oncall@enterprise.com

---

**原則**: 穩定性優先，向下兼容，漸進式演化。

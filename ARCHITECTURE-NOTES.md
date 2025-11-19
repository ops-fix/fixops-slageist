# AI Architect 平台架構說明

## 🔒 封閉環境驗證通道

**重要提醒**: 本專案的驗證通道是為封閉環境架構設計，在開放環境中可能無法正常運行。

### 📁 核心目錄結構

```
src/                          # 🚨 封閉環境驗證通道 - 請勿輕易重組
├── modules/                  # 治理模組核心
├── config/                   # 治理配置
├── ai-architect/            # AI 架構師模組
├── components/              # React UI 組件
├── pages/                   # 前端頁面
└── ... (其他核心組件)
```

### 🎯 已識別的結構問題

#### 重複的空資料夾

- `infra/` vs `infrastructure/` (皆為基礎設施，但內容不同)
- `ci/` vs `ci-cd/` (CI/CD 相關，但內容不同)
- `monitoring/` vs `observability/` (監控相關，但內容不同)
- `security/` vs `secrets/` vs `policies/` (安全相關，分散)

#### UI 組件分類

- **業務組件**: `AIGovernanceDashboard`, `ComplianceScanner`, `AIArchitectPanel`
- **基礎組件**: `src/components/ui/` (shadcn/ui 組件庫)
- **頁面組件**: `src/pages/` 目錄

### ⚠️ 重組建議

由於驗證通道的特殊性，建議：

1. **暫緩大規模重組** - 等驗證通道在開放環境中穩定運行後再進行
2. **僅做文檔整理** - 明確標註各目錄用途和依賴關係
3. **保持現有結構** - 避免破壞封閉環境的配置

### 🔄 未來重組時機

建議在以下條件滿足後再進行重組：

- [ ] 驗證通道在開放環境中測試通過
- [ ] 完整的測試覆蓋建立
- [ ] 封閉環境部署文檔完善

---

_文檔更新時間: 2025-11-01_
_作者: GitHub Copilot_

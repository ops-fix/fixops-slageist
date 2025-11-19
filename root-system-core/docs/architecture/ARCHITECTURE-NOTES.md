# AI Architect 平台架構說明

## ✅ 重組完成狀態

**重要更新**: 專案已完成從 `src/` 到 `root-system-core/` 和 `app/` 的重組。

### 📁 新目錄結構

```
core/                         # 治理平台基礎層
├── modules/                  # 治理目標 (UI, K8s, TS, Hooks)
├── governance/              # 11層治理系統
├── intelligence/            # AI 感知 (模式檢測)
├── interaction/             # 架構師接口
├── observability/           # 指標和日誌
└── supplychain/             # SBOM, 證明, 驗證

app/                          # 架構師觀察界面
├── pages/                    # 儀表板和主頁
├── App.tsx                   # 路由器
└── main.tsx                  # 入口點
```

### 🎯 已識別的結構問題

#### 重複的空資料夾

- `infra/` vs `infrastructure/` (皆為基礎設施，但內容不同)
- `ci/` vs `ci-cd/` (CI/CD 相關，但內容不同)
- `monitoring/` vs `observability/` (監控相關，但內容不同)
- `security/` vs `secrets/` vs `policies/` (安全相關，分散)

#### UI 組件分類

- **業務組件**: `AIGovernanceDashboard`, `ComplianceScanner`, `AIArchitectPanel`
- **基礎組件**: 已遷移到 `regulatory-agency-proxy/web/libs/ui/` (shadcn/ui 組件庫)
- **頁面組件**: `app/pages/` 目錄

### ✅ 重組完成狀態

重組已完成：

1. ✅ **核心治理邏輯** - 已遷移到 `root-system-core/` 目錄
2. ✅ **觀察界面** - 已遷移到 `app/` 目錄  
3. ✅ **Web 應用** - 已組織到 `regulatory-agency-proxy/web/` 目錄
4. ✅ **舊 src/ 目錄** - 已刪除

### 📋 參考文檔

完整重組文檔請參閱：
- `RESTRUCTURE_COMPLETE.md` - 重組完成報告
- `root-system-core/README.md` - 核心平台文檔

---

_文檔更新時間: 2025-11-04_
_作者: GitHub Copilot_

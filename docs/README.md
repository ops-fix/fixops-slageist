# 📖 系統文檔導航
# System Documentation Index

> **快速找到你需要的文檔**

---

## 🎯 我想要...

### 💬 與系統對話
- **[如何在 GitHub 與系統對話](./HOW_TO_TALK_TO_SYSTEM.md)** - 完整的系統互動指南
  - 使用 Discussions、Issues、PR Comments
  - `@system`、`@ai`、`@名城` 等呼叫方式
  - 實際範例和最佳實踐

### 🔄 了解工作流程整合
- **[工作流程整合文檔](./WORKFLOW_INTEGRATION.md)** - 詳細的工作流程整合狀態
  - GitHub Actions 工作流程分類與整合狀態
  - Heartbeat 系統整合說明
  - 整合方法和最佳實踐
  
- **[工作流程整合架構圖](./workflow-integration-diagram.md)** - 視覺化架構圖
  - 完整的架構圖和數據流
  - 事件流動和時序圖
  - 網絡拓撲圖

### 🏗️ 理解系統架構
- **[系統整合架構](./guides/SYSTEM_INTEGRATION.md)** - Docker Compose 微服務架構
  - 網路拓撲和服務間通信
  - 啟動和監控指南
  - Tier 整合狀態

- **[README](../README.md)** - 專案總覽
  - 分層架構 (Tier Architecture)
  - L1-L5 成熟度等級
  - 快速開始指南

### 🚀 開始使用
- **[部署指南](./guides/DeploymentGuide.txt)** - 部署說明
- **[Tier 結構指南](./reference/TIER_STRUCTURE_GUIDE.md)** - Tier 架構詳解
- **[操作手冊](./reference/OPERATIONS_MANUAL.md)** - 運維操作指南

### 📊 查看專案狀態
- **[產品路線圖](./reference/PRODUCT_ROADMAP.md)** - 產品發展計劃
- **[更新日誌](../CHANGELOG.md)** - 版本更新記錄
- **[安全政策](../SECURITY.md)** - 安全性政策與報告

---

## 📚 文檔分類

### 系統對話與整合 🤖
| 文檔 | 描述 | 狀態 |
|------|------|------|
| [HOW_TO_TALK_TO_SYSTEM.md](./HOW_TO_TALK_TO_SYSTEM.md) | 如何與系統對話 | ✅ 完整 |
| [WORKFLOW_INTEGRATION.md](./WORKFLOW_INTEGRATION.md) | 工作流程整合狀態 | ✅ 完整 |
| [workflow-integration-diagram.md](./workflow-integration-diagram.md) | 整合架構圖 | ✅ 完整 |

### 架構與設計 🏗️
| 文檔 | 描述 | 狀態 |
|------|------|------|
| [SYSTEM_INTEGRATION.md](./guides/SYSTEM_INTEGRATION.md) | 系統整合架構 | ✅ 完整 |
| [TIER_STRUCTURE_GUIDE.md](./reference/TIER_STRUCTURE_GUIDE.md) | Tier 結構指南 | ✅ 完整 |
| [GOVERNANCE.manifest.json](../GOVERNANCE.manifest.json) | 治理清單 | ✅ 完整 |

### 入門與使用 🚀
| 文檔 | 描述 | 狀態 |
|------|------|------|
| [README.md](../README.md) | 專案總覽 | ✅ 完整 |
| [DeploymentGuide.txt](./guides/DeploymentGuide.txt) | 部署指南 | ✅ 完整 |
| [OPERATIONS_MANUAL.md](./reference/OPERATIONS_MANUAL.md) | 運維手冊 | ✅ 完整 |

### 專案管理 📊
| 文檔 | 描述 | 狀態 |
|------|------|------|
| [PRODUCT_ROADMAP.md](./reference/PRODUCT_ROADMAP.md) | 產品路線圖 | ✅ 完整 |
| [CHANGELOG.md](../CHANGELOG.md) | 更新日誌 | ✅ 完整 |
| [SECURITY.md](../SECURITY.md) | 安全政策 | ✅ 完整 |

---

## 🔍 常見問題快速導航

### Q: 如何與系統互動？
➡️ 參考 **[HOW_TO_TALK_TO_SYSTEM.md](./HOW_TO_TALK_TO_SYSTEM.md)**

### Q: 現在的工作流程全都指向 Heartbeat 嗎？
➡️ 參考 **[WORKFLOW_INTEGRATION.md](./WORKFLOW_INTEGRATION.md)** - 答案：23/49 (47%) 已整合

### Q: 如何啟動整個系統？
➡️ 參考 **[SYSTEM_INTEGRATION.md](../SYSTEM_INTEGRATION.md)** 的「啟動系統」章節

### Q: Heartbeat 系統是什麼？
➡️ 參考 **[WORKFLOW_INTEGRATION.md](./WORKFLOW_INTEGRATION.md)** 的「心跳系統概述」

### Q: 如何整合新的工作流程？
➡️ 參考 **[WORKFLOW_INTEGRATION.md](./WORKFLOW_INTEGRATION.md)** 的「如何整合工作流程」

### Q: 系統的分層架構是什麼？
➡️ 參考 **[README.md](../README.md)** 和 **[TIER_STRUCTURE_GUIDE.md](../TIER_STRUCTURE_GUIDE.md)**

---

## 📖 完整文檔列表

```
docs/
├── 🤖 系統互動
│   ├── HOW_TO_TALK_TO_SYSTEM.md           # 如何與系統對話
│   ├── WORKFLOW_INTEGRATION.md            # 工作流程整合文檔
│   └── workflow-integration-diagram.md    # 整合架構圖
│
├── 📘 guides/                             # 使用指南
│   ├── FIXOPS_INTEGRATION_GUIDE.md        # FixOps 整合指南
│   ├── SYSTEM_INTEGRATION.md              # 系統整合架構
│   ├── AUTOMATION_PLAYBOOK.md             # 自動化手冊
│   └── DeploymentGuide.txt                # 部署指南
│
├── 📚 reference/                          # 參考文檔
│   ├── OPERATIONS_MANUAL.md               # 運維手冊
│   ├── MODULE_CATALOG.md                  # 模組目錄
│   ├── TIER_STRUCTURE_GUIDE.md            # Tier 結構指南
│   ├── CONFIGURATION_REFERENCE.md         # 配置參考
│   ├── PRODUCT_ROADMAP.md                 # 產品路線圖
│   ├── FileDescription.txt                # 檔案說明
│   └── KB_FILE_MANIFEST.txt               # 知識庫清單
│
├── 📊 reports/                            # 狀態報告
│   ├── *_REPORT.md                        # 各種報告
│   ├── *_COMPLETE.md                      # 完成報告
│   ├── *_ANALYSIS.md                      # 分析報告
│   └── *_ASSESSMENT.md                    # 評估報告
│
├── 🗂️ archive/                            # 歸檔文檔
│   └── (舊版文檔)
│
├── 📖 RUNBOOKS/                           # 操作手冊
│   └── (操作指南)
│
└── README.md                              # 文檔導航（本文件）

根目錄/
├── 📘 核心文檔
│   ├── README.md                          # 專案總覽
│   ├── CHANGELOG.md                       # 更新日誌
│   ├── SECURITY.md                        # 安全政策
│   └── GOVERNANCE.manifest.json           # 治理清單
│
└── 🎨 其他
    ├── LICENSE                            # 授權條款
    └── NOTICE                             # 聲明

scripts/
├── validation/                            # 驗證腳本
│   ├── check-01-core-policies.sh
│   ├── verify-all-modules.sh
│   └── verify-structure.sh
│
├── deployment/                            # 部署腳本
│   ├── create-tier-structure.sh
│   └── migrate-to-core-structure.sh
│
└── maintenance/                           # 維護腳本
    ├── start-system.sh
    ├── restart-backend.sh
    └── watch-consciousness.sh
```

---

## 🛠️ 技術文檔

### 核心服務 (01-core)
- **身份服務**: `01-core/identity/`
- **生命週期**: `01-core/lifecycle/`
  - **FixOpsSLAgeist**: `01-core/lifecycle/fixops-slageist/` - SLA監控與運維智能服務
- **契約**: `01-core/contracts/`

### AI 服務 (02-intelligence)
- **AI 代理**: `02-intelligence/agents/`
- **模型註冊**: `02-intelligence/model-registry/`

### 治理 (03-ai-governance)
- **策略評估器**: `03-ai-governance/policy-evaluator/`
- **自動修復**: `03-ai-governance/auto-remediator/`

### 平台 (04-platform)
- **Operators**: `04-platform/operators/`
- **運行時**: `04-platform/runtime/`

### 應用 (05-applications)
- **前端**: `root-system-core/apps/frontend/`
- **後端**: `root-system-core/apps/backend/`

### 文檔網站 (12-documentation)
- **MkDocs 網站**: `12-documentation/docs-site/`
- **設計決策**: `12-documentation/design-decisions/`
- **變更日誌**: `12-documentation/changelogs/`

---

## 🌐 外部資源

### GitHub
- **Repository**: https://github.com/root-gov-dev/ops-core-root-system
- **Discussions**: https://github.com/root-gov-dev/ops-core-root-system/discussions
- **Issues**: https://github.com/root-gov-dev/ops-core-root-system/issues
- **Actions**: https://github.com/root-gov-dev/ops-core-root-system/actions

### 本地服務
- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost:8080
- **Heartbeat**: http://localhost:3010
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3005

---

## 🎯 建議閱讀順序

### 新手入門
1. **[README.md](../README.md)** - 了解專案概況
2. **[OPERATIONS_MANUAL.md](./reference/OPERATIONS_MANUAL.md)** - 運維手冊
3. **[HOW_TO_TALK_TO_SYSTEM.md](./HOW_TO_TALK_TO_SYSTEM.md)** - 學習如何與系統互動

### 開發者
1. **[TIER_STRUCTURE_GUIDE.md](./reference/TIER_STRUCTURE_GUIDE.md)** - 理解架構
2. **[SYSTEM_INTEGRATION.md](./guides/SYSTEM_INTEGRATION.md)** - 了解系統整合
3. **[WORKFLOW_INTEGRATION.md](./WORKFLOW_INTEGRATION.md)** - 學習工作流程整合

### 維護者
1. **[WORKFLOW_INTEGRATION.md](./WORKFLOW_INTEGRATION.md)** - 了解整合狀態
2. **[workflow-integration-diagram.md](./workflow-integration-diagram.md)** - 查看架構圖
3. **[SECURITY.md](../SECURITY.md)** - 檢查安全狀態

---

## 📝 文檔更新

### 最近更新
- **2025-11-17**: 重新組織根目錄結構
  - 將指南文檔移至 `docs/guides/`
  - 將參考文檔移至 `docs/reference/`
  - 將報告移至 `docs/reports/`
  - 將腳本移至 `scripts/` 子目錄
  - 精簡根目錄，只保留核心文件
- **2025-11-07**: 創建工作流程整合文檔套件
  - 新增 `WORKFLOW_INTEGRATION.md`
  - 新增 `workflow-integration-diagram.md`
  - 更新 `HOW_TO_TALK_TO_SYSTEM.md`
  - 創建本導航文件

### 貢獻指南
如需更新文檔，請：
1. Fork 專案
2. 創建文檔分支
3. 更新相關文檔
4. 提交 Pull Request
5. 標記 `documentation` 標籤

---

## 💡 提示

- 📱 所有文檔均支持 Markdown 格式
- 🔍 使用 `Ctrl+F` 或 `Cmd+F` 快速搜索
- 🔗 點擊文檔內的連結可快速跳轉
- 💬 有問題？在 [Discussions](https://github.com/root-gov-dev/ops-core-root-system/discussions) 詢問 `@system`

---

**最後更新**: 2025-11-07  
**維護者**: AI Architect Platform Team

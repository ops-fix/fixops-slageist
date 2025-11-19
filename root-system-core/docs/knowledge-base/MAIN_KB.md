# 主知識庫管理文檔 (Main Knowledge Base)

## 📋 文檔概述

**項目名稱**: ArchitectSparkPrototypeDev  
**KB版本**: 2.0.0  
**更新時間**: 2025-11-06 03:08:02 UTC  
**維護團隊**: Platform Governance Team  
**總KB數量**: 57個子目錄KB + 1個主KB

---

## 🎯 知識庫體系架構

本項目採用**分布式知識庫管理模式**，每個子目錄維護獨立的KB.md文檔，由本主KB文檔統一索引和管理。

### 知識庫層次結構

```
MAIN_KB.md (本文檔)
├── AI與架構 (3個KB)
│   ├── ai-ml/KB.md
│   ├── architect/KB.md
│   └── argocd-hooks/KB.md
│
├── 自動化與CI/CD (7個KB)
│   ├── artifacts/KB.md
│   ├── automation-config/KB.md
│   ├── automation-data/KB.md
│   ├── ci/KB.md
│   ├── ci-cd/KB.md
│   ├── compliance/KB.md
│   └── config/KB.md
│
├── 數據與部署 (4個KB)
│   ├── data/KB.md
│   ├── deaxiomized-workflows/KB.md
│   ├── deployment/KB.md
│   └── docs/KB.md
│
├── 治理與策略 (8個KB)
│   ├── examples/KB.md
│   ├── gatekeeper/KB.md
│   ├── gitops/KB.md
│   ├── governance/KB.md
│   ├── kyverno/KB.md
│   ├── platform-governance/KB.md
│   ├── policies/KB.md
│   └── registry/KB.md
│
├── 基礎設施 (5個KB)
│   ├── infra/KB.md
│   ├── infrastructure/KB.md
│   ├── intelligent-automation/KB.md
│   ├── manifests/KB.md
│   └── namespaces/KB.md
│
├── 監控與可觀測性 (3個KB)
│   ├── metadata/KB.md
│   ├── monitoring/KB.md
│   └── observability/KB.md
│
├── 平台與運維 (2個KB)
│   ├── operations/KB.md
│   └── platform/KB.md
│
├── 安全與密鑰 (4個KB)
│   ├── scripts/KB.md
│   ├── secrets/KB.md
│   ├── security/KB.md
│   └── supplychain/KB.md
│
├── 開發與測試 (5個KB)
│   ├── skills/KB.md
│   ├── src/KB.md
│   ├── templates/KB.md
│   ├── tests/KB.md
│   └── tools/KB.md
│
└── 其他 (16個KB)
    └── regulatory-agency-proxy/app-web-frontend-monorepo/apps/console/KB.md
    └── regulatory-agency-proxy/app-web-frontend-monorepo/web/apps/console/KB.md
    └── regulatory-agency-proxy/gov-admission-gatekeeper-policies/KB.md
    └── regulatory-agency-proxy/gov-admission-kyverno-policies/KB.md
    └── regulatory-agency-proxy/gov-enterprise-governance-framework/KB.md
    └── regulatory-agency-proxy/gov-k8s-resource-policies/KB.md
    └── regulatory-agency-proxy/gov-k8s-resource-policies/policies-k8s/KB.md
    └── regulatory-agency-proxy/k8s-namespace-foundation-configs/namespace/KB.md
    └── regulatory-agency-proxy/k8s-resource-manifests-examples/KB.md
    └── regulatory-agency-proxy/ops-incident-change-capacity-mgmt/KB.md
    └── regulatory-agency-proxy/platform-artifact-registry-harbor/KB.md
    └── regulatory-agency-proxy/platform-gitops-argocd-flux/KB.md
    └── regulatory-agency-proxy/platform-metadata-provenance-lineage/KB.md
    └── regulatory-agency-proxy/policies-k8s/KB.md
    └── regulatory-agency-proxy/tests-k8s-integration-validation/KB.md
    └── regulatory-agency-proxy/tests-k8s-integration-validation/tests-k8s/KB.md
```

---

## 📊 知識庫統計

### 總體統計

| 指標           | 數量       | 說明             |
| -------------- | ---------- | ---------------- |
| **總KB數**     | 57         | 所有子目錄KB文件 |
| **知識庫分類** | 9          | 主要功能分類     |
| **最後更新**   | 2025-11-06 | 自動更新時間     |

### 分類統計

| 分類           | KB數量 |
| -------------- | ------ |
| AI與架構       | 3      |
| 自動化與CI/CD  | 7      |
| 數據與部署     | 4      |
| 治理與策略     | 8      |
| 基礎設施       | 5      |
| 監控與可觀測性 | 3      |
| 平台與運維     | 2      |
| 安全與密鑰     | 4      |
| 開發與測試     | 5      |

---

## 📂 詳細目錄清單

### 按分類索引

#### AI與架構

- [`ai-ml/KB.md`](ai-ml/KB.md)
- [`architect/KB.md`](architect/KB.md)
- [`argocd-hooks/KB.md`](argocd-hooks/KB.md)

#### 自動化與CI/CD

- [`artifacts/KB.md`](artifacts/KB.md)
- [`automation-config/KB.md`](automation-config/KB.md)
- [`automation-data/KB.md`](automation-data/KB.md)
- [`ci/KB.md`](ci/KB.md)
- [`ci-cd/KB.md`](ci-cd/KB.md)
- [`compliance/KB.md`](compliance/KB.md)
- [`config/KB.md`](config/KB.md)

#### 數據與部署

- [`data/KB.md`](data/KB.md)
- [`deaxiomized-workflows/KB.md`](deaxiomized-workflows/KB.md)
- [`deployment/KB.md`](deployment/KB.md)
- [`docs/KB.md`](docs/KB.md)

#### 治理與策略

- [`examples/KB.md`](examples/KB.md)
- [`gatekeeper/KB.md`](gatekeeper/KB.md)
- [`gitops/KB.md`](gitops/KB.md)
- [`governance/KB.md`](governance/KB.md)
- [`kyverno/KB.md`](kyverno/KB.md)
- [`platform-governance/KB.md`](platform-governance/KB.md)
- [`policies/KB.md`](policies/KB.md)
- [`registry/KB.md`](registry/KB.md)

#### 基礎設施

- [`infra/KB.md`](infra/KB.md)
- [`infrastructure/KB.md`](infrastructure/KB.md)
- [`intelligent-automation/KB.md`](intelligent-automation/KB.md)
- [`manifests/KB.md`](manifests/KB.md)
- [`namespaces/KB.md`](namespaces/KB.md)

#### 監控與可觀測性

- [`metadata/KB.md`](metadata/KB.md)
- [`monitoring/KB.md`](monitoring/KB.md)
- [`observability/KB.md`](observability/KB.md)

#### 平台與運維

- [`operations/KB.md`](operations/KB.md)
- [`platform/KB.md`](platform/KB.md)

#### 安全與密鑰

- [`scripts/KB.md`](scripts/KB.md)
- [`secrets/KB.md`](secrets/KB.md)
- [`security/KB.md`](security/KB.md)
- [`supplychain/KB.md`](supplychain/KB.md)

#### 開發與測試

- [`skills/KB.md`](skills/KB.md)
- [`src/KB.md`](src/KB.md)
- [`templates/KB.md`](templates/KB.md)
- [`tests/KB.md`](tests/KB.md)
- [`tools/KB.md`](tools/KB.md)

#### 其他目錄

- [`regulatory-agency-proxy/app-web-frontend-monorepo/apps/console/KB.md`](regulatory-agency-proxy/app-web-frontend-monorepo/apps/console/KB.md)
- [`regulatory-agency-proxy/app-web-frontend-monorepo/web/apps/console/KB.md`](regulatory-agency-proxy/app-web-frontend-monorepo/web/apps/console/KB.md)
- [`regulatory-agency-proxy/gov-admission-gatekeeper-policies/KB.md`](regulatory-agency-proxy/gov-admission-gatekeeper-policies/KB.md)
- [`regulatory-agency-proxy/gov-admission-kyverno-policies/KB.md`](regulatory-agency-proxy/gov-admission-kyverno-policies/KB.md)
- [`regulatory-agency-proxy/gov-enterprise-governance-framework/KB.md`](regulatory-agency-proxy/gov-enterprise-governance-framework/KB.md)
- [`regulatory-agency-proxy/gov-k8s-resource-policies/KB.md`](regulatory-agency-proxy/gov-k8s-resource-policies/KB.md)
- [`regulatory-agency-proxy/gov-k8s-resource-policies/policies-k8s/KB.md`](regulatory-agency-proxy/gov-k8s-resource-policies/policies-k8s/KB.md)
- [`regulatory-agency-proxy/k8s-namespace-foundation-configs/namespace/KB.md`](regulatory-agency-proxy/k8s-namespace-foundation-configs/namespace/KB.md)
- [`regulatory-agency-proxy/k8s-resource-manifests-examples/KB.md`](regulatory-agency-proxy/k8s-resource-manifests-examples/KB.md)
- [`regulatory-agency-proxy/ops-incident-change-capacity-mgmt/KB.md`](regulatory-agency-proxy/ops-incident-change-capacity-mgmt/KB.md)
- [`regulatory-agency-proxy/platform-artifact-registry-harbor/KB.md`](regulatory-agency-proxy/platform-artifact-registry-harbor/KB.md)
- [`regulatory-agency-proxy/platform-gitops-argocd-flux/KB.md`](regulatory-agency-proxy/platform-gitops-argocd-flux/KB.md)
- [`regulatory-agency-proxy/platform-metadata-provenance-lineage/KB.md`](regulatory-agency-proxy/platform-metadata-provenance-lineage/KB.md)
- [`regulatory-agency-proxy/policies-k8s/KB.md`](regulatory-agency-proxy/policies-k8s/KB.md)
- [`regulatory-agency-proxy/tests-k8s-integration-validation/KB.md`](regulatory-agency-proxy/tests-k8s-integration-validation/KB.md)
- [`regulatory-agency-proxy/tests-k8s-integration-validation/tests-k8s/KB.md`](regulatory-agency-proxy/tests-k8s-integration-validation/tests-k8s/KB.md)

---

## 🔄 自動化維護

此文件由 **Auto KB Updater** 自動維護。

### 更新機制

- 監控所有目錄的文件變化
- 自動更新子目錄KB文件
- 自動更新主KB索引
- 零人工干預

### 更新頻率

- 代碼推送時自動觸發
- PR合併時自動更新
- 定期掃描並更新

---

## 📝 使用指南

### 查找KB文件

1. 在上方分類索引中找到對應的功能分類
2. 點擊鏈接直接訪問子目錄KB文件
3. 每個KB文件包含該目錄的詳細信息

### 貢獻指南

- 子目錄KB文件會自動更新，請勿手動修改自動生成部分
- 可以在KB文件的"自定義內容"部分添加補充說明
- 主KB文件完全自動生成，無需手動編輯

---

## 🔗 相關資源

- [項目README](README.md)
- [架構文檔](ARCHITECTURE.md)
- [貢獻指南](CONTRIBUTING.md)
- [安全政策](SECURITY.md)

---

_最後更新: 2025-11-06 03:08:02 UTC_  
_由 Auto KB Updater 自動生成_  
_版本: 2.0.0_

# 檔名建立規範與實施指南

## 規範概述與設計原則

### 背景與目標

在現代企業級系統中，隨著 DevOps、雲原生架構與治理框架的普及，檔案命名已從單純的識別功能演進為系統治理的重要基石。一套完善的檔名建立規範不僅影響開發團隊的協作效率，更直接關係到 CI/CD 工具鏈的自動化程度、Kubernetes 資源管理的一致性，以及企業級稽核與合規要求的滿足。

本規範旨在建立一套可直接採用的檔名建立準則與範本，對齊英文化夾名、分層責任與單一權威規則，並兼顧 URN/URI 的映射與檔名長度調幅建議，確保在治理、K8s 與 CI 工具鏈中能夠一致落地。

### 核心設計原則

#### 1. 英文化與統一風格原則

**語言標準化**：一律使用英文字母與小寫，避免空白與混雜語言，確保跨地區、跨團隊的一致性。此原則符合 Kubernetes 官方建議的命名慣例，其中資源名稱只能包含小寫字母(a-z)、數字(0-9)和連字號(-)。

**風格一致性**：採用固定段落順序與分隔規則，便於跨專案共用與自動化處理。所有檔名皆採用 kebab-case（小寫加連字號）格式，此格式在各種作業系統與工具鏈中均有良好的相容性。

**機器可讀性**：檔名結構必須能被正則表達式精確解析，支援自動化工具的批次處理與驗證需求。每個段落都有明確的語意定義，避免歧義。

#### 2. 分層與職責清楚原則

**職責分離架構**：根目錄下清楚劃分 governance、policies、modules、gates 等責任層，每一層都有明確的職責範圍與管理邊界。這種分層結構參考了企業架構治理的最佳實務，確保不同類型的資源有適當的隔離與組織。

**層級化管理**：各層內再以用途細分，並為溯源與稽核保留專區與 README/索引。每個層級都有自己的命名空間，避免不同職責的檔案產生命名衝突。

**可追溯性設計**：每個檔案都能透過其檔名快速定位到所屬的組織架構、環境範圍與版本資訊，支援完整的變更歷程追蹤與稽核需求。

#### 3. 段落化命名思路

**語意段落結構**：沿用命名治理的 segments 概念來定義檔名段落，維持語意一致與可機器解析性。每個段落都代表特定的維度資訊，例如範圍(scope)、領域(domain)、主題(subject)、用途(purpose)、環境(environment)與版本(version)。

**結構化解析**：檔名採用 `<scope>-<domain>-<subject>-<purpose>[-<env>][-<version>].<ext>` 的固定結構，確保每個段落都能被自動化工具準確識別與提取。

**擴展性考量**：段落結構設計時預留了擴展空間，可根據企業的特殊需求增加或調整段落定義，但核心結構保持穩定。

#### 4. 單一權威對齊原則

**統一規則來源**：檔名規則、環境枚舉與關鍵 token 與 machine-spec.yaml、Gatekeeper、Conftest 保持一致，避免規則分歧造成的維護困難與錯誤風險。

**工具鏈整合**：所有自動化工具都從同一個權威來源讀取規則定義，確保 CI/CD 流程、Kubernetes 准入控制器與策略引擎使用相同的驗證標準。

**版本化管理**：規則定義本身也遵循版本化管理，當規則需要演進時，可以透過版本控制確保向後相容性與平滑遷移。

### 適用範圍與效益

本規範適用於企業級的 DevOps 環境，特別是使用 Kubernetes、GitOps 與政策即代碼(Policy as Code)的組織。預期效益包括：

- **提升自動化程度**：標準化的檔名結構支援更精確的自動化工具開發
- **降低維護成本**：一致的命名規範減少因命名不當造成的錯誤與返工
- **增強合規能力**：完整的可追溯性設計滿足企業級稽核與合規要求
- **促進團隊協作**：清晰的命名邏輯降低新成員的學習成本與溝通障礙

## 檔名語法規範

### 建議檔名語法結構

#### 核心語法定義

本規範採用以下標準化檔名語法：

```
<scope>-<domain>-<subject>-<purpose>[-<env>][-<version>].<ext>
```

此語法結構基於 kebab-case（小寫加連字號）命名慣例，確保在各種作業系統、容器環境與 CI/CD 工具中都能良好運作。方括號內的段落為可選項目，可根據實際需求決定是否包含。

#### 語法特點與優勢

**跨平台相容性**：kebab-case 格式避免了大小寫敏感性問題，在 Windows、Linux 與 macOS 環境中都能保持一致的行為表現。

**正則表達式友好**：固定的分隔符號(-)使得檔名可以被正則表達式精確解析，支援自動化工具的批次處理需求。

**人機兼顧**：既保持了人類閱讀的友好性，又滿足了機器解析的精確性要求。

### 段落定義與枚舉規範

#### 1. Scope（範圍/領域）段落

**定義**：指明檔案所屬的功能領域或層級範圍

**枚舉值**：
- `gov`：治理相關檔案（policies, constraints, governance schemas）
- `k8s`：Kubernetes 資源清單檔案
- `ci`：CI/CD 相關配置檔案（workflows, pipelines, jobs）
- `docs`：文件與說明檔案
- `scripts`：自動化腳本與工具檔案
- `kustomize`：Kustomize 配置檔案
- `helm`：Helm charts 與模板檔案

**使用範例**：
```
gov-namespace-naming-ct.yaml
k8s-deployment-webapp-prod.yaml
ci-validate-policy-workflow.yml
```

#### 2. Domain/Subject（領域/主題）段落

**定義**：具體的治理主題或資源類型

**治理領域枚舉**：
- `namespace`：命名空間相關
- `naming`：命名規範相關
- `labels`：標籤管理相關
- `rbac`：角色存取控制相關
- `networkpolicy`：網路政策相關
- `security`：安全政策相關
- `resource`：資源配額與限制相關

**Kubernetes 資源類型**：
- `deployment`：部署資源
- `service`：服務資源
- `configmap`：配置對映
- `secret`：密鑰資源
- `ingress`：入口資源

**使用範例**：
```
gov-rbac-admin-policy.yaml
k8s-service-api-gateway-prod.yaml
```

#### 3. Purpose（用途）段落

**定義**：檔案的具體用途或功能

**枚舉值**：
- `ct`：ConstraintTemplate（Gatekeeper 約束模板）
- `constraint`：Constraint（Gatekeeper 約束實例）
- `policy`：Policy 檔案（Conftest/OPA）
- `schema`：Schema 定義檔案
- `sample`：範例檔案
- `kustomization`：Kustomization 配置
- `workflow`：工作流程定義
- `template`：模板檔案
- `config`：配置檔案

**使用範例**：
```
gov-namespace-naming-ct.yaml       # ConstraintTemplate
gov-namespace-naming-constraint.yaml  # Constraint
ci-validate-policy-workflow.yml    # CI 工作流程
```

#### 4. Environment（環境）段落（可選）

**定義**：目標部署環境或作用範圍

**標準枚舉值**：
- `dev`：開發環境
- `test`：測試環境
- `staging`：預備環境
- `prod`：生產環境
- `learn`：學習/實驗環境
- `sandbox`：沙盒環境

**重要原則**：
- 環境名稱拼寫固定，不得自造別名或使用縮寫變體
- 跨專案必須使用相同的環境枚舉值
- 環境無關的檔案可省略此段落

**使用範例**：
```
k8s-deployment-webapp-prod.yaml    # 生產環境部署
k8s-service-api-test.yaml          # 測試環境服務
gov-rbac-admin-policy.yaml         # 環境無關的治理政策
```

#### 5. Version（版本）段落（可選）

**定義**：檔案或資源的版本資訊

**版本格式**：
- 簡化版本：`v1`、`v2`、`v3`
- 語義化版本：`v1.0.0`、`v1.2.1`、`v2.0.0-beta`

**使用原則**：
- 遵循語義化版本規範（Semantic Versioning）
- 用於區分不相容的版本變更
- 大多數檔案可省略版本段落，使用 Git 版本控制即可

**使用範例**：
```
gov-namespace-naming-ct-v1.yaml     # 版本 1 的約束模板
k8s-deployment-webapp-prod-v2.yaml  # 版本 2 的部署配置
```

### 內層與外殼層設計思路

#### 內層命名結構

**機器友好設計**：檔名以機器友好的段落化結構確保可辨識與可驗證，用於自動化與比對。內層結構必須嚴格遵循語法規範，確保所有自動化工具都能正確解析。

**驗證機制**：每個段落都有對應的正則表達式驗證規則，可在 CI/CD 流程中自動檢查檔名的合規性。

**一致性保證**：所有同類型的檔案都使用相同的命名模式，避免例外情況造成的維護困難。

#### 外殼層展示

**人性化資訊**：人讀名稱與詳細說明放於文件標題、frontmatter 或 README 中，而非檔名本身，以免破壞機器可解析性與一致性。

**文件內容結構**：
```yaml
# 檔案開頭的 metadata 區塊
metadata:
  name: "Production Web Application Deployment"
  description: "High-availability deployment configuration for the main web application"
  owner: "platform-team"
  reviewers: ["security-team", "ops-team"]
  
# 實際的配置內容
apiVersion: apps/v1
kind: Deployment
...
```

**README 索引**：每個目錄都應包含 README.md 檔案，提供該目錄下所有檔案的說明與使用指南。

### 檔名長度控制策略

#### 長度建議與限制

**建議上限**：檔名總長度控制在 63 字元以內，與 Kubernetes 資源名稱限制對齊，便於對映與搜尋。

**實務考量**：
- Windows 系統路徑長度限制：260 字元
- Linux ext4 檔案系統檔名限制：255 字元  
- Kubernetes 資源名稱限制：63 字元
- Container registry 標籤限制：128 字元

**調幅策略**：必要時以縮寫或精簡中段的方式縮減長度，但必須確保清晰且不影響自動化工具解析。

#### 縮減原則與範例

**縮減優先順序**：
1. 使用標準縮寫（`deployment` → `deploy`、`service` → `svc`）
2. 精簡 subject 段落的描述性詞語
3. 使用數字代替較長的識別符

**縮減範例**：
```
# 原始檔名（過長）
k8s-deployment-customer-payment-service-production-v1.2.0.yaml

# 縮減後檔名
k8s-deploy-payment-svc-prod-v1.yaml
```

**禁止縮減的段落**：
- scope 段落：保持標準枚舉值不變
- environment 段落：保持標準環境名稱不變
- 檔案副檔名：必須完整保留

## 目錄結構設計

### 根目錄分層架構

#### 核心目錄規劃

```
enterprise-config-repo/
├── governance/           # 治理層：政策、約束、合規檔案
├── environments/         # 環境配置：各環境特定設定
├── modules/             # 共用模組：可重用的配置模組
├── applications/        # 應用程式：具體應用的配置
├── infrastructure/      # 基礎設施：平台與基礎元件
├── policies/            # 政策定義：安全、合規政策
├── templates/           # 範本檔案：標準化範本
├── scripts/             # 自動化腳本：部署、驗證腳本
├── docs/               # 文件資料：說明與指南
└── tools/              # 工具配置：CI/CD、工具鏈配置
```

#### 目錄職責定義

**governance/**：企業級治理配置的單一權威來源
- 存放 Gatekeeper ConstraintTemplates
- OPA/Conftest 政策檔案
- 治理 schema 與驗證規則
- 合規稽核相關配置

**environments/**：環境特定配置的管理中心
- 各環境的 Kustomize overlays
- 環境特定的配置覆寫
- 環境相關的密鑰與配置對映

**modules/**：可重用配置模組的儲存庫
- 通用 Kubernetes 資源範本
- Helm charts 與 sub-charts
- 共用的 Kustomize bases

**applications/**：應用程式配置的集中管理
- 具體應用的部署配置
- 應用特定的服務配置
- 應用程式的路由與網路配置

### 治理目錄深度設計

#### governance/ 目錄結構

```
governance/
├── constraint-templates/    # Gatekeeper 約束範本
│   ├── namespace/
│   ├── naming/
│   ├── labels/
│   ├── rbac/
│   └── security/
├── constraints/            # Gatekeeper 約束實例
│   ├── cluster-wide/
│   ├── namespace-scoped/
│   └── environment-specific/
├── policies/              # OPA/Conftest 政策
│   ├── admission/
│   ├── validation/
│   └── audit/
├── schemas/               # 結構化 schema 定義
│   ├── naming-schemas/
│   ├── metadata-schemas/
│   └── compliance-schemas/
└── examples/              # 範例與測試檔案
    ├── valid-examples/
    ├── invalid-examples/
    └── test-cases/
```

#### 分類原則與用途

**依治理主題分類**：每個主題都有獨立的子目錄，便於治理團隊的專責管理與維護。

**依作用範圍分層**：區分 cluster-wide、namespace-scoped 與 environment-specific 的不同作用範圍。

**包含測試與範例**：提供完整的測試案例與使用範例，支援開發團隊的理解與實作。

### 環境目錄組織架構

#### environments/ 目錄結構

```
environments/
├── dev/                   # 開發環境
│   ├── kustomization.yaml
│   ├── namespace-config/
│   ├── application-configs/
│   └── infrastructure-configs/
├── test/                  # 測試環境
│   ├── kustomization.yaml
│   ├── namespace-config/
│   ├── application-configs/
│   └── infrastructure-configs/
├── staging/               # 預備環境
│   ├── kustomization.yaml
│   ├── namespace-config/
│   ├── application-configs/
│   └── infrastructure-configs/
├── prod/                  # 生產環境
│   ├── kustomization.yaml
│   ├── namespace-config/
│   ├── application-configs/
│   └── infrastructure-configs/
└── shared/                # 跨環境共用配置
    ├── common-configs/
    ├── shared-secrets/
    └── global-policies/
```

#### 環境隔離策略

**配置隔離**：每個環境都有獨立的配置目錄，避免環境間的意外影響與配置洩漏。

**覆寫機制**：使用 Kustomize 的 overlay 機制，在基礎配置上應用環境特定的調整。

**權限管控**：透過目錄結構支援基於環境的存取權限控制，確保適當的權限隔離。

### 模組與應用程式目錄

#### modules/ 目錄結構

```
modules/
├── networking/           # 網路相關模組
│   ├── ingress-nginx/
│   ├── cert-manager/
│   └── network-policies/
├── security/            # 安全相關模組
│   ├── pod-security-standards/
│   ├── rbac-templates/
│   └── security-contexts/
├── monitoring/          # 監控相關模組
│   ├── prometheus/
│   ├── grafana/
│   └── alertmanager/
├── storage/             # 儲存相關模組
│   ├── persistent-volumes/
│   ├── storage-classes/
│   └── backup-configs/
└── databases/           # 資料庫相關模組
    ├── postgresql/
    ├── redis/
    └── elasticsearch/
```

#### applications/ 目錄結構

```
applications/
├── web-frontend/        # 前端應用程式
│   ├── base/
│   ├── overlays/
│   └── configs/
├── api-backend/         # 後端 API 服務
│   ├── base/
│   ├── overlays/
│   └── configs/
├── worker-services/     # 背景服務
│   ├── base/
│   ├── overlays/
│   └── configs/
└── batch-jobs/          # 批次作業
    ├── base/
    ├── overlays/
    └── configs/
```

### 檔案組織最佳實務

#### 目錄內檔案排列原則

**主配置檔案優先**：每個目錄中最重要的配置檔案（如 kustomization.yaml）放在最前面。

**依檔案類型分組**：相同類型的檔案放在一起，便於批次處理與維護。

**範例與測試檔案分離**：範例檔案與測試檔案放在專門的子目錄中，避免與正式配置混淆。

#### README 與索引檔案規範

**強制 README**：每個目錄都必須包含 README.md 檔案，說明該目錄的用途、檔案清單與使用方式。

**索引檔案結構**：
```markdown
# 目錄名稱

## 用途說明
此目錄的功能與責任範圍

## 檔案清單
| 檔名 | 用途 | 維護者 | 最後更新 |
|------|------|--------|----------|
| ... | ... | ... | ... |

## 使用方式
如何使用此目錄中的檔案

## 相關連結
- 相關文件連結
- 範例使用方式
```

**版本化管理**：README 檔案也需要版本化管理，確保說明與實際檔案狀態的一致性。

## 檔名結構定義

### 基本語法

```
<scope>-<domain>-<subject>-<purpose>[-<env>][-<version>].<ext>
```

### 段落說明

#### scope（範圍）
定義檔案的適用範圍或層級。

**常用值**：
- `platform`: 平台層級配置
- `cluster`: 集群層級配置
- `namespace`: 命名空間層級配置
- `application`: 應用層級配置
- `global`: 全域配置

**範例**：`platform-network-policy-config.yaml`

#### domain（領域）
標識檔案所屬的技術領域或功能領域。

**常用值**：
- `network`: 網路相關
- `security`: 安全相關
- `storage`: 儲存相關
- `compute`: 運算相關
- `observability`: 可觀測性
- `governance`: 治理相關

**範例**：`namespace-security-policy-enforcement.yaml`

#### subject（主題）
具體的資源類型或配置主題。

**常用值**：
- `policy`: 政策
- `quota`: 配額
- `limit`: 限制
- `rbac`: 角色存取控制
- `config`: 配置
- `deployment`: 部署
- `service`: 服務

**範例**：`cluster-network-policy-default-deny.yaml`

#### purpose（用途）
描述檔案的具體用途或目的。

**常用值**：
- `config`: 配置定義
- `template`: 範本
- `validation`: 驗證規則
- `enforcement`: 強制執行
- `monitoring`: 監控
- `audit`: 稽核
- `backup`: 備份

**範例**：`namespace-resource-quota-validation.yaml`

#### env（環境）- 可選
標識目標環境（當檔案特定於某個環境時使用）。

**常用值**：
- `dev`: 開發環境
- `test`: 測試環境
- `staging`: 預發布環境
- `prod`: 生產環境
- `dr`: 災難復原環境

**範例**：`application-database-config-prod.yaml`

#### version（版本）- 可選
標識檔案或配置的版本（當需要版本控制時使用）。

**格式**：`v1`, `v2`, `v1-0`, `v2-1` 等

**範例**：`platform-api-config-v2.yaml`

### 特殊情況處理

#### 數字前綴（排序用途）
當需要確保檔案按特定順序執行或處理時，可在檔名最前方加上兩位數字前綴與連字號。

**格式**：`<nn>-<scope>-<domain>-<subject>-<purpose>.<ext>`

**範例**：
```
00-namespace-core-definition-config.yaml
10-namespace-resource-quota-config.yaml
20-namespace-resource-limit-config.yaml
30-namespace-network-policy-deny.yaml
31-namespace-network-policy-allow.yaml
```

#### 長檔名處理
當完整的段落化命名導致檔名過長時，可使用以下策略：

1. **縮寫常用術語**：
   - `configuration` → `config`
   - `deployment` → `deploy`
   - `development` → `dev`
   - `production` → `prod`

2. **合併相關段落**：
   - `network-policy` → `netpol`
   - `resource-quota` → `quota`

3. **保持核心語意**：確保縮寫後仍能清楚理解檔案用途

**範例**：
- 原始：`namespace-security-network-policy-enforcement-production.yaml`
- 優化：`namespace-security-netpol-enforcement-prod.yaml`

## Kubernetes 資源命名範例

### Namespace 配置檔案

```
00-namespace.yaml                           # 命名空間定義
10-resourcequota.yaml                       # 資源配額
20-limitrange.yaml                          # 限制範圍
30-networkpolicy-deny-all.yaml              # 預設拒絕網路策略
31-networkpolicy-allow-internal.yaml        # 允許內部通訊策略
```

### Deployment 配置檔案

```
platform-app-deployment-config.yaml         # 平台應用部署配置
application-frontend-deployment-prod.yaml   # 前端應用生產部署
application-backend-deployment-staging.yaml # 後端應用預發布部署
```

### Service 配置檔案

```
namespace-app-service-config.yaml           # 應用服務配置
cluster-ingress-service-config.yaml         # 集群入口服務配置
platform-lb-service-config-prod.yaml        # 平台負載均衡服務生產配置
```

### ConfigMap 與 Secret

```
application-app-config-dev.yaml             # 應用配置（開發）
application-app-config-prod.yaml            # 應用配置（生產）
namespace-security-secret-tls.yaml          # TLS 憑證密鑰
platform-registry-secret-config.yaml        # 映像倉庫憑證配置
```

### Policy 配置檔案

```
cluster-security-policy-pod-security.yaml   # Pod 安全政策
namespace-network-policy-egress.yaml        # 出口網路政策
platform-resource-policy-quota.yaml         # 資源配額政策
```

## 目錄結構範例

### 推薦的目錄層次結構

```
k8s-agency-proxy/
├── k8s/
│   ├── namespace/                          # 命名空間配置
│   │   ├── 00-namespace.yaml
│   │   ├── 10-resourcequota.yaml
│   │   ├── 20-limitrange.yaml
│   │   ├── 30-networkpolicy-deny-all.yaml
│   │   └── 31-networkpolicy-allow-internal.yaml
│   │
│   ├── deployments/                        # 部署配置
│   │   ├── application-frontend-deployment-config.yaml
│   │   ├── application-backend-deployment-config.yaml
│   │   └── application-worker-deployment-config.yaml
│   │
│   ├── services/                           # 服務配置
│   │   ├── application-frontend-service-config.yaml
│   │   ├── application-backend-service-config.yaml
│   │   └── cluster-ingress-service-config.yaml
│   │
│   ├── configs/                            # 配置映射
│   │   ├── application-app-config-dev.yaml
│   │   ├── application-app-config-prod.yaml
│   │   └── platform-logging-config.yaml
│   │
│   ├── secrets/                            # 密鑰配置
│   │   ├── namespace-security-secret-tls.yaml
│   │   └── platform-registry-secret-config.yaml
│   │
│   ├── policies/                           # 政策配置
│   │   ├── cluster-security-policy-pod.yaml
│   │   ├── namespace-network-policy-egress.yaml
│   │   └── platform-resource-policy-quota.yaml
│   │
│   └── monitoring/                         # 監控配置
│       ├── platform-observability-config-prometheus.yaml
│       └── namespace-monitoring-config-grafana.yaml
│
├── governance/                             # 治理文件
│   ├── policies/                           # 治理政策
│   │   └── platform-governance-policy-naming.yaml
│   └── standards/                          # 標準規範
│       └── platform-standard-naming-convention.yaml
│
└── docs/                                   # 文件
    ├── naming-conventions.md               # 命名規範
    ├── deployment-guide.md                 # 部署指南
    └── troubleshooting-guide.md            # 故障排除指南
```

## 實施指南

### 步驟 1: 評估現有檔案

```bash
# 列出所有 YAML 檔案
find . -name "*.yaml" -o -name "*.yml"

# 檢查不符合規範的檔案名稱
find . -name "*.yaml" | grep -v "^[a-z0-9-]*\.yaml$"
```

### 步驟 2: 建立映射表

建立現有檔名到新檔名的映射表：

```
舊檔名 -> 新檔名
namespace.yaml -> 00-namespace.yaml
quota.yaml -> 10-resourcequota.yaml
limits.yaml -> 20-limitrange.yaml
deny-all-policy.yaml -> 30-networkpolicy-deny-all.yaml
allow-internal.yaml -> 31-networkpolicy-allow-internal.yaml
```

### 步驟 3: 批次重命名

```bash
#!/bin/bash
# 範例重命名腳本

# 定義映射
declare -A rename_map=(
    ["namespace.yaml"]="00-namespace.yaml"
    ["quota.yaml"]="10-resourcequota.yaml"
    ["limits.yaml"]="20-limitrange.yaml"
)

# 執行重命名
for old_name in "${!rename_map[@]}"; do
    new_name="${rename_map[$old_name]}"
    if [ -f "$old_name" ]; then
        git mv "$old_name" "$new_name"
        echo "Renamed: $old_name -> $new_name"
    fi
done
```

### 步驟 4: 更新參照

重命名後，更新所有參照這些檔案的地方：

1. **Kustomization 檔案**：更新 `resources` 列表
2. **CI/CD 管道**：更新腳本中的檔案路徑
3. **文件**：更新文件中的檔案名稱範例
4. **腳本**：更新自動化腳本中的檔案名稱

### 步驟 5: 驗證變更

```bash
# 驗證所有檔案名稱符合規範
find . -name "*.yaml" | while read file; do
    basename=$(basename "$file")
    if ! echo "$basename" | grep -qE "^([0-9]{2}-)?[a-z0-9]+(-[a-z0-9]+)*\.yaml$"; then
        echo "Invalid filename: $file"
    fi
done

# 驗證 Kustomize 配置
kubectl kustomize . --enable-alpha-plugins

# 驗證 YAML 語法
yamllint .
```

## 自動化工具與驗證

### 檔名驗證腳本

```bash
#!/bin/bash
# validate-filenames.sh

# 定義檔名模式
PATTERN="^([0-9]{2}-)?[a-z0-9]+(-[a-z0-9]+)*\.(yaml|yml|md|json)$"

# 驗證所有檔案
find . -type f -name "*.yaml" -o -name "*.yml" -o -name "*.md" | while read file; do
    basename=$(basename "$file")
    if ! echo "$basename" | grep -qE "$PATTERN"; then
        echo "❌ Invalid filename: $file"
        exit 1
    else
        echo "✅ Valid filename: $file"
    fi
done
```

### Git Pre-commit Hook

```bash
#!/bin/bash
# .git/hooks/pre-commit

# 檔名驗證模式
PATTERN="^([0-9]{2}-)?[a-z0-9]+(-[a-z0-9]+)*\.(yaml|yml|md|json)$"

# 檢查暫存的檔案
for file in $(git diff --cached --name-only --diff-filter=A); do
    basename=$(basename "$file")
    if ! echo "$basename" | grep -qE "$PATTERN"; then
        echo "Error: Invalid filename: $file"
        echo "Filenames must follow the pattern: <scope>-<domain>-<subject>-<purpose>[-<env>][-<version>].<ext>"
        exit 1
    fi
done
```

### CI/CD 整合

```yaml
# .github/workflows/validate-naming.yml
name: Validate File Naming Convention

on:
  pull_request:
    branches: [ main, develop ]

jobs:
  validate-filenames:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Validate filenames
        run: |
          PATTERN="^([0-9]{2}-)?[a-z0-9]+(-[a-z0-9]+)*\.(yaml|yml|md|json)$"
          INVALID_FILES=0
          
          while IFS= read -r file; do
            basename=$(basename "$file")
            if ! echo "$basename" | grep -qE "$PATTERN"; then
              echo "❌ Invalid filename: $file"
              INVALID_FILES=$((INVALID_FILES + 1))
            fi
          done < <(find . -type f \( -name "*.yaml" -o -name "*.yml" -o -name "*.md" -o -name "*.json" \))
          
          if [ $INVALID_FILES -gt 0 ]; then
            echo "Found $INVALID_FILES file(s) with invalid names"
            exit 1
          fi
          
          echo "✅ All filenames are valid"
```

## 常見問題與解答

### Q1: 如何處理現有的不符合規範的檔案？

**A**: 採用漸進式遷移策略：
1. 新建檔案嚴格遵循規範
2. 修改現有檔案時順便重命名
3. 設定過渡期，在過渡期內兩種命名方式並存
4. 過渡期結束後，批次處理剩餘檔案

### Q2: 檔名太長時如何處理？

**A**: 使用標準縮寫策略：
- 使用常見縮寫（config、dev、prod 等）
- 合併相關段落（network-policy → netpol）
- 優先保留核心語意段落
- 建議檔名長度不超過 63 個字元（符合 K8s 限制）

### Q3: 如何處理環境特定的配置？

**A**: 兩種推薦方式：
1. **檔名包含環境**：`application-app-config-prod.yaml`
2. **目錄分離**：`environments/prod/application-app-config.yaml`

選擇方式取決於：
- 配置差異程度（差異大用目錄分離）
- 部署工具需求（如 Kustomize 偏好目錄結構）
- 團隊習慣與維護便利性

### Q4: 數字前綴什麼時候使用？

**A**: 在以下情況使用數字前綴：
- 需要確保執行順序（如 Kubernetes 資源依賴）
- 邏輯分組與優先級（00-基礎、10-配額、20-限制、30-網路）
- 避免覆蓋但允許插入新檔案

### Q5: 如何驗證檔名規範的一致性？

**A**: 多層次驗證策略：
1. **開發階段**：Git pre-commit hook
2. **提交階段**：CI/CD 管道驗證
3. **部署階段**：Kubernetes admission controller
4. **定期稽核**：自動化掃描與報告

## 最佳實踐建議

### 1. 建立命名字典

維護一個組織級的命名字典，定義：
- 常用術語及其標準縮寫
- 各段落的枚舉值
- 特殊情況的處理規則

### 2. 使用範本與生成器

```bash
# 檔名生成器範例
generate_filename() {
    local scope=$1
    local domain=$2
    local subject=$3
    local purpose=$4
    local env=${5:-}
    local version=${6:-}
    
    filename="${scope}-${domain}-${subject}-${purpose}"
    
    [ -n "$env" ] && filename="${filename}-${env}"
    [ -n "$version" ] && filename="${filename}-${version}"
    
    echo "${filename}.yaml"
}

# 使用範例
generate_filename "namespace" "security" "policy" "enforcement" "prod" "v1"
# 輸出: namespace-security-policy-enforcement-prod-v1.yaml
```

### 3. 文件化與培訓

- 在 README 中明確說明命名規範
- 提供檔名範例與反例
- 新成員入職時進行培訓
- 定期回顧與更新規範

### 4. 自動化檢查與修正

```python
# filename_validator.py
import re
import sys
from pathlib import Path

PATTERN = r'^([0-9]{2}-)?[a-z0-9]+(-[a-z0-9]+)*\.(yaml|yml|md|json)$'

def validate_filename(filepath):
    """驗證檔名是否符合規範"""
    filename = Path(filepath).name
    if re.match(PATTERN, filename):
        return True, "Valid"
    else:
        return False, f"Invalid pattern: {filename}"

def suggest_filename(filepath):
    """建議符合規範的檔名"""
    filename = Path(filepath).name
    # 轉換為小寫
    suggested = filename.lower()
    # 替換空格為連字號
    suggested = suggested.replace(' ', '-')
    # 移除非法字元
    suggested = re.sub(r'[^a-z0-9-.]', '', suggested)
    return suggested

if __name__ == "__main__":
    for filepath in sys.argv[1:]:
        valid, msg = validate_filename(filepath)
        if not valid:
            suggestion = suggest_filename(filepath)
            print(f"❌ {filepath}")
            print(f"   {msg}")
            print(f"   Suggested: {suggestion}")
        else:
            print(f"✅ {filepath}")
```

### 5. 版本控制與變更管理

- 規範本身納入版本控制
- 重大變更前進行影響評估
- 提供遷移工具與指南
- 保持向後相容性

## 與其他標準的對齊

### Kubernetes 資源命名

本規範完全相容 Kubernetes 資源命名限制：
- 只使用小寫字母、數字和連字號
- 長度不超過 63 個字元
- 以字母或數字開頭和結尾

### GitOps 最佳實踐

符合 GitOps 的目錄結構與命名建議：
- 清晰的環境分離
- 一致的資源組織
- 支援 Kustomize 與 Helm

### 政策即代碼 (Policy as Code)

支援 OPA/Gatekeeper/Kyverno 的政策定義：
- 可解析的命名結構
- 自動化驗證支援
- 稽核追蹤能力

## 完整檔名範例

### 完整檔名範例集

#### 治理配置檔案範例

```
# Gatekeeper ConstraintTemplate 檔案
gov-namespace-naming-ct.yaml
gov-labels-required-ct.yaml
gov-rbac-admin-ct.yaml
gov-networkpolicy-deny-all-ct.yaml
gov-security-pod-security-ct.yaml

# Gatekeeper Constraint 檔案
gov-namespace-naming-constraint.yaml
gov-labels-required-constraint-prod.yaml
gov-rbac-admin-constraint-staging.yaml

# OPA/Conftest 政策檔案
gov-naming-validation-policy.rego
gov-security-admission-policy.rego
gov-resource-limits-policy.rego
```

#### Kubernetes 資源配置範例

```
# 部署配置檔案
k8s-deployment-webapp-prod.yaml
k8s-deployment-api-gateway-test.yaml
k8s-deployment-worker-service-dev.yaml

# 服務配置檔案
k8s-service-webapp-prod.yaml
k8s-service-api-internal-staging.yaml
k8s-service-database-cluster-prod.yaml

# 配置與密鑰檔案
k8s-configmap-app-config-prod.yaml
k8s-secret-database-credentials-prod.yaml
k8s-secret-api-keys-staging.yaml
```

#### CI/CD 與自動化檔案範例

```
# GitHub Actions 工作流程
ci-validate-governance-workflow.yml
ci-deploy-applications-workflow.yml
ci-security-scan-workflow.yml

# Kustomize 配置
kustomize-base-kustomization.yaml
kustomize-overlay-prod-kustomization.yaml
kustomize-overlay-dev-kustomization.yaml

# 自動化腳本
scripts-validate-naming-script.sh
scripts-deploy-cluster-script.sh
scripts-backup-configs-script.py
```

### 標準化文件範本

#### ConstraintTemplate 檔案範本

```yaml
# 檔名：gov-namespace-naming-ct.yaml
apiVersion: templates.gatekeeper.sh/v1beta1
kind: ConstraintTemplate
metadata:
  name: namespacenaming
  labels:
    category: "governance"
    scope: "cluster"
    enforcement: "dryrun"
  annotations:
    metadata.gatekeeper.sh/title: "Namespace Naming Standards"
    metadata.gatekeeper.sh/version: "v1.0.0"
    description: "Enforces enterprise namespace naming conventions"
    owner: "platform-team"
    reviewers: "security-team,governance-team"
spec:
  crd:
    spec:
      names:
        kind: NamespaceNaming
      validation:
        type: object
        properties:
          pattern:
            type: string
            description: "Regex pattern for valid namespace names"
          exemptions:
            type: array
            items:
              type: string
            description: "List of exempt namespace patterns"
  targets:
    - target: admission.k8s.gatekeeper.sh
      rego: |
        package namespacenaming
        
        violation[{"msg": msg}] {
          input.review.kind.kind == "Namespace"
          name := input.review.object.metadata.name
          not re_match(input.parameters.pattern, name)
          not is_exempt(name)
          msg := sprintf("Namespace name '%v' does not match required pattern '%v'", [name, input.parameters.pattern])
        }
        
        is_exempt(name) {
          input.parameters.exemptions[_] == name
        }
```

#### Kubernetes 部署範本

```yaml
# 檔名：k8s-deployment-webapp-template.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: webapp
  namespace: default
  labels:
    app.kubernetes.io/name: webapp
    app.kubernetes.io/instance: webapp-prod
    app.kubernetes.io/version: "1.0.0"
    app.kubernetes.io/component: frontend
    app.kubernetes.io/part-of: ecommerce-platform
    app.kubernetes.io/managed-by: kustomize
    environment: production
    team: frontend-team
  annotations:
    deployment.kubernetes.io/revision: "1"
    description: "Production web application deployment"
    owner: "frontend-team"
    contacts: "frontend-team@company.com"
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 1
      maxSurge: 1
  selector:
    matchLabels:
      app.kubernetes.io/name: webapp
      app.kubernetes.io/instance: webapp-prod
  template:
    metadata:
      labels:
        app.kubernetes.io/name: webapp
        app.kubernetes.io/instance: webapp-prod
        app.kubernetes.io/version: "1.0.0"
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        fsGroup: 2000
      containers:
      - name: webapp
        image: webapp:1.0.0
        imagePullPolicy: Always
        ports:
        - containerPort: 8080
          name: http
          protocol: TCP
        env:
        - name: ENVIRONMENT
          value: "production"
        - name: LOG_LEVEL
          value: "info"
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: http
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: http
          initialDelaySeconds: 5
          periodSeconds: 5
        securityContext:
          allowPrivilegeEscalation: false
          readOnlyRootFilesystem: true
          runAsNonRoot: true
          capabilities:
            drop:
            - ALL
```

#### CI/CD 工作流程範本

```yaml
# 檔名：ci-validate-governance-workflow.yml
name: Governance Validation
on:
  push:
    branches: [main, develop]
    paths: ['governance/**', 'policies/**']
  pull_request:
    branches: [main]
    paths: ['governance/**', 'policies/**']
  workflow_dispatch:

env:
  GATEKEEPER_VERSION: "3.14.0"
  CONFTEST_VERSION: "0.46.0"

jobs:
  validate-naming:
    name: Validate File Naming
    runs-on: ubuntu-latest
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Validate file naming conventions
      run: |
        find governance/ -name "*.yaml" -o -name "*.yml" | while read file; do
          filename=$(basename "$file")
          if ! echo "$filename" | grep -E '^gov-[a-z]+-[a-z]+-[a-z]+(-[a-z]+)*(-v[0-9]+(\.[0-9]+)*)?\.ya?ml$'; then
            echo "ERROR: $file does not follow naming convention"
            exit 1
          fi
        done
        
  validate-constraint-templates:
    name: Validate ConstraintTemplates
    runs-on: ubuntu-latest
    needs: validate-naming
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup Gatekeeper CLI
      run: |
        curl -L https://github.com/open-policy-agent/gatekeeper/releases/download/v${GATEKEEPER_VERSION}/gator-v${GATEKEEPER_VERSION}-linux-amd64.tar.gz | tar xz
        sudo mv gator /usr/local/bin/
        
    - name: Validate ConstraintTemplates
      run: |
        find governance/constraint-templates/ -name "*.yaml" -exec gator verify {} \;
        
  validate-policies:
    name: Validate OPA Policies  
    runs-on: ubuntu-latest
    needs: validate-naming
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup Conftest
      run: |
        curl -L https://github.com/open-policy-agent/conftest/releases/download/v${CONFTEST_VERSION}/conftest_${CONFTEST_VERSION}_Linux_x86_64.tar.gz | tar xz
        sudo mv conftest /usr/local/bin/
        
    - name: Test policies against examples
      run: |
        conftest verify --policy governance/policies/ governance/examples/
        
  security-scan:
    name: Security Scan
    runs-on: ubuntu-latest
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Run Trivy vulnerability scanner
      uses: aquasecurity/trivy-action@master
      with:
        scan-type: 'fs'
        scan-ref: 'governance/'
        format: 'sarif'
        output: 'trivy-results.sarif'
        
    - name: Upload Trivy scan results
      uses: github/codeql-action/upload-sarif@v2
      if: always()
      with:
        sarif_file: 'trivy-results.sarif'
```

### 自動化驗證腳本範例

#### 檔名驗證腳本

```bash
#!/bin/bash
# 檔名：scripts-validate-naming-script.sh

set -euo pipefail

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 計數器
TOTAL_FILES=0
VALID_FILES=0
INVALID_FILES=0

echo "🔍 Starting file naming validation..."
echo "=================================="

# 檔名驗證函數
validate_filename() {
    local file="$1"
    local filename=$(basename "$file")
    local dir=$(dirname "$file")
    
    TOTAL_FILES=$((TOTAL_FILES + 1))
    
    # 依據目錄決定驗證規則
    if [[ "$dir" == governance/* ]]; then
        if [[ "$filename" =~ ^gov-[a-z]+-[a-z]+-[a-z]+(-[a-z]+)*(-v[0-9]+(\.[0-9]+)*)?\.ya?ml$ ]]; then
            echo -e "${GREEN}✓${NC} $file"
            VALID_FILES=$((VALID_FILES + 1))
        else
            echo -e "${RED}✗${NC} $file - Invalid governance file naming"
            INVALID_FILES=$((INVALID_FILES + 1))
        fi
    elif [[ "$dir" == k8s/* || "$dir" == **/k8s/** ]]; then
        if [[ "$filename" =~ ^k8s-[a-z]+-[a-z]+(-[a-z]+)*(-[a-z]+)?(-v[0-9]+(\.[0-9]+)*)?\.ya?ml$ ]]; then
            echo -e "${GREEN}✓${NC} $file"
            VALID_FILES=$((VALID_FILES + 1))
        else
            echo -e "${RED}✗${NC} $file - Invalid k8s file naming"
            INVALID_FILES=$((INVALID_FILES + 1))
        fi
    elif [[ "$dir" == ci/* || "$dir" == .github/workflows/* ]]; then
        if [[ "$filename" =~ ^ci-[a-z]+-[a-z]+(-[a-z]+)*(-v[0-9]+(\.[0-9]+)*)?\.ya?ml$ ]]; then
            echo -e "${GREEN}✓${NC} $file"
            VALID_FILES=$((VALID_FILES + 1))
        else
            echo -e "${RED}✗${NC} $file - Invalid CI file naming"
            INVALID_FILES=$((INVALID_FILES + 1))
        fi
    else
        echo -e "${YELLOW}⊘${NC} $file - Skipped (directory not in scope)"
    fi
}

# 主要驗證邏輯
main() {
    # 尋找所有 YAML 檔案
    while IFS= read -r -d '' file; do
        validate_filename "$file"
    done < <(find . -type f \( -name "*.yaml" -o -name "*.yml" \) -print0)
    
    echo ""
    echo "=================================="
    echo "📊 Validation Summary"
    echo "=================================="
    echo -e "Total files checked: ${TOTAL_FILES}"
    echo -e "Valid files: ${GREEN}${VALID_FILES}${NC}"
    echo -e "Invalid files: ${RED}${INVALID_FILES}${NC}"
    echo ""
    
    if [ $INVALID_FILES -gt 0 ]; then
        echo -e "${RED}❌ Validation FAILED${NC}"
        exit 1
    else
        echo -e "${GREEN}✅ Validation PASSED${NC}"
        exit 0
    fi
}

# 執行主程式
main
```

#### Python 檔名驗證腳本

```python
#!/usr/bin/env python3
# 檔名：scripts-validate-naming-script.py

import re
import sys
from pathlib import Path
from typing import Dict, List, Tuple

# 顏色碼定義
class Colors:
    RED = '\033[0;31m'
    GREEN = '\033[0;32m'
    YELLOW = '\033[1;33m'
    BLUE = '\033[0;34m'
    NC = '\033[0m'  # No Color

# 檔名驗證規則
VALIDATION_RULES = {
    'governance': {
        'pattern': r'^gov-[a-z]+-[a-z]+-[a-z]+(-[a-z]+)*(-v[0-9]+(\.[0-9]+)*)?\.ya?ml$',
        'description': 'Governance files (gov-<domain>-<subject>-<purpose>[-<version>].yaml)'
    },
    'k8s': {
        'pattern': r'^k8s-[a-z]+-[a-z]+(-[a-z]+)*(-[a-z]+)?(-v[0-9]+(\.[0-9]+)*)?\.ya?ml$',
        'description': 'Kubernetes files (k8s-<resource>-<name>[-<env>][-<version>].yaml)'
    },
    'ci': {
        'pattern': r'^ci-[a-z]+-[a-z]+(-[a-z]+)*(-v[0-9]+(\.[0-9]+)*)?\.ya?ml$',
        'description': 'CI/CD files (ci-<action>-<target>-<type>[-<version>].yaml)'
    },
    'scripts': {
        'pattern': r'^scripts-[a-z]+-[a-z]+(-[a-z]+)*\.(sh|py|js)$',
        'description': 'Script files (scripts-<action>-<target>-<type>.<ext>)'
    }
}

class FileNameValidator:
    def __init__(self):
        self.total_files = 0
        self.valid_files = 0
        self.invalid_files = 0
        self.skipped_files = 0
        self.errors: List[Dict] = []

    def get_rule_for_path(self, file_path: Path) -> Tuple[str, Dict]:
        """根據檔案路徑決定適用的驗證規則"""
        path_str = str(file_path)
        
        if 'governance' in path_str:
            return 'governance', VALIDATION_RULES['governance']
        elif 'k8s' in path_str or '/k8s/' in path_str:
            return 'k8s', VALIDATION_RULES['k8s']
        elif 'ci' in path_str or '.github/workflows' in path_str:
            return 'ci', VALIDATION_RULES['ci']
        elif 'scripts' in path_str:
            return 'scripts', VALIDATION_RULES['scripts']
        else:
            return None, None

    def validate_file(self, file_path: Path) -> bool:
        """驗證單一檔案名稱"""
        self.total_files += 1
        filename = file_path.name
        
        rule_name, rule = self.get_rule_for_path(file_path)
        
        if rule is None:
            print(f"{Colors.YELLOW}⊘{Colors.NC} {file_path} - Skipped (no matching rule)")
            self.skipped_files += 1
            return True
        
        pattern = rule['pattern']
        if re.match(pattern, filename):
            print(f"{Colors.GREEN}✓{Colors.NC} {file_path}")
            self.valid_files += 1
            return True
        else:
            print(f"{Colors.RED}✗{Colors.NC} {file_path} - Invalid naming")
            print(f"  Expected pattern: {rule['description']}")
            self.invalid_files += 1
            self.errors.append({
                'file': str(file_path),
                'rule': rule_name,
                'pattern': pattern,
                'description': rule['description']
            })
            return False

    def validate_directory(self, directory: Path, patterns: List[str]) -> None:
        """驗證目錄中的所有檔案"""
        print(f"{Colors.BLUE}🔍 Starting file naming validation...{Colors.NC}")
        print("=" * 50)
        
        for pattern in patterns:
            for file_path in directory.rglob(pattern):
                if file_path.is_file():
                    self.validate_file(file_path)
        
        self.print_summary()

    def print_summary(self) -> None:
        """列印驗證摘要"""
        print("\n" + "=" * 50)
        print(f"{Colors.BLUE}📊 Validation Summary{Colors.NC}")
        print("=" * 50)
        print(f"Total files checked: {self.total_files}")
        print(f"Valid files: {Colors.GREEN}{self.valid_files}{Colors.NC}")
        print(f"Invalid files: {Colors.RED}{self.invalid_files}{Colors.NC}")
        print(f"Skipped files: {Colors.YELLOW}{self.skipped_files}{Colors.NC}")
        
        if self.errors:
            print(f"\n{Colors.RED}❌ Validation FAILED{Colors.NC}")
            print("\nErrors found:")
            for error in self.errors:
                print(f"  - {error['file']}")
                print(f"    Expected: {error['description']}")
        else:
            print(f"\n{Colors.GREEN}✅ Validation PASSED{Colors.NC}")

    def get_exit_code(self) -> int:
        """返回適當的退出碼"""
        return 1 if self.invalid_files > 0 else 0

def main():
    """主程式進入點"""
    validator = FileNameValidator()
    
    # 驗證當前目錄下的所有相關檔案
    current_dir = Path('.')
    patterns = ['*.yaml', '*.yml', '*.sh', '*.py', '*.js']
    
    validator.validate_directory(current_dir, patterns)
    sys.exit(validator.get_exit_code())

if __name__ == '__main__':
    main()
```

## 工具鏈整合與自動化

### Git 工作流程整合

#### 分支策略與檔名管控

```bash
# .github/branch-protection-rules.json
{
  "branch_name": "main",
  "required_status_checks": {
    "strict": true,
    "contexts": [
      "validate-naming-conventions",
      "validate-kubernetes-manifests",
      "security-scan-passed",
      "governance-policies-check"
    ]
  },
  "enforce_admins": true,
  "required_pull_request_reviews": {
    "required_approving_review_count": 2,
    "dismiss_stale_reviews": true,
    "require_code_owner_reviews": true
  },
  "restrictions": {
    "users": [],
    "teams": ["platform-team", "security-team"],
    "apps": []
  }
}
```

#### Pre-commit Hook 設定

```yaml
# .pre-commit-config.yaml
repos:
  - repo: local
    hooks:
      - id: validate-file-naming
        name: Validate File Naming Conventions
        entry: scripts/validate-naming.sh
        language: system
        files: '\.(yaml|yml)$'
        
      - id: validate-metadata
        name: Validate Kubernetes Metadata
        entry: scripts/validate-metadata.py
        language: python
        files: '^k8s-.*\.(yaml|yml)$'
        
      - id: validate-governance-policies
        name: Validate Governance Policies
        entry: scripts/validate-governance.sh
        language: system
        files: '^gov-.*\.(yaml|yml|rego)$'
        
  - repo: https://github.com/adrienverge/yamllint
    rev: v1.32.0
    hooks:
      - id: yamllint
        args: [-c=.yamllint.yml]
        
  - repo: https://github.com/open-policy-agent/conftest
    rev: v0.46.0
    hooks:
      - id: conftest-verify
        files: '\.ya?ml$'
        args: ['--policy', 'governance/policies/']
```

#### CODEOWNERS 檔案配置

```bash
# .github/CODEOWNERS

# 全域規則 - 平台團隊負責所有基礎設施相關檔案
* @platform-team

# 治理相關檔案 - 需要治理團隊與安全團隊共同審核
governance/ @governance-team @security-team
policies/ @governance-team @security-team

# 環境特定配置 - 需要相關環境負責人審核
environments/prod/ @platform-team @sre-team
environments/staging/ @platform-team @qa-team
environments/dev/ @platform-team @dev-leads

# 應用程式配置 - 需要應用程式團隊審核
applications/web-frontend/ @frontend-team @platform-team
applications/api-backend/ @backend-team @platform-team
applications/worker-services/ @backend-team @platform-team

# CI/CD 工作流程 - 需要 DevOps 團隊審核
.github/workflows/ @devops-team @platform-team
scripts/ @devops-team @platform-team

# 安全相關配置 - 需要安全團隊強制審核
*security* @security-team
*rbac* @security-team
*networkpolicy* @security-team
```

### Kubernetes 工具鏈整合

#### Kustomize 配置標準化

```yaml
# kustomize-base-webapp-kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization

metadata:
  name: webapp-base
  annotations:
    config.kubernetes.io/local-config: "true"
    kustomize.config.k8s.io/behavior: merge
    description: "Base configuration for web application"
    owner: "frontend-team"
    version: "v1.2.3"

# 命名前綴和後綴
namePrefix: webapp-
nameSuffix: -base

# 通用標籤
commonLabels:
  app.kubernetes.io/name: webapp
  app.kubernetes.io/part-of: ecommerce-platform
  app.kubernetes.io/managed-by: kustomize

# 通用註解
commonAnnotations:
  config.kubernetes.io/origin: |
    path: applications/web-frontend/base/kustomization.yaml
  deployment.kubernetes.io/source: "enterprise-config-repo"

# 基礎資源
resources:
  - k8s-deployment-webapp-base.yaml
  - k8s-service-webapp-base.yaml
  - k8s-configmap-webapp-config-base.yaml
  - k8s-horizontalpodautoscaler-webapp-base.yaml

# 配置生成器
configMapGenerator:
  - name: webapp-config
    files:
      - config.properties
      - log4j2.xml
    options:
      disableNameSuffixHash: false
      labels:
        config-type: application

# 密鑰生成器
secretGenerator:
  - name: webapp-secrets
    env: secrets.env
    type: Opaque
    options:
      disableNameSuffixHash: false

# 補丁
patchesStrategicMerge:
  - k8s-deployment-webapp-security-patch.yaml

# JSON 補丁
patchesJson6902:
  - target:
      group: apps
      version: v1
      kind: Deployment
      name: webapp
    path: deployment-resource-limits-patch.yaml

# 映像標籤替換
images:
  - name: webapp
    newTag: "1.2.3"
    
# 複製器配置
replicas:
  - name: webapp
    count: 3
```

#### Helm 整合範例

```yaml
# helm-chart-webapp-values-prod.yaml
# 檔案遵循: helm-chart-{component}-values-{environment}.yaml 格式

global:
  nameOverride: "webapp"
  fullnameOverride: "webapp-prod"
  
  # 標準化標籤
  labels:
    app.kubernetes.io/name: webapp
    app.kubernetes.io/instance: webapp-prod
    app.kubernetes.io/version: "1.2.3"
    app.kubernetes.io/component: frontend
    app.kubernetes.io/part-of: ecommerce-platform
    app.kubernetes.io/managed-by: helm
    environment: production
    team: frontend-team
    
  # 標準化註解
  annotations:
    deployment.kubernetes.io/revision: "1"
    description: "Production web application"
    owner: "frontend-team"
    contacts: "frontend-team@company.com"
    helm.sh/resource-policy: keep

# 部署配置
deployment:
  replicaCount: 3
  
  image:
    repository: webapp
    tag: "1.2.3"
    pullPolicy: Always
    
  # 安全上下文
  securityContext:
    runAsNonRoot: true
    runAsUser: 1000
    fsGroup: 2000
    
  # 資源限制
  resources:
    requests:
      memory: "256Mi"
      cpu: "200m"
    limits:
      memory: "1Gi"
      cpu: "1000m"
      
  # 存活性和就緒性探針
  livenessProbe:
    httpGet:
      path: /health
      port: http
    initialDelaySeconds: 30
    periodSeconds: 10
    
  readinessProbe:
    httpGet:
      path: /ready
      port: http
    initialDelaySeconds: 5
    periodSeconds: 5

# 服務配置
service:
  type: ClusterIP
  port: 80
  targetPort: 8080
  
# Ingress 配置
ingress:
  enabled: true
  className: "nginx"
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
  hosts:
    - host: webapp.example.com
      paths:
        - path: /
          pathType: Prefix
  tls:
    - secretName: webapp-tls
      hosts:
        - webapp.example.com

# 監控配置
monitoring:
  serviceMonitor:
    enabled: true
    labels:
      team: frontend-team
    interval: 30s
    path: /metrics

# 自動擴展配置
autoscaling:
  enabled: true
  minReplicas: 3
  maxReplicas: 10
  targetCPUUtilizationPercentage: 70
  targetMemoryUtilizationPercentage: 80
```

### IDE 與編輯器整合

#### VS Code 工作區配置

```json
{
  "folders": [
    {
      "name": "Enterprise Config Repository",
      "path": "."
    }
  ],
  "settings": {
    "files.associations": {
      "*.yaml": "yaml",
      "*.yml": "yaml",
      "kustomization.yaml": "yaml",
      "Kustomization": "yaml"
    },
    "yaml.schemas": {
      "kubernetes": [
        "k8s-*.yaml",
        "k8s-*.yml"
      ],
      "https://json.schemastore.org/kustomization": [
        "kustomization.yaml",
        "kustomization.yml"
      ],
      "https://raw.githubusercontent.com/open-policy-agent/gatekeeper/master/apis/templates/v1beta1/constrainttemplate.json": [
        "gov-*-ct.yaml",
        "gov-*-ct.yml"
      ]
    },
    "yaml.customTags": [
      "!reference sequence"
    ],
    "files.exclude": {
      "**/.git": true,
      "**/node_modules": true,
      "**/.DS_Store": true,
      "**/Thumbs.db": true
    },
    "search.exclude": {
      "**/node_modules": true,
      "**/bower_components": true,
      "**/*.code-search": true
    },
    "emmet.includeLanguages": {
      "yaml": "html"
    }
  },
  "extensions": {
    "recommendations": [
      "redhat.vscode-yaml",
      "ms-kubernetes-tools.vscode-kubernetes-tools",
      "ms-vscode.vscode-json",
      "streetsidesoftware.code-spell-checker",
      "esbenp.prettier-vscode"
    ]
  },
  "tasks": {
    "version": "2.0.0",
    "tasks": [
      {
        "label": "Validate File Naming",
        "type": "shell",
        "command": "./scripts/validate-naming.sh",
        "problemMatcher": [],
        "presentation": {
          "reveal": "always",
          "panel": "new"
        }
      },
      {
        "label": "Validate Kubernetes Manifests",
        "type": "shell",
        "command": "kubectl apply --dry-run=client -f ${file}",
        "problemMatcher": [],
        "presentation": {
          "reveal": "always",
          "panel": "new"
        }
      },
      {
        "label": "Build Kustomize",
        "type": "shell",
        "command": "kubectl kustomize ${fileDirname}",
        "problemMatcher": [],
        "presentation": {
          "reveal": "always",
          "panel": "new"
        }
      }
    ]
  }
}
```

#### IntelliJ IDEA 配置

```xml
<!-- .idea/fileTemplates/Kubernetes Deployment.yaml -->
#set( $camelCaseName = "$NAME" )
#set( $kebabCaseName = $camelCaseName.replaceAll("([a-z])([A-Z])", "$1-$2").toLowerCase() )
# 檔名：k8s-deployment-${kebabCaseName}-${ENVIRONMENT}.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${kebabCaseName}
  namespace: ${NAMESPACE}
  labels:
    app.kubernetes.io/name: ${kebabCaseName}
    app.kubernetes.io/instance: ${kebabCaseName}-${ENVIRONMENT}
    app.kubernetes.io/version: "${VERSION}"
    app.kubernetes.io/component: ${COMPONENT}
    environment: ${ENVIRONMENT}
    team: ${TEAM}
  annotations:
    description: "${DESCRIPTION}"
    owner: "${OWNER}"
spec:
  replicas: ${REPLICAS}
  selector:
    matchLabels:
      app.kubernetes.io/name: ${kebabCaseName}
      app.kubernetes.io/instance: ${kebabCaseName}-${ENVIRONMENT}
  template:
    metadata:
      labels:
        app.kubernetes.io/name: ${kebabCaseName}
        app.kubernetes.io/instance: ${kebabCaseName}-${ENVIRONMENT}
    spec:
      containers:
      - name: ${kebabCaseName}
        image: ${IMAGE}:${VERSION}
        ports:
        - containerPort: ${PORT}
          name: http
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "512Mi"
            cpu: "500m"
```

### 持續整合與部署

#### ArgoCD 應用程式配置

```yaml
# ci-argocd-app-webapp-prod.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: webapp-prod
  namespace: argocd
  labels:
    app.kubernetes.io/name: webapp
    app.kubernetes.io/instance: webapp-prod
    environment: production
    managed-by: argocd
  annotations:
    argocd.argoproj.io/sync-wave: "2"
    description: "Production web application"
    owner: "frontend-team"
  finalizers:
    - resources-finalizer.argocd.argoproj.io
spec:
  project: production
  
  source:
    repoURL: https://github.com/org/enterprise-config-repo
    targetRevision: main
    path: applications/web-frontend/overlays/prod
    
    kustomize:
      namePrefix: prod-
      commonLabels:
        environment: production
        
  destination:
    server: https://kubernetes.default.svc
    namespace: webapp-prod
    
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
      allowEmpty: false
    syncOptions:
      - CreateNamespace=true
      - PruneLast=true
      - RespectIgnoreDifferences=true
    retry:
      limit: 5
      backoff:
        duration: 5s
        factor: 2
        maxDuration: 3m
        
  revisionHistoryLimit: 10
  
  ignoreDifferences:
    - group: apps
      kind: Deployment
      jsonPointers:
        - /spec/replicas
```

#### Flux CD 配置

```yaml
# ci-flux-kustomization-webapp-prod.yaml
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: webapp-prod
  namespace: flux-system
  labels:
    app.kubernetes.io/name: webapp
    environment: production
    managed-by: flux
  annotations:
    description: "Production web application deployment"
    owner: "frontend-team"
spec:
  interval: 10m
  retryInterval: 2m
  timeout: 5m
  
  sourceRef:
    kind: GitRepository
    name: enterprise-config-repo
    namespace: flux-system
    
  path: ./applications/web-frontend/overlays/prod
  
  prune: true
  wait: true
  force: false
  
  healthChecks:
    - apiVersion: apps/v1
      kind: Deployment
      name: webapp
      namespace: webapp-prod
      
  patches:
    - patch: |-
        apiVersion: apps/v1
        kind: Deployment
        metadata:
          name: webapp
          labels:
            deployed-by: flux
      target:
        kind: Deployment
        name: webapp
```

### 監控與告警整合

#### Prometheus 規則配置

```yaml
# monitoring-prometheus-rules-naming-violations.yaml
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: naming-convention-violations
  namespace: monitoring
  labels:
    prometheus: kube-prometheus
    role: alert-rules
    app.kubernetes.io/name: naming-validation
spec:
  groups:
    - name: naming-conventions
      interval: 30s
      rules:
        - alert: InvalidResourceNaming
          expr: |
            count(
              kube_pod_info{
                pod !~ "^[a-z0-9]([-a-z0-9]*[a-z0-9])?$"
              }
            ) > 0
          for: 5m
          labels:
            severity: warning
            category: governance
            team: platform
          annotations:
            summary: "資源命名不符合規範"
            description: "發現 {{ $value }} 個資源的命名不符合企業命名規範"
            runbook_url: "https://docs.example.com/runbooks/naming-violations"
            
        - alert: MissingRequiredLabels
          expr: |
            count(
              kube_pod_info
                unless on(pod, namespace)
                kube_pod_labels{label_app_kubernetes_io_name!=""}
            ) > 0
          for: 10m
          labels:
            severity: warning
            category: governance
          annotations:
            summary: "資源缺少必要標籤"
            description: "發現 {{ $value }} 個資源缺少必要的標籤"
```

## 維護與演進策略

### 版本控制與變更管理

#### 語意化版本控制

企業級配置倉庫應該採用語意化版本控制（Semantic Versioning），以確保變更的可追溯性和影響評估：

```bash
# 檔案版本標記範例
gov-namespace-naming-ct-v1.2.3.yaml          # 主要版本.次要版本.修正版本
k8s-deployment-webapp-prod-v2.1.0.yaml       # 新功能添加
helm-chart-webapp-values-prod-v1.0.5.yaml    # 錯誤修正

# Git 標籤策略
git tag -a v2.3.1 -m "Release v2.3.1: Updated security policies and resource limits"
git tag -a governance-v1.5.0 -m "Governance policies major update"
git tag -a k8s-configs-v3.2.1 -m "Kubernetes configurations patch release"
```

**版本號規則**：
- **主要版本（Major）**：不相容的 API 變更或重大架構調整
- **次要版本（Minor）**：向後相容的功能新增
- **修正版本（Patch）**：向後相容的錯誤修正

#### 變更審核流程

```markdown
# .github/pull_request_template.md

## 變更摘要
請簡要描述此次變更的內容和原因。

## 變更類別
- [ ] 新增配置檔案
- [ ] 修改現有配置
- [ ] 刪除過時配置
- [ ] 治理政策更新
- [ ] 安全性修正
- [ ] 效能優化

## 影響評估
- [ ] 生產環境影響：無/低/中/高
- [ ] 向後相容性：是/否
- [ ] 需要協調部署：是/否
- [ ] 需要額外測試：是/否

## 檢查清單
- [ ] 檔名符合企業命名規範
- [ ] 已執行本地驗證腳本
- [ ] 已更新相關文件
- [ ] 已通知相關團隊
- [ ] 已進行安全掃描

## 測試計劃
請描述如何測試這些變更，包括：
- 單元測試
- 整合測試
- 安全測試
- 效能測試

## 部署計劃
請描述部署步驟和回滾計劃。

## 相關議題
關聯的 Issue 或 Ticket 編號。
```

### 持續改進機制

#### 定期檢視流程

**月度審計檢查表**：
1. 檔名合規性審計
2. 未使用配置清理
3. 版本標籤一致性檢查
4. 文件更新狀態檢查
5. 安全政策更新檢視

#### 合規性審計腳本

```python
# scripts-audit-naming-compliance-script.py
#!/usr/bin/env python3
"""
企業配置檔名合規性審計腳本
定期檢查和報告檔名規範遵循情況
"""

import os
import re
import json
from datetime import datetime
from pathlib import Path
from collections import defaultdict

class NamingComplianceAuditor:
    def __init__(self):
        self.compliance_rules = {
            'governance': r'^gov-[a-z]+-[a-z]+-[a-z]+(-[a-z]+)*(-v[0-9]+(\.[0-9]+)*)?\.ya?ml$',
            'kubernetes': r'^k8s-[a-z]+-[a-z]+(-[a-z]+)*(-[a-z]+)?(-v[0-9]+(\.[0-9]+)*)?\.ya?ml$',
            'scripts': r'^scripts-[a-z]+-[a-z]+(-[a-z]+)*-script\.(sh|py|js)$',
            'helm': r'^helm-chart-[a-z]+-[a-z]+(-[a-z]+)*\.ya?ml$',
            'kustomize': r'^kustomize-[a-z]+-[a-z]+(-[a-z]+)*\.ya?ml$',
        }
        
        self.results = {
            'compliant': [],
            'non_compliant': [],
            'summary': defaultdict(int),
            'recommendations': []
        }
    
    def audit_directory(self, path: str):
        """審計指定目錄的檔名合規性"""
        for root, dirs, files in os.walk(path):
            # 排除版本控制和依賴目錄
            dirs[:] = [d for d in dirs if d not in ['.git', 'node_modules', '__pycache__']]
            
            for file in files:
                if file.endswith(('.yaml', '.yml', '.sh', '.py', '.js')):
                    file_path = os.path.join(root, file)
                    self.check_file_compliance(file_path)
    
    def check_file_compliance(self, file_path: str):
        """檢查單個檔案的合規性"""
        file_name = os.path.basename(file_path)
        dir_name = os.path.basename(os.path.dirname(file_path))
        
        # 判斷檔案類別
        category = self.determine_category(file_name, dir_name)
        
        if category and category in self.compliance_rules:
            pattern = self.compliance_rules[category]
            if re.match(pattern, file_name):
                self.results['compliant'].append({
                    'file': file_path,
                    'category': category,
                    'status': 'compliant'
                })
                self.results['summary'][f'{category}_compliant'] += 1
            else:
                self.results['non_compliant'].append({
                    'file': file_path,
                    'category': category,
                    'status': 'non_compliant',
                    'expected_pattern': pattern,
                    'suggestion': self.generate_suggestion(file_name, category)
                })
                self.results['summary'][f'{category}_non_compliant'] += 1
    
    def determine_category(self, file_name: str, dir_name: str) -> str:
        """判斷檔案所屬類別"""
        if file_name.startswith('gov-'):
            return 'governance'
        elif file_name.startswith('k8s-'):
            return 'kubernetes'
        elif file_name.startswith('scripts-'):
            return 'scripts'
        elif file_name.startswith('helm-'):
            return 'helm'
        elif file_name.startswith('kustomize-'):
            return 'kustomize'
        elif 'governance' in dir_name or 'policies' in dir_name:
            return 'governance'
        elif 'kubernetes' in dir_name or 'k8s' in dir_name:
            return 'kubernetes'
        return None
    
    def generate_suggestion(self, file_name: str, category: str) -> str:
        """為不合規檔案生成建議的檔名"""
        base_name = file_name.replace('.yaml', '').replace('.yml', '').replace('.sh', '').replace('.py', '')
        base_name = base_name.lower().replace('_', '-')
        
        if category == 'governance':
            return f"gov-{base_name}.yaml"
        elif category == 'kubernetes':
            return f"k8s-{base_name}.yaml"
        elif category == 'scripts':
            ext = file_name.split('.')[-1]
            return f"scripts-{base_name}-script.{ext}"
        elif category == 'helm':
            return f"helm-chart-{base_name}.yaml"
        elif category == 'kustomize':
            return f"kustomize-{base_name}.yaml"
        
        return f"請參考 {category} 類別的命名規範"
    
    def generate_report(self) -> dict:
        """生成合規性報告"""
        total_files = len(self.results['compliant']) + len(self.results['non_compliant'])
        compliance_rate = len(self.results['compliant']) / total_files * 100 if total_files > 0 else 0
        
        report = {
            'audit_date': datetime.now().isoformat(),
            'total_files_audited': total_files,
            'compliance_rate_percentage': round(compliance_rate, 2),
            'summary': dict(self.results['summary']),
            'compliant_files_count': len(self.results['compliant']),
            'non_compliant_files_count': len(self.results['non_compliant']),
            'non_compliant_files': self.results['non_compliant'],
            'recommendations': self.generate_recommendations()
        }
        
        return report
    
    def generate_recommendations(self) -> list:
        """生成改進建議"""
        recommendations = []
        
        gov_nc = self.results['summary'].get('governance_non_compliant', 0)
        k8s_nc = self.results['summary'].get('kubernetes_non_compliant', 0)
        
        if gov_nc > 0:
            recommendations.append({
                'category': 'governance',
                'issue': f"{gov_nc} 治理檔案不符合命名規範",
                'action': '請參考 gov-{domain}-{subject}-{purpose}.yaml 格式重新命名'
            })
        
        if k8s_nc > 0:
            recommendations.append({
                'category': 'kubernetes',
                'issue': f"{k8s_nc} Kubernetes 配置檔案不符合命名規範",
                'action': '請參考 k8s-{resource}-{name}[-{env}].yaml 格式重新命名'
            })
        
        return recommendations

def main():
    """主程式進入點"""
    auditor = NamingComplianceAuditor()
    
    # 審計當前目錄
    print("🔍 開始審計檔名合規性...")
    auditor.audit_directory('.')
    
    # 生成報告
    report = auditor.generate_report()
    
    # 輸出報告
    print("\n" + "=" * 60)
    print("📊 企業配置檔名合規性審計報告")
    print("=" * 60)
    print(f"審計日期: {report['audit_date']}")
    print(f"總檔案數: {report['total_files_audited']}")
    print(f"合規檔案數: {report['compliant_files_count']}")
    print(f"不合規檔案數: {report['non_compliant_files_count']}")
    print(f"合規率: {report['compliance_rate_percentage']}%")
    print()
    
    if report['non_compliant_files']:
        print("❌ 不合規檔案清單:")
        for file_info in report['non_compliant_files']:
            print(f"  - {file_info['file']}")
            print(f"    建議: {file_info['suggestion']}")
        print()
    
    if report['recommendations']:
        print("💡 改進建議:")
        for rec in report['recommendations']:
            print(f"  [{rec['category']}] {rec['issue']}")
            print(f"  行動: {rec['action']}")
        print()
    
    # 保存報告到檔案
    report_file = f"naming-compliance-report-{datetime.now().strftime('%Y%m%d')}.json"
    with open(report_file, 'w', encoding='utf-8') as f:
        json.dump(report, f, indent=2, ensure_ascii=False)
    
    print(f"📁 詳細報告已保存到 {report_file}")
    print()
    
    # 如果合規率低於閾值，返回非零退出碼
    threshold = 95
    if report['compliance_rate_percentage'] < threshold:
        print(f"⚠️  合規率 {report['compliance_rate_percentage']}% 低於閾值 {threshold}%")
        return 1
    else:
        print(f"✅ 合規率 {report['compliance_rate_percentage']}% 達到閾值 {threshold}%")
        return 0

if __name__ == "__main__":
    exit(main())
```

#### 自動化重構工具

```bash
#!/bin/bash
# scripts-refactor-naming-script.sh
# 自動重構檔名以符合企業標準

set -euo pipefail

# 配色
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 全域變數
DRY_RUN=false
VERBOSE=false
BACKUP_DIR=".naming-refactor-backup-$(date +%Y%m%d-%H%M%S)"

# 使用說明
usage() {
    cat << EOF
使用方式: $0 [選項]

自動重構檔名以符合企業命名規範

選項:
    -d, --dry-run       模擬執行，不實際修改檔案
    -v, --verbose       詳細輸出模式
    -b, --backup        建立備份（預設啟用）
    -h, --help          顯示此說明訊息

範例:
    $0 --dry-run        # 模擬執行，查看將會進行的變更
    $0 -v               # 執行重構並顯示詳細資訊
    $0                  # 執行重構

EOF
    exit 0
}

# 解析命令列參數
parse_args() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            -d|--dry-run)
                DRY_RUN=true
                shift
                ;;
            -v|--verbose)
                VERBOSE=true
                shift
                ;;
            -h|--help)
                usage
                ;;
            *)
                echo -e "${RED}未知選項: $1${NC}"
                usage
                ;;
        esac
    done
}

# 日誌函數
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_verbose() {
    if [ "$VERBOSE" = true ]; then
        echo -e "${BLUE}[VERBOSE]${NC} $1"
    fi
}

# 建立備份
create_backup() {
    if [ "$DRY_RUN" = false ]; then
        log_info "建立備份目錄: $BACKUP_DIR"
        mkdir -p "$BACKUP_DIR"
    fi
}

# 轉換檔名為符合規範的格式
refactor_filename() {
    local old_name="$1"
    local dir_path="$(dirname "$old_name")"
    local base_name="$(basename "$old_name")"
    local ext="${base_name##*.}"
    local name="${base_name%.*}"
    
    # 轉換為小寫並替換底線為連字號
    local new_name=$(echo "$name" | tr '[:upper:]' '[:lower:]' | sed 's/_/-/g')
    
    # 根據目錄判斷前綴
    local prefix=""
    if [[ "$dir_path" == *"governance"* ]] || [[ "$dir_path" == *"policies"* ]]; then
        prefix="gov-"
    elif [[ "$dir_path" == *"k8s"* ]] || [[ "$dir_path" == *"kubernetes"* ]]; then
        prefix="k8s-"
    elif [[ "$dir_path" == *"scripts"* ]]; then
        prefix="scripts-"
        if [[ ! "$new_name" =~ -script$ ]]; then
            new_name="${new_name}-script"
        fi
    fi
    
    # 如果已有正確前綴，不重複添加
    if [[ "$new_name" == $prefix* ]]; then
        prefix=""
    fi
    
    echo "${dir_path}/${prefix}${new_name}.${ext}"
}

# 重命名檔案
rename_file() {
    local old_path="$1"
    local new_path="$2"
    
    if [ "$old_path" = "$new_path" ]; then
        log_verbose "檔案已符合規範: $old_path"
        return 0
    fi
    
    if [ "$DRY_RUN" = true ]; then
        log_info "將重命名:"
        echo "  舊: $old_path"
        echo "  新: $new_path"
    else
        # 備份原檔案
        cp "$old_path" "$BACKUP_DIR/$(basename "$old_path")"
        
        # 執行重命名
        git mv "$old_path" "$new_path" 2>/dev/null || mv "$old_path" "$new_path"
        
        log_success "已重命名:"
        echo "  舊: $old_path"
        echo "  新: $new_path"
    fi
}

# 掃描並重構檔案
scan_and_refactor() {
    local count=0
    
    log_info "掃描需要重構的檔案..."
    
    while IFS= read -r -d '' file; do
        local new_file=$(refactor_filename "$file")
        
        if [ "$file" != "$new_file" ]; then
            rename_file "$file" "$new_file"
            ((count++))
        fi
    done < <(find . -type f \( -name "*.yaml" -o -name "*.yml" -o -name "*.sh" -o -name "*.py" \) -not -path "*/.git/*" -not -path "*/node_modules/*" -print0)
    
    echo ""
    log_success "完成! 共處理 $count 個檔案"
}

# 主程式
main() {
    parse_args "$@"
    
    echo "======================================"
    echo "  檔名重構工具"
    echo "======================================"
    echo ""
    
    if [ "$DRY_RUN" = true ]; then
        log_warning "模擬執行模式（不會實際修改檔案）"
        echo ""
    fi
    
    create_backup
    scan_and_refactor
    
    if [ "$DRY_RUN" = false ]; then
        echo ""
        log_info "備份已保存到: $BACKUP_DIR"
        log_info "如需還原，請執行: cp -r $BACKUP_DIR/* ."
    fi
}

# 執行主程式
main "$@"
```

### 文件化與知識管理

#### 決策記錄（ADR）

```markdown
# ADR-001: 檔名命名規範標準化

## 狀態
已接受

## 背景
現有的檔案命名缺乏一致性，導致以下問題：
1. 團隊成員難以快速定位檔案
2. 自動化工具難以解析檔名
3. 缺乏版本追蹤機制
4. 跨團隊協作困難

## 決策
採用段落化命名規範：`<scope>-<domain>-<subject>-<purpose>[-<env>][-<version>].<ext>`

## 後果

### 正面影響
- 提升檔案可發現性
- 支援自動化工具開發
- 改善團隊協作效率
- 增強可追溯性

### 負面影響
- 需要遷移現有檔案
- 團隊需要學習新規範
- 初期可能降低效率

### 緩解措施
- 提供自動化遷移工具
- 組織培訓課程
- 建立緩衝期政策

## 相關連結
- [命名規範完整文件](./naming-conventions.md)
- [遷移指南](./migration-guide.md)
```

#### 知識庫維護

**定期更新項目**：
1. 新增常見問題解答（FAQ）
2. 更新最佳實踐範例
3. 記錄常見錯誤與解決方案
4. 維護術語表與縮寫對照表
5. 更新工具鏈整合指南

## 實施計劃與團隊協作

### 階段性導入策略

#### 第一階段：基礎建設（第 1-4 週）

**目標：建立基礎架構和工具鏈**

**執行步驟：**

```bash
# 1. 建立企業配置倉庫結構
mkdir -p enterprise-configs/{governance,kubernetes,helm-charts,scripts,kustomize}
cd enterprise-configs

# 2. 初始化 Git 倉庫並設定鉤子
git init
git remote add origin https://github.com/company/enterprise-configs.git

# 3. 設定 pre-commit 鉤子
cat > .pre-commit-config.yaml << 'EOF'
repos:
  - repo: local
    hooks:
      - id: naming-compliance-check
        name: 檔名合規性檢查
        entry: ./scripts-validate-naming-script.sh
        language: system
        pass_filenames: false
        always_run: true
      
      - id: yaml-syntax-check
        name: YAML 語法檢查
        entry: yamllint
        language: python
        files: \.(yaml|yml)$
        additional_dependencies: [yamllint]
      
      - id: security-scan
        name: 安全掃描
        entry: ./scripts-security-scan-script.sh
        language: system
        files: \.(yaml|yml)$
EOF

# 4. 安裝 pre-commit
pip install pre-commit
pre-commit install

# 5. 建立初始治理政策
cat > governance/gov-naming-standards-policy.yaml << 'EOF'
apiVersion: v1
kind: ConfigMap
metadata:
  name: naming-standards-policy
  namespace: governance
  labels:
    app.kubernetes.io/name: naming-standards
    app.kubernetes.io/part-of: governance
data:
  version: "1.0.0"
  enforce: "true"
  patterns: |
    governance: ^gov-[a-z]+-[a-z]+-[a-z]+(-[a-z]+)*(-v[0-9]+(\.[0-9]+)*)?\.ya?ml$
    kubernetes: ^k8s-[a-z]+-[a-z]+(-[a-z]+)*(-[a-z]+)?(-v[0-9]+(\.[0-9]+)*)?\.ya?ml$
    scripts: ^scripts-[a-z]+-[a-z]+(-[a-z]+)*-script\.(sh|py|js)$
    helm: ^helm-chart-[a-z]+-[a-z]+(-[a-z]+)*\.ya?ml$
    kustomize: ^kustomize-[a-z]+-[a-z]+(-[a-z]+)*\.ya?ml$
EOF
```

**里程碑檢查點：**
- ✅ 倉庫結構建立完成
- ✅ 自動化驗證工具部署
- ✅ 初始治理政策定義
- ✅ CI/CD 管道配置
- ✅ 文件系統建立
- ✅ 團隊培訓材料準備

#### 第二階段：試點導入（第 5-8 週）

**目標：選擇關鍵團隊進行試點**

**試點團隊選擇標準：**

```yaml
# 試點團隊配置
pilot_teams:
  - name: "Platform Engineering"
    rationale: "負責基礎設施，影響範圍大"
    config_types: ["kubernetes", "helm", "governance"]
    timeline: "2週"
    team_size: 8
    expected_files: 150
  
  - name: "Security Team"
    rationale: "安全政策制定者，需要早期採用"
    config_types: ["governance", "scripts"]
    timeline: "1週"
    team_size: 6
    expected_files: 80
  
  - name: "DevOps Team Alpha"
    rationale: "早期採用者，技術能力強"
    config_types: ["kubernetes", "helm", "kustomize"]
    timeline: "3週"
    team_size: 12
    expected_files: 200

# 試點成功指標
success_metrics:
  compliance_rate: ">90%"
  team_adoption: ">95%"
  tool_usage: ">80%"
  feedback_score: ">4.0/5.0"
  productivity_impact: "<10% decrease"
```

**試點實施腳本：**

```bash
#!/bin/bash
# scripts-pilot-implementation-script.sh

set -euo pipefail

# 配色
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

# 試點團隊配置檔遷移
migrate_team_configs() {
    local team_name=$1
    local team_path=$2
    
    echo -e "${BLUE}🚀 開始遷移 ${team_name} 的配置檔案...${NC}"
    
    # 備份現有檔案
    local backup_dir="backups/${team_name}-$(date +%Y%m%d-%H%M%S)"
    mkdir -p "$backup_dir"
    cp -r "${team_path}"/* "$backup_dir/"
    echo -e "${GREEN}✓ 備份完成: $backup_dir${NC}"
    
    # 執行自動重構
    ./scripts-refactor-naming-script.sh --team "${team_name}" --path "${team_path}"
    
    # 驗證結果
    ./scripts-audit-naming-compliance-script.py --path "${team_path}"
    
    # 生成遷移報告
    generate_migration_report "${team_name}" "${team_path}" "$backup_dir"
    
    echo -e "${GREEN}✅ ${team_name} 配置檔案遷移完成${NC}"
}

# 生成遷移報告
generate_migration_report() {
    local team=$1
    local path=$2
    local backup=$3
    
    cat > "reports/migration-${team}-$(date +%Y%m%d).md" << EOF
# 團隊配置遷移報告

## 團隊資訊
- **團隊名稱**: ${team}
- **遷移日期**: $(date +%Y-%m-%d)
- **配置路徑**: ${path}
- **備份位置**: ${backup}

## 遷移統計
- 總檔案數: $(find "$path" -type f | wc -l)
- 已遷移檔案: $(find "$path" -type f -name "*-*-*.yaml" | wc -l)
- 合規率: 計算中...

## 下一步行動
1. 團隊驗證配置檔案
2. 更新 CI/CD 參照
3. 更新團隊文件
EOF
    
    echo -e "${GREEN}✓ 報告已生成${NC}"
}

# 為每個試點團隊執行遷移
main() {
    echo "======================================"
    echo "  試點團隊配置遷移"
    echo "======================================"
    echo ""
    
    declare -a teams=("platform-engineering" "security-team" "devops-alpha")
    
    for team in "${teams[@]}"; do
        migrate_team_configs "$team" "./teams/$team/configs"
        echo ""
    done
    
    echo -e "${GREEN}✅ 所有試點團隊遷移完成${NC}"
}

main "$@"
```

#### 第三階段：全面推廣（第 9-16 週）

**目標：企業範圍內完整導入**

**推廣計劃：**

```yaml
# 全面推廣階段配置
rollout_phases:
  phase_1:
    name: "核心平台團隊"
    duration_weeks: 2
    parallel: true
    teams:
      - Infrastructure
      - Security
      - DevOps
      - Platform-SRE
  
  phase_2:
    name: "產品開發團隊"
    duration_weeks: 4
    parallel: true
    teams:
      - Frontend-Team-A
      - Frontend-Team-B
      - Backend-Team-A
      - Backend-Team-B
      - Mobile-Team
      - Data-Team
  
  phase_3:
    name: "支援服務團隊"
    duration_weeks: 2
    parallel: true
    teams:
      - QA-Team
      - SRE-Team
      - Support-Team

# 監控指標
monitoring_metrics:
  daily_checks:
    - compliance_rate
    - migration_progress
    - error_rate
    - team_feedback
  
  weekly_reviews:
    - team_retrospectives
    - blocker_resolution
    - documentation_updates
    - training_effectiveness
```

**企業級推廣自動化腳本：**

```python
# scripts-enterprise-rollout-script.py
#!/usr/bin/env python3
"""
企業級配置標準全面導入腳本
協調多團隊同步遷移和培訓
"""

import asyncio
import json
from datetime import datetime, timedelta
from typing import Dict, List

class EnterpriseRolloutManager:
    def __init__(self):
        self.teams = self.load_team_config()
        self.rollout_phases = [
            {"name": "核心平台團隊", "duration": 2, "parallel": True},
            {"name": "產品開發團隊", "duration": 4, "parallel": True}, 
            {"name": "支援服務團隊", "duration": 2, "parallel": True}
        ]
    
    def load_team_config(self) -> Dict:
        """載入團隊配置資訊"""
        return {
            "platform_teams": [
                {"name": "Infrastructure", "lead": "john.doe@company.com", "size": 8},
                {"name": "Security", "lead": "jane.smith@company.com", "size": 6},
                {"name": "DevOps", "lead": "bob.wilson@company.com", "size": 12}
            ],
            "product_teams": [
                {"name": "Frontend", "lead": "alice.brown@company.com", "size": 15},
                {"name": "Backend", "lead": "charlie.davis@company.com", "size": 20},
                {"name": "Mobile", "lead": "diana.miller@company.com", "size": 10}
            ],
            "support_teams": [
                {"name": "QA", "lead": "eve.johnson@company.com", "size": 8},
                {"name": "SRE", "lead": "frank.white@company.com", "size": 6}
            ]
        }
    
    async def execute_rollout_phase(self, phase: Dict, teams: List[Dict]):
        """執行特定階段的導入"""
        print(f"🚀 開始執行階段: {phase['name']}")
        print(f"   預計完成時間: {phase['duration']} 週")
        print(f"   團隊數量: {len(teams)}")
        print()
        
        tasks = []
        for team in teams:
            if phase['parallel']:
                task = asyncio.create_task(self.migrate_team(team))
                tasks.append(task)
            else:
                await self.migrate_team(team)
        
        if tasks:
            results = await asyncio.gather(*tasks, return_exceptions=True)
            self.process_results(results, teams)
    
    async def migrate_team(self, team: Dict):
        """遷移單一團隊的配置"""
        team_name = team['name']
        print(f"  📝 開始遷移團隊: {team_name}")
        
        # 1. 發送通知
        await self.send_notification(team['lead'], 
            f"您的團隊 {team_name} 的配置檔案遷移即將開始")
        
        # 2. 執行備份
        backup_result = await self.backup_team_configs(team_name)
        
        # 3. 執行遷移
        migration_result = await self.perform_migration(team_name)
        
        # 4. 驗證結果
        validation_result = await self.validate_migration(team_name)
        
        # 5. 生成報告
        report = {
            'team': team_name,
            'team_lead': team['lead'],
            'backup': backup_result,
            'migration': migration_result,
            'validation': validation_result,
            'timestamp': datetime.now().isoformat()
        }
        
        await self.generate_team_report(report)
        
        # 6. 如果合規率低於閾值，自動建立改進任務
        if validation_result['compliance_percentage'] < 90:
            await self.create_improvement_task(team_name, report)
        
        return report
    
    async def send_notification(self, recipient: str, message: str):
        """發送通知給團隊負責人"""
        # 模擬發送郵件或 Slack 訊息
        await asyncio.sleep(0.1)
        print(f"    📧 通知已發送至: {recipient}")
    
    async def backup_team_configs(self, team_name: str) -> Dict:
        """備份團隊配置檔案"""
        await asyncio.sleep(1)  # 模擬 I/O 操作
        return {
            'status': 'success',
            'backup_path': f'/backups/{team_name}-{datetime.now().strftime("%Y%m%d")}',
            'file_count': 45
        }
    
    async def perform_migration(self, team_name: str) -> Dict:
        """執行配置檔案遷移"""
        await asyncio.sleep(2)  # 模擬較長的處理時間
        return {
            'status': 'success',
            'migrated_files': 42,
            'failed_files': 3,
            'compliance_rate': 93.3
        }
    
    async def validate_migration(self, team_name: str) -> Dict:
        """驗證遷移結果"""
        await asyncio.sleep(1)
        return {
            'status': 'success',
            'total_files': 45,
            'compliant_files': 42,
            'compliance_percentage': 93.3
        }
    
    async def generate_team_report(self, report: Dict):
        """生成團隊遷移報告"""
        team_name = report['team']
        report_path = f"reports/migration-{team_name}-{datetime.now().strftime('%Y%m%d')}.json"
        
        # 保存報告到檔案
        with open(report_path, 'w', encoding='utf-8') as f:
            json.dump(report, f, indent=2, ensure_ascii=False)
        
        print(f"    📊 報告已生成: {report_path}")
    
    async def create_improvement_task(self, team_name: str, report: Dict):
        """為低合規率團隊建立改進任務"""
        task = {
            'title': f'配置檔案命名標準改進 - {team_name}',
            'description': f'團隊 {team_name} 的合規率為 {report["validation"]["compliance_percentage"]}%，需要進一步改進',
            'assignee': report.get('team_lead'),
            'due_date': (datetime.now() + timedelta(days=7)).isoformat(),
            'priority': 'high',
            'labels': ['naming-standards', 'compliance', 'improvement']
        }
        
        # 這裡可以整合 JIRA、GitHub Issues 或其他任務管理系統
        task_file = f"tasks/improvement-{team_name}-{datetime.now().strftime('%Y%m%d')}.json"
        with open(task_file, 'w', encoding='utf-8') as f:
            json.dump(task, f, indent=2, ensure_ascii=False)
        
        print(f"    ⚠️  已建立改進任務: {task['title']}")
        print(f"       到期日: {task['due_date']}")
    
    def process_results(self, results: List, teams: List[Dict]):
        """處理階段執行結果"""
        success_count = 0
        failure_count = 0
        
        for i, result in enumerate(results):
            if isinstance(result, Exception):
                print(f"  ❌ 團隊 {teams[i]['name']} 遷移失敗: {str(result)}")
                failure_count += 1
            else:
                success_count += 1
        
        print()
        print(f"  📈 階段統計:")
        print(f"     成功: {success_count}")
        print(f"     失敗: {failure_count}")
        print(f"     總計: {len(results)}")

async def main():
    """主程式進入點"""
    manager = EnterpriseRolloutManager()
    
    print("=" * 60)
    print("  🏢 企業級配置標準全面導入")
    print("=" * 60)
    print()
    
    # 依序執行各階段
    for i, phase in enumerate(manager.rollout_phases, 1):
        print(f"\n📅 第 {i} 階段: {phase['name']} (預計 {phase['duration']} 週)")
        print("-" * 60)
        
        if i == 1:
            teams = manager.teams['platform_teams']
        elif i == 2:
            teams = manager.teams['product_teams']
        else:
            teams = manager.teams['support_teams']
        
        await manager.execute_rollout_phase(phase, teams)
        print(f"\n✅ 第 {i} 階段完成")
        print()
    
    print("=" * 60)
    print("  🎉 企業級配置標準導入完成！")
    print("=" * 60)
    print()
    print("下一步行動:")
    print("  1. 檢查所有團隊的遷移報告")
    print("  2. 追蹤改進任務的完成情況")
    print("  3. 組織回顧會議分享經驗")
    print("  4. 更新文件和最佳實踐")

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n\n⚠️  導入過程被中斷")
    except Exception as e:
        print(f"\n\n❌ 發生錯誤: {str(e)}")
        raise
```

### 培訓與支援

#### 培訓計劃

**培訓模組設計：**

```markdown
## 模組 1：命名規範概述（30 分鐘）
- 為什麼需要統一的命名規範
- 規範的核心原則
- 業務價值與技術優勢

## 模組 2：檔名語法詳解（45 分鐘）
- 段落化命名結構
- 各段落的定義與枚舉值
- 實際範例演練

## 模組 3：工具鏈使用（60 分鐘）
- 驗證工具使用
- IDE 整合配置
- Git 工作流程整合
- CI/CD 管道配置

## 模組 4：實戰演練（45 分鐘）
- 遷移現有檔案
- 建立新配置檔案
- 常見問題排除
- 最佳實踐分享
```

**培訓資源清單：**

```yaml
training_resources:
  videos:
    - title: "命名規範快速入門"
      duration: "15分鐘"
      url: "https://training.company.com/naming-101"
    
    - title: "工具鏈完整指南"
      duration: "30分鐘"
      url: "https://training.company.com/toolchain-guide"
  
  documents:
    - title: "命名規範完整手冊"
      format: "PDF"
      pages: 50
      path: "./docs/naming-conventions-handbook.pdf"
    
    - title: "快速參考卡"
      format: "PDF"
      pages: 2
      path: "./docs/quick-reference-card.pdf"
  
  interactive:
    - title: "互動式練習平台"
      type: "Web Application"
      url: "https://practice.company.com/naming"
    
    - title: "驗證工具沙盒"
      type: "Codespace"
      url: "https://sandbox.company.com/naming-validator"
```

#### 支援渠道

**多層次支援體系：**

```yaml
support_channels:
  level_1_self_service:
    - name: "文件庫"
      url: "https://docs.company.com/naming-standards"
      response_time: "即時"
    
    - name: "FAQ 頁面"
      url: "https://faq.company.com/naming"
      response_time: "即時"
    
    - name: "互動式教學"
      url: "https://learn.company.com/naming"
      response_time: "即時"
  
  level_2_community:
    - name: "Slack 頻道 #naming-standards-help"
      response_time: "< 4 小時"
      members: 150
    
    - name: "論壇討論區"
      url: "https://forum.company.com/naming"
      response_time: "< 8 小時"
  
  level_3_expert:
    - name: "平台工程團隊"
      contact: "platform-team@company.com"
      response_time: "< 1 工作日"
      hours: "週一至週五 9:00-18:00"
    
    - name: "Office Hours"
      schedule: "每週三 14:00-16:00"
      location: "Zoom / 會議室"
```

### 溝通策略

#### 利害關係人溝通計劃

```markdown
## 高階主管層
**溝通頻率**: 每月
**溝通方式**: 執行摘要報告
**關注重點**: 
- ROI 與業務價值
- 風險管理
- 資源分配

## 中階管理層
**溝通頻率**: 每兩週
**溝通方式**: 進度會議
**關注重點**:
- 團隊進度
- 障礙移除
- 資源需求

## 技術團隊
**溝通頻率**: 每週
**溝通方式**: 技術分享會
**關注重點**:
- 實作細節
- 工具使用
- 最佳實踐

## 全員
**溝通頻率**: 依里程碑
**溝通方式**: 全員郵件 + Slack 公告
**關注重點**:
- 重要里程碑
- 成功案例分享
- 表彰優秀團隊
```

#### 變更管理溝通範本

```markdown
# 企業配置標準導入通知

## 致：全體工程團隊

### 重要變更通知

我們即將在 {{START_DATE}} 開始導入企業級配置檔案命名標準。這項變更將幫助我們：

✅ 提升配置管理效率 40%
✅ 減少配置錯誤 60%
✅ 加速新成員入職
✅ 改善跨團隊協作

### 您需要做什麼

1. **參加培訓**：{{TRAINING_DATE}} 的命名規範培訓（必修）
2. **安裝工具**：按照[工具安裝指南](link)配置開發環境
3. **遷移檔案**：在 {{MIGRATION_DEADLINE}} 前完成團隊檔案遷移
4. **提供反饋**：透過[反饋表單](link)分享您的經驗

### 支援資源

- 📖 [完整文件](link)
- 🎥 [教學影片](link)
- 💬 [Slack 支援頻道](link)
- 🆘 [問題回報](link)

### 重要日期

- {{TRAINING_DATE}}: 培訓課程
- {{PILOT_START}}: 試點開始
- {{ROLLOUT_START}}: 全面推廣
- {{COMPLETION_DATE}}: 遷移截止

有任何問題，請聯繫平台工程團隊：platform-team@company.com

---
Platform Engineering Team
```

### 成效追蹤與評估

#### 關鍵績效指標（KPI）

```yaml
kpis:
  technical_metrics:
    - name: "檔名合規率"
      target: ">95%"
      measurement: "每日自動掃描"
      current: "87%"
      trend: "↗"
    
    - name: "配置錯誤率"
      target: "<2%"
      measurement: "CI/CD 失敗率"
      current: "3.5%"
      trend: "↘"
    
    - name: "工具採用率"
      target: ">90%"
      measurement: "Pre-commit hook 使用率"
      current: "85%"
      trend: "↗"
  
  business_metrics:
    - name: "配置部署時間"
      target: "<30分鐘"
      measurement: "平均部署時長"
      current: "45分鐘"
      trend: "↘"
    
    - name: "新成員上手時間"
      target: "<3天"
      measurement: "首次成功提交時間"
      current: "5天"
      trend: "↘"
    
    - name: "跨團隊協作效率"
      target: "+30%"
      measurement: "協作專案交付速度"
      current: "+15%"
      trend: "↗"
  
  adoption_metrics:
    - name: "培訓完成率"
      target: "100%"
      measurement: "培訓系統記錄"
      current: "92%"
      trend: "↗"
    
    - name: "團隊滿意度"
      target: ">4.0/5.0"
      measurement: "季度調查"
      current: "3.8/5.0"
      trend: "→"
```

#### 持續改進循環

```mermaid
graph LR
    A[收集數據] --> B[分析指標]
    B --> C[識別問題]
    C --> D[制定改進方案]
    D --> E[實施改進]
    E --> F[驗證成效]
    F --> A
```

**改進會議週期：**
- **每日站會**：追蹤當日進度與阻礙
- **每週回顧**：檢視週度指標與趨勢
- **每月總結**：評估階段成果與調整策略
- **季度審查**：全面評估與長期規劃

## 未來路線圖與展望

### 長期發展規劃

#### 2024-2025 路線圖

```mermaid
gantt
    title 檔名標準演進路線圖
    dateFormat YYYY-MM-DD
    
    section 第一季
    基礎建設完成         : done, baseline, 2024-01-01, 2024-03-31
    試點團隊導入         : done, pilot, 2024-02-01, 2024-03-15
    
    section 第二季
    全面推廣啟動         : active, rollout, 2024-04-01, 2024-06-30
    工具鏈整合優化       : tooling, 2024-05-01, 2024-06-30
    
    section 第三季
    AI 助手開發         : ai-dev, 2024-07-01, 2024-09-30
    多語言支援          : i18n, 2024-08-01, 2024-09-15
    
    section 第四季
    容器安全整合        : security, 2024-10-01, 2024-12-31
    政策即程式碼        : policy-code, 2024-11-01, 2024-12-15
```

**階段目標：**

1. **Q1 2024 - 基礎建設**
   - ✅ 完成命名規範文件
   - ✅ 建立驗證工具鏈
   - ✅ 試點團隊成功導入

2. **Q2 2024 - 規模化推廣**
   - 企業級全面推廣
   - CI/CD 深度整合
   - 監控儀表板上線

3. **Q3 2024 - 智能化升級**
   - AI 命名建議系統
   - 自動化重構工具
   - 多語言文件支援

4. **Q4 2024 - 生態系統整合**
   - 容器安全掃描整合
   - 政策即程式碼平台
   - 區塊鏈治理試點

### 新興技術整合

#### AI 驅動的命名建議系統

```python
# scripts-ai-naming-assistant-script.py
"""
AI 驅動的配置檔案命名建議系統
使用機器學習提供智能命名建議
"""

import re
from typing import List, Dict
from datetime import datetime

class AINameSuggestionEngine:
    def __init__(self):
        # 企業配置檔案上下文資料庫
        self.context_db = {
            'kubernetes': {
                'patterns': ['k8s', 'deployment', 'service', 'configmap'],
                'environments': ['dev', 'staging', 'prod'],
                'versions': ['v1', 'v2', 'beta']
            },
            'helm': {
                'patterns': ['helm', 'chart', 'values', 'template'],
                'components': ['frontend', 'backend', 'database'],
                'releases': ['stable', 'canary', 'rollback']
            },
            'governance': {
                'patterns': ['gov', 'policy', 'constraint', 'template'],
                'types': ['rbac', 'network', 'security', 'naming'],
                'scopes': ['cluster', 'namespace', 'global']
            }
        }
        
        self.naming_rules = {
            'kubernetes': 'k8s-{resource}-{name}[-{env}][-{version}].yaml',
            'helm': 'helm-chart-{component}-values[-{env}].yaml',
            'governance': 'gov-{domain}-{subject}-{purpose}[-{version}].yaml',
            'scripts': 'scripts-{action}-{target}-script.{ext}'
        }
    
    def analyze_file_context(self, file_path: str, content: str = '') -> Dict:
        """分析檔案上下文以提供更好的命名建議"""
        context = {
            'file_type': self._detect_file_type(file_path, content),
            'environment': self._extract_environment(content),
            'service_name': self._extract_service_name(content),
            'version': self._extract_version(content),
            'resource_type': self._extract_resource_type(content)
        }
        return context
    
    def generate_naming_suggestions(self, context: Dict, count: int = 5) -> List[Dict]:
        """基於上下文生成命名建議"""
        suggestions = []
        
        # 基於規則的建議
        rule_based = self._generate_rule_based_suggestions(context)
        suggestions.extend(rule_based)
        
        # 基於歷史的建議
        history_based = self._generate_history_based_suggestions(context)
        suggestions.extend(history_based)
        
        # AI 輔助建議
        ai_suggestions = self._generate_ai_suggestions(context, count - len(suggestions))
        suggestions.extend(ai_suggestions)
        
        # 排序建議（依信心分數）
        suggestions.sort(key=lambda x: x['confidence'], reverse=True)
        
        return suggestions[:count]
    
    def _generate_rule_based_suggestions(self, context: Dict) -> List[Dict]:
        """基於企業規則生成建議"""
        suggestions = []
        file_type = context.get('file_type', 'unknown')
        
        if file_type == 'kubernetes':
            service = context.get('service_name', 'service')
            resource = context.get('resource_type', 'deployment')
            env = context.get('environment')
            
            base_name = f"k8s-{resource}-{service}"
            if env:
                base_name += f"-{env}"
            
            suggestions.append({
                'name': f"{base_name}.yaml",
                'confidence': 0.95,
                'reason': '完全符合 Kubernetes 資源檔案命名規範',
                'category': 'rule_based',
                'template': self.naming_rules['kubernetes']
            })
        
        elif file_type == 'helm':
            component = context.get('service_name', 'app')
            env = context.get('environment')
            
            name = f"helm-chart-{component}-values"
            if env:
                name += f"-{env}"
            
            suggestions.append({
                'name': f"{name}.yaml",
                'confidence': 0.92,
                'reason': '標準 Helm values 檔案命名',
                'category': 'rule_based',
                'template': self.naming_rules['helm']
            })
        
        elif file_type == 'governance':
            resource = context.get('resource_type', 'policy')
            service = context.get('service_name', 'naming')
            
            suggestions.append({
                'name': f"gov-{resource}-{service}-constraint.yaml",
                'confidence': 0.90,
                'reason': '治理政策檔案標準命名',
                'category': 'rule_based',
                'template': self.naming_rules['governance']
            })
        
        return suggestions
    
    def _generate_history_based_suggestions(self, context: Dict) -> List[Dict]:
        """基於歷史命名模式生成建議"""
        # 簡化實作：分析類似檔案的命名模式
        suggestions = []
        
        file_type = context.get('file_type')
        if file_type in self.context_db:
            common_patterns = self.context_db[file_type]['patterns']
            service = context.get('service_name', 'app')
            
            for pattern in common_patterns[:2]:
                suggestions.append({
                    'name': f"{pattern}-{service}-config.yaml",
                    'confidence': 0.75,
                    'reason': f'基於 {file_type} 類型的歷史命名模式',
                    'category': 'history_based'
                })
        
        return suggestions
    
    def _generate_ai_suggestions(self, context: Dict, count: int) -> List[Dict]:
        """使用 AI 模型生成創新命名建議"""
        # 簡化實作：基於上下文的創意命名
        ai_suggestions = []
        
        service = context.get('service_name', 'service')
        env = context.get('environment', 'env')
        file_type = context.get('file_type', 'config')
        
        # 建議 1：簡潔風格
        ai_suggestions.append({
            'name': f"cfg-{service}-{env}.yaml",
            'confidence': 0.70,
            'reason': 'AI 建議：簡潔且具描述性的命名',
            'category': 'ai_generated'
        })
        
        # 建議 2：詳細風格
        timestamp = datetime.now().strftime('%Y%m')
        ai_suggestions.append({
            'name': f"{file_type}-{service}-{env}-{timestamp}.yaml",
            'confidence': 0.68,
            'reason': 'AI 建議：包含時間戳記的命名',
            'category': 'ai_generated'
        })
        
        return ai_suggestions[:count]
    
    def _detect_file_type(self, file_path: str, content: str = '') -> str:
        """偵測檔案類型"""
        path_lower = file_path.lower()
        
        if 'k8s' in path_lower or 'kubernetes' in path_lower:
            return 'kubernetes'
        elif 'helm' in path_lower:
            return 'helm'
        elif 'governance' in path_lower or 'policy' in path_lower:
            return 'governance'
        elif content and 'kind: Deployment' in content:
            return 'kubernetes'
        elif content and 'apiVersion: templates.gatekeeper.sh' in content:
            return 'governance'
        else:
            return 'unknown'
    
    def _extract_environment(self, content: str) -> str:
        """從內容中提取環境資訊"""
        environments = ['production', 'staging', 'development', 'prod', 'stage', 'dev']
        content_lower = content.lower()
        
        for env in environments:
            if env in content_lower:
                # 標準化環境名稱
                if env in ['production', 'prod']:
                    return 'prod'
                elif env in ['staging', 'stage']:
                    return 'staging'
                elif env in ['development', 'dev']:
                    return 'dev'
                return env
        
        return None
    
    def _extract_service_name(self, content: str) -> str:
        """提取服務名稱"""
        patterns = [
            r'name:\s*([a-zA-Z0-9-]+)',
            r'app:\s*([a-zA-Z0-9-]+)',
            r'service:\s*([a-zA-Z0-9-]+)',
            r'app\.kubernetes\.io/name:\s*([a-zA-Z0-9-]+)'
        ]
        
        for pattern in patterns:
            match = re.search(pattern, content)
            if match:
                return match.group(1)
        
        return 'service'
    
    def _extract_version(self, content: str) -> str:
        """提取版本資訊"""
        version_pattern = r'version:\s*["\']?([v]?\d+\.?\d*\.?\d*)["\']?'
        match = re.search(version_pattern, content)
        if match:
            return match.group(1)
        return None
    
    def _extract_resource_type(self, content: str) -> str:
        """提取 Kubernetes 資源類型"""
        kind_pattern = r'kind:\s*([A-Za-z]+)'
        match = re.search(kind_pattern, content)
        if match:
            kind = match.group(1).lower()
            # 標準化資源類型名稱
            type_mapping = {
                'deployment': 'deployment',
                'service': 'service',
                'configmap': 'configmap',
                'secret': 'secret',
                'ingress': 'ingress',
                'constrainttemplate': 'ct',
                'constraint': 'constraint'
            }
            return type_mapping.get(kind, kind)
        
        return 'config'

def demo_ai_naming_assistant():
    """AI 命名助手示範"""
    ai_engine = AINameSuggestionEngine()
    
    # 模擬檔案上下文
    sample_content = """
apiVersion: apps/v1
kind: Deployment
metadata:
  name: user-service
  labels:
    app.kubernetes.io/name: user-service
    environment: production
spec:
  replicas: 3
"""
    
    print("🤖 AI 命名建議系統示範")
    print("=" * 60)
    print()
    
    context = ai_engine.analyze_file_context("configs/user-deployment.yaml", sample_content)
    print("📋 檔案上下文分析:")
    for key, value in context.items():
        print(f"   {key}: {value}")
    print()
    
    suggestions = ai_engine.generate_naming_suggestions(context)
    
    print("💡 命名建議（按信心分數排序）:")
    print()
    for i, suggestion in enumerate(suggestions, 1):
        print(f"{i}. {suggestion['name']}")
        print(f"   ✓ 信心分數: {suggestion['confidence']:.0%}")
        print(f"   ✓ 理由: {suggestion['reason']}")
        print(f"   ✓ 類別: {suggestion['category']}")
        if 'template' in suggestion:
            print(f"   ✓ 範本: {suggestion['template']}")
        print()

if __name__ == "__main__":
    demo_ai_naming_assistant()
```

#### 自動化持續合規監控

```python
# scripts-continuous-compliance-monitor-script.py
"""
持續合規性監控系統
實時監控和報告配置檔案命名合規狀況
"""

import os
import time
import json
from datetime import datetime, timedelta
from collections import defaultdict
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler

class ComplianceMonitor(FileSystemEventHandler):
    def __init__(self, validator, alert_threshold=0.9):
        self.validator = validator
        self.alert_threshold = alert_threshold
        self.stats = defaultdict(int)
        self.alerts = []
        
    def on_created(self, event):
        """檔案建立事件處理"""
        if not event.is_directory and event.src_path.endswith(('.yaml', '.yml')):
            self._check_file_compliance(event.src_path, 'created')
    
    def on_modified(self, event):
        """檔案修改事件處理"""
        if not event.is_directory and event.src_path.endswith(('.yaml', '.yml')):
            self._check_file_compliance(event.src_path, 'modified')
    
    def _check_file_compliance(self, file_path: str, action: str):
        """檢查檔案合規性"""
        filename = os.path.basename(file_path)
        is_compliant = self.validator.validate_filename(filename)
        
        timestamp = datetime.now().isoformat()
        
        if is_compliant:
            self.stats['compliant'] += 1
            print(f"✅ [{timestamp}] {action.upper()}: {file_path} - 合規")
        else:
            self.stats['non_compliant'] += 1
            print(f"❌ [{timestamp}] {action.upper()}: {file_path} - 不合規")
            
            # 觸發告警
            self._trigger_alert(file_path, filename)
    
    def _trigger_alert(self, file_path: str, filename: str):
        """觸發合規告警"""
        alert = {
            'timestamp': datetime.now().isoformat(),
            'file_path': file_path,
            'filename': filename,
            'severity': 'warning',
            'message': f'檔案 {filename} 不符合企業命名規範'
        }
        
        self.alerts.append(alert)
        
        # 發送通知（可整合 Slack, Email 等）
        self._send_notification(alert)
    
    def _send_notification(self, alert: Dict):
        """發送告警通知"""
        # 簡化實作：僅打印告警
        print(f"   🚨 告警: {alert['message']}")
    
    def get_compliance_rate(self) -> float:
        """計算當前合規率"""
        total = self.stats['compliant'] + self.stats['non_compliant']
        if total == 0:
            return 1.0
        return self.stats['compliant'] / total

def start_compliance_monitoring(path: str, validator):
    """啟動持續合規監控"""
    print("🔍 啟動持續合規性監控系統")
    print(f"📂 監控路徑: {path}")
    print("=" * 60)
    print()
    
    event_handler = ComplianceMonitor(validator)
    observer = Observer()
    observer.schedule(event_handler, path, recursive=True)
    observer.start()
    
    try:
        while True:
            time.sleep(10)
            
            # 定期報告合規率
            compliance_rate = event_handler.get_compliance_rate()
            print(f"\n📊 當前合規率: {compliance_rate:.1%}")
            print(f"   合規檔案: {event_handler.stats['compliant']}")
            print(f"   不合規檔案: {event_handler.stats['non_compliant']}")
            print()
            
    except KeyboardInterrupt:
        observer.stop()
        print("\n⏹️  監控已停止")
    
    observer.join()
```

### 社群與生態系統

#### 開源貢獻計劃

**貢獻領域：**
1. 驗證工具改進
2. IDE 插件開發
3. 文件翻譯與在地化
4. 最佳實踐案例分享
5. 教學內容製作

#### 行業標準推動

**標準化活動：**
- CNCF 工作組參與
- Kubernetes SIG 提案
- 雲原生最佳實踐白皮書
- 行業標準制定合作

## 附錄

### A. 完整的檔名模式正則表達式

```regex
^([0-9]{2}-)?[a-z0-9]+(-[a-z0-9]+)*(-v[0-9]+(-[0-9]+)?)?\.([a-z]{2,4})$
```

### B. 常用術語標準縮寫表

| 完整術語 | 標準縮寫 | 使用場景 |
|---------|---------|---------|
| configuration | config | 所有配置檔案 |
| deployment | deploy | 部署相關 |
| development | dev | 開發環境 |
| production | prod | 生產環境 |
| staging | stage | 預發布環境 |
| network-policy | netpol | 網路政策 |
| resource-quota | quota | 資源配額 |
| limit-range | limit | 限制範圍 |
| service | svc | 服務配置 |
| ingress | ing | 入口配置 |

### C. 檔名段落枚舉值清單

#### Scope 枚舉值
- global
- platform
- cluster
- namespace
- application
- component

#### Domain 枚舉值
- network
- security
- storage
- compute
- observability
- governance
- compliance

#### Subject 枚舉值
- policy
- quota
- limit
- rbac
- config
- deployment
- service
- ingress
- secret
- configmap

#### Purpose 枚舉值
- config
- template
- validation
- enforcement
- monitoring
- audit
- backup
- restore

#### Environment 枚舉值
- dev
- test
- stage
- prod
- dr

### D. 參考資源

- [Kubernetes 官方命名規範](https://kubernetes.io/docs/concepts/overview/working-with-objects/names/)
- [GitOps 最佳實踐](https://www.gitops.tech/)
- [Open Policy Agent 文件](https://www.openpolicyagent.org/)
- [Kustomize 文件](https://kustomize.io/)

---

**文件版本**: v1.0  
**最後更新**: 2025-11-04  
**維護單位**: Platform Engineering Team  
**聯絡方式**: platform-team@regulatory-agency.gov

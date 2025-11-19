# 模組目錄 - 完整索引

> **責任範圍**: 63個模組的完整索引、快速查詢、依賴關係、操作入口
> **更新日期**: 2025-11-07
> **維護者**: 各模組 owner（見下表）

---

## 快速查詢

### 按功能查詢模組

```bash
# 查找身份認證相關
→ 01-core/identity

# 查找 AI 代理
→ 02-intelligence/agents

# 查找自動修復
→ 03-ai-governance/auto-remediation

# 查找 CI/CD 流水線
→ 06-devops/pipelines

# 查找 PR 自動化（機器人）
→ 06-devops/pr-automation

# 查找 SBOM 工具
→ 07-security/sbom-tools

# 查找日誌系統
→ 08-observability/logging

# 查找測試框架
→ 13-testing/e2e
```

### 按層級查詢

```bash
# L1 (本地獨立運行)
find . -type d -name "*-L1"

# L5 (完整企業級)
find . -type d -name "*-L5"

# 特定模組的所有層級
ls -la 05-applications/backend/backend-L*
```

---

## 一、核心服務層 (01-core)

| 模組                     | Module ID                            | 位置                                 | 責任                              | 層級  | 關鍵 API/入口  |
| ------------------------ | ------------------------------------ | ------------------------------------ | --------------------------------- | ----- | -------------- |
| **identity**             | core.identity@L1-L5                  | `01-core/identity/`                  | 身份認證、授權、JWT               | L1-L5 | Port: 3001     |
| **eventing**             | core.eventing@L1-L5                  | `01-core/eventing/`                  | 事件總線、Redis Pub/Sub           | L1-L5 | Redis: 6379    |
| **lifecycle**            | core.lifecycle@L1-L5                 | `01-core/lifecycle/`                 | 生命週期管理、SLA監控             | L1-L5 | Port: 3010     |
| **contracts**            | core.contracts@L1-L5                 | `01-core/contracts/`                 | API 合約定義、版本管理            | L1-L5 | Schema files   |
| **metadata-schemas**     | core.metadata-schemas@L1-L5          | `01-core/metadata-schemas/`          | 元數據 Schema 定義                | L1-L5 | JSON Schema    |
| **fixops-slageist-core** | core.fixops-slageist-core@L1-L5      | `01-core/fixops-slageist-core/`      | AI 提供者管理、領域實體、啟動配置 | L1-L5 | Python Library |
| **fixops-slageist**      | core.lifecycle.fixops-slageist@L1-L5 | `01-core/lifecycle/fixops-slageist/` | SLA 監控服務、意識狀態追蹤        | L1-L5 | Port: 3010     |

**依賴關係**:

- identity → 所有需要認證的服務
- eventing → backend, policy-evaluator, ai-agent
- lifecycle → fixops-slageist service
- fixops-slageist-core → fixops-slageist service, fixops-slageist-ai
- fixops-slageist → fixops-slageist-core (AI providers)

**快速啟動**:

```bash
# 啟動核心服務
docker-compose up -d identity event-bus lifecycle

# 驗證
curl http://localhost:3001/health
curl http://localhost:3010/consciousness
```

---

## 二、AI 智能層 (02-intelligence)

| 模組                      | Module ID                             | 位置                                             | 責任                         | 層級   | 關鍵 API/入口  |
| ------------------------- | ------------------------------------- | ------------------------------------------------ | ---------------------------- | ------ | -------------- |
| **agents**                | intelligence.agents@L1-L5             | `02-intelligence/agents/`                        | AI 代理、決策引擎            | L1-L5  | Port: 3002     |
| **model-registry**        | intelligence.model-registry@L1-L5     | `02-intelligence/model-registry/`                | AI 模型註冊、版本管理        | L1-L5  | Registry API   |
| **prompt-policies**       | intelligence.prompt-policies@L1-L5    | `02-intelligence/prompt-policies/`               | Prompt 治理、安全策略        | L1-L5  | Policy API     |
| **eval-suites**           | intelligence.eval-suites@L1-L5        | `02-intelligence/eval-suites/`                   | AI 評估、測試套件            | L1-L5  | Eval API       |
| **fixops-slageist-ai**    | intelligence.fixops-slageist-ai@L1-L5 | `02-intelligence/fixops-slageist-ai/`            | RAG 引擎、向量儲存、模型管理 | L1-L5  | Python Library |
| **rag-engine**            | (開發中)                              | `02-intelligence/modules/rag-engine/`            | RAG 知識庫引擎               | 開發中 | -              |
| **remediation-advisor**   | (開發中)                              | `02-intelligence/modules/remediation-advisor/`   | 智能修復建議                 | 開發中 | -              |
| **supply-chain-analyzer** | (開發中)                              | `02-intelligence/modules/supply-chain-analyzer/` | 供應鏈分析                   | 開發中 | -              |

**依賴關係**:

- agents → model-registry, prompt-policies
- rag-engine → agents, policy-evaluator
- fixops-slageist-ai → fixops-slageist-core (providers), model-registry

**快速啟動**:

```bash
# 啟動 AI 代理
docker-compose up -d ai-agent

# 測試
curl http://localhost:3002/api/agents/health
```

---

## 三、AI 治理層 (03-ai-governance)

| 模組                     | Module ID                                | 位置                                     | 責任           | 層級  | 關鍵 API/入口   |
| ------------------------ | ---------------------------------------- | ---------------------------------------- | -------------- | ----- | --------------- |
| **policy-evaluator**     | ai-governance.policy-evaluator@L1-L5     | `03-ai-governance/policy-evaluator/`     | 策略評估引擎   | L1-L5 | Port: 3003      |
| **auto-remediation**     | ai-governance.auto-remediation@L1-L5     | `03-ai-governance/auto-remediation/`     | 自動修復執行   | L1-L5 | Remediation API |
| **rag-decision-support** | ai-governance.rag-decision-support@L1-L5 | `03-ai-governance/rag-decision-support/` | RAG 決策支持   | L1-L5 | Decision API    |
| **governance-metadata**  | ai-governance.governance-metadata@L1-L5  | `03-ai-governance/governance-metadata/`  | 治理元數據管理 | L1-L5 | Metadata API    |

**依賴關係**:

- policy-evaluator → identity, eventing
- auto-remediation → policy-evaluator, agents

**快速啟動**:

```bash
# 啟動治理引擎
docker-compose up -d policy-evaluator

# 測試策略評估
curl http://localhost:3003/api/policies/evaluate
```

---

## 四、平台基礎層 (04-platform)

| 模組               | Module ID                     | 位置                          | 責任                 | 層級  | 關鍵文件      |
| ------------------ | ----------------------------- | ----------------------------- | -------------------- | ----- | ------------- |
| **operators**      | platform.operators@L1-L5      | `04-platform/operators/`      | Kubernetes Operators | L1-L5 | CRD yamls     |
| **runtime-images** | platform.runtime-images@L1-L5 | `04-platform/runtime-images/` | 容器鏡像構建         | L1-L5 | Dockerfiles   |
| **platform-apis**  | platform.platform-apis@L1-L5  | `04-platform/platform-apis/`  | 平台統一 API         | L1-L5 | OpenAPI specs |

**依賴關係**:

- operators → platform-apis
- runtime-images → 所有服務的基礎鏡像

**快速操作**:

```bash
# 部署 Operators
kubectl apply -f 04-platform/operators/operators-L2/manifests/

# 構建運行時鏡像
cd 04-platform/runtime-images/runtime-images-L1
docker build -t ops-core-runtime:latest .
```

---

## 五、應用服務層 (05-applications) 🔒

> ⚠️ **此層包含自動化機器人和 API 組件，請勿移動**

| 模組                 | Module ID                           | 位置                                | 責任          | 層級  | 關鍵 API/入口 |
| -------------------- | ----------------------------------- | ----------------------------------- | ------------- | ----- | ------------- |
| **backend**          | applications.backend@L1-L5          | `05-applications/backend/`          | 後端 API 服務 | L1-L5 | Port: 3004    |
| **frontend**         | applications.frontend@L1-L5         | `05-applications/frontend/`         | 前端應用      | L1-L5 | Port: 5173    |
| **apps**             | applications.apps@L1-L5             | `05-applications/apps/`             | 完整應用集合  | L1-L5 | Various       |
| **services-samples** | applications.services-samples@L1-L5 | `05-applications/services-samples/` | 服務範例      | L1-L5 | Sample APIs   |

**核心組件**:

```bash
# Backend 核心服務（不可移動）
05-applications/backend/backend-L1/src/
05-applications/backend/backend-L2/src/
05-applications/backend/backend-L3/src/
05-applications/backend/backend-L4/src/
05-applications/backend/backend-L5/src/

# 還有：root-system-core/apps/backend/src/
# - automation-engine.ts （自動化引擎）
# - code-scanner.ts （代碼掃描器）
```

**依賴關係**:

- backend → identity, eventing, database
- frontend → backend APIs

**快速啟動**:

```bash
# 啟動完整應用棧
docker-compose up -d frontend backend database

# 訪問
open http://localhost:5173
curl http://localhost:3004/api/health
```

---

## 六、DevOps 自動化層 (06-devops) 🔒

> ⚠️ **此層包含 PR 自動化機器人，請勿移動**

| 模組              | Module ID                  | 位置                       | 責任             | 層級  | 關鍵文件       |
| ----------------- | -------------------------- | -------------------------- | ---------------- | ----- | -------------- |
| **pr-automation** | devops.pr-automation@L1-L5 | `06-devops/pr-automation/` | PR 自動化機器人  | L1-L5 | Bot scripts    |
| **pipelines**     | devops.pipelines@L1-L5     | `06-devops/pipelines/`     | CI/CD 流水線定義 | L1-L5 | Pipeline yamls |
| **ci-templates**  | devops.ci-templates@L1-L5  | `06-devops/ci-templates/`  | CI 模板庫        | L1-L5 | Template files |
| **gitops-flux**   | devops.gitops-flux@L1-L5   | `06-devops/gitops-flux/`   | GitOps 配置      | L1-L5 | Flux configs   |

**PR 自動化機器人位置**:

```bash
06-devops/pr-automation/pr-automation-L1/
06-devops/pr-automation/pr-automation-L2/
06-devops/pr-automation/pr-automation-L3/
06-devops/pr-automation/pr-automation-L4/
06-devops/pr-automation/pr-automation-L5/
```

**依賴關係**:

- pr-automation → GitHub API, code-scanner, auto-remediation
- pipelines → ci-templates
- gitops-flux → Kubernetes cluster

**快速操作**:

```bash
# 觸發 PR 自動化
gh pr create --title "test" --body "trigger automation"

# 查看流水線狀態
kubectl get pipelines -n gitops

# 同步 GitOps
flux reconcile kustomization ops-core-root-system
```

---

## 七、安全工具層 (07-security)

| 模組                             | Module ID                                   | 位置                                        | 責任            | 層級  | 關鍵工具         |
| -------------------------------- | ------------------------------------------- | ------------------------------------------- | --------------- | ----- | ---------------- |
| **sbom-tools**                   | security.sbom-tools@L1-L5                   | `07-security/sbom-tools/`                   | SBOM 生成、驗證 | L1-L5 | Syft, Grype      |
| **attestation**                  | security.attestation@L1-L5                  | `07-security/attestation/`                  | 構建證明、簽名  | L1-L5 | Cosign, Sigstore |
| **policy-enforcement**           | security.policy-enforcement@L1-L5           | `07-security/policy-enforcement/`           | 策略強制執行    | L1-L5 | OPA, Kyverno     |
| **secrets-operator-integration** | security.secrets-operator-integration@L1-L5 | `07-security/secrets-operator-integration/` | 密鑰管理集成    | L1-L5 | Vault, ESO       |

**依賴關係**:

- sbom-tools → 所有構建流水線
- attestation → sbom-tools
- policy-enforcement → Kubernetes cluster

**快速操作**:

```bash
# 生成 SBOM
syft packages . -o spdx-json > sbom.spdx.json

# 簽名構建
cosign sign --key cosign.key <image>

# 驗證策略
conftest test manifest.yaml -p security/policies/
```

---

## 八、可觀測性層 (08-observability)

| 模組               | Module ID                          | 位置                               | 責任         | 層級  | 服務端口 |
| ------------------ | ---------------------------------- | ---------------------------------- | ------------ | ----- | -------- |
| **telemetry**      | observability.telemetry@L1-L5      | `08-observability/telemetry/`      | 遙測數據收集 | L1-L5 | -        |
| **logging**        | observability.logging@L1-L5        | `08-observability/logging/`        | 日誌聚合     | L1-L5 | -        |
| **tracing**        | observability.tracing@L1-L5        | `08-observability/tracing/`        | 分佈式追蹤   | L1-L5 | -        |
| **alerting-rules** | observability.alerting-rules@L1-L5 | `08-observability/alerting-rules/` | 告警規則定義 | L1-L5 | -        |

**依賴關係**:

- telemetry → Prometheus, Grafana
- logging → Loki, FluentBit
- tracing → Jaeger, Tempo

**快速操作**:

```bash
# 啟動監控棧
docker-compose up -d prometheus grafana

# 訪問 Grafana
open http://localhost:3001

# 查看日誌
docker-compose logs -f backend

# 查看追蹤
open http://localhost:16686  # Jaeger UI
```

---

## 九、集成連接層 (09-integration)

| 模組                    | Module ID                             | 位置                                  | 責任           | 層級  |
| ----------------------- | ------------------------------------- | ------------------------------------- | -------------- | ----- |
| **marketplace-plugins** | integration.marketplace-plugins@L1-L5 | `09-integration/marketplace-plugins/` | 市場插件系統   | L1-L5 |
| **webhook-adapters**    | integration.webhook-adapters@L1-L5    | `09-integration/webhook-adapters/`    | Webhook 適配器 | L1-L5 |
| **connectors**          | integration.connectors@L1-L5          | `09-integration/connectors/`          | 外部系統連接器 | L1-L5 |

**依賴關係**:

- webhook-adapters → eventing
- connectors → 各外部系統 API

**快速操作**:

```bash
# 註冊 Webhook
curl -X POST http://localhost:3004/api/webhooks/register \
  -d '{"url": "https://example.com/webhook", "events": ["pr.created"]}'

# 測試連接器
curl http://localhost:3004/api/connectors/github/test
```

---

## 十、共享庫層 (10-shared)

| 模組          | Module ID              | 位置                   | 責任                | 層級  |
| ------------- | ---------------------- | ---------------------- | ------------------- | ----- |
| **libs**      | shared.libs@L1-L5      | `10-shared/libs/`      | 共享函數庫          | L1-L5 |
| **types**     | shared.types@L1-L5     | `10-shared/types/`     | TypeScript 類型定義 | L1-L5 |
| **cli**       | shared.cli@L1-L5       | `10-shared/cli/`       | CLI 工具集          | L1-L5 |
| **templates** | shared.templates@L1-L5 | `10-shared/templates/` | 模板文件            | L1-L5 |

**使用方式**:

```typescript
// 導入共享類型
import { ModuleConfig, TierLevel } from '@shared/types';

// 使用共享函數
import { validateSchema } from '@shared/libs/validation';

// 使用 CLI
ops-cli module create --name new-module --tier L1
```

---

## 十一、示例範本層 (11-examples)

| 模組                   | Module ID                         | 位置                              | 責任         | 層級  |
| ---------------------- | --------------------------------- | --------------------------------- | ------------ | ----- |
| **quickstarts**        | examples.quickstarts@L1-L5        | `11-examples/quickstarts/`        | 快速入門示例 | L1-L5 |
| **scenario-playbooks** | examples.scenario-playbooks@L1-L5 | `11-examples/scenario-playbooks/` | 場景劇本     | L1-L5 |

**快速開始**:

```bash
# 運行快速入門
cd 11-examples/quickstarts/quickstarts-L1
./run-quickstart.sh

# 執行場景劇本
cd 11-examples/scenario-playbooks/scenario-playbooks-L1
./playbook-01-basic-deployment.sh
```

---

## 十二、文檔管理層 (12-documentation)

| 模組                 | Module ID                            | 位置                                 | 責任         | 層級  |
| -------------------- | ------------------------------------ | ------------------------------------ | ------------ | ----- |
| **docs-site**        | documentation.docs-site@L1-L5        | `12-documentation/docs-site/`        | 文檔站點     | L1-L5 |
| **design-decisions** | documentation.design-decisions@L1-L5 | `12-documentation/design-decisions/` | 架構決策記錄 | L1-L5 |
| **changelogs**       | documentation.changelogs@L1-L5       | `12-documentation/changelogs/`       | 變更日誌     | L1-L5 |
| **governance-maps**  | documentation.governance-maps@L1-L5  | `12-documentation/governance-maps/`  | 治理關係圖   | L1-L5 |

**快速操作**:

```bash
# 構建文檔站點
cd 12-documentation/docs-site/docs-site-L1
npm run docs:build

# 創建 ADR
cp templates/adr-template.md design-decisions/adr-$(date +%Y%m%d)-new-decision.md

# 更新變更日誌
echo "## [1.2.0] - $(date +%Y-%m-%d)" >> changelogs/CHANGELOG.md
```

---

## 十三、測試驗證層 (13-testing)

| 模組                      | Module ID                           | 位置                                | 責任                        | 層級  |
| ------------------------- | ----------------------------------- | ----------------------------------- | --------------------------- | ----- |
| **e2e**                   | testing.e2e@L1-L5                   | `13-testing/e2e/`                   | 端到端測試                  | L1-L5 |
| **contract-tests**        | testing.contract-tests@L1-L5        | `13-testing/contract-tests/`        | 契約測試                    | L1-L5 |
| **fuzz**                  | testing.fuzz@L1-L5                  | `13-testing/fuzz/`                  | 模糊測試                    | L1-L5 |
| **chaos-experiments**     | testing.chaos-experiments@L1-L5     | `13-testing/chaos-experiments/`     | 混沌工程                    | L1-L5 |
| **performance-tests**     | testing.performance-tests@L1-L5     | `13-testing/performance-tests/`     | 性能測試                    | L1-L5 |
| **fixops-slageist-tests** | testing.fixops-slageist-tests@L1-L5 | `13-testing/fixops-slageist-tests/` | FixOpsSLAgeist 模組測試套件 | L1-L5 |

**快速操作**:

```bash
# 運行 E2E 測試
cd 13-testing/e2e
./run.sh

# 運行契約測試
cd 13-testing/contract-tests
./run-contract-tests.sh

# 運行混沌實驗
cd 13-testing/chaos-experiments
./run-chaos-tests.sh

# 性能測試
cd 13-testing/performance-tests
k6 run performance-test.js
```

---

## 模組依賴圖

```
┌─────────────────────────────────────────────────────────┐
│  13-testing (測試所有層)                                │
├─────────────────────────────────────────────────────────┤
│  05-applications (frontend, backend) 🔒                │
│  ↓ 依賴                                                  │
├─────────────────────────────────────────────────────────┤
│  04-platform (operators, APIs, images)                  │
│  03-ai-governance (policy, auto-fix)                    │
│  02-intelligence (agents, RAG) 🔒                       │
│  ↓ 依賴                                                  │
├─────────────────────────────────────────────────────────┤
│  01-core (identity, events, lifecycle)                  │
│  10-shared (libs, types, cli, templates)                │
├─────────────────────────────────────────────────────────┤
│  橫向支持層:                                             │
│  06-devops (CI/CD, PR automation) 🔒                    │
│  07-security (SBOM, attestation)                        │
│  08-observability (logging, metrics, tracing)           │
│  09-integration (webhooks, connectors)                  │
│  11-examples (quickstarts, playbooks)                   │
│  12-documentation (docs, ADRs, changelogs)              │
└─────────────────────────────────────────────────────────┘

🔒 = 包含自動化機器人或 API 組件，請勿移動
```

---

## 層級選擇決策樹

```
需要什麼功能？
│
├─ 本地開發測試
│  → 使用 L1 (獨立運行)
│     cd <module>/<module>-L1
│     docker-compose up
│
├─ Kubernetes 部署
│  → 使用 L2 (容器化)
│     kubectl apply -f <module>/<module>-L2/manifests/
│
├─ 企業級功能（RBAC、審計）
│  → 使用 L3 (企業級)
│     需要: 策略引擎、E2E 測試
│
├─ 多雲生產環境
│  → 使用 L4 (多雲)
│     需要: SBOM、安全掃描、混沌測試
│
└─ 完全自主運維
   → 使用 L5 (自主化)
      需要: 來源驗證、災難恢復策略
```

---

## 快速操作命令集

### 查找模組

```bash
# 列出所有模組
find . -name "module.yaml" -exec dirname {} \;

# 查找特定層級
find . -type d -name "*-L3"

# 查找包含特定功能
grep -r "auto-remediation" . --include="module.yaml"
```

### 驗證模組結構

```bash
# 驗證所有模組
python3 scripts/validate-tiers.py

# 驗證特定模組
python3 scripts/validate-tiers.py 05-applications/backend

# 驗證命名規範
python3 scripts/validate-naming.py
```

### 部署操作

```bash
# 部署特定層級到 K8s
kubectl apply -k <module>/<module>-L2/manifests/

# 部署整個棧（L2）
for module in 01-core/identity 01-core/eventing 05-applications/backend; do
  kubectl apply -k $module/*-L2/manifests/
done

# 使用 GitOps 部署
flux create kustomization ops-core \
  --source=GitRepository/ops-core-root-system \
  --path="./06-devops/gitops-flux/gitops-flux-L2/manifests" \
  --prune=true \
  --interval=5m
```

### 測試操作

```bash
# 測試特定模組
cd <module>/<module>-L2/tests
npm test

# 運行 E2E 測試
cd 13-testing/e2e
./run.sh

# 運行契約測試
cd 13-testing/contract-tests
./run-contract-tests.sh
```

---

## 模組添加檢查清單

新增模組時必須完成：

```markdown
□ 創建目錄結構
□ <category>/<module-name>/
□ <module-name>-L1/ 到 L5/
□ 每個層級包含: src/, contracts/, manifests/, tests/

□ 創建配置文件
□ module.yaml (包含完整元數據)
□ README.md (模組說明)

□ 定義 Module ID
□ 格式: <domain>.<module-name>@L1-L5
□ 在 module.yaml 中聲明

□ 設置 Owner
□ 指定負責團隊郵箱
□ 在 module.yaml 中聲明

□ 定義依賴關係
□ 明確上游依賴
□ 在 README 中說明

□ 創建測試
□ L1: unit tests
□ L2: integration tests
□ L3: e2e tests
□ L4: resilience tests
□ L5: chaos tests

□ 更新文檔
□ 更新本 MODULE_CATALOG.md
□ 添加到相關 README
□ 創建 ADR（如有架構決策）

□ CI/CD 集成
□ 添加到 tier-validation.yml
□ 創建模組特定 workflow（如需要）
□ 配置 GitOps 同步

□ 驗證
□ python3 scripts/validate-tiers.py
□ python3 scripts/validate-naming.py
□ conftest test . -p conftest/policies/
```

---

## 模組狀態說明

| 狀態                    | 說明                     | 行動                 |
| ----------------------- | ------------------------ | -------------------- |
| **L5 Production Ready** | 完整實現所有 5 個層級    | 可用於生產環境       |
| **L1-L4**               | 部分層級實現             | 根據需求選擇合適層級 |
| **Metadata Only (0/5)** | 僅元數據定義，無層級實現 | 需要定義層級結構     |
| **In Dev**              | 開發中，結構未定         | 等待開發完成         |

---

## 相關文檔

- [治理體系完整手冊](./GOVERNANCE_COMPLETE.md) - 命名規範、驗證流程
- [分層結構指南](./TIER_STRUCTURE_GUIDE.md) - L1-L5 層級詳解
- [自動化狀態報告](./AUTOMATION_STATUS.md) - 自動化能力現狀
- [產品路線圖](./PRODUCT_ROADMAP.md) - 商業化規劃

---

## 維護說明

**更新頻率**:

- 新增/移除模組時 → 立即更新
- 層級升級時 → 立即更新
- 定期審查 → 每月一次

**更新方式**:

```bash
# 自動生成（未來）
python3 scripts/generate-catalog.py > MODULE_CATALOG.md

# 手動更新
vim MODULE_CATALOG.md
git add MODULE_CATALOG.md
git commit -m "docs: update module catalog"
```

**責任人**: Documentation Team (documentation-team@example.com)

---

**最後更新**: 2025-11-07
**版本**: 1.0.0
**總模組數**: 63
**生產就緒**: 50 (79.4%)

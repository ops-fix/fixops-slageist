# 治理體系完整手冊

> **責任範圍**: 平台中立、嚴格驗證、命名規範、生命週期管理
> **執行原則**: 自動化優先、零容忍未知字段、雙重哈希驗證
> **適用範圍**: 所有模組、所有層級(L1-L5)、所有資源

---

## 一、治理核心原則

### 1.1 平台中立性
```yaml
✓ 支持任何 Kubernetes 發行版 (v1.30+)
✓ 兼容任何 GitOps 工具 (Argo CD, Flux)
✓ 使用 namespace.io/* 標籤（非供應商特定）
✓ 通用模式確保可移植性
```

### 1.2 嚴格驗證
```yaml
必須項:
  - Schema 驗證（無未知字段）
  - Policy 檢查（OPA/Conftest/Gatekeeper）
  - 命名規範強制執行
  - 生命週期狀態驗證
  - 雙重哈希完整性驗證
```

### 1.3 自動化執行
```yaml
觸發點:
  - PR 創建 → 完整治理檢查
  - 代碼推送 → 快速合規掃描
  - 定時任務 → 持續合規審計
  - 手動觸發 → 全面深度檢查
```

---

## 二、命名規範體系

### 2.1 Namespace 命名

**強制模式**: `^(team|tenant|feature)-[a-z0-9-]+$`

```bash
✓ 正確示例:
  team-platform-dev
  tenant-customer-prod
  feature-analytics-staging
  team-security-test

✗ 錯誤示例:
  my-namespace        # 不符合前綴規則
  Team-Platform       # 不允許大寫
  platform_dev        # 不允許下劃線
  123-team           # 不能以數字開頭
```

**前綴語義**:
- `team-*`: 組織內部團隊專用空間
- `tenant-*`: 外部租戶隔離空間
- `feature-*`: 功能特性測試空間

### 2.2 模組命名

**格式**: `<domain>.<module>@Lx`

```yaml
示例:
  moduleIdBase: core.identity
  tiers:
    L1: core.identity@L1
    L2: core.identity@L2
    L3: core.identity@L3
    L4: core.identity@L4
    L5: core.identity@L5

domain 分類:
  - core: 核心服務（identity, eventing, lifecycle）
  - intelligence: AI/ML（agents, model-registry）
  - ai-governance: AI 治理（policy-evaluator, auto-remediation）
  - platform: 平台基礎（operators, runtime-images）
  - applications: 應用層（frontend, backend, apps）
  - devops: DevOps 工具（pipelines, gitops, pr-automation）
  - security: 安全工具（sbom, attestation, policy-enforcement）
  - observability: 可觀測性（telemetry, logging, tracing）
  - integration: 集成（marketplace-plugins, webhook-adapters）
  - shared: 共享庫（libs, types, cli, templates）
  - examples: 示例（quickstarts, playbooks）
  - documentation: 文檔（docs-site, design-decisions）
  - testing: 測試（e2e, contract-tests, chaos）
```

### 2.3 CI/CD 命名

**Workflow**: `ci-<check>-<domain>.<module>@Lx`
```bash
ci-schema-validate-core.identity@L1
ci-contract-tests-intelligence.agents@L2
ci-e2e-security.sbom-tools@L3
ci-security-scan-platform.operators@L4
ci-provenance-verify-devops.pipelines@L5
```

**Release**: `<domain>-<module>-l<x>`
```bash
core-identity-l1
intelligence-agents-l3
security-sbom-tools-l5
```

**Artifact**: `bundle-<domain>.<module>@Lx-<semver>-<shortsha>`
```bash
bundle-core.identity@L1-1.0.0-abc1234
bundle-intelligence.agents@L3-2.1.0-def5678
bundle-security.sbom-tools@L5-3.0.0-ghi9012
```

---

## 三、標籤與註解體系

### 3.1 必需標籤 (Required Labels)

```yaml
# 生命週期標籤（必需）
namespace.io/lifecycle: active | deprecated | retired

# 名稱標籤（必需，必須與 metadata.name 一致）
namespace.io/name: <namespace-name>
```

### 3.2 推薦標籤 (Recommended Labels)

```yaml
# 分層標籤
namespace.io/tier: foundation | platform | application

# 所有權標籤
namespace.io/team: <team-name>

# 領域標籤
namespace.io/domain: <domain-area>

# 環境標籤
namespace.io/environment: dev | staging | prod

# Kubernetes 標準標籤
app.kubernetes.io/managed-by: gitops
app.kubernetes.io/part-of: ops-core-root-system
app.kubernetes.io/version: <version>
app.kubernetes.io/component: <component>
```

### 3.3 必需註解 (Required Annotations)

```yaml
# 描述（必需）
namespace.io/description: "<human-readable description>"

# 所有者（必需）
namespace.io/owner: "<email or team identifier>"
```

### 3.4 推薦註解 (Recommended Annotations)

```yaml
# 創建時間
namespace.io/created: "<ISO 8601 timestamp>"

# GitOps 同步波次
gitops.namespace.io/sync-wave: "0"

# GitOps 清理策略
gitops.namespace.io/prune: "true"

# 退役日期（僅 retired 狀態需要）
namespace.io/retirement-date: "<ISO 8601 date>"

# 遷移計劃（僅 deprecated 狀態推薦）
namespace.io/migration-plan: "<URL to migration doc>"
```

---

## 四、生命週期管理

### 4.1 生命週期狀態

```mermaid
graph LR
    A[active] -->|開始棄用| B[deprecated]
    B -->|準備退役| C[retired]
    C -->|清理完成| D[deleted]
```

### 4.2 狀態轉換規則

#### **active** (活躍)
```yaml
狀態描述: 正常運行，接受新資源
操作權限:
  ✓ 創建新資源
  ✓ 更新現有資源
  ✓ 刪除資源
  ✓ 完整功能訪問

必需標籤:
  namespace.io/lifecycle: active
  namespace.io/name: <name>

必需註解:
  namespace.io/description: "<description>"
  namespace.io/owner: "<owner>"
```

#### **deprecated** (棄用)
```yaml
狀態描述: 仍可運行但計劃移除
操作權限:
  ✓ 訪問現有資源
  ✓ 僅限關鍵更新
  ✗ 不接受新資源（除緊急修復）

必需標籤:
  namespace.io/lifecycle: deprecated
  namespace.io/name: <name>

推薦註解:
  namespace.io/migration-plan: "<migration-doc-url>"
  namespace.io/deprecation-date: "<ISO 8601 date>"

職責要求:
  - 必須提供遷移計劃
  - 必須通知所有使用者
  - 必須維護現有功能
  - 建議設定退役日期
```

#### **retired** (退役)
```yaml
狀態描述: 停止接受新資源，準備刪除
操作權限:
  ✓ 只讀訪問
  ✗ 不接受任何更新
  ✗ 不接受新資源

必需標籤:
  namespace.io/lifecycle: retired
  namespace.io/name: <name>

必需註解:
  namespace.io/retirement-date: "<ISO 8601 date>"
  namespace.io/description: "Retired: <reason>"

職責要求:
  - 必須設定退役日期
  - 必須清空所有資源
  - 必須完成數據遷移
  - 刪除前必須驗證清空
```

### 4.3 生命週期操作檢查清單

#### 從 active → deprecated
```bash
# 1. 更新生命週期標籤
kubectl label namespace <name> namespace.io/lifecycle=deprecated --overwrite

# 2. 添加遷移計劃註解
kubectl annotate namespace <name> \
  namespace.io/migration-plan="https://docs.example.com/migration/<name>" \
  namespace.io/deprecation-date="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

# 3. 通知所有使用者
# 4. 創建遷移文檔
# 5. 設定審查日期
```

#### 從 deprecated → retired
```bash
# 1. 確認遷移完成
kubectl get all -n <name>  # 應該為空或僅剩必要資源

# 2. 更新生命週期標籤
kubectl label namespace <name> namespace.io/lifecycle=retired --overwrite

# 3. 設定退役日期
kubectl annotate namespace <name> \
  namespace.io/retirement-date="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

# 4. 禁用新資源創建
# 5. 設定最終刪除日期（通常 30-90 天後）
```

#### 從 retired → deleted
```bash
# 1. 最終驗證清空
kubectl get all,configmap,secret,pvc -n <name>

# 2. 備份關鍵數據（如需要）
# 3. 刪除 namespace
kubectl delete namespace <name>

# 4. 清理 GitOps 配置
# 5. 更新文檔記錄
```

---

## 五、驗證體系

### 5.1 Schema 驗證

**工具**: JSON Schema, Kubernetes OpenAPI

```bash
# 驗證 YAML 語法
python3 -c "import yaml; yaml.safe_load(open('resource.yaml'))"

# 驗證 Kubernetes 資源
kubectl apply --dry-run=client -f resource.yaml

# 嚴格模式（不允許未知字段）
kubectl apply --dry-run=server --validate=strict -f resource.yaml
```

**自動化集成**:
```yaml
# .github/workflows/governance.yml
- name: Schema Validation
  run: |
    for file in $(find . -name "*.yaml"); do
      kubectl apply --dry-run=client --validate=strict -f $file
    done
```

### 5.2 Policy 驗證

#### **使用 Conftest (OPA)**

```bash
# 安裝
brew install conftest

# 驗證單個文件
conftest test namespace.yaml -p conftest/policies/

# 驗證所有 namespace
find namespaces -name "*.yaml" -exec conftest test {} -p conftest/policies/ \;

# 自定義輸出格式
conftest test namespace.yaml -p conftest/policies/ -o json
```

**Policy 文件**: `conftest/policies/namespace.rego`
```rego
package main

# 拒絕不符合命名規範的 namespace
deny[msg] {
  input.kind == "Namespace"
  not regex.match("^(team|tenant|feature)-[a-z0-9-]+$", input.metadata.name)
  msg = sprintf("Namespace name '%s' does not match required pattern", [input.metadata.name])
}

# 要求必需標籤
deny[msg] {
  input.kind == "Namespace"
  not input.metadata.labels["namespace.io/lifecycle"]
  msg = "Missing required label: namespace.io/lifecycle"
}

# 驗證生命週期值
deny[msg] {
  input.kind == "Namespace"
  lifecycle := input.metadata.labels["namespace.io/lifecycle"]
  not lifecycle in ["active", "deprecated", "retired"]
  msg = sprintf("Invalid lifecycle value: %s", [lifecycle])
}
```

#### **使用 Gatekeeper (運行時強制)**

```bash
# 部署 Gatekeeper
kubectl apply -f https://raw.githubusercontent.com/open-policy-agent/gatekeeper/release-3.14/deploy/gatekeeper.yaml

# 應用約束模板
kubectl apply -f gatekeeper/templates/namespace-naming.yaml

# 測試（應該被拒絕）
kubectl apply -f test-invalid-namespace.yaml
```

**ConstraintTemplate**: `gatekeeper/templates/namespace-naming.yaml`
```yaml
apiVersion: templates.gatekeeper.sh/v1
kind: ConstraintTemplate
metadata:
  name: namespacenaming
spec:
  crd:
    spec:
      names:
        kind: NamespaceNaming
  targets:
    - target: admission.k8s.gatekeeper.sh
      rego: |
        package namespacenaming

        violation[{"msg": msg}] {
          input.review.kind.kind == "Namespace"
          name := input.review.object.metadata.name
          not regex.match("^(team|tenant|feature)-[a-z0-9-]+$", name)
          msg := sprintf("Namespace name '%s' does not match pattern", [name])
        }
```

#### **使用 Kyverno (Kubernetes Native)**

```bash
# 安裝 Kyverno
kubectl create -f https://github.com/kyverno/kyverno/releases/download/v1.11.0/install.yaml

# 應用策略
kubectl apply -f kyverno/policies/namespace-policy.yaml
```

### 5.3 CI/CD 驗證流程

**觸發條件**:
```yaml
on:
  pull_request:
    paths:
      - 'namespaces/**'
      - 'templates/**'
      - 'conftest/policies/**'
      - 'gatekeeper/**'
  push:
    branches: [main]
```

**驗證階段**:
```yaml
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      # Stage 1: Schema 驗證
      - name: Schema Validation
        run: |
          for file in $(find . -name "*.yaml"); do
            kubectl apply --dry-run=client --validate=strict -f $file
          done

      # Stage 2: Policy 驗證
      - name: Conftest Validation
        run: |
          conftest test namespaces/ -p conftest/policies/ --fail-on-warn

      # Stage 3: 命名規範檢查
      - name: Naming Convention Check
        run: |
          python3 scripts/validate-naming.py

      # Stage 4: 生命週期驗證
      - name: Lifecycle Validation
        run: |
          python3 scripts/validate-lifecycle.py

      # Stage 5: 哈希驗證
      - name: Hash Verification
        run: |
          python3 scripts/verify-hashes.py
```

---

## 六、哈希驗證體系

### 6.1 雙重哈希策略

**算法選擇**:
- **SHA3-512**: 量子抗性、高安全性
- **BLAKE3**: 高性能、並行計算

```bash
# 生成 SHA3-512
openssl dgst -sha3-512 file.yaml

# 生成 BLAKE3（需要 b3sum 工具）
b3sum file.yaml
```

### 6.2 哈希文件格式

**目錄結構**:
```
namespaces/foundation/
├── 00-namespace.yaml
└── .hashes
    └── 00-namespace.yaml.hash
```

**哈希文件內容**: `00-namespace.yaml.hash`
```yaml
file: 00-namespace.yaml
generated: 2025-11-07T10:30:00Z
hashes:
  sha3-512: "abc123..."
  blake3: "def456..."
```

### 6.3 驗證腳本

```bash
#!/bin/bash
# scripts/verify-hashes.sh

for yaml_file in $(find namespaces -name "*.yaml"); do
  hash_file="${yaml_file}.hash"

  if [ ! -f "$hash_file" ]; then
    echo "❌ Missing hash file: $hash_file"
    exit 1
  fi

  # 計算當前哈希
  current_sha3=$(openssl dgst -sha3-512 "$yaml_file" | awk '{print $2}')
  current_blake3=$(b3sum "$yaml_file" | awk '{print $1}')

  # 讀取存儲的哈希
  stored_sha3=$(grep "sha3-512:" "$hash_file" | awk '{print $2}' | tr -d '"')
  stored_blake3=$(grep "blake3:" "$hash_file" | awk '{print $2}' | tr -d '"')

  # 驗證
  if [ "$current_sha3" != "$stored_sha3" ]; then
    echo "❌ SHA3-512 mismatch: $yaml_file"
    exit 1
  fi

  if [ "$current_blake3" != "$stored_blake3" ]; then
    echo "❌ BLAKE3 mismatch: $yaml_file"
    exit 1
  fi

  echo "✓ $yaml_file"
done

echo "✅ All hashes verified"
```

---

## 七、CI 工作流集成

### 7.1 完整治理工作流

**文件**: `.github/workflows/governance.yml`

```yaml
name: Governance Validation

on:
  pull_request:
    paths:
      - 'namespaces/**'
      - 'templates/**'
      - '**/module.yaml'
  push:
    branches: [main]

jobs:
  governance-check:
    name: Full Governance Check
    runs-on: ubuntu-latest

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Install Tools
        run: |
          # Conftest
          curl -L -o conftest.tar.gz \
            https://github.com/open-policy-agent/conftest/releases/download/v0.47.0/conftest_0.47.0_Linux_x86_64.tar.gz
          tar xzf conftest.tar.gz
          sudo mv conftest /usr/local/bin/

          # kubectl
          curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
          sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl

          # b3sum
          cargo install b3sum

      - name: Schema Validation
        run: |
          for file in $(find . -name "*.yaml" -not -path "./node_modules/*"); do
            echo "Validating $file..."
            kubectl apply --dry-run=client --validate=strict -f "$file" || exit 1
          done

      - name: Policy Validation
        run: |
          conftest test namespaces/ -p conftest/policies/ --fail-on-warn

      - name: Naming Convention Check
        run: |
          python3 scripts/validate-naming.py

      - name: Lifecycle Validation
        run: |
          python3 scripts/validate-lifecycle.py

      - name: Hash Verification
        run: |
          bash scripts/verify-hashes.sh

      - name: Module Structure Check
        run: |
          python3 scripts/validate-tiers.py

      - name: Generate Report
        if: always()
        run: |
          python3 scripts/generate-governance-report.py > governance-report.md

      - name: Upload Report
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: governance-report
          path: governance-report.md
```

### 7.2 快速治理檢查（PR 快速反饋）

**文件**: `.github/workflows/quick-governance.yml`

```yaml
name: Quick Governance Check

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  quick-check:
    name: Quick Validation
    runs-on: ubuntu-latest
    timeout-minutes: 5

    steps:
      - uses: actions/checkout@v4

      - name: Changed Files
        id: changed
        uses: tj-actions/changed-files@v40
        with:
          files: |
            namespaces/**/*.yaml
            **/module.yaml

      - name: Quick Schema Check
        if: steps.changed.outputs.any_changed == 'true'
        run: |
          for file in ${{ steps.changed.outputs.all_changed_files }}; do
            python3 -c "import yaml; yaml.safe_load(open('$file'))" || exit 1
          done

      - name: Quick Naming Check
        if: steps.changed.outputs.any_changed == 'true'
        run: |
          for file in ${{ steps.changed.outputs.all_changed_files }}; do
            if [[ $file == namespaces/* ]]; then
              name=$(basename $(dirname $file))
              if ! [[ $name =~ ^(team|tenant|feature)-[a-z0-9-]+$ ]]; then
                echo "❌ Invalid namespace name: $name"
                exit 1
              fi
            fi
          done

      - name: Comment PR
        if: failure()
        uses: actions/github-script@v7
        with:
          script: |
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: '❌ Quick governance check failed. Please review naming conventions and YAML syntax.'
            })
```

---

## 八、本地驗證工具

### 8.1 驗證腳本集合

```bash
# 位於 scripts/ 目錄

scripts/
├── validate-tiers.py           # 模組層級驗證
├── validate-naming.py          # 命名規範檢查
├── validate-lifecycle.py       # 生命週期驗證
├── verify-hashes.sh           # 哈希完整性驗證
├── generate-governance-report.py  # 生成治理報告
└── pre-commit-governance.sh   # Git pre-commit hook
```

### 8.2 Pre-commit Hook

**安裝**:
```bash
# 複製到 .git/hooks/
cp scripts/pre-commit-governance.sh .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
```

**內容**: `scripts/pre-commit-governance.sh`
```bash
#!/bin/bash
set -e

echo "🔍 Running governance pre-commit checks..."

# 只檢查暫存的 YAML 文件
staged_files=$(git diff --cached --name-only --diff-filter=ACM | grep "\.yaml$" || true)

if [ -z "$staged_files" ]; then
  echo "✅ No YAML files to validate"
  exit 0
fi

# Schema 驗證
echo "📋 Validating YAML syntax..."
for file in $staged_files; do
  python3 -c "import yaml; yaml.safe_load(open('$file'))" || {
    echo "❌ Invalid YAML: $file"
    exit 1
  }
done

# 命名規範檢查
echo "📝 Checking naming conventions..."
for file in $staged_files; do
  if [[ $file == namespaces/* ]]; then
    name=$(basename $(dirname $file))
    if ! [[ $name =~ ^(team|tenant|feature)-[a-z0-9-]+$ ]]; then
      echo "❌ Invalid namespace name: $name in $file"
      echo "   Pattern: ^(team|tenant|feature)-[a-z0-9-]+$"
      exit 1
    fi
  fi
done

# Policy 驗證（如果安裝了 conftest）
if command -v conftest &> /dev/null; then
  echo "🔐 Running policy validation..."
  for file in $staged_files; do
    conftest test "$file" -p conftest/policies/ || {
      echo "❌ Policy violation in $file"
      exit 1
    }
  done
fi

echo "✅ All governance checks passed"
exit 0
```

---

## 九、決策樹

### 9.1 選擇 Policy 引擎

```
需要運行時強制執行嗎？
├─ 是 → 使用 Gatekeeper 或 Kyverno
│       └─ 偏好 Kubernetes Native？
│           ├─ 是 → Kyverno
│           └─ 否 → Gatekeeper (OPA)
│
└─ 否 → 使用 Conftest (CI/CD)
        └─ 需要複雜邏輯？
            ├─ 是 → OPA (Rego)
            └─ 否 → 簡單腳本驗證
```

### 9.2 選擇驗證強度

```
變更類型？
├─ namespace 或 governance 文件
│   └─ 嚴格模式 (strict validation)
│       - Schema 驗證
│       - Policy 驗證
│       - 命名規範
│       - 哈希驗證
│
├─ 模組配置 (module.yaml)
│   └─ 標準模式 (standard validation)
│       - Schema 驗證
│       - 模組結構檢查
│       - 命名規範
│
└─ 其他文件
    └─ 快速模式 (quick validation)
        - YAML 語法
        - 基礎結構
```

### 9.3 生命週期轉換決策

```
當前狀態: active
├─ 需要棄用嗎？
│   ├─ 是 → 準備遷移計劃
│   │       1. 創建遷移文檔
│   │       2. 通知使用者
│   │       3. 設定時間線
│   │       4. 轉換到 deprecated
│   │
│   └─ 否 → 保持 active
│
當前狀態: deprecated
├─ 遷移完成了嗎？
│   ├─ 是 → 驗證清空
│   │       1. 確認無活躍資源
│   │       2. 數據已備份
│   │       3. 轉換到 retired
│   │
│   └─ 否 → 保持 deprecated
│           └─ 繼續支持遷移
│
當前狀態: retired
├─ 超過保留期了嗎？
│   ├─ 是 → 準備刪除
│   │       1. 最終驗證
│   │       2. 創建刪除記錄
│   │       3. 執行刪除
│   │       4. 清理 GitOps 配置
│   │
│   └─ 否 → 保持 retired
│           └─ 只讀模式
```

---

## 十、故障排除

### 10.1 常見驗證錯誤

#### 錯誤: "Namespace name does not match pattern"
```yaml
問題: namespace 名稱不符合規範

解決:
  1. 檢查名稱格式: ^(team|tenant|feature)-[a-z0-9-]+$
  2. 確保使用小寫
  3. 確保使用連字符（不是下劃線）
  4. 確保有正確的前綴

示例修正:
  ✗ MyNamespace → ✓ team-myapp-dev
  ✗ app_dev → ✓ feature-app-dev
  ✗ 123app → ✓ team-app-123
```

#### 錯誤: "Missing required label: namespace.io/lifecycle"
```yaml
問題: 缺少必需標籤

解決:
  metadata:
    labels:
      namespace.io/lifecycle: active
      namespace.io/name: team-platform-dev
    annotations:
      namespace.io/description: "Platform team development namespace"
      namespace.io/owner: "platform-team@example.com"
```

#### 錯誤: "Hash verification failed"
```yaml
問題: 文件已修改但哈希未更新

解決:
  # 重新生成哈希
  bash scripts/generate-hashes.sh namespaces/foundation/00-namespace.yaml

  # 提交新的哈希文件
  git add namespaces/foundation/.hashes/00-namespace.yaml.hash
```

### 10.2 CI 工作流問題

#### 工作流未觸發
```yaml
檢查項:
  1. 文件路徑是否在監控範圍內？
     on:
       pull_request:
         paths:
           - 'namespaces/**'  # 確認路徑正確

  2. 分支保護規則是否正確設置？
  3. Workflow 文件語法是否正確？
     yamllint .github/workflows/governance.yml
```

#### 驗證工具未安裝
```yaml
症狀: conftest: command not found

解決:
  # 在 CI 中安裝
  - name: Install Conftest
    run: |
      curl -L -o conftest.tar.gz \
        https://github.com/open-policy-agent/conftest/releases/download/v0.47.0/conftest_0.47.0_Linux_x86_64.tar.gz
      tar xzf conftest.tar.gz
      sudo mv conftest /usr/local/bin/
```

---

## 十一、最佳實踐

### 11.1 開發流程

```bash
# 1. 創建功能分支
git checkout -b feature/new-namespace

# 2. 創建或修改資源
vim namespaces/feature-analytics/00-namespace.yaml

# 3. 本地驗證
python3 scripts/validate-naming.py
conftest test namespaces/feature-analytics/ -p conftest/policies/

# 4. 生成哈希
bash scripts/generate-hashes.sh namespaces/feature-analytics/00-namespace.yaml

# 5. 提交（pre-commit hook 會自動驗證）
git add .
git commit -m "feat: add analytics namespace"

# 6. 推送並創建 PR
git push origin feature/new-namespace
gh pr create --title "Add analytics namespace" --body "..."

# 7. CI 會自動運行完整驗證
# 8. 審查通過後合併
```

### 11.2 Namespace 模板使用

```bash
# 使用模板創建新 namespace
cp templates/impl/namespace.yaml namespaces/team-newapp/00-namespace.yaml

# 修改必要字段
vim namespaces/team-newapp/00-namespace.yaml
# - metadata.name
# - labels.namespace.io/name
# - labels.namespace.io/team
# - annotations.namespace.io/description
# - annotations.namespace.io/owner

# 驗證並提交
python3 scripts/validate-naming.py
git add namespaces/team-newapp/
git commit -m "feat: add team-newapp namespace"
```

### 11.3 審查清單

```markdown
PR 審查者檢查清單:

□ 命名規範
  □ namespace 名稱符合 ^(team|tenant|feature)-[a-z0-9-]+$
  □ 模組命名符合 <domain>.<module>@Lx

□ 標籤與註解
  □ 存在必需標籤: namespace.io/lifecycle, namespace.io/name
  □ 存在必需註解: namespace.io/description, namespace.io/owner
  □ lifecycle 值合法: active, deprecated, retired

□ 生命週期
  □ 如果是 deprecated: 有遷移計劃
  □ 如果是 retired: 有退役日期

□ 驗證通過
  □ Schema 驗證通過
  □ Policy 驗證通過
  □ 哈希驗證通過
  □ CI 所有檢查通過

□ 文檔
  □ 變更記錄在 CHANGELOG.md
  □ 相關文檔已更新
```

---

## 十二、參考資料

### 12.1 治理文件位置

```
.governance/
├── index.yaml                 # 治理索引配置
├── README.md                 # 治理框架說明
│
conftest/
└── policies/
    └── namespace.rego        # Conftest 策略
│
gatekeeper/
└── templates/
    └── namespace-naming.yaml # Gatekeeper 約束模板
│
kyverno/
└── policies/
    └── namespace-policy.yaml # Kyverno 策略
│
templates/
└── impl/
    └── namespace.yaml        # Namespace 模板
│
scripts/
├── validate-tiers.py         # 層級驗證腳本
├── validate-naming.py        # 命名驗證腳本
├── validate-lifecycle.py     # 生命週期驗證
└── verify-hashes.sh         # 哈希驗證腳本
```

### 12.2 相關工作流

```
.github/workflows/
├── governance.yml                    # 完整治理驗證
├── quick-governance.yml             # 快速治理檢查
├── conflict-governance-check.yaml   # 衝突治理檢查
├── bootstrap-governance.yaml        # 治理初始化
├── namespace-validation.yml         # Namespace 專項驗證
└── naming-governance-ci.yml         # 命名規範 CI
```

### 12.3 外部文檔

- [Kubernetes v1.30 文檔](https://kubernetes.io/docs/v1.30)
- [Open Policy Agent](https://www.openpolicyagent.org/)
- [Conftest](https://www.conftest.dev/)
- [Gatekeeper](https://open-policy-agent.github.io/gatekeeper/)
- [Kyverno](https://kyverno.io/)
- [GitOps 原則](https://opengitops.dev/)

---

## 總結

這個治理體系實現了：

✅ **平台中立** - 任何 K8s 發行版和 GitOps 工具
✅ **嚴格驗證** - Schema + Policy + Naming + Hash
✅ **自動化優先** - CI/CD 完整集成
✅ **清晰生命週期** - active → deprecated → retired
✅ **雙重哈希** - SHA3-512 + BLAKE3
✅ **多層防護** - Conftest + Gatekeeper + Kyverno + Scripts
✅ **完整文檔** - 從規範到實踐的完整閉環

**核心原則**: 不浮誇、不造作、實際可落地、真正可自動執行。

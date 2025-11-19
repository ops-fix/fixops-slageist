# PR自動化維護與部署系統 - 完整部署指南

## 📋 目錄

1. [系統概述](#系統概述)
2. [架構設計](#架構設計)
3. [快速開始](#快速開始)
4. [詳細部署步驟](#詳細部署步驟)
5. [Gate機制說明](#gate機制說明)
6. [證據鏈與Attestation](#證據鏈與attestation)
7. [自動回滾機制](#自動回滾機制)
8. [監控與告警](#監控與告警)
9. [故障排除](#故障排除)

---

## 系統概述

### 核心特性

- ✅ **多層Gate驗證**: 5層自動化檢查,確保代碼質量與安全
- 🔐 **完整證據鏈**: 全流程可追溯的attestation機制
- 🚀 **智能部署**: 基於證據鏈的自動化部署
- 🔄 **自動回滾**: 失敗時自動觸發回滾,保證服務穩定
- 📊 **實時監控**: 完整的observability與審計日誌
- 🛡️ **安全合規**: OPA政策引擎+最小權限原則

### 系統架構圖

```mermaid
graph TB
    A[開發者提交PR] --> B[觸發GitHub Actions]
    B --> C[Gate 1: Lint & Format]
    B --> D[Gate 2: Security Scan]
    B --> E[Gate 3: Unit Tests]

    C --> F{所有Gates通過?}
    D --> F
    E --> F

    F -->|是| G[Gate 4: Build Verification]
    G --> H[Gate 5: Policy Validation]
    H --> I[生成證據鏈]

    I --> J{環境判斷}
    J -->|Staging| K[自動部署Staging]
    J -->|Production| L[需要審批]

    K --> M[健康檢查]
    M -->|失敗| N[自動回滾]
    M -->|成功| O[部署完成]

    L --> P[人工審批]
    P --> Q[部署Production]
    Q --> R[健康檢查]
    R -->|失敗| S[自動回滾]
    R -->|成功| T[部署完成]

    F -->|否| U[阻斷流程]
```

---

## 架構設計

### 1. 多層Gate架構

| Gate ID | 名稱               | 檢查項目                       | 超時時間 | 是否必須 |
| ------- | ------------------ | ------------------------------ | -------- | -------- |
| Gate 1  | Lint & Format      | ESLint, Prettier, MarkdownLint | 5分鐘    | ✅       |
| Gate 2  | Security Scan      | Trivy, Trufflehog, SBOM        | 10分鐘   | ✅       |
| Gate 3  | Unit Tests         | Jest, Coverage Report          | 15分鐘   | ✅       |
| Gate 4  | Build Verification | Docker Build, Hash Lock        | 20分鐘   | ✅       |
| Gate 5  | Policy Validation  | OPA, Compliance Check          | 5分鐘    | ✅       |

### 2. 證據鏈結構

```json
{
  "version": "v1.0.0",
  "pr_number": "123",
  "commit_sha": "abc123def456",
  "workflow_run_id": "1234567890",
  "timestamp": "2025-11-08T10:30:00Z",
  "gates_passed": [
    "gate-1-lint-format",
    "gate-2-security-scan",
    "gate-3-unit-tests",
    "gate-4-build-verification",
    "gate-5-policy-validation"
  ],
  "evidence_artifacts": [
    "pr-metadata",
    "gate-1-evidence",
    "gate-2-evidence",
    "gate-3-evidence",
    "gate-4-evidence",
    "gate-5-evidence"
  ],
  "attestation_signature": "sha256:abc123...",
  "ready_for_deployment": true
}
```

### 3. 部署流程

```mermaid
sequenceDiagram
    participant Dev as 開發者
    participant GH as GitHub Actions
    participant K8s as Kubernetes
    participant Monitor as 監控系統

    Dev->>GH: 提交PR
    GH->>GH: 執行所有Gates
    GH->>GH: 生成證據鏈
    GH->>K8s: 驗證證據鏈
    K8s->>K8s: Pre-deployment驗證
    K8s->>K8s: 執行部署
    K8s->>Monitor: 健康檢查

    alt 健康檢查通過
        Monitor->>GH: 部署成功
        GH->>Dev: 通知成功
    else 健康檢查失敗
        Monitor->>K8s: 觸發回滾
        K8s->>K8s: 執行自動回滾
        K8s->>Dev: 通知回滾
    end
```

---

## 快速開始

### 前置要求

```bash
# 必要工具
- kubectl >= 1.28
- docker >= 24.0
- jq >= 1.6
- opa >= 0.60 (可選)

# Kubernetes集群
- 版本 >= 1.28
- 至少2個節點
- 支持LoadBalancer或Ingress

# 權限要求
- GitHub Actions secrets管理
- Kubernetes admin權限
- Container registry推送權限
```

### 5分鐘快速部署

```bash
# 1. 克隆倉庫
git clone <your-repo>
cd <your-repo>

# 2. 配置環境變數
cat > .env <<EOF
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
GITHUB_TOKEN=ghp_your_token
REGISTRY_URL=your-registry.io
EOF

# 3. 部署Kubernetes資源
kubectl apply -f k8s/pr-automation.yaml

# 4. 驗證部署
kubectl get pods -n pr-automation
kubectl logs -n pr-automation -l app=pr-automation

# 5. 配置GitHub Secrets
gh secret set KUBE_CONFIG --body "$(cat ~/.kube/config)"
gh secret set SLACK_WEBHOOK_URL --body "${SLACK_WEBHOOK_URL}"

# 6. 測試PR流程
git checkout -b test-pr
git commit --allow-empty -m "test: PR自動化測試"
git push origin test-pr
gh pr create --fill
```

---

## 詳細部署步驟

### 步驟1: 準備Kubernetes集群

```bash
# 創建命名空間
kubectl create namespace pr-automation
kubectl create namespace staging
kubectl create namespace production

# 配置RBAC
kubectl apply -f - <<EOF
apiVersion: v1
kind: ServiceAccount
metadata:
  name: pr-automation-sa
  namespace: pr-automation
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: pr-automation-role
rules:
  - apiGroups: ["", "apps", "batch"]
    resources: ["*"]
    verbs: ["get", "list", "watch", "create", "update", "patch", "delete"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: pr-automation-binding
subjects:
  - kind: ServiceAccount
    name: pr-automation-sa
    namespace: pr-automation
roleRef:
  kind: ClusterRole
  name: pr-automation-role
  apiGroup: rbac.authorization.k8s.io
EOF
```

### 步驟2: 部署核心組件

```bash
# 應用PR自動化配置
kubectl apply -f k8s/pr-automation.yaml

# 驗證部署
kubectl get all -n pr-automation

# 查看日誌
kubectl logs -n pr-automation -l component=controller --tail=100 -f
```

### 步驟3: 配置GitHub Actions

1. **設置Repository Secrets**:

   ```bash
   # Kubernetes配置
   gh secret set KUBE_CONFIG --body "$(cat ~/.kube/config | base64)"
   gh secret set KUBE_CONTEXT --body "your-cluster-context"

   # 通知配置
   gh secret set SLACK_WEBHOOK_URL --body "https://hooks.slack.com/..."

   # Registry配置
   gh secret set REGISTRY_USERNAME --body "your-username"
   gh secret set REGISTRY_TOKEN --body "your-token"
   ```

2. **啟用GitHub Actions**:
   - 前往 Repository Settings > Actions
   - 啟用 "Allow all actions and reusable workflows"
   - 配置 "Workflow permissions" 為 "Read and write permissions"

### 步驟4: 配置OPA政策

```bash
# 創建政策ConfigMap
kubectl create configmap opa-policies \
  --from-file=k8s/policies/ \
  -n pr-automation \
  --dry-run=client -o yaml | kubectl apply -f -

# 驗證政策
kubectl exec -n pr-automation deploy/pr-automation-controller -- \
  opa test /policies/
```

### 步驟5: 設置監控與告警

```bash
# 部署Prometheus (如果未安裝)
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm install prometheus prometheus-community/kube-prometheus-stack \
  -n monitoring --create-namespace

# 配置ServiceMonitor
kubectl apply -f - <<EOF
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: pr-automation
  namespace: pr-automation
spec:
  selector:
    matchLabels:
      app: pr-automation
  endpoints:
    - port: http
      interval: 30s
EOF
```

---

## Gate機制說明

### Gate 1: Lint & Format

**目的**: 確保代碼風格一致,符合團隊規範

**檢查項目**:

- ESLint: JavaScript/TypeScript代碼質量
- Prettier: 代碼格式化
- MarkdownLint: 文檔格式

**配置示例**:

```json
{
  "rules": {
    "semi": ["error", "always"],
    "quotes": ["error", "single"],
    "no-unused-vars": "error"
  }
}
```

**失敗處理**: 提供詳細的錯誤報告和修復建議

### Gate 2: Security Scan

**目的**: 檢測安全漏洞和敏感信息洩露

**檢查工具**:

- **Trivy**: 容器鏡像漏洞掃描
- **Trufflehog**: 敏感信息掃描 (API keys, passwords)
- **Syft**: 生成SBOM

**嚴重度閾值**:

- CRITICAL: 0 (不允許)
- HIGH: ≤ 2
- MEDIUM: ≤ 10

**SBOM格式**: SPDX JSON

### Gate 3: Unit Tests

**目的**: 驗證代碼功能正確性

**要求**:

- 測試覆蓋率 ≥ 80%
- 所有測試必須通過
- 無超時測試

**測試框架**: Jest

**報告輸出**:

```json
{
  "total": 150,
  "passed": 150,
  "failed": 0,
  "coverage": {
    "lines": 85.5,
    "branches": 82.3,
    "functions": 88.1,
    "statements": 85.5
  }
}
```

### Gate 4: Build Verification

**目的**: 驗證應用可以成功構建

**步驟**:

1. Docker鏡像構建
2. 計算鏡像Hash (SHA256)
3. 生成Hash Lock證據
4. 緩存構建層

**Hash Lock示例**:

```json
{
  "artifact": "docker-image",
  "pr_number": "123",
  "commit_sha": "abc123",
  "hash_algorithm": "SHA256",
  "hash_value": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "timestamp": "2025-11-08T10:30:00Z"
}
```

### Gate 5: Policy Validation

**目的**: 確保符合企業政策和合規要求

**OPA政策檢查**:

- 所有前置Gates必須通過
- 測試覆蓋率達標
- 無嚴重安全漏洞
- 無敏感信息洩露
- 資源配置合理

**政策示例**:

```rego
package pr_validation

default allow = false

allow {
  count(violations) == 0
}

violations[msg] {
  not input.gates.gate1.passed
  msg := "Gate 1 未通過"
}

violations[msg] {
  input.gates.gate3.coverage < 80
  msg := sprintf("測試覆蓋率%d%%不足", [input.gates.gate3.coverage])
}
```

---

## 證據鏈與Attestation

### 證據收集流程

1. **Gate執行時**: 每個Gate產生獨立的證據文件
2. **證據彙總**: 所有Gate證據合併到attestation-chain
3. **Hash計算**: 對證據鏈計算SHA256 hash
4. **簽名** (可選): 使用GPG或Cosign簽名
5. **存儲**: 上傳為GitHub Actions artifact

### 證據文件結構

```
evidence/
├── metadata.json              # PR元數據
├── gate-1-evidence.json       # Gate 1證據
├── gate-2-evidence.json       # Gate 2證據
│   ├── trivy-report.json
│   ├── trufflehog-report.json
│   └── sbom.spdx.json
├── gate-3-evidence.json       # Gate 3證據
│   └── coverage-summary.json
├── gate-4-evidence.json       # Gate 4證據
│   └── hash-lock.json
├── gate-5-evidence.json       # Gate 5證據
└── attestation-chain.json     # 完整證據鏈
```

### 部署時驗證

部署腳本會驗證:

1. 證據鏈文件存在且格式正確
2. 所有必要Gates已通過
3. Hash值匹配
4. ready_for_deployment標記為true

**驗證失敗**: 自動阻斷部署

---

## 自動回滾機制

### 觸發條件

1. **部署失敗**: kubectl apply失敗
2. **超時**: 部署超過10分鐘
3. **健康檢查失敗**: Pod未就緒或HTTP檢查失敗
4. **資源異常**: CPU/Memory超限

### 回滾流程

```mermaid
graph LR
    A[檢測到異常] --> B[記錄失敗狀態]
    B --> C[獲取前一版本]
    C --> D[執行kubectl rollout undo]
    D --> E[等待回滾完成]
    E --> F[驗證健康狀態]
    F -->|成功| G[發送通知]
    F -->|失敗| H[人工介入]
```

### 使用回滾腳本

```bash
# 自動回滾 (通常由部署腳本觸發)
./scripts/auto-rollback.sh staging app staging deployment_failure

# 手動回滾
./scripts/auto-rollback.sh production app production manual_rollback

# 查看回滾歷史
kubectl rollout history deployment/app -n production

# 回滾到特定版本
kubectl rollout undo deployment/app -n production --to-revision=3
```

### 回滾證據

每次回滾會生成:

- `pre-rollback-state.json`: 回滾前狀態
- `post-rollback-state.json`: 回滾後狀態
- `rollback-report.json`: 完整回滾報告
- `rollback-report-hash.txt`: 報告Hash

---

## 監控與告警

### Prometheus指標

系統暴露以下指標:

```prometheus
# PR驗證指標
pr_automation_gate_duration_seconds{gate_id,status}
pr_automation_gate_failures_total{gate_id}
pr_automation_pr_processed_total{environment}

# 部署指標
pr_automation_deployment_duration_seconds{environment}
pr_automation_deployment_success_total{environment}
pr_automation_deployment_failure_total{environment}

# 回滾指標
pr_automation_rollback_triggered_total{environment,reason}
pr_automation_rollback_duration_seconds{environment}
```

### Grafana儀表板

導入預設儀表板:

```bash
# 導出儀表板配置
cat > grafana-dashboard.json <<'EOF'
{
  "dashboard": {
    "title": "PR自動化監控",
    "panels": [
      {
        "title": "Gate通過率",
        "targets": [{
          "expr": "rate(pr_automation_gate_failures_total[5m])"
        }]
      }
    ]
  }
}
EOF

# 導入到Grafana
curl -X POST http://grafana:3000/api/dashboards/db \
  -H "Content-Type: application/json" \
  -d @grafana-dashboard.json
```

### 告警規則

```yaml
groups:
  - name: pr-automation
    rules:
      - alert: HighGateFailureRate
        expr: rate(pr_automation_gate_failures_total[5m]) > 0.1
        for: 10m
        annotations:
          summary: 'Gate失敗率過高'

      - alert: DeploymentFailed
        expr: pr_automation_deployment_failure_total > 0
        for: 1m
        annotations:
          summary: '部署失敗'
```

---

## 故障排除

### 常見問題

#### 1. Gate執行超時

**症狀**: Gate在超時時間內未完成

**原因**:

- 網絡問題
- 資源不足
- 測試用例過多

**解決方案**:

```bash
# 檢查Runner資源
kubectl top nodes

# 增加超時時間 (workflow文件)
timeout-minutes: 30

# 優化測試
npm test -- --maxWorkers=4
```

#### 2. 證據鏈驗證失敗

**症狀**: 部署腳本報告證據鏈無效

**原因**:

- 文件損壞
- 格式錯誤
- Gates未全部通過

**解決方案**:

```bash
# 下載證據文件
gh run download <run-id>

# 驗證JSON格式
jq empty attestation-chain.json

# 檢查字段
jq '.ready_for_deployment' attestation-chain.json
```

#### 3. 健康檢查持續失敗

**症狀**: Pod啟動但健康檢查始終失敗

**原因**:

- 健康檢查端點錯誤
- 啟動時間過長
- 資源不足

**解決方案**:

```bash
# 檢查Pod日誌
kubectl logs -n staging deployment/app

# 檢查健康檢查配置
kubectl describe pod -n staging -l app=app

# 臨時禁用健康檢查測試
kubectl exec -n staging deploy/app -- curl localhost:8080/health
```

#### 4. 回滾失敗

**症狀**: 自動回滾腳本執行失敗

**原因**:

- 沒有可回滾的版本
- 權限不足
- 目標版本也有問題

**解決方案**:

```bash
# 檢查部署歷史
kubectl rollout history deployment/app -n staging

# 手動回滾到已知良好版本
kubectl rollout undo deployment/app -n staging --to-revision=5

# 檢查RBAC權限
kubectl auth can-i update deployments -n staging --as system:serviceaccount:pr-automation:pr-automation-sa
```

### 調試模式

啟用詳細日誌:

```bash
# 設置環境變數
export DEBUG=true
export VERBOSE=true

# 重新運行腳本
bash -x ./scripts/smart-deploy.sh staging 123 abc123 attestation.json
```

### 獲取支持

- 📖 文檔: [完整文檔連結]
- 💬 Slack: #pr-automation
- 🐛 Issue: [GitHub Issues]
- 📧 Email: devops@your-company.com

---

## 附錄

### A. 腳本權限設置

```bash
chmod +x scripts/*.sh
```

### B. 環境變數清單

| 變數名            | 必須 | 說明             | 示例                        |
| ----------------- | ---- | ---------------- | --------------------------- |
| SLACK_WEBHOOK_URL | 是   | Slack通知URL     | https://hooks.slack.com/... |
| GITHUB_TOKEN      | 是   | GitHub API Token | ghp\_...                    |
| KUBE_CONFIG       | 是   | Kubernetes配置   | base64編碼                  |
| REGISTRY_URL      | 是   | 容器Registry     | registry.example.com        |

### C. 資源需求

**最小配置**:

- CPU: 2 cores
- Memory: 4GB
- Storage: 20GB

**推薦配置**:

- CPU: 4 cores
- Memory: 8GB
- Storage: 50GB

### D. 合規性檢查清單

- [ ] 所有敏感信息使用Secrets管理
- [ ] RBAC配置最小權限原則
- [ ] 審計日誌保留365天
- [ ] 證據鏈完整可追溯
- [ ] 部署需要雙人審批 (production)
- [ ] 自動回滾機制測試通過

---

**文檔版本**: v1.0.0  
**最後更新**: 2025-11-08  
**維護者**: DevOps Team

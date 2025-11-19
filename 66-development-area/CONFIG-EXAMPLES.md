# 配置示例和最佳實踐

本文檔提供系統配置的完整示例和最佳實踐建議。

## 🔐 GitHub Secrets 配置

### 必需的Secrets

```bash
# 1. Kubernetes 配置
KUBE_CONFIG=$(cat ~/.kube/config | base64 | tr -d '\n')
gh secret set KUBE_CONFIG --body "${KUBE_CONFIG}"

# 2. Kubernetes Context (可選,默認使用當前context)
gh secret set KUBE_CONTEXT --body "your-cluster-context"

# 3. Slack Webhook (用於通知)
gh secret set SLACK_WEBHOOK_URL --body "https://hooks.slack.com/services/YOUR/WEBHOOK/URL"

# 4. Container Registry 憑證
gh secret set REGISTRY_USERNAME --body "your-username"
gh secret set REGISTRY_TOKEN --body "your-personal-access-token"
gh secret set REGISTRY_URL --body "ghcr.io" # 或其他registry
```

### 可選的Secrets

```bash
# Email 通知配置
gh secret set SMTP_SERVER --body "smtp.gmail.com:587"
gh secret set SMTP_USERNAME --body "your-email@example.com"
gh secret set SMTP_PASSWORD --body "your-app-password"

# PagerDuty 集成
gh secret set PAGERDUTY_TOKEN --body "your-pagerduty-token"

# 自定義API端點
gh secret set CUSTOM_API_ENDPOINT --body "https://api.your-company.com"
```

## ⚙️ 環境變數配置

### .env 文件示例

```bash
# .env
# 請勿將此文件提交到Git倉庫

# Slack 配置
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
SLACK_CHANNEL=#pr-automation
SLACK_USERNAME=PR-Bot

# Registry 配置
REGISTRY_URL=ghcr.io
REGISTRY_USERNAME=your-username
REGISTRY_TOKEN=ghp_your_token

# Kubernetes 配置
KUBE_CONTEXT=production-cluster
KUBE_NAMESPACE_STAGING=staging
KUBE_NAMESPACE_PRODUCTION=production

# 部署配置
DEFAULT_TIMEOUT=600
MAX_RETRY_ATTEMPTS=3
HEALTH_CHECK_INTERVAL=10
HEALTH_CHECK_TIMEOUT=300

# 監控配置
PROMETHEUS_URL=http://prometheus:9090
GRAFANA_URL=http://grafana:3000
ALERT_MANAGER_URL=http://alertmanager:9093

# 日誌配置
LOG_LEVEL=info
LOG_FORMAT=json
```

## 🎛️ Gate 配置示例

### gate-config.yaml

```yaml
# Gate 1: Lint & Format
gate-1:
  name: lint-format
  enabled: true
  required: true
  timeout: 300
  tools:
    eslint:
      enabled: true
      config: .eslintrc.json
      extensions: [.js, .ts, .jsx, .tsx]
    prettier:
      enabled: true
      config: .prettierrc
    markdownlint:
      enabled: true
      config: .markdownlint.json

# Gate 2: Security Scan
gate-2:
  name: security-scan
  enabled: true
  required: true
  timeout: 600
  tools:
    trivy:
      enabled: true
      severity: [CRITICAL, HIGH]
      exit_code: 1
    trufflehog:
      enabled: true
      max_depth: 50
    syft:
      enabled: true
      output_format: spdx-json
  thresholds:
    critical: 0
    high: 2
    medium: 10

# Gate 3: Unit Tests
gate-3:
  name: unit-tests
  enabled: true
  required: true
  timeout: 900
  framework: jest
  coverage:
    enabled: true
    threshold:
      lines: 80
      branches: 75
      functions: 80
      statements: 80
  parallel: true
  max_workers: 4

# Gate 4: Build Verification
gate-4:
  name: build-verification
  enabled: true
  required: true
  timeout: 1200
  docker:
    buildkit: true
    cache: true
    platforms: [linux/amd64]
  hash:
    algorithm: SHA256
    lock: true

# Gate 5: Policy Validation
gate-5:
  name: policy-validation
  enabled: true
  required: true
  timeout: 300
  engine: opa
  policies:
    - pr-validation
    - deployment-policy
    - security-compliance
  strict_mode: true
```

## 📋 部署配置示例

### deployment-config.yaml

```yaml
# Staging 環境
staging:
  namespace: staging
  enabled: true
  auto_deploy: true
  approval_required: false
  
  deployment:
    replicas: 2
    strategy:
      type: RollingUpdate
      maxSurge: 1
      maxUnavailable: 0
    
    resources:
      requests:
        cpu: 100m
        memory: 128Mi
      limits:
        cpu: 500m
        memory: 512Mi
    
    env:
      LOG_LEVEL: debug
      ENVIRONMENT: staging
  
  health_check:
    enabled: true
    liveness:
      path: /health
      initial_delay: 30
      period: 10
      timeout: 5
      failure_threshold: 3
    readiness:
      path: /ready
      initial_delay: 10
      period: 5
      timeout: 3
      failure_threshold: 3
  
  rollback:
    auto: true
    on_failure: true
    max_history: 10

# Production 環境
production:
  namespace: production
  enabled: true
  auto_deploy: false
  approval_required: true
  approvers:
    - devops-team
    - tech-lead
  min_approvals: 2
  
  deployment:
    replicas: 3
    strategy:
      type: RollingUpdate
      maxSurge: 1
      maxUnavailable: 0
    
    resources:
      requests:
        cpu: 200m
        memory: 256Mi
      limits:
        cpu: 1000m
        memory: 1Gi
    
    env:
      LOG_LEVEL: info
      ENVIRONMENT: production
  
  health_check:
    enabled: true
    liveness:
      path: /health
      initial_delay: 30
      period: 10
      timeout: 5
      failure_threshold: 3
    readiness:
      path: /ready
      initial_delay: 10
      period: 5
      timeout: 3
      failure_threshold: 3
  
  rollback:
    auto: true
    on_failure: true
    max_history: 20
  
  monitoring:
    enabled: true
    slo:
      availability: 99.9
      latency_p95: 200
      error_rate: 0.1
```

## 🔒 OPA 政策配置

### policies/pr-validation.rego

```rego
package pr_validation

import future.keywords.if
import future.keywords.in

# 默認拒絕
default allow = false

# 允許條件
allow if {
  count(violations) == 0
}

# 收集所有違規
violations := {msg |
  some msg
  check_gates[msg]
}

# 檢查所有Gates
check_gates[msg] {
  required_gates := ["gate-1", "gate-2", "gate-3", "gate-4", "gate-5"]
  some gate in required_gates
  not input.gates[gate].passed
  msg := sprintf("Gate %s 未通過", [gate])
}

# 檢查測試覆蓋率
check_gates[msg] {
  input.gates["gate-3"].coverage < 80
  msg := sprintf("測試覆蓋率 %d%% 低於要求的 80%%", [input.gates["gate-3"].coverage])
}

# 檢查安全漏洞
check_gates[msg] {
  count(input.security.critical_vulnerabilities) > 0
  msg := sprintf("發現 %d 個嚴重安全漏洞", [count(input.security.critical_vulnerabilities)])
}

# 檢查高危漏洞
check_gates[msg] {
  count(input.security.high_vulnerabilities) > 2
  msg := sprintf("發現 %d 個高危漏洞,超過閾值 2", [count(input.security.high_vulnerabilities)])
}

# 檢查敏感信息
check_gates[msg] {
  count(input.security.secrets_found) > 0
  msg := sprintf("發現 %d 個敏感信息洩露", [count(input.security.secrets_found)])
}
```

### policies/deployment-policy.rego

```rego
package deployment

import future.keywords.if
import future.keywords.in

# 默認拒絕部署
default allow_deploy = false

# 允許部署的條件
allow_deploy if {
  input.attestation_verified
  input.all_gates_passed
  input.environment in allowed_environments
  check_resource_limits
  environment_specific_checks
}

# 允許的環境
allowed_environments := {"staging", "production"}

# 檢查資源限制
check_resource_limits if {
  cpu_limit_ok
  memory_limit_ok
}

cpu_limit_ok if {
  input.resources.cpu_limit_millicores <= 2000
}

memory_limit_ok if {
  input.resources.memory_limit_mib <= 2048
}

# 環境特定檢查
environment_specific_checks if {
  input.environment == "staging"
  staging_checks
}

environment_specific_checks if {
  input.environment == "production"
  production_checks
}

# Staging 檢查
staging_checks if {
  input.replicas <= 3
  input.replicas >= 1
}

# Production 檢查
production_checks if {
  input.replicas >= 2
  input.replicas <= 10
  input.approval_received
  input.health_check_enabled
}
```

## 📊 監控配置

### prometheus-rules.yaml

```yaml
groups:
  - name: pr-automation-alerts
    interval: 30s
    rules:
      # Gate失敗率告警
      - alert: HighGateFailureRate
        expr: rate(pr_automation_gate_failures_total[5m]) > 0.1
        for: 10m
        labels:
          severity: warning
          component: gates
        annotations:
          summary: "Gate失敗率過高"
          description: "過去5分鐘Gate失敗率 {{ $value | humanizePercentage }}"
      
      # 部署失敗告警
      - alert: DeploymentFailed
        expr: pr_automation_deployment_failure_total > 0
        for: 1m
        labels:
          severity: critical
          component: deployment
        annotations:
          summary: "部署失敗"
          description: "{{ $labels.environment }} 環境部署失敗"
      
      # 回滾觸發告警
      - alert: RollbackTriggered
        expr: pr_automation_rollback_triggered_total > 0
        for: 1m
        labels:
          severity: warning
          component: rollback
        annotations:
          summary: "自動回滾已觸發"
          description: "{{ $labels.environment }} 環境觸發回滾,原因: {{ $labels.reason }}"
      
      # 證據鏈驗證失敗
      - alert: AttestationVerificationFailed
        expr: pr_automation_attestation_verification_failures_total > 0
        for: 1m
        labels:
          severity: critical
          component: attestation
        annotations:
          summary: "證據鏈驗證失敗"
          description: "PR #{{ $labels.pr_number }} 證據鏈驗證失敗"
```

## 🔔 通知配置

### notification-config.yaml

```yaml
channels:
  # Slack 通知
  slack:
    enabled: true
    webhook_url: ${SLACK_WEBHOOK_URL}
    channel: "#pr-automation"
    username: "PR-Bot"
    icon_emoji: ":robot_face:"
    
    notify_on:
      - gate_failure
      - deployment_success
      - deployment_failure
      - rollback_triggered
      - approval_required
      - health_check_failure
    
    templates:
      gate_failure: |
        :x: Gate 失敗
        PR: #{{ .pr_number }}
        Gate: {{ .gate_name }}
        原因: {{ .reason }}
      
      deployment_success: |
        :white_check_mark: 部署成功
        環境: {{ .environment }}
        PR: #{{ .pr_number }}
        版本: {{ .version }}
      
      deployment_failure: |
        :x: 部署失敗
        環境: {{ .environment }}
        PR: #{{ .pr_number }}
        錯誤: {{ .error }}

  # Email 通知
  email:
    enabled: true
    smtp_server: ${SMTP_SERVER}
    smtp_port: 587
    smtp_username: ${SMTP_USERNAME}
    smtp_password: ${SMTP_PASSWORD}
    from: "pr-automation@example.com"
    
    notify_on:
      - deployment_success
      - deployment_failure
      - approval_required
    
    recipients:
      deployment_success:
        - devops-team@example.com
      deployment_failure:
        - devops-team@example.com
        - oncall@example.com
      approval_required:
        - tech-leads@example.com

  # PagerDuty (生產環境嚴重問題)
  pagerduty:
    enabled: true
    api_key: ${PAGERDUTY_TOKEN}
    
    notify_on:
      - deployment_failure  # 僅生產環境
      - rollback_triggered  # 僅生產環境
    
    severity_mapping:
      critical: critical
      high: error
      medium: warning
      low: info
```

## 🧪 測試配置

### jest.config.js

```javascript
module.exports = {
  // 測試環境
  testEnvironment: 'node',
  
  // 覆蓋率配置
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'json', 'html'],
  
  // 覆蓋率閾值
  coverageThreshold: {
    global: {
      branches: 75,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  
  // 測試文件匹配
  testMatch: [
    '**/__tests__/**/*.test.js',
    '**/?(*.)+(spec|test).js'
  ],
  
  // 忽略目錄
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/'
  ],
  
  // 超時設置
  testTimeout: 30000,
  
  // 並行執行
  maxWorkers: '50%'
};
```

## 🚀 最佳實踐建議

### 1. Secret 管理
```bash
# 使用環境特定的Secrets
gh secret set STAGING_DB_PASSWORD --env staging
gh secret set PRODUCTION_DB_PASSWORD --env production

# 定期輪換Secrets
# 設置自動化腳本每90天輪換一次
```

### 2. 資源配置
```yaml
# 根據實際負載調整
resources:
  requests:  # 設置為實際使用量的75%
    cpu: 100m
    memory: 128Mi
  limits:    # 設置為峰值的150%
    cpu: 500m
    memory: 512Mi
```

### 3. 健康檢查
```yaml
# Liveness: 檢測死鎖
liveness:
  initial_delay: 30  # 給應用足夠啟動時間
  period: 10
  timeout: 5
  failure_threshold: 3

# Readiness: 檢測就緒狀態
readiness:
  initial_delay: 10
  period: 5
  timeout: 3
  failure_threshold: 3
```

### 4. 回滾策略
```bash
# 保留足夠的歷史版本
kubectl set env deployment/app REVISION_HISTORY_LIMIT=10

# 設置自動回滾條件
- 健康檢查連續失敗3次
- 錯誤率超過5%
- P95延遲超過1秒
```

---

**配置版本**: v1.0.0  
**最後更新**: 2025-11-08  
**維護者**: DevOps Team

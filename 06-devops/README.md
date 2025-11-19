# 06-devops - DevOps 自動化層

## 概述

DevOps 自動化層提供完整的 CI/CD 能力、GitOps 工作流、PR 自動化機器人和流水線範本。本層是實現持續整合、持續部署和自動化治理的關鍵基礎設施。

## 核心模組

### Pipelines (CI/CD 流水線)

預定義的 CI/CD 流水線範本，支援多種語言和部署場景。

**位置**: `pipelines/`

**流水線類型**:

- **構建流水線**: 程式碼編譯、測試、打包
- **部署流水線**: 環境部署、滾動更新、藍綠部署
- **測試流水線**: 單元測試、整合測試、E2E 測試
- **安全流水線**: SAST、DAST、依賴掃描
- **發布流水線**: 版本標記、SBOM 生成、簽名

**支援平台**:

- GitHub Actions
- GitLab CI
- Azure DevOps
- Jenkins

### GitOps-Flux (GitOps 管理)

基於 Flux 的 GitOps 配置和自動化同步。

**位置**: `gitops-flux/`

**功能**:

- Git 作為單一真相來源
- 自動同步 K8s 資源
- 漸進式交付
- 多環境管理
- 自動回滾

**Flux 組件**:

- **Source Controller**: Git 倉庫監控
- **Kustomize Controller**: Kustomize 部署
- **Helm Controller**: Helm chart 部署
- **Notification Controller**: 通知和告警
- **Image Automation**: 映像更新自動化

### CI Templates (CI 範本庫)

可重用的 CI 配置範本和最佳實踐。

**位置**: `ci-templates/`

**範本類型**:

- **語言範本**: Node.js, Python, Go, Java, Rust
- **框架範本**: React, Vue, Django, Spring Boot
- **部署範本**: Docker, Kubernetes, Serverless
- **測試範本**: Jest, Pytest, Go test, JUnit
- **安全範本**: Trivy, Snyk, SonarQube

**範本結構**:

```yaml
# .github/workflows/nodejs-ci.yml
name: Node.js CI
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm test
      - run: npm run build
```

### PR Automation (PR 自動化機器人)

自動化的 Pull Request 管理和審查。

**位置**: `pr-automation/`

**自動化功能**:

- **自動標籤**: 根據變更自動添加標籤
- **自動審查**: 程式碼品質檢查
- **自動合併**: 符合條件自動合併
- **自動回覆**: 常見問題自動回答
- **自動測試**: 觸發相關測試

**機器人能力**:

- 程式碼掃描和靜態分析
- 依賴更新檢查
- SBOM 生成和驗證
- 安全漏洞掃描
- 合規性檢查

## 成熟度等級

### L1-standalone: 本地開發

**目的**: 本地 CI/CD 測試和開發

**特性**:

- 本地 GitHub Actions runner
- 本地 GitLab runner
- Docker 容器化構建
- 本地測試執行
- 快速反饋循環

**設置**:

```bash
# 啟動本地 runner
cd 06-devops/pipelines/pipelines-L1
./start-local-runner.sh

# 執行本地測試
act -W .github/workflows/test.yml
```

### L2-kubernetes: K8s 原生

**目的**: Kubernetes 環境 CI/CD

**特性**:

- K8s 原生流水線 (Tekton)
- GitOps 自動同步
- Helm chart 部署
- 金絲雀發布
- 自動回滾

**部署**:

```bash
# 安裝 Flux
flux bootstrap github \
  --owner=root-gov-dev \
  --repository=ops-core-root-system \
  --path=06-devops/gitops-flux/gitops-flux-L2

# 驗證同步
flux get kustomizations
```

### L3-enterprise: 企業級

**目的**: 企業治理和合規

**特性**:

- 審批流程
- 變更管理
- 合規檢查
- 審計追蹤
- 多租戶隔離

**審批工作流**:

```yaml
approvals:
  production:
    required_reviewers: 2
    teams: ['platform-team', 'security-team']
    checks:
      - security-scan
      - compliance-check
      - performance-test
```

### L4-multi-cloud: 多雲部署

**目的**: 跨雲環境部署

**特性**:

- 多雲流水線
- 跨區域部署
- 災難恢復自動化
- 雲平台抽象
- 統一監控

**支援雲平台**:

- AWS (EKS, CodePipeline)
- Azure (AKS, Azure DevOps)
- GCP (GKE, Cloud Build)
- 混合雲和多雲

### L5-autonomous: 自主部署

**目的**: AI 驅動的自動化

**特性**:

- AI 驅動的部署決策
- 智能回滾
- 預測性部署
- 自動優化流水線
- 零宕機部署

**AI 能力**:

- 部署風險評估
- 最佳部署時間預測
- 自動擴縮容決策
- 異常檢測和自動修復

## 工作流程圖

```
┌─────────────────────────────────────────────────────────┐
│              開發者推送程式碼                            │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│          PR Automation (自動檢查)                       │
│  • 程式碼掃描  • 測試執行  • 安全檢查                   │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│          CI Pipeline (構建和測試)                       │
│  • 編譯  • 單元測試  • 整合測試  • 打包                │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│          Security Pipeline (安全掃描)                   │
│  • SAST  • DAST  • 依賴掃描  • SBOM 生成                │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│          GitOps Sync (自動部署)                         │
│  • Git commit  • Flux 同步  • K8s 應用                  │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│          Deployment (漸進式發布)                        │
│  • 金絲雀  • 藍綠  • 滾動更新  • 自動驗證               │
└─────────────────────────────────────────────────────────┘
```

## 快速開始

### 前置需求

- Git 2.30+
- Docker 20+
- Kubernetes 1.25+ (L2+)
- Flux CLI (GitOps)
- GitHub/GitLab Token

### 設置 CI/CD 流水線

#### 使用 GitHub Actions

```bash
# 1. 複製 CI 範本
cp 06-devops/ci-templates/nodejs-ci.yml .github/workflows/

# 2. 自訂配置
vim .github/workflows/nodejs-ci.yml

# 3. 推送並觸發
git add .github/workflows/
git commit -m "ci: add nodejs ci pipeline"
git push
```

#### 使用 GitLab CI

```bash
# 1. 複製 GitLab CI 範本
cp 06-devops/ci-templates/gitlab-ci.yml .gitlab-ci.yml

# 2. 配置變數
# GitLab Settings > CI/CD > Variables
# 添加: DOCKER_REGISTRY, KUBECONFIG, etc.

# 3. 推送並觸發
git add .gitlab-ci.yml
git commit -m "ci: add gitlab ci pipeline"
git push
```

### 設置 GitOps (Flux)

```bash
# 1. 安裝 Flux CLI
brew install fluxcd/tap/flux

# 2. 檢查前置條件
flux check --pre

# 3. Bootstrap Flux
flux bootstrap github \
  --owner=root-gov-dev \
  --repository=ops-core-root-system \
  --branch=main \
  --path=06-devops/gitops-flux/gitops-flux-L2 \
  --personal

# 4. 創建應用部署
flux create kustomization my-app \
  --source=GitRepository/flux-system \
  --path="./05-applications/backend/backend-L2/manifests" \
  --prune=true \
  --interval=5m

# 5. 驗證同步
flux get kustomizations
flux logs
```

### 配置 PR 自動化

```bash
# 1. 安裝 PR bot
cd 06-devops/pr-automation/pr-automation-L1

# 2. 配置環境變數
cp .env.example .env
# 編輯 .env 添加 GitHub token

# 3. 部署 bot
docker-compose up -d

# 4. 配置 webhook
# GitHub Settings > Webhooks > Add webhook
# URL: https://your-domain/webhook
# Events: Pull requests, Issues
```

## CI/CD 最佳實踐

### 流水線設計原則

1. **快速反饋**: 優先執行快速測試
2. **並行執行**: 無依賴步驟並行化
3. **快取優化**: 使用依賴快取
4. **失敗快速**: 早期檢測立即失敗
5. **可重複性**: 確保構建可重現

### 分支策略

```
main (production)
  ↑
  ├── release/v1.0 (release branches)
  ↑
  ├── develop (integration)
  ↑
  ├── feature/xxx (features)
  └── hotfix/xxx (hotfixes)
```

### 環境管理

```yaml
environments:
  development:
    auto_deploy: true
    requires_approval: false
  staging:
    auto_deploy: true
    requires_approval: false
  production:
    auto_deploy: false
    requires_approval: true
    approvers: ['team-lead', 'platform-team']
```

### 部署策略

#### 藍綠部署

```yaml
# Blue-Green Deployment
deployment:
  strategy: blueGreen
  blue:
    version: v1.0.0
    weight: 100%
  green:
    version: v1.1.0
    weight: 0%
  # 驗證後切換
```

#### 金絲雀發布

```yaml
# Canary Deployment
deployment:
  strategy: canary
  steps:
    - setWeight: 10 # 10% 流量
      pause: 5m
    - setWeight: 25 # 25% 流量
      pause: 10m
    - setWeight: 50 # 50% 流量
      pause: 15m
    - setWeight: 100 # 全部流量
```

## PR 自動化功能

### 自動標籤

```yaml
# .github/labeler.yml
'type: documentation':
  - 'docs/**/*'
  - '*.md'

'type: backend':
  - '05-applications/backend/**/*'

'type: security':
  - '07-security/**/*'
```

### 自動審查規則

```yaml
# .github/auto-review.yml
rules:
  - name: 'Large PR'
    condition: 'changes > 500'
    action: 'request_review'
    reviewers: ['tech-lead']

  - name: 'Security Changes'
    condition: "files.match('07-security/**')"
    action: 'request_review'
    reviewers: ['security-team']

  - name: 'Documentation Only'
    condition: "files.all('*.md')"
    action: 'auto_approve'
```

### 自動合併條件

```yaml
auto_merge:
  enabled: true
  conditions:
    - 'status_checks: passed'
    - 'reviews: >= 1'
    - 'no_changes_requested'
    - 'branch: develop'
  method: squash
```

## 監控和告警

### CI/CD 指標

- `pipeline_runs_total` - 流水線執行總數
- `pipeline_duration_seconds` - 流水線執行時間
- `pipeline_success_rate` - 成功率
- `deployment_frequency` - 部署頻率
- `lead_time_seconds` - 交付前置時間
- `change_failure_rate` - 變更失敗率
- `mttr_seconds` - 平均修復時間

### Grafana Dashboards

- DevOps Metrics Dashboard
- Pipeline Performance
- Deployment Analytics
- GitOps Sync Status

位置: `08-observability/grafana/dashboards/devops.json`

### 告警規則

```yaml
# Pipeline failure alert
alert: PipelineFailureRate
expr: rate(pipeline_failures_total[5m]) > 0.1
for: 10m
labels:
  severity: warning
annotations:
  summary: 'High pipeline failure rate'
```

## 安全性

### Secrets 管理

- 使用 GitHub Secrets / GitLab Variables
- Kubernetes Secrets / Sealed Secrets
- HashiCorp Vault 整合
- 定期輪換密鑰

### 安全掃描

- **SAST**: SonarQube, CodeQL
- **DAST**: OWASP ZAP
- **依賴掃描**: Snyk, Dependabot
- **容器掃描**: Trivy, Clair
- **SBOM**: Syft, CycloneDX

### 合規性

- SOC2 控制點檢查
- 審計日誌記錄
- 變更審批流程
- 部署追蹤和回溯

## 故障排除

### Pipeline 失敗

```bash
# 查看失敗日誌
gh run view <run-id> --log-failed

# 本地重現
act -j build --verbose

# 檢查快取
gh cache list
gh cache delete <cache-id>
```

### GitOps 同步失敗

```bash
# 檢查 Flux 狀態
flux get all
flux logs

# 強制同步
flux reconcile kustomization <name> --with-source

# 檢查 Git 倉庫連接
flux get sources git
```

### PR Bot 無回應

```bash
# 檢查 webhook 狀態
curl -X GET https://api.github.com/repos/<owner>/<repo>/hooks

# 查看 bot 日誌
docker-compose logs pr-automation

# 重啟 bot
docker-compose restart pr-automation
```

## 效能優化

### Pipeline 加速

1. **使用快取**: 依賴快取、構建快取
2. **並行執行**: 無依賴步驟並行
3. **增量構建**: 只構建變更部分
4. **分佈式測試**: 測試並行執行
5. **優化映像**: 使用多階段構建

### GitOps 優化

1. **批次更新**: 減少同步頻率
2. **差異化部署**: 只更新變更資源
3. **健康檢查**: 快速失敗檢測
4. **資源限制**: 避免資源耗盡

## 相關文檔

- [Pipelines Guide](pipelines/README.md)
- [GitOps with Flux](gitops-flux/README.md)
- [CI Templates](ci-templates/README.md)
- [PR Automation](pr-automation/README.md)
- [Flux Documentation](https://fluxcd.io/docs/)
- [GitHub Actions](https://docs.github.com/actions)

## 支援

- **團隊**: devops-team
- **Email**: devops@ai-architect-platform.com
- **Slack**: #devops-automation
- **Issue Tracker**: GitHub Issues

## 貢獻

參考 [CONTRIBUTING.md](../CONTRIBUTING.md)

## 授權

Apache 2.0 - 參見 [LICENSE](../LICENSE)

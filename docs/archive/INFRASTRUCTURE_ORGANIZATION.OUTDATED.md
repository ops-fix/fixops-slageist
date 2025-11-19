# 基礎設施組織說明

## 概述

本專案的基礎設施配置採用分層設計，保持與 Monorepo 應用層的清晰分離。所有基礎設施相關配置保留在根目錄，便於 DevOps 團隊管理和部署。

## 目錄結構

```
regulatory-agency-proxy/
├── infrastructure/          # 基礎設施配置和文檔
│   ├── ci/                 # CI/CD 配置示例
│   ├── observability/      # 可觀測性配置
│   ├── KB.md              # 知識庫
│   └── README.md          # 說明文檔
│
├── deployment/             # 部署配置（多層次 Kubernetes）
│   ├── k8s-l1-constitutional-baseline/    # L1 憲法層
│   ├── k8s-l2-platform-baseline/          # L2 平台層
│   ├── k8s-l3-application-baseline/       # L3 應用層
│   ├── k8s-l4-workload-baseline/          # L4 工作負載層
│   ├── k8s-l5-advanced-baseline/          # L5 高級層
│   ├── monitoring/                        # 監控配置
│   ├── docker-compose.yml                 # Docker Compose
│   ├── ai-architect-deployment.yaml       # AI 架構部署
│   └── nginx.conf                         # Nginx 配置
│
├── gitops/                 # GitOps 配置
│   ├── argocd/            # ArgoCD 配置
│   ├── flux/              # Flux CD 配置
│   └── README.md          # GitOps 說明
│
├── manifests/              # Kubernetes 資源清單
│   ├── examples/          # 示例配置
│   └── README.md          # 清單說明
│
├── namespaces/             # 命名空間配置
├── kyverno/                # Kyverno 策略引擎
├── gatekeeper/             # OPA Gatekeeper 策略
└── policies/               # 其他策略定義
```

## 各目錄職責

### infrastructure/ - 基礎設施配置

**用途**: 存放基礎設施相關的配置、文檔和說明

**內容**:

- `ci/`: CI/CD 配置示例和模板
- `observability/`: 可觀測性堆疊配置（Prometheus, Grafana, Jaeger）
- `KB.md`: 基礎設施知識庫
- `README.md`: 詳細的基礎設施說明

**特點**:

- 提供配置模板和最佳實踐
- 包含詳細的架構文檔
- 不直接用於部署，而是作為參考和文檔

### deployment/ - 部署配置

**用途**: 實際的 Kubernetes 部署配置，採用分層架構

**分層結構**:

1. **L1 憲法層** (`k8s-l1-constitutional-baseline/`)
   - 基礎命名空間定義
   - 網路策略基礎
   - 資源配額基礎
   - 供應鏈完整性配置（SBOM, Hash, Attestation）

2. **L2 平台層** (`k8s-l2-platform-baseline/`)
   - 服務網格配置
   - 安全策略
   - 多租戶隔離

3. **L3 應用層** (`k8s-l3-application-baseline/`)
   - 應用策略
   - 監控告警
   - CI/CD 整合

4. **L4 工作負載層** (`k8s-l4-workload-baseline/`)
   - 自動擴縮容
   - 金絲雀發佈
   - 混沌工程

5. **L5 高級層** (`k8s-l5-advanced-baseline/`)
   - AI 治理層
   - 智能策略生成
   - 自我演化
   - 預測性修復

**其他配置**:

- `docker-compose.yml`: 本地開發環境
- `ai-architect-deployment.yaml`: AI 架構師平台部署配置
- `monitoring/`: 監控配置（Prometheus, Grafana）
- `nginx.conf`: Nginx 反向代理配置

### gitops/ - GitOps 配置

**用途**: GitOps 工具配置，實現聲明式部署

**內容**:

- `argocd/`: ArgoCD 應用定義和配置
- `flux/`: Flux CD GitOps 工具包配置

**特點**:

- 聲明式配置管理
- 自動化部署和同步
- Git 作為單一事實來源

### manifests/ - Kubernetes 資源清單

**用途**: Kubernetes 原生資源清單和示例

**內容**:

- `examples/`: 配置示例和模板

**特點**:

- 純 Kubernetes YAML 清單
- 可直接應用到集群
- 包含最佳實踐示例

### 其他基礎設施目錄

- **namespaces/**: 命名空間配置和治理
- **kyverno/**: Kyverno 策略引擎配置
- **gatekeeper/**: OPA Gatekeeper 準入控制策略
- **policies/**: 其他策略定義（Rego, YAML）

## 與 Monorepo 應用層的關係

```
┌─────────────────────────────────────────────────────┐
│                  應用層 (apps/)                      │
│  ┌──────────────┐         ┌──────────────┐          │
│  │   Frontend   │         │   Backend    │          │
│  └──────────────┘         └──────────────┘          │
└─────────────────────────────────────────────────────┘
                      │
                      │ 部署
                      ▼
┌─────────────────────────────────────────────────────┐
│             基礎設施層 (infrastructure/)             │
│                                                      │
│  deployment/ → gitops/ → Kubernetes Cluster         │
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
│  │   L1     │  │   L2     │  │   L3     │          │
│  │ 憲法層   │→ │ 平台層   │→ │ 應用層   │          │
│  └──────────┘  └──────────┘  └──────────┘          │
└─────────────────────────────────────────────────────┘
```

**分離原則**:

- 應用層專注於業務邏輯和功能實現
- 基礎設施層專注於運維、部署和資源管理
- 兩者通過標準化的部署配置連接

## 部署流程

### 本地開發

```bash
# 使用 Docker Compose 啟動本地環境
docker-compose -f deployment/docker-compose.yml up
```

### Kubernetes 部署

```bash
# 部署 L1 憲法層（基礎）
kubectl apply -k deployment/k8s-l1-constitutional-baseline/

# 部署 L2 平台層
kubectl apply -k deployment/k8s-l2-platform-baseline/

# 部署 L3 應用層
kubectl apply -k deployment/k8s-l3-application-baseline/

# 部署完整平台
kubectl apply -f deployment/ai-architect-deployment.yaml
```

### GitOps 部署

```bash
# 使用 ArgoCD
kubectl apply -f gitops/argocd/

# 或使用 Flux
kubectl apply -f gitops/flux/
```

## 配置管理最佳實踐

### 1. 環境分離

為不同環境維護獨立的配置：

```
deployment/
├── environments/
│   ├── dev/              # 開發環境
│   ├── staging/          # 預發布環境
│   └── production/       # 生產環境
```

### 2. 機密管理

使用 Kubernetes Secrets 或外部機密管理工具：

```bash
# 使用 kubectl 創建 secret
kubectl create secret generic app-secrets \
  --from-literal=api-key=xxx

# 或使用 Sealed Secrets / External Secrets
```

### 3. 配置驗證

在應用配置前進行驗證：

```bash
# 使用 kubeval 驗證
kubeval deployment/*.yaml

# 使用 kustomize 構建
kustomize build deployment/k8s-l1-constitutional-baseline/

# 使用 Kyverno 策略驗證
kubectl apply -f kyverno/policies/
```

### 4. 版本控制

所有基礎設施配置都應納入版本控制：

```bash
# 每次變更都應提交
git add deployment/
git commit -m "feat: update deployment config"
git push
```

## 監控和可觀測性

### 監控堆疊

部署在 `deployment/monitoring/`:

- **Prometheus**: 指標收集
- **Grafana**: 可視化儀表板
- **Alertmanager**: 告警管理

### 日誌聚合

- **Loki**: 日誌聚合
- **Fluent Bit**: 日誌收集器

### 分布式追蹤

- **Jaeger**: 分布式追蹤系統
- **OpenTelemetry**: 可觀測性標準

## 策略引擎

### Kyverno

位於 `kyverno/`:

- 準入控制策略
- 變更策略
- 生成策略

### OPA Gatekeeper

位於 `gatekeeper/`:

- 基於 Rego 的策略
- 約束模板
- 約束實例

## 持續整合與部署

### GitHub Actions 整合

```yaml
# .github/workflows/deploy.yml
name: Deploy to Kubernetes

on:
  push:
    branches: [main]
    paths:
      - 'apps/**'
      - 'deployment/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      # 構建應用
      - name: Build apps
        run: pnpm build

      # 部署到 Kubernetes
      - name: Deploy
        run: kubectl apply -k deployment/
```

## 故障排除

### 常見問題

1. **Pod 無法啟動**

   ```bash
   kubectl describe pod <pod-name>
   kubectl logs <pod-name>
   ```

2. **服務無法訪問**

   ```bash
   kubectl get svc
   kubectl describe svc <service-name>
   ```

3. **配置未生效**
   ```bash
   kubectl get configmap
   kubectl describe configmap <config-name>
   ```

### 日誌查看

```bash
# 查看應用日誌
kubectl logs -f deployment/<deployment-name>

# 查看多個 Pod 日誌
kubectl logs -l app=<app-label> --tail=100
```

## 安全考慮

### 網路策略

在 L1 層定義基礎網路策略：

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress
```

### RBAC

定義角色和角色綁定：

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-reader
rules:
  - apiGroups: ['']
    resources: ['pods']
    verbs: ['get', 'list']
```

### Pod 安全標準

使用 Pod Security Standards (PSS):

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: restricted
  labels:
    pod-security.kubernetes.io/enforce: restricted
```

## 擴展和自定義

### 添加新的部署層

如需添加新的部署層（如 L6）：

1. 創建目錄：`deployment/k8s-l6-custom/`
2. 定義資源清單
3. 更新部署文檔
4. 添加到 GitOps 配置

### 自定義策略

1. 在 `policies/` 目錄添加新策略
2. 使用 Rego 或 YAML 格式
3. 應用到集群：`kubectl apply -f policies/`

## 參考資料

- [Kubernetes 官方文檔](https://kubernetes.io/docs/)
- [ArgoCD 文檔](https://argo-cd.readthedocs.io/)
- [Kyverno 文檔](https://kyverno.io/docs/)
- [OPA Gatekeeper](https://open-policy-agent.github.io/gatekeeper/)

---

**版本**: 2.0.0  
**最後更新**: 2025-11-06  
**維護者**: Platform Engineering Team

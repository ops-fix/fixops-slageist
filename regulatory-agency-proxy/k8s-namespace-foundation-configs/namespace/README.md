# Agency Proxy Namespace Configuration | 命名空間治理中心

## 概述 (Overview)

此目錄包含 Regulatory Agency Proxy 的 Kubernetes 命名空間配置文件，提供標準治理框架，確保多租戶環境下的資源隔離、安全性和合規性。

This directory contains Kubernetes namespace configuration files for the Regulatory Agency Proxy, providing a standard governance framework for resource isolation, security, and compliance in multi-tenant environments.

## 核心功能 (Core Features)

### 1. 命名空間分類 (Namespace Classification)
- **系統命名空間 (System Namespaces)**: kube-system, kube-public, kube-node-lease
- **平台命名空間 (Platform Namespaces)**: platform, monitoring, logging
- **應用命名空間 (Application Namespaces)**: 按團隊、項目、環境劃分 (Organized by team, project, environment)
- **隔離命名空間 (Isolated Namespaces)**: 安全敏感或合規要求的特殊命名空間 (Security-sensitive or compliance-required)

### 2. 資源配額管理 (Resource Quota Management)
提供細粒度的資源控制，防止資源耗盡和濫用。

Provides fine-grained resource control to prevent resource exhaustion and abuse.

### 3. 網路策略 (Network Policies)
實施預設拒絕的網路隔離策略，僅允許必要的通訊。

Implements default-deny network isolation policies, allowing only necessary communication.

## 目錄結構 (Directory Structure)

```
namespace/
├── 00-namespace.yaml                    # 命名空間定義 (Namespace definition)
├── 10-resourcequota.yaml                # 資源配額 (Resource quotas)
├── 20-limitrange.yaml                   # 限制範圍 (Limit ranges)
├── 30-networkpolicy-deny-all.yaml       # 預設拒絕所有網路政策 (Default deny-all)
├── 31-networkpolicy-allow-internal.yaml # 允許內部通訊政策 (Allow internal)
├── foundation/                          # 基礎命名空間配置 (Foundation configs)
│   ├── 00-namespace.yaml
│   ├── 10-resourcequota.yaml
│   ├── 20-limitrange.yaml
│   ├── 30-networkpolicy-deny-all.yaml
│   ├── 31-networkpolicy-allow-internal.yaml
│   └── kustomization.yaml
├── kustomization.yaml                   # Kustomize 配置
├── docs/                                # 文檔 (Documentation)
│   ├── BEST_PRACTICES.md
│   ├── ORGANIZATION.md
│   └── TROUBLESHOOTING.md
├── examples/                            # 示例 (Examples)
├── schemas/                             # JSON Schema 定義
├── tests/                               # 測試 (Tests)
└── README.md                            # 此文件 (This file)
```

## 配置文件說明 (Configuration Files)

### 00-namespace.yaml
定義 `agency-proxy` 命名空間，包含適當的標籤和註解。

Defines the `agency-proxy` namespace with appropriate labels and annotations.

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: agency-proxy
  labels:
    name: agency-proxy
    environment: production
    tier: application
```

### 10-resourcequota.yaml
設置命名空間的資源配額：
- CPU 請求: 10 cores
- 記憶體請求: 20Gi
- CPU 限制: 20 cores
- 記憶體限制: 40Gi
- Pod 數量: 50
- 服務數量: 10

Sets resource quotas for the namespace.

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: agency-proxy-quota
spec:
  hard:
    requests.cpu: "10"
    requests.memory: 20Gi
    limits.cpu: "20"
    limits.memory: 40Gi
    pods: "50"
    services: "10"
```

### 20-limitrange.yaml
定義容器的預設資源限制和請求。

Defines default resource limits and requests for containers.

```yaml
apiVersion: v1
kind: LimitRange
metadata:
  name: default-limits
spec:
  limits:
  - default:
      cpu: 100m
      memory: 256Mi
    defaultRequest:
      cpu: 50m
      memory: 128Mi
    type: Container
```

### 30-networkpolicy-deny-all.yaml
實施預設拒絕所有流量的網路政策。

Implements a default deny-all network policy.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
spec:
  podSelector: {}
  policyTypes:
  - Ingress
  - Egress
```

### 31-networkpolicy-allow-internal.yaml
允許命名空間內部通訊和 DNS 解析。

Allows internal namespace communication and DNS resolution.

## 使用方法 (Usage)

### 使用 kubectl 部署 (Deploy with kubectl)

```bash
# 部署所有資源 (Deploy all resources)
kubectl apply -f k8s-agency-proxy/k8s/namespace/

# 驗證命名空間 (Verify namespace)
kubectl get namespace agency-proxy

# 檢查資源配額 (Check resource quotas)
kubectl get resourcequota -n agency-proxy

# 檢查限制範圍 (Check limit ranges)
kubectl get limitrange -n agency-proxy

# 檢查網路政策 (Check network policies)
kubectl get networkpolicy -n agency-proxy
```

### 使用 Kustomize 部署 (Deploy with Kustomize)

```bash
# 預覽配置 (Preview configuration)
kubectl kustomize k8s-agency-proxy/k8s/namespace/

# 部署配置 (Deploy configuration)
kubectl apply -k k8s-agency-proxy/k8s/namespace/

# 部署基礎配置 (Deploy foundation configuration)
kubectl apply -k k8s-agency-proxy/k8s/namespace/foundation/
```

## 最佳實踐 (Best Practices)

### 1. 命名規範 (Naming Conventions)
```yaml
# 命名空間命名規範
naming:
  pattern: "^[a-z0-9]([-a-z0-9]*[a-z0-9])?$"
  max_length: 63
  reserved:
    - kube-system
    - kube-public
    - kube-node-lease
```

### 2. 標籤策略 (Label Strategy)
```yaml
# 標準標籤 (Standard labels)
labels:
  required:
    - team
    - environment
    - tier
  optional:
    - version
    - owner
    - project
```

### 3. 資源管理 (Resource Management)
- 為每個命名空間設置適當的資源配額 (Set appropriate resource quotas)
- 實施限制範圍防止資源濫用 (Implement limit ranges to prevent abuse)
- 定期審查和調整資源分配 (Regularly review and adjust allocations)

## 安全配置 (Security Configuration)

此配置實施以下安全措施：

This configuration implements the following security measures:

1. **資源配額 (Resource Quotas)** - 防止資源耗盡攻擊 (Prevent resource exhaustion attacks)
2. **限制範圍 (Limit Ranges)** - 確保容器有合理的資源限制 (Ensure reasonable limits)
3. **網路隔離 (Network Isolation)** - 預設拒絕所有流量，僅允許必要的通訊 (Default deny-all)

### RBAC 配置 (RBAC Configuration)
```yaml
# 命名空間級別的 RBAC (Namespace-level RBAC)
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: team-developers
  namespace: agency-proxy
subjects:
- kind: Group
  name: "developers"
  apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: developer
  apiGroup: rbac.authorization.k8s.io
```

### 網路隔離 (Network Isolation)
```yaml
# 命名空間網路策略 (Namespace network policy)
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-namespace-communication
spec:
  podSelector: {}
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          name: agency-proxy
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          name: agency-proxy
```

## 監控指標 (Monitoring Metrics)

### 命名空間使用情況 (Namespace Usage)
```prometheus
# 資源使用率 (Resource utilization)
namespace_cpu_usage{namespace="agency-proxy"}
namespace_memory_usage{namespace="agency-proxy"}
namespace_pod_count{namespace="agency-proxy"}

# 配額使用率 (Quota utilization)
namespace_quota_usage{namespace="agency-proxy", resource="cpu"}
namespace_quota_usage{namespace="agency-proxy", resource="memory"}
```

### 合規檢查 (Compliance Checks)
```prometheus
# 命名空間合規狀態 (Namespace compliance status)
namespace_compliance{namespace="*", check="labels"}
namespace_compliance{namespace="*", check="quotas"}
namespace_compliance{namespace="*", check="network-policies"}
```

## 維護 (Maintenance)

### 更新資源配額 (Update Resource Quotas)

根據實際使用情況調整 `10-resourcequota.yaml` 中的值。

Adjust values in `10-resourcequota.yaml` based on actual usage.

### 修改網路政策 (Modify Network Policies)

根據應用需求更新網路政策以允許特定的流量。

Update network policies to allow specific traffic based on application requirements.

### 命名空間清理 (Namespace Cleanup)
```bash
# 清理未使用的命名空間 (Clean up unused namespaces)
./scripts/cleanup-namespaces.sh \
  --dry-run \
  --age-threshold 30d
```

## 相關文件 (Related Documentation)

- [Kubernetes Namespaces](https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/)
- [Resource Quotas](https://kubernetes.io/docs/concepts/policy/resource-quotas/)
- [Limit Ranges](https://kubernetes.io/docs/concepts/policy/limit-range/)
- [Network Policies](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
- [平台治理中心 (Platform Governance)](../../platform-governance/README.md)
- [策略管理中心 (Policy Management)](../policies/README.md)
- [運維管理中心 (Operations)](../operations/README.md)

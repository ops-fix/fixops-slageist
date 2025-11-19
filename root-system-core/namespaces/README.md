# 命名空间治理中心

## 概述

命名空间治理中心提供Kubernetes命名空间的标准治理框架，确保多租户环境下的资源隔离、安全性和合规性。

## 核心功能

### 1. 命名空间分类

- **系统命名空间**: kube-system, kube-public, kube-node-lease
- **平台命名空间**: platform, monitoring, logging
- **应用命名空间**: 按团队、项目、环境划分
- **隔离命名空间**: 安全敏感或合规要求的特殊命名空间

### 2. 资源配额管理

```yaml
# 资源配额配置
apiVersion: v1
kind: ResourceQuota
metadata:
  name: team-quota
  namespace: team-alpha
spec:
  hard:
    requests.cpu: '10'
    requests.memory: 20Gi
    limits.cpu: '20'
    limits.memory: 40Gi
    pods: '50'
    services: '10'
```

### 3. 网络策略

```yaml
# 网络隔离策略
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
  namespace: sensitive-app
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress
```

## 目录结构

```
namespaces/
├── foundation/                    # 基础命名空间
│   ├── 00-namespace.yaml
│   ├── 10-resourcequota.yaml
│   ├── 20-limitrange.yaml
│   ├── 30-networkpolicy-deny-all.yaml
│   └── 31-networkpolicy-allow-internal.yaml
├── platform/                      # 平台命名空间
│   ├── monitoring/
│   ├── logging/
│   └── security/
├── applications/                  # 应用命名空间
│   ├── team-alpha/
│   ├── team-beta/
│   └── shared-services/
└── kustomization.yaml
```

## 配置说明

### 命名空间标准配置

```yaml
# 命名空间基础配置
apiVersion: v1
kind: Namespace
metadata:
  name: team-alpha
  labels:
    team: alpha
    environment: production
    tier: application
  annotations:
    description: 'Team Alpha Production Namespace'
    owner: 'team-alpha@company.com'
```

### 限制范围配置

```yaml
# 限制范围配置
apiVersion: v1
kind: LimitRange
metadata:
  name: default-limits
  namespace: team-alpha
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

## 使用指南

### 1. 创建新命名空间

```bash
# 创建团队命名空间
kubectl apply -f namespaces/applications/team-alpha/

# 验证命名空间配置
kubectl describe namespace team-alpha
kubectl get resourcequota -n team-alpha
kubectl get limitrange -n team-alpha
```

### 2. 命名空间迁移

```bash
# 迁移应用到新命名空间
./scripts/migrate-namespace.sh \
  --source-namespace default \
  --target-namespace team-alpha \
  --application my-app
```

### 3. 命名空间清理

```bash
# 清理未使用的命名空间
./scripts/cleanup-namespaces.sh \
  --dry-run \
  --age-threshold 30d
```

## 最佳实践

### 1. 命名规范

```yaml
# 命名空间命名规范
naming:
  pattern: '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
  max_length: 63
  reserved:
    - kube-system
    - kube-public
    - kube-node-lease
```

### 2. 标签策略

```yaml
# 标准标签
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

### 3. 资源管理

- 为每个命名空间设置适当的资源配额
- 实施限制范围防止资源滥用
- 定期审查和调整资源分配

## 安全配置

### 1. RBAC配置

```yaml
# 命名空间级别的RBAC
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: team-alpha-developers
  namespace: team-alpha
subjects:
  - kind: Group
    name: 'team-alpha'
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: developer
  apiGroup: rbac.authorization.k8s.io
```

### 2. 网络隔离

```yaml
# 命名空间网络策略
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-namespace-communication
  namespace: team-alpha
spec:
  podSelector: {}
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              team: alpha
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              team: alpha
```

## 监控指标

### 命名空间使用情况

```prometheus
# 资源使用率
namespace_cpu_usage{namespace="team-alpha"}
namespace_memory_usage{namespace="team-alpha"}
namespace_pod_count{namespace="team-alpha"}

# 配额使用率
namespace_quota_usage{namespace="team-alpha", resource="cpu"}
namespace_quota_usage{namespace="team-alpha", resource="memory"}
```

### 合规检查

```prometheus
# 命名空间合规状态
namespace_compliance{namespace="*", check="labels"}
namespace_compliance{namespace="*", check="quotas"}
namespace_compliance{namespace="*", check="network-policies"}
```

## 相关链接

- [平台治理中心](../platform-governance/README.md)
- [策略管理中心](../policies/README.md)
- [运维管理中心](../operations/README.md)

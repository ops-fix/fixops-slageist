# Kyverno 策略管理中心

## 🎯 概述

本目录包含 AI Architect Platform 的 Kyverno 策略配置，通过声明式策略引擎实现 Kubernetes 资源的自动化验证、变更和生成。

## 📁 目录结构

```
kyverno/
├── policies/                         # Kyverno 策略定义
│   ├── naming-validation.yaml       # 命名验证策略
│   ├── mutate-labels.yaml           # 标签变更策略
│   ├── disallow-unsigned-images.yaml # 禁止未签名镜像
│   └── restrict-pod-security.yaml   # Pod 安全限制
├── clusterpolicies/                 # 集群级策略
│   ├── immutable-namespace-meta.yaml # 不可变命名空间元数据
│   └── require-signed-images.yaml   # 要求签名镜像
└── README.md                       # 本文档
```

## 🔧 核心策略配置

### 命名验证策略

```yaml
# kyverno/policies/naming-validation.yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: naming-validation
  annotations:
    policies.kyverno.io/title: Naming Validation
    policies.kyverno.io/category: Best Practices
    policies.kyverno.io/severity: medium
spec:
  validationFailureAction: enforce
  background: true
  rules:
    - name: validate-namespace-naming
      match:
        resources:
          kinds:
            - Namespace
      validate:
        message: 'Namespace name must follow naming convention'
        pattern:
          metadata:
            name: '^(dev|staging|prod)-[a-z0-9]([-a-z0-9]*[a-z0-9])?$'

    - name: validate-service-naming
      match:
        resources:
          kinds:
            - Service
      validate:
        message: 'Service name must be lowercase alphanumeric with hyphens'
        pattern:
          metadata:
            name: '^[a-z]([-a-z0-9]*[a-z0-9])?$'
```

### 标签变更策略

```yaml
# kyverno/policies/mutate-labels.yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: mutate-labels
  annotations:
    policies.kyverno.io/title: Mutate Labels
    policies.kyverno.io/category: Multi-Tenancy
spec:
  background: false
  rules:
    - name: add-environment-label
      match:
        resources:
          kinds:
            - Pod
            - Service
            - Deployment
      mutate:
        patchStrategicMerge:
          metadata:
            labels:
              environment: '{{ request.namespace }}'

    - name: add-creation-timestamp
      match:
        resources:
          kinds:
            - Pod
      mutate:
        patchStrategicMerge:
          metadata:
            labels:
              created-at: '{{ time_now_utc() }}'
```

### 镜像签名验证

```yaml
# kyverno/policies/disallow-unsigned-images.yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: disallow-unsigned-images
  annotations:
    policies.kyverno.io/title: Disallow Unsigned Images
    policies.kyverno.io/category: Security
    policies.kyverno.io/severity: high
spec:
  validationFailureAction: enforce
  background: true
  rules:
    - name: check-image-signature
      match:
        resources:
          kinds:
            - Pod
      validate:
        message: 'All container images must be signed'
        foreach:
          - list: 'request.object.spec.containers'
            context:
              - name: imageData
                imageRegistry:
                  reference: '{{ element.image }}'
                  jmesPath: "data[?digest=='{{ digest }}'] | [0]"
            preconditions:
              - key: '{{ imageData }}'
                operator: NotEquals
                value: ''
            deny:
              conditions:
                all:
                  - key: '{{ imageData.signatures | length(@) }}'
                    operator: Equals
                    value: 0
```

## 🚀 策略执行机制

### 验证策略

```yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: pod-security-standards
spec:
  validationFailureAction: enforce
  rules:
    - name: require-non-root
      match:
        resources:
          kinds:
            - Pod
      validate:
        message: 'Containers must not run as root'
        pattern:
          spec:
            containers:
              - =(securityContext):
                  =(runAsNonRoot): true

    - name: disallow-privileged
      match:
        resources:
          kinds:
            - Pod
      validate:
        message: 'Privileged containers are not allowed'
        pattern:
          spec:
            containers:
              - securityContext:
                  =(privileged): false
```

### 生成策略

```yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: generate-network-policy
spec:
  rules:
    - name: generate-default-deny
      match:
        resources:
          kinds:
            - Namespace
      generate:
        kind: NetworkPolicy
        name: default-deny
        namespace: '{{ request.object.metadata.name }}'
        synchronize: true
        data:
          spec:
            podSelector: {}
            policyTypes:
              - Ingress
              - Egress
```

## 🔒 安全策略配置

### 容器安全基线

```yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: container-security-baseline
spec:
  validationFailureAction: enforce
  rules:
    - name: require-readonly-root-fs
      match:
        resources:
          kinds:
            - Pod
      validate:
        message: 'Containers must use read-only root filesystem'
        pattern:
          spec:
            containers:
              - securityContext:
                  =(readOnlyRootFilesystem): true

    - name: limit-capabilities
      match:
        resources:
          kinds:
            - Pod
      validate:
        message: 'Containers must drop all capabilities and only add required ones'
        pattern:
          spec:
            containers:
              - securityContext:
                  capabilities:
                    drop:
                      - ALL
```

### 资源限制策略

```yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: resource-limits
spec:
  validationFailureAction: audit
  rules:
    - name: require-resource-limits
      match:
        resources:
          kinds:
            - Pod
      validate:
        message: 'All containers must have resource limits and requests'
        pattern:
          spec:
            containers:
              - resources:
                  limits:
                    memory: '?*'
                    cpu: '?*'
                  requests:
                    memory: '?*'
                    cpu: '?*'
```

## 📊 策略监控和报告

### 策略指标配置

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: kyverno-metrics
  namespace: kyverno
data:
  metrics-config.yaml: |
    namespaces:
      include:
        - "kyverno"
        - "default"
        - "production"

    resources:
      - kind: ClusterPolicy
      - kind: Policy

    metrics:
      - name: policy_validation_total
        help: "Total policy validation attempts"
        type: counter
        labels:
          - policy_name
          - resource_kind
          - validation_result
```

### 审计配置

```yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: audit-configuration
spec:
  validationFailureAction: audit
  background: true
  rules:
    - name: audit-privileged-escalation
      match:
        resources:
          kinds:
            - Pod
      validate:
        message: 'Audit: Check for allowPrivilegeEscalation'
        pattern:
          spec:
            containers:
              - securityContext:
                  =(allowPrivilegeEscalation): false
```

## 🛠️ 部署和配置

### Kyverno 安装

```bash
# 安装 Kyverno
helm repo add kyverno https://kyverno.github.io/kyverno/
helm repo update
helm install kyverno kyverno/kyverno -n kyverno --create-namespace

# 验证安装
kubectl get pods -n kyverno
kubectl get clusterpolicies
```

### 策略部署

```bash
# 部署所有策略
kubectl apply -f kyverno/policies/

# 验证策略状态
kubectl get clusterpolicies
kubectl describe clusterpolicy naming-validation

# 测试策略执行
kubectl apply -f test-pod.yaml
```

## 🔍 故障排除

### 常见问题诊断

```bash
# 检查 Kyverno 状态
kubectl -n kyverno get pods
kubectl -n kyverno logs deployment/kyverno

# 检查策略状态
kubectl get clusterpolicies
kubectl describe clusterpolicy <policy-name>

# 查看策略违规
kubectl get policyreports -A
kubectl get clusterpolicyreports

# 调试策略执行
kubectl -n kyverno logs -l app=kyverno --tail=100
```

### 策略调试

```yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: debug-policy
  annotations:
    pod-policies.kyverno.io/autogen-controllers: DaemonSet,Deployment,StatefulSet
spec:
  validationFailureAction: audit
  background: false
  rules:
    - name: debug-resource-creation
      match:
        resources:
          kinds:
            - Pod
      context:
        - name: requestData
          apiCall:
            urlPath: '/api/v1/namespaces/{{ request.namespace }}/pods/{{ request.name }}'
            jmesPath: 'metadata'
      validate:
        message: 'Debug information: {{ requestData }}'
        pattern:
          metadata:
            name: '?*'
```

## 🌟 最佳实践

### 策略设计原则

1. **最小权限**: 策略应强制执行最小必要权限
2. **渐进式实施**: 从审计模式开始，逐步升级为强制执行
3. **明确消息**: 提供清晰的违规消息帮助用户理解
4. **性能优化**: 避免过度复杂的策略影响集群性能
5. **测试覆盖**: 为所有策略编写测试用例

### 性能优化

```yaml
# 优化配置示例
apiVersion: kyverno.io/v1
kind: ConfigMap
metadata:
  name: kyverno-config
  namespace: kyverno
data:
  resourceFilters: |-
    [
      "*,-Event,-EventList,-Binding,-Node,-NodeList,-APIService,-APIServiceList,-TokenReview,-SubjectAccessReview,-SelfSubjectAccessReview,-SelfSubjectRulesReview,-ClusterRoleBinding,-ClusterRole,-RoleBinding,-Role"
    ]
  excludeGroupRole: 'system:serviceaccounts:kube-system,system:nodes,system:kube-scheduler'
```

## 📞 支持

如有 Kyverno 策略相关问题，请联系：

- **策略配置**: policies@ai-architect-platform.com
- **技术问题**: kyverno-tech@ai-architect-platform.com
- **安全合规**: security@ai-architect-platform.com

---

_最后更新: 2025年10月_

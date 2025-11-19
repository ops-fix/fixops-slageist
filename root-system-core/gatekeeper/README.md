# Gatekeeper 策略执行中心

## 🎯 概述

本目录包含 AI Architect Platform 的 Gatekeeper 策略配置，通过 Open Policy Agent (OPA) 实现 Kubernetes 资源的强制策略执行和合规性验证。

## 📁 目录结构

```
gatekeeper/
├── constraints/                         # 约束定义
│   ├── externalname-allowed-internal-domains.yaml
│   └── constraints.svc-cm-secret.yaml
├── templates/                          # 约束模板
│   └── externalname-allowed-internal-domains-template.yaml
├── policies/                          # OPA 策略文件
│   ├── naming/
│   │   ├── namespace_name.rego
│   │   ├── service_name.rego
│   │   ├── configmap_name.rego
│   │   ├── secret_name.rego
│   │   └── workload_name.rego
│   └── common-functions.rego
└── README.md                         # 本文档
```

## 🔧 核心策略配置

### 命名空间命名策略

```rego
# gatekeeper/policies/naming/namespace_name.rego
package k8svalidating.namespace_name

violation[{"msg": msg}] {
    input.review.kind.kind == "Namespace"
    input.review.object.metadata.name
    not re_match("^[a-z0-9]([-a-z0-9]*[a-z0-9])?$", input.review.object.metadata.name)
    msg := sprintf("命名空间名称 '%v' 不符合命名规范: 必须由小写字母、数字和连字符组成，且不能以连字符开头或结尾", [input.review.object.metadata.name])
}

violation[{"msg": msg}] {
    input.review.kind.kind == "Namespace"
    input.review.object.metadata.name
    count(input.review.object.metadata.name) > 63
    msg := sprintf("命名空间名称 '%v' 超过63字符限制", [input.review.object.metadata.name])
}

violation[{"msg": msg}] {
    input.review.kind.kind == "Namespace"
    input.review.object.metadata.name
    input.review.object.metadata.name == "default"
    msg := "不允许使用 'default' 作为命名空间名称"
}
```

### 服务命名策略

```rego
# gatekeeper/policies/naming/service_name.rego
package k8svalidating.service_name

import data.lib.naming

violation[{"msg": msg}] {
    input.review.kind.kind == "Service"
    service_name := input.review.object.metadata.name

    # 检查命名规范
    not naming.is_valid_k8s_name(service_name)
    msg := sprintf("服务名称 '%v' 不符合Kubernetes命名规范", [service_name])
}

violation[{"msg": msg}] {
    input.review.kind.kind == "Service"
    service_name := input.review.object.metadata.name

    # 检查长度限制
    count(service_name) > 63
    msg := sprintf("服务名称 '%v' 超过63字符限制", [service_name])
}

violation[{"msg": msg}] {
    input.review.kind.kind == "Service"
    input.review.object.spec.type == "ExternalName"
    external_name := input.review.object.spec.externalName

    # 检查 ExternalName 服务的外部域名
    not is_allowed_external_domain(external_name)
    msg := sprintf("ExternalName 服务 '%v' 使用了不允许的外部域名: %v", [input.review.object.metadata.name, external_name])
}

is_allowed_external_domain(domain) {
    allowed_domains := {"example.com", "internal.corp.com", "api.trusted-provider.com"}
    endswith(domain, allowed_domains[_])
}
```

### ConfigMap 和 Secret 命名策略

```rego
# gatekeeper/policies/naming/configmap_name.rego
package k8svalidating.configmap_name

violation[{"msg": msg}] {
    input.review.kind.kind == "ConfigMap"
    configmap_name := input.review.object.metadata.name

    # 必须包含环境前缀
    not startswith(configmap_name, "dev-")
    not startswith(configmap_name, "staging-")
    not startswith(configmap_name, "prod-")
    msg := sprintf("ConfigMap '%v' 必须包含环境前缀 (dev-, staging-, prod-)", [configmap_name])
}

violation[{"msg": msg}] {
    input.review.kind.kind == "ConfigMap"
    configmap_name := input.review.object.metadata.name

    # 检查敏感数据
    contains_sensitive_data(input.review.object.data)
    msg := sprintf("ConfigMap '%v' 包含敏感数据，请使用 Secret", [configmap_name])
}

contains_sensitive_data(data) {
    sensitive_keys := {"password", "secret", "key", "token", "credential"}
    data[key]
    contains(lower(key), sensitive_keys[_])
}
```

## 🚀 约束模板配置

### ExternalName 服务约束模板

```yaml
# gatekeeper/templates/externalname-allowed-internal-domains-template.yaml
apiVersion: templates.gatekeeper.sh/v1beta1
kind: ConstraintTemplate
metadata:
  name: externalnameallowedinternaldomains
  annotations:
    description: '限制 ExternalName 服务只能使用允许的内部域名'
spec:
  crd:
    spec:
      names:
        kind: ExternalNameAllowedInternalDomains
      validation:
        openAPIV3Schema:
          type: object
          properties:
            allowedDomains:
              type: array
              items:
                type: string
  targets:
    - target: admission.k8s.gatekeeper.sh
      rego: |
        package externalnameallowedinternaldomains

        violation[{"msg": msg}] {
            input.review.object.kind == "Service"
            input.review.object.spec.type == "ExternalName"
            external_name := input.review.object.spec.externalName
            not allowed_domain(external_name)
            msg := sprintf("ExternalName 服务 '%s' 使用了不允许的外部域名: %s", [input.review.object.metadata.name, external_name])
        }

        allowed_domain(domain) {
            domains := input.parameters.allowedDomains
            endswith(domain, domains[_])
        }
```

### 服务、ConfigMap、Secret 命名约束

```yaml
# gatekeeper/constraints/constraints.svc-cm-secret.yaml
apiVersion: constraints.gatekeeper.sh/v1beta1
kind: K8sRequiredLabels
metadata:
  name: require-environment-label
spec:
  match:
    kinds:
      - apiGroups: ['']
        kinds: ['Service', 'ConfigMap', 'Secret']
  parameters:
    labels:
      - key: 'environment'
        allowedRegex: '^(dev|staging|prod)$'
---
apiVersion: constraints.gatekeeper.sh/v1beta1
kind: K8sValidatingServiceName
metadata:
  name: validate-service-naming
spec:
  match:
    kinds:
      - apiGroups: ['']
        kinds: ['Service']
  parameters:
    maxLength: 63
    pattern: '^[a-z]([-a-z0-9]*[a-z0-9])?$'
```

## 🔒 安全策略配置

### 容器安全约束

```yaml
apiVersion: constraints.gatekeeper.sh/v1beta1
kind: K8sPSPAllowedUsers
metadata:
  name: require-non-root-users
spec:
  match:
    kinds:
      - apiGroups: ['']
        kinds: ['Pod']
  parameters:
    runAsNonRoot: true
    runAsUser:
      rule: 'MustRunAsNonRoot'
---
apiVersion: constraints.gatekeeper.sh/v1beta1
kind: K8sPSPPrivileged
metadata:
  name: disallow-privileged-containers
spec:
  match:
    kinds:
      - apiGroups: ['']
        kinds: ['Pod']
  parameters:
    privileged: false
```

### 网络策略约束

```yaml
apiVersion: constraints.gatekeeper.sh/v1beta1
kind: K8sRequiredNetworkPolicies
metadata:
  name: require-network-policies
spec:
  match:
    namespaces:
      - 'production'
      - 'staging'
  parameters:
    policies:
      - type: 'ingress'
        required: true
      - type: 'egress'
        required: true
```

## 📊 策略监控和审计

### 审计配置

```yaml
apiVersion: config.gatekeeper.sh/v1alpha1
kind: Config
metadata:
  name: config
  namespace: gatekeeper-system
spec:
  sync:
    syncOnly:
      - group: ''
        version: 'v1'
        kind: 'Namespace'
      - group: ''
        version: 'v1'
        kind: 'Service'
      - group: ''
        version: 'v1'
        kind: 'ConfigMap'
      - group: ''
        version: 'v1'
        kind: 'Secret'
  validation:
    traces:
      - user: 'gatekeeper-admin'
        kind:
          group: ''
          version: 'v1'
          kind: 'Service'
        dump: 'All'
```

### 指标监控

```yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: gatekeeper-metrics
  namespace: gatekeeper-system
  labels:
    app: gatekeeper
spec:
  selector:
    matchLabels:
      control-plane: controller-manager
  endpoints:
    - port: https
      path: /metrics
      scheme: https
      tlsConfig:
        insecureSkipVerify: true
```

## 🛠️ 部署和配置

### Gatekeeper 安装

```bash
# 安装 Gatekeeper
kubectl apply -f https://raw.githubusercontent.com/open-policy-agent/gatekeeper/master/deploy/gatekeeper.yaml

# 验证安装
kubectl -n gatekeeper-system get pods

# 部署自定义策略
kubectl apply -f gatekeeper/templates/
kubectl apply -f gatekeeper/constraints/
```

### 策略测试

```bash
# 测试命名空间命名策略
kubectl apply -f - <<EOF
apiVersion: v1
kind: Namespace
metadata:
  name: invalid-namespace-name
EOF

# 预期结果: 被 Gatekeeper 拒绝

# 测试有效的命名空间
kubectl apply -f - <<EOF
apiVersion: v1
kind: Namespace
metadata:
  name: valid-namespace
EOF

# 预期结果: 创建成功
```

## 🔍 故障排除

### 常见问题诊断

```bash
# 检查 Gatekeeper 状态
kubectl -n gatekeeper-system get pods
kubectl -n gatekeeper-system logs deployment/gatekeeper-controller-manager

# 检查约束状态
kubectl get constraints
kubectl describe constraint require-environment-label

# 检查审计结果
kubectl get constrainttemplates
kubectl describe constrainttemplate k8svalidatingnamespacename

# 调试策略执行
kubectl get config -n gatekeeper-system config -o yaml
```

### 策略调试

```rego
# 调试模式策略示例
package debug.namespace_name

debug = true  # 启用调试

violation[{"msg": msg, "debug": debug_info}] {
    input.review.kind.kind == "Namespace"
    name := input.review.object.metadata.name

    # 收集调试信息
    debug_info := {
        "name": name,
        "length": count(name),
        "pattern_match": re_match("^[a-z0-9]([-a-z0-9]*[a-z0-9])?$", name)
    }

    # 检查命名规范
    not re_match("^[a-z0-9]([-a-z0-9]*[a-z0-9])?$", name)
    msg := sprintf("命名空间名称 '%v' 不符合规范", [name])
}
```

## 🌟 最佳实践

### 策略设计原则

1. **最小权限**: 只限制必要的资源操作
2. **明确拒绝**: 使用明确的拒绝消息帮助用户理解
3. **渐进式实施**: 从警告开始，逐步升级为拒绝
4. **自动化测试**: 为所有策略编写测试用例
5. **监控审计**: 监控策略执行和违规情况

### 性能优化

```yaml
# 优化配置示例
apiVersion: config.gatekeeper.sh/v1alpha1
kind: Config
metadata:
  name: optimized-config
spec:
  sync:
    # 只同步必要的资源
    syncOnly:
      - group: ''
        version: 'v1'
        kind: 'Namespace'
      - group: 'apps'
        version: 'v1'
        kind: 'Deployment'

  # 限制审计频率
  audit:
    interval: '60s'

  # 启用缓存
  cache:
    enabled: true
    maxSize: 1000
```

## 📞 支持

如有 Gatekeeper 策略相关问题，请联系：

- **策略配置**: policies@ai-architect-platform.com
- **技术问题**: gatekeeper-tech@ai-architect-platform.com
- **合规问题**: compliance@ai-architect-platform.com

---

_最后更新: 2025年10月_

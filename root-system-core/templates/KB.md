# Templates 知识库文档

## 概述

Templates 目录包含 Kubernetes 资源的标准化模板和示例。这些模板遵循企业级命名规范、标签策略和资源配置最佳实践，是部署 Kubernetes 应用的参考标准。

## 目的和用途

- **标准化资源定义**：为 Kubernetes 资源提供企业级标准化模板
- **命名规范示例**：展示符合公司命名策略的资源命名方式
- **最佳实践参考**：包含标签、注解、资源配置等最佳实践
- **合规性支持**：帮助资源定义符合安全和治理政策
- **开发者指南**：为开发者提供清晰的资源定义指导

## 目录结构

```
templates/
├── KB.md                          # 本文档
├── README.md                      # 目录说明
└── impl/                          # 实现示例
    ├── namespace-naming-policy.yaml        # Namespace 命名策略（Gatekeeper）
    ├── configmap.immutable.yaml             # 不可变 ConfigMap 模板
    ├── secret.opaque.yaml                   # Opaque Secret 模板
    ├── service.clusterip.yaml               # ClusterIP Service 模板
    └── service.externalname.yaml            # ExternalName Service 模板
```

## 文件详解

### 1. namespace-naming-policy.yaml

**功能与职责**

- 定义 Gatekeeper 约束，用于强制执行 Namespace 命名规范
- 验证 Namespace 名称是否符合指定的命名模式
- 强制要求特定的标签存在

**配置参数**

| 参数           | 类型       | 说明                                              |
| -------------- | ---------- | ------------------------------------------------- |
| namingPattern  | 正则表达式 | `^(team\|tenant\|feature)-[a-z0-9-]+$` - 命名模式 |
| maxLength      | 整数       | 63 - 最大长度限制                                 |
| requiredLabels | 数组       | 必需的标签列表                                    |

**必需标签**

```yaml
- namespace.io/team: 团队标识
- namespace.io/environment: 环境标识（dev/staging/production）
- namespace.io/lifecycle: 生命周期状态
```

**使用示例**

```yaml
# 有效的 Namespace
apiVersion: v1
kind: Namespace
metadata:
  name: team-platform-api
  labels:
    namespace.io/team: platform
    namespace.io/environment: production
    namespace.io/lifecycle: active
```

**验证规则**

- 名称必须以 `team-`、`tenant-` 或 `feature-` 开头
- 只能包含小写字母、数字和连字符
- 名称长度不超过 63 字符
- 必须包含所有必需标签

---

### 2. configmap.immutable.yaml

**功能与职责**

- 定义不可变（immutable）ConfigMap 的标准模板
- 用于存储运行时配置和特性开关
- 强制版本控制和完整性验证

**关键特性**

| 特性      | 值        | 说明             |
| --------- | --------- | ---------------- |
| immutable | true      | 部署后不可修改   |
| 标签集    | 完整      | 包含所有治理标签 |
| 注解      | 版本&哈希 | 用于 CI/CD 集成  |

**配置元素**

**标签**

```yaml
labels:
  namespace.io/team: platform # 所属团队
  namespace.io/environment: production # 部署环境
  namespace.io/lifecycle: active # 资源生命周期
  namespace.io/managed-by: gitops # 管理工具
  namespace.io/contract-ref: urn:namespace:contract:core:v1 # 合约引用
```

**注解**

```yaml
annotations:
  description: 'Runtime configuration (non-secret)'
  lifecycle.review-date: '2025-12-31' # 审查日期
  integrity.hashes: '{"sha3_512":"<inject-by-ci>","blake3":"<inject-by-ci>"}' # CI 注入的哈希值
  provenance.ref: 'git://<repo>@<commit>' # 来源追踪
  config.version: 'v1.0.0' # 配置版本
```

**数据结构**

```yaml
data:
  app.yaml: |
    server:
      port: 8080
    feature_flags:
      foo: true
      bar: false
```

**使用示例**

```bash
# 创建 ConfigMap
kubectl apply -f configmap.immutable.yaml

# 验证不可变性
kubectl get configmap team-platform-api-config -o yaml | grep immutable

# 更新配置（需要删除后重新创建）
kubectl delete configmap team-platform-api-config
kubectl apply -f configmap.immutable.yaml
```

**最佳实践**

- 配置版本与应用版本同步
- 在 CI 流程中注入完整性哈希值
- 使用 GitOps 管理配置变更
- 定期审查配置内容

---

### 3. secret.opaque.yaml

**功能与职责**

- 定义 Opaque Secret 类型模板
- 存储应用凭证和敏感数据
- 强制数据分类和密钥轮换策略

**Secret 类型配置**

| 类型                           | 用途                         |
| ------------------------------ | ---------------------------- |
| Opaque (default)               | 通用敏感数据（密码、令牌等） |
| kubernetes.io/dockerconfigjson | Docker 仓库凭证              |
| kubernetes.io/tls              | TLS 证书                     |
| kubernetes.io/basic-auth       | 基本认证                     |

**安全标签**

```yaml
labels:
  namespace.io/team: platform
  namespace.io/environment: production
  namespace.io/lifecycle: active
  namespace.io/managed-by: gitops
  namespace.io/contract-ref: urn:namespace:contract:core:v1
```

**安全注解**

```yaml
annotations:
  description: 'App credentials'
  data.classification: 'confidential' # 数据分类：confidential/restricted
  key-rotation: '90d' # 密钥轮换周期：30d/90d
```

**数据编码**

```yaml
data:
  username: cGxhdGZvcm0= # base64 编码的用户名
  password: PHNlY3JldD4= # base64 编码的密码
```

**使用示例**

```bash
# 从字面值创建 Secret
kubectl create secret generic team-platform-api-credentials \
  --from-literal=username=platform \
  --from-literal=password=<secret> \
  -n production

# 应用模板
kubectl apply -f secret.opaque.yaml

# 验证 Secret 内容（谨慎）
kubectl get secret team-platform-api-credentials -o yaml

# 使用 Secret 在 Pod 中
spec:
  containers:
  - name: app
    env:
    - name: DB_USERNAME
      valueFrom:
        secretKeyRef:
          name: team-platform-api-credentials
          key: username
```

**安全最佳实践**

- 启用 etcd 加密
- 限制 Secret 访问权限
- 定期轮换密钥（根据分类）
- 审计 Secret 访问日志
- 不在版本控制中存储密钥

---

### 4. service.clusterip.yaml

**功能与职责**

- 定义 ClusterIP Service 类型模板
- 用于集群内部服务通信
- 实现 Kubernetes DNS 服务发现

**Service 类型对比**

| 类型         | 用途         | 可访问范围         |
| ------------ | ------------ | ------------------ |
| ClusterIP    | 默认内部服务 | 仅集群内部         |
| NodePort     | 外部访问     | 所有节点的特定端口 |
| LoadBalancer | 负载均衡     | 云提供商负载均衡器 |
| ExternalName | 外部 DNS     | 指向集群外部的 DNS |

**核心配置**

**服务标识**

```yaml
metadata:
  name: team-platform-api
  labels:
    namespace.io/team: platform
    namespace.io/environment: production
    namespace.io/lifecycle: active
    namespace.io/managed-by: gitops
    namespace.io/contract-ref: urn:namespace:contract:core:v1
    app.kubernetes.io/name: platform-api
    app.kubernetes.io/instance: platform-api-prod
```

**端口配置**

```yaml
spec:
  type: ClusterIP
  selector:
    app.kubernetes.io/name: platform-api
    app.kubernetes.io/instance: platform-api-prod
  ports:
    - name: http
      port: 80 # 服务暴露的端口
      targetPort: 8080 # 容器实际监听的端口
      protocol: TCP # 协议：TCP 或 UDP
```

**选择器（Selector）**

- 必须匹配目标 Pod 的标签
- 使用 `app.kubernetes.io/name` 和 `app.kubernetes.io/instance`
- 支持多个标签选择

**使用示例**

```bash
# 部署 Service
kubectl apply -f service.clusterip.yaml

# 验证 Service
kubectl get svc team-platform-api
kubectl describe svc team-platform-api

# Service DNS 访问
# 格式：<service-name>.<namespace>.svc.cluster.local
# 访问：http://team-platform-api:80
curl http://team-platform-api.production.svc.cluster.local

# 端口转发（调试）
kubectl port-forward svc/team-platform-api 8080:80
```

**最佳实践**

- 使用语义化的端口名称（http, https, metrics, debug）
- 总是指定协议（TCP/UDP）
- 为 Service 配置标准标签
- 使用健康检查（liveness/readiness probes）

---

### 5. service.externalname.yaml

**功能与职责**

- 定义 ExternalName Service 模板
- 映射集群外部的 DNS 名称
- 实现对外部服务的透明访问

**ExternalName 用途**

| 场景         | 示例                                  |
| ------------ | ------------------------------------- |
| 企业内部 API | api.corp.internal                     |
| 多集群服务   | svc.another-cluster.svc.cluster.local |
| 云服务       | database.aws.internal                 |
| 第三方 API   | api.external-vendor.com               |

**配置示例**

```yaml
apiVersion: v1
kind: Service
metadata:
  name: team-platform-external
  labels:
    namespace.io/team: platform
    namespace.io/environment: production
    namespace.io/lifecycle: active
    namespace.io/managed-by: gitops
  annotations:
    description: 'ExternalName demo pointing to internal domain'
spec:
  type: ExternalName
  externalName: api.corp.internal
```

**工作原理**

1. Pod 通过 Service DNS 名称访问
2. kubelet 返回 ExternalName 的 CNAME 记录
3. Pod 直接连接到外部服务

**允许的域名范围**

通过 `required-inputs.yaml` 中的 `allowed_internal_domains` 控制：

```yaml
policy:
  externalname:
    allowed_internal_domains:
      - 'corp.internal'
      - 'svc.cluster.local'
      - 'internal.company'
```

**使用示例**

```bash
# 部署 ExternalName Service
kubectl apply -f service.externalname.yaml

# 验证服务
kubectl get svc team-platform-external
kubectl describe svc team-platform-external

# 从 Pod 访问
# Pod 中的应用可以使用：
# http://team-platform-external.<namespace>.svc.cluster.local
curl http://team-platform-external:80

# 查看 DNS 解析
kubectl exec <pod-name> -- nslookup team-platform-external
```

**安全考虑**

| 风险       | 缓解措施                        |
| ---------- | ------------------------------- |
| DNS 劫持   | 限制允许的域名到信任列表        |
| 非授权访问 | 使用 RBAC 限制 Service 创建权限 |
| 数据泄露   | 监视 ExternalName 流量          |
| 注入攻击   | 验证所有域名合法性              |

**最佳实践**

- 只允许已知的内部域名
- 使用完整的 FQDN（完全限定域名）
- 定期审计 ExternalName 配置
- 为敏感流量使用 TLS/mTLS
- 记录所有 ExternalName 访问

---

## 文件间的依赖关系

```
namespace-naming-policy.yaml
  └─ 约束验证 → configmap.immutable.yaml
  └─ 约束验证 → secret.opaque.yaml
  └─ 约束验证 → service.clusterip.yaml
  └─ 约束验证 → service.externalname.yaml
     └─ 依赖 required-inputs.yaml 中的 allowed_internal_domains

configmap.immutable.yaml
  └─ 提供配置数据 → Deployment/Pod

secret.opaque.yaml
  └─ 提供凭证 → Deployment/Pod

service.clusterip.yaml
  └─ 暴露 Pod → 集群内部流量

service.externalname.yaml
  └─ 指向外部服务 → corp.internal / svc.cluster.local
```

## 标签和注解约定

### 标签标准化

所有资源都应包含这些标签：

```yaml
labels:
  namespace.io/team: <team-name> # 团队标识
  namespace.io/environment: <env> # 环境：dev/staging/production
  namespace.io/lifecycle: <state> # 生命周期：active/deprecated/retired
  namespace.io/managed-by: <tool> # 管理工具：gitops/helm/kustomize
  namespace.io/contract-ref: <urn> # 合约引用格式：urn:namespace:contract:core:vN
  app.kubernetes.io/name: <app-name> # 应用名称（Kubernetes 标准）
  app.kubernetes.io/instance: <instance> # 应用实例标识
```

### 注解约定

- `description`：资源的人类可读描述
- `lifecycle.review-date`：定期审查日期
- `integrity.hashes`：CI 注入的哈希值（完整性检查）
- `provenance.ref`：资源来源（Git 仓库和提交）
- `config.version`：配置版本号
- `data.classification`：数据分类（Secret）
- `key-rotation`：密钥轮换周期（Secret）

## 命名规范

### 一般规则

- 只能包含小写字母、数字和连字符
- 必须以字母或数字开头和结尾
- 最大长度：63 字符
- DNS-1123 标签兼容

### 前缀规范

```
team-<resource>-<purpose>
tenant-<resource>-<purpose>
feature-<resource>-<purpose>
```

### 示例

```
✓ team-platform-api-config
✓ team-payment-service-credentials
✓ feature-experimental-cache
✗ TeamPlatformAPI (不允许大写)
✗ team_platform (不允许下划线)
✗ team-platform-api-configuration-file (超过 63 字符)
```

## 验证和部署流程

### 1. 本地验证

```bash
# 使用 conftest 验证
conftest test -p tools/conftest/policies templates/impl/*.yaml

# 使用 kubectl 干运行
kubectl apply -f templates/impl/*.yaml --dry-run=client -o yaml
```

### 2. 策略验证

```bash
# OPA 验证
opa eval --data tools/opa/policies \
         --input templates/impl/service.clusterip.yaml \
         'data.k8s.service.naming.deny'
```

### 3. 部署

```bash
# 应用所有模板
kubectl apply -f templates/impl/

# 逐个应用
kubectl apply -f templates/impl/namespace-naming-policy.yaml
kubectl apply -f templates/impl/configmap.immutable.yaml
```

## 最佳实践指南

### 配置管理

1. **版本控制**：所有模板纳入 Git 版本控制
2. **审查流程**：通过 PR 进行代码审查
3. **CI/CD 集成**：自动化验证和部署

### 安全

1. **访问控制**：使用 RBAC 限制资源访问
2. **数据分类**：根据敏感度分类配置和密钥
3. **加密**：启用 etcd 加密和传输层加密
4. **审计**：记录所有资源变更

### 运维

1. **可观测性**：添加元数据支持追踪和监控
2. **变更管理**：通过 GitOps 管理所有变更
3. **灾难恢复**：定期备份配置和状态

### 开发

1. **模板继承**：在这些模板基础上开发
2. **参数化**：使用 Kustomize 或 Helm 参数化模板
3. **文档**：为自定义扩展添加注释和文档

## 常见问题

### Q: ConfigMap 中的数据需要加密吗？

**A:** 不需要。ConfigMap 用于非敏感配置。敏感数据必须使用 Secret，即使 Secret 也应启用 etcd 加密。

### Q: 可以修改 immutable ConfigMap 吗？

**A:** 不行。必须删除后重新创建。这有助于防止意外修改并强制版本化。

### Q: ExternalName Service 安全吗？

**A:** 需要谨慎使用。应限制允许的域名，并考虑使用 mTLS 进行加密通信。

### Q: 如何更新 Secret？

**A:** 创建新的 Secret，更新应用部署引用，然后删除旧 Secret。最好通过 GitOps 自动化此过程。

### Q: 命名规范是强制的吗？

**A:** 是的。通过 Gatekeeper 和 OPA 策略在集群级别强制执行。

## 相关资源

- **OPA 策略**：`tools/opa/policies/naming/`
- **Conftest 策略**：`tools/conftest/policies/`
- **测试用例**：`tests/rego/`
- **工具配置**：`tools/required-inputs.yaml`

## 版本历史

| 版本  | 日期       | 变更                   |
| ----- | ---------- | ---------------------- |
| 1.0.0 | 2025-11-01 | 初始版本：5 个核心模板 |

---

**最后更新**：2025-11-03  
**维护者**：Architecture & Governance Team  
**状态**：Active

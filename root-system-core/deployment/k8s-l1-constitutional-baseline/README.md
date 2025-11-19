# L1 Constitutional Baseline - Kubernetes 宪法级基线

## 🎯 概述

L1 宪法级基线为 Kubernetes 平台提供最高级别的治理保障，建立不可绕过的核心安全与合规标准。

## 🏗️ 架构设计

### 双区域部署

- **治理平台区域**: 平台级策略执行和合规监控
- **AI架构师区域**: AI驱动的工作负载编排和智能治理

### 基线层次结构

```
L1 Constitutional (宪法级)
├── L2 Platform (平台级)
├── L3 Application (应用级)
└── L4 Workload (工作负载级)
```

## 📋 部署要求

### 必要输入

- **Kubernetes 版本**: 1.26–1.30（或兼容 API）
- **权限要求**:
  - 集群层: Namespace、ClusterRole/Binding、CRDs
  - 命名空间层: ConfigMap、ResourceQuota、LimitRange、NetworkPolicy、ServiceAccount
- **工具链**:
  - kubectl、yq/jq、OPA/Conftest、Gatekeeper/Kyverno
  - 哈希工具: sha3sum、b3sum
  - SBOM 工具: CycloneDX 或 Syft

## 🚀 快速部署

### 1. 完整部署

```bash
./deploy-l1-baseline.sh
```

### 2. 分步部署

```bash
# 1. 创建命名空间
kubectl apply -f namespace.yaml

# 2. 部署命名策略
kubectl apply -f gatekeeper-naming-policy.yaml

# 3. 部署网络策略
kubectl apply -f network-policies.yaml

# 4. 部署基线配置
kubectl apply -f baseline-configs.yaml

# 5. 运行验证
./scripts/validate-l1-baseline.sh
```

## 🔍 验证与审计

### 验证脚本

```bash
# 运行完整验证
./scripts/validate-l1-baseline.sh

# 运行 Conftest 策略验证
conftest test manifests/ --policy conftest-policies/
```

### 哈希验证

```bash
# 生成部署哈希
find . -name "*.yaml" -type f -exec cat {} \; | sha3sum -a 512
find . -name "*.yaml" -type f -exec cat {} \; | b3sum

# 验证哈希锁
diff hash.lock.yaml <(生成当前哈希)
```

## 🔄 回滚流程

### 自动回滚

```bash
./scripts/rollback-l1-baseline.sh
```

### 手动回滚顺序

1. **Compliance/Network**: 移除默认拒绝策略
2. **Resource**: 恢复资源配额
3. **Security/RBAC**: 回退策略版本
4. **Namespace**: 移除标签/注解

## 📊 监控与指标

### 关键监控指标

- **策略执行率**: Gatekeeper 约束违反次数
- **网络策略效果**: 被拒绝的连接数
- **资源使用**: 配额使用百分比
- **合规状态**: 命名空间标签合规率

### Prometheus 查询示例

```promql
# 命名空间命名合规率
sum(rate(gatekeeper_violations[5m])) by (constraint)
```

## 🛡️ 安全特性

### 网络分段

- **默认拒绝**: 所有 Pod 间通信默认拒绝
- **最小白名单**: 仅允许必要的出口流量
- **DNS 安全**: 仅允许到 kube-dns 的 UDP/53

### 命名规范

- **模式匹配**: `^(team|tenant|feature)-[a-z0-9-]+$`
- **长度限制**: 最大 63 字符
- **必需标签**: namespace.io/team, namespace.io/environment, namespace.io/lifecycle

### 资源治理

- **配额管理**: CPU、内存、存储配额
- **限制范围**: 默认资源限制
- **服务质量**: 保证关键工作负载资源

## 🔧 故障排除

### 常见问题

#### 1. 网络策略阻断关键服务

```bash
# 临时允许所有流量进行调试
kubectl delete networkpolicy default-deny-all -n intelligent-hyperautomation-baseline
```

#### 2. 命名策略阻止部署

```bash
# 检查违反详情
kubectl get constraints
kubectl describe constraint namespace-naming-policy
```

#### 3. 资源配额不足

```bash
# 检查当前使用量
kubectl describe resourcequota -n intelligent-hyperautomation-baseline
```

### 调试命令

```bash
# 检查所有策略状态
kubectl get constraints,networkpolicies,resourcequotas,limitranges -n intelligent-hyperautomation-baseline

# 查看 Gatekeeper 日志
kubectl logs -l control-plane=gatekeeper -n gatekeeper-system

# 验证命名空间标签
kubectl get namespaces --show-labels
```

## 📈 成功指标 (KPI)

### 技术指标

- ✅ **100% 命名空间合规**: 所有命名空间符合命名规范
- ✅ **0 策略绕过**: 无工作负载绕过宪法级基线
- ✅ **100% 网络策略覆盖**: 所有 Pod 受网络策略保护
- ✅ **资源配额执行**: 100% 资源请求受配额限制

### 业务指标

- ✅ **零安全事件**: 无因基线配置导致的安全事件
- ✅ **合规审计通过**: 通过内部和外部安全审计
- ✅ **部署成功率**: 99.9% 的应用部署成功率

## 🔄 GitOps 集成

### ArgoCD 配置

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: l1-constitutional-baseline
spec:
  project: default
  source:
    repoURL: https://github.com/your-org/platform-governance.git
    targetRevision: main
    path: deployment/k8s-l1-constitutional-baseline
  destination:
    server: https://kubernetes.default.svc
    namespace: intelligent-hyperautomation-baseline
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
```

### 同步波次配置

```yaml
# Wave -10: 基础权限
# Wave -5: 策略控制器
# Wave -3: 宪法级策略
# Wave -1: 网络策略
# Wave 0: 配置资源
# Wave 99: 验证和审计
```

## 📝 变更管理

### 基线变更流程

1. **提案**: 提交基线变更提案到治理委员会
2. **评审**: 安全、运维、架构团队联合评审
3. **测试**: 在预发布环境验证变更
4. **部署**: 分阶段滚动部署到生产
5. **验证**: 运行完整验证脚本
6. **审计**: 更新哈希锁和证据链

### 紧急变更

对于紧急安全修复，可使用快速通道：

```bash
# 1. 暂停策略执行
kubectl patch constraint namespace-naming-policy --type='merge' -p='{"spec":{"enforcementAction":"dryrun"}}'

# 2. 应用紧急修复
kubectl apply -f emergency-fix.yaml

# 3. 恢复策略执行
kubectl patch constraint namespace-naming-policy --type='merge' -p='{"spec":{"enforcementAction":"deny"}}'
```

## 📞 支持与维护

### 维护窗口

- **常规维护**: 每月第一个周末
- **紧急修复**: 24/7 按需处理
- **策略更新**: 每季度评审一次

### 联系信息

- **平台运维**: platform-ops@example.com
- **安全团队**: security@example.com
- **架构团队**: architecture@example.com

---

**版本**: v1.0.0  
**最后更新**: $(date +%Y-%m-%d)  
**维护者**: Platform Governance Team

# ArgoCD 钩子配置中心 - 知识库文档

## 📋 目录概述

**目录名称**: `argocd-hooks`  
**用途**: AI Architect Platform 的 ArgoCD 应用程序钩子配置，实现部署生命周期管理、自动回滚、健康检查和同步策略  
**价值定位**: GitOps 自动化部署和治理策略自动化实现  
**维护责任**: Platform Engineering Team、DevOps Team  
**集成对象**: Enterprise AI Governance Architecture (Architect)

---

## 🗂️ 目录结构

```
argocd-hooks/
├── README.md                              # ArgoCD钩子配置总览
├── sync-waves-config.yaml                 # 同步波次配置（160行）
├── post-sync-rollout-restart.yaml         # 同步后滚动重启钩子（136行）
├── advanced-rollout-strategies.yaml       # 高级滚动重启策略（251行）
└── KB.md                                  # 本知识库文档
```

**统计信息**:

- **总文件数**: 4个
- **总代码行数**: 547+ 行 YAML
- **钩子类型**: 3种 (PreSync、PostSync、SyncFail)
- **配置策略**: 4种 (Sync Waves、Health Check、Rollout、Rollback)

---

## 📄 文件详细说明

### 1. README.md

**位置**: `/home/user/ArchitectSparkPrototypeDev/argocd-hooks/README.md`  
**大小**: ~265 行  
**用途**: ArgoCD 钩子配置的完整参考文档

**主要内容**:

- 目录结构总览
- 核心钩子配置说明
- 部署生命周期说明
- 安全部署策略（蓝绿部署、金丝雀发布）
- 健康检查配置
- 自动修复机制
- 操作指南
- 监控告警配置
- 安全最佳实践
- 故障排除指南

**核心概念**:

```yaml
部署生命周期:
  预同步钩子 (PreSync):
    - 数据库迁移准备
    - 配置验证
    - 资源配额检查
    - 网络策略验证

  同步后钩子 (PostSync):
    - 服务健康检查
    - 滚动重启应用
    - 监控指标初始化
    - 告警规则更新

  同步失败钩子 (SyncFail):
    - 自动回滚机制
    - 故障诊断日志
    - 通知告警
    - 资源清理
```

**部署策略**:

#### 蓝绿部署

```yaml
blueGreen:
  activeService: ai-architect-active
  previewService: ai-architect-preview
  autoPromotionEnabled: false
  prePromotionAnalysis:
    templates:
      - templateName: smoke-tests
```

#### 金丝雀发布

```yaml
canary:
  steps:
    - setWeight: 20
      pause: { duration: 10m }
    - setWeight: 50
      pause: { duration: 10m }
    - setWeight: 100
```

---

### 2. sync-waves-config.yaml

**位置**: `/home/user/ArchitectSparkPrototypeDev/argocd-hooks/sync-waves-config.yaml`  
**大小**: ~161 行  
**用途**: ArgoCD 同步波次配置，控制部署顺序

**核心功能**:

```yaml
同步波次架构:
  Wave -10: 基础权限和ServiceAccount
    - 创建kyverno-controller服务账户
    - 建立基础RBAC

  Wave -5: 控制器安装
    - 部署kyverno命名空间
    - 部署Kyverno控制器 (2副本)

  Wave -3: 策略应用
    - 命名空间命名规范策略
    - 资源命名规范策略

  Wave -2: Gatekeeper约束
    - 必需治理标签约束
    - 资源验证规则

  Wave -1: 监控和审计配置
    - Prometheus规则配置
    - 策略违规告警

  Wave 0: 应用部署 (主要工作负载)
    - platform-api部署 (3副本)
    - 应用配置

  Wave 99: PostSync Hook
    - 策略变更处理
    - 工作负载重启
```

**波次设计意义**:

1. **负数波次 (波次前置)**:
   - 部署基础设施和控制器
   - 应用策略规则
   - 确保环境就绪

2. **零波次 (主工作负载)**:
   - 部署应用程序
   - 不依赖其他资源

3. **正数波次 (波次后置)**:
   - PostSync钩子
   - 清理和优化

**关键配置示例**:

```yaml
# Kyverno 控制器部署
apiVersion: apps/v1
kind: Deployment
metadata:
  name: kyverno
  namespace: kyverno
  annotations:
    argocd.argoproj.io/sync-wave: "-5"  # 第二阶段部署
spec:
  replicas: 2
  selector:
    matchLabels:
      app: kyverno
  template:
    metadata:
      labels:
        app: kyverno
    spec:
      serviceAccountName: kyverno-controller
      containers:
        - name: kyverno
          image: kyverno/kyverno:v1.10.0

# 命名空间命名规范策略
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: require-namespace-naming
  annotations:
    argocd.argoproj.io/sync-wave: "-3"  # 第三阶段部署
spec:
  validationFailureAction: Enforce
  background: true
  rules:
    - name: validate-namespace-naming
      validate:
        message: "Namespace name must follow pattern: ^(team|tenant|feature)-[a-z0-9-]+$"
        pattern:
          metadata:
            name: "^(team|tenant|feature)-[a-z0-9-]+$"

# 平台API部署
apiVersion: apps/v1
kind: Deployment
metadata:
  name: platform-api
  namespace: platform-prod
  annotations:
    argocd.argoproj.io/sync-wave: "0"  # 主工作负载
spec:
  replicas: 3
  selector:
    matchLabels:
      app: platform-api
  template:
    metadata:
      labels:
        app: platform-api
        app.kubernetes.io/managed-by: argocd
```

---

### 3. post-sync-rollout-restart.yaml

**位置**: `/home/user/ArchitectSparkPrototypeDev/argocd-hooks/post-sync-rollout-restart.yaml`  
**大小**: ~136 行  
**用途**: PostSync 钩子，同步后自动滚动重启工作负载

#### 核心功能说明

**目的**: 确保所有受影响的部署符合最新的治理策略

**执行时机**: 所有资源同步完成后 (argocd.argoproj.io/hook: PostSync)

**执行过程**:

1. **策略变更检测**

   ```bash
   检查是否有策略相关的文件变更
   POLICY_FILES_CHANGED=$(grep -E "(clusterpolicies|policies|kyverno|gatekeeper)" *.yaml)
   ```

2. **分命名空间处理**

   ```bash
   循环处理: dev → staging → prod
   按顺序重启各环境的部署
   ```

3. **滚动重启执行**

   ```bash
   kubectl rollout restart deployment -n {NAMESPACE} -l app.kubernetes.io/managed-by=argocd
   ```

4. **健康等待**
   ```bash
   kubectl rollout status {DEPLOYMENT} -n {NAMESPACE} --timeout=300s
   ```

#### Job 配置详解

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: post-governance-rollout-restart
  namespace: argocd
  annotations:
    argocd.argoproj.io/hook: PostSync # PostSync 钩子
    argocd.argoproj.io/hook-delete-policy: HookSucceeded # 成功后删除
    argocd.argoproj.io/sync-wave: '99' # 在所有资源之后执行
spec:
  backoffLimit: 2 # 最多重试2次
  activeDeadlineSeconds: 300 # 5分钟超时
  template:
    spec:
      serviceAccountName: argocd-hooks-sa
      containers:
        - name: kubectl
          image: bitnami/kubectl:1.28
          env:
            - name: TARGET_LABEL
              value: 'app.kubernetes.io/managed-by=argocd'
            - name: POLICY_CHANGE_THRESHOLD
              value: '1'
          command: ['/bin/bash', '-c']
          args:
            - |
              # 复杂的重启逻辑脚本
```

#### 关键环境变量

| 变量                        | 值                                    | 说明                     |
| --------------------------- | ------------------------------------- | ------------------------ |
| **TARGET_LABEL**            | `app.kubernetes.io/managed-by=argocd` | 筛选标签                 |
| **POLICY_CHANGE_THRESHOLD** | `1`                                   | 触发重启的最少策略变更数 |

#### RBAC 权限要求

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: argocd-rollout-role
rules:
  - apiGroups: ['apps']
    resources: ['deployments', 'statefulsets', 'daemonsets']
    verbs: ['get', 'list', 'patch', 'update']
  - apiGroups: ['']
    resources: ['namespaces', 'pods']
    verbs: ['get', 'list']
  - apiGroups: ['apps']
    resources: ['deployments/rollback']
    verbs: ['create']
  - apiGroups: ['apps']
    resources: ['deployments/status']
    verbs: ['get', 'watch']
```

---

### 4. advanced-rollout-strategies.yaml

**位置**: `/home/user/ArchitectSparkPrototypeDev/argocd-hooks/advanced-rollout-strategies.yaml`  
**大小**: ~251 行  
**用途**: 高级滚动重启策略，提供精细控制和风险降低机制

**包含的4个高级策略**:

#### 4.1 条件式重启配置 (Conditional Restart)

```yaml
条件式重启脚本:
  名称: 'conditional-restart.sh'
  用途: 基于Git变更检测决定是否需要重启

  检查内容: 1. 获取最近和前一个Git提交
    2. 检查策略文件变更 (clusterpolicies/、policies/、kyverno/、gatekeeper/)
    3. 检查控制器版本变更 (image、version标签)
    4. 累计变更数 > 0 时触发重启

  优点:
    - 避免不必要的重启
    - 降低业务中断风险
    - 精确控制
```

**脚本逻辑**:

```bash
POLICY_CHANGES=$(git diff --name-only PREVIOUS LATEST | grep -E "policies/")
CONTROLLER_CHANGES=$(git diff PREVIOUS LATEST -- kyverno/ | grep -E "image:|version:")
TOTAL_CHANGES=$((POLICY_CHANGES + CONTROLLER_CHANGES))

if [ "$TOTAL_CHANGES" -gt 0 ]; then
  exit 0  # 触发重启
else
  exit 1  # 跳过重启
fi
```

#### 4.2 分批重启策略 (Phased Rollout Restart)

```yaml
分批重启配置:
  目的: 降低生产环境风险

  环境分批:
    dev: 批次1  (25%)
    staging: 批次2  (50%)
    prod: 批次3  (100%)

  重启比例:
    第一批: 25% 部署
    第二批: 50% 部署 (累计)
    第三批: 100% 部署 (完成)

  批次间等待:
    dev → staging: 30秒
    staging → prod: 60秒
```

**关键算法**:

```bash
# 计算当前批次要重启的部署数量
TOTAL_DEPLOYMENTS=${#DEPLOYMENTS[@]}
BATCH_SIZE=$(echo "scale=0; ($TOTAL_DEPLOYMENTS * ${percentage%\%}) / 100" | bc)

# 随机选择要重启的部署
SELECTED_DEPLOYMENTS=($(printf '%s\n' "${DEPLOYMENTS[@]}" | shuf | head -n $BATCH_SIZE))
```

**优点**:

- 风险递进式释放
- 允许早期发现问题
- 自动化批次控制
- 支持部分失败回滚

#### 4.3 健康检查和回滚配置 (Health Check & Rollback)

```yaml
健康检查脚本:
  名称: 'health-validation.sh'
  用途: 重启后验证服务健康状态

  检查服务:
    - platform-api: /health
    - user-service: /actuator/health
    - payment-service: /api/health

  检查逻辑: 1. 获取服务端点 (LoadBalancer IP/Hostname)
    2. 发送HTTP请求到健康检查端点
    3. 验证响应状态
    4. 如果所有服务健康 → 成功
    5. 如果有服务不健康 → 失败并建议回滚

  告警行为:
    - 所有健康 ✅ → exit 0 (继续)
    - 部分失败 ❌ → exit 1 (人工干预)
```

**脚本框架**:

```bash
declare -A HEALTH_ENDPOINTS=(
  ["platform-api"]="/health"
  ["user-service"]="/actuator/health"
  ["payment-service"]="/api/health"
)

for service in "${!HEALTH_ENDPOINTS[@]}"; do
  endpoint=${HEALTH_ENDPOINTS[$service]}
  if curl -f -s "http://$SERVICE_URL$endpoint" &>/dev/null; then
    echo "✅ $service 健康检查通过"
  else
    echo "❌ $service 健康检查失败"
    ALL_HEALTHY=false
  fi
done
```

#### 4.4 自动回滚机制 (Auto Rollback)

```yaml
自动回滚监控:
  名称: "auto-rollback-on-failure"
  用途: 持续监控系统健康，故障时自动回滚

  监控参数:
    持续时间: 600秒 (10分钟)
    检查间隔: 30秒

  回滚条件:
    - 系统健康检查失败
    - 自动触发 kubectl rollout undo
    - 等待系统稳定 (60秒)

  通知机制:
    - 发送回滚通知 (支持Slack、邮件集成)
    - 记录回滚原因
    - 审计日志记录

  监控周期:
    第一次检查: T+0s
    第二次检查: T+30s
    ...
    最后检查: T+570s
```

**监控逻辑**:

```bash
MONITOR_DURATION=600
CHECK_INTERVAL=30

for ((i=0; i<MONITOR_DURATION/CHECK_INTERVAL; i++)); do
  if /health-check-config/health-validation.sh; then
    echo "✅ 系统健康，继续运行..."
  else
    echo "🚨 检测到系统不健康，触发自动回滚..."
    kubectl rollout undo deployment --all --all-namespaces
    exit 1
  fi
  sleep $CHECK_INTERVAL
done
```

---

## 🔄 部署生命周期流程

```
Git Push
  ↓
ArgoCD Detect Change
  ↓
PreSync Hooks (波次 -10 到 -1)
  ├─ Wave -10: 创建服务账户和RBAC
  ├─ Wave -5:  安装控制器
  ├─ Wave -3:  应用策略
  ├─ Wave -2:  设置约束
  └─ Wave -1:  配置监控
  ↓
Sync (波次 0)
  └─ 部署应用程序
  ↓
PostSync Hooks (波次 99)
  ├─ 条件式检查策略变更
  ├─ 分批滚动重启
  ├─ 健康检查验证
  └─ 自动回滚 (如需要)
  ↓
Success / Failure
```

---

## 🛡️ 安全最佳实践

### 1. 权限最小化

```yaml
# 仅授予必需权限
- apiGroups: ['apps']
  resources: ['deployments']
  verbs: ['get', 'list', 'patch', 'update']
```

### 2. 网络策略

```yaml
# 限制钩子的网络访问
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: argocd-hook-network
spec:
  podSelector:
    matchLabels:
      app: argocd-hook
  policyTypes:
    - Ingress
    - Egress
```

### 3. 审计和日志

- 所有钩子执行记录在审计日志
- 策略变更完整追踪
- 回滚操作记录

### 4. 超时和资源限制

```yaml
activeDeadlineSeconds: 300 # 5分钟超时
backoffLimit: 2 # 最多重试2次
```

---

## 🔍 监控和告警

### 关键指标

| 指标               | 说明                 | 告警阈值 |
| ------------------ | -------------------- | -------- |
| **Hook执行成功率** | 钩子成功执行的比率   | < 95%    |
| **Hook执行延迟**   | 从触发到完成的时间   | > 5分钟  |
| **重启部署数**     | 每次同步重启的部署数 | 异常偏离 |
| **回滚频率**       | 自动回滚触发次数     | > 1/天   |
| **策略违规数**     | 检测到的策略违规     | > 0      |

### Prometheus告警规则

```yaml
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: argocd-hooks
spec:
  groups:
    - name: argocd-hooks
      rules:
        - alert: HookExecutionFailed
          expr: argocd_app_sync_phase{phase="Failed"} > 0
          for: 5m
          annotations:
            summary: 'ArgoCD 钩子执行失败'
```

---

## 🚀 操作指南

### 手动操作

```bash
# 同步应用程序
argocd app sync ai-architect-platform

# 查看同步状态
argocd app get ai-architect-platform

# 手动触发回滚
argocd app rollback ai-architect-platform --id <sync-id>

# 查看钩子执行日志
kubectl logs job/post-sync-rollout-restart

# 检查钩子状态
argocd app resources ai-architect-platform
```

### 故障排除

| 问题             | 调查步骤          | 解决方案                 |
| ---------------- | ----------------- | ------------------------ |
| **钩子执行失败** | 检查Job日志、权限 | 验证RBAC、检查资源额度   |
| **重启未完成**   | 检查部署状态      | 增加超时时间、检查副本数 |
| **健康检查失败** | 验证端点可达性    | 检查服务配置、网络策略   |
| **自动回滚触发** | 查看健康检查日志  | 分析部署问题、回滚修复   |

---

## 📊 配置检查清单

### 部署前验证

- [ ] Kyverno 控制器正确部署
- [ ] RBAC 角色和绑定创建
- [ ] ServiceAccount 权限配置
- [ ] 策略规则语法正确
- [ ] 约束定义有效

### 运行时验证

- [ ] 同步成功完成
- [ ] PostSync 钩子成功执行
- [ ] 所有部署健康状态良好
- [ ] 策略违规告警正常
- [ ] 监控指标可用

### 持续监控

- [ ] 钩子执行成功率 > 95%
- [ ] 没有频繁的自动回滚
- [ ] 部署延迟在SLO范围内
- [ ] 告警规则有效

---

## 🔗 相关依赖

### 必需组件

- **ArgoCD 2.6+**: 应用部署控制
- **Kubernetes 1.24+**: 容器编排
- **Kyverno 1.10+**: 策略引擎
- **Gatekeeper 3.13+**: 约束验证

### 集成系统

- **Architect 治理系统**: 治理策略协调
- **CI/CD Pipeline**: 自动化流水线
- **Monitoring Stack**: Prometheus + Grafana
- **Notification System**: Slack、邮件、PagerDuty

---

## 📈 性能优化建议

### 1. 优化波次划分

- 减少不必要的波次
- 合并相关资源
- 并行化独立操作

### 2. 健康检查优化

- 缩短检查间隔 (若系统稳定)
- 增加并行检查
- 使用更快的健康检查端点

### 3. 超时调整

- 根据实际部署时间调整
- 为大规模部署增加时间
- 监控超时频率

---

## 💡 最佳实践

### 1. 钩子设计

- ✅ 保持钩子简洁和幂等
- ✅ 实现适当的错误处理
- ✅ 避免长时间运行
- ✅ 记录详细的执行日志

### 2. 部署策略

- ✅ 使用渐进式发布 (蓝绿/金丝雀)
- ✅ 实现自动回滚机制
- ✅ 监控关键业务指标
- ✅ 建立部署检查清单

### 3. 风险管理

- ✅ 分批部署降低风险
- ✅ 及时回滚失败部署
- ✅ 定期演练灾难恢复
- ✅ 保持备份和文档

---

## 📞 支持与联系

**知识库所有者**: Platform Engineering Team  
**最后更新时间**: 2025-11-03  
**更新频率**: 月度更新

**问题反馈渠道**:

- 部署问题: deployment@ai-architect-platform.com
- 配置问题: config-support@ai-architect-platform.com
- 紧急问题: emergency@ai-architect-platform.com

---

## 📚 相关文档链接

- **ArgoCD 官方文档**: https://argo-cd.readthedocs.io/
- **Kyverno 官方文档**: https://kyverno.io/docs/
- **Kubernetes 官方文档**: https://kubernetes.io/docs/

---

**本知识库是 ArgoCD 钩子配置的完整参考指南，涵盖了从基础配置到高级策略的全套内容。**

> 通过 ArgoCD 钩子实现 GitOps 最佳实践，确保可靠、安全的自动化部署。

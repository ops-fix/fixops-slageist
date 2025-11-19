# ArgoCD 钩子配置中心

## 🎯 概述

本目录包含 AI Architect Platform 的 ArgoCD 应用程序钩子配置，实现部署生命周期管理、自动回滚、健康检查和同步策略。

## 📁 目录结构

```
argocd-hooks/
├── sync-waves-config.yaml      # 同步波次配置
├── post-sync-rollout-restart.yaml # 同步后滚动重启
├── advanced-rollout-strategies.yaml # 高级发布策略
└── README.md                   # 本文档
```

## 🔧 核心钩子配置

### 同步波次配置 (sync-waves-config.yaml)

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: ai-architect-platform
spec:
  syncPolicy:
    syncOptions:
      - CreateNamespace=true
      - ApplyOutOfSyncOnly=true
    automated:
      selfHeal: true
      prune: true
```

### 同步后滚动重启 (post-sync-rollout-restart.yaml)

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: post-sync-rollout-restart
  annotations:
    argocd.argoproj.io/hook: PostSync
    argocd.argoproj.io/hook-delete-policy: HookSucceeded
spec:
  template:
    spec:
      containers:
        - name: rollout-restart
          image: kubectl:latest
          command: ['kubectl', 'rollout', 'restart', 'deployment/ai-architect-platform']
      restartPolicy: Never
```

## 🚀 部署生命周期

### 同步前钩子 (PreSync)

- 数据库迁移准备
- 配置验证
- 资源配额检查
- 网络策略验证

### 同步后钩子 (PostSync)

- 服务健康检查
- 滚动重启应用
- 监控指标初始化
- 告警规则更新

### 同步失败钩子 (SyncFail)

- 自动回滚机制
- 故障诊断日志
- 通知告警
- 资源清理

## 🔒 安全部署策略

### 蓝绿部署

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
spec:
  strategy:
    blueGreen:
      activeService: ai-architect-active
      previewService: ai-architect-preview
      autoPromotionEnabled: false
      prePromotionAnalysis:
        templates:
          - templateName: smoke-tests
```

### 金丝雀发布

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
spec:
  strategy:
    canary:
      steps:
        - setWeight: 20
        - pause: { duration: 10m }
        - setWeight: 50
        - pause: { duration: 10m }
        - setWeight: 100
```

## 📊 健康检查配置

### 应用健康检查

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
spec:
  syncPolicy:
    automated:
      selfHeal: true
    retry:
      limit: 5
      backoff:
        duration: 5s
        factor: 2
        maxDuration: 3m
```

### 资源健康状态

```yaml
# 部署健康检查
apiVersion: apps/v1
kind: Deployment
spec:
  minReadySeconds: 30
  progressDeadlineSeconds: 600
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
```

## 🔄 自动修复机制

### 配置漂移检测

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  annotations:
    argocd.argoproj.io/compare-options: IgnoreExtraneous
spec:
  syncPolicy:
    syncOptions:
      - RespectIgnoreDifferences=true
```

### 自我修复策略

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: self-healing-check
spec:
  schedule: '*/5 * * * *'
  jobTemplate:
    spec:
      template:
        spec:
          containers:
            - name: self-healing
              image: ai-architect/self-healing:latest
              command: ['/bin/sh', '-c', 'check-and-repair']
```

## 🛠️ 操作指南

### 手动同步操作

```bash
# 同步应用程序
argocd app sync ai-architect-platform

# 查看同步状态
argocd app get ai-architect-platform

# 手动触发回滚
argocd app rollback ai-architect-platform --id <sync-id>
```

### 钩子调试

```bash
# 查看钩子执行日志
kubectl logs job/post-sync-rollout-restart

# 检查钩子状态
argocd app resources ai-architect-platform
```

## 📈 监控和告警

### 部署指标

- 同步成功率
- 部署持续时间
- 资源健康状态
- 钩子执行状态

### 告警规则

```yaml
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
spec:
  groups:
    - name: argocd-hooks
      rules:
        - alert: HookExecutionFailed
          expr: argocd_app_sync_phase{phase="Failed"} > 0
          for: 5m
```

## 🔒 安全最佳实践

### 权限控制

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: argocd-hook-executor
rules:
  - apiGroups: ['']
    resources: ['pods', 'services', 'configmaps']
    verbs: ['get', 'list', 'watch', 'create', 'update', 'patch']
```

### 网络策略

```yaml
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

## 🌟 最佳实践

### 钩子设计原则

- 保持钩子简洁和幂等
- 实现适当的超时机制
- 包含完整的错误处理
- 避免长时间运行的钩子

### 部署策略优化

- 使用渐进式发布策略
- 实现自动回滚机制
- 监控关键业务指标
- 建立部署检查清单

## 📞 支持

如有 ArgoCD 钩子相关问题，请联系：

- **部署问题**: deployment@ai-architect-platform.com
- **配置问题**: config-support@ai-architect-platform.com
- **紧急问题**: emergency@ai-architect-platform.com

---

_最后更新: 2025年10月_

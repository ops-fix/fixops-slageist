# GitOps 配置管理中心

## 🎯 概述

本目录包含 AI Architect Platform 的完整 GitOps 配置，通过声明式配置和自动化同步，实现基础设施和应用的持续部署与治理。

## 📁 目录结构

```
gitops/
├── argocd/                         # ArgoCD 配置
│   ├── app.yaml                   # 应用定义
│   └── project.yaml              # 项目配置
├── flux/                          # Flux CD 配置
│   └── kustomization.yaml        # Kustomize 配置
├── environments/                  # 环境配置
│   ├── development/
│   ├── staging/
│   └── production/
├── applications/                  # 应用配置
│   ├── ai-architect-platform/
│   ├── monitoring-stack/
│   └── security-tools/
└── README.md                     # 本文档
```

## 🔧 核心配置

### ArgoCD 应用配置

```yaml
# gitops/argocd/app.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: ai-architect-platform
  namespace: argocd
  labels:
    app: ai-architect-platform
    environment: production
    team: platform
spec:
  project: ai-architect
  source:
    repoURL: https://github.com/ai-architect-platform/core.git
    targetRevision: main
    path: gitops/environments/production
    helm:
      valueFiles:
        - values.yaml
      parameters:
        - name: image.tag
          value: v2.0.0
  destination:
    server: https://kubernetes.default.svc
    namespace: ai-architect
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
      - ApplyOutOfSyncOnly=true
    retry:
      limit: 5
      backoff:
        duration: 5s
        factor: 2
        maxDuration: 3m
```

### ArgoCD 项目配置

```yaml
# gitops/argocd/project.yaml
apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: ai-architect
  namespace: argocd
  labels:
    project: ai-architect-platform
spec:
  description: AI Architect Platform 项目
  sourceRepos:
    - 'https://github.com/ai-architect-platform/core.git'
    - 'https://github.com/ai-architect-platform/config.git'
  destinations:
    - namespace: ai-architect
      server: https://kubernetes.default.svc
    - namespace: monitoring
      server: https://kubernetes.default.svc
    - namespace: security
      server: https://kubernetes.default.svc
  clusterResourceWhitelist:
    - group: ''
      kind: Namespace
    - group: 'apps'
      kind: Deployment
    - group: 'networking.k8s.io'
      kind: Ingress
  roles:
    - name: admin
      description: 项目管理员
      policies:
        - p, proj:ai-architect:admin, applications, get, ai-architect/*, allow
        - p, proj:ai-architect:admin, applications, create, ai-architect/*, allow
        - p, proj:ai-architect:admin, applications, update, ai-architect/*, allow
        - p, proj:ai-architect:admin, applications, delete, ai-architect/*, allow
        - p, proj:ai-architect:admin, applications, sync, ai-architect/*, allow
    - name: developer
      description: 开发人员
      policies:
        - p, proj:ai-architect:developer, applications, get, ai-architect/*, allow
        - p, proj:ai-architect:developer, applications, sync, ai-architect/*, allow
```

## 🚀 环境配置

### 开发环境

```yaml
# gitops/environments/development/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: ai-architect-dev
resources:
  - ../../base
  - ./overlays
configMapGenerator:
  - name: ai-architect-config
    behavior: merge
    literals:
      - ENVIRONMENT=development
      - LOG_LEVEL=debug
      - FEATURE_FLAGS=all
patchesStrategicMerge:
  - deployment-patch.yaml
images:
  - name: ai-architect/platform
    newTag: latest
```

### 生产环境

```yaml
# gitops/environments/production/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: ai-architect
resources:
  - ../../base
  - ./overlays
configMapGenerator:
  - name: ai-architect-config
    behavior: merge
    literals:
      - ENVIRONMENT=production
      - LOG_LEVEL=info
      - FEATURE_FLAGS=stable
patchesStrategicMerge:
  - deployment-patch.yaml
  - hpa-patch.yaml
  - pdb-patch.yaml
images:
  - name: ai-architect/platform
    newTag: v2.0.0
```

## 🔒 安全配置

### 网络策略

```yaml
# gitops/base/network-policy.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: ai-architect-platform
  namespace: ai-architect
spec:
  podSelector:
    matchLabels:
      app: ai-architect-platform
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              name: monitoring
      ports:
        - protocol: TCP
          port: 9090
    - from:
        - namespaceSelector:
            matchLabels:
              name: security
      ports:
        - protocol: TCP
          port: 8080
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              name: database
      ports:
        - protocol: TCP
          port: 5432
```

### RBAC 配置

```yaml
# gitops/base/rbac.yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: ai-architect-role
  namespace: ai-architect
rules:
  - apiGroups: ['']
    resources: ['pods', 'services', 'configmaps', 'secrets']
    verbs: ['get', 'list', 'watch']
  - apiGroups: ['apps']
    resources: ['deployments', 'replicasets']
    verbs: ['get', 'list', 'watch']
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: ai-architect-binding
  namespace: ai-architect
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: ai-architect-role
subjects:
  - kind: ServiceAccount
    name: ai-architect-sa
    namespace: ai-architect
```

## 📊 监控配置

### ServiceMonitor 配置

```yaml
# gitops/base/servicemonitor.yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: ai-architect-platform
  namespace: monitoring
  labels:
    app: ai-architect-platform
spec:
  selector:
    matchLabels:
      app: ai-architect-platform
  endpoints:
    - port: metrics
      interval: 30s
      path: /metrics
      scheme: http
      relabelings:
        - sourceLabels: [__meta_kubernetes_pod_name]
          targetLabel: pod
        - sourceLabels: [__meta_kubernetes_namespace]
          targetLabel: namespace
```

### 告警规则

```yaml
# gitops/base/alerts.yaml
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: ai-architect-alerts
  namespace: monitoring
  labels:
    app: ai-architect-platform
spec:
  groups:
    - name: ai-architect-platform
      rules:
        - alert: HighErrorRate
          expr: |
            rate(http_requests_total{status=~"5.."}[5m]) / 
            rate(http_requests_total[5m]) > 0.05
          for: 2m
          labels:
            severity: critical
            team: platform
          annotations:
            summary: '高错误率检测'
            description: '错误率超过 5%，当前值为 {{ $value }}'

        - alert: HighResponseTime
          expr: |
            histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 1
          for: 5m
          labels:
            severity: warning
            team: platform
          annotations:
            summary: '高响应时间检测'
            description: '95% 分位响应时间超过 1 秒，当前值为 {{ $value }}'
```

## 🔄 自动化工作流

### GitHub Actions 集成

```yaml
# .github/workflows/gitops-sync.yaml
name: GitOps Sync
on:
  push:
    branches: [main]
    paths:
      - 'gitops/**'
      - 'manifests/**'

jobs:
  sync-argocd:
    name: Sync ArgoCD Applications
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup ArgoCD CLI
        uses: argoproj/actions/argocd-login@v1
        with:
          argocd-server: ${{ secrets.ARGOCD_SERVER }}
          argocd-username: ${{ secrets.ARGOCD_USERNAME }}
          argocd-password: ${{ secrets.ARGOCD_PASSWORD }}

      - name: Sync Applications
        run: |
          argocd app sync ai-architect-platform
          argocd app wait ai-architect-platform --health
          argocd app sync monitoring-stack
          argocd app wait monitoring-stack --health

      - name: Notify Slack
        uses: 8398a7/action-slack@v3
        with:
          status: ${{ job.status }}
          text: GitOps 同步完成
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK_URL }}
```

### 自动回滚配置

```yaml
# gitops/base/rollback-policy.yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: ai-architect-platform
  namespace: ai-architect
spec:
  replicas: 3
  strategy:
    canary:
      steps:
        - setWeight: 20
        - pause: { duration: 10m }
        - setWeight: 50
        - pause: { duration: 10m }
        - setWeight: 100
      analysis:
        templates:
          - templateName: success-rate
        startingStep: 2
        args:
          - name: service-name
            value: ai-architect-platform
  selector:
    matchLabels:
      app: ai-architect-platform
  template:
    metadata:
      labels:
        app: ai-architect-platform
    spec:
      containers:
        - name: ai-architect
          image: ai-architect/platform:v2.0.0
          ports:
            - containerPort: 8080
```

## 🌍 多集群配置

### 集群配置

```yaml
# gitops/clusters/production/cluster-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: cluster-config
  namespace: argocd
data:
  cluster.name: production-cluster
  cluster.region: us-west-2
  cluster.environment: production
  cluster.criticality: high
```

### 应用集配置

```yaml
# gitops/applicationsets/platform-apps.yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: platform-apps
  namespace: argocd
spec:
  generators:
    - clusters:
        selector:
          matchLabels:
            type: production
  template:
    metadata:
      name: '{{name}}-platform'
    spec:
      project: ai-architect
      source:
        repoURL: https://github.com/ai-architect-platform/core.git
        targetRevision: main
        path: gitops/environments/production
      destination:
        server: '{{server}}'
        namespace: ai-architect
      syncPolicy:
        automated:
          prune: true
          selfHeal: true
```

## 🛡️ 安全治理

### 策略验证

```yaml
# gitops/policies/security-policy.yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: require-labels
spec:
  validationFailureAction: enforce
  background: true
  rules:
    - name: require-labels
      match:
        resources:
          kinds:
            - Pod
      validate:
        message: '所有 Pod 必须包含 app 和 version 标签'
        pattern:
          metadata:
            labels:
              app: '?*'
              version: '?*'

    - name: require-resource-limits
      match:
        resources:
          kinds:
            - Pod
      validate:
        message: '所有容器必须设置资源限制'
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

### 合规检查

```yaml
# gitops/policies/compliance-policy.yaml
apiVersion: gatekeeper.sh/v1beta1
kind: ConstraintTemplate
metadata:
  name: k8srequiredlabels
spec:
  crd:
    spec:
      names:
        kind: K8sRequiredLabels
      validation:
        openAPIV3Schema:
          type: object
          properties:
            labels:
              type: array
              items:
                type: string
  targets:
    - target: admission.k8s.gatekeeper.sh
      rego: |
        package k8srequiredlabels

        violation[{"msg": msg}] {
            required := input.parameters.labels
            provided := input.review.object.metadata.labels
            missing := required - provided
            count(missing) > 0
            msg := sprintf("必须包含标签: %v", [missing])
        }
```

## 📈 监控和报告

### GitOps 指标

```yaml
# gitops/monitoring/gitops-metrics.yaml
apiVersion: v1
kind: Service
metadata:
  name: argocd-metrics
  namespace: argocd
  annotations:
    prometheus.io/scrape: 'true'
    prometheus.io/port: '8082'
spec:
  ports:
    - name: metrics
      port: 8082
      targetPort: 8082
  selector:
    app.kubernetes.io/name: argocd-metrics
```

### 健康检查

```bash
# GitOps 健康检查脚本
#!/bin/bash

# 检查 ArgoCD 应用状态
check_application_health() {
    local app_name=$1
    local status=$(argocd app get $app_name -o json | jq -r '.status.health.status')
    local sync_status=$(argocd app get $app_name -o json | jq -r '.status.sync.status')

    if [ "$status" != "Healthy" ] || [ "$sync_status" != "Synced" ]; then
        echo "应用 $app_name 状态异常: Health=$status, Sync=$sync_status"
        return 1
    fi
    echo "应用 $app_name 状态正常"
    return 0
}

# 检查所有关键应用
check_application_health "ai-architect-platform"
check_application_health "monitoring-stack"
check_application_health "security-tools"
```

## 🌟 最佳实践

### GitOps 工作流

1. **声明式配置**: 所有配置通过 Git 管理
2. **自动化同步**: 自动检测和同步配置变更
3. **环境隔离**: 不同环境使用独立配置
4. **回滚能力**: 支持快速回滚到任意版本
5. **审计跟踪**: 完整的变更历史记录

### 安全最佳实践

```yaml
security:
  git-verification: true
  signed-commits: true
  branch-protection: true
  access-control: true
  secret-management: true
```

## 📞 支持

如有 GitOps 相关问题，请联系：

- **配置问题**: gitops-config@ai-architect-platform.com
- **部署问题**: gitops-deploy@ai-architect-platform.com
- **安全合规**: gitops-security@ai-architect-platform.com

---

_最后更新: 2025年10月_

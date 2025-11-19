# Kubernetes 清单管理中心

## 🎯 概述

本目录包含 AI Architect Platform 的所有 Kubernetes 清单文件，提供标准化的资源定义、配置模板和部署规范。

## 📁 目录结构

```
manifests/
├── examples/                         # 示例配置
│   ├── compliant.yaml               # 合规示例
│   ├── noncompliant.yaml            # 不合规示例
│   ├── service-externalname-ok.yaml # 合法 ExternalName 服务
│   ├── service-externalname-bad.yaml # 非法 ExternalName 服务
│   └── service-externalname-exception.yaml # 例外配置
├── base/                            # 基础资源定义
│   ├── namespace.yaml               # 命名空间定义
│   ├── service.yaml                 # 服务定义
│   ├── deployment.yaml              # 部署定义
│   └── configmap.yaml               # 配置映射
├── overlays/                        # 环境覆盖配置
│   ├── development/
│   ├── staging/
│   └── production/
└── README.md                       # 本文档
```

## 🔧 核心清单配置

### 命名空间定义

```yaml
# manifests/base/namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: ai-architect-platform
  labels:
    app: ai-architect-platform
    environment: production
    managed-by: gitops
  annotations:
    description: 'AI Architect Platform Main Namespace'
    owner: 'platform-team@ai-architect-platform.com'
```

### 部署配置

```yaml
# manifests/base/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ai-architect-platform
  namespace: ai-architect-platform
  labels:
    app: ai-architect-platform
    version: v2.0.0
spec:
  replicas: 3
  selector:
    matchLabels:
      app: ai-architect-platform
  template:
    metadata:
      labels:
        app: ai-architect-platform
        version: v2.0.0
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        fsGroup: 2000
      containers:
        - name: ai-architect
          image: ai-architect/platform:v2.0.0
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop:
                - ALL
          ports:
            - containerPort: 8080
              protocol: TCP
          livenessProbe:
            httpGet:
              path: /health
              port: 8080
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /ready
              port: 8080
            initialDelaySeconds: 5
            periodSeconds: 5
          resources:
            requests:
              memory: '256Mi'
              cpu: '250m'
            limits:
              memory: '512Mi'
              cpu: '500m'
          env:
            - name: ENVIRONMENT
              valueFrom:
                fieldRef:
                  fieldPath: metadata.namespace
```

### 服务配置

```yaml
# manifests/base/service.yaml
apiVersion: v1
kind: Service
metadata:
  name: ai-architect-platform
  namespace: ai-architect-platform
  labels:
    app: ai-architect-platform
spec:
  type: ClusterIP
  selector:
    app: ai-architect-platform
  ports:
    - port: 80
      targetPort: 8080
      protocol: TCP
      name: http
    - port: 443
      targetPort: 8443
      protocol: TCP
      name: https
```

## 🚀 环境特定配置

### 开发环境覆盖

```yaml
# manifests/overlays/development/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: ai-architect-dev
resources:
  - ../../base
patchesStrategicMerge:
  - deployment-patch.yaml
  - resource-patch.yaml
configMapGenerator:
  - name: ai-architect-config
    behavior: merge
    literals:
      - LOG_LEVEL=debug
      - FEATURE_FLAGS=all
images:
  - name: ai-architect/platform
    newTag: latest
```

### 生产环境覆盖

```yaml
# manifests/overlays/production/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: ai-architect-platform
resources:
  - ../../base
patchesStrategicMerge:
  - hpa-patch.yaml
  - pdb-patch.yaml
  - resource-patch.yaml
configMapGenerator:
  - name: ai-architect-config
    behavior: merge
    literals:
      - LOG_LEVEL=info
      - FEATURE_FLAGS=stable
images:
  - name: ai-architect/platform
    newTag: v2.0.0
```

## 🔒 安全配置

### 网络策略

```yaml
# manifests/base/network-policy.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: ai-architect-platform
  namespace: ai-architect-platform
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
          port: 8080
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

### Pod 安全策略

```yaml
# manifests/base/pod-security.yaml
apiVersion: policy/v1beta1
kind: PodSecurityPolicy
metadata:
  name: ai-architect-platform
spec:
  privileged: false
  allowPrivilegeEscalation: false
  requiredDropCapabilities:
    - ALL
  volumes:
    - 'configMap'
    - 'emptyDir'
    - 'projected'
    - 'secret'
    - 'downwardAPI'
    - 'persistentVolumeClaim'
  hostNetwork: false
  hostIPC: false
  hostPID: false
  runAsUser:
    rule: 'MustRunAsNonRoot'
  seLinux:
    rule: 'RunAsAny'
  fsGroup:
    rule: 'RunAsAny'
  supplementalGroups:
    rule: 'RunAsAny'
```

## 📊 监控和可观测性

### ServiceMonitor 配置

```yaml
# manifests/base/servicemonitor.yaml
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
    - port: http
      interval: 30s
      path: /metrics
      scheme: http
      relabelings:
        - sourceLabels: [__meta_kubernetes_pod_name]
          targetLabel: pod
        - sourceLabels: [__meta_kubernetes_namespace]
          targetLabel: namespace
```

### 水平 Pod 自动扩缩

```yaml
# manifests/overlays/production/hpa-patch.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: ai-architect-platform
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: ai-architect-platform
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
```

## 🔄 配置管理

### ConfigMap 配置

```yaml
# manifests/base/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: ai-architect-config
  namespace: ai-architect-platform
data:
  application.yaml: |
    server:
      port: 8080
    logging:
      level:
        com.aiarchitect: INFO
    security:
      enabled: true
      cors:
        allowed-origins: "*"
    database:
      url: jdbc:postgresql://postgres:5432/aiarchitect
      username: ${DB_USERNAME}
      password: ${DB_PASSWORD}

  logback.xml: |
    <?xml version="1.0" encoding="UTF-8"?>
    <configuration>
      <appender name="STDOUT" class="ch.qos.logback.core.ConsoleAppender">
        <encoder>
          <pattern>%d{yyyy-MM-dd HH:mm:ss} - %logger{36} - %msg%n</pattern>
        </encoder>
      </appender>
      <root level="info">
        <appender-ref ref="STDOUT" />
      </root>
    </configuration>
```

### Secret 配置

```yaml
# manifests/base/secret.yaml
apiVersion: v1
kind: Secret
metadata:
  name: ai-architect-secrets
  namespace: ai-architect-platform
type: Opaque
data:
  database-password: <base64-encoded-password>
  api-key: <base64-encoded-api-key>
  jwt-secret: <base64-encoded-jwt-secret>
```

## 🛠️ 部署和验证

### 部署脚本

```bash
#!/bin/bash
# manifests/deploy.sh

set -e

ENVIRONMENT=${1:-development}
NAMESPACE="ai-architect-${ENVIRONMENT}"

echo "Deploying to ${ENVIRONMENT} environment..."

# 验证 Kubernetes 配置
kubectl apply -k manifests/overlays/${ENVIRONMENT} --dry-run=client

# 部署应用
kubectl apply -k manifests/overlays/${ENVIRONMENT}

# 等待部署完成
kubectl rollout status deployment/ai-architect-platform -n ${NAMESPACE} --timeout=300s

# 验证服务
kubectl get svc ai-architect-platform -n ${NAMESPACE}

echo "Deployment completed successfully!"
```

### 验证脚本

```bash
#!/bin/bash
# manifests/validate.sh

set -e

echo "Validating Kubernetes manifests..."

# 验证 YAML 语法
for file in manifests/**/*.yaml; do
    echo "Validating $file"
    kubectl apply -f "$file" --dry-run=client --validate=true
done

# 验证 Kustomize 配置
for overlay in manifests/overlays/*; do
    echo "Validating overlay: $(basename $overlay)"
    kubectl kustomize "$overlay" | kubectl apply --dry-run=client -f -
done

echo "All manifests validated successfully!"
```

## 🌟 最佳实践

### 清单设计原则

1. **声明式配置**: 所有配置通过声明式 YAML 定义
2. **环境隔离**: 不同环境使用独立的覆盖配置
3. **安全默认值**: 默认启用安全配置
4. **资源限制**: 所有容器设置资源限制
5. **健康检查**: 实现完整的健康检查机制

### 命名规范

```yaml
naming-standards:
  resources:
    deployment: '<app-name>-deployment'
    service: '<app-name>-service'
    configmap: '<app-name>-config'
    secret: '<app-name>-secrets'
    ingress: '<app-name>-ingress'
  labels:
    app: '<app-name>'
    version: '<semantic-version>'
    environment: '<env>'
    managed-by: 'gitops'
```

## 📞 支持

如有 Kubernetes 清单相关问题，请联系：

- **配置问题**: manifests-config@ai-architect-platform.com
- **部署问题**: manifests-deploy@ai-architect-platform.com
- **安全合规**: manifests-security@ai-architect-platform.com

---

_最后更新: 2025年10月_

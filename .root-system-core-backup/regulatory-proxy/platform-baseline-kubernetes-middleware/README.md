# L1-Platform (平台層)

## 概述

提供應用運行平台和中間件服務。

## 職責

- Kubernetes 集群管理
- API 網關
- 服務網格
- 可觀測性基礎設施
- 密鑰管理
- CI/CD 平台
- 數據平台

## 子目錄

### kubernetes-platform/

- K8s 集群配置
- Namespace 管理
- Resource Quotas
- Network Policies

### api-gateway/

- Kong/Nginx/Envoy 配置
- 路由規則
- 限流和鑑權

### service-mesh/

- Istio/Linkerd 配置
- 流量管理
- 安全策略

### observability/

- Prometheus監控
- Grafana儀表板
- Jaeger 追蹤
- ELK 日誌

### secrets-management/

- Vault 配置
- 密鑰輪換策略
- 加密後端

### cicd-pipeline/

- Jenkins/GitLab CI
- ArgoCD
- Tekton Pipelines

### data-platform/

- Kafka 消息總線
- Redis 緩存
- 數據流處理

## 依賴關係

- **依賴**: L0-Foundation
- **被依賴**: L2-Services

## 部署指南

```bash
# 部署 Kubernetes 平台
cd kubernetes-platform/
kubectl apply -f manifests/

# 配置服務網格
cd service-mesh/
istioctl install -f config.yaml
```

---

**層級**: L1 | **狀態**: Active | **維護者**: Platform Team

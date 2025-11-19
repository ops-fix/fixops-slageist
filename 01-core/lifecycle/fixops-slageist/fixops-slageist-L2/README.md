# FixOps SLAgeist L2 - Kubernetes Native

## 概述

此層級實現 FixOps SLAgeist 的 Kubernetes 原生部署，包含容器化和 Kubernetes 清單。

## 功能

- Kubernetes 部署清單
- 服務發現和負載均衡
- 基本監控和日誌
- ConfigMap 和 Secret 管理

## 部署

```bash
kubectl apply -f manifests/
```

## 配置

- Port: 3010 (默認)
- Namespace: fixops-system
- 監控: /metrics 端點

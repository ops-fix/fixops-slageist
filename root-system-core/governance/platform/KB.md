# Knowledge Base: platform-governance

## 📋 目录概述

**路径**: `platform-governance`  
**文件数量**: 14  
**最后更新**: 2025-11-03

## 🗂️ 目录结构

```
platform-governance
10-controllers
10-controllers/kustomization.yaml
10-controllers/kyverno
10-controllers/kyverno/install.yaml
10-controllers/validating-admission-policy
10-controllers/validating-admission-policy/prevent-foundation-namespace-deletion.yaml
20-clusterpolicies
20-clusterpolicies/immutable-namespace-meta.yaml
20-clusterpolicies/kustomization.yaml
20-clusterpolicies/require-signed-images.yaml
20-clusterpolicies/restrict-pod-security.yaml
99-observability
99-observability/audit-log-forwarding.yaml
99-observability/kustomization.yaml
99-observability/policy-metrics-scrape.yaml
README.md
infrastructure-governance.md
infrastructure-governance.metadata.json
kustomization.yaml
```

## 📄 文件清单与职责

### kustomization.yaml

- **路径**: `platform-governance/10-controllers/kustomization.yaml`
- **类型**: yaml文件
- **大小**: 117 bytes
- **功能**: 
  - Kubernetes/配置清单文件

### install.yaml

- **路径**: `platform-governance/10-controllers/kyverno/install.yaml`
- **类型**: yaml文件
- **大小**: 404 bytes
- **功能**: 
  - Kubernetes/配置清单文件

### prevent-foundation-namespace-deletion.yaml

- **路径**: `platform-governance/10-controllers/validating-admission-policy/prevent-foundation-namespace-deletion.yaml`
- **类型**: yaml文件
- **大小**: 443 bytes
- **功能**: 
  - Kubernetes/配置清单文件

### immutable-namespace-meta.yaml

- **路径**: `platform-governance/20-clusterpolicies/immutable-namespace-meta.yaml`
- **类型**: yaml文件
- **大小**: 633 bytes
- **功能**: 
  - Kubernetes/配置清单文件

### kustomization.yaml

- **路径**: `platform-governance/20-clusterpolicies/kustomization.yaml`
- **类型**: yaml文件
- **大小**: 165 bytes
- **功能**: 
  - Kubernetes/配置清单文件

### require-signed-images.yaml

- **路径**: `platform-governance/20-clusterpolicies/require-signed-images.yaml`
- **类型**: yaml文件
- **大小**: 489 bytes
- **功能**: 
  - Kubernetes/配置清单文件

### restrict-pod-security.yaml

- **路径**: `platform-governance/20-clusterpolicies/restrict-pod-security.yaml`
- **类型**: yaml文件
- **大小**: 536 bytes
- **功能**: 
  - Kubernetes/配置清单文件

### audit-log-forwarding.yaml

- **路径**: `platform-governance/99-observability/audit-log-forwarding.yaml`
- **类型**: yaml文件
- **大小**: 268 bytes
- **功能**: 
  - Kubernetes/配置清单文件

### kustomization.yaml

- **路径**: `platform-governance/99-observability/kustomization.yaml`
- **类型**: yaml文件
- **大小**: 132 bytes
- **功能**: 
  - Kubernetes/配置清单文件

### policy-metrics-scrape.yaml

- **路径**: `platform-governance/99-observability/policy-metrics-scrape.yaml`
- **类型**: yaml文件
- **大小**: 428 bytes
- **功能**: 
  - Kubernetes/配置清单文件

### KB.md

- **路径**: `platform-governance/KB.md`
- **类型**: md文件
- **大小**: 3016 bytes
- **功能**: 
  - 文档说明文件

### README.md

- **路径**: `platform-governance/README.md`
- **类型**: md文件
- **大小**: 9141 bytes
- **功能**: 
  - 文档说明文件

### infrastructure-governance.md

- **路径**: `platform-governance/infrastructure-governance.md`
- **类型**: md文件
- **大小**: 1484 bytes
- **功能**: 
  - 文档说明文件

### infrastructure-governance.metadata.json

- **路径**: `platform-governance/infrastructure-governance.metadata.json`
- **类型**: json文件
- **大小**: 3439 bytes
- **功能**: 
  - JSON配置文件

### kustomization.yaml

- **路径**: `platform-governance/kustomization.yaml`
- **类型**: yaml文件
- **大小**: 135 bytes
- **功能**: 
  - Kubernetes/配置清单文件


## 🔧 使用指南

### 快速开始

1. 浏览目录结构了解组织方式
2. 查看README.md获取详细说明
3. 根据需要查看具体配置文件

### 最佳实践

- 遵循现有的文件命名规范
- 更新文件后同步更新此KB文档
- 保持配置文件的版本控制

## 📚 相关文档

- 项目主KB: `/MAIN_KB.md`
- 架构文档: `/architect/KB.md`
- 部署文档: `/deployment/KB.md`

## 🔄 维护信息

- **维护者**: Platform Team
- **更新频率**: 按需更新
- **版本**: 1.0.0


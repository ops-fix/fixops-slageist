# Kubernetes 配置 (Kubernetes Configuration)

## 概述 (Overview)

此目錄包含 Regulatory Agency Proxy 的 Kubernetes 配置文件。

This directory contains Kubernetes configuration files for the Regulatory Agency Proxy.

## 目錄結構 (Directory Structure)

```
k8s/
├── namespace/          # 命名空間配置
│   ├── 00-namespace.yaml
│   ├── 10-resourcequota.yaml
│   ├── 20-limitrange.yaml
│   ├── 30-networkpolicy-deny-all.yaml
│   ├── 31-networkpolicy-allow-internal.yaml
│   ├── kustomization.yaml
│   └── README.md
├── modules-sbom.yaml  # SBOM 模組元數據 (從 governance/metadata 複製)
└── README.md          # 此文件
```

## 配置說明 (Configuration Details)

### namespace/

包含命名空間及其相關資源配額、限制範圍和網路政策的配置。

Contains namespace configuration along with related resource quotas, limit ranges, and network policies.

### modules-sbom.yaml

SBOM（軟體物料清單）模組的元數據文件，從 `governance/metadata/` 目錄複製以便於在 k8s 環境中訪問。原始文件保留在治理結構中。

SBOM (Software Bill of Materials) module metadata file, copied from the `governance/metadata/` directory for easy access in the k8s environment. The original file is preserved in the governance structure.

## 快速開始 (Quick Start)

### 部署命名空間 (Deploy Namespace)

```bash
# 部署命名空間和相關配置
kubectl apply -k k8s/namespace/

# 驗證部署
kubectl get namespace agency-proxy
kubectl describe namespace agency-proxy
```

### 清理 (Cleanup)

```bash
# 刪除命名空間（這將刪除命名空間中的所有資源）
kubectl delete namespace agency-proxy
```

## 最佳實踐 (Best Practices)

1. **使用 Kustomize** - 使用 Kustomize 管理配置，便於環境間的差異化管理
2. **資源限制** - 始終為容器設置資源請求和限制
3. **網路隔離** - 使用網路政策限制 Pod 間的通訊
4. **標籤管理** - 使用一致的標籤策略便於管理和監控

5. **Use Kustomize** - Manage configurations with Kustomize for easy environment-specific customization
6. **Resource Limits** - Always set resource requests and limits for containers
7. **Network Isolation** - Use network policies to restrict pod-to-pod communication
8. **Label Management** - Use consistent labeling strategy for management and monitoring

## 相關文件 (Related Documentation)

- [命名空間配置](./namespace/README.md)
- [Kubernetes 官方文檔](https://kubernetes.io/docs/)
- [Kustomize 文檔](https://kustomize.io/)

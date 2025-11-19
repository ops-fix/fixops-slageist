# K8s Agency Proxy

## 概述 (Overview)

此目錄包含 Regulatory Agency Proxy 的 Kubernetes 部署配置和相關資源。

This directory contains Kubernetes deployment configurations and related resources for the Regulatory Agency Proxy.

## 目錄結構 (Directory Structure)

```
k8s-agency-proxy/
├── k8s/               # Kubernetes 配置文件
│   ├── namespace/     # 命名空間配置
│   └── README.md
└── README.md         # 此文件
```

## 功能 (Features)

- **命名空間管理** - 完整的命名空間配置，包括資源配額和限制
- **網路安全** - 預設拒絕網路政策，確保最小權限原則
- **資源治理** - 資源配額和限制範圍，防止資源濫用
- **可擴展性** - 結構化設計，便於添加新的配置

- **Namespace Management** - Complete namespace configuration with resource quotas and limits
- **Network Security** - Default deny network policies ensuring least privilege
- **Resource Governance** - Resource quotas and limit ranges to prevent resource abuse
- **Extensibility** - Structured design for easy addition of new configurations

## 快速開始 (Quick Start)

### 前置需求 (Prerequisites)

- Kubernetes 集群 (v1.19+)
- kubectl CLI
- 適當的集群訪問權限

- Kubernetes cluster (v1.19+)
- kubectl CLI
- Appropriate cluster access permissions

### 部署步驟 (Deployment Steps)

```bash
# 1. 部署命名空間
kubectl apply -k k8s/namespace/

# 2. 驗證部署
kubectl get namespace agency-proxy
kubectl get all -n agency-proxy

# 3. 檢查資源配額
kubectl describe resourcequota -n agency-proxy

# 4. 檢查網路政策
kubectl get networkpolicy -n agency-proxy
```

## 配置管理 (Configuration Management)

### 使用 Kustomize

所有配置都使用 Kustomize 進行管理，便於環境間的配置差異化。

All configurations are managed using Kustomize for easy environment-specific customization.

```bash
# 預覽配置
kubectl kustomize k8s/namespace/

# 應用配置
kubectl apply -k k8s/namespace/
```

### 環境變量 (Environment Variables)

根據不同環境調整配置：

Adjust configurations based on different environments:

- **開發環境 (Development)**: 較低的資源限制
- **測試環境 (Testing)**: 中等資源限制
- **生產環境 (Production)**: 完整資源配額

## 安全性 (Security)

### 網路隔離 (Network Isolation)

- 預設拒絕所有流量
- 僅允許命名空間內部通訊
- DNS 解析允許訪問 kube-system

- Default deny all traffic
- Only allow internal namespace communication
- DNS resolution allowed to kube-system

### 資源控制 (Resource Control)

- 實施資源配額防止資源耗盡
- 設置限制範圍確保合理的資源使用
- 監控資源使用情況

- Implement resource quotas to prevent resource exhaustion
- Set limit ranges to ensure reasonable resource usage
- Monitor resource utilization

## 監控與維護 (Monitoring and Maintenance)

### 檢查資源使用 (Check Resource Usage)

```bash
# 查看命名空間資源使用
kubectl top pods -n agency-proxy
kubectl describe resourcequota -n agency-proxy
```

### 更新配置 (Update Configuration)

```bash
# 修改配置文件後應用更改
kubectl apply -k k8s/namespace/
```

## 故障排除 (Troubleshooting)

### 命名空間問題 (Namespace Issues)

```bash
# 檢查命名空間狀態
kubectl get namespace agency-proxy -o yaml

# 查看命名空間事件
kubectl get events -n agency-proxy
```

### 網路連接問題 (Network Connectivity Issues)

```bash
# 檢查網路政策
kubectl get networkpolicy -n agency-proxy
kubectl describe networkpolicy -n agency-proxy
```

## 貢獻 (Contributing)

歡迎提交問題和拉取請求來改進配置。

Issues and pull requests are welcome to improve the configurations.

## 授權 (License)

請參閱項目根目錄的 LICENSE 文件。

See LICENSE file in the project root directory.

## 聯繫方式 (Contact)

如有問題，請聯繫平台團隊：platform-team@regulatory-agency.gov

For questions, contact the platform team: platform-team@regulatory-agency.gov

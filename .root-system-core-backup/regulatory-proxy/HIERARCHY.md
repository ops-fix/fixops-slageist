# Regulatory Agency Proxy - 階級體系架構

## 概述

本項目採用分層架構設計，從基礎設施到治理層，每一層都有明確的職責和依賴關係。

## 階級體系 (Layered Architecture)

```
gov-baseline-policies-standards (治理層)
    ↓ 定義政策和標準
ops-baseline-monitoring-alerting (運維層)
    ↓ 監控和運維
app-baseline-console-portal-clients (應用層)
    ↓ 使用服務
services-baseline-auth-compliance-policy (服務層)
    ↓ 基於平台
platform-baseline-kubernetes-middleware (平台層)
    ↓ 構建於基礎設施
infra-baseline-networking-storage-iam (基礎層)
```

---

## infra-baseline-networking-storage-iam (基礎層)

**原名**: L0-Foundation

**職責**: 提供底層基礎設施和安全基線

### 子目錄

- **infrastructure/** - 基礎設施代碼 (Terraform, CloudFormation)
- **security-baseline/** - 安全基線配置
- **networking/** - 網絡架構和配置
- **storage/** - 存儲解決方案
- **identity-access/** - 身份和訪問管理 (IAM)
- **compliance-framework/** - 合規框架基礎

### 關鍵特性

- 不依賴其他層
- 提供穩定的基礎設施
- 定義安全邊界

---

## platform-baseline-kubernetes-middleware (平台層)

**原名**: L1-Platform

**職責**: 提供應用運行平台和中間件

### 子目錄

- **kubernetes-platform/** - K8s 集群配置
- **api-gateway/** - API 網關
- **service-mesh/** - 服務網格 (Istio/Linkerd)
- **observability/** - 可觀測性 (Prometheus, Grafana, Jaeger)
- **secrets-management/** - 密鑰管理 (Vault)
- **cicd-pipeline/** - CI/CD 基礎設施
- **data-platform/** - 數據平台

### 關鍵特性

- 依賴 L0 基礎層
- 提供統一的運行時環境
- 支持多租戶

---

## services-baseline-auth-compliance-policy (服務層)

**原名**: L2-Services

**職責**: 提供業務微服務

### 子目錄

- **auth-service/** - 認證授權服務
- **compliance-service/** - 合規檢查服務
- **policy-service/** - 政策引擎服務
- **audit-service/** - 審計日誌服務
- **notification-service/** - 通知服務
- **reporting-service/** - 報表服務
- **integration-service/** - 集成服務

### 關鍵特性

- 依賴 L1 平台層
- 提供 REST/gRPC API
- 獨立部署和擴展

---

## app-baseline-console-portal-clients (應用層)

**原名**: L3-Applications

**職責**: 面向用戶的應用程序

### 子目錄

- **web-console/** - Web 控制台 (React)
- **admin-portal/** - 管理員門戶
- **mobile-app/** - 移動應用
- **api-clients/** - API 客戶端庫
- **cli-tools/** - 命令行工具
- **marketplace-apps/** - 市場應用

### 關鍵特性

- 依賴 L2 服務層
- 用戶界面和體驗
- 多端支持

---

## L4-Operations (運維層)

**職責**: 監控、告警和運維自動化

### 子目錄

- **monitoring/** - 監控配置和儀表板
- **alerting/** - 告警規則和路由
- **incident-response/** - 事件響應流程
- **disaster-recovery/** - 災難恢復計劃
- **capacity-planning/** - 容量規劃
- **automation-scripts/** - 自動化腳本
- **sre-runbooks/** - SRE 運維手冊

### 關鍵特性

- 橫跨所有層級
- 確保系統可靠性
- 自動化運維任務

---

## L5-Governance (治理層)

**職責**: 定義政策、標準和合規要求

### 子目錄

- **policies/** - 治理政策 (OPA Rego)
- **standards/** - 技術標準和規範
- **compliance-controls/** - 合規控制
- **audit-evidence/** - 審計證據
- **risk-management/** - 風險管理
- **security-gates/** - 安全門控
- **architectural-decisions/** - 架構決策記錄 (ADR)

### 關鍵特性

- 定義全局規則
- 確保合規性
- 架構治理

---

## 層級依賴規則

### 依賴方向

- **向下依賴**: 每一層只能依賴其下層
- **禁止跨層**: 不允許跨層直接依賴
- **治理層特殊**: L5 可以定義所有層的規則

### 示例

```
✅ 正確:
L3-Applications → L2-Services → L1-Platform → L0-Foundation

❌ 錯誤:
L3-Applications → L0-Foundation (跨層依賴)
L1-Platform → L2-Services (反向依賴)
```

---

## 映射現有目錄

### 遷移映射

```
現有目錄                      → 新階級體系

architect/                   → L5-Governance/policies
services/                    → L2-Services/
web/                         → L3-Applications/web-console
platform-infra/              → L0-Foundation/infrastructure + L1-Platform/
gateway/                     → L1-Platform/api-gateway
docs/                        → L5-Governance/architectural-decisions
pkg/                         → (跨層共享庫)
```

---

## 使用指南

### 新增組件時

1. **確定層級**: 根據組件職責選擇正確的層級
2. **檢查依賴**: 確保只依賴下層組件
3. **更新文檔**: 在對應層級的 README 中記錄
4. **治理審查**: 在 L5 中記錄架構決策

### 開發流程

```bash
# 1. 基礎設施變更
cd L0-Foundation/infrastructure
terraform apply

# 2. 平台更新
cd L1-Platform/kubernetes-platform
kubectl apply -f manifests/

# 3. 服務部署
cd L2-Services/auth-service
make deploy

# 4. 應用發布
cd L3-Applications/web-console
npm run build && npm run deploy
```

---

## 最佳實踐

### 1. 單一職責

每個層級專注於其核心職責

### 2. 鬆耦合

層級之間通過明確的接口交互

### 3. 可測試性

每層可獨立測試

### 4. 可觀測性

在 L4 統一監控所有層級

### 5. 安全性

在 L0 建立安全基線，L5 定義安全政策

---

## 相關文檔

- [app-console-layered-architecture/L0-Foundation/](./app-console-layered-architecture/L0-Foundation/)
- [app-console-layered-architecture/L1-UI/](./app-console-layered-architecture/L1-UI/)
- [app-console-layered-architecture/L2-Domain/](./app-console-layered-architecture/L2-Domain/)
- [app-console-layered-architecture/L3-Architecture/](./app-console-layered-architecture/L3-Architecture/)
- [app-console-layered-architecture/L4-Services/](./app-console-layered-architecture/L4-Services/)
- [app-console-layered-architecture/L5-Features/](./app-console-layered-architecture/L5-Features/)
- [app-console-layered-architecture/L6-Intelligence/](./app-console-layered-architecture/L6-Intelligence/)

---

**維護者**: Platform Architecture Team  
**最後更新**: 2025-11-04  
**版本**: 1.0.0

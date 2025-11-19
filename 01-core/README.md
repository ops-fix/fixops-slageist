# 01-core - 核心服務層

## 概述

核心服務層是整個 AI 治理平台的基礎，提供身份認證、事件驅動架構、生命週期管理、API 合約和元數據管理等核心功能。所有上層服務都依賴於此層提供的基礎能力。

## 核心模組

### Identity (身份認證)

集中式身份認證和授權服務，支援 JWT、OAuth2、OIDC。

**位置**: `identity/`

**功能**:

- 用戶認證和授權
- JWT token 簽發和驗證
- RBAC 權限管理
- API key 管理
- 單點登入 (SSO) 支援

**API 端點**: Port 3001

- `POST /api/v1/auth/login` - 用戶登入
- `POST /api/v1/auth/refresh` - Token 刷新
- `GET /api/v1/auth/verify` - Token 驗證
- `GET /api/v1/users` - 用戶管理

### Eventing (事件總線)

基於 Redis 的事件驅動架構，提供發布/訂閱能力。

**位置**: `eventing/`

**功能**:

- 事件發布/訂閱
- 事件路由和過濾
- 事件持久化
- 死信隊列處理
- 事件重播

**連接**: Redis Port 6379

**事件類型**:

- `policy.evaluated` - 策略評估完成
- `remediation.triggered` - 修復觸發
- `deployment.created` - 部署創建
- `alert.fired` - 告警觸發

### Lifecycle (生命週期管理)

管理服務和資源的完整生命週期，包括創建、更新、刪除和健康檢查。

**位置**: `lifecycle/`

**功能**:

- 服務健康檢查
- 資源生命週期追蹤
- SLA 監控
- 自動重啟和恢復
- 版本管理

**API 端點**: Port 3010

- `GET /health` - 健康檢查
- `GET /consciousness` - 意識狀態
- `POST /api/v1/lifecycle/track` - 追蹤資源

### Contracts (API 合約)

API 合約定義和版本管理，確保服務間介面相容性。

**位置**: `contracts/`

**功能**:

- OpenAPI/Swagger 規格管理
- 合約版本控制
- 向後相容性檢查
- 合約測試生成
- 文檔自動生成

**合約格式**: JSON Schema, OpenAPI 3.0

### Metadata Schemas (元數據架構)

定義平台使用的所有元數據結構和驗證規則。

**位置**: `metadata-schemas/`

**功能**:

- JSON Schema 定義
- 資料驗證規則
- Schema 版本管理
- Schema 遷移工具
- 自動驗證

## 成熟度等級

### L1-standalone: 本地獨立運行

**目的**: 開發和本地測試

**特性**:

- Docker Compose 部署
- 本地 Redis 實例
- SQLite/PostgreSQL 本地資料庫
- 簡化的配置
- 開發工具整合

**快速啟動**:

```bash
cd 01-core/identity/identity-L1
docker-compose up -d

# 驗證
curl http://localhost:3001/health
```

### L2-kubernetes: Kubernetes 原生

**目的**: 容器化部署，K8s 環境

**特性**:

- Kubernetes Deployments
- Services 和 Ingress
- ConfigMaps 配置管理
- Secrets 密鑰管理
- Health probes

**部署**:

```bash
kubectl apply -k 01-core/identity/identity-L2/manifests/
kubectl get pods -n core-services
```

### L3-enterprise: 企業級治理

**目的**: 企業環境，完整治理

**特性**:

- RBAC 細粒度權限
- 審計日誌
- 合規策略
- 多租戶支援
- SLA 保證

**配置**:

```yaml
# L3 特有配置
rbac:
  enabled: true
  policies: ['admin', 'developer', 'viewer']
audit:
  enabled: true
  retention: 90d
compliance:
  frameworks: ['SOC2', 'ISO27001']
```

### L4-multi-cloud: 多雲編排

**目的**: 跨雲部署和災難恢復

**特性**:

- 多雲部署支援
- 跨區域複製
- 災難恢復
- 自動故障轉移
- 全球負載平衡

**支援雲平台**:

- AWS EKS
- Azure AKS
- Google GKE
- 私有雲 K8s

### L5-autonomous: 自主自愈

**目的**: 完全自動化運維

**特性**:

- AI 驅動的自動修復
- 預測性維護
- 自動擴縮容
- 自我優化
- 零宕機升級

**AI 能力**:

- 異常檢測和自動修復
- 容量預測和自動調整
- 效能優化建議
- 安全威脅自動處置

## 架構圖

```
┌─────────────────────────────────────────────────────────┐
│                     上層服務                             │
│  (02-intelligence, 03-ai-governance, 05-applications)    │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│                  01-core 核心服務層                      │
├─────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │ Identity │  │ Eventing │  │Lifecycle │             │
│  │  (認證)  │  │ (事件)   │  │ (生命週期)│             │
│  └──────────┘  └──────────┘  └──────────┘             │
│  ┌──────────┐  ┌──────────┐                           │
│  │Contracts │  │ Metadata │                           │
│  │ (合約)   │  │ Schemas  │                           │
│  └──────────┘  └──────────┘                           │
└─────────────────────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│              基礎設施 (K8s, Redis, PostgreSQL)          │
└─────────────────────────────────────────────────────────┘
```

## 依賴關係

### 對外依賴

- **Redis**: 事件總線和快取
- **PostgreSQL**: 持久化儲存
- **Kubernetes**: 容器編排 (L2+)

### 被依賴情況

- `02-intelligence/agents` → 使用 identity 認證
- `03-ai-governance/policy-evaluator` → 監聽 eventing 事件
- `05-applications/backend` → 使用所有核心服務
- `08-observability/telemetry` → 追蹤 lifecycle 狀態

## 快速開始

### 前置需求

- Docker 20+
- Kubernetes 1.25+ (L2+)
- Redis 7+
- PostgreSQL 15+

### 本地開發 (L1)

```bash
# 1. 啟動核心服務
cd 01-core
docker-compose up -d

# 2. 驗證服務
curl http://localhost:3001/health  # Identity
curl http://localhost:3010/health  # Lifecycle

# 3. 測試認證
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# 4. 發送測試事件
redis-cli PUBLISH policy.evaluated '{"status":"passed"}'
```

### Kubernetes 部署 (L2)

```bash
# 1. 創建命名空間
kubectl create namespace core-services

# 2. 部署 Redis (依賴)
helm install redis bitnami/redis \
  --namespace core-services \
  --set auth.enabled=false

# 3. 部署核心服務
kubectl apply -k 01-core/identity/identity-L2/manifests/
kubectl apply -k 01-core/eventing/eventing-L2/manifests/
kubectl apply -k 01-core/lifecycle/lifecycle-L2/manifests/

# 4. 驗證部署
kubectl get pods -n core-services
kubectl logs -n core-services deployment/identity
```

## 開發指南

### 新增服務模組

1. 創建模組目錄結構:

```bash
mkdir -p 01-core/new-service/{new-service-L1,new-service-L2,new-service-L3,new-service-L4,new-service-L5}
```

2. 創建 module.yaml:

```yaml
apiVersion: v1
kind: Module
metadata:
  name: new-service
  owner: core-team@example.com
  description: 新服務說明
spec:
  moduleIdBase: core.new-service
  tiers: [...]
```

3. 實現 L1 功能
4. 編寫測試
5. 創建文檔

### 測試

```bash
# 單元測試
npm test

# 整合測試
npm run test:integration

# E2E 測試
npm run test:e2e
```

### 程式碼風格

- TypeScript strict mode
- ESLint + Prettier
- 遵循 Conventional Commits

## 監控和可觀測性

### 指標 (Metrics)

- `auth_requests_total` - 認證請求數
- `auth_failures_total` - 認證失敗數
- `events_published_total` - 事件發布數
- `events_consumed_total` - 事件消費數
- `service_health_status` - 服務健康狀態

### 日誌

所有服務使用結構化日誌 (JSON 格式)

```json
{
  "timestamp": "2025-11-08T05:00:00Z",
  "level": "info",
  "service": "identity",
  "message": "User authenticated",
  "user_id": "12345",
  "ip": "192.168.1.1"
}
```

### 追蹤

支援 OpenTelemetry，追蹤跨服務請求

### Grafana Dashboards

- Core Services Overview
- Identity Service Metrics
- Event Bus Metrics
- Lifecycle Manager Metrics

位置: `08-observability/grafana/dashboards/core-services.json`

## 安全性

### 認證和授權

- JWT 簽名驗證
- Token 過期管理
- RBAC 權限控制
- API rate limiting

### 資料安全

- 密碼加密儲存 (bcrypt)
- 傳輸層加密 (TLS)
- Secrets 加密儲存 (Sealed Secrets)
- 定期密鑰輪換

### 合規性

- GDPR 資料保護
- SOC2 控制要求
- 審計日誌保留
- 資料隱私保護

## 故障排除

### Identity 服務無法啟動

```bash
# 檢查日誌
kubectl logs -n core-services deployment/identity

# 檢查資料庫連接
kubectl exec -n core-services deployment/identity -- \
  psql -h postgres -U user -c "SELECT 1"

# 檢查 Redis 連接
kubectl exec -n core-services deployment/identity -- \
  redis-cli -h redis PING
```

### 事件未被消費

```bash
# 檢查 Redis 連接
redis-cli PING

# 查看訂閱者
redis-cli PUBSUB CHANNELS

# 查看事件積壓
redis-cli LLEN event:queue
```

### 生命週期檢查失敗

```bash
# 檢查服務狀態
curl http://localhost:3010/health

# 查看詳細狀態
curl http://localhost:3010/api/v1/lifecycle/status

# 手動觸發健康檢查
curl -X POST http://localhost:3010/api/v1/lifecycle/check
```

## 效能優化

### Identity 服務

- 使用 Redis 快取 token 驗證結果
- 資料庫連接池優化
- JWT payload 最小化

### Eventing

- Redis 叢集模式 (高吞吐)
- 事件批次處理
- 消費者並行處理

### Lifecycle

- 健康檢查間隔優化
- 批次狀態更新
- 非同步處理

## 相關文檔

- [Identity Service API](identity/README.md)
- [Eventing Architecture](eventing/README.md)
- [Lifecycle Management](lifecycle/README.md)
- [API Contracts](contracts/README.md)
- [Metadata Schemas](metadata-schemas/README.md)
- [部署指南](../DeploymentGuide.txt)
- [架構決策記錄](../12-documentation/design-decisions/)

## 支援

- **團隊**: core-team
- **Email**: core-team@ai-architect-platform.com
- **Slack**: #core-services
- **Wiki**: https://wiki.ai-architect-platform.com/core

## 貢獻

參考主專案 [CONTRIBUTING.md](../CONTRIBUTING.md)

## 授權

Apache 2.0 - 參見 [LICENSE](../LICENSE)

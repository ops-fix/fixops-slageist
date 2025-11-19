# 系統整合架構文檔

## 🌐 網路架構

本系統使用 Docker Compose 將 01-13 tier 整合為可互相通信的微服務架構。

### 網路拓撲

```
┌─────────────────────────────────────────────────────────────┐
│                     外部訪問層                               │
│  localhost:3000 (Frontend)                                  │
│  localhost:8080 (API Gateway)                               │
│  localhost:9090 (Prometheus)                                │
│  localhost:3005 (Grafana)                                   │
└─────────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────────┐
│              core-network (172.20.0.0/16)                   │
│  ┌──────────────────┐  ┌──────────────────┐                │
│  │ identity-service │  │   event-bus      │                │
│  │  (JWT/RBAC)      │  │   (Redis)        │                │
│  └──────────────────┘  └──────────────────┘                │
│  ┌──────────────────┐  ┌──────────────────┐                │
│  │ policy-evaluator │  │   database       │                │
│  │  (策略引擎)       │  │  (PostgreSQL)    │                │
│  └──────────────────┘  └──────────────────┘                │
└─────────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────────┐
│               ai-network (172.21.0.0/16)                    │
│  ┌──────────────────┐                                       │
│  │    ai-agent      │                                       │
│  │  (AI 代碼分析)    │                                       │
│  └──────────────────┘                                       │
└─────────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────────┐
│               app-network (172.22.0.0/16)                   │
│  ┌──────────────────┐  ┌──────────────────┐                │
│  │    frontend      │  │     backend      │                │
│  │  (React App)     │  │   (Node.js)      │                │
│  └──────────────────┘  └──────────────────┘                │
└─────────────────────────────────────────────────────────────┘
```

## 🔗 服務間通信

### 1. HTTP REST API

所有服務通過 HTTP 協議互相調用：

```typescript
// 範例：後端調用身份認證服務
import { IdentityClient } from '@gitops-autopilot/sdk';

const identity = new IdentityClient();
const result = await identity.verifyToken(userToken);
```

### 2. 事件總線（Redis Pub/Sub）

異步事件通過 Redis 發布/訂閱：

```typescript
// 發布事件
await eventBus.publish('user.created', { userId: '123' });

// 訂閱事件
await eventBus.subscribe('user.created', data => {
  console.log('New user:', data.userId);
});
```

### 3. API Gateway 路由

統一入口，路由到各個服務：

| 路徑               | 服務             | Tier             |
| ------------------ | ---------------- | ---------------- |
| `/api/v1/auth/*`   | identity-service | 01-core          |
| `/api/v1/ai/*`     | ai-agent         | 02-intelligence  |
| `/api/v1/policy/*` | policy-evaluator | 03-ai-governance |
| `/api/v1/*`        | backend          | 05-applications  |

## 🚀 啟動系統

```bash
# 一鍵啟動所有服務
./start-system.sh

# 或手動啟動
docker-compose up -d
```

## 📊 監控與觀測

### Prometheus 指標

每個服務暴露 `/metrics` 端點：

```
http://localhost:9090/targets  # 查看所有服務狀態
```

### Grafana 儀表板

```
http://localhost:3005
用戶名: admin
密碼: admin
```

## 🔧 服務依賴關係

```yaml
identity-service:
  depends_on: [] # 無依賴，基礎服務

event-bus:
  depends_on: [] # 無依賴，基礎服務

ai-agent:
  depends_on:
    - event-bus
    - identity-service

policy-evaluator:
  depends_on:
    - event-bus
    - identity-service

backend:
  depends_on:
    - database
    - event-bus
    - identity-service

frontend:
  depends_on:
    - backend
```

## 🧪 測試服務通信

### 1. 測試 API Gateway

```bash
curl http://localhost:8080/health
```

### 2. 測試身份認證

```bash
# 創建用戶（需要實現）
curl -X POST http://localhost:3001/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","roles":["user"]}'

# 生成 Token
curl -X POST http://localhost:3001/token \
  -H "Content-Type: application/json" \
  -d '{"userId":"xxx"}'
```

### 3. 跨服務調用測試

```bash
# 後端調用 AI 服務
curl -X POST http://localhost:8080/api/v1/analyze \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"code":"console.log(\"test\")"}'
```

## 📦 Tier 整合狀態

| Tier             | 服務                  | 狀態      | 端口 |
| ---------------- | --------------------- | --------- | ---- |
| 01-core          | identity-service      | ✅ 運行中 | 3001 |
| 01-core          | event-bus             | ✅ 運行中 | 6379 |
| 02-intelligence  | ai-agent              | ⏳ Mock   | 3002 |
| 03-ai-governance | policy-evaluator      | ⏳ Mock   | 3003 |
| 04-platform      | api-gateway           | ✅ 運行中 | 8080 |
| 05-applications  | frontend              | ✅ 運行中 | 3000 |
| 05-applications  | backend               | ✅ 運行中 | 3004 |
| 07-security      | vulnerability-scanner | ⏳ 計劃中 | -    |
| 08-observability | prometheus            | ✅ 運行中 | 9090 |
| 08-observability | grafana               | ✅ 運行中 | 3005 |

## 🛠️ 常用命令

```bash
# 查看所有容器
docker-compose ps

# 查看日誌
docker-compose logs -f [服務名]

# 重啟服務
docker-compose restart [服務名]

# 停止系統
docker-compose down

# 完全清除（包括數據卷）
docker-compose down -v

# 查看網路
docker network inspect ops-core-root-system_core-network

# 進入容器
docker-compose exec [服務名] sh
```

## 🔐 安全配置

### 環境變量

創建 `.env` 文件：

```env
# 01-core
JWT_SECRET=your-production-secret-key-here

# 資料庫
POSTGRES_PASSWORD=your-db-password

# Grafana
GF_SECURITY_ADMIN_PASSWORD=your-grafana-password
```

### 網路隔離

- `core-network`: 核心服務（identity, event-bus, database）
- `ai-network`: AI 服務（隔離敏感數據）
- `app-network`: 應用層（前後端）

## 📈 擴展指南

### 添加新服務

1. 在對應 tier 創建服務代碼
2. 在 `docker-compose.yml` 添加服務定義
3. 在 `nginx.conf` 添加路由（如需要）
4. 在 `prometheus.yml` 添加監控（如需要）

### 水平擴展

```bash
# 擴展後端服務到 3 個實例
docker-compose up -d --scale backend=3
```

## ⚠️ 注意事項

- 當前為開發環境配置
- 生產環境需要額外安全加固
- 需要實現各服務的實際業務邏輯
- 建議使用 Kubernetes 進行生產部署

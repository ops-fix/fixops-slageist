# Identity Service L1 - Standalone Implementation

## core.identity@L1

**Domain**: 01-core

**Module**: identity

- JWT 基礎的身份認證**Layer**: L1

- 基於角色的存取控制 (RBAC)**Stability**: stable

- 用戶管理功能**Risk Level**: low

- Token 刷新機制

- 記憶體內存儲（適合 L1 層級）Minimal viable functionality, low risk baseline

**Domain**: 01-core ## Directory Structure

**Module**: identity

**Layer**: L1 ```

**Stability**: stable identity-L1/

**Risk Level**: low├── src/ # Source code and executable logic

├── contracts/ # API/Event/Data model contracts

## 功能特性├── manifests/ # Kubernetes/Helm/Kustomize manifests

└── tests/ # Test suites

### 認證功能 ├── unit/ # Unit tests

- ✅ 用戶登入/登出 ├── integration/ # Integration tests (L2+)

- ✅ JWT Token 生成和驗證 ├── e2e/ # End-to-end tests (L3+)

- ✅ Token 刷新機制 └── resilience/ # Chaos/fault-injection tests (L4+)

- ✅ 密碼雜湊（bcrypt）```

### 授權功能## Required Checks

- ✅ 基於角色的存取控制

- ✅ 中間件身份驗證- schema-validate

- ✅ 權限檢查- contracts-validate

- unit-tests

### 用戶管理

- ✅ 創建用戶（管理員權限）## Features

- ✅ 列出用戶（管理員權限）

- ✅ 獲取用戶檔案- Basic schema validation

- ✅ 預設管理員帳戶- Contract validation

- Unit tests

## 目錄結構- Minimal RBAC permissions

- Basic deployment manifests

````

identity-L1/## Standards and Rules

├── src/              # 源代碼和可執行邏輯

│   └── index.ts      # 主要服務實現### src/

├── contracts/        # API/事件/數據模型合約- Maintain consistent language formatting (Python: black, Go: fmt, TS: eslint/prettier)

│   └── identity-api.json  # OpenAPI 規格- NO contracts or K8s manifests in src/

├── manifests/        # Kubernetes/Helm/Kustomize 清單

│   └── deployment.yaml    # 部署配置### contracts/

├── tests/            # 測試套件- **Naming**: `<domain>.<module>.<artifact>.<version>.(openapi|asyncapi|schema|proto).yaml|json`

│   └── identity.test.ts   # 主要測試- **Required**: Version field and CHANGELOG

├── package.json      # Node.js 項目配置- **Validation**: Schema must pass schema-validate (JSON Schema draft-2020-12 or OpenAPI v3.1)

├── tsconfig.json     # TypeScript 配置

└── README.md         # 本文檔### manifests/

```- Support kustomize OR helm (choose one, or separate into subdirs)

- Must pass kubeconform/kubeval validation

## 快速開始- Must pass `kubectl --dry-run=server` test

- **Strict mode**: No unknown fields allowed

### 安裝依賴

### tests/

```bash- **Naming**: `test_<area>_<case>.spec.(py|ts|go|sh)`

cd /workspaces/ops-core-root-system/01-core/identity/identity-L1- **Output**: Machine-readable reports (JUnit XML, JSON)

pnpm install- **Coverage**: CI archival required

````

## Security

### 開發模式

- **Primary Hash**: SHA3-512

```bash- **Secondary Hash**: BLAKE3 (fast comparison)

# 啟動開發服務器- **RBAC**: Minimal permissions only

pnpm dev- **K8s Version**: 1.30

- **PodSecurity**: Standard enforcement

# 或者使用 TypeScript 直接運行

npx tsx src/index.ts## Getting Started

```

1. Implement source code in `src/`

### 構建生產版本2. Define contracts in `contracts/` with proper versioning

3. Create deployment manifests in `manifests/`

```bash4. Write comprehensive tests in `tests/`

# 構建5. Run layer-specific validation: `make validate-l1`

pnpm build

## CI/CD Integration

# 啟動生產服務器

pnpm startChanges to this layer trigger:

````- Schema validation (contracts/)

- Manifest validation (kubeconform + dry-run)

### 運行測試- Test execution (appropriate level)

- Security scanning (L4+)

```bash- Supply chain evidence generation (L4+)

# 運行所有測試

pnpm test## References



# 運行測試並顯示覆蓋率- [Main Documentation](../../README.md)

pnpm test:coverage- [Module Configuration](../module.yaml)

```- [CI/CD Workflows](/.github/workflows/)


## API 使用

### 基本使用流程

1. **健康檢查**
```bash
curl http://localhost:3001/health
````

2. **使用預設管理員登入**

```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

3. **驗證 Token**

```bash
curl -X GET http://localhost:3001/api/v1/auth/verify \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

4. **創建新用戶**

```bash
curl -X POST http://localhost:3001/api/v1/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{"username": "newuser", "email": "user@example.com", "password": "password123"}'
```

### 預設帳戶

- **用戶名**: `admin`
- **密碼**: `admin123`
- **角色**: `["admin", "user"]`

**⚠️ 警告**: 請在生產環境中修改預設密碼！

### 主要端點

| 方法 | 路徑                   | 說明       | 需要認證   |
| ---- | ---------------------- | ---------- | ---------- |
| GET  | `/health`              | 健康檢查   | ❌         |
| POST | `/api/v1/auth/login`   | 用戶登入   | ❌         |
| POST | `/api/v1/auth/refresh` | 刷新 Token | ❌         |
| GET  | `/api/v1/auth/verify`  | 驗證 Token | ✅         |
| POST | `/api/v1/auth/logout`  | 用戶登出   | ❌         |
| POST | `/api/v1/users`        | 創建用戶   | ✅ (Admin) |
| GET  | `/api/v1/users`        | 列出用戶   | ✅ (Admin) |
| GET  | `/api/v1/profile`      | 獲取檔案   | ✅         |

## 環境變數

| 變數名                  | 預設值                        | 說明         |
| ----------------------- | ----------------------------- | ------------ |
| `IDENTITY_SERVICE_PORT` | `3001`                        | 服務端口     |
| `JWT_SECRET`            | `your-secret-key-change-this` | JWT 簽名密鑰 |
| `JWT_EXPIRATION`        | `24h`                         | JWT 過期時間 |
| `NODE_ENV`              | `development`                 | 運行環境     |

## 部署

### Kubernetes 部署

```bash
# 創建命名空間
kubectl create namespace ops-core

# 部署服務
kubectl apply -f manifests/deployment.yaml

# 檢查狀態
kubectl get pods -n ops-core -l app=identity-service

# 查看日誌
kubectl logs -n ops-core -l app=identity-service -f
```

### 端口轉發（開發用）

```bash
kubectl port-forward -n ops-core svc/identity-service-l1 3001:3001
```

## 測試

### 測試結構

```
tests/
├── identity.test.ts      # 主要功能測試
```

### 測試覆蓋範圍

- ✅ 健康檢查
- ✅ 用戶認證（成功/失敗案例）
- ✅ Token 驗證
- ✅ Token 刷新
- ✅ 用戶管理（CRUD 操作）
- ✅ 權限檢查
- ✅ 邊界情況處理

## 安全考量

### L1 層級安全特性

- ✅ 密碼雜湊（bcrypt）
- ✅ JWT Token 簽名
- ✅ 基礎的 RBAC
- ✅ 輸入驗證
- ✅ 錯誤處理

### 已知限制（L1 特定）

- ⚠️ 記憶體內存儲（重啟時數據丟失）
- ⚠️ 單一實例（無高可用性）
- ⚠️ 基礎的安全配置
- ⚠️ 無審計日誌

### 升級建議

升級到更高層級（L2+）以獲得：

- 持久化存儲（數據庫）
- 高可用性部署
- 進階安全功能
- 審計和監控
- 限速和保護

## 故障排除

### 常見問題

**1. 服務無法啟動**

```bash
# 檢查端口是否被佔用
netstat -tuln | grep 3001

# 檢查環境變數
env | grep IDENTITY
```

**2. JWT Token 錯誤**

```bash
# 檢查 JWT_SECRET 設定
echo $JWT_SECRET

# 驗證 Token 格式
# Token 應該是三部分，用 . 分隔
```

**3. 權限拒絕錯誤**

```bash
# 檢查用戶角色
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/api/v1/profile

# 確認管理員權限
# 用戶必須有 'admin' 角色才能創建用戶
```

## 相關檔案

- [API 合約](contracts/identity-api.json) - OpenAPI 3.0 規格
- [部署清單](manifests/deployment.yaml) - Kubernetes 部署配置
- [測試套件](tests/identity.test.ts) - 完整測試實現
- [源代碼](src/index.ts) - 主要服務實現

## 版本資訊

- **版本**: 1.0.0
- **層級**: L1 (Standalone)
- **穩定性**: Stable
- **風險等級**: Low
- **必需檢查**: schema-validate, contracts-validate

---

**維護者**: Ops Core Platform Team  
**最後更新**: 2025-11-08

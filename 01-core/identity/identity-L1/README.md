# Identity Service L1 - Standalone Implementation

## core.identity@L1

**Domain**: 01-core  
**Module**: identity  
**Layer**: L1  
**Stability**: stable  
**Risk Level**: low

Identity Service L1 提供獨立的身份認證和授權功能，適用於開發和測試環境。這是一個完全功能的實現，包含：

- JWT 基礎的身份認證
- 基於角色的存取控制 (RBAC)
- 用戶管理功能
- Token 刷新機制
- 記憶體內存儲（適合 L1 層級）

Minimal viable functionality, low risk baseline

## Directory Structure

```text
identity-L1/
├── src/              # Source code and executable logic
├── contracts/        # API/Event/Data model contracts
├── manifests/        # Kubernetes/Helm/Kustomize manifests
└── tests/            # Test suites
    ├── unit/         # Unit tests
    ├── integration/  # Integration tests (L2+)
    ├── e2e/          # End-to-end tests (L3+)
    └── resilience/   # Chaos/fault-injection tests (L4+)
```

## Required Checks

- ✅ schema-validate
- ✅ contracts-validate

## 功能特性

### 認證功能

- ✅ 用戶登入/登出
- ✅ JWT Token 生成和驗證
- ✅ Token 刷新機制
- ✅ 密碼雜湊（bcrypt）

### 授權功能

- ✅ 基於角色的存取控制 (RBAC)
- ✅ 資源權限檢查
- ✅ API 端點保護

### 用戶管理

- ✅ 用戶註冊
- ✅ 個人資料更新
- ✅ 密碼重設

## API 端點

### 認證端點

- `POST /api/v1/auth/register` - 用戶註冊
- `POST /api/v1/auth/login` - 用戶登入
- `POST /api/v1/auth/logout` - 用戶登出
- `POST /api/v1/auth/refresh` - Token 刷新
- `GET /api/v1/auth/verify` - Token 驗證

### 用戶管理端點

- `GET /api/v1/users/profile` - 取得用戶資料
- `PUT /api/v1/users/profile` - 更新用戶資料
- `POST /api/v1/users/change-password` - 變更密碼

## 快速開始

### 1. 安裝依賴

```bash
npm install
```

### 2. 設定環境變數

```bash
cp .env.example .env
# 編輯 .env 文件設定必要變數
```

### 3. 啟動服務

```bash
npm run dev
```

### 4. 驗證服務

```bash
curl http://localhost:3001/health
```

## 配置

### 環境變數

| 變數名 | 描述 | 預設值 |
|--------|------|--------|
| `PORT` | 服務端口 | 3001 |
| `JWT_SECRET` | JWT 密鑰 | 必需 |
| `JWT_EXPIRATION` | Token 過期時間 | 24h |
| `BCRYPT_ROUNDS` | Bcrypt 輪數 | 10 |

### 配置檔案

服務支援透過 `config/` 目錄下的配置檔案進行設定。

## 開發

### 本地開發

1. 啟動開發模式：`npm run dev`
2. 程式碼會在檔案變更時自動重載
3. 訪問 `http://localhost:3001` 測試 API

### 測試

```bash
# 執行所有測試
npm test

# 執行單元測試
npm run test:unit

# 測試覆蓋率
npm run test:coverage
```

### 程式碼品質

```bash
# ESLint 檢查
npm run lint

# TypeScript 類型檢查
npm run type-check

# 格式化程式碼
npm run format
```

## 部署

### Docker 部署

```bash
# 建構映像
docker build -t identity-service:l1 .

# 執行容器
docker run -p 3001:3001 identity-service:l1
```

### Kubernetes 部署

```bash
kubectl apply -f manifests/
```

## 監控與日誌

### 健康檢查

- 端點：`GET /health`
- 回應：`{"status": "healthy", "timestamp": "..."}`

### 日誌格式

```json
{
  "level": "info",
  "message": "User login successful",
  "userId": "123",
  "timestamp": "2025-11-08T10:00:00.000Z"
}
```

## 疑難排解

### 常見問題

#### Token 驗證失敗

- 檢查 JWT_SECRET 是否正確設定
- 確認 Token 未過期
- 驗證 Token 格式是否正確

#### 服務無法啟動

- 檢查端口是否被佔用
- 確認所有必需環境變數已設定
- 查看服務日誌中的錯誤訊息

### 偵錯模式

```bash
DEBUG=identity:* npm run dev
```

## 安全考量

### L1 層級安全實作

- ✅ JWT Token 加密
- ✅ 密碼 bcrypt 雜湊
- ✅ API 端點驗證
- ✅ 基本 CORS 設定

### L1 限制

- 記憶體內存儲（重啟後資料遺失）
- 基本錯誤處理
- 無高可用性設定

## 版本資訊

- **目前版本**: 1.0.0
- **相容性**: Node.js 18+
- **相依性**: 參見 package.json

## 授權

根據 Apache 2.0 授權條款發佈。

---

**注意**: 這是 L1 實作，適用於開發和測試環境。生產環境請使用 L4+ 層級。

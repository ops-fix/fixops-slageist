# Core UI API Client

治理平台 UI API 客戶端模組

## 特性

- 基於 Fetch API 的現代 HTTP 客戶端
- 自動認證令牌管理
- 請求/響應攔截
- 超時控制
- 錯誤處理
- TypeScript 類型安全
- 整合治理日誌系統

## 使用方式

### 基本請求

```typescript
import { governanceApi } from '@/core/interaction/ui/api';

// GET 請求
const response = await governanceApi.get('/governance/modules');
console.log(response.data);

// POST 請求
const newModule = await governanceApi.post('/governance/modules', {
  name: 'New Module',
  type: 'security',
});
```

### 認證管理

```typescript
import { setAuthToken, clearAuthToken } from '@/core/interaction/ui/api';

// 登錄後設置令牌
setAuthToken('your-jwt-token');

// 登出時清除令牌
clearAuthToken();
```

### 使用端點常量

```typescript
import { governanceApi, API_ENDPOINTS } from '@/core/interaction/ui/api';

// 使用預定義端點
const { data } = await governanceApi.get(API_ENDPOINTS.SYSTEM.STATUS);
```

## 架構

- `client.ts` - 核心 API 客戶端類
- `types.ts` - TypeScript 類型定義
- `endpoints.ts` - API 端點常量
- `index.ts` - 模組導出

## 整合

與 core 系統整合：

- 使用 `governanceLogger` 記錄請求日誌
- 自動添加認證頭
- 統一的錯誤處理

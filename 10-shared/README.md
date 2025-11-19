# 10-shared

> Shared Libraries, Types, and Utilities - 共享層

## 📋 目的

此模組提供整個系統的共享組件，包含：
- 共享庫 (libs)
- TypeScript 類型定義 (types)
- CLI 工具 (cli)
- 模板 (templates)
- 規範 schemas (canonical-schemas)
- pnpm workspace 包 (packages)

## 🎯 核心功能

### 1. **Libraries** - 共享庫
可重複使用的代碼庫：
- 工具函數 (utilities)
- 驗證器 (validators)
- 轉換器 (transformers)
- 通用邏輯

### 2. **Types** - TypeScript 類型
全局類型定義：
- 治理類型 (governance types)
- 平台類型 (platform types)
- 應用類型 (application types)
- 共享接口

### 3. **CLI Tools** - 命令行工具
開發和運維工具：
- 模組生成器
- 配置驗證器
- 部署工具
- 診斷工具

### 4. **Templates** - 模板
標準化模板：
- 模組 README 模板
- CI/CD 模板
- 配置文件模板
- 文檔模板

### 5. **Canonical Schemas** - 規範 Schemas
標準數據結構：
- API schemas
- Event schemas
- Data schemas
- Configuration schemas

### 6. **Packages** - pnpm Workspace 包
共享 npm 包：
- `@core/api` - 核心 API 客戶端
- `@core/auth` - 認證庫
- `@core/feature-flags` - 功能開關
- `@core/telemetry` - 遙測
- `@core/ui-components` - UI 組件庫

## 📁 目錄結構

```
10-shared/
├── libs/                     # 共享庫
│   ├── utilities/            # 工具函數
│   ├── validators/           # 驗證器
│   └── transformers/         # 轉換器
├── types/                    # TypeScript 類型
│   ├── governance/           # 治理類型
│   ├── platform/             # 平台類型
│   └── application/          # 應用類型
├── cli/                      # CLI 工具
│   ├── module-generator/     # 模組生成器
│   ├── config-validator/     # 配置驗證器
│   └── deployment-tool/      # 部署工具
├── templates/                # 模板
│   ├── module-readme-template.md
│   ├── ci-stub/              # CI pipeline 模板
│   └── config-templates/     # 配置模板
├── canonical-schemas/        # 規範 Schemas
│   ├── api/                  # API schemas
│   ├── events/               # Event schemas
│   └── data/                 # Data schemas
├── packages/                 # pnpm workspace 包
│   ├── core-api/             # @core/api
│   ├── core-auth/            # @core/auth
│   ├── feature-flags/        # @core/feature-flags
│   ├── telemetry/            # @core/telemetry
│   └── ui-components/        # @core/ui-components
├── module.yaml               # 本模組元數據
└── README.md                 # 本文件
```

## 🚀 使用方式

### 使用共享庫

```typescript
import { validateEmail, formatDate } from '@shared/utilities';
import { GovernancePolicy } from '@shared/types/governance';
import { transform } from '@shared/transformers';

// 使用工具函數
const isValid = validateEmail('user@example.com');

// 使用類型
const policy: GovernancePolicy = {
  name: 'policy-001',
  // ...
};

// 使用轉換器
const result = transform(data);
```

### 使用 CLI 工具

```bash
# 生成新模組
pnpm shared:cli:generate-module --name my-new-module

# 驗證配置
pnpm shared:cli:validate-config ./module.yaml

# 部署工具
pnpm shared:cli:deploy --environment dev
```

### 使用模板

```bash
# 複製 README 模板
cp 10-shared/templates/module-readme-template.md ./new-module/README.md

# 複製 CI 模板
cp -r 10-shared/templates/ci-stub ./new-module/ci/
```

### 使用 Packages

```bash
# 安裝共享包
pnpm add @core/api @core/auth

# 在代碼中使用
import { ApiClient } from '@core/api';
import { authenticate } from '@core/auth';
```

## 📦 Packages 詳情

### @core/api
核心 API 客戶端

```typescript
import { ApiClient } from '@core/api';

const client = new ApiClient({
  baseURL: 'https://api.example.com',
  auth: token
});

const data = await client.get('/endpoint');
```

### @core/auth
認證和授權庫

```typescript
import { authenticate, authorize } from '@core/auth';

const user = await authenticate(credentials);
const hasAccess = authorize(user, 'resource:action');
```

### @core/feature-flags
功能開關管理

```typescript
import { useFeatureFlag } from '@core/feature-flags';

if (useFeatureFlag('new-feature')) {
  // 新功能代碼
}
```

### @core/telemetry
遙測和追蹤

```typescript
import { track, metric } from '@core/telemetry';

track('user.login', { userId: user.id });
metric('api.latency', responseTime);
```

### @core/ui-components
共享 UI 組件庫

```typescript
import { Button, Card, Modal } from '@core/ui-components';

function MyComponent() {
  return (
    <Card>
      <Button onClick={handleClick}>Click Me</Button>
    </Card>
  );
}
```

## 🔧 開發

### 添加新的共享庫

1. 在 `libs/` 下創建新目錄
2. 實現功能
3. 添加測試
4. 更新 exports

### 添加新的類型定義

1. 在 `types/` 下創建 `.ts` 文件
2. 定義類型和接口
3. 導出類型
4. 添加文檔註釋

### 創建新的 CLI 工具

1. 在 `cli/` 下創建新目錄
2. 實現 CLI 邏輯
3. 添加到 package.json scripts
4. 編寫使用文檔

### 創建新的 Package

1. 在 `packages/` 下創建新目錄
2. 初始化 package.json
3. 實現功能
4. 添加到 pnpm workspace

## 📊 測試

```bash
# 運行所有測試
pnpm test

# 運行特定包的測試
pnpm test:package @core/api

# 運行覆蓋率測試
pnpm test:coverage
```

## 📝 貢獻指南

1. Fork 倉庫
2. 創建功能分支
3. 實現功能並添加測試
4. 確保測試通過
5. 提交 PR

## 👥 所有者

- **Team**: Platform Core
- **Contact**: platform-core@example.com
- **Slack**: #platform-core

## 📚 相關文檔

- [共享庫 API 文檔](../12-documentation/api-reference/shared-libs/)
- [類型定義參考](../12-documentation/api-reference/types/)
- [CLI 工具指南](../12-documentation/guides/cli-tools/)

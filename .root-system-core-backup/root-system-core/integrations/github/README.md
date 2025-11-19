# GitHub 整合模組

## 概述

此模組提供 GitHub 倉庫與治理平台的自動化整合功能，實現：

- **GitHub 事件監聽** - 監聽 commits、PRs、merges 等事件
- **自動治理觸發** - 當程式碼變更時自動執行治理檢查
- **CI/CD 整合** - 將供應鏈安全工作流整合到 GitHub Actions
- **狀態同步** - 將治理結果回報到 GitHub（狀態檢查、評論）
- **配置自動注入** - 從倉庫讀取治理配置並自動應用

## 架構

```
core/integrations/github/
├── types.ts              # 型別定義
├── webhookReceiver.ts    # Webhook 接收器
├── githubEventHandler.ts # GitHub 事件處理器
├── statusReporter.ts     # 狀態回報器
├── integration.ts        # 整合初始化
└── index.ts             # 模組導出
```

## 快速開始

### 1. 初始化整合

```typescript
import { initializeGitHubIntegration, getDefaultGitHubConfig } from '@/core/integrations/github';

// 使用預設配置
const config = getDefaultGitHubConfig();

// 或自定義配置
const customConfig = {
  governance: {
    enabled: true,
    autoTriggerOnPush: true,
    autoTriggerOnPR: true,
    requireStatusCheck: true,
    statusCheckContext: 'governance/compliance',
    autoCommentOnPR: true,
    autoLabelOnIssues: true,
    governanceRules: {
      enforceNamingConventions: true,
      enforceCodeOwnership: true,
      enforceSecurityScans: true,
      enforceComplianceChecks: true
    }
  },
  api: {
    apiUrl: 'https://api.github.com',
    owner: 'root-gov-dev',
    repo: 'ArchitectSparkPrototypeDev',
    token: process.env.GITHUB_TOKEN,
    webhookSecret: process.env.GITHUB_WEBHOOK_SECRET
  }
};

initializeGitHubIntegration(customConfig);
```

### 2. 設置 GitHub Webhook

在 GitHub 倉庫設置中配置 Webhook：

1. 前往倉庫 Settings → Webhooks → Add webhook
2. **Payload URL**: `https://your-domain.com/api/github/webhook`
3. **Content type**: `application/json`
4. **Secret**: 設置 webhook secret（與 `GITHUB_WEBHOOK_SECRET` 環境變數一致）
5. **Events**: 選擇以下事件
   - Push events
   - Pull requests
   - Pull request reviews
   - Workflow runs
   - Check runs
   - Commit comments

### 3. 接收 Webhook 事件

```typescript
import { githubWebhookReceiver } from '@/core/integrations/github';

// 在你的 API 端點中
app.post('/api/github/webhook', async (req, res) => {
  try {
    await githubWebhookReceiver.receiveWebhook(
      req.headers as Record<string, string>,
      req.body
    );
    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook processing failed:', error);
    res.status(500).send('Internal Server Error');
  }
});
```

## 事件處理流程

```
GitHub Event
    ↓
Webhook Receiver (驗證、解析)
    ↓
Event Bus (globalEventBus)
    ↓
GitHub Event Handler (轉換為治理事件)
    ↓
Governance Trigger (執行治理流程)
    ↓
Status Reporter (回報結果到 GitHub)
```

## 支援的事件

### Push 事件

當程式碼推送到倉庫時：

- 自動觸發合規檢查
- 檢測程式碼變更並執行安全掃描
- 驗證命名規範

### Pull Request 事件

當 PR 開啟、更新或合併時：

- **opened/synchronize**: 執行全面的治理檢查和安全掃描
- **closed (merged)**: 觸發演化檢查，確保沒有衝突

### Workflow Run 事件

監控 GitHub Actions 工作流程：

- 失敗時觸發治理事件
- 自動分析失敗原因

### Check Run 事件

整合其他檢查工具的結果：

- 收集所有檢查結果
- 統一治理決策

## 狀態回報

### 狀態檢查

```typescript
import { GitHubStatusReporter } from '@/core/integrations/github';

const reporter = new GitHubStatusReporter(config.api);

await reporter.reportStatusCheck('commit-sha', {
  context: 'governance/compliance',
  state: 'success',
  description: '所有治理檢查通過',
  target_url: 'https://your-dashboard.com/reports/123'
});
```

### PR 評論

```typescript
await reporter.commentOnPR(123, `
## 治理檢查報告

✅ 命名規範: 通過
✅ 代碼所有權: 通過
⚠️ 安全掃描: 發現 2 個警告
✅ 合規檢查: 通過

詳細報告: https://your-dashboard.com/reports/456
`);
```

### 自動標籤

```typescript
await reporter.addLabels(123, [
  'governance:approved',
  'security:reviewed',
  'compliance:passed'
]);
```

## 環境變數

```bash
# GitHub API
GITHUB_API_URL=https://api.github.com
GITHUB_OWNER=root-gov-dev
GITHUB_REPO=ArchitectSparkPrototypeDev
GITHUB_TOKEN=ghp_xxxxxxxxxxxxx

# Webhook
GITHUB_WEBHOOK_SECRET=your-webhook-secret
```

## 配置選項

### Governance Config

- `enabled`: 啟用/停用整合
- `autoTriggerOnPush`: Push 時自動觸發
- `autoTriggerOnPR`: PR 時自動觸發
- `requireStatusCheck`: 需要狀態檢查
- `statusCheckContext`: 狀態檢查的上下文名稱
- `autoCommentOnPR`: 自動在 PR 上添加評論
- `autoLabelOnIssues`: 自動添加標籤
- `governanceRules`: 治理規則配置

### API Config

- `token`: GitHub Personal Access Token
- `apiUrl`: GitHub API URL
- `webhookSecret`: Webhook 密鑰
- `owner`: 倉庫所有者
- `repo`: 倉庫名稱

## 安全性

- **Webhook 驗證**: 使用 HMAC-SHA256 驗證 webhook 簽名
- **Token 保護**: GitHub Token 應該存儲在環境變數或密鑰管理系統中
- **權限控制**: Token 應該只有必要的權限（repo, workflow）

## 故障排除

### Webhook 未觸發

1. 檢查 GitHub Webhook 配置
2. 驗證 Payload URL 是否可訪問
3. 檢查 webhook secret 是否正確

### 狀態回報失敗

1. 驗證 GitHub Token 權限
2. 檢查 API URL 配置
3. 確認 commit SHA 有效

### 事件未處理

1. 檢查事件類型是否支援
2. 驗證事件處理器是否正確註冊
3. 查看日誌獲取詳細錯誤信息

## 日誌

所有操作都會記錄到治理日誌系統：

```typescript
import { governanceLogger } from '@/core/observability/governanceLogger';

// 查看 GitHub 整合日誌
governanceLogger.info('GitHub 事件已處理', { eventType, repository });
```

## 擴展

### 添加自定義事件處理

```typescript
import { BaseEventHandler } from '@/core/governance/pipelines/eventBus';

class CustomGitHubEventHandler extends BaseEventHandler {
  protected supportedEventTypes = ['github:custom'];
  protected priority = 90;
  protected name = 'CustomGitHubEventHandler';

  async handle(event: any): Promise<void> {
    // 自定義處理邏輯
  }
}

// 註冊處理器
globalEventBus.subscribe(new CustomGitHubEventHandler());
```

## 相關文檔

- [治理觸發器](../../governance/triggers/README.md)
- [事件總線](../../governance/pipelines/README.md)
- [供應鏈安全](../../supplychain/README.md)

# Core Integrations

外部系統整合模組，連接治理平台與外部系統（GitHub、Architect 等）。

## 📁 目錄結構

```
integrations/
├── github/              # GitHub 倉庫自動化整合
│   ├── webhookListener.ts      # Webhook 事件監聽器
│   ├── statusReporter.ts       # 狀態回報器
│   ├── configInjector.ts       # 配置自動注入
│   ├── dashboardAPI.ts         # 監控儀表板 API
│   ├── githubEventHandler.ts   # 事件處理器
│   ├── webhookReceiver.ts      # Webhook 接收器
│   └── types.ts                # 類型定義
│
├── architect/           # Architect 藍圖層整合
│   └── policyLoader.ts         # 政策加載器
│
└── index.ts            # 統一導出
```

## 🎯 GitHub 整合

### 功能概述

GitHub 整合提供完整的倉庫自動化能力：

1. **事件監聽** - 監聽 commits、PRs、merges 等事件
2. **自動治理** - 當代碼變更時自動執行治理檢查
3. **CI/CD 整合** - 與 GitHub Actions 工作流整合
4. **狀態同步** - 將治理結果回報到 GitHub
5. **配置注入** - 從倉庫讀取治理配置並自動應用
6. **監控儀表板** - 提供 REST API 查看治理狀態

### 使用方式

```typescript
import {
  githubWebhookListener,
  githubStatusReporter,
  githubConfigInjector,
  dashboardAPI,
} from './integrations/github';

// 處理 Webhook 事件
const result = await githubWebhookListener.handleWebhookEvent(event);

// 報告治理結果到 PR
await githubStatusReporter.reportGovernanceResultsToPR('owner', 'repo', 123, {
  conflictsDetected: 2,
  conflictsResolved: 2,
  validationsPassed: 10,
  validationsFailed: 0,
  autoRepairApplied: true,
});

// 加載配置
await githubConfigInjector.loadConfigFromRepository('owner', 'repo');

// 獲取儀表板數據
const summary = await dashboardAPI.getSummary();
```

### 事件流程

```
GitHub Event
    ↓
webhookListener.handleWebhookEvent()
    ↓
globalEventBus.publish()
    ↓
githubEventHandler.handle()
    ↓
governanceTrigger.triggerGovernanceEvent()
    ↓
[執行治理檢查]
    ↓
statusReporter.reportGovernanceResultsToPR()
    ↓
GitHub PR Comment / Status Check
```

## 🏗️ Architect 整合

### 功能概述

Architect 整合將藍圖層（architect/）的政策定義連接到實現層（core/）：

1. **政策加載** - 從 architect/ 讀取政策配置
2. **級別管理** - 管理 L1-L5 演化級別
3. **配置轉換** - 將 Architect 配置轉換為 Core 格式
4. **升級檢查** - 檢查是否可以升級到下一級別

### 使用方式

```typescript
import { architectPolicyLoader } from './integrations/architect';

// 加載 L1 政策
const result = await architectPolicyLoader.loadPolicies('L1-embryonic');

// 檢查當前級別
const currentLevel = architectPolicyLoader.getCurrentLevel();

// 檢查升級準備度
const upgradeCheck = await architectPolicyLoader.canUpgradeToNextLevel();

// 升級到下一級別
if (upgradeCheck.canUpgrade) {
  await architectPolicyLoader.upgradeToNextLevel();
}

// 轉換為 Core 配置
const coreConfig = architectPolicyLoader.convertToCorConfig(result.config);
```

### Architect 級別映射

| Architect Level | Core Version | 狀態      |
| --------------- | ------------ | --------- |
| L1-embryonic    | v1.x         | ✅ 實現   |
| L2-juvenile     | v2.x         | 🚧 規劃中 |
| L3-adolescent   | v3.x         | 📋 未來   |
| L4-mature       | v4.x         | 📋 未來   |
| L5-transcendent | v5.x         | 📋 願景   |

## 🔗 整合架構

```
┌─────────────────────────────────────────────────────┐
│                   GitHub Actions                     │
│              (CI/CD 執行層)                          │
└────────────────┬────────────────────────────────────┘
                 │
                 ↓ Webhook
┌─────────────────────────────────────────────────────┐
│              core/integrations/github/               │
│          (GitHub 自動化整合層)                       │
│                                                       │
│  • webhookListener   (接收事件)                      │
│  • githubEventHandler (處理事件)                     │
│  • statusReporter    (回報狀態)                      │
│  • configInjector    (配置注入)                      │
│  • dashboardAPI      (監控 API)                      │
└────────────────┬────────────────────────────────────┘
                 │
                 ↓ 觸發治理
┌─────────────────────────────────────────────────────┐
│              core/governance/                        │
│          (治理引擎實現層)                            │
│                                                       │
│  • eventBus          (事件總線)                      │
│  • governanceTrigger (治理觸發器)                    │
│  • conflictDetector  (衝突偵測)                      │
│  • evolutionEngine   (演化引擎)                      │
└────────────────┬────────────────────────────────────┘
                 │
                 ↓ 應用政策
┌─────────────────────────────────────────────────────┐
│           core/integrations/architect/               │
│          (Architect 整合層)                          │
│                                                       │
│  • policyLoader      (政策加載器)                    │
└────────────────┬────────────────────────────────────┘
                 │
                 ↓ 讀取配置
┌─────────────────────────────────────────────────────┐
│              architect/                              │
│          (藍圖和政策定義層)                          │
│                                                       │
│  • L1-embryonic/     (Level 1 規範)                 │
│  • L2-juvenile/      (Level 2 規範)                 │
│  • policies/         (政策定義)                      │
└─────────────────────────────────────────────────────┘
```

## 📊 監控儀表板 API

### 端點

```
GET /api/dashboard/summary
    獲取整體摘要

GET /api/dashboard/events
    獲取事件歷史

GET /api/dashboard/governance/:eventId
    獲取治理執行詳情

GET /api/dashboard/stats
    獲取實時統計

GET /api/dashboard/health
    獲取系統健康狀態

GET /api/dashboard/metrics
    獲取指標數據

POST /api/dashboard/trigger
    手動觸發治理檢查
```

### 響應示例

```json
{
  "status": "healthy",
  "timestamp": 1730678748296,
  "governance": {
    "totalEvents": 42,
    "pendingEvents": 0,
    "executionHistory": 42,
    "lastExecutionTime": 1730678700000
  },
  "github": {
    "totalWebhooks": 156,
    "processedWebhooks": 150,
    "failedWebhooks": 6,
    "governanceTriggered": 120,
    "averageDuration": 245
  },
  "eventBus": {
    "totalEventsProcessed": 1240,
    "eventsInQueue": 0,
    "activeHandlers": 0,
    "errorRate": 0.02,
    "throughput": 4.5
  }
}
```

## 🚀 快速開始

### 1. 初始化整合

```typescript
// 加載 Architect L1 政策
await architectPolicyLoader.loadPolicies('L1-embryonic');

// 從 GitHub 倉庫加載配置
await githubConfigInjector.loadConfigFromRepository('root-gov-dev', 'ArchitectSparkPrototypeDev');
```

### 2. 設置 Webhook 監聽

```typescript
// 配置 Webhook 監聽器
githubWebhookListener.updateConfig({
  enabled: true,
  autoTriggerGovernance: true,
  monitoredEvents: ['push', 'pull_request', 'workflow_run'],
});
```

### 3. 啟動監控儀表板

```typescript
// 獲取儀表板數據
const summary = await dashboardAPI.getSummary();
console.log('系統狀態:', summary.status);
console.log('治理事件總數:', summary.governance.totalEvents);
```

## 🔧 配置

### GitHub 整合配置

```typescript
export interface WebhookListenerConfig {
  enabled: boolean;
  autoTriggerGovernance: boolean;
  monitoredEvents: GitHubEventType[];
  ignorePatterns: string[];
  requireSignatureVerification: boolean;
}
```

### Architect 政策配置

```typescript
export interface ArchitectPolicyConfig {
  level: ArchitectLevel;
  version: string;
  gates: {
    security: GateConfig;
    compliance: GateConfig;
    performance: GateConfig;
    supplyChain: GateConfig;
  };
  modules: string[];
  capabilities: {
    autoHealing: boolean;
    selfEvolution: boolean;
    adaptiveLearning: boolean;
  };
}
```

## 📝 開發指南

### 添加新的整合

1. 在 `integrations/` 下創建新目錄
2. 實現整合邏輯
3. 導出到 `integrations/index.ts`
4. 更新此 README

### 測試整合

```bash
# 測試 GitHub 整合
npm run test:integration:github

# 測試 Architect 整合
npm run test:integration:architect
```

## 🐛 故障排除

### Webhook 事件未觸發治理

檢查：

1. `webhookListener.config.enabled` 是否為 `true`
2. `webhookListener.config.autoTriggerGovernance` 是否為 `true`
3. 事件類型是否在 `monitoredEvents` 列表中

### 政策加載失敗

檢查：

1. Architect 配置文件路徑是否正確
2. 配置文件格式是否有效
3. 是否有讀取權限

## 📚 相關文檔

- [INTEGRATION_PLAN.md](../../INTEGRATION_PLAN.md) - 整合方案總覽
- [core/governance/README.md](../governance/README.md) - 治理引擎文檔
- [architect/README.md](../../architect/README.md) - Architect 藍圖文檔
- [.github/workflows/governance.yml](../../.github/workflows/governance.yml) - GitHub Actions 工作流

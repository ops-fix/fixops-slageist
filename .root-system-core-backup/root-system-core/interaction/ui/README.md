# Core Interaction UI Components

治理平台核心交互 UI 組件庫

## 組件概述

### GovernanceDashboard

主要的治理儀表板組件，提供：

- 實時指標顯示（模組數、合規率、事件數等）
- 治理提示面板
- 系統狀態監控
- 最近活動記錄

**使用方式：**

```tsx
import { GovernanceDashboard } from '@/core/interaction/ui';

<GovernanceDashboard
  title="治理平台儀表板"
  showMetrics={true}
  showPrompts={true}
  refreshInterval={30000}
  onRefresh={() => console.log('刷新')}
/>;
```

### EnhancedGovernancePrompt

增強型治理提示組件，支持：

- 自動追踪提示顯示
- 多種動作類型（導航、配置、執行、通知、關閉）
- 執行狀態指示
- 可自定義樣式

**使用方式：**

```tsx
import { EnhancedGovernancePrompt } from '@/core/interaction/ui';

<EnhancedGovernancePrompt
  prompt={governancePrompt}
  context={{ module: 'security' }}
  onActionExecuted={(action, result) => console.log('動作執行', action, result)}
  onPromptDismissed={id => console.log('提示關閉', id)}
  autoTrack={true}
/>;
```

### GovernancePromptContainer

治理提示容器，用於管理多個提示：

- 自動管理提示的顯示/隱藏
- 限制同時顯示的提示數量
- 統一的提示追踪

**使用方式：**

```tsx
import { GovernancePromptContainer } from '@/core/interaction/ui';

<GovernancePromptContainer
  prompts={governancePrompts}
  context={{ dashboardView: true }}
  maxDisplay={5}
  autoTrack={true}
/>;
```

## 架構整合

這些組件設計為與 core 架構無縫整合：

### 依賴關係

```
core/interaction/ui/
├── governanceDashboard.tsx    → core/observability/governanceLogger
├── governancePromptPanel.tsx  → core/modules/promptTracker
└── types.ts                   → core/governance/meta/governanceMeta
```

### 數據流

```
[治理系統] → [事件總線] → [UI 組件] → [用戶操作] → [治理觸發器]
```

## 樣式系統

組件使用 Tailwind CSS 類名，確保：

- 響應式設計（mobile-first）
- 主題一致性
- 可訪問性（accessibility）
- 動畫流暢性

## 性能優化

- 使用 React.memo 避免不必要的重渲染
- 實施虛擬化列表（當提示數量較多時）
- 延遲加載（lazy loading）重型組件
- 自動清理定時器和訂閱

## 擴展指南

### 添加新的儀表板小部件

1. 在 `governanceDashboard.tsx` 中創建新組件
2. 更新 `GovernanceDashboardProps` 接口
3. 在主組件中集成新小部件

### 添加新的提示動作類型

1. 在 `../../governance/meta/governanceMeta.ts` 中擴展 `PromptAction` 類型
2. 在 `governancePromptPanel.tsx` 的 `executeAction` 中添加處理邏輯
3. 更新按鈕文本映射

## 測試

```bash
# 運行組件測試
npm run test:ui

# 運行視覺回歸測試
npm run test:visual
```

## 相關文檔

- [治理元數據](../../governance/meta/README.md)
- [提示追踪器](../../modules/promptTracker.ts)
- [觀察性日誌](../../observability/governanceLogger.ts)

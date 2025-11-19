# 自動化應用階級體系

# Automation Application Layer Hierarchy

**位置**: `regulatory-agency-proxy/automation-layers/`  
**主體**: 從 `src/` 轉移過來的前端自動化應用  
**日期**: 2025-11-04

---

## 📋 概述

此目錄結構按照功能職責將前端自動化應用分為 5 個階級層次，每層都通過符號鏈接指向實際的源代碼位置（`web/apps/console/src/`）。

---

## 🏗️ 階級架構

### L0-Foundation（基礎層）

**職責**: 提供最基礎的工具、Hook 和 UI 組件

**包含內容**:

- `lib/` - 工具函數庫（utils.ts）
- `hooks/` - React Hooks（useAIArchitect, use-mobile, use-toast）
- `ui-components/` - 基礎 UI 組件（shadcn/ui）
  - 40+ 個 UI 組件（Button, Input, Card, Badge, etc.）
  - 互動組件 vs 展示組件
  - 群組組件（toggle-group, radio-group）

**特點**:

- ✅ 零業務邏輯
- ✅ 高度可復用
- ✅ 純函數和組件
- ✅ 無外部依賴（除了 React 和 Radix UI）

---

### L1-Core（核心層）

**職責**: 定義領域模型、架構模式和配置

**包含內容**:

- `domain/` - 領域驅動設計（DDD）
  - `entities/` - 領域實體
  - `usecases/` - 業務用例
- `architecture/` - 架構層
  - `api/` - API 層定義
  - `layouts/` - 布局組件
  - `providers/` - Provider 組件
- `config/` - 配置文件
  - `auditConfig.ts` - 審計配置
  - `eventAuditConfig.ts` - 事件審計配置
  - `governanceAuditConfig.ts` - 治理審計配置
  - `promptSystemConfig.ts` - 提示系統配置

**特點**:

- ✅ 定義業務規則
- ✅ 獨立於具體實現
- ✅ 清晰的領域邊界
- ✅ 配置與代碼分離

---

### L2-Services（服務層）

**職責**: 提供 API 通信、狀態管理和應用級服務

**包含內容**:

- `services/` - 服務層
  - `api/` - API 服務
    - `client.ts` - API 客戶端
    - `interceptors.ts` - 請求/響應攔截器
    - `types.ts` - API 類型定義
    - `modules/` - API 模塊（auth, canonical, user）
- `store/` - 狀態管理（Redux Toolkit）
  - `index.ts` - Store 配置
  - `hooks.ts` - Store Hooks
  - `slices/` - Redux Slices（authSlice）
- `app-providers/` - 應用級 Provider
  - `app-providers.tsx` - 應用提供者配置

**特點**:

- ✅ 封裝外部通信
- ✅ 管理全局狀態
- ✅ 提供橫切關注點（認證、錯誤處理）
- ✅ 與 L1 核心層的業務邏輯解耦

---

### L3-Features（功能層）

**職責**: 實現具體的業務功能和用戶界面

**包含內容**:

- `features/` - 功能模塊
  - `canonical/` - 規範功能
  - `user/` - 用戶功能
- `pages/` - 頁面組件
  - `Home.tsx` - 首頁
  - `Dashboard.tsx` - 儀表板
  - `Dashboard/` - 儀表板子模塊
  - `AIArchitectDemo.tsx` - AI 架構師演示
  - `MarketplacePage.tsx` - 市場頁面
- `routes/` - 路由配置
  - `index.tsx` - 路由入口
  - `routes.config.ts` - 路由配置
- `components/` - 業務組件
  - `AIArchitectPanel.tsx` - AI 架構師面板
  - `AIGovernanceDashboard.tsx` - AI 治理儀表板
  - `ComplianceScanner.tsx` - 合規掃描器
  - `EnhancedGovernancePrompt.tsx` - 增強治理提示
  - `SystemStatus.tsx` - 系統狀態
  - `marketplace/` - 市場組件

**特點**:

- ✅ 實現具體功能
- ✅ 組合 L0-L2 層的能力
- ✅ 面向最終用戶
- ✅ 高度模塊化

---

### L4-Intelligence（智能層）

**職責**: AI 驅動的智能功能和自動化

**包含內容**:

- `ai-architect/` - AI 架構師模塊
  - `config/` - AI 配置
  - `core/` - AI 核心邏輯
  - `generators/` - 代碼生成器
  - `governance/` - AI 治理規則
  - `modules/` - AI 模塊
    - `gov-ai-validator/` - AI 驗證器
    - `gov-ai-writer/` - AI 寫入器
  - `orchestrator/` - AI 編排器

**特點**:

- ✅ AI 驅動的自動化
- ✅ 智能代碼生成
- ✅ 自動化治理
- ✅ 與 OpenAI/LangChain 集成

---

## 🔗 依賴關系

```
L4-Intelligence (AI 智能)
    ↓ 使用
L3-Features (業務功能)
    ↓ 使用
L2-Services (API & 狀態)
    ↓ 使用
L1-Core (領域 & 架構)
    ↓ 使用
L0-Foundation (基礎工具 & UI)
```

**規則**:

- ✅ 上層可以依賴下層
- ❌ 下層不能依賴上層
- ✅ 同層之間可以協作
- ✅ 跨層調用需要通過定義好的接口

---

## 📊 層級統計

| 層級            | 目錄數 | 文件數（估算） | 主要技術                    |
| --------------- | ------ | -------------- | --------------------------- |
| L0-Foundation   | 3      | ~60            | React, Radix UI, TypeScript |
| L1-Core         | 3      | ~20            | DDD, TypeScript, Zod        |
| L2-Services     | 3      | ~15            | Axios, Redux Toolkit        |
| L3-Features     | 4      | ~80            | React, React Router         |
| L4-Intelligence | 1      | ~25            | OpenAI, LangChain, AI       |
| **總計**        | **14** | **~200**       | **Full Stack TypeScript**   |

---

## 🎯 使用指南

### 查看特定層級

```bash
# 查看基礎層
cd automation-layers/L0-Foundation
ls -la

# 查看智能層
cd automation-layers/L4-Intelligence/ai-architect
```

### 理解依賴流

1. 從 L0 開始，了解基礎工具
2. 查看 L1，理解領域模型
3. 學習 L2，掌握服務通信
4. 探索 L3，了解功能實現
5. 研究 L4，學習 AI 智能化

### 開發新功能

1. **使用 L0** 的 UI 組件和 Hooks
2. **遵循 L1** 的領域規則
3. **調用 L2** 的 API 服務
4. **在 L3** 實現功能
5. **利用 L4** 增強智能化

---

## 🔍 實際文件位置

所有符號鏈接都指向：

```
../../web/apps/console/src/
```

這意味著：

- 修改符號鏈接中的文件 = 直接修改源代碼
- 這個階級結構僅用於**組織和理解**代碼架構
- 實際的構建和運行仍然使用 `web/apps/console/`

---

## 🚀 下一步

### 開發者

1. 閱讀此文檔，理解階級架構
2. 從 L0 開始，熟悉基礎組件
3. 逐層向上，掌握完整應用

### 架構師

1. 使用此結構審查代碼組織
2. 確保依賴關系符合規則
3. 指導團隊按層開發

### DevOps

1. 理解應用結構
2. 配置構建流程
3. 設置監控和日誌

---

## 📚 相關文檔

- [UI 組件分類](../web/apps/console/UI_COMPONENTS_CLASSIFICATION.md)
- [遷移文檔](../web/apps/console/MIGRATION_FROM_SRC.md)
- [Console 應用 README](../web/apps/console/README.md)

---

**創建時間**: 2025-11-04  
**維護者**: Platform Engineering Team  
**用途**: 代碼組織和架構理解

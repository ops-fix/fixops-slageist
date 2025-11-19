# 前端源碼遷移文檔

## 遷移摘要

**日期**: 2025-11-04  
**來源**: `/workspaces/regulatory-agency-proxy/src/`  
**目標**: `/workspaces/regulatory-agency-proxy/regulatory-agency-proxy/web/apps/console/src/`  
**遷移文件數**: 200

## 遷移原因

將前端 React 應用從項目根目錄的 `src` 遷移到 `regulatory-agency-proxy/web/apps/console/src`，以：

1. **更好的組織結構**: 將前端代碼與後端服務分離
2. **清晰的職責劃分**: web/apps/console 專門用於前端控制台應用
3. **符合 monorepo 架構**: regulatory-agency-proxy 作為統一的項目容器
4. **便於維護**: 前後端代碼獨立管理

## 目錄結構映射

```
src/                                    → regulatory-agency-proxy/web/apps/console/src/
├── App.tsx                             → App.tsx (主應用組件)
├── main.tsx                            → main.tsx (應用入口)
├── ai-architect/                       → ai-architect/ (AI 架構師模塊)
├── app/                                → app/ (應用提供者)
├── architecture/                       → architecture/ (架構層)
│   ├── api/                            → API 層
│   ├── layouts/                        → 布局組件
│   └── providers/                      → 提供者組件
├── components/                         → components/ (UI 組件)
│   ├── ui/                             → UI 基礎組件 (shadcn/ui)
│   ├── marketplace/                    → 市場組件
│   ├── AIArchitectPanel.tsx            → AI 架構師面板
│   ├── AIGovernanceDashboard.tsx       → AI 治理儀表板
│   ├── ComplianceScanner.tsx           → 合規掃描器
│   ├── EnhancedGovernancePrompt.tsx    → 增強治理提示
│   └── SystemStatus.tsx                → 系統狀態
├── config/                             → config/ (配置文件)
│   ├── auditConfig.ts                  → 審計配置
│   ├── eventAuditConfig.ts             → 事件審計配置
│   ├── eventTrackingConfig.ts          → 事件追蹤配置
│   ├── governanceAuditConfig.ts        → 治理審計配置
│   └── promptSystemConfig.ts           → 提示系統配置
├── domain/                             → domain/ (領域層)
│   ├── entities/                       → 實體
│   └── usecases/                       → 用例
├── features/                           → features/ (功能模塊)
│   ├── canonical/                      → 規範功能
│   └── user/                           → 用戶功能
├── hooks/                              → hooks/ (React Hooks)
│   ├── useAIArchitect.ts               → AI 架構師 Hook
│   ├── use-mobile.tsx                  → 移動端 Hook
│   └── use-toast.ts                    → Toast Hook
├── lib/                                → lib/ (工具庫)
│   └── utils.ts                        → 工具函數
├── pages/                              → pages/ (頁面組件)
│   ├── Home.tsx                        → 首頁
│   ├── Dashboard.tsx                   → 儀表板
│   ├── Dashboard/                      → 儀表板模塊
│   ├── AIArchitectDemo.tsx             → AI 架構師演示
│   └── MarketplacePage.tsx             → 市場頁面
├── routes/                             → routes/ (路由配置)
│   ├── index.tsx                       → 路由入口
│   └── routes.config.ts                → 路由配置
├── services/                           → services/ (服務層)
│   └── api/                            → API 服務
│       ├── client.ts                   → API 客戶端
│       ├── interceptors.ts             → 攔截器
│       ├── types.ts                    → 類型定義
│       └── modules/                    → API 模塊
│           ├── auth.ts                 → 認證 API
│           ├── canonical.ts            → 規範 API
│           └── user.ts                 → 用戶 API
├── store/                              → store/ (狀態管理)
│   ├── index.ts                        → Store 入口
│   ├── hooks.ts                        → Store Hooks
│   └── slices/                         → Redux Slices
│       └── authSlice.ts                → 認證 Slice
├── shadcn.css                          → shadcn.css (樣式文件)
├── github-models-example.ts            → github-models-example.ts (GitHub Models 示例)
├── KB.md                               → KB.md (知識庫)
└── README.md                           → README.md (說明文檔)
```

## 技術棧

### 前端框架

- **React 18+**: 主要 UI 框架
- **TypeScript**: 類型安全
- **Vite**: 構建工具

### UI 組件庫

- **shadcn/ui**: 基礎 UI 組件
- **Tailwind CSS**: 樣式框架

### 狀態管理

- **Redux Toolkit**: 全局狀態管理
- **React Router**: 路由管理

### API 通信

- **Axios**: HTTP 客戶端
- **OpenAI API**: AI 功能集成
- **LangChain**: AI 鏈式調用

## 關鍵組件說明

### 1. AI 架構師模塊 (`ai-architect/`)

包含 AI 驅動的架構設計和治理功能：

- 代碼生成器
- 治理規則引擎
- AI 模型集成

### 2. 合規與治理 (`components/`)

- **ComplianceScanner**: 自動化合規檢查
- **AIGovernanceDashboard**: 治理指標可視化
- **EnhancedGovernancePrompt**: AI 增強的治理建議

### 3. 市場模塊 (`components/marketplace/`)

- **MarketplaceList**: 應用市場列表
- **MarketplaceCard**: 應用卡片
- **MarketplaceSearch**: 搜索功能
- **MarketplaceFilter**: 過濾功能

### 4. 領域驅動設計 (`domain/`)

採用 DDD 架構：

- **entities**: 領域實體
- **usecases**: 業務用例

## 下一步

### 1. 更新配置文件

需要更新以下配置以反映新的目錄結構：

- `vite.config.ts`
- `tsconfig.json`
- `package.json`

### 2. 更新導入路徑

如果有任何文件使用絕對路徑 `@/` 別名，確保 tsconfig 中的 paths 配置正確：

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### 3. 環境變量

確保環境變量配置正確：

- `.env.development`
- `.env.production`
- `.env.example`

### 4. 構建腳本

更新 package.json 中的構建和開發腳本，指向新的目錄。

## 驗證清單

- [x] 所有 200 個文件已成功遷移
- [x] 目錄結構保持完整
- [ ] 導入路徑需要驗證
- [ ] 配置文件需要更新
- [ ] 構建腳本需要測試
- [ ] 開發服務器需要測試

## 注意事項

1. **不要直接刪除原始 `src` 目錄**，在驗證新位置的代碼可以正常運行後再刪除
2. **檢查所有硬編碼路徑**，確保它們指向新的位置
3. **更新 CI/CD 配置**，如果有的話，更新構建路徑
4. **通知團隊成員**關於目錄結構的變更

## 回滾計劃

如果遷移出現問題，可以使用以下命令回滾：

```bash
# 刪除新遷移的文件
rm -rf regulatory-agency-proxy/web/apps/console/src/

# 恢復使用原始 src 目錄
# (原始目錄仍然保留)
```

## 相關文檔

- [regulatory-agency-proxy/web/README.md](../../../README.md)
- [regulatory-agency-proxy/web/MIGRATION.md](../../MIGRATION.md)
- [原始 src/README.md](../../../../src/README.md)

---

**遷移完成時間**: 2025-11-04 16:15 UTC  
**執行者**: GitHub Copilot AI Assistant

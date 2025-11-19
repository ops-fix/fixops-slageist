# L3-Applications (應用層)

## 概述

面向用戶的應用程序，提供用戶界面和交互體驗。

## 職責

- 用戶界面
- 用戶體驗
- 客戶端邏輯
- 多端適配

## 子目錄

### web-console/

React 前端控制台

- Dashboard
- 合規管理
- 政策配置
- 審計查看

### admin-portal/

管理員門戶

- 用戶管理
- 系統配置
- 權限管理

### mobile-app/

移動應用 (React Native)

- iOS 客戶端
- Android 客戶端
- 離線支持

### api-clients/

API 客戶端庫

- JavaScript SDK
- Python SDK
- Go SDK
- Java SDK

### cli-tools/

命令行工具

- 資源管理 CLI
- 部署工具
- 診斷工具

### marketplace-apps/

市場應用

- 第三方應用集成
- 插件系統
- 應用商店

## 技術棧

### Web Console

- React 18+
- TypeScript
- Tailwind CSS
- shadcn/ui

### API Clients

- 自動生成 (OpenAPI)
- 類型安全
- 版本兼容

## 依賴關係

- **依賴**: L2-Services (通過 API)
- **被依賴**: 最終用戶

## 開發指南

```bash
cd web-console/
npm install
npm run dev     # 開發環境
npm run build   # 生產構建
npm run test    # 運行測試
```

## 部署

```bash
npm run build
npm run deploy  # 部署到 CDN
```

---

**層級**: L3 | **狀態**: Active | **維護者**: Frontend Team

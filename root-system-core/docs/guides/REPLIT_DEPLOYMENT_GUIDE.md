# Replit 部署指南 - GitHub 治理平台自動化

## 📋 概述

本指南將幫助您將 GitHub 治理平台部署到 Replit，實現：

- ✅ GitHub Webhook 事件自動接收
- ✅ 治理流程自動觸發
- ✅ 監控儀表板 API
- ✅ 後端自動化（全棧）

## 🎯 提供給 Replit 的內容清單

### 1. 倉庫信息

```
GitHub 倉庫 URL: https://github.com/root-gov-dev/ArchitectSparkPrototypeDev
分支: main (或您當前的工作分支)
```

### 2. 必要的環境變數（Replit Secrets）

在 Replit 中設置以下環境變數：

| 環境變數名稱            | 說明                         | 範例值                       |
| ----------------------- | ---------------------------- | ---------------------------- |
| `GITHUB_TOKEN`          | GitHub Personal Access Token | `ghp_xxxxxxxxxxxx`           |
| `GITHUB_WEBHOOK_SECRET` | Webhook 密鑰（自定義）       | `your-secret-key-123`        |
| `GITHUB_OWNER`          | 倉庫所有者                   | `root-gov-dev`               |
| `GITHUB_REPO`           | 倉庫名稱                     | `ArchitectSparkPrototypeDev` |
| `GITHUB_API_URL`        | GitHub API 端點              | `https://api.github.com`     |
| `PORT`                  | 伺服器端口                   | `3000`                       |
| `NODE_ENV`              | 運行環境                     | `production`                 |

### 3. 配置文件

已經包含在倉庫中：

- ✅ `.replit` - Replit 運行配置
- ✅ `replit.nix` - 依賴項配置
- ✅ `server/index.js` - API 伺服器
- ✅ `package.json` - Node.js 依賴

## 🚀 Replit 部署步驟

### 步驟 1: 創建 Replit 項目

1. 前往 [Replit](https://replit.com)
2. 點擊 "Create Repl"
3. 選擇 "Import from GitHub"
4. 輸入倉庫 URL: `https://github.com/root-gov-dev/ArchitectSparkPrototypeDev`
5. 選擇分支（通常是 `main`）
6. 點擊 "Import from GitHub"

### 步驟 2: 配置環境變數

1. 在 Replit 左側欄點擊 🔒 "Secrets" 圖標
2. 添加以下環境變數：

```bash
# GitHub 認證
GITHUB_TOKEN=your_github_personal_access_token_here
GITHUB_WEBHOOK_SECRET=your_custom_webhook_secret

# 倉庫信息
GITHUB_OWNER=root-gov-dev
GITHUB_REPO=ArchitectSparkPrototypeDev
GITHUB_API_URL=https://api.github.com

# 伺服器配置
PORT=3000
NODE_ENV=production
```

#### 如何獲取 GitHub Token:

1. 前往 GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
2. 點擊 "Generate new token (classic)"
3. 設置 Token 名稱: `Replit Governance Platform`
4. 選擇權限:
   - ✅ `repo` (完整倉庫訪問)
   - ✅ `workflow` (更新 GitHub Actions workflows)
   - ✅ `write:discussion` (創建討論)
5. 點擊 "Generate token"
6. **重要**: 複製 token（只會顯示一次）

### 步驟 3: 安裝依賴並啟動

在 Replit Shell 中執行：

```bash
# 安裝依賴
npm install

# 啟動伺服器
npm run server
```

或者直接點擊 Replit 頂部的 "Run" 按鈕。

### 步驟 4: 獲取 Replit 應用 URL

1. 伺服器啟動後，Replit 會顯示您的應用 URL
2. URL 格式通常是: `https://your-project-name.your-username.repl.co`
3. 記下這個 URL，後續配置 GitHub Webhook 時需要使用

### 步驟 5: 配置 GitHub Webhook

1. 前往 GitHub 倉庫: `https://github.com/root-gov-dev/ArchitectSparkPrototypeDev`
2. 點擊 Settings → Webhooks → Add webhook
3. 配置 Webhook:

```
Payload URL: https://your-project-name.your-username.repl.co/api/github/webhook
Content type: application/json
Secret: [使用與 GITHUB_WEBHOOK_SECRET 相同的值]
```

4. 選擇觸發事件:
   - ✅ Push events
   - ✅ Pull requests
   - ✅ Pull request reviews
   - ✅ Workflow runs
   - ✅ Check runs
   - ✅ Check suites

5. 確保勾選 "Active"
6. 點擊 "Add webhook"

### 步驟 6: 測試 Webhook

1. 在 GitHub 倉庫中進行一次 commit 或 push
2. 前往 GitHub Settings → Webhooks → Recent Deliveries
3. 檢查 webhook 是否成功發送（應該顯示綠色勾號）
4. 在 Replit Console 中查看日誌，應該能看到接收到的 webhook 事件

## 🔍 驗證部署

### 健康檢查

訪問以下端點確認伺服器運行正常：

```bash
# 健康檢查
curl https://your-replit-app.repl.co/api/health

# 應該返回:
{
  "status": "healthy",
  "uptime": 123.456
}
```

### 儀表板 API

```bash
# 獲取治理平台狀態
curl https://your-replit-app.repl.co/api/dashboard/summary
```

### Webhook 測試

在 GitHub 倉庫設置的 Webhooks 頁面，找到剛創建的 webhook，點擊 "Redeliver" 重新發送測試事件。

## 📊 監控和日誌

### 查看 Replit 日誌

在 Replit Console 中，您可以看到：

- 📨 收到的 webhook 事件
- ✅ 簽名驗證結果
- 🔄 事件處理狀態
- ❌ 錯誤信息

### 日誌範例

```
🚀 啟動 GitHub 治理平台 API 伺服器...
📍 環境: production
📍 端口: 3000

✅ 伺服器已啟動！
📍 訪問: http://localhost:3000
📡 Webhook 端點: http://localhost:3000/api/github/webhook

POST /api/github/webhook
📨 收到 GitHub Webhook:
   事件類型: push
   Delivery ID: 12345678-1234-1234-1234-123456789abc
   倉庫: root-gov-dev/ArchitectSparkPrototypeDev
✅ Webhook 簽名驗證通過
✅ Webhook 處理完成
```

## 🔧 可用的 API 端點

| 端點                     | 方法 | 說明                    |
| ------------------------ | ---- | ----------------------- |
| `/`                      | GET  | API 文檔首頁            |
| `/api/health`            | GET  | 健康檢查                |
| `/api/dashboard/summary` | GET  | 治理平台狀態摘要        |
| `/api/github/webhook`    | POST | GitHub Webhook 接收端點 |

## 🎨 自定義配置

### 修改伺服器端口

在 Replit Secrets 中修改 `PORT` 環境變數。

### 添加自定義事件處理

編輯 `server/index.js`，在 `processGitHubEvent` 函數中添加您的自定義邏輯。

### 集成 TypeScript 核心模組

要集成完整的治理功能，需要：

```javascript
// 在 server/index.js 頂部添加
const { githubWebhookReceiver } = require('../core/integrations/github');
const { dashboardAPI } = require('../core/integrations/github/dashboardAPI');

// 在 handleWebhook 函數中使用
await githubWebhookReceiver.receiveWebhook(req.headers, body);
```

注意：這需要先編譯 TypeScript 代碼。

## 🛡️ 安全性

### Webhook 簽名驗證

伺服器自動驗證所有 webhook 請求的 HMAC-SHA256 簽名，確保請求來自 GitHub。

### Token 保護

- ✅ 使用 Replit Secrets 存儲敏感信息
- ✅ 不要在代碼中硬編碼 token
- ✅ 定期輪換 GitHub token
- ✅ 使用最小權限原則

### HTTPS

Replit 自動提供 HTTPS 端點，無需額外配置。

## ⚠️ 故障排除

### Webhook 未收到

1. 檢查 Replit 應用是否正在運行
2. 確認 Webhook URL 正確
3. 檢查 GitHub Webhook Recent Deliveries 中的錯誤信息
4. 確認防火牆沒有阻擋 GitHub 的 IP

### 簽名驗證失敗

1. 確認 `GITHUB_WEBHOOK_SECRET` 在 Replit 和 GitHub 中設置一致
2. 檢查 secret 是否包含特殊字符（建議使用字母數字組合）

### 伺服器無法啟動

1. 檢查所有必要的環境變數是否已設置
2. 查看 Replit Console 中的錯誤信息
3. 確認 `package.json` 中有 `"server": "node server/index.js"` 腳本

### TypeScript 編譯錯誤

如果需要使用完整的 TypeScript 功能：

```bash
# 編譯 TypeScript
npm run build:core

# 然後啟動伺服器
npm run server
```

## 📚 相關文檔

- [GitHub Webhook 文檔](https://docs.github.com/en/developers/webhooks-and-events/webhooks)
- [Replit 部署指南](https://docs.replit.com/hosting/deployments/about-deployments)
- [核心集成文檔](./core/integrations/github/README.md)
- [治理觸發器文檔](./core/governance/triggers/)

## 🆘 獲取幫助

如果遇到問題：

1. 查看 Replit Console 日誌
2. 檢查 GitHub Webhook Recent Deliveries
3. 查閱本文檔的故障排除部分
4. 在倉庫中創建 Issue

## 🎉 下一步

部署成功後，您可以：

1. ✅ 開發自定義治理規則
2. ✅ 集成更多 GitHub 事件
3. ✅ 構建監控儀表板前端
4. ✅ 添加通知系統（Email, Slack）
5. ✅ 實現自動化修復流程

---

**最後更新**: 2025-11-04
**維護者**: Platform Engineering Team

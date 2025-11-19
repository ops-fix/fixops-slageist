# 📋 Replit 連接檢查清單

## 提供給 Replit 的必要信息

### ✅ 倉庫信息

```
倉庫 URL: https://github.com/root-gov-dev/ArchitectSparkPrototypeDev
分支: main
```

### ✅ 環境變數（在 Replit Secrets 中設置）

| 變數名稱                | 必需  | 說明                         | 範例                         |
| ----------------------- | ----- | ---------------------------- | ---------------------------- |
| `GITHUB_TOKEN`          | ✅ 是 | GitHub Personal Access Token | `ghp_xxxxx...`               |
| `GITHUB_WEBHOOK_SECRET` | ✅ 是 | Webhook 密鑰（自定義）       | `my-secret-123`              |
| `GITHUB_OWNER`          | ✅ 是 | 倉庫所有者                   | `root-gov-dev`               |
| `GITHUB_REPO`           | ✅ 是 | 倉庫名稱                     | `ArchitectSparkPrototypeDev` |
| `GITHUB_API_URL`        | ⚪ 否 | GitHub API 端點              | `https://api.github.com`     |
| `PORT`                  | ⚪ 否 | 伺服器端口                   | `3000`                       |
| `NODE_ENV`              | ⚪ 否 | 運行環境                     | `production`                 |

### ✅ GitHub Token 權限

創建 GitHub Token 時需要以下權限：

- ✅ `repo` - 完整倉庫訪問
- ✅ `workflow` - 更新 GitHub Actions
- ✅ `write:discussion` - 創建討論

**如何創建**: GitHub Settings → Developer settings → Personal access tokens → Generate new token

---

## 🚀 Replit 部署步驟

### 第 1 步：導入倉庫到 Replit

- [ ] 登入 Replit
- [ ] 點擊 "Create Repl"
- [ ] 選擇 "Import from GitHub"
- [ ] 輸入倉庫 URL
- [ ] 點擊 "Import from GitHub"

### 第 2 步：配置環境變數

- [ ] 在 Replit 左側點擊 🔒 "Secrets"
- [ ] 添加 `GITHUB_TOKEN`
- [ ] 添加 `GITHUB_WEBHOOK_SECRET`
- [ ] 添加 `GITHUB_OWNER=root-gov-dev`
- [ ] 添加 `GITHUB_REPO=ArchitectSparkPrototypeDev`
- [ ] （可選）添加其他環境變數

### 第 3 步：啟動伺服器

- [ ] 點擊 Replit 頂部的 "Run" 按鈕
- [ ] 或在 Shell 中執行: `npm run server`
- [ ] 確認伺服器成功啟動（看到 "✅ 伺服器已啟動！"）

### 第 4 步：獲取 Replit URL

- [ ] 記下 Replit 應用的 URL（格式: `https://xxx.repl.co`）
- [ ] 測試健康檢查: 訪問 `https://your-app.repl.co/api/health`

### 第 5 步：配置 GitHub Webhook

- [ ] 前往 GitHub 倉庫 Settings
- [ ] 選擇 Webhooks → Add webhook
- [ ] **Payload URL**: `https://your-app.repl.co/api/github/webhook`
- [ ] **Content type**: `application/json`
- [ ] **Secret**: 輸入與 `GITHUB_WEBHOOK_SECRET` 相同的值
- [ ] 選擇事件:
  - [ ] Push events
  - [ ] Pull requests
  - [ ] Workflow runs
  - [ ] Check runs
- [ ] 勾選 "Active"
- [ ] 點擊 "Add webhook"

### 第 6 步：測試 Webhook

- [ ] 在倉庫中進行一次 commit/push
- [ ] 前往 GitHub Settings → Webhooks → Recent Deliveries
- [ ] 確認 webhook 發送成功（綠色勾號 ✓）
- [ ] 在 Replit Console 查看日誌，確認收到事件

---

## 🔍 驗證清單

### API 端點測試

```bash
# 健康檢查
curl https://your-app.repl.co/api/health
# 預期結果: {"status":"healthy","uptime":123.456}

# 儀表板摘要
curl https://your-app.repl.co/api/dashboard/summary
# 預期結果: JSON 格式的狀態摘要

# 首頁
curl https://your-app.repl.co/
# 預期結果: 文本說明或 HTML 頁面
```

### Webhook 驗證

- [ ] GitHub webhook 顯示綠色勾號
- [ ] Replit Console 顯示接收到的事件日誌
- [ ] 簽名驗證通過（Console 顯示 "✅ Webhook 簽名驗證通過"）

---

## 📊 監控和維護

### 日誌監控

在 Replit Console 中檢查：

- [ ] 📨 收到 webhook 事件
- [ ] ✅ 簽名驗證狀態
- [ ] 🔄 事件處理狀態
- [ ] ❌ 錯誤信息（如有）

### 定期檢查

- [ ] 每週檢查 GitHub webhook Recent Deliveries
- [ ] 檢查 Replit 應用運行狀態
- [ ] 查看是否有失敗的 webhook
- [ ] 確認自動化流程正常運作

---

## 🛡️ 安全檢查

- [ ] GitHub Token 已安全存儲在 Replit Secrets
- [ ] Webhook Secret 已正確配置
- [ ] Token 使用最小權限原則
- [ ] 定期輪換 Token（建議每 90 天）
- [ ] 不在代碼中硬編碼敏感信息

---

## ⚠️ 常見問題

### Webhook 無法接收

**症狀**: GitHub webhook 顯示紅色 X

**檢查**:

- [ ] Replit 應用是否正在運行
- [ ] URL 是否正確（包含 `/api/github/webhook`）
- [ ] Replit 沒有休眠（免費版可能會自動休眠）

**解決方案**: 確保 Replit Always On（付費功能）或定期訪問應用保持活躍

### 簽名驗證失敗

**症狀**: Console 顯示 "❌ Webhook 簽名驗證失敗"

**檢查**:

- [ ] Replit Secrets 中的 `GITHUB_WEBHOOK_SECRET` 是否正確
- [ ] GitHub webhook 配置中的 Secret 是否匹配

**解決方案**: 確保兩處的 secret 完全一致

### 伺服器無法啟動

**症狀**: 點擊 Run 後出現錯誤

**檢查**:

- [ ] 所有必需的環境變數是否已設置
- [ ] `package.json` 是否包含 `"server"` 腳本
- [ ] Node.js 版本是否兼容

**解決方案**: 查看 Console 錯誤信息，補充缺失的配置

---

## 📚 相關文檔

- 📖 [完整部署指南](./REPLIT_DEPLOYMENT_GUIDE.md)
- 📖 [GitHub 集成文檔](./core/integrations/github/README.md)
- 📖 [治理系統架構](./ARCHITECTURE.md)

---

## ✅ 完成確認

當以下所有項目都完成時，您的 Replit 集成就成功了：

- [ ] Replit 伺服器正常運行
- [ ] 所有環境變數已配置
- [ ] GitHub Webhook 已設置並正常工作
- [ ] 測試 webhook 能夠成功接收
- [ ] API 端點可以正常訪問
- [ ] 日誌顯示正常運行

**恭喜！您的 GitHub 治理平台自動化已經成功部署到 Replit！** 🎉

---

**最後更新**: 2025-11-04

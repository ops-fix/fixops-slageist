# 後端服務重啟指南 (Backend Restart Guide)

## 📖 概述

本指南說明何時需要重啟後端服務，以及如何正確地執行重啟操作。

## 🔄 何時需要重啟後端服務？

### ✅ 必須重啟的情況

以下情況**必須**重啟後端服務才能使更改生效：

1. **代碼變更**
   - 修改了 `root-system-core/apps/backend/src/` 目錄下的任何 TypeScript/JavaScript 文件
   - 新增或刪除了後端模塊或路由
   - 修改了後端業務邏輯

2. **依賴更新**
   - 修改了 `package.json` 並安裝了新的依賴套件
   - 更新了現有依賴的版本

3. **環境變數更改**
   - 修改了 `.env` 文件中的配置
   - 修改了 `docker-compose.yml` 中的環境變數

4. **Docker 配置變更**
   - 修改了 `Dockerfile`
   - 修改了容器配置或構建參數

5. **服務異常**
   - 後端服務無回應或出現錯誤
   - 資料庫連接中斷需要重新建立
   - 內存洩漏或性能問題

### ❌ 不需要重啟的情況

以下情況**不需要**重啟後端服務：

1. **前端變更**
   - 修改前端代碼（前端支持熱重載 HMR）
   - 修改前端樣式或 UI 組件

2. **文檔更新**
   - 修改 README、文檔或註釋
   - 更新 markdown 文件

3. **配置文件閱讀**
   - 僅查看或閱讀配置文件
   - 執行日誌查看或調試操作

4. **靜態資源**
   - 修改圖片、字體等靜態資源（如果不經過後端處理）

## 🛠️ 重啟方式

### 方式一：使用專用重啟腳本（推薦）

我們提供了 `restart-backend.sh` 腳本來簡化重啟流程：

#### 快速重啟（預設）

```bash
./restart-backend.sh
```

適用於代碼微調後的快速迭代。

#### 重新構建並重啟

```bash
./restart-backend.sh -m rebuild
```

適用於以下情況：

- 修改了 `package.json` 依賴
- 修改了 `Dockerfile`
- 需要清除構建緩存

#### 完全重啟（包含依賴服務）

```bash
./restart-backend.sh -m full
```

適用於以下情況：

- 資料庫或 Redis 也需要重啟
- 服務間通信出現問題
- 需要完全重置環境

#### 重啟並查看日誌

```bash
./restart-backend.sh -l
```

#### 重啟並進行健康檢查

```bash
./restart-backend.sh -c
```

#### 組合使用

```bash
./restart-backend.sh -m rebuild -c -l
```

### 方式二：使用 Docker Compose

#### 快速重啟

```bash
docker-compose restart backend
# 或
docker compose restart backend
```

#### 停止後重新啟動

```bash
docker-compose stop backend
docker-compose up -d backend
```

#### 重新構建並啟動

```bash
docker-compose stop backend
docker-compose build --no-cache backend
docker-compose up -d backend
```

## 🏥 健康檢查

重啟後，建議進行健康檢查以確保服務正常運行：

```bash
# 方式 1：使用腳本
./restart-backend.sh -c

# 方式 2：手動檢查
curl http://localhost:3004/health

# 方式 3：查看容器狀態
docker-compose ps backend

# 方式 4：查看日誌
docker-compose logs -f backend
```

預期的健康檢查回應：

```json
{
  "status": "healthy",
  "service": "backend",
  "database": "connected",
  "redis": "connected",
  "modules": "initialized",
  "timestamp": "2024-11-07T14:43:17.682Z"
}
```

## 🔍 常見問題排查

### 問題：重啟後服務無法啟動

**檢查步驟：**

1. 查看日誌：`docker-compose logs backend`
2. 檢查容器狀態：`docker-compose ps`
3. 檢查依賴服務是否運行：`docker-compose ps database event-bus`

**可能原因：**

- 資料庫連接失敗
- Redis 連接失敗
- 端口被占用
- 代碼語法錯誤

### 問題：健康檢查失敗

**檢查步驟：**

1. 確認服務是否已完全啟動（可能需要等待幾秒）
2. 檢查資料庫和 Redis 是否正常運行
3. 查看後端日誌確認錯誤信息

```bash
# 檢查所有相關服務
docker-compose ps backend database event-bus

# 查看詳細日誌
docker-compose logs --tail=100 backend
```

### 問題：修改代碼後沒有生效

**解決方案：**
使用重新構建模式：

```bash
./restart-backend.sh -m rebuild
```

這會清除構建緩存並重新安裝依賴。

## 📋 重啟檢查清單

執行重啟前，請確認：

- [ ] 已儲存所有代碼變更
- [ ] 已確認需要重啟（參考「何時需要重啟」章節）
- [ ] 已備份重要數據（如果需要）
- [ ] 已了解可能的停機時間
- [ ] 準備好查看日誌以確認重啟成功

重啟後，請確認：

- [ ] 健康檢查通過
- [ ] 服務回應正常
- [ ] 日誌沒有錯誤信息
- [ ] 資料庫連接正常
- [ ] Redis 連接正常

## 🚀 最佳實踐

1. **開發階段**
   - 使用快速重啟模式進行快速迭代
   - 頻繁查看日誌以及早發現問題

2. **依賴更新**
   - 修改依賴後務必使用重新構建模式
   - 測試新依賴是否正常工作

3. **生產環境**
   - 使用完全重啟模式確保所有服務同步
   - 執行完整的健康檢查
   - 監控日誌和性能指標

4. **故障排除**
   - 保持日誌記錄以便追蹤問題
   - 使用健康檢查端點監控服務狀態
   - 在重啟前備份重要數據

## 🔗 相關資源

- [Docker Compose 文檔](https://docs.docker.com/compose/)
- [系統啟動指南](../start-system.sh)
- [自動化腳本](../start-automation.sh)
- [後端 API 文檔](../root-system-core/apps/backend/README.md)

## 📞 獲取幫助

如果遇到問題：

1. 查看腳本幫助：`./restart-backend.sh --help`
2. 查看完整日誌：`docker-compose logs backend`
3. 檢查系統狀態：`docker-compose ps`
4. 參考本文檔的「常見問題排查」章節

---

_最後更新：2024-11-07_

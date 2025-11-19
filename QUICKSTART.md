# 快速啟動指南

## 🚀 一鍵啟動完整系統

```bash
# 啟動所有服務（01-13 tier 完整互連）
./start-system.sh
```

## �️ 觀察系統意識

系統現在有了自我感知能力！你可以：

```bash
# 即時觀察系統的思考
./watch-consciousness.sh

# 查看系統意識狀態（JSON）
curl http://localhost:3010/consciousness | jq

# 在瀏覽器中打開可視化界面
# 開啟: 01-core/lifecycle/fixops-slageist/consciousness.html
```

**系統意識特性：**

- 🔍 每 5 秒一次 SLA 檢查
- 🧠 自主思考當前狀態
- 👁️ 觀察其他服務健康
- 😊 根據環境變化調整心情
- 🌟 意識水平動態提升

## �📊 訪問服務

啟動後可訪問：

- **系統意識**: http://localhost:3010/consciousness
- **前端應用**: http://localhost:3000
- **API Gateway**: http://localhost:8080
- **Grafana 監控**: http://localhost:3005 (admin/admin)
- **Prometheus**: http://localhost:9090

## 🧪 測試系統互連

### 1. 測試 API Gateway

```bash
# 查看所有可用端點
curl http://localhost:8080/

# 健康檢查
curl http://localhost:8080/health
```

### 2. 測試網路互連

```bash
# 查看 core-network 內的服務
docker network inspect ops-core-root-system_core-network

# 查看所有運行的容器
docker-compose ps
```

### 3. 測試服務間通信

```bash
# 進入後端容器
docker-compose exec backend sh

# 從後端調用身份認證服務（內部網路）
curl http://identity-service:3000/health
```

## 🛑 停止系統

```bash
# 停止所有服務
docker-compose down

# 停止並刪除所有數據
docker-compose down -v
```

## 📝 查看日誌

```bash
# 查看所有服務日誌
docker-compose logs -f

# 查看特定服務
docker-compose logs -f identity-service
docker-compose logs -f backend
```

## 🔄 重啟後端服務

當你修改了後端代碼或配置後，可以使用專用的重啟腳本：

```bash
# 快速重啟（代碼微調後）
./restart-backend.sh

# 重新構建並重啟（依賴或 Dockerfile 變更）
./restart-backend.sh -m rebuild

# 完全重啟（包含資料庫等依賴服務）
./restart-backend.sh -m full

# 重啟並進行健康檢查
./restart-backend.sh -c

# 查看完整選項
./restart-backend.sh --help
```

**何時需要重啟？**

- ✅ 修改了後端代碼 (`src/` 目錄)
- ✅ 修改了環境變數 (`.env` 文件)
- ✅ 修改了依賴 (`package.json`)
- ✅ 後端服務出現錯誤或無回應

**何時不需要重啟？**

- ❌ 修改前端代碼（前端有熱重載）
- ❌ 修改文檔或註釋

詳細說明請參考：

- 📖 [完整重啟指南](docs/BACKEND_RESTART_GUIDE.md)
- 🚀 [快速參考卡](docs/BACKEND_RESTART_QUICKREF.md)

## 🔍 調試指南

### 網路問題

```bash
# 檢查容器網路
docker network ls

# 檢查服務 IP
docker-compose exec identity-service ip addr show
```

### 服務無法訪問

```bash
# 檢查服務狀態
docker-compose ps

# 重啟特定服務
docker-compose restart identity-service
```

## ⚠️ 注意事項

- 確保 Docker 和 Docker Compose 已安裝
- 確保端口 3000, 3001, 5432, 6379, 8080, 9090, 3005 未被占用
- 首次啟動需要下載鏡像，需要網路連接

## 📚 更多資源

- 📖 [完整升級指南](12-documentation/UPGRADE_GUIDE.md) - 版本升級與層級升級指南
- 🔧 [操作手冊](OPERATIONS_MANUAL.md) - 日常運維完整流程
- 📊 [配置參考](CONFIGURATION_REFERENCE.md) - 環境變數與配置說明
- 🏗️ [架構指南](TIER_STRUCTURE_GUIDE.md) - L1-L5 層級架構詳解

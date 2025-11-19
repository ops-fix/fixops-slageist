# 後端服務重啟快速參考卡 (Quick Reference Card)

## 🚀 快速命令

```bash
# 快速重啟（代碼微調後）
./restart-backend.sh

# 重新構建（依賴或 Dockerfile 變更）
./restart-backend.sh -m rebuild

# 完全重啟（包含資料庫和 Redis）
./restart-backend.sh -m full

# 重啟 + 健康檢查
./restart-backend.sh -c

# 重啟 + 查看日誌
./restart-backend.sh -l

# 組合使用
./restart-backend.sh -m rebuild -c -l
```

## ❓ 我需要重啟嗎？

### ✅ 需要重啟

| 情況                    | 重啟模式 | 命令                              |
| ----------------------- | -------- | --------------------------------- |
| 修改後端代碼            | 快速重啟 | `./restart-backend.sh`            |
| 修改依賴 (package.json) | 重新構建 | `./restart-backend.sh -m rebuild` |
| 修改 Dockerfile         | 重新構建 | `./restart-backend.sh -m rebuild` |
| 修改環境變數            | 快速重啟 | `./restart-backend.sh`            |
| 服務出錯/無回應         | 完全重啟 | `./restart-backend.sh -m full`    |

### ❌ 不需要重啟

- ❌ 修改前端代碼（前端有熱重載）
- ❌ 修改文檔或註釋
- ❌ 僅查看配置或日誌

## 🏥 健康檢查

```bash
# 檢查服務健康狀態
curl http://localhost:3004/health

# 查看容器狀態
docker-compose ps backend

# 查看日誌
docker-compose logs -f backend
```

## 🔧 故障排除

```bash
# 問題：服務無法啟動
docker-compose logs backend              # 查看錯誤日誌
docker-compose ps                        # 檢查所有服務狀態
./restart-backend.sh -m full             # 完全重啟

# 問題：代碼修改未生效
./restart-backend.sh -m rebuild          # 重新構建

# 問題：資料庫連接失敗
docker-compose ps database               # 檢查資料庫狀態
docker-compose restart database backend  # 重啟資料庫和後端
```

## 📚 完整文檔

詳細說明請參考：[docs/BACKEND_RESTART_GUIDE.md](./BACKEND_RESTART_GUIDE.md)

---

💡 **提示**：使用 `./restart-backend.sh --help` 查看完整選項說明

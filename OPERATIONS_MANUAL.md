# 操作手冊 - 日常運維完整流程

> **責任範圍**: 啟動、監控、故障排除、維護、備份、恢復
> **適用人員**: 運維工程師、SRE、DevOps
> **更新日期**: 2025-11-07

---

## 一、系統啟動

### 1.1 完整系統啟動（一鍵）

```bash
# 方式1: 使用自動化腳本
./start-system.sh

# 方式2: 使用 docker-compose
docker-compose up -d

# 方式3: 使用自動化啟動器（包含演示）
./start-automation.sh
```

### 1.2 分層啟動（推薦用於故障排查）

```bash
# Step 1: 啟動基礎設施層
docker-compose up -d database redis
sleep 5

# Step 2: 啟動核心服務層
docker-compose up -d identity event-bus lifecycle
sleep 3

# Step 3: 啟動AI和治理層
docker-compose up -d ai-agent policy-evaluator
sleep 3

# Step 4: 啟動應用層
docker-compose up -d backend frontend

# Step 5: 啟動監控層
docker-compose up -d fixops-slageist prometheus grafana
```

### 1.3 驗證系統健康

```bash
# 快速健康檢查腳本
cat > check-health.sh << 'EOF'
#!/bin/bash
services=(
  "database:5432"
  "redis:6379"
  "identity:3001"
  "ai-agent:3002"
  "policy-evaluator:3003"
  "backend:3004"
  "frontend:5173"
  "fixops-slageist:3010"
)

for service in "${services[@]}"; do
  name="${service%:*}"
  port="${service#*:}"
  if nc -z localhost $port; then
    echo "✅ $name (port $port)"
  else
    echo "❌ $name (port $port) - NOT RUNNING"
  fi
done
EOF

chmod +x check-health.sh
./check-health.sh
```

---

## 二、日常監控

### 2.1 系統意識監控

```bash
# 實時監控系統意識
./watch-consciousness.sh

# 手動檢查
curl http://localhost:3010/consciousness | jq '{
  checkCount: .checkCount,
  consciousness: .consciousness,
  mood: .mood,
  awakeTime: (.awakeFor / 1000 | floor)
}'
```

### 2.2 服務狀態監控

```bash
# Docker 容器狀態
docker-compose ps

# 詳細狀態
docker stats --no-stream

# 特定服務日誌
docker-compose logs -f backend

# 錯誤日誌過濾
docker-compose logs backend | grep ERROR
```

### 2.3 性能監控

```bash
# Prometheus 指標
curl http://localhost:9090/api/v1/query?query=up

# Grafana 儀表板
open http://localhost:3001

# 數據庫連接數
docker-compose exec database psql -U postgres -c \
  "SELECT count(*) FROM pg_stat_activity;"

# Redis 內存使用
docker-compose exec redis redis-cli INFO memory
```

---

## 三、故障排除

### 3.1 服務無法啟動

#### 問題: Backend 啟動失敗

```bash
# 1. 查看日誌
docker-compose logs backend

# 2. 常見原因
# - 數據庫未就緒
# - 端口被佔用
# - 環境變量缺失

# 3. 解決步驟
# 檢查數據庫
docker-compose ps database
docker-compose logs database

# 檢查端口
netstat -tuln | grep 3004

# 檢查環境變量
docker-compose config | grep -A 10 backend

# 4. 重啟服務
docker-compose restart backend
```

#### 問題: 數據庫連接失敗

```bash
# 1. 驗證數據庫運行
docker-compose ps database

# 2. 測試連接
docker-compose exec database psql -U postgres -c "SELECT 1;"

# 3. 檢查配置
echo $DATABASE_URL

# 4. 重啟數據庫
docker-compose restart database
```

### 3.2 性能問題

#### 問題: 響應慢

```bash
# 1. 檢查資源使用
docker stats

# 2. 檢查數據庫查詢
docker-compose exec database psql -U postgres -c \
  "SELECT pid, now() - query_start as duration, query
   FROM pg_stat_activity
   WHERE state = 'active' AND now() - query_start > interval '5 seconds';"

# 3. 檢查 Redis 性能
docker-compose exec redis redis-cli --latency

# 4. 優化措施
# - 增加資源限制
# - 添加數據庫索引
# - 啟用緩存
```

### 3.3 系統意識異常

#### 問題: 意識水平低

```bash
# 1. 檢查心跳服務
curl http://localhost:3010/health

# 2. 檢查觀察的服務
curl http://localhost:3010/consciousness | jq .observations

# 3. 重啟 FixOpsSLAgeist 服務
docker-compose restart fixops-slageist

# 4. 檢查 Redis 事件總線
docker-compose exec redis redis-cli PING
```

---

## 四、維護操作

### 4.1 數據庫維護

```bash
# 備份數據庫
docker-compose exec database pg_dump -U postgres ops_core > backup-$(date +%Y%m%d).sql

# 恢復數據庫
docker-compose exec -T database psql -U postgres ops_core < backup-20251107.sql

# 清理舊數據
docker-compose exec database psql -U postgres -c \
  "DELETE FROM events WHERE created_at < NOW() - INTERVAL '30 days';"

# 真空優化
docker-compose exec database psql -U postgres -c "VACUUM ANALYZE;"
```

### 4.2 日誌管理

```bash
# 清理 Docker 日誌
docker-compose down
sudo sh -c "truncate -s 0 /var/lib/docker/containers/*/*-json.log"

# 輪轉日誌（添加到 docker-compose.yml）
services:
  backend:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

# 壓縮舊日誌
find ./logs -name "*.log" -mtime +7 -exec gzip {} \;

# 刪除舊日誌
find ./logs -name "*.log.gz" -mtime +30 -delete
```

### 4.3 依賴更新

```bash
# 檢查過期依賴
pnpm outdated

# 更新依賴
pnpm update

# 安全漏洞掃描
pnpm audit

# 修復漏洞
pnpm audit fix

# 重建容器
docker-compose build --no-cache
docker-compose up -d
```

---

## 五、備份與恢復

### 5.1 完整系統備份

```bash
# 備份腳本
cat > backup-system.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="./backups/$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"

# 1. 備份數據庫
docker-compose exec -T database pg_dump -U postgres ops_core \
  > "$BACKUP_DIR/database.sql"

# 2. 備份 Redis
docker-compose exec redis redis-cli SAVE
docker cp $(docker-compose ps -q redis):/data/dump.rdb \
  "$BACKUP_DIR/redis-dump.rdb"

# 3. 備份配置文件
cp .env "$BACKUP_DIR/"
cp docker-compose.yml "$BACKUP_DIR/"
cp -r .governance "$BACKUP_DIR/"

# 4. 備份模組配置
find . -name "module.yaml" -exec cp --parents {} "$BACKUP_DIR/" \;

# 5. 創建備份清單
ls -lah "$BACKUP_DIR" > "$BACKUP_DIR/manifest.txt"

echo "✅ 備份完成: $BACKUP_DIR"
EOF

chmod +x backup-system.sh
./backup-system.sh
```

### 5.2 恢復系統

```bash
# 恢復腳本
cat > restore-system.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="${1:-./backups/latest}"

if [ ! -d "$BACKUP_DIR" ]; then
  echo "❌ 備份目錄不存在: $BACKUP_DIR"
  exit 1
fi

# 1. 停止所有服務
docker-compose down

# 2. 恢復配置
cp "$BACKUP_DIR/.env" ./
cp "$BACKUP_DIR/docker-compose.yml" ./

# 3. 啟動數據庫
docker-compose up -d database redis
sleep 5

# 4. 恢復數據庫
docker-compose exec -T database psql -U postgres ops_core \
  < "$BACKUP_DIR/database.sql"

# 5. 恢復 Redis
docker cp "$BACKUP_DIR/redis-dump.rdb" \
  $(docker-compose ps -q redis):/data/dump.rdb
docker-compose restart redis

# 6. 啟動所有服務
docker-compose up -d

echo "✅ 恢復完成"
EOF

chmod +x restore-system.sh
./restore-system.sh ./backups/20251107_120000
```

---

## 六、安全操作

### 6.1 密鑰輪換

```bash
# 生成新的 JWT Secret
NEW_SECRET=$(openssl rand -base64 32)

# 更新 .env
sed -i "s/JWT_SECRET=.*/JWT_SECRET=$NEW_SECRET/" .env

# 重啟需要新密鑰的服務
docker-compose restart identity backend

# 通知用戶重新登錄
```

### 6.2 訪問審計

```bash
# 查看最近登錄
docker-compose exec database psql -U postgres -c \
  "SELECT user_id, ip_address, created_at
   FROM auth_logs
   ORDER BY created_at DESC
   LIMIT 10;"

# 查看失敗的登錄嘗試
docker-compose exec database psql -U postgres -c \
  "SELECT user_id, ip_address, COUNT(*)
   FROM auth_logs
   WHERE success = false AND created_at > NOW() - INTERVAL '1 hour'
   GROUP BY user_id, ip_address
   HAVING COUNT(*) > 5;"
```

### 6.3 漏洞掃描

```bash
# 掃描容器鏡像
trivy image ops-core-backend:latest

# 掃描依賴
pnpm audit

# 掃描代碼
./start-automation.sh  # 包含完整安全掃描
```

---

## 七、擴展操作

### 7.1 水平擴展

```bash
# 擴展 Backend 服務到 3 個實例
docker-compose up -d --scale backend=3

# 添加負載均衡器
docker-compose -f docker-compose.yml -f docker-compose.lb.yml up -d
```

### 7.2 垂直擴展

```yaml
# 在 docker-compose.yml 中增加資源限制
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '2.0'
          memory: 4G
        reservations:
          cpus: '1.0'
          memory: 2G
```

---

## 八、常用命令速查

### 快速啟動/停止

```bash
# 啟動
docker-compose up -d

# 停止
docker-compose down

# 重啟特定服務
docker-compose restart backend

# 查看狀態
docker-compose ps

# 查看日誌
docker-compose logs -f backend
```

### 健康檢查

```bash
# 所有服務
./check-health.sh

# 系統意識
curl http://localhost:3010/consciousness | jq .consciousness

# 數據庫
docker-compose exec database psql -U postgres -c "SELECT 1;"

# Redis
docker-compose exec redis redis-cli PING
```

### 備份/恢復

```bash
# 備份
./backup-system.sh

# 恢復
./restore-system.sh ./backups/20251107_120000
```

### 故障排查

```bash
# 查看所有容器日誌
docker-compose logs

# 查看特定服務日誌
docker-compose logs backend

# 進入容器
docker-compose exec backend sh

# 查看資源使用
docker stats
```

---

## 九、運維檢查清單

### 每日檢查

```markdown
□ 系統意識水平 > 80%
□ 所有服務運行正常
□ 無異常錯誤日誌
□ 數據庫連接數 < 80%
□ 磁盤使用 < 80%
□ 內存使用 < 80%
```

### 每週檢查

```markdown
□ 依賴安全掃描
□ 清理舊日誌
□ 數據庫真空優化
□ 備份測試恢復
□ 審查訪問日誌
```

### 每月檢查

```markdown
□ 依賴更新
□ 安全補丁
□ 性能報告
□ 容量規劃
□ 災難恢復演練
```

---

## 十、緊急響應流程

### 系統宕機

```bash
# 1. 評估影響
docker-compose ps

# 2. 查看日誌
docker-compose logs --tail=100

# 3. 嘗試重啟
docker-compose restart

# 4. 如重啟失敗，從備份恢復
./restore-system.sh ./backups/latest

# 5. 通知相關人員
```

### 數據損壞

```bash
# 1. 立即停止寫入
docker-compose stop backend

# 2. 備份當前狀態
./backup-system.sh

# 3. 從最近備份恢復
./restore-system.sh ./backups/<timestamp>

# 4. 驗證數據完整性
# 5. 重啟服務
```

---

## 相關文檔

- [治理體系](./GOVERNANCE_COMPLETE.md) - 治理規範
- [模組目錄](./MODULE_CATALOG.md) - 模組索引
- [自動化手冊](./AUTOMATION_PLAYBOOK.md) - 自動化操作
- [配置參考](./CONFIGURATION_REFERENCE.md) - 配置說明

---

**維護者**: Operations Team
**最後更新**: 2025-11-07
**版本**: 1.0.0

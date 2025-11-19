# 最小可執行配置 (Minimal Executable Configuration)

本文檔記錄了整個系統的最小可執行配置，確保所有組件都能獨立編譯和運行。

## Go 模塊清單

### ✅ 1. tools/auto-remediate (舊位置 - 待遷移)
**路徑**: `tools/auto-remediate/`  
**模塊**: `github.com/ops-core-root-system/auto-remediate`  
**Go 版本**: 1.21  
**外部依賴**: 無 (僅標準庫)

**編譯命令**:
```bash
cd tools/auto-remediate
go build -o auto-remediate main.go
./auto-remediate -events events.json -dry-run
```

**狀態**: ✅ 最小可執行 - 佔位符實現

---

### ✅ 2. 03-ai-governance/auto-remediation (新位置)
**路徑**: `03-ai-governance/auto-remediation/`  
**模塊**: `github.com/ops-core-root-system/auto-remediation`  
**Go 版本**: 1.21  
**外部依賴**: 無 (僅標準庫)

**編譯命令**:
```bash
cd 03-ai-governance/auto-remediation
go build -o auto-remediation main.go
./auto-remediation -events events.json -dry-run
```

**狀態**: ✅ 最小可執行 - 已創建 go.mod

---

### 📦 3. apps/app-main/apps/auto-fix-bot
**路徑**: `apps/app-main/apps/auto-fix-bot/`  
**模塊**: `github.com/example/platform-governance/apps/auto-fix-bot`  
**Go 版本**: 1.23.0 (toolchain 1.24.7)

**核心依賴**:
- `github.com/google/go-github/v57` - GitHub API 客戶端
- `github.com/spf13/cobra` - CLI 框架
- `github.com/spf13/viper` - 配置管理
- `golang.org/x/oauth2` - OAuth2 認證

**編譯命令**:
```bash
cd apps/app-main/apps/auto-fix-bot
go mod download
go build -o auto-fix-bot ./cmd/bot
```

**運行命令**:
```bash
export GITHUB_TOKEN=your_token
./auto-fix-bot --config .config/auto-fix/mapping.yaml
```

**狀態**: 📦 需要依賴下載

---

### 🌐 4. apps/app-main/apps/my-app
**路徑**: `apps/app-main/apps/my-app/`  
**模塊**: `github.com/example/platform-governance/apps/my-app`  
**Go 版本**: 1.24 (toolchain 1.24.7)

**核心依賴**:
- `github.com/gin-gonic/gin` - Web 框架
- `github.com/chromedp/chromedp` - Headless Chrome 自動化
- `github.com/spf13/viper` - 配置管理
- `github.com/stretchr/testify` - 測試框架

**編譯命令**:
```bash
cd apps/app-main/apps/my-app
go mod download
go build -o my-app ./cmd/api
```

**狀態**: 🌐 Web 應用

---

### 🤖 5. 02-intelligence/modules/ai-governance-advisor/L1-standalone/src/api-service
**路徑**: `02-intelligence/modules/ai-governance-advisor/L1-standalone/src/api-service/`  
**模塊**: `ai-governance-advisor/api-service`  
**Go 版本**: 1.21

**核心依賴**:
- `github.com/gin-gonic/gin` - Web 框架
- `github.com/lib/pq` - PostgreSQL 驅動
- `github.com/nats-io/nats.go` - NATS 消息系統
- `github.com/redis/go-redis/v9` - Redis 客戶端
- `github.com/prometheus/client_golang` - Prometheus 監控

**編譯命令**:
```bash
cd 02-intelligence/modules/ai-governance-advisor/L1-standalone/src/api-service
go mod download
go build -o api-service main.go
```

**環境變數**:
```bash
export DATABASE_URL=postgresql://user:pass@localhost:5432/dbname
export REDIS_URL=redis://localhost:6379
export NATS_URL=nats://localhost:4222
```

**狀態**: 🤖 AI 服務 - 需要外部服務

---

### ⚙️ 6. root-system-core/architect/L1-embryonic/src/canonical-engine
**路徑**: `root-system-core/architect/L1-embryonic/src/canonical-engine/`  
**模塊**: `canonical-engine`  
**Go 版本**: 1.21

**核心依賴**:
- `github.com/prometheus/client_golang` - Prometheus 監控
- `gopkg.in/yaml.v3` - YAML 解析

**編譯命令**:
```bash
cd root-system-core/architect/L1-embryonic/src/canonical-engine
go mod download
go build -o canonical-engine
```

**狀態**: ⚙️ 規範引擎

---

## 快速驗證腳本

### 全部模塊編譯測試
```bash
#!/bin/bash
cd /home/runner/work/ops-core-root-system/ops-core-root-system

# 測試無依賴模塊
cd tools/auto-remediate && go build && cd ../..
cd 03-ai-governance/auto-remediation && go build && cd ../../..

# 測試有依賴模塊
cd apps/app-main/apps/auto-fix-bot && go mod download && go build ./... && cd ../../../..
cd apps/app-main/apps/my-app && go mod download && go build ./... && cd ../../../..
cd 02-intelligence/modules/ai-governance-advisor/L1-standalone/src/api-service && go mod download && go build && cd ../../../../../..
cd root-system-core/architect/L1-embryonic/src/canonical-engine && go mod download && go build && cd ../../../../../..

echo "✅ 所有模塊編譯成功"
```

### 單獨測試某個模塊
```bash
MODULE_PATH="03-ai-governance/auto-remediation"
cd "$MODULE_PATH"
go mod tidy
go build -v
go test -v ./...
```

---

## 依賴關係圖

```
monorepo/
├── tools/auto-remediate ────────────┐ (標準庫)
├── 03-ai-governance/               │ 
│   └── auto-remediation ───────────┤ (標準庫)
├── apps/app-main/                  │
│   ├── auto-fix-bot ───────────────┤ (GitHub API + CLI)
│   └── my-app ─────────────────────┤ (Gin + ChromeDP)
├── 02-intelligence/                │
│   └── ai-governance-advisor ──────┤ (Gin + DB + NATS)
└── root-system-core/               │
    └── canonical-engine ───────────┘ (Prometheus + YAML)
```

---

## 最小執行依賴

### 1️⃣ 立即可執行 (無外部依賴)
- ✅ `tools/auto-remediate`
- ✅ `03-ai-governance/auto-remediation`

### 2️⃣ 需要依賴下載 (但無外部服務)
- 📦 `apps/app-main/apps/auto-fix-bot` (需要 GITHUB_TOKEN)
- 📦 `apps/app-main/apps/my-app`
- 📦 `root-system-core/architect/L1-embryonic/src/canonical-engine`

### 3️⃣ 需要外部服務
- 🔗 `02-intelligence/...ai-governance-advisor` (需要 PostgreSQL, Redis, NATS)

---

## 故障排除

### 問題: go.mod 缺失
**解決方案**:
```bash
cd <module-path>
go mod init <module-name>
go mod tidy
```

### 問題: 依賴下載失敗
**解決方案**:
```bash
go clean -modcache
go mod download
go mod verify
```

### 問題: 編譯錯誤
**解決方案**:
```bash
go mod tidy
go build -v
```

---

## 更新日期
2025-11-07

## 維護者
root-gov-dev


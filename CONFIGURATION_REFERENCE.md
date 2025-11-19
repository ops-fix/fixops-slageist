# 配置參考手冊 - 統一配置入口

> **責任範圍**: 所有配置文件的統一索引、參數說明、配置範例
> **更新日期**: 2025-11-07

---

## 配置文件清單

### 核心配置

| 文件                  | 位置   | 責任                 | 優先級 |
| --------------------- | ------ | -------------------- | ------ |
| `.env`                | 根目錄 | 環境變量（本地開發） | P0     |
| `docker-compose.yml`  | 根目錄 | 服務編排             | P0     |
| `package.json`        | 根目錄 | Node.js 專案配置     | P0     |
| `pnpm-workspace.yaml` | 根目錄 | Monorepo 工作區      | P0     |
| `tsconfig.json`       | 根目錄 | TypeScript 配置      | P1     |
| `turbo.json`          | 根目錄 | 構建編排             | P1     |

### 治理配置

| 文件                          | 位置                  | 責任            |
| ----------------------------- | --------------------- | --------------- |
| `GOVERNANCE.manifest.json`    | 根目錄                | 治理規範        |
| `.governance/index.yaml`      | .governance/          | 治理索引        |
| `conftest/policies/*.rego`    | conftest/policies/    | OPA 策略        |
| `gatekeeper/templates/*.yaml` | gatekeeper/templates/ | Gatekeeper 約束 |

### 模組配置

| 文件            | 位置       | 責任               |
| --------------- | ---------- | ------------------ |
| `*/module.yaml` | 各模組目錄 | 模組元數據（49個） |
| `*/README.md`   | 各模組目錄 | 模組文檔           |

---

## 一、環境配置 (.env)

### 完整配置範例

```bash
# ==================== 應用配置 ====================
NODE_ENV=development|production
PORT=3004

# ==================== 數據庫配置 ====================
# PostgreSQL
DATABASE_URL=postgresql://user:password@localhost:5432/ops_core
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=ops_core

# ==================== Redis配置 ====================
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379

# ==================== 服務端口 ====================
IDENTITY_SERVICE_PORT=3001
AI_AGENT_PORT=3002
POLICY_EVALUATOR_PORT=3003
BACKEND_PORT=3004
FRONTEND_PORT=5173
HEARTBEAT_PORT=3010

# ==================== AI配置 ====================
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4
# 支援的模型選項：
# - gpt-4: 標準 GPT-4 模型 (8K tokens)
# - gpt-4-turbo: GPT-4 Turbo (128K tokens)
# - gpt-4o: GPT-4 Optimized (128K tokens)
# - o1-preview: GPT-5.1 系列推理模型 (128K tokens, 高推理能力)
# - o1-mini: GPT-5.1 系列精簡推理模型 (65K tokens, 中推理能力)
# - gpt-3.5-turbo: GPT-3.5 Turbo (4K tokens)
OPENAI_BASE_URL=https://api.openai.com/v1
AI_TEMPERATURE=0.7
AI_MAX_TOKENS=4096

# ==================== 安全配置 ====================
JWT_SECRET=your-secret-key-change-this
JWT_EXPIRATION=24h
ENCRYPTION_KEY=your-encryption-key

# ==================== GitHub配置 ====================
GITHUB_TOKEN=ghp_...
GITHUB_REPO=root-gov-dev/ops-core-root-system
GITHUB_WEBHOOK_SECRET=your-webhook-secret

# ==================== 監控配置 ====================
PROMETHEUS_PORT=9090
GRAFANA_PORT=3001

# ==================== 日誌配置 ====================
LOG_LEVEL=info|debug|error
LOG_FORMAT=json|text

# ==================== GitOps配置 ====================
ARGOCD_SERVER=argocd.example.com
ARGOCD_TOKEN=...
FLUX_NAMESPACE=flux-system
```

### 配置優先級

```
1. 環境變量 (最高)
2. .env.local (本地覆蓋)
3. .env.<環境> (.env.production, .env.development)
4. .env (默認)
5. 代碼默認值 (最低)
```

### 本地開發快速配置

```bash
# 複製範例配置
cp .env.example .env

# 修改必要字段
vi .env

# 必改項:
# - DATABASE_URL
# - REDIS_URL
# - JWT_SECRET

# 可選項:
# - OPENAI_API_KEY (如需AI功能)
# - GITHUB_TOKEN (如需GitHub集成)
```

---

## 二、服務編排 (docker-compose.yml)

### 網絡拓撲

```yaml
networks:
  core-network: # 172.20.0.0/16 - 核心服務
  ai-network: # 172.21.0.0/16 - AI服務
  app-network: # 172.22.0.0/16 - 應用服務
  observability: # 監控服務
```

### 服務清單

```yaml
services:
  # 核心服務 (core-network)
  database:
    image: postgres:15
    ports: ['5432:5432']
    volumes: [postgres-data:/var/lib/postgresql/data]

  redis:
    image: redis:7-alpine
    ports: ['6379:6379']
    volumes: [redis-data:/data]

  identity:
    build: ./01-core/identity
    ports: ['3001:3001']
    depends_on: [database]

  event-bus:
    image: redis:7-alpine
    ports: ['6380:6379']

  policy-evaluator:
    build: ./03-ai-governance/policy-evaluator
    ports: ['3003:3003']
    depends_on: [database, redis]

  # AI服務 (ai-network)
  ai-agent:
    build: ./02-intelligence/agents
    ports: ['3002:3002']
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}

  # 應用服務 (app-network)
  backend:
    build: ./root-system-core/apps/backend
    ports: ['3004:3004']
    depends_on: [database, redis, identity, policy-evaluator]

  frontend:
    build: ./root-system-core/apps/frontend
    ports: ['5173:5173']
    depends_on: [backend]

  # FixOpsSLAgeist 服務
  fixops-slageist:
    build: ./01-core/lifecycle/fixops-slageist
    ports: ['3010:3010']
    depends_on: [redis]

  # 監控服務 (observability)
  prometheus:
    image: prom/prometheus:latest
    ports: ['9090:9090']
    volumes: [./prometheus.yml:/etc/prometheus/prometheus.yml]

  grafana:
    image: grafana/grafana:latest
    ports: ['3001:3000']
    depends_on: [prometheus]
```

### 快速操作

```bash
# 啟動所有服務
docker-compose up -d

# 啟動特定服務
docker-compose up -d backend database redis

# 查看狀態
docker-compose ps

# 查看日誌
docker-compose logs -f backend

# 停止所有服務
docker-compose down

# 重啟服務
docker-compose restart backend

# 重建並啟動
docker-compose up -d --build backend
```

---

## 三、TypeScript配置

### tsconfig.json (根配置)

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "lib": ["ES2022", "DOM"],
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@core/*": ["./01-core/*/src"],
      "@shared/*": ["./10-shared/*/src"]
    }
  }
}
```

### 專用配置

| 文件                 | 用途        |
| -------------------- | ----------- |
| `tsconfig.app.json`  | 應用代碼    |
| `tsconfig.core.json` | 核心庫      |
| `tsconfig.node.json` | Node.js工具 |

---

## 四、Monorepo配置

### pnpm-workspace.yaml

```yaml
packages:
  - 'root-system-core/apps/frontend'
  - 'root-system-core/apps/backend'
  - 'root-system-core/packages/*'
  - '01-core/*/src'
  - '10-shared/*/src'
```

### turbo.json (構建編排)

```json
{
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**"]
    },
    "test": {
      "dependsOn": ["build"],
      "cache": false
    },
    "lint": {
      "cache": false
    },
    "dev": {
      "cache": false,
      "persistent": true
    }
  }
}
```

---

## 五、模組配置 (module.yaml)

### 標準格式

```yaml
apiVersion: v1
kind: Module
metadata:
  name: '<module-name>'
  owner: 'team@example.com'
  description: '<description>'
  tags: ['domain:<domain>', 'tiered:L1-L5']
spec:
  moduleIdBase: '<domain>.<module>'
  tiers:
    - name: L1
      moduleId: '<domain>.<module>@L1'
      path: '<module>-L1'
      stability: 'stable'
      risk: 'low'
      required_checks: ['schema-validate', 'contracts-validate']
    - name: L2
      moduleId: '<domain>.<module>@L2'
      path: '<module>-L2'
      stability: 'stable'
      risk: 'medium'
      required_checks: ['schema-validate', 'contracts-validate', 'contract-tests']
    # ... L3-L5
```

---

## 六、配置決策樹

### 需要配置什麼？

```
選擇配置類型:
│
├─ 本地開發環境
│  → 修改 .env
│     - DATABASE_URL
│     - REDIS_URL
│     - JWT_SECRET
│
├─ 服務端口
│  → 修改 docker-compose.yml
│     - ports 映射
│     - environment 變量
│
├─ 構建配置
│  → 修改 tsconfig.json / turbo.json
│     - 路徑別名
│     - 構建順序
│
├─ 模組元數據
│  → 修改 module.yaml
│     - 模組名稱
│     - 層級配置
│     - 依賴關係
│
└─ 治理策略
   → 修改 .governance/ 文件
      - 命名規範
      - 驗證規則
      - 策略強度
```

---

## 七、常見配置任務

### 添加新環境變量

```bash
# 1. 在 .env 中添加
echo "NEW_CONFIG=value" >> .env

# 2. 在代碼中使用
const config = process.env.NEW_CONFIG;

# 3. 在 docker-compose.yml 中傳遞
services:
  backend:
    environment:
      - NEW_CONFIG=${NEW_CONFIG}

# 4. 重啟服務
docker-compose restart backend
```

### 修改服務端口

```bash
# 1. 修改 docker-compose.yml
services:
  backend:
    ports:
      - "3005:3004"  # 主機:容器

# 2. 修改 .env
BACKEND_PORT=3005

# 3. 重啟
docker-compose up -d backend
```

### 添加新模組

```bash
# 1. 創建目錄結構
mkdir -p 01-core/new-module/{new-module-L1,new-module-L2}

# 2. 創建 module.yaml
cat > 01-core/new-module/module.yaml << 'EOF'
apiVersion: v1
kind: Module
metadata:
  name: "new-module"
  owner: "team@example.com"
  description: "New module description"
  tags: ["domain:core", "tiered:L1-L5"]
spec:
  moduleIdBase: "core.new-module"
  tiers:
    - name: L1
      moduleId: "core.new-module@L1"
      path: "new-module-L1"
      stability: "stable"
      risk: "low"
      required_checks: ["schema-validate"]
EOF

# 3. 驗證
python3 scripts/validate-tiers.py 01-core/new-module

# 4. 更新 MODULE_CATALOG.md
```

---

## 總結

**配置層次**:

1. 環境變量 (.env) - 運行時配置
2. 服務編排 (docker-compose.yml) - 服務拓撲
3. 構建配置 (tsconfig.json, turbo.json) - 編譯構建
4. 模組配置 (module.yaml) - 模組元數據
5. 治理配置 (.governance/) - 策略規範

**配置原則**:

- ✅ 敏感信息用環境變量
- ✅ 服務依賴用 docker-compose
- ✅ 構建邏輯用專用配置
- ✅ 元數據用標準格式
- ✅ 所有配置加入版本控制（.env 除外）

**相關文檔**:

- [治理體系](./GOVERNANCE_COMPLETE.md) - 治理配置詳解
- [模組目錄](./MODULE_CATALOG.md) - 模組配置索引
- [自動化手冊](./AUTOMATION_PLAYBOOK.md) - 自動化配置

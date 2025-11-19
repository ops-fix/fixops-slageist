# Brain Controller L1 - 智能決策引擎

## 概述

Brain Controller 是 FixOps 系統的**決策協調中心**，負責 PR 自動化的智能決策、Gate 驗證管理、證據鏈生成和部署協調。

### L1 特性 (Standalone)

- 🧠 **本地開發就緒**: Express.js 服務器，內存狀態管理
- 🔗 **GitHub Webhook**: 接收並處理 PR 事件
- 🛡️ **5層Gate驗證**: Lint → Security → Test → Build → Policy
- 📋 **證據鏈生成**: SHA256哈希鎖定，完整性保證
- 🚀 **部署協調**: 智能部署隊列管理
- 💾 **本地存儲**: 文件系統證據存儲

## 快速啟動

### 環境要求

- Node.js 18+
- npm 或 pnpm
- Git

### 安裝與啟動

```bash
# 安裝依賴
npm install

# 開發模式
npm run dev

# 生產模式
npm start
```

### 環境變量

```bash
# 必需
BRAIN_PORT=3011
GITHUB_WEBHOOK_SECRET=your-webhook-secret

# 可選
NODE_ENV=development
LOG_LEVEL=info
```

## 架構設計

### 核心組件

```
GitHub Webhook → Brain Controller → Gate Pipeline → Evidence Chain
                      ↓                              ↓
                 Decision Engine                Deployment Queue
                      ↓                              ↓
                 Heart (Execution)              Heartbeat (Rhythm)
```

### Gate 驗證流程

```
PR Event → Lint Check → Security Scan → Unit Tests → Build Verify → Policy Check
               ↓             ↓             ↓             ↓             ↓
           [PASS/FAIL]   [PASS/FAIL]   [PASS/FAIL]   [PASS/FAIL]   [PASS/FAIL]
                                           ↓
                                   All Pass → Evidence Chain
                                           ↓
                                   Ready for Deployment
```

## API 接口

### Health Check

```bash
GET /health
```

**響應**:
```json
{
  "status": "healthy",
  "component": "brain",
  "tier": "L1",
  "memory": {...},
  "uptime": 12345,
  "prCount": 3,
  "queueLength": 1
}
```

### Status Dashboard

```bash
GET /status
```

**響應**:
```json
{
  "brain": {
    "component": "brain-controller",
    "tier": "L1",
    "status": "active"
  },
  "statistics": {
    "activePRs": 3,
    "completedGates": 15,
    "evidenceChains": 2
  },
  "activePRs": [...],
  "deploymentQueue": [...]
}
```

### Decision API

```bash
POST /api/brain/evaluate
Content-Type: application/json

{
  "prNumber": 123,
  "context": {...}
}
```

**響應**:
```json
{
  "prNumber": 123,
  "gateResults": {
    "lint": { "status": "success" },
    "security": { "status": "success" },
    "test": { "status": "success" },
    "build": { "status": "success" },
    "policy": { "status": "success" }
  },
  "evidence": {
    "hash": "abc123...",
    "readyForDeployment": true
  },
  "recommendation": "approve"
}
```

### GitHub Webhook

```bash
POST /webhook/github
X-GitHub-Event: pull_request
X-Hub-Signature-256: sha256=...
```

## Gate 配置

### 支持的 Gates

| Gate | 命令 | 超時 | 描述 |
|------|------|------|------|
| **lint** | `npm run lint` | 30s | 代碼風格檢查 |
| **security** | `npm audit --audit-level high` | 60s | 安全漏洞掃描 |
| **test** | `npm test` | 120s | 單元測試 |
| **build** | `npm run build` | 180s | 構建驗證 |
| **policy** | `conftest verify --policy ./conftest/policies ./` | 45s | 策略合規檢查 |

### 自定義 Gate

```javascript
// 在 config.gates 中添加新的 gate
config.gates.customGate = {
  enabled: true,
  timeout: 60000,
  command: 'your-custom-command'
};
```

## 證據鏈

### 證據結構

```json
{
  "prNumber": 123,
  "timestamp": "2025-11-08T10:30:00.000Z",
  "gates": {
    "lint": { "status": "success", "duration": 5234 },
    "security": { "status": "success", "duration": 12456 }
  },
  "hash": "sha256-abc123def456...",
  "readyForDeployment": true
}
```

### Hash 算法

使用 **SHA256** 對 gate 結果進行哈希計算，確保證據鏈完整性：

```javascript
const hash = crypto.createHash('sha256')
  .update(JSON.stringify(gateResults))
  .digest('hex');
```

## 狀態管理

### PR 狀態

```javascript
{
  action: 'opened|synchronize|closed',
  title: 'PR Title',
  branch: 'feature/branch',
  sha: 'commit-sha',
  author: 'username',
  status: 'processing|ready|failed|error',
  evidenceHash: 'sha256-...',
  readyForDeployment: true
}
```

### 部署隊列

```javascript
{
  id: 'uuid',
  prNumber: 123,
  sha: 'merge-commit-sha',
  evidenceHash: 'sha256-...',
  status: 'queued|processing|deployed|failed',
  queuedAt: '2025-11-08T10:30:00.000Z'
}
```

## 集成接口

### Heart Integration

Brain 提供決策邏輯，Heart 執行具體操作：

```javascript
// Brain 發送指令到 Heart
const decision = await brain.evaluate(prNumber);
await heart.execute(decision);
```

### Heartbeat Integration

Brain 提供節拍信號，Heartbeat 管理定時任務：

```javascript
// Brain 註冊到 Heartbeat
heartbeat.register('brain-monitor', {
  interval: 30000,
  action: () => brain.selfCheck()
});
```

## 監控與日誌

### 日誌格式

```
🧠 Brain received GitHub event: pull_request.opened
🧠 Starting gate validation for PR #123
🧠 Executing gate: lint for PR #123
🧠 Gate lint success for PR #123
🧠 Evidence chain generated for PR #123: abc123...
🧠 Deployment queued: uuid-123 for PR #123
```

### 關鍵指標

- **Gate 成功率**: 每個 gate 的通過率
- **證據鏈生成時間**: 從 PR 到證據生成的時間
- **部署隊列長度**: 等待部署的任務數量
- **平均處理時間**: 完整 PR 處理時間

## 故障排除

### 常見問題

1. **Webhook 接收失敗**
   ```bash
   # 檢查簽名配置
   echo $GITHUB_WEBHOOK_SECRET
   
   # 檢查端口
   netstat -tuln | grep 3011
   ```

2. **Gate 執行失敗**
   ```bash
   # 檢查命令是否可用
   npm run lint
   npm test
   conftest --version
   ```

3. **證據鏈生成錯誤**
   ```bash
   # 檢查目錄權限
   ls -la ./evidence/
   mkdir -p ./evidence
   ```

### 調試模式

```bash
NODE_ENV=development LOG_LEVEL=debug npm run dev
```

## 升級路徑

### L1 → L2 (Kubernetes)

- 添加 Kubernetes 部署配置
- Redis 狀態存儲
- 服務發現

### L2 → L3 (Enterprise)

- RBAC 權限控制
- 審計日誌
- 策略引擎集成

## 相關組件

- [Heart Controller](../../../heart/) - 執行引擎
- [Heartbeat Monitor](../../../heartbeat/) - 節拍監控
- [FixOps SLAgeist](../../../lifecycle/fixops-slageist/) - 意識監控

---

**組件**: Brain Controller  
**層級**: L1 (Standalone)  
**端口**: 3011  
**狀態**: Active Development  
**維護者**: FixOps Core Team
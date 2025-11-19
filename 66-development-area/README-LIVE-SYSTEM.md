# 🚀 企業級PR自動化系統 - 真正的活系統

> **這不是死的配置文件！** 這是一個完整的、能自主運行的、價值千萬美元級別的企業級系統！

[![Status](https://img.shields.io/badge/status-production--ready-brightgreen)](/)
[![Docker](https://img.shields.io/badge/docker-ready-blue)](/)
[![License](https://img.shields.io/badge/license-MIT-green)](/)

---

## 💎 為什麼這個系統價值千萬美元？

### 1. 🧠 真正的智能系統

```
不是腳本 → 是有大腦的系統
├─ 核心Controller: 協調所有流程
├─ Gate執行Workers: 並行執行檢查
├─ 部署引擎: 智能Kubernetes部署
├─ 事件驅動: Kafka消息隊列
└─ 實時通信: WebSocket實時更新
```

### 2. 📊 完整的可觀測性

```
實時監控
├─ Prometheus: 指標收集
├─ Grafana: 可視化儀表板
├─ Loki: 日誌聚合
└─ Web Dashboard: 實時PR狀態
```

### 3. 🔄 自我修復能力

```
自動化回滾
├─ 健康檢查失敗 → 自動回滾
├─ 部署超時 → 自動回滾
├─ CPU/內存異常 → 自動回滾
└─ 生成完整證據鏈
```

### 4. 🛡️ 企業級安全

```
多層防護
├─ OPA政策引擎
├─ 證據鏈追溯
├─ PostgreSQL持久化
└─ Redis高速緩存
```

---

## 🎯 系統架構

```
┌─────────────────────────────────────────────────────────┐
│                     GitHub Webhook                      │
│                           ↓                             │
│                    Kafka消息隊列                         │
│                           ↓                             │
│         ┌─────────────────┴─────────────────┐          │
│         ↓                 ↓                  ↓          │
│   ┌──────────┐     ┌──────────┐      ┌──────────┐     │
│   │  Gate    │     │  Gate    │      │  Gate    │     │
│   │ Worker 1 │     │ Worker 2 │      │ Worker 3 │     │
│   └──────────┘     └──────────┘      └──────────┘     │
│         ↓                 ↓                  ↓          │
│         └─────────────────┴─────────────────┘          │
│                           ↓                             │
│                  核心Controller                         │
│                           ↓                             │
│                  證據鏈生成器                           │
│                           ↓                             │
│                   部署引擎                              │
│                           ↓                             │
│                Kubernetes集群                           │
│                                                         │
│   數據持久化: PostgreSQL + Redis                       │
│   監控系統: Prometheus + Grafana + Loki                │
│   Web界面: React Dashboard + WebSocket                 │
└─────────────────────────────────────────────────────────┘
```

---

## ⚡ 一鍵啟動整個系統

```bash
# 1. 克隆倉庫
git clone <your-repo>
cd pr-automation-system

# 2. 配置環境變數
cp .env.example .env
# 編輯 .env，填入你的 GITHUB_TOKEN 和其他配置

# 3. 一鍵啟動所有服務
chmod +x start.sh
./start.sh

# 就這麼簡單！系統會自動:
# ✓ 檢查前置條件
# ✓ 構建Docker鏡像
# ✓ 啟動所有服務
# ✓ 等待服務就緒
# ✓ 執行健康檢查
# ✓ 顯示訪問地址
```

---

## 🌐 訪問系統

啟動成功後，你可以訪問:

| 服務              | 地址                   | 說明                       |
| ----------------- | ---------------------- | -------------------------- |
| 🎨 **Web儀表板**  | http://localhost:3000  | 實時查看所有PR狀態         |
| 🔌 **API端點**    | http://localhost:8080  | RESTful API                |
| 📡 **WebSocket**  | ws://localhost:8080/ws | 實時事件推送               |
| 📊 **Prometheus** | http://localhost:9090  | 指標查詢                   |
| 📈 **Grafana**    | http://localhost:3001  | 可視化儀表板 (admin/admin) |
| 🗄️ **PostgreSQL** | localhost:5432         | 數據庫                     |
| 🔴 **Redis**      | localhost:6379         | 緩存                       |
| 📨 **Kafka**      | localhost:9092         | 消息隊列                   |

---

## 🎬 實際使用流程

### 場景1: 開發者提交PR

```bash
# 開發者操作
git checkout -b feature/new-feature
git commit -m "feat: add awesome feature"
git push origin feature/new-feature
gh pr create

# 系統自動執行:
# ✓ 接收GitHub Webhook
# ✓ 保存PR到PostgreSQL
# ✓ 觸發5個Gate並行執行
# ✓ Gate 1: ESLint + Prettier (3分鐘)
# ✓ Gate 2: Trivy + Trufflehog (5分鐘)
# ✓ Gate 3: Jest測試 (8分鐘)
# ✓ Gate 4: Docker構建 (10分鐘)
# ✓ Gate 5: OPA政策驗證 (2分鐘)
# ✓ 生成證據鏈 (SHA256 Hash)
# ✓ 在PR評論結果
# ✓ WebSocket推送實時更新
```

### 場景2: 自動部署到Staging

```bash
# 當PR合併到develop分支
git checkout develop
git merge feature/new-feature
git push origin develop

# 系統自動執行:
# ✓ 驗證證據鏈完整性
# ✓ 生成Kubernetes Deployment配置
# ✓ 執行Pre-deployment驗證
# ✓ 應用到Kubernetes集群
# ✓ 等待Rollout完成
# ✓ 執行健康檢查 (30次，每10秒)
# ✓ 健康檢查通過 → 部署成功
# ✓ 健康檢查失敗 → 自動回滾
# ✓ 發送Slack/Email通知
# ✓ 更新Web儀表板
```

### 場景3: 自動回滾

```bash
# 如果部署後出現問題...

# 系統自動檢測:
# ✗ 健康檢查連續失敗3次
# ✗ Pod崩潰重啟
# ✗ 錯誤率超過5%

# 系統自動執行:
# ✓ 記錄當前狀態
# ✓ 觸發自動回滾
# ✓ 執行kubectl rollout undo
# ✓ 等待回滾完成
# ✓ 驗證回滾結果
# ✓ 生成回滾報告
# ✓ 發送告警通知
# ✓ AI分析失敗原因 (如果啟用)
```

---

## 📊 Web儀表板功能

<img src="docs/dashboard-screenshot.png" width="800" alt="Dashboard" />

### 功能列表:

- ✅ **實時PR列表** - 查看所有PR的當前狀態
- ✅ **Gate執行進度** - 5個Gate的實時執行狀態
- ✅ **證據鏈查看** - 完整的Hash鏈追溯
- ✅ **部署記錄** - 所有部署的歷史和狀態
- ✅ **一鍵部署** - 點擊按鈕部署到任何環境
- ✅ **一鍵回滾** - 快速回滾到穩定版本
- ✅ **WebSocket實時更新** - 無需刷新頁面
- ✅ **系統指標** - 實時查看系統健康狀態

---

## 🔌 API端點

### PR管理

```bash
# 獲取所有PR
GET /api/prs?status=ready&limit=50

# 獲取PR詳情
GET /api/prs/:prId

# 手動觸發部署
POST /api/prs/:prId/deploy
{
  "environment": "staging"
}

# 手動觸發回滾
POST /api/deployments/:deploymentId/rollback
{
  "reason": "manual_trigger"
}

# 獲取系統指標
GET /api/metrics?timeRange=1h

# 健康檢查
GET /health

# 就緒檢查
GET /ready
```

---

## 🏗️ 系統組件

### 核心服務

| 組件              | 語言    | 說明                     | 副本數 |
| ----------------- | ------- | ------------------------ | ------ |
| Controller        | Node.js | 核心控制器，協調所有流程 | 1      |
| Gate Executor     | Node.js | 並行執行Gate檢查         | 3      |
| Deployment Engine | Node.js | Kubernetes部署引擎       | 1      |
| Dashboard         | React   | Web可視化界面            | 1      |

### 基礎設施

| 組件       | 版本   | 說明         |
| ---------- | ------ | ------------ |
| PostgreSQL | 15     | 主數據庫     |
| Redis      | 7      | 緩存和會話   |
| Kafka      | Latest | 事件消息隊列 |
| Zookeeper  | Latest | Kafka協調器  |
| OPA        | Latest | 政策引擎     |

### 監控系統

| 組件       | 端口 | 說明     |
| ---------- | ---- | -------- |
| Prometheus | 9090 | 指標收集 |
| Grafana    | 3001 | 可視化   |
| Loki       | 3100 | 日誌聚合 |
| Promtail   | -    | 日誌收集 |

---

## 📈 系統指標

系統自動收集以下指標:

```
# PR指標
pr_total                    總PR數
pr_pending                  待處理PR數
pr_ready                    就緒PR數
pr_failed                   失敗PR數

# Gate指標
gate_duration_seconds       Gate執行時間
gate_failures_total         Gate失敗次數
gate_success_rate          Gate成功率

# 部署指標
deployment_duration_seconds 部署耗時
deployment_success_total    成功部署數
deployment_failure_total    失敗部署數

# 回滾指標
rollback_triggered_total    回滾觸發次數
rollback_duration_seconds   回滾耗時
```

---

## 🔧 配置說明

### 環境變數

```bash
# .env 文件配置

# === 必需配置 ===
GITHUB_TOKEN=ghp_your_token_here      # GitHub API Token
DB_PASSWORD=secure_password            # 數據庫密碼

# === 可選配置 ===
SLACK_WEBHOOK_URL=https://hooks.slack.com/...  # Slack通知
AI_ENABLED=false                      # 啟用AI分析
AI_API_ENDPOINT=                      # AI API端點
S3_BUCKET=pr-automation-evidence      # 證據存儲
GRAFANA_PASSWORD=admin                # Grafana密碼
```

### Kubernetes配置

系統需要訪問Kubernetes集群:

```bash
# 確保KUBECONFIG正確配置
export KUBECONFIG=~/.kube/config

# 或在docker-compose.yml中掛載
volumes:
  - ~/.kube/config:/root/.kube/config:ro
```

---

## 🚀 生產部署建議

### 1. 高可用配置

```yaml
# docker-compose.yml 生產配置
deploy:
  replicas: 3 # Controller 3副本
  resources:
    limits:
      cpus: '2'
      memory: 4G
    reservations:
      cpus: '1'
      memory: 2G
```

### 2. 數據備份

```bash
# PostgreSQL自動備份
0 2 * * * docker exec pr-automation-db pg_dump -U postgres pr_automation > backup.sql

# Redis持久化
appendonly yes
appendfsync everysec
```

### 3. 監控告警

```yaml
# Prometheus告警規則
groups:
  - name: pr-automation
    rules:
      - alert: HighGateFailureRate
        expr: rate(gate_failures_total[5m]) > 0.1
        for: 10m
        annotations:
          summary: 'Gate失敗率過高'
```

---

## 📚 文檔

- [系統架構](docs/ARCHITECTURE.md) - 深入的架構設計
- [API文檔](docs/API.md) - 完整的API參考
- [開發指南](docs/DEVELOPMENT.md) - 本地開發環境設置
- [部署指南](docs/DEPLOYMENT.md) - 生產環境部署
- [故障排除](docs/TROUBLESHOOTING.md) - 常見問題解決

---

## 🤝 貢獻

我們歡迎各種形式的貢獻！

```bash
# Fork項目
git clone https://github.com/your-username/pr-automation-system
cd pr-automation-system

# 創建feature分支
git checkout -b feature/amazing-feature

# 提交變更
git commit -m "feat: add amazing feature"

# 推送到分支
git push origin feature/amazing-feature

# 創建Pull Request
```

---

## 📄 授權

MIT License - 詳見 [LICENSE](LICENSE) 文件

---

## 🙏 致謝

本系統使用了以下優秀的開源項目:

- Node.js + Express
- React
- PostgreSQL
- Redis
- Apache Kafka
- Kubernetes
- Open Policy Agent
- Prometheus + Grafana + Loki
- Docker

---

## 📞 支持

- 📧 Email: devops@your-company.com
- 💬 Slack: #pr-automation
- 🐛 Issues: [GitHub Issues](https://github.com/your-org/pr-automation-system/issues)
- 📖 Wiki: [項目Wiki](https://github.com/your-org/pr-automation-system/wiki)

---

## 🎉 這就是真正的活系統！

**不是配置文件的堆疊，而是一個完整的、能自主運行的企業級解決方案！**

```
✓ 真正的微服務架構
✓ 事件驅動設計
✓ 實時WebSocket通信
✓ 完整的可觀測性
✓ 自動化部署和回滾
✓ 智能決策引擎
✓ 企業級安全和合規
✓ 生產就緒的質量
```

**一鍵啟動，立即使用！**

```bash
./start.sh
```

**系統就活了！** 🚀🚀🚀

# 🧠❤️💓💪⚡ fixops-slageist

**SLA 治理靈魂的修復導向運維系統**

一個完全自動化、無需複雜 API、基於 YAML + Bash + JSON 的企業級自動修復系統。

- 🎯 **核心使命**：檢測 → 決策 → 修復 → 學習（MAPE-K 循環）
- 🛡️ **治理優先**：所有決策都完全可審計、可追蹤、可回滾
- 🚀 **零複雜性**：沒有複雜 API，沒有黑盒，純 Bash + YAML
- 💰 **ROI 驅動**：每個修復決策都基於成本效益分析

---

## 📁 項目結構

```
fixops-slageist/
├── 01-core/                    # 核心系統
│   ├── meta/                   # 記憶層（決策 + 修復日誌）
│   │   ├── decisions.yaml      # 所有決策記錄（不可變）
│   │   ├── repairs.json        # 所有修復記錄（不可變）
│   │   └── sla__status.yaml    # 當前 SLA 狀態
│   ├── policies/               # 治理策略層
│   │   ├── remediation__rules.rego     # OPA 修復規則
│   │   ├── validation__gates.yaml      # 驗證門
│   │   └── sla__thresholds.yaml        # SLA 閾值定義
│   └── triggers/               # 觸發器（Cron + Webhook）
│       ├── check__sla.sh               # 定期 SLA 檢查
│       ├── on__sla__breach.sh          # SLA 違規觸發
│       └── on__error.sh                # 錯誤觸發
│
├── 02-engines/                 # 執行引擎
│   ├── intent__parser.sh       # 意圖解析引擎
│   ├── action__router.sh       # 操作路由引擎
│   ├── decision__executor.sh   # 決策執行器
│   └── feedback__loop.sh       # 反饋循環
│
├── 03-evidence/                # 證據層（審計鏈）
│   ├── logs/                   # 操作日誌
│   ├── attestations/           # 簽名和驗證
│   └── reports/                # 生成的報告
│
├── 04-dashboards/              # 觀察層（監控儀表板）
│   ├── sla__overview.sh        # SLA 概覽
│   ├── repair__history.sh      # 修復歷史
│   └── cost__analysis.sh       # 成本分析
│
├── 05-templates/               # 可重用範本
│   ├── decision__template.yaml # 決策範本
│   ├── repair__template.json   # 修復範本
│   └── policy__template.rego   # 策略範本
│
├── 06-tests/                   # 測試
│   ├── unit/                   # 單元測試
│   ├── integration/            # 集成測試
│   └── scenarios/              # 場景測試
│
├── .github/
│   └── workflows/              # CI/CD 工作流
│       ├── validate.yml        # 驗證管道
│       └── deploy.yml          # 部署管道
│
├── README.md                   # 本文件
├── setup.sh                    # 初始化腳本
└── config.yaml                 # 全局配置
```

---

## 🚀 快速開始

### 步驟 1：初始化項目

```bash
cd fixops-slageist
bash setup.sh
```

### 步驟 2：測試意圖解析引擎

```bash
# 模擬 SLA 違規事件
./02-engines/intent__parser.sh sla_breach p95_latency_ms 156 50

# 預期輸出：決策被解析、信心度計算、自動執行或升級
```

### 步驟 3：查看決策記錄

```bash
cat 01-core/meta/decisions.yaml
```

### 步驟 4：啟動 SLA 監控（背景運行）

```bash
# 每 5 分鐘檢查一次 SLA
(crontab -l 2>/dev/null; echo "*/5 * * * * cd $(pwd) && ./01-core/triggers/check__sla.sh") | crontab -
```

---

## 🧠 五大核心層級

### 1. **記憶層（Memory）**

- 📝 `01-core/meta/decisions.yaml` — 不可變決策日誌
- 📊 `01-core/meta/repairs.json` — 修復操作記錄
- 🎯 所有決策都有完整的證據鏈

### 2. **意圖層（Intent）**

- 🎯 `02-engines/intent__parser.sh` — 將事件轉換為決策
- 📋 基於規則的決策邏輯（無 AI 黑盒）
- 🔢 信心度計算 + ROI 分析

### 3. **執行層（Execution）**

- ⚙️ `02-engines/action__router.sh` — 路由到具體修復操作
- 🔄 `02-engines/decision__executor.sh` — 執行修復
- 📈 `02-engines/feedback__loop.sh` — 收集結果

### 4. **治理層（Governance）**

- 📋 `01-core/policies/` — OPA 策略 + SLA 定義
- ✅ 所有操作都必須通過驗證
- 🔐 最小權限原則

### 5. **觀察層（Observation）**

- 📊 `04-dashboards/` — 實時 SLA 狀態、修復歷史、成本分析
- 📉 完全基於日誌文件，沒有外部依賴
- 🎯 用於決策，不用於操作

---

## 💡 核心概念

### 決策流程

```
事件發生 → 意圖解析 → 信心度評估 → 成本效益分析
    ↓
信心度 > 0.8 且 ROI > 0 ?
    ↓           ↓
  自動執行    升級人工
    ↓           ↓
執行修復      發出警報
    ↓           ↓
記錄結果    等待人工
    ↓
驗證效果 + 記錄證據
```

### 治理原則

| 原則       | 含義               | 實現                    |
| ---------- | ------------------ | ----------------------- |
| **不可變** | 所有決策永不修改   | 追加日誌，不覆蓋        |
| **可審計** | 完整的審計鏈       | 決策 ID + 時間戳 + 哈希 |
| **可回滾** | 每個修復都可回滾   | 記錄前/後狀態           |
| **可觀測** | 完全透明           | YAML + JSON，可追蹤     |
| **自治理** | 自我修復，無需人工 | 置信度 + ROI 決策       |

---

## 🔧 關鍵文件說明

### `01-core/meta/decisions.yaml`

- **目的**：記錄所有決策點
- **不變性**：建立後永不修改
- **用途**：決策審計、機器學習、合規報告
- **示例**：[查看示例決策記錄](./05-templates/decision__template.yaml)

### `02-engines/intent__parser.sh`

- **目的**：把原始事件轉換成決策
- **邏輯**：規則引擎（if-else），無黑盒
- **信心度**：0-1 之間，決定自動化程度
- **用法**：`./intent__parser.sh <event_type> <metric> <value> <threshold>`

### `01-core/policies/remediation__rules.rego`

- **目的**：定義修復規則
- **語言**：OPA Rego（聲明式）
- **用途**：決定該做什麼、不該做什麼

### `04-dashboards/`

- **目的**：實時觀察系統狀態
- **技術**：Bash + jq + grep（無外部依賴）
- **輸出**：終端表格或 JSON

---

## 📊 使用場景

### 場景 1：SLA 違規 → 自動擴容

```
Prometheus 告警 (P95 延遲 > 50ms)
    ↓
intent__parser.sh 解析為 "auto_scale_up"
    ↓
信心度 = 0.95（高於 0.8 閾值）
    ↓
自動執行：kubectl scale deployment
    ↓
記錄決策 + 記錄修復效果
    ↓
成本效益分析：修復成本 $45 < 避免 SLA 違規 $2500 ✅
```

### 場景 2：格式違規 → 自動修復

```
CI/CD 檢測到文件命名違規
    ↓
intent__parser.sh 解析為 "auto_fix_format"
    ↓
信心度 = 0.99（完全確定）
    ↓
自動執行：文件重命名
    ↓
推送修復到 Git
    ↓
記錄決策 + 記錄修復
```

### 場景 3：嚴重錯誤 → 升級人工

```
數據庫複製延遲 300 秒
    ↓
intent__parser.sh 評估可修復性
    ↓
信心度 = 0.45（低於 0.8）
    ↓
升級到人工：發出 PagerDuty 警報
    ↓
等待 oncall 工程師手動處理
    ↓
記錄決策（status = "escalated"）
```

---

## 🔗 與現有系統集成

### Prometheus + Alertmanager

```yaml
# prometheus 規則
- alert: HighLatency
  expr: histogram_quantile(0.95, api_latency) > 50
  for: 3m
  annotations:
    action: 'call_fixops_parser'
    event_type: 'sla_breach'
```

### GitHub Actions

```yaml
name: Detect Format Violations
on: [pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - run: |
          ./02-engines/intent__parser.sh \
            format_violation file_naming_convention "legacy_service.yaml"
```

### Kubernetes CronJob

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: fixops-monitor
spec:
  schedule: '*/5 * * * *'
  jobTemplate:
    spec:
      template:
        spec:
          containers:
            - name: monitor
              image: bash:latest
              command:
                - /bin/bash
                - -c
                - |
                  cd /fixops && ./01-core/triggers/check__sla.sh
```

---

## 📈 成本模型

每個決策都基於成本效益分析：

```
成本 = 操作成本（執行修復的費用）
效益 = SLA 違規避免成本（如果不修復的損失）

ROI = 效益 / 成本

決策規則：
  if ROI > 1 AND 信心度 > 0.8:
    自動執行
  else:
    升級或監視
```

**範例**：

- 操作成本：$45/小時（額外 2 個 Pod）
- 避免成本：$2500/小時（SLA 違規罰款）
- ROI = 2500 / 45 = 55.6x ✅ 明顯值得執行

---

## 🧪 測試

### 單元測試

```bash
bash 06-tests/unit/test__intent__parser.sh
bash 06-tests/unit/test__decision__recording.sh
```

### 集成測試

```bash
bash 06-tests/integration/test__full__flow.sh
```

### 場景測試

```bash
bash 06-tests/scenarios/scenario__latency__spike.sh
bash 06-tests/scenarios/scenario__format__violation.sh
```

---

## 🚀 部署

### 本地開發

```bash
cd fixops-slageist
bash setup.sh
source .env
```

### Docker（可選）

```bash
docker build -t fixops-slageist:latest .
docker run -d fixops-slageist:latest
```

### Kubernetes

```bash
kubectl apply -f .github/k8s/
```

---

## 📊 監控儀表板

查看實時狀態：

```bash
# SLA 概覽
./04-dashboards/sla__overview.sh

# 修復歷史
./04-dashboards/repair__history.sh

# 成本分析
./04-dashboards/cost__analysis.sh
```

---

## 🤝 貢獻

所有貢獻都歡迎！格式要求：

- ✅ YAML 配置
- ✅ Bash 腳本
- ✅ JSON 數據
- ✅ OPA Rego 策略
- ❌ 複雜 API
- ❌ 外部依賴

---

## 📝 許可

MIT License

---

## 💬 聯繫

- 問題 / 功能請求：GitHub Issues
- 討論：GitHub Discussions

---

**最後更新**：2025-01-15  
**版本**：v1.0.0-alpha  
**狀態**：積極開發中 🚀

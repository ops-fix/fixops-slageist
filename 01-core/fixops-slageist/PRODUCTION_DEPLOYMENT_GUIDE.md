# 🚀 fixops-slageist 生產環境部署指南

> **目標**: 將 fixops-slageist 連接到實際 Kubernetes 集群，配置生產 Prometheus URL，並集成 Slack/PagerDuty 通知系統，達到 100% 自動化！

---

## 📋 前置需求檢查清單

在開始部署之前，請確保您已準備好以下資源：

### ✅ 必需項目

- [ ] **Kubernetes 集群訪問**
  - 集群已運行並可訪問
  - 擁有適當的 RBAC 權限（至少能夠 create/update Deployments, Services, ConfigMaps）
  - kubectl 已安裝並配置正確的 context

- [ ] **Prometheus 監控系統**
  - Prometheus 服務器已部署並運行
  - 有可訪問的 Prometheus URL
  - Prometheus 已配置抓取目標應用的指標

### 📌 可選項目（但強烈推薦）

- [ ] **Slack 工作區**
  - 已創建 Slack App
  - 已獲取 Incoming Webhook URL
  - 已設置接收警報的頻道（推薦: #sla-alerts）

- [ ] **PagerDuty 服務**
  - 已創建 PagerDuty 服務
  - 已獲取 Events API V2 Integration Key
  - 已配置 On-Call 排程

---

## 🔧 步驟 1: 配置 Kubernetes 集群連接

### 1.1 安裝和配置 kubectl

如果尚未安裝 kubectl：

```bash
# Linux
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
chmod +x kubectl
sudo mv kubectl /usr/local/bin/

# macOS
brew install kubectl

# 驗證安裝
kubectl version --client
```

### 1.2 配置集群訪問

**方法 A: 使用現有的 kubeconfig**

```bash
# 查看可用的 contexts
kubectl config get-contexts

# 切換到生產集群 context
kubectl config use-context production

# 驗證連接
kubectl cluster-info
kubectl get nodes
```

**方法 B: 從雲提供商獲取憑證**

<details>
<summary>AWS EKS</summary>

```bash
# 安裝 AWS CLI
aws --version

# 更新 kubeconfig
aws eks update-kubeconfig \
  --region us-east-1 \
  --name production-cluster \
  --alias production

# 驗證
kubectl get svc
```

</details>

<details>
<summary>Google GKE</summary>

```bash
# 安裝 gcloud CLI
gcloud --version

# 獲取集群憑證
gcloud container clusters get-credentials production-cluster \
  --region us-central1 \
  --project your-project-id

# 驗證
kubectl get svc
```

</details>

<details>
<summary>Azure AKS</summary>

```bash
# 安裝 Azure CLI
az --version

# 獲取集群憑證
az aks get-credentials \
  --resource-group production-rg \
  --name production-cluster

# 驗證
kubectl get svc
```

</details>

### 1.3 更新環境變量

編輯 `/01-core/fixops-slageist/.env` 文件：

```bash
# 當前的 context 名稱
KUBE_CONTEXT=production

# 部署的命名空間（根據您的集群設置調整）
KUBE_NAMESPACE=default
```

### 1.4 測試 K8s 集成

```bash
cd /home/user/ops-core-root-system/01-core/fixops-slageist

# 使用 K8s 助手腳本測試連接
bash scripts/k8s-helper.sh check

# 列出所有 Deployments
bash scripts/k8s-helper.sh list

# 查看特定 Deployment 的狀態（替換為實際的 deployment 名稱）
bash scripts/k8s-helper.sh status api-server
```

---

## 📊 步驟 2: 配置生產 Prometheus URL

### 2.1 確定 Prometheus URL

根據您的 Prometheus 部署方式，選擇合適的 URL：

**選項 A: 集群內部訪問（推薦）**

如果 Prometheus 部署在同一 Kubernetes 集群中：

```bash
# 查找 Prometheus Service
kubectl get svc -n monitoring

# 假設輸出顯示：
# NAME         TYPE        CLUSTER-IP      EXTERNAL-IP   PORT(S)
# prometheus   ClusterIP   10.96.100.50    <none>        9090/TCP

# 使用內部 DNS 名稱
PROMETHEUS_URL=http://prometheus.monitoring.svc.cluster.local:9090
```

**選項 B: 外部訪問**

如果 Prometheus 有外部 Ingress 或 LoadBalancer：

```bash
# 查找外部 URL
kubectl get ingress -n monitoring

# 或者查找 LoadBalancer IP
kubectl get svc prometheus -n monitoring

# 示例 URL
PROMETHEUS_URL=http://prometheus-prod.your-domain.com:9090
# 或 HTTPS
PROMETHEUS_URL=https://prometheus.your-domain.com
```

### 2.2 驗證 Prometheus 可訪問性

```bash
# 測試連接（替換為實際 URL）
PROMETHEUS_URL="http://prometheus.monitoring.svc.cluster.local:9090"

# 如果是集群外部訪問
curl -s "${PROMETHEUS_URL}/api/v1/status/config" | jq .status

# 如果是集群內部，可以通過 kubectl port-forward 測試
kubectl port-forward -n monitoring svc/prometheus 9090:9090 &
curl -s "http://localhost:9090/api/v1/query?query=up" | jq .

# 關閉 port-forward
kill %1
```

### 2.3 更新配置

編輯 `/01-core/fixops-slageist/.env` 文件：

```bash
# 生產環境 Prometheus URL
PROMETHEUS_URL=http://prometheus.monitoring.svc.cluster.local:9090
```

### 2.4 測試 Prometheus 集成

```bash
cd /home/user/ops-core-root-system/01-core/fixops-slageist

# 加載環境變量
source .env

# 執行 SLA 檢查（會查詢 Prometheus）
bash 01-core/triggers/check__sla.sh

# 查看輸出，應該能看到從 Prometheus 獲取的指標
```

---

## 💬 步驟 3: 配置 Slack 通知

### 3.1 創建 Slack App 和 Webhook

1. **前往 Slack API 控制台**
   - 訪問 https://api.slack.com/apps
   - 點擊 "Create New App"
   - 選擇 "From scratch"
   - 輸入 App 名稱: `FixOps SLAgeist`
   - 選擇您的工作區

2. **啟用 Incoming Webhooks**
   - 在左側菜單選擇 "Incoming Webhooks"
   - 開啟 "Activate Incoming Webhooks"

3. **添加 Webhook to Workspace**
   - 點擊 "Add New Webhook to Workspace"
   - 選擇要發送警報的頻道（建議創建 `#sla-alerts` 頻道）
   - 點擊 "Allow"

4. **複製 Webhook URL**
   - 複製生成的 Webhook URL（格式: `https://hooks.slack.com/services/T.../B.../...`）

### 3.2 配置 Slack Webhook

編輯 `/01-core/fixops-slageist/.env` 文件：

```bash
# Slack Webhook URL
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXX

# Slack 頻道
SLACK_CHANNEL=#sla-alerts
```

### 3.3 測試 Slack 通知

```bash
cd /home/user/ops-core-root-system/01-core/fixops-slageist

# 加載環境變量
source .env

# 發送測試通知
curl -X POST "${SLACK_WEBHOOK_URL}" \
  -H 'Content-Type: application/json' \
  -d '{
    "text": "FixOps SLAgeist 測試通知",
    "attachments": [{
      "color": "good",
      "text": "🎉 Slack 集成配置成功！系統已準備好發送 SLA 警報。"
    }]
  }'
```

如果配置正確，您應該在 Slack 頻道中看到測試消息。

### 3.4 觸發真實的 SLA 警報（可選測試）

```bash
# 模擬 SLA 違規以觸發 Slack 通知
bash 02-engines/intent__parser.sh sla_breach p95_latency_ms 156 50

# 檢查 Slack 頻道是否收到警報
```

---

## 🚨 步驟 4: 配置 PagerDuty 集成

### 4.1 創建 PagerDuty 服務和 Integration Key

1. **登錄 PagerDuty**
   - 訪問 https://your-org.pagerduty.com

2. **創建或選擇服務**
   - 前往 "Services" → "Service Directory"
   - 點擊 "New Service" 或選擇現有服務（如 "Production SLA Monitoring"）

3. **添加 Events API V2 集成**
   - 在服務頁面，選擇 "Integrations" 標籤
   - 點擊 "Add Integration"
   - 搜索並選擇 "Events API V2"
   - 點擊 "Add"

4. **複製 Integration Key**
   - 複製生成的 Integration Key（32 位十六進制字符串）

### 4.2 配置 PagerDuty Integration Key

編輯 `/01-core/fixops-slageist/.env` 文件：

```bash
# PagerDuty Integration Key
PAGERDUTY_KEY=your-integration-key-here-32-hex-chars
```

### 4.3 測試 PagerDuty 通知

```bash
cd /home/user/ops-core-root-system/01-core/fixops-slageist

# 加載環境變量
source .env

# 發送測試警報
curl -X POST "https://events.pagerduty.com/v2/enqueue" \
  -H 'Content-Type: application/json' \
  -d "{
    \"routing_key\": \"${PAGERDUTY_KEY}\",
    \"event_action\": \"trigger\",
    \"payload\": {
      \"summary\": \"FixOps SLAgeist 測試警報\",
      \"severity\": \"info\",
      \"source\": \"fixops-slageist\",
      \"custom_details\": {
        \"message\": \"PagerDuty 集成配置成功！\"
      }
    }
  }"
```

如果配置正確，您應該在 PagerDuty 中看到新的事件。

### 4.4 觸發關鍵級別警報（可選測試）

```bash
# 模擬關鍵 SLA 違規以觸發 PagerDuty 警報
bash 02-engines/intent__parser.sh database_replication_lag db_replication_delay 300 60

# 檢查 PagerDuty 是否收到警報並觸發 On-Call 通知
```

---

## 🔐 步驟 5: 安全配置（可選但推薦）

### 5.1 使用 Kubernetes Secrets 存儲敏感信息

```bash
cd /home/user/ops-core-root-system/01-core/fixops-slageist

# 創建 Kubernetes Secret
kubectl create secret generic fixops-slageist-secrets \
  --from-literal=slack-webhook-url="${SLACK_WEBHOOK_URL}" \
  --from-literal=pagerduty-key="${PAGERDUTY_KEY}" \
  --namespace=default

# 驗證 Secret
kubectl get secret fixops-slageist-secrets -o yaml
```

### 5.2 更新 Deployment 使用 Secrets

編輯 `fixops-slageist-L1/manifests/deployment.yaml`，添加環境變量從 Secret 讀取：

```yaml
env:
  - name: SLACK_WEBHOOK_URL
    valueFrom:
      secretKeyRef:
        name: fixops-slageist-secrets
        key: slack-webhook-url
  - name: PAGERDUTY_KEY
    valueFrom:
      secretKeyRef:
        name: fixops-slageist-secrets
        key: pagerduty-key
  - name: PROMETHEUS_URL
    value: 'http://prometheus.monitoring.svc.cluster.local:9090'
```

---

## 🚀 步驟 6: 部署到 Kubernetes

### 6.1 部署 L1 版本（推薦從這裡開始）

```bash
cd /home/user/ops-core-root-system/01-core/fixops-slageist

# 應用所有 Manifests
kubectl apply -f fixops-slageist-L1/manifests/

# 驗證部署
kubectl get deployments -l app=fixops-slageist-l1
kubectl get pods -l app=fixops-slageist-l1
kubectl get svc -l app=fixops-slageist-l1

# 查看日誌
kubectl logs -f deployment/fixops-slageist-l1
```

### 6.2 或使用 Helm 部署 L2 版本

```bash
cd /home/user/ops-core-root-system/01-core/fixops-slageist/fixops-slageist-L2

# 更新 Helm values
cat > custom-values.yaml <<EOF
replicaCount: 3

autoscaling:
  enabled: true
  minReplicas: 2
  maxReplicas: 10

prometheus:
  enabled: true
  url: http://prometheus.monitoring.svc.cluster.local:9090

alerts:
  slack:
    enabled: true
    webhookUrl: ${SLACK_WEBHOOK_URL}
    channel: "#sla-alerts"

  pagerduty:
    enabled: true
    integrationKey: ${PAGERDUTY_KEY}

autoRemediation:
  enabled: true
  approvalRequired: false
  dryRun: false
EOF

# 部署 Helm Chart
helm install fixops-slageist ./helm -f custom-values.yaml

# 驗證部署
helm status fixops-slageist
kubectl get all -l app.kubernetes.io/name=fixops-slageist
```

---

## ⏰ 步驟 7: 啟用自動化監控

### 7.1 配置 Cron Job（本地運行）

如果在虛擬機或專用服務器上運行：

```bash
cd /home/user/ops-core-root-system/01-core/fixops-slageist

# 運行集成配置腳本（會自動設置 Cron）
bash scripts/configure-integrations.sh

# 手動添加 Cron Job
(crontab -l 2>/dev/null; echo "*/5 * * * * cd $(pwd) && ./01-core/triggers/check__sla.sh >> /tmp/fixops-slageist.log 2>&1") | crontab -

# 驗證 Cron Job
crontab -l

# 查看日誌
tail -f /tmp/fixops-slageist.log
```

### 7.2 或使用 Kubernetes CronJob（推薦）

創建 `k8s-cronjob.yaml`：

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: fixops-slageist-sla-check
  namespace: default
spec:
  schedule: '*/5 * * * *' # 每 5 分鐘執行一次
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 3
  jobTemplate:
    spec:
      template:
        spec:
          containers:
            - name: sla-check
              image: ops-core/fixops-slageist-l1:1.0.0
              command: ['/bin/bash']
              args: ['-c', 'cd /app && ./01-core/triggers/check__sla.sh']
              env:
                - name: PROMETHEUS_URL
                  value: 'http://prometheus.monitoring.svc.cluster.local:9090'
                - name: SLACK_WEBHOOK_URL
                  valueFrom:
                    secretKeyRef:
                      name: fixops-slageist-secrets
                      key: slack-webhook-url
                - name: PAGERDUTY_KEY
                  valueFrom:
                    secretKeyRef:
                      name: fixops-slageist-secrets
                      key: pagerduty-key
          restartPolicy: OnFailure
```

部署：

```bash
kubectl apply -f k8s-cronjob.yaml

# 驗證 CronJob
kubectl get cronjobs
kubectl get jobs -w

# 查看最近一次執行的日誌
kubectl logs job/fixops-slageist-sla-check-xxxxx
```

---

## ✅ 步驟 8: 驗證完整流程

### 8.1 運行端到端測試

```bash
cd /home/user/ops-core-root-system/01-core/fixops-slageist

# 1. 加載環境變量
source .env

# 2. 運行快速測試
bash 05-tests/quickstart.sh

# 3. 運行集成測試
bash 05-tests/test-integrations.sh

# 4. 手動觸發 SLA 檢查
bash 01-core/triggers/check__sla.sh

# 5. 查看 SLA 儀表板
bash 04-dashboards/sla__overview.sh
```

### 8.2 驗證清單

確認以下項目都正常工作：

- [ ] **Kubernetes 連接**

  ```bash
  kubectl get nodes
  ```

- [ ] **Prometheus 查詢**

  ```bash
  curl -s "${PROMETHEUS_URL}/api/v1/query?query=up" | jq .
  ```

- [ ] **Slack 通知**
  - 檢查 #sla-alerts 頻道是否收到測試消息

- [ ] **PagerDuty 警報**
  - 檢查 PagerDuty 事件列表

- [ ] **自動化監控**

  ```bash
  # 檢查 Cron Job
  kubectl get cronjobs
  kubectl logs job/fixops-slageist-sla-check-xxxxx
  ```

- [ ] **修復決策引擎**
  ```bash
  bash 02-engines/intent__parser.sh sla_breach p95_latency_ms 156 50
  # 應該看到決策輸出和信心度分數
  ```

---

## 🎯 步驟 9: 配置 SLA 閾值

根據您的實際業務需求，更新 SLA 閾值：

```bash
# 編輯 SLA 閾值配置
vi 01-core/policies/sla__thresholds.yaml
```

示例配置（根據實際情況調整）：

```yaml
system_slas:
  api-server-prod:
    tier: 'critical'
    availability:
      target: 99.99%
      critical_threshold: 99.95%
    latency:
      p95: 50ms # 調整為實際目標
      p99: 100ms
      critical_threshold: 100ms
    auto_remediation_triggers:
      - trigger: 'p95_latency_breach'
        action: 'auto_scale_up'
        confidence: 0.95

  database-prod:
    tier: 'critical'
    availability:
      target: 99.999%
    latency:
      p95: 10ms
    auto_remediation_triggers:
      - trigger: 'replication_lag'
        action: 'trigger_failover'
        confidence: 0.40 # 低信心度，會升級到 PagerDuty


  # 添加您的其他系統...
```

---

## 📊 步驟 10: 設置 Grafana 儀表板（可選）

### 10.1 導入 FixOps SLAgeist 儀表板

1. **準備 Grafana 數據源**
   - 確保 Grafana 已配置 Prometheus 數據源

2. **導入儀表板**
   - 在 Grafana 中，前往 "Dashboards" → "Import"
   - 使用以下 PromQL 查詢創建面板：

```promql
# SLA 違規次數（最近 24 小時）
sum(increase(sla_breach_total[24h])) by (system)

# P95 延遲趨勢
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))

# 自動修復成功率
(sum(repair_success_total) / sum(repair_total)) * 100

# 成本節省（最近 30 天）
sum(sla_breach_cost_saved_total[30d])
```

3. **設置警報規則**（與 fixops-slageist 協同工作）
   - 在 Grafana 中設置視覺化警報
   - 嚴重違規仍然通過 fixops-slageist 觸發 PagerDuty

---

## 🎉 完成！恭喜達到 100% 自動化！

您已成功完成以下配置：

✅ **Kubernetes 集群連接** - 可以自動擴容和管理 Pod
✅ **生產 Prometheus URL** - 實時監控 SLA 指標
✅ **Slack 通知** - 即時警報到團隊頻道
✅ **PagerDuty 集成** - 關鍵事件自動升級 On-Call
✅ **自動化監控** - Cron/CronJob 每 5 分鐘檢查
✅ **智能決策引擎** - 自動分析並執行修復操作

---

## 📚 後續步驟

### 監控和維護

1. **定期檢查日誌**

   ```bash
   kubectl logs -f deployment/fixops-slageist-l1
   tail -f /tmp/fixops-slageist.log
   ```

2. **查看決策歷史**

   ```bash
   cat 01-core/meta/decisions.yaml
   cat 01-core/meta/repairs.json
   ```

3. **查看 SLA 狀態**
   ```bash
   bash 04-dashboards/sla__overview.sh
   ```

### 優化和擴展

1. **調整決策閾值**
   - 編輯 `config.yaml` 中的 `decision.auto_execute_confidence_threshold`
   - 根據實際修復成功率調整

2. **添加新的修復規則**
   - 編輯 `01-core/policies/remediation__rules.rego`
   - 添加自定義修復邏輯

3. **擴展到更多系統**
   - 在 `01-core/policies/sla__thresholds.yaml` 中添加新系統
   - 配置相應的 Prometheus 查詢

---

## 🆘 故障排除

### 問題 1: Prometheus 無法連接

```bash
# 測試網絡連通性
kubectl run -it --rm debug --image=curlimages/curl --restart=Never -- \
  curl -v http://prometheus.monitoring.svc.cluster.local:9090/api/v1/status/config

# 檢查 DNS 解析
kubectl run -it --rm debug --image=busybox --restart=Never -- \
  nslookup prometheus.monitoring.svc.cluster.local
```

### 問題 2: Slack 通知未收到

```bash
# 驗證 Webhook URL
curl -X POST "${SLACK_WEBHOOK_URL}" \
  -H 'Content-Type: application/json' \
  -d '{"text": "Test"}'

# 檢查環境變量
echo $SLACK_WEBHOOK_URL
```

### 問題 3: PagerDuty 警報未觸發

```bash
# 驗證 Integration Key 格式（應該是 32 位十六進制）
echo $PAGERDUTY_KEY | wc -c  # 應該輸出 33（32 字符 + 換行符）

# 發送測試事件
curl -X POST "https://events.pagerduty.com/v2/enqueue" \
  -H 'Content-Type: application/json' \
  -d "{\"routing_key\": \"${PAGERDUTY_KEY}\", \"event_action\": \"trigger\", \"payload\": {\"summary\": \"Test\", \"severity\": \"info\", \"source\": \"test\"}}"
```

### 問題 4: Kubernetes 權限不足

```bash
# 檢查當前用戶權限
kubectl auth can-i create deployments
kubectl auth can-i update deployments
kubectl auth can-i get services

# 如果權限不足，聯繫集群管理員授予權限
```

---

## 📞 支持和反饋

如果遇到問題或需要幫助：

1. **查看文檔**
   - [README.md](./README.md)
   - [DEPLOYMENT.md](./DEPLOYMENT.md)
   - [AUTOMATION_READINESS_REPORT.md](./AUTOMATION_READINESS_REPORT.md)

2. **檢查日誌**
   - 系統日誌: `02-evidence/logs/`
   - 決策日誌: `01-core/meta/decisions.yaml`
   - 修復日誌: `01-core/meta/repairs.json`

3. **聯繫團隊**
   - 提交 Issue 到項目倉庫
   - 發送郵件到 ops-team@your-org.com

---

**祝您部署順利！🎉**

_最後更新: 2025-11-09_

# Architect 快速開始指南 ⚡

> 5分鐘內啟動並運行 AI 自主治理平台

---

## 🎯 目標

完成本指南後，您將：
- ✅ 理解 Architect 的核心概念
- ✅ 部署 Level 1 (Embryonic) 環境
- ✅ 驗證系統健康
- ✅ 準備升級到 Level 2

**預計時間**: 5-10 分鐘

---

## 📋 前置需求

### 必需
- ✅ Kubernetes 1.28+ 集群
- ✅ kubectl 已配置
- ✅ Helm 3.0+
- ✅ 至少 4 CPU cores, 8Gi RAM, 50Gi Storage

### 可選
- Prometheus (用於監控)
- Grafana (用於可視化)
- Slack Webhook (用於告警)

---

## 🚀 三步部署

### Step 1: 克隆並進入項目

```bash
# 進入 architect 目錄
cd /path/to/ArchitectSparkPrototypeDev/architect

# 查看結構
ls -la
# artifacts/  L1-embryonic/  L2-juvenile/  L3-adolescent/  L4-mature/  L5-transcendent/
```

### Step 2: 部署 Level 1

```bash
# 進入 L1 目錄
cd L1-embryonic/

# 運行部署前檢查
./scripts/l1-deployment-check.sh

# 部署 L1
./scripts/deploy.sh

# 等待 Pod 就緒 (約 2-3 分鐘)
kubectl get pods -n architect --watch
```

**預期輸出**:
```
NAME                                   READY   STATUS    RESTARTS   AGE
canonical-engine-xxx                   1/1     Running   0          2m
schema-validator-xxx                   1/1     Running   0          2m
policy-enforcer-xxx                    1/1     Running   0          2m
gate-execution-engine-xxx              1/1     Running   0          2m
provenance-manager-xxx                 1/1     Running   0          2m
```

### Step 3: 驗證部署

```bash
# 檢查健康狀態
./scripts/health-check.sh

# 查看健康分數
kubectl logs -n architect deployment/canonical-engine | grep "健康分數"
# 輸出應該 ≥ 95%

# 測試 API
kubectl port-forward -n architect svc/api-gateway 8080:8080 &
curl http://localhost:8080/health
# 應該返回 {"status": "healthy"}
```

---

## 🎉 恭喜！Level 1 已就緒

您現在擁有一個完全運行的 AI 自主治理平台！

---

## 📊 下一步操作

### 選項 A: 探索 Level 1 功能

```bash
# 查看 Gate 拓撲
kubectl get cm -n architect gate-topology -o yaml

# 測試策略執行
kubectl apply -f L1-embryonic/deploy/examples/test-deployment.yaml

# 查看策略決策
kubectl logs -n architect deployment/policy-enforcer

# 訪問 Grafana 儀表板
kubectl port-forward -n architect svc/grafana 3000:3000
# 打開 http://localhost:3000
```

### 選項 B: 準備升級到 Level 2

```bash
# 檢查升級就緒性
./upgrade-to-l2.sh --check

# 查看升級報告
cat /tmp/upgrade-readiness-report.json

# 如果就緒，執行升級
./upgrade-to-l2.sh --execute

# 切換到 L2
cd ../L2-juvenile/
```

---

## 🔍 常見問題

### Q1: Pod 無法啟動？

```bash
# 檢查 Pod 狀態
kubectl describe pod -n architect <pod-name>

# 查看日誌
kubectl logs -n architect <pod-name>

# 參考故障排查
cat L1-embryonic/docs/TROUBLESHOOTING.md
```

### Q2: 資源不足？

```bash
# 檢查節點資源
kubectl top nodes

# 減少副本數
kubectl scale deployment -n architect canonical-engine --replicas=1
```

### Q3: 如何卸載？

```bash
# 刪除 namespace（會刪除所有資源）
kubectl delete namespace architect

# 或使用 Helm
helm uninstall architect-l1 -n architect
```

---

## 📖 深入學習

### 核心文檔
- 📘 [主索引](./MASTER_INDEX.md) - 完整導航
- 🏗️ [架構總覽](./ARCHITECTURE_OVERVIEW.md) - 深入理解
- 📋 [L1 README](../L1-embryonic/README.md) - Level 1 詳解

### 進階主題
- 🔐 [供應鏈安全](../L1-embryonic/docs/PROVENANCE_SCHEMA.yaml)
- 📊 [可觀測性](../L1-embryonic/docs/OBSERVABILITY_PLAN.yaml)
- 🚪 [Gate 策略](../L1-embryonic/policies/rego/)
- 🔧 [性能調優](../L1-embryonic/docs/PERF_BUDGET.yaml)

---

## 🎓 關鍵概念

### 1. 治理生命體

Architect 不是工具，而是**自我演化的生命體**：
- DNA (配置) → 基因表達
- Gate (決策) → 反射弧
- Learning (優化) → 神經系統

### 2. Gate 拓撲

四個核心 Gate 並行/串行執行：
```
┌─────────────┐  ┌──────────────┐  ┌─────────────────┐
│ Security    │  │ Compliance   │  │ Performance     │
│ Gate        │  │ Gate         │  │ Gate            │
└──────┬──────┘  └──────┬───────┘  └────────┬────────┘
       │                 │                    │
       └─────────────────┴────────────────────┘
                         │
                   ┌─────▼──────────────┐
                   │ Supply Chain Gate  │
                   └────────────────────┘
```

### 3. 升級通道

L1 → L2 → L3 → L4 → L5：
- 每個級別都是前一級別的自然演化
- 自動化升級檢查
- 零停機升級
- 回滾能力

---

## 🛠️ 開發者快速參考

### 添加新策略

```bash
# 1. 創建 Rego 文件
cat > L1-embryonic/policies/rego/my_policy.rego << EOF
package architect.custom.my_policy

default allow = false

allow {
    input.resource.kind == "Deployment"
    input.operation == "CREATE"
}
EOF

# 2. 驗證語法
opa check L1-embryonic/policies/rego/my_policy.rego

# 3. 應用策略
kubectl create configmap -n architect my-policy \
  --from-file=L1-embryonic/policies/rego/my_policy.rego
```

### 修改 Gate 配置

```bash
# 編輯 Gate 拓撲
kubectl edit cm -n architect gate-topology

# 重新加載配置
kubectl rollout restart deployment -n architect gate-execution-engine
```

### 查看指標

```bash
# Port forward Prometheus
kubectl port-forward -n architect svc/prometheus 9090:9090

# 查詢 Gate 延遲
curl 'http://localhost:9090/api/v1/query?query=histogram_quantile(0.99,rate(gate_execution_duration_seconds_bucket[5m]))'
```

---

## 🚨 重要提示

### ⚠️ 生產環境建議

1. **資源規劃**: L1 最低 4 cores + 8Gi RAM
2. **備份策略**: 定期備份 ConfigMaps 和 Secrets
3. **監控告警**: 配置 Prometheus 告警規則
4. **安全加固**: 啟用 mTLS 和 RBAC
5. **更新維護**: 定期檢查安全更新

### ✅ 最佳實踐

- 在非生產環境先測試
- 使用 GitOps 管理配置
- 啟用審計日誌
- 定期運行健康檢查
- 文檔所有配置變更

---

## 📞 需要幫助？

### 文檔資源
- 🐛 [故障排查指南](../L1-embryonic/docs/TROUBLESHOOTING.md)
- 📖 [完整文檔](../L1-embryonic/docs/)
- 💬 [FAQ](../L1-embryonic/docs/FAQ.md)

### 支持團隊
- **架構**: architecture@enterprise.com
- **平台**: platform-team@enterprise.com
- **安全**: security@enterprise.com
- **緊急**: oncall@enterprise.com (24/7)

### 社區
- Slack: #architect-support
- GitHub: Issues & Discussions

---

## 🎯 下一步

選擇您的路徑：

**🔍 探索者路徑**
```bash
cd L1-embryonic/docs/
ls -la  # 查看所有文檔
```

**⚡ 實踐者路徑**
```bash
cd L1-embryonic/deploy/examples/
kubectl apply -f sample-deployment.yaml
```

**🚀 進化者路徑**
```bash
./upgrade-to-l2.sh --check  # 準備升級到 L2
```

---

**開始您的 AI 治理之旅！** 🌟

返回 [主索引](./MASTER_INDEX.md) | 繼續到 [架構總覽](./ARCHITECTURE_OVERVIEW.md)

# Architect Platform - 產品演示指南

## 🎯 演示目標

向潛在客戶展示 Architect 如何在 **30 分鐘內** 解決他們的核心痛點：

- ✅ 自動化合規檢查
- ✅ 智能異常檢測與自動修復
- ✅ AI 驅動的性能優化
- ✅ 大幅降低運維成本

---

## 📋 演示前準備 (5分鐘)

### 環境需求

```bash
# 1. Kubernetes 集群 (v1.24+)
kubectl version --short

# 2. 安裝 Architect L1
curl -fsSL https://get.architect-platform.io/l1 | bash

# 3. 載入演示數據
kubectl apply -f https://demo.architect-platform.io/sample-workload.yaml
```

### 演示環境驗證

```bash
# 確認所有組件就緒
kubectl get pods -n architect

# 應該看到:
# ✅ gate-controller
# ✅ policy-engine
# ✅ supply-chain-verifier
# ✅ prometheus
```

---

## 🎬 演示腳本

### 場景 1: 即時合規掃描 (5分鐘)

**客戶痛點**: "我們需要通過 PCI-DSS 審核，但不知道從哪裡開始"

**演示步驟**:

```bash
# 1. 運行全面合規掃描
kubectl exec -it deploy/gate-controller -n architect -- \
  architect scan --standard pci-dss --format json

# 立即顯示結果 (模擬輸出):
```

```json
{
  "scan_id": "scan-20241103-001",
  "standard": "PCI-DSS v4.0",
  "total_checks": 187,
  "passed": 142,
  "failed": 45,
  "compliance_score": 75.9,
  "critical_issues": 8,
  "findings": [
    {
      "severity": "CRITICAL",
      "control": "PCI-DSS 2.2.5",
      "description": "Container running as root",
      "resource": "deployment/payment-service",
      "recommendation": "Set runAsNonRoot: true in securityContext"
    },
    {
      "severity": "HIGH",
      "control": "PCI-DSS 4.1",
      "description": "Unencrypted communication detected",
      "resource": "service/database",
      "recommendation": "Enable mTLS with Service Mesh"
    }
  ]
}
```

**展示價值**:

- ⚡ **即時**: 3秒內完成 187 項檢查
- 🎯 **精準**: 定位到具體的 Pod 和配置問題
- 💡 **可執行**: 提供修復建議

```bash
# 2. 自動生成合規報告
architect report --format pdf --output pci-compliance-report.pdf

# 3. 顯示報告預覽
open pci-compliance-report.pdf
```

**互動環節**:
"這份報告通常需要花多少時間準備？" → **客戶回答** → "用 Architect 只需 30 秒"

---

### 場景 2: 自動修復演示 (L2功能) (8分鐘)

**客戶痛點**: "我們經常半夜被叫醒處理 Pod 崩潰"

**演示步驟**:

```bash
# 1. 部署 L2 (如果尚未部署)
./architect/L2-juvenile/deploy/l2-installer.sh

# 2. 監控 Dashboard
kubectl port-forward svc/architect-dashboard 8080:80 -n architect &
open http://localhost:8080
```

**模擬故障場景**:

```bash
# 3. 觸發 OOM 錯誤 (模擬)
kubectl apply -f - <<EOF
apiVersion: v1
kind: Pod
metadata:
  name: memory-hog
  namespace: demo
spec:
  containers:
  - name: app
    image: polinux/stress
    resources:
      limits:
        memory: "100Mi"
    command: ["stress"]
    args: ["--vm", "1", "--vm-bytes", "150M"]
EOF
```

**觀察自動響應**:

```
# Dashboard 會即時顯示:

[15:30:42] 🔍 Sensor Cell 檢測異常
  └─ Pod memory-hog OOMKilled (異常分數: 0.95)

[15:30:42] ⚡ Reflex Cell 自動響應 (<50ms)
  └─ 操作: 增加記憶體限制 50%
  └─ 新限制: 150Mi

[15:30:43] 📝 Memory Cell 記錄事件
  └─ 存儲修復歷史供學習使用

[15:30:44] 🧠 Learning Cell 識別模式
  └─ 模式: "記憶體不足導致 OOM"
  └─ 建議: "調整初始記憶體分配策略"

[15:30:45] ✅ Pod 自動重啟成功
  └─ 總耗時: 3.2秒
```

**展示價值**:

- 🚀 **速度**: 3秒內完成檢測→修復→重啟
- 🤖 **自動化**: 零人工介入
- 📊 **學習**: 避免未來同類問題

**互動環節**:
"這種問題以前怎麼處理？" → "現在節省多少時間？"

---

### 場景 3: AI 優化建議 (8分鐘)

**客戶痛點**: "我們的雲成本一直在增長，但不知道如何優化"

**演示步驟**:

```bash
# 1. 查看 Learning Cell 的優化建議
kubectl exec -it deploy/learning-cell -n architect -- \
  architect recommendations --sort-by roi
```

**輸出範例**:

```
╔══════════════════════════════════════════════════════════════╗
║          🧠 AI 智能優化建議 (按 ROI 排序)                   ║
╚══════════════════════════════════════════════════════════════╝

[1] 優先級: 10/10 | ROI: 8.5x | 信心度: 92%
  📌 標題: 優化過度配置的記憶體資源
  📊 影響: 預計每月節省 $12,450
  ⏱  工作量: 低 (2小時)

  💡 詳細分析:
    • 檢測到 23 個 Deployment 的記憶體使用率 <30%
    • 建議降低記憶體限制 40%
    • 預計釋放 45GB 記憶體資源

  🎯 受影響資源:
    - deployment/api-server (使用率: 18%)
    - deployment/worker-pool (使用率: 22%)
    - deployment/cache-service (使用率: 28%)

  ⚙️  自動修復:
    architect apply recommendation rec-001 --auto-approve

---

[2] 優先級: 9/10 | ROI: 6.2x | 信心度: 88%
  📌 標題: 啟用水平自動擴縮容 (HPA)
  📊 影響: 處理峰值負載，降低過度配置成本
  ⏱  工作量: 中 (4小時)

  💡 詳細分析:
    • 檢測到 15 個服務有明顯的流量峰谷模式
    • 當前配置按峰值固定副本數
    • 建議使用 HPA: 最小2副本，最大10副本

  📈 預期效果:
    - 高峰期自動擴展 → 保證 SLA
    - 低谷期自動縮減 → 節省 60% 成本

---

[3] 優先級: 8/10 | ROI: 4.8x | 信心度: 85%
  📌 標題: 實施 Pod 親和性優化
  📊 影響: 降低網絡延遲 45%
  ⏱  工作量: 中 (6小時)

  💡 詳細分析:
    • API Gateway 與後端服務分散在不同可用區
    • 跨區流量導致 P99 延遲增加 120ms
    • 建議配置 Pod 親和性規則
```

**互動演示**:

```bash
# 2. 一鍵應用建議
architect apply recommendation rec-001 --dry-run

# 顯示變更預覽
# 3. 確認後執行
architect apply recommendation rec-001 --auto-approve

# 4. 實時追蹤效果
architect track recommendation rec-001
```

**展示價值**:

- 💰 **ROI 清晰**: 每項建議都有明確的成本節省估算
- 🎯 **可執行性**: 一鍵應用，無需手動編輯 YAML
- 📊 **持續優化**: AI 持續學習，建議越來越精準

---

### 場景 4: 供應鏈安全 (6分鐘)

**客戶痛點**: "Log4j 漏洞讓我們意識到供應鏈安全的重要性"

**演示步驟**:

```bash
# 1. 掃描鏡像供應鏈
kubectl apply -f - <<EOF
apiVersion: v1
kind: Pod
metadata:
  name: test-app
spec:
  containers:
  - name: app
    image: nginx:1.21
EOF
```

**Architect 自動執行**:

```
[Gate] Supply Chain Gate 攔截部署請求...

✅ 步驟 1/5: SBOM 驗證
  └─ 提取 SBOM (Software Bill of Materials)
  └─ 發現 87 個依賴套件

✅ 步驟 2/5: 簽名驗證
  └─ 驗證鏡像簽名 (Cosign)
  └─ 簽名者: docker.io/library
  └─ 簽名時間: 2024-10-15 14:23:11 UTC

⚠️  步驟 3/5: 漏洞掃描
  └─ 發現 3 個已知漏洞:
    • CVE-2024-1234 (中危): OpenSSL 1.1.1k
    • CVE-2024-5678 (低危): zlib 1.2.11
    • CVE-2024-9012 (資訊): curl 7.68.0

❌ 步驟 4/5: 合規檢查
  └─ 違反策略: 禁止使用 latest 標籤
  └─ 建議: 使用明確版本 nginx:1.21.6

✅ 步驟 5/5: Provenance 驗證
  └─ 構建平台: GitHub Actions
  └─ 構建時間: 2024-10-15
  └─ 可追溯性: ✓

╔═══════════════════════════════════════╗
║  ❌ 部署被阻止 (Supply Chain Gate)  ║
╚═══════════════════════════════════════╝

原因: 發現中危漏洞 + 違反標籤策略

建議操作:
1. 升級到安全版本: nginx:1.21.6-alpine
2. 或申請豁免: architect waiver create --reason "..."
```

**展示替代方案**:

```bash
# 2. 部署安全版本
kubectl set image pod/test-app app=nginx:1.21.6-alpine

# 自動通過所有檢查
```

```
[Gate] Supply Chain Gate 重新驗證...

✅ 所有檢查通過
  • SBOM: 74 依賴 (減少 15%)
  • 漏洞: 0 個已知漏洞
  • 簽名: 有效
  • 標籤: 符合策略
  • Provenance: 可追溯

╔═══════════════════════════════════════╗
║      ✅ 部署已批准並執行            ║
╚═══════════════════════════════════════╝
```

**展示價值**:

- 🛡️ **零信任**: 每個鏡像都經過嚴格驗證
- 📦 **完整追溯**: 從源代碼到運行時的完整鏈路
- ⚡ **自動化**: 無需人工審核，秒級完成

---

## 📊 演示結尾: ROI 計算器 (3分鐘)

**互動環節**: 根據客戶實際情況計算 ROI

```bash
# 啟動 ROI 計算器
architect roi-calculator
```

**互動問答**:

```
歡迎使用 Architect ROI 計算器！

請回答以下問題以計算您的投資回報率:

1. 您的 Kubernetes 集群規模?
   □ 小型 (10-50 節點)
   □ 中型 (50-200 節點)
   ☑ 大型 (200-1000 節點)

2. 當前合規工程師人數?
   輸入: 2

3. 每年合規審核成本?
   輸入: $150,000

4. 平均每月故障停機時間(小時)?
   輸入: 12

5. 每小時停機損失?
   輸入: $5,000

計算中...
```

**輸出結果**:

```
╔═══════════════════════════════════════════════════════════╗
║          💰 ROI 分析報告 - Architect L2 方案            ║
╚═══════════════════════════════════════════════════════════╝

📊 您的成本結構:

當前年度成本:
  • 合規工程師 (2人):              $180,000
  • 合規審核費用:                  $150,000
  • 故障停機損失 (12h/月):         $720,000
  • 安全工具訂閱:                  $120,000
  • 人工運維:                      $200,000
  ────────────────────────────────────────
  總計:                          $1,370,000

使用 Architect L2 後:
  • Architect L2 訂閱:             $78,000
  • 合規工程師 (0.5人):            $45,000
  • 審核費用 (降低90%):            $15,000
  • 故障損失 (降低85%):            $108,000
  • 安全工具 (整合):               $24,000
  • 運維成本 (降低60%):            $80,000
  ────────────────────────────────────────
  總計:                           $350,000

💎 投資回報分析:

  年度節省:        $1,020,000
  投資回收期:      28 天
  3年ROI:         3,914%
  5年總節省:      $5,100,000

🎯 關鍵收益:

  • 合規效率提升 92%
  • 故障時間減少 85%
  • 人力成本降低 75%
  • 安全工具成本降低 80%

🚀 下一步行動:

  1. 開始 30 天免費試用
  2. 預約技術深入討論
  3. 獲取定制化方案

[立即開始試用] [預約會議] [獲取報價]
```

---

## 🎁 演示結束: 行動號召

### 提供材料清單

1. **技術白皮書** (PDF)
   - 完整架構說明
   - 性能基準測試
   - 安全合規證明

2. **30 天免費試用**

   ```bash
   curl -fsSL https://get.architect-platform.io/trial | bash
   ```

3. **客戶案例研究** (3-5 個)
   - 金融科技: 如何通過 PCI-DSS 審核
   - 醫療健康: HIPAA 合規自動化
   - 電商平台: 黑五零宕機案例

4. **快速入門指南**
   - 15 分鐘視頻教程
   - 互動式在線演練

5. **定價方案對比表**
   - L1 vs L2 vs L3 功能對比
   - 企業定制選項

---

## 💡 常見問題處理

### Q1: "這會取代我們現有的工具嗎？"

**A**: Architect 是整合平台，可以與您現有的工具協同工作：

- Prometheus/Grafana: 數據源
- OPA: 策略引擎核心
- Istio: Service Mesh 集成
- ArgoCD: GitOps 協同

### Q2: "實施需要多長時間？"

**A**:

- L1 基礎版: 1 天
- L2 專業版: 3-5 天
- L3 企業版: 1-2 週
- 包含培訓和調優

### Q3: "如何處理誤報？"

**A**:

- 智能學習: Learning Cell 會自動降低誤報率
- 白名單: 支持細粒度豁免策略
- 調優: 專屬成功經理協助優化

### Q4: "支持哪些雲平台？"

**A**:

- AWS EKS ✅
- Google GKE ✅
- Azure AKS ✅
- 自建 Kubernetes ✅
- L4 支持多雲協同

---

## 📅 跟進流程

### 演示後 24 小時內

1. 發送演示錄影
2. 提供 ROI 計算結果
3. 分享客戶案例

### 演示後 3 天內

1. 技術團隊跟進會議
2. POC 環境搭建
3. 定制化方案

### 演示後 1 週內

1. 合同談判
2. 培訓計劃
3. 實施時間表

---

**準備開始您的演示了嗎？**

聯繫我們獲取演示環境:

- 📧 Email: demo@architect-platform.io
- 🗓️ 預約演示: https://architect-platform.io/demo
- 💬 即時諮詢: Slack / Teams 集成

**讓 Architect 幫您實現治理自動化！** 🚀

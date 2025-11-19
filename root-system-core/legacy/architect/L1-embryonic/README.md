# Level 1 - Embryonic (胚胎期)

> **單細胞治理生命體 - AI 自主治理平台的基礎**

---

## 🎯 概述

Level 1 (Embryonic) 是 Architect 的第一個級別，實現了完整的單細胞治理生命體架構。這是一個生產就緒的 AI 自主治理平台，提供15個核心功能模塊。

**版本**: v2.0.0
**狀態**: ✅ 生產就緒
**特性數**: 15 個核心模塊

---

## 🌟 核心特性

### 1. 規範轉換引擎 (Canonical Engine)

- 多格式資源轉換
- Schema 驗證
- 標準化處理

### 2. Gate 拓撲系統

- 4 個核心 Gate: Security, Compliance, Performance, Supply Chain
- 並行/串行執行模式
- DAG (有向無環圖) 拓撲

### 3. 策略執行層 (OPA)

- Open Policy Agent 集成
- Rego 策略規則
- 動態策略加載

### 4. 供應鏈完整性

- SBOM 驗證 (SPDX 2.3)
- 簽名驗證 (Ed25519)
- in-toto 來源證明

### 5. 零信任安全

- mTLS 強制加密
- 8 層 RBAC
- JWT + OIDC 認證

### 6. 可觀測性基礎

- Prometheus 指標 (90天保留)
- Loki 日誌 (30天保留)
- Tempo 追蹤 (7天保留)

### 7. DNA 基因庫

- 基因表達機制
- 配置遺傳與變異
- Base64 非自然語言架構

---

## 📂 目錄結構

```
L1-embryonic/
├── README.md                    # 本文件
├── docs/                        # 完整文檔
│   ├── ADR_LIST.yaml           # 10 個架構決策
│   ├── RFC_ARCHITECTURE.yaml    # 系統架構藍圖
│   ├── API_GATEWAY_POLICY.yaml  # API 網關策略
│   ├── RBAC_ROLES.yaml         # 角色權限定義
│   ├── OBSERVABILITY_PLAN.yaml  # 可觀測性計劃
│   ├── PROVENANCE_SCHEMA.yaml   # 供應鏈 Schema
│   ├── DATA_MODEL.yaml         # 數據模型
│   ├── MODULE_INDEX.yaml       # 模塊索引
│   ├── PERF_BUDGET.yaml        # 性能預算
│   ├── TEST_PLAN.yaml          # 測試計劃
│   ├── MIGRATION_PLAN.yaml     # 遷移計劃
│   ├── TROUBLESHOOTING.md      # 故障排查指南
│   └── *.md / *.yaml           # 其他文檔
│
├── configs/                     # 運行時配置
│   ├── .architect.config.yaml   # 全局配置
│   ├── .architect.governance.yaml # 治理模型
│   ├── .architect.trust.yaml    # 零信任配置
│   ├── .architect.provenance.yaml # 供應鏈配置
│   ├── .architect.integrity.yaml # 完整性配置
│   ├── .architect.modules.yaml  # 模塊清單
│   ├── .architect-execution.yaml # 執行拓撲
│   ├── .architect.fitness.yaml  # 健康指標
│   ├── .architect.risk.yaml    # 風險管理
│   ├── .architect.shadow.yaml  # 影子環境
│   └── .architect.evolution.yaml # 演化配置
│
├── policies/                    # 策略規則
│   ├── rego/                   # OPA Rego 規則
│   │   ├── security_baseline.rego
│   │   ├── compliance_checks.rego
│   │   ├── performance_gates.rego
│   │   └── supply_chain.rego
│   ├── schemas/                # JSON Schema
│   │   └── gate-input.schema.json
│   ├── constraints/            # 約束定義
│   └── packs/                  # 合規套件
│       └── pci-dss/
│
├── deploy/                      # 部署工件
│   ├── helm/                   # Helm Charts
│   │   └── level-1-embryonic/
│   │       ├── Chart.yaml
│   │       └── values.yaml
│   ├── operator/               # Kubernetes Operator
│   │   └── pkg/
│   │       ├── upgrade/        # 升級檢查器
│   │       ├── health/         # 健康檢查器
│   │       └── tuner/          # 性能調優器
│   └── monitoring/             # 監控配置
│       └── prometheus-rules.yaml
│
├── scripts/                     # 腳本工具
│   ├── deploy.sh               # 部署腳本
│   ├── health-check.sh         # 健康檢查
│   ├── l1-deployment-check.sh  # 部署前檢查
│   └── *.sh                    # 其他工具腳本
│
├── globals/                     # 全局配置
│   └── .architect.gates.map.yaml
│
└── upgrade-to-l2.sh            # 升級到 L2 腳本
```

---

## 🚀 快速開始

### 1. 部署前檢查

```bash
# 檢查環境
./scripts/l1-deployment-check.sh

# 預期輸出
# ✓ Kubernetes version: 1.28+
# ✓ Available resources: 4 cores, 8Gi RAM
# ✓ Helm installed
```

### 2. 部署 L1

```bash
# 部署
./scripts/deploy.sh

# 等待 Pods 就緒
kubectl get pods -n architect --watch
```

### 3. 驗證部署

```bash
# 健康檢查
./scripts/health-check.sh

# 查看健康分數
kubectl logs -n architect deployment/canonical-engine | grep "健康分數"
# 應該 ≥ 95%
```

---

## 📊 性能指標

| 指標                     | 目標值       | SLO |
| ------------------------ | ------------ | --- |
| **Gate Execution (p99)** | < 100ms      | ✅  |
| **API Response (p95)**   | < 200ms      | ✅  |
| **Availability**         | 99.99%       | ✅  |
| **MTTR**                 | < 5 minutes  | ✅  |
| **MTTD**                 | < 30 seconds | ✅  |
| **Error Rate**           | < 0.1%       | ✅  |

---

## 🔒 安全特性

### 零信任架構

- ✅ mTLS 強制加密
- ✅ JWT + OIDC 認證 (15分鐘 TTL)
- ✅ RBAC + ABAC 授權
- ✅ 證書自動輪替 (90天)

### 供應鏈安全

- ✅ SBOM 驗證 (SPDX 2.3)
- ✅ 簽名驗證 (Ed25519)
- ✅ in-toto Attestation
- ✅ Hash Lock (SHA3-512)

### 合規框架

- ✅ SOC 2
- ✅ GDPR
- ✅ PCI-DSS
- ✅ ISO 27001

---

## 🎯 Gate 拓撲

```
┌─────────────────────────────────────────────────┐
│              並行執行 Gate                        │
├─────────────┬──────────────┬────────────────────┤
│ Security    │ Compliance   │ Performance        │
│ Gate        │ Gate         │ Gate               │
│ <100ms      │ <100ms       │ <100ms             │
└──────┬──────┴──────┬───────┴────────┬───────────┘
       │             │                 │
       └─────────────┴─────────────────┘
                     │
          ┌──────────▼───────────┐
          │  Supply Chain Gate   │
          │  (串行執行)           │
          │  <100ms              │
          └──────────────────────┘
```

---

## 🔄 升級到 Level 2

### 升級要求

| 要求         | 目標值    | 檢查命令                     |
| ------------ | --------- | ---------------------------- |
| **運行時間** | ≥ 72 小時 | `./upgrade-to-l2.sh --check` |
| **健康分數** | ≥ 95%     | `./scripts/health-check.sh`  |
| **CPU**      | ≥ 8 cores | `kubectl top nodes`          |
| **Memory**   | ≥ 20Gi    | `kubectl top nodes`          |
| **Storage**  | ≥ 120Gi   | `kubectl get pv`             |

### 升級流程

```bash
# 1. 檢查就緒性
./upgrade-to-l2.sh --check

# 2. 如果通過，執行升級
./upgrade-to-l2.sh --execute

# 3. 驗證 L2
cd ../L2-juvenile/
./scripts/health-check.sh
```

---

## 📚 核心文檔

### 架構文檔

- [架構決策記錄](./docs/ADR_LIST.yaml) - 10 個核心決策
- [系統架構藍圖](./docs/RFC_ARCHITECTURE.yaml) - 完整架構設計
- [API 網關策略](./docs/API_GATEWAY_POLICY.yaml) - API 路由與認證

### 運維文檔

- [故障排查指南](./docs/TROUBLESHOOTING.md) - 12 個常見問題
- [可觀測性計劃](./docs/OBSERVABILITY_PLAN.yaml) - 監控策略
- [性能預算](./docs/PERF_BUDGET.yaml) - SLO/SLI 定義

### 安全文檔

- [RBAC 角色](./docs/RBAC_ROLES.yaml) - 8 層權限設計
- [供應鏈 Schema](./docs/PROVENANCE_SCHEMA.yaml) - 完整性驗證
- [零信任配置](./configs/.architect.trust.yaml) - 安全設置

---

## 🛠️ 開發指南

### 添加新策略

```bash
# 1. 創建 Rego 文件
cat > policies/rego/my_policy.rego << 'EOF'
package architect.custom.my_policy

default allow = false

allow {
    input.resource.kind == "Deployment"
}
EOF

# 2. 驗證語法
opa check policies/rego/my_policy.rego

# 3. 應用策略
kubectl create configmap -n architect my-policy \
  --from-file=policies/rego/my_policy.rego
```

### 修改配置

```bash
# 編輯配置
vi configs/.architect.config.yaml

# 應用配置
kubectl create configmap -n architect governance-config \
  --from-file=configs/.architect.config.yaml \
  --dry-run=client -o yaml | kubectl apply -f -

# 重啟相關服務
kubectl rollout restart deployment -n architect canonical-engine
```

---

## 🐛 故障排查

### 常見問題

1. **Pod 無法啟動**

   ```bash
   kubectl describe pod -n architect <pod-name>
   kubectl logs -n architect <pod-name>
   ```

2. **健康分數低**

   ```bash
   ./scripts/health-check.sh --verbose
   kubectl get pods -n architect
   ```

3. **Gate 延遲高**
   ```bash
   kubectl port-forward -n architect svc/prometheus 9090:9090
   # 查看 Gate 指標
   ```

**完整指南**: [TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md)

---

## 📞 支持

### 文檔資源

- 📘 [主索引](../artifacts/MASTER_INDEX.md)
- 🚀 [快速開始](../artifacts/QUICKSTART.md)
- 🏗️ [架構總覽](../artifacts/ARCHITECTURE_OVERVIEW.md)

### 支持團隊

- **架構**: architecture@enterprise.com
- **平台**: platform-team@enterprise.com
- **安全**: security@enterprise.com
- **24/7**: oncall@enterprise.com

### 社區

- Slack: #architect-support
- GitHub: Issues

---

## 📈 項目統計

| 指標           | 數值           |
| -------------- | -------------- |
| **文檔數**     | 20+ 個         |
| **配置文件**   | 11 個          |
| **策略規則**   | 4 個 Rego 包   |
| **代碼行數**   | 3,000+ 行 (Go) |
| **Helm Chart** | v2.0.0         |

---

## 🌈 設計理念

L1 是一個**單細胞生命體**：

- 🧬 DNA 基因庫定義行為
- 🔬 Gate 作為決策反射弧
- 🌱 配置可遺傳與變異
- ⚡ 自動化策略執行

從這裡開始，系統將演化到 L2 的多細胞架構。

---

**版本**: v2.0.0
**最後更新**: 2025-11-03
**下一級別**: [L2-juvenile](../L2-juvenile/README.md) 🚀

# K8s L5 Advanced Baselines

## 概述 / Overview

L5 高級基線層為 Kubernetes 平台提供最先進的安全、CI/CD、風險管理、量子計算和全局編排能力。

This layer provides advanced security compliance, CI/CD pipeline management, dynamic policy/risk management, quantum computing orchestration, and global monitoring capabilities.

## 架構設計 / Architecture

```
L5 Advanced Baselines (高級基線層)
├── L1 Constitutional (宪法級)
├── L2 Platform (平台級)
├── L3 Application (應用級)
├── L4 Workload (工作負載級)
└── L5 Advanced (高級能力層)
    ├── Security Compliance (安全合規)
    ├── CI/CD Pipeline (持續集成/部署)
    ├── Dynamic Policy Risk (動態策略風險)
    ├── Quantum Executable (量子可執行)
    └── Global Monitoring (全局監控)
```

## 五個新基線 / Five New Baselines

### 1. Security Compliance Baseline (安全合規基線)

**Namespace:** `baseline-security-compliance`
**驗證閘門 / Gates:** G1-G10

#### 核心功能 / Core Features:

- G1: 連續 10 次管道哈希一致性驗證
- G2: 100% 工件證明覆蓋檢查
- G3: 漂移檢測 MTTD < 60 秒
- G4: 策略覆蓋率 >= 95%
- G5: SBOM 零高風險漏洞
- G6: AKG 可追溯鏈 100% 完整性
- G7: 升級提案乾運行無哈希漂移
- G8: 所有單行 JSON 架構驗證
- G9: job:attest 標記必需且未跳過
- G10: digest.json + hash.lock 交叉驗證

#### 部署 / Deployment:

```bash
kubectl apply -f security-compliance/baseline-security-compliance.yaml
```

#### 資源需求 / Resources:

- CPU: 2-4 cores
- Memory: 4-8 Gi
- Storage: 5 Gi (ephemeral)

---

### 2. CI/CD Pipeline Baseline (CI/CD 管道基線)

**Namespace:** `baseline-cicd-pipeline`
**驗證閘門 / Gates:** G1-G13

#### 核心功能 / Core Features:

- 基於哈希的升級與嚴格驗證
- 100% 強制證明覆蓋
- 持續漂移檢測（60 秒 MTTD）
- 動態策略注入（上下文感知）
- 全面的供應鏈安全（SBOM 啟用）
- G11: 哈希基礎升級驗證
- G12: 動態風險分級與回滾
- G13: 多環境一致性驗證

#### 部署 / Deployment:

```bash
kubectl apply -f cicd-pipeline/baseline-cicd-pipeline.yaml
```

#### 資源需求 / Resources:

- Replicas: 2
- CPU: 1-2 cores (controller + attestation service)
- Memory: 512 Mi - 1 Gi
- Storage: 10 Gi PVC

---

### 3. Dynamic Policy Risk Baseline (動態策略風險基線)

**Namespace:** `baseline-dynamic-policy-risk`
**驗證閘門 / Gates:** G1-G16

#### 核心功能 / Core Features:

- 動態策略注入（準確率 >= 99%）
- 智能風險分級（自動回滾成功率 >= 95%）
- 預測性安全（誤報率 < 5%）
- 後量子密碼學遷移（進度 >= 30%）
- 自適應學習與知識圖譜演化
- G14: 動態策略注入準確性
- G15: 預測性安全誤報率
- G16: PQC 算法遷移進度

#### 部署 / Deployment:

```bash
kubectl apply -f dynamic-policy-risk/baseline-dynamic-policy-risk.yaml
```

#### 資源需求 / Resources:

- Replicas: 2
- CPU: 2-3 cores (3 containers)
- Memory: 1.5-3 Gi
- Storage: 8 Gi PVC (models + knowledge graph)

---

### 4. Quantum Executable Orchestration Baseline (量子可執行編排基線)

**Namespace:** `baseline-quantum-executable-orchestration`
**驗證閘門 / Gates:** G1-G13

#### 核心功能 / Core Features:

- 量子電路初始化與模擬（Qiskit）
- 後量子密碼學算法（Kyber, Dilithium, Falcon）
- 沙盒化可執行代碼編排
- 量子增強哈希驗證
- 量子漂移檢測（MTTD < 30 秒）
- DAG 基礎工作流程編排

#### 部署 / Deployment:

```bash
kubectl apply -f quantum-executable-orchestration/baseline-quantum-executable-orchestration.yaml
```

#### 資源需求 / Resources:

- Replicas: 1 (Recreate strategy)
- CPU: 3-4 cores (3 containers)
- Memory: 4-7 Gi
- Storage: 8 Gi PVC (quantum data)

---

### 5. Global Monitoring Autonomy Baseline (全局監控自主基線)

**Namespace:** `baseline-global-monitoring-autonomy`
**驗證閘門 / Gates:** G1-G16

#### 核心功能 / Core Features:

- 全局多環境部署編排
- 智能演化引擎（預測性安全）
- 量子敏捷密碼學管理
- 綜合監控（G1-G16 全覆蓋）
- 自優化與自適應學習
- 跨環境零偏差容忍度

#### 部署 / Deployment:

```bash
kubectl apply -f global-monitoring-autonomy/baseline-global-monitoring-autonomy.yaml
```

#### 資源需求 / Resources:

- Replicas: 3
- CPU: 4-6 cores (4 containers)
- Memory: 3-6 Gi
- Storage: 20 Gi PVC (global data + models + knowledge graph + certificates)

---

## 快速開始 / Quick Start

### 前置條件 / Prerequisites

1. Kubernetes 集群版本 >= 1.26
2. kubectl 已配置並可訪問集群
3. 集群管理員權限
4. 可選：Prometheus Operator（用於 ServiceMonitor）
5. 可選：Cert-Manager（用於證書管理）
6. 存儲類 `fast-ssd` 可用

### 全部署 / Full Deployment

部署所有 5 個基線：

```bash
# 方法 1: 使用部署腳本
./scripts/deploy-all-l5-baselines.sh

# 方法 2: 手動部署
kubectl apply -f security-compliance/baseline-security-compliance.yaml
kubectl apply -f cicd-pipeline/baseline-cicd-pipeline.yaml
kubectl apply -f dynamic-policy-risk/baseline-dynamic-policy-risk.yaml
kubectl apply -f quantum-executable-orchestration/baseline-quantum-executable-orchestration.yaml
kubectl apply -f global-monitoring-autonomy/baseline-global-monitoring-autonomy.yaml
```

### 驗證部署 / Verify Deployment

```bash
# 檢查所有命名空間
kubectl get ns | grep baseline-

# 檢查所有部署
kubectl get deployments -n baseline-security-compliance
kubectl get deployments -n baseline-cicd-pipeline
kubectl get deployments -n baseline-dynamic-policy-risk
kubectl get deployments -n baseline-quantum-executable-orchestration
kubectl get deployments -n baseline-global-monitoring-autonomy

# 檢查 CronJobs
kubectl get cronjobs --all-namespaces | grep baseline-

# 檢查服務
kubectl get services --all-namespaces | grep baseline-
```

### 監控健康 / Monitor Health

```bash
# 查看 Pod 狀態
kubectl get pods -n baseline-security-compliance
kubectl get pods -n baseline-cicd-pipeline
kubectl get pods -n baseline-dynamic-policy-risk
kubectl get pods -n baseline-quantum-executable-orchestration
kubectl get pods -n baseline-global-monitoring-autonomy

# 查看日誌
kubectl logs -n baseline-security-compliance deployment/security-baseline-controller
kubectl logs -n baseline-cicd-pipeline deployment/cicd-pipeline-controller

# 查看事件
kubectl get events -n baseline-security-compliance --sort-by='.lastTimestamp'
```

---

## 網絡策略 / Network Policies

所有基線都實施了嚴格的網絡策略：

- **入站流量**: 僅允許來自受信任命名空間和特定標籤的 Pod
- **出站流量**: 僅允許 HTTPS (443), HTTP (80), DNS (53)
- **隔離**: 默認拒絕所有其他流量

### 信任配置 / Trust Configuration

要允許其他命名空間訪問這些基線服務，請標記命名空間：

```bash
kubectl label namespace <your-namespace> axiom.io/trusted=true
```

---

## RBAC 權限 / RBAC Permissions

每個基線都創建了自己的：

- ServiceAccount
- ClusterRole（帶有特定權限）
- ClusterRoleBinding

### 權限範圍 / Permission Scope:

- **Security Compliance**: 讀取 Pods, Services, ConfigMaps, Secrets; Istio 資源管理
- **CI/CD Pipeline**: 管理 Deployments, Jobs, CronJobs; ArgoCD 和 Kyverno 資源讀取
- **Dynamic Policy Risk**: 廣泛的策略管理權限（Kyverno, Gatekeeper, Istio）
- **Quantum Executable**: Quantum 自定義資源和標準 K8s 資源管理
- **Global Monitoring**: 全局資源訪問（監控、指標、證書）

---

## 存儲要求 / Storage Requirements

總存儲需求：約 **51 Gi**

| 基線                | PVC 數量 | 總存儲               |
| ------------------- | -------- | -------------------- |
| Security Compliance | 0        | 0 Gi (使用 emptyDir) |
| CI/CD Pipeline      | 1        | 10 Gi                |
| Dynamic Policy Risk | 2        | 8 Gi                 |
| Quantum Executable  | 1        | 8 Gi                 |
| Global Monitoring   | 4        | 20 Gi                |

確保您的集群有足夠的存儲容量和 `fast-ssd` StorageClass。

---

## 清理 / Cleanup

### 刪除所有基線 / Remove All Baselines

```bash
# 使用清理腳本
./scripts/cleanup-all-l5-baselines.sh

# 或手動刪除
kubectl delete -f security-compliance/baseline-security-compliance.yaml
kubectl delete -f cicd-pipeline/baseline-cicd-pipeline.yaml
kubectl delete -f dynamic-policy-risk/baseline-dynamic-policy-risk.yaml
kubectl delete -f quantum-executable-orchestration/baseline-quantum-executable-orchestration.yaml
kubectl delete -f global-monitoring-autonomy/baseline-global-monitoring-autonomy.yaml
```

### 刪除命名空間 / Delete Namespaces

```bash
kubectl delete namespace baseline-security-compliance
kubectl delete namespace baseline-cicd-pipeline
kubectl delete namespace baseline-dynamic-policy-risk
kubectl delete namespace baseline-quantum-executable-orchestration
kubectl delete namespace baseline-global-monitoring-autonomy
```

**注意**: 刪除命名空間將刪除其中的所有資源，包括 PVC 和數據。

---

## 故障排除 / Troubleshooting

### 常見問題 / Common Issues

#### 1. Pod 無法啟動 / Pods Not Starting

```bash
# 檢查事件
kubectl describe pod <pod-name> -n <namespace>

# 常見原因:
# - 鏡像拉取失敗 (ImagePullBackOff)
# - 資源不足 (Insufficient CPU/Memory)
# - PVC 綁定失敗 (Pending PVC)
```

**解決方案**:

- 檢查鏡像是否可訪問
- 增加節點資源
- 驗證 StorageClass 配置

#### 2. CronJob 未執行 / CronJobs Not Running

```bash
# 檢查 CronJob
kubectl get cronjobs -n <namespace>

# 檢查最近的 Jobs
kubectl get jobs -n <namespace> --sort-by='.status.startTime'
```

#### 3. 網絡策略阻止訪問 / Network Policy Blocking Access

```bash
# 檢查網絡策略
kubectl get networkpolicies -n <namespace>
kubectl describe networkpolicy <policy-name> -n <namespace>
```

**解決方案**: 確保源命名空間有正確的標籤 `axiom.io/trusted=true`

#### 4. 權限被拒絕 / Permission Denied

```bash
# 檢查 RBAC
kubectl get serviceaccount -n <namespace>
kubectl get clusterrole | grep <baseline-name>
kubectl get clusterrolebinding | grep <baseline-name>
```

---

## 安全考慮 / Security Considerations

### 1. Secret 管理 / Secret Management

所有基線中的 secrets 都使用佔位符值：

```yaml
data:
  private.key: <PLACEHOLDER_FOR_SECRET_REF_ID>
```

**部署前必須替換為實際值！**

推薦使用外部 Secret 管理：

- HashiCorp Vault
- AWS Secrets Manager
- Azure Key Vault
- Sealed Secrets

### 2. 鏡像安全 / Image Security

所有鏡像引用都應該：

- 使用摘要引用 (`@sha256:...`)
- 來自受信任的私有註冊表
- 經過漏洞掃描
- 有 SBOM 和證明

### 3. 網絡隔離 / Network Isolation

- 所有基線都有 NetworkPolicy
- 默認拒絕策略
- 僅允許必要的流量

### 4. 最小權限原則 / Least Privilege

- 每個基線使用專用 ServiceAccount
- ClusterRole 僅授予必要權限
- 避免使用 `cluster-admin`

---

## 性能調優 / Performance Tuning

### 資源調整 / Resource Adjustments

根據您的工作負載調整資源請求和限制：

```yaml
resources:
  requests:
    cpu: '500m' # 根據需要調整
    memory: '1Gi' # 根據需要調整
  limits:
    cpu: '2000m' # 根據需要調整
    memory: '4Gi' # 根據需要調整
```

### 副本擴展 / Replica Scaling

某些基線支持水平擴展：

```bash
# 擴展副本
kubectl scale deployment security-baseline-controller \
  -n baseline-security-compliance --replicas=5

# 或使用 HPA (如果配置)
kubectl autoscale deployment cicd-pipeline-controller \
  -n baseline-cicd-pipeline --cpu-percent=70 --min=2 --max=10
```

---

## 與現有基線的關係 / Relationship with Existing Baselines

```
部署層次結構:
├── L1: Constitutional (宪法級) - 核心治理
├── L2: Platform (平台級) - 平台服務
├── L3: Application (應用級) - 應用策略
├── L4: Workload (工作負載級) - 工作負載管理
└── L5: Advanced (高級) ← 本層
    └── 提供高級能力，補充而非替代 L1-L4
```

**無重複**: 所有 5 個新基線都是獨特的，與現有 L1-L4 基線互補。

---

## 聯繫與支持 / Contact & Support

- **團隊**: AXIOM Platform Governance Team
- **文檔**: 請參閱各基線目錄中的 README.md
- **問題**: 在存儲庫中創建 Issue

---

## 版本歷史 / Version History

- **v1.0.0** (2025-11-04): 初始版本，包含 5 個高級基線
  - Security Compliance Baseline (G1-G10)
  - CI/CD Pipeline Baseline (G1-G13)
  - Dynamic Policy Risk Baseline (G1-G16)
  - Quantum Executable Orchestration Baseline (G1-G13)
  - Global Monitoring Autonomy Baseline (G1-G16)

---

## 許可證 / License

本項目遵循與主存儲庫相同的許可證。

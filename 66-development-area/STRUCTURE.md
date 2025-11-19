# 項目文件結構說明

## 📁 完整文件樹

```
pr-automation-system/
│
├── README.md                              # 項目主頁和快速開始指南
├── quickstart.sh                          # 一鍵部署腳本 (可執行)
│
├── .github/
│   └── workflows/
│       └── pr-automation-verify.yml      # GitHub Actions主工作流 (1000+行)
│                                          # 包含5層Gate驗證、證據鏈生成、自動部署
│
├── k8s/
│   └── pr-automation.yaml                # Kubernetes完整部署配置
│                                          # 包含: Namespace, RBAC, ConfigMap,
│                                          # Secret, Deployment, Service, CronJob
│
├── scripts/
│   ├── smart-deploy.sh                   # 智能部署腳本 (可執行)
│   │                                      # 功能: 證據鏈驗證、部署、健康檢查
│   │                                      # 自動回滾、通知
│   │
│   └── auto-rollback.sh                  # 自動回滾腳本 (可執行)
│                                          # 功能: 檢測失敗、自動回滾、生成報告
│
└── docs/
    ├── DEPLOYMENT-GUIDE.md               # 完整部署指南 (6000+行)
    │                                      # 包含: 詳細步驟、配置說明、故障排除
    │
    └── ARCHITECTURE.md                   # 系統架構文檔 (3000+行)
                                           # 包含: 架構圖、數據流、安全機制
```

## 📄 文件詳細說明

### 核心工作流文件

#### `.github/workflows/pr-automation-verify.yml`

**行數**: ~1000行  
**用途**: GitHub Actions主工作流  
**包含**:

- 7個Job: metadata收集、5個Gate驗證、證據鏈生成
- 完整的錯誤處理和失敗重試
- 自動PR評論和通知
- Artifact上傳和下載
- 條件判斷和環境切換

**關鍵Job**:

```yaml
jobs:
  1. metadata-collection      # 收集PR元數據
  2. gate-1-lint-format       # 代碼格式檢查
  3. gate-2-security-scan     # 安全漏洞掃描
  4. gate-3-unit-tests        # 單元測試和覆蓋率
  5. gate-4-build-verification # Docker構建驗證
  6. gate-5-policy-validation # OPA政策檢查
  7. generate-attestation-chain # 生成證據鏈
  8. auto-deploy-staging      # 自動部署Staging
  9. notification             # 發送通知
```

### Kubernetes配置

#### `k8s/pr-automation.yaml`

**行數**: ~500行  
**用途**: 完整的K8s資源定義  
**包含**:

- Namespace定義 (pr-automation)
- ServiceAccount和RBAC配置
- ConfigMap (Gate配置、部署配置、OPA政策)
- Secret (GitHub token、Slack webhook)
- Deployment (Controller應用)
- Service (ClusterIP)
- CronJob (證據清理任務)

**資源配置**:

```yaml
資源:
  - Namespace: 3個 (pr-automation, staging, production)
  - ServiceAccount: 1個
  - Role: 1個
  - RoleBinding: 1個
  - ConfigMap: 2個
  - Secret: 1個
  - Deployment: 1個 (2副本)
  - Service: 1個
  - CronJob: 1個
```

### 部署腳本

#### `scripts/smart-deploy.sh`

**行數**: ~400行  
**用途**: 智能部署引擎  
**功能**:

- 證據鏈完整性驗證
- 動態生成K8s Deployment配置
- Pre-deployment驗證 (Dry-run + OPA)
- 執行滾動更新部署
- 實時健康檢查
- 失敗自動觸發回滾
- 生成部署證據報告
- Slack/Email通知

**關鍵函數**:

```bash
- verify_attestation_chain()    # 驗證證據鏈
- generate_deployment_manifest() # 生成部署配置
- pre_deployment_validation()   # 部署前驗證
- execute_deployment()          # 執行部署
- health_check()                # 健康檢查
- generate_deployment_evidence() # 生成證據
- handle_deployment_failure()   # 失敗處理
```

#### `scripts/auto-rollback.sh`

**行數**: ~350行  
**用途**: 自動回滾機制  
**功能**:

- 檢測部署/健康異常
- 記錄當前狀態
- 確定回滾目標版本
- 執行kubectl rollout undo
- 驗證回滾結果
- 生成回滾報告
- 發送告警通知

**關鍵函數**:

```bash
- get_current_state()    # 獲取當前狀態
- get_rollback_target()  # 確定回滾版本
- execute_rollback()     # 執行回滾
- verify_rollback()      # 驗證結果
- generate_report()      # 生成報告
```

### 文檔

#### `docs/DEPLOYMENT-GUIDE.md`

**行數**: ~6000行  
**用途**: 完整部署手冊  
**章節**:

1. 系統概述
2. 架構設計
3. 快速開始 (5分鐘部署)
4. 詳細部署步驟
5. Gate機制說明
6. 證據鏈與Attestation
7. 自動回滾機制
8. 監控與告警
9. 故障排除

**特點**:

- 詳細的步驟說明
- 完整的配置示例
- 實用的故障排除指南
- 豐富的代碼示例

#### `docs/ARCHITECTURE.md`

**行數**: ~3000行  
**用途**: 系統架構文檔  
**內容**:

- 系統架構圖 (Mermaid)
- 數據流圖
- 組件說明
- 安全機制
- 性能優化
- 擴展性設計
- 監控告警
- 最佳實踐

### 快速啟動

#### `quickstart.sh`

**行數**: ~250行  
**用途**: 一鍵部署腳本  
**功能**:

- 檢查前置要求 (kubectl, docker, jq)
- 創建K8s命名空間
- 部署系統資源
- 驗證部署狀態
- 配置GitHub Secrets
- 創建測試PR
- 顯示後續步驟

**執行流程**:

```bash
1. 檢查工具 → 2. 創建命名空間 → 3. 部署系統
      ↓              ↓                  ↓
4. 驗證狀態 → 5. 配置Secrets → 6. 測試PR
      ↓
7. 顯示後續步驟
```

## 🎯 文件使用指南

### 首次部署

```bash
# 1. 使用快速啟動腳本
chmod +x quickstart.sh
./quickstart.sh

# 或手動部署
kubectl apply -f k8s/pr-automation.yaml
```

### 日常使用

```bash
# 查看系統狀態
kubectl get all -n pr-automation

# 部署到環境
./scripts/smart-deploy.sh staging <pr_number> <commit_sha> <attestation_file>

# 手動回滾
./scripts/auto-rollback.sh staging app staging manual_rollback
```

### 故障排除

```bash
# 查看日誌
kubectl logs -n pr-automation -l app=pr-automation --tail=100 -f

# 檢查證據鏈
jq . evidence/attestation-chain.json

# 查看部署歷史
kubectl rollout history deployment/app -n staging
```

## 📊 代碼統計

| 類型           | 文件數 | 總行數      | 說明             |
| -------------- | ------ | ----------- | ---------------- |
| GitHub Actions | 1      | ~1000       | 完整的CI/CD流程  |
| Kubernetes配置 | 1      | ~500        | 所有K8s資源      |
| Bash腳本       | 2      | ~750        | 部署和回滾邏輯   |
| 文檔           | 3      | ~9500       | 完整的使用手冊   |
| **總計**       | **7**  | **~11,750** | **生產級別代碼** |

## 🔧 可執行文件

以下文件需要執行權限:

```bash
chmod +x quickstart.sh
chmod +x scripts/smart-deploy.sh
chmod +x scripts/auto-rollback.sh
```

## 📝 配置文件

需要自定義的配置:

1. **GitHub Secrets**:
   - `KUBE_CONFIG`: K8s配置
   - `SLACK_WEBHOOK_URL`: Slack通知
   - `REGISTRY_TOKEN`: 容器Registry

2. **ConfigMap**:
   - `k8s/pr-automation.yaml` 中的配置項
   - Gate超時時間
   - 部署資源限制

3. **環境變數**:
   - 在腳本中設置SLACK_WEBHOOK_URL
   - 在K8s Secret中設置敏感信息

## 🎓 學習路徑

建議按以下順序閱讀:

1. **README.md** - 了解項目概況
2. **docs/ARCHITECTURE.md** - 理解系統架構
3. **docs/DEPLOYMENT-GUIDE.md** - 學習部署步驟
4. **quickstart.sh** - 快速上手
5. **.github/workflows/pr-automation-verify.yml** - 了解CI/CD
6. **scripts/\*.sh** - 深入部署邏輯

## 💡 關鍵特性

每個文件都包含:

- ✅ 詳細的註釋說明
- ✅ 完整的錯誤處理
- ✅ 生產級別的配置
- ✅ 實用的日誌輸出
- ✅ 靈活的參數配置

## 🚀 擴展指南

如需擴展系統:

1. **添加新Gate**: 修改 `.github/workflows/pr-automation-verify.yml`
2. **自定義政策**: 編輯 `k8s/pr-automation.yaml` 中的OPA政策
3. **調整資源**: 修改Deployment資源配置
4. **增加環境**: 複製並調整部署配置

---

**文檔版本**: v1.0.0  
**最後更新**: 2025-11-08

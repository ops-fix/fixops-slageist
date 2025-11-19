# 命名空間目錄組織結構

## 目錄結構概覽

```
k8s-agency-proxy/k8s/namespace/
├── README.md                    # 命名空間配置主要說明
├── README-INDEXER.md            # 索引器工具說明
├── namespace-indexer.py         # Python 索引器工具
│
├── schemas/                     # JSON Schema 定義
│   ├── README.md                # Schema 使用說明
│   └── namespace-schema-v1.json # 命名空間 Schema v1.0
│
├── examples/                    # 範例檔案
│   ├── README.md                # 範例說明與使用指南
│   └── kubernetes-namespace-example.json
│
├── docs/                        # 詳細文件
│   ├── ORGANIZATION.md          # 本文件
│   ├── BEST_PRACTICES.md        # 最佳實踐指南
│   └── TROUBLESHOOTING.md       # 疑難排解
│
└── 00-*.yaml                    # Kubernetes 配置檔案
    ├── 00-namespace.yaml
    ├── 10-resourcequota.yaml
    ├── 20-limitrange.yaml
    ├── 30-networkpolicy-deny-all.yaml
    ├── 31-networkpolicy-allow-internal.yaml
    └── kustomization.yaml
```

## 目錄用途說明

### 根目錄檔案

#### YAML 配置檔案

- **命名規範**: `NN-resource-type.yaml`
  - `NN`: 兩位數字排序前綴（00-99）
  - `resource-type`: Kubernetes 資源類型
- **部署順序**: 依照檔名數字順序部署
  - `00-*`: 基礎資源（Namespace）
  - `10-*`: 資源配額與限制
  - `20-*`: 限制範圍
  - `30-*`: 網路政策

#### Python 工具

- **namespace-indexer.py**: 命名空間索引管理工具
  - 自動掃描 Kubernetes 命名空間
  - 建立完整索引
  - 支援查詢與監控

#### README 檔案

- **README.md**: 命名空間配置的主要說明
- **README-INDEXER.md**: 索引器的詳細使用說明

### schemas/ 目錄

**用途**: 存放 JSON Schema 定義

**內容**:

- `namespace-schema-v1.json`: 完整的命名空間定義規範
- `README.md`: Schema 使用說明與驗證指南

**何時使用**:

- 驗證命名空間資料格式
- 生成類型定義（TypeScript, Go, etc.）
- 自動化文件生成
- 資料品質檢查

### examples/ 目錄

**用途**: 提供實際可用的範例

**內容**:

- 完整的命名空間定義範例
- 各種使用案例的示範
- 範例說明與使用指南

**何時使用**:

- 學習如何定義命名空間
- 作為建立新命名空間的起點
- 測試索引器工具
- 驗證 Schema 定義

### docs/ 目錄

**用途**: 詳細文件與指南

**內容**:

- `ORGANIZATION.md`: 目錄結構說明（本文件）
- `BEST_PRACTICES.md`: 最佳實踐指南
- `TROUBLESHOOTING.md`: 常見問題與解決方案

**何時使用**:

- 深入了解命名空間管理
- 解決實際問題
- 學習最佳實踐

## 檔案命名規範

### Kubernetes YAML 檔案

**格式**: `NN-resource-type[-qualifier].yaml`

**範例**:

```
00-namespace.yaml
10-resourcequota.yaml
20-limitrange.yaml
30-networkpolicy-deny-all.yaml
31-networkpolicy-allow-internal.yaml
```

**規則**:

1. 必須以兩位數字開頭（00-99）
2. 使用小寫字母
3. 單字之間使用連字號（-）
4. 副檔名為 `.yaml`

### JSON Schema 檔案

**格式**: `resource-type-schema-vX.json`

**範例**:

```
namespace-schema-v1.json
namespace-schema-v2.json
```

**規則**:

1. 包含版本號（vX.X.X）
2. 使用 kebab-case
3. 副檔名為 `.json`

### 範例檔案

**格式**: `type-description-example.json`

**範例**:

```
kubernetes-namespace-example.json
database-schema-example.json
filesystem-directory-example.json
```

**規則**:

1. 清楚描述範例內容
2. 包含 `-example` 後綴
3. 使用 kebab-case
4. 副檔名為 `.json`

### 文件檔案

**格式**: `TOPIC.md` 或 `topic-name.md`

**範例**:

```
README.md           # 主要說明（全大寫）
ORGANIZATION.md     # 組織結構（全大寫）
best-practices.md   # 詳細指南（小寫-連字號）
```

**規則**:

1. 主要文件使用全大寫（如 README）
2. 詳細文件使用 kebab-case
3. 副檔名為 `.md`

## 檔案內容組織原則

### 1. 單一職責原則

每個檔案只負責一個特定功能：

- ✅ `00-namespace.yaml`: 只定義 Namespace
- ✅ `10-resourcequota.yaml`: 只定義 ResourceQuota
- ❌ 不要在一個檔案中混合多種資源類型

### 2. 依賴順序原則

按照依賴關係排序檔案：

```
00-namespace.yaml        # 基礎，其他資源依賴
10-resourcequota.yaml    # 依賴 namespace
20-limitrange.yaml       # 依賴 namespace
30-networkpolicy-*.yaml  # 依賴 namespace
```

### 3. 分層原則

```
配置檔案層（YAML）
    ↓
Schema 定義層（JSON Schema）
    ↓
範例層（Examples）
    ↓
文件層（Docs）
```

### 4. 版本化原則

- Schema 檔案必須包含版本號
- 保留舊版本以維持向後相容性
- 在 README 中記錄版本變更

## 使用工作流程

### 工作流程 1: 建立新的命名空間

```bash
# 1. 複製範例檔案
cp examples/kubernetes-namespace-example.json my-namespace.json

# 2. 編輯配置
vi my-namespace.json

# 3. 驗證 Schema
python -m jsonschema -i my-namespace.json schemas/namespace-schema-v1.json

# 4. 部署到 Kubernetes
kubectl apply -f 00-namespace.yaml
kubectl apply -f 10-resourcequota.yaml
# ... 其他配置
```

### 工作流程 2: 索引現有命名空間

```bash
# 1. 執行索引器
python namespace-indexer.py --build-index

# 2. 查詢命名空間
python namespace-indexer.py --query-label environment=production

# 3. 匯出索引
python namespace-indexer.py --build-index --export namespace-index.json

# 4. 驗證匯出的資料
python -m jsonschema -i namespace-index.json schemas/namespace-schema-v1.json
```

### 工作流程 3: 更新配置

```bash
# 1. 備份現有配置
kubectl get namespace agency-proxy -o yaml > backup-namespace.yaml

# 2. 修改 YAML 檔案
vi 00-namespace.yaml

# 3. 應用變更
kubectl apply -f 00-namespace.yaml

# 4. 驗證變更
kubectl describe namespace agency-proxy

# 5. 重新建立索引
python namespace-indexer.py --build-index
```

## 維護指南

### 日常維護

**每日**:

- 執行索引器更新索引
- 檢查索引健康狀態
- 驗證新增的配置檔案

**每週**:

- 審查 Schema 是否需要更新
- 更新範例檔案
- 檢查文件是否過時

**每月**:

- 完整索引重建
- Schema 版本檢討
- 清理過時的備份

### 檔案清理

**保留**:

- 當前版本的 Schema
- 最近 3 個版本的範例
- 所有主要文件

**歸檔**:

- 舊版本 Schema（移至 `schemas/archive/`）
- 過時範例（移至 `examples/archive/`）
- 舊版文件（移至 `docs/archive/`）

**刪除**:

- 臨時檔案（_.tmp, _.bak）
- 測試產生的檔案
- 未使用的草稿

## 擴展建議

### 未來可新增的目錄

```
templates/           # 命名空間範本
├── basic-namespace-template.yaml
├── production-namespace-template.yaml
└── development-namespace-template.yaml

scripts/            # 自動化腳本
├── deploy-namespace.sh
├── validate-all.sh
└── backup-namespaces.sh

tests/              # 測試檔案
├── test-schemas.py
├── test-indexer.py
└── test-integration.py

monitoring/         # 監控配置
├── prometheus-rules.yaml
├── grafana-dashboards.json
└── alerts.yaml
```

### 整合建議

1. **CI/CD 整合**
   - 自動驗證 Schema
   - 自動部署配置
   - 自動更新索引

2. **監控整合**
   - Prometheus 指標收集
   - Grafana 儀表板
   - 告警規則

3. **文件生成**
   - 從 Schema 自動生成文件
   - API 文件自動化
   - 變更日誌自動化

## 相關資源

- [Kubernetes 官方文件](https://kubernetes.io/docs/)
- [JSON Schema 規範](https://json-schema.org/)
- [命名規範指南](../../naming-conventions.md)
- [實施摘要](../../IMPLEMENTATION_SUMMARY.md)

---

**文件版本**: v1.0.0  
**最後更新**: 2025-01-04  
**維護團隊**: Platform Engineering Team

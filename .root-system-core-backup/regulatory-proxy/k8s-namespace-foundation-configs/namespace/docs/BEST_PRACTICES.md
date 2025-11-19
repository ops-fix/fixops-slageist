# 命名空間管理最佳實踐指南

## 概述

本指南提供 Kubernetes 命名空間、資料庫 Schema 和檔案系統命名空間管理的最佳實踐建議，確保系統的可維護性、安全性和效能。

## Kubernetes 命名空間最佳實踐

### 1. 命名規範

#### 命名原則

- **使用小寫字母**：避免大小寫混淆
- **連字號分隔**：使用 `-` 而非 `_` 或 camelCase
- **語意清晰**：名稱應反映用途和環境
- **長度適中**：建議 3-63 個字元

#### 良好範例

```yaml
# ✅ 推薦
- agency-proxy-prod
- payment-service-dev
- monitoring-staging

# ❌ 避免
- AgencyProxyProduction # 大小寫混合
- agency_proxy_prod # 使用底線
- ap-p # 過於簡短
```

### 2. 標籤與註解策略

#### 必要標籤

```yaml
labels:
  app.kubernetes.io/name: agency-proxy
  app.kubernetes.io/instance: agency-proxy-prod
  app.kubernetes.io/version: '2.1.0'
  app.kubernetes.io/component: proxy
  app.kubernetes.io/part-of: regulatory-platform
  app.kubernetes.io/managed-by: kustomize
  environment: production
  team: platform-engineering
  cost-center: 'CC-12345'
```

#### 重要註解

```yaml
annotations:
  description: 'Production regulatory agency proxy namespace'
  owner: 'platform-team@agency.gov'
  contacts: 'platform-team@agency.gov,sre-team@agency.gov'
  created-by: 'terraform'
  managed-by: 'argocd'
  compliance: 'required'
  backup-schedule: 'daily'
  retention-policy: '30-days'
```

### 3. 資源配額設定

#### 開發環境

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: dev-quota
spec:
  hard:
    requests.cpu: '4'
    requests.memory: '8Gi'
    limits.cpu: '8'
    limits.memory: '16Gi'
    pods: '20'
    services: '10'
    persistentvolumeclaims: '5'
```

#### 生產環境

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: prod-quota
spec:
  hard:
    requests.cpu: '20'
    requests.memory: '40Gi'
    limits.cpu: '40'
    limits.memory: '80Gi'
    pods: '100'
    services: '50'
    persistentvolumeclaims: '20'
```

### 4. 網路政策

#### 預設拒絕策略

始終從預設拒絕所有流量開始，然後明確允許需要的通訊：

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all-ingress-egress
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress
```

#### 選擇性允許

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-internal-communication
spec:
  podSelector:
    matchLabels:
      app.kubernetes.io/part-of: regulatory-platform
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              name: agency-proxy
        - podSelector: {}
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              name: agency-proxy
        - podSelector: {}
    - to: # DNS
        - namespaceSelector:
            matchLabels:
              name: kube-system
      ports:
        - protocol: UDP
          port: 53
```

### 5. 限制範圍（LimitRange）

#### 容器限制

```yaml
apiVersion: v1
kind: LimitRange
metadata:
  name: container-limits
spec:
  limits:
    - type: Container
      default:
        cpu: '500m'
        memory: '512Mi'
      defaultRequest:
        cpu: '100m'
        memory: '128Mi'
      max:
        cpu: '2000m'
        memory: '2Gi'
      min:
        cpu: '10m'
        memory: '64Mi'
```

## 資料庫命名空間最佳實踐

### 1. Schema 命名規範

#### PostgreSQL Schema

```sql
-- ✅ 推薦
CREATE SCHEMA app_core;
CREATE SCHEMA app_analytics;
CREATE SCHEMA app_audit;

-- ❌ 避免
CREATE SCHEMA "AppCore";       -- 大小寫混合
CREATE SCHEMA app$core;        -- 特殊字元
CREATE SCHEMA public_customer; -- 與系統 schema 混淆
```

### 2. 權限管理

#### 最小權限原則

```sql
-- 建立專用角色
CREATE ROLE app_reader;
CREATE ROLE app_writer;
CREATE ROLE app_admin;

-- 授予適當權限
GRANT USAGE ON SCHEMA app_core TO app_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA app_core TO app_reader;

GRANT USAGE ON SCHEMA app_core TO app_writer;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA app_core TO app_writer;

GRANT ALL PRIVILEGES ON SCHEMA app_core TO app_admin;
```

### 3. 索引策略

#### 定期維護

```sql
-- 分析統計資訊
ANALYZE app_core.users;
ANALYZE app_core.orders;

-- 重建索引
REINDEX SCHEMA app_core;

-- 清理無用索引
SELECT schemaname, tablename, indexname
FROM pg_indexes
WHERE schemaname = 'app_core'
  AND idx_scan = 0;
```

## 檔案系統命名空間最佳實踐

### 1. 目錄結構規劃

#### 分層原則

```
/data/
├── production/          # 生產資料
│   ├── active/          # 活躍資料
│   ├── archive/         # 歸檔資料
│   └── backup/          # 備份資料
├── staging/             # 預備資料
└── development/         # 開發資料
```

### 2. 權限設定

#### Unix 權限模型

```bash
# 生產目錄 - 嚴格權限
chmod 750 /data/production
chown app:app-prod /data/production

# 開發目錄 - 寬鬆權限
chmod 775 /data/development
chown app:app-dev /data/development

# 備份目錄 - 唯讀
chmod 550 /data/production/backup
chown backup:backup /data/production/backup
```

### 3. 磁碟配額

#### 設定配額限制

```bash
# 為使用者設定配額
setquota -u appuser 50G 60G 0 0 /data

# 檢查配額使用狀況
quota -u appuser

# 產生配額報告
repquota -a
```

## 索引管理最佳實踐

### 1. 索引策略選擇

#### 完整索引

- **使用時機**：初次建立索引或資料大幅變更
- **頻率**：每月一次
- **資源需求**：高 CPU 和記憶體

#### 增量索引

- **使用時機**：日常維護
- **頻率**：每日或即時
- **資源需求**：低到中等

### 2. 索引效能優化

#### 並行處理

```python
# 使用多執行緒加速索引建立
indexer = K8sNamespaceIndexer()
indexer.set_max_workers(8)  # 8 個並行工作者
await indexer.build_complete_index()
```

#### Redis 快取配置

```python
# 優化 Redis 快取設定
indexer = K8sNamespaceIndexer(
    redis_url='redis://localhost:6379',
    cache_ttl=3600,        # 1 小時快取
    max_cache_size=1000    # 最多快取 1000 個命名空間
)
```

### 3. 監控與告警

#### 關鍵指標

- 索引建立時間
- 索引大小
- 查詢響應時間
- 快取命中率
- 錯誤率

#### 告警閾值

```yaml
alerts:
  - name: IndexBuildTimeTooLong
    condition: index_build_time_seconds > 300
    severity: warning

  - name: CacheHitRateLow
    condition: cache_hit_rate < 0.8
    severity: warning

  - name: IndexErrors
    condition: index_error_count > 10
    severity: critical
```

## 安全性最佳實踐

### 1. 存取控制

#### RBAC 設定

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: namespace-reader
  namespace: agency-proxy
rules:
  - apiGroups: ['']
    resources: ['pods', 'services', 'configmaps']
    verbs: ['get', 'list', 'watch']
```

### 2. 密鑰管理

#### 使用 Kubernetes Secrets

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: db-credentials
  namespace: agency-proxy
type: Opaque
stringData:
  username: app-user
  password: <encrypted-password>
  connection-string: <encrypted-connection-string>
```

### 3. 審計日誌

#### 啟用審計

```yaml
apiVersion: audit.k8s.io/v1
kind: Policy
rules:
  - level: Metadata
    namespaces: ['agency-proxy']
    verbs: ['create', 'update', 'patch', 'delete']
```

## 效能最佳化

### 1. 資源分配

#### CPU 與記憶體

```yaml
resources:
  requests:
    memory: '256Mi'
    cpu: '250m'
  limits:
    memory: '512Mi'
    cpu: '500m'
```

### 2. 水平擴展

#### HPA 設定

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: agency-proxy-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: agency-proxy
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

## 備份與災難恢復

### 1. 備份策略

#### 定期備份

```bash
#!/bin/bash
# 備份所有命名空間配置

BACKUP_DIR="/backup/k8s/$(date +%Y%m%d)"
mkdir -p "$BACKUP_DIR"

# 匯出命名空間
kubectl get namespace agency-proxy -o yaml > "$BACKUP_DIR/namespace.yaml"

# 匯出資源配額
kubectl get resourcequota -n agency-proxy -o yaml > "$BACKUP_DIR/resourcequota.yaml"

# 匯出網路政策
kubectl get networkpolicy -n agency-proxy -o yaml > "$BACKUP_DIR/networkpolicy.yaml"

# 匯出索引
python namespace-indexer.py --export "$BACKUP_DIR/namespace-index.json"
```

### 2. 災難恢復計劃

#### RTO 和 RPO 目標

- **RTO** (Recovery Time Objective): < 1 小時
- **RPO** (Recovery Point Objective): < 15 分鐘

#### 恢復步驟

1. 從備份還原命名空間定義
2. 重新建立資源配額和限制
3. 還原網路政策
4. 重新部署應用程式
5. 驗證服務可用性

## 持續改進

### 1. 定期審查

#### 月度檢討

- 檢查資源使用率
- 審查存取日誌
- 更新文件
- 評估效能指標

#### 季度評估

- 容量規劃
- 安全稽核
- 合規檢查
- 成本優化

### 2. 自動化改進

#### CI/CD 整合

```yaml
# .github/workflows/namespace-management.yml
name: Namespace Management
on:
  schedule:
    - cron: '0 2 * * *' # 每日 02:00 執行
  workflow_dispatch:

jobs:
  update-index:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Update namespace index
        run: |
          python namespace-indexer.py --build-index
      - name: Validate schemas
        run: |
          python -m jsonschema -i namespace-index.json schemas/namespace-schema-v1.json
      - name: Commit changes
        run: |
          git config --global user.name 'GitHub Actions'
          git config --global user.email 'actions@github.com'
          git add namespace-index.json
          git commit -m 'chore: update namespace index [skip ci]'
          git push
```

## 相關資源

- [Kubernetes 命名空間文件](https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/)
- [PostgreSQL Schema 管理](https://www.postgresql.org/docs/current/ddl-schemas.html)
- [命名規範指南](../../naming-conventions.md)
- [組織結構說明](ORGANIZATION.md)
- [疑難排解指南](TROUBLESHOOTING.md)

---

**文件版本**: v1.0.0  
**最後更新**: 2025-01-04  
**維護團隊**: Platform Engineering Team

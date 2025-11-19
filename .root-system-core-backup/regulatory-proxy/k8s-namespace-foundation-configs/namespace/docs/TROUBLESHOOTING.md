# 命名空間系統疑難排解指南

## 概述

本指南提供命名空間索引系統、Kubernetes 配置和相關工具的常見問題解決方案。

## 目錄

1. [Kubernetes 命名空間問題](#kubernetes-命名空間問題)
2. [索引器工具問題](#索引器工具問題)
3. [Schema 驗證問題](#schema-驗證問題)
4. [效能問題](#效能問題)
5. [網路政策問題](#網路政策問題)
6. [資源配額問題](#資源配額問題)
7. [資料庫命名空間問題](#資料庫命名空間問題)
8. [檔案系統命名空間問題](#檔案系統命名空間問題)

---

## Kubernetes 命名空間問題

### 問題 1: 命名空間無法建立

**症狀**:

```bash
kubectl apply -f 00-namespace.yaml
Error from server (Forbidden): error when creating "00-namespace.yaml":
namespaces "agency-proxy" is forbidden: User "system:serviceaccount:default:default"
cannot create resource "namespaces" in API group "" at the cluster scope
```

**原因**: 缺少適當的 RBAC 權限

**解決方案**:

```bash
# 1. 檢查當前使用者權限
kubectl auth can-i create namespaces

# 2. 如果返回 "no"，請要求管理員授予權限
# 管理員執行：
kubectl create clusterrolebinding namespace-creator \
  --clusterrole=cluster-admin \
  --serviceaccount=default:default

# 3. 或使用具有適當權限的使用者
kubectl apply -f 00-namespace.yaml --as=admin
```

### 問題 2: 命名空間刪除卡住

**症狀**:

```bash
kubectl delete namespace agency-proxy
namespace "agency-proxy" deleted
# 命令掛起，命名空間停留在 Terminating 狀態
```

**原因**: Finalizers 未正確處理或有資源依賴

**解決方案**:

```bash
# 1. 檢查命名空間狀態
kubectl get namespace agency-proxy -o json | jq '.status'

# 2. 移除 finalizers（謹慎使用）
kubectl get namespace agency-proxy -o json \
  | jq '.spec.finalizers = []' \
  | kubectl replace --raw /api/v1/namespaces/agency-proxy/finalize -f -

# 3. 檢查殘留資源
kubectl api-resources --verbs=list --namespaced=true -o name \
  | xargs -n 1 kubectl get --show-kind --ignore-not-found -n agency-proxy

# 4. 強制刪除殘留資源
kubectl delete all --all -n agency-proxy --force --grace-period=0
```

### 問題 3: 資源配額未生效

**症狀**:

- Pod 可以使用超過配額的資源
- 配額警告未顯示

**診斷**:

```bash
# 檢查資源配額配置
kubectl describe resourcequota -n agency-proxy

# 檢查 LimitRange
kubectl describe limitrange -n agency-proxy

# 檢查 Pod 資源請求
kubectl get pods -n agency-proxy -o json | jq '.items[] | {
  name: .metadata.name,
  requests: .spec.containers[].resources.requests,
  limits: .spec.containers[].resources.limits
}'
```

**解決方案**:

```yaml
# 1. 確保 LimitRange 正確配置
apiVersion: v1
kind: LimitRange
metadata:
  name: container-limits
  namespace: agency-proxy
spec:
  limits:
  - type: Container
    default:           # 預設限制
      cpu: "500m"
      memory: "512Mi"
    defaultRequest:    # 預設請求
      cpu: "100m"
      memory: "128Mi"
    max:              # 最大值
      cpu: "2000m"
      memory: "2Gi"
    min:              # 最小值
      cpu: "10m"
      memory: "64Mi"

# 2. 重新建立未指定資源的 Pod
kubectl delete pod <pod-name> -n agency-proxy
kubectl apply -f deployment.yaml
```

---

## 索引器工具問題

### 問題 4: 索引器無法連接 Kubernetes

**症狀**:

```python
ERROR: Failed to connect to Kubernetes cluster
kubernetes.config.config_exception.ConfigException:
Unable to load config file
```

**解決方案**:

```bash
# 1. 檢查 kubeconfig
kubectl config view
kubectl config current-context

# 2. 設定正確的 kubeconfig 路徑
export KUBECONFIG=$HOME/.kube/config

# 3. 在叢集內執行時使用服務帳號
# 確保 Pod 有適當的 ServiceAccount

# 4. 驗證連接
kubectl cluster-info

# 5. 在 Python 中明確指定配置
from kubernetes import client, config

try:
    config.load_incluster_config()  # 叢集內
except:
    config.load_kube_config()       # 叢集外
```

### 問題 5: Redis 連接失敗

**症狀**:

```
ERROR: Could not connect to Redis at localhost:6379
redis.exceptions.ConnectionError: Error connecting to Redis
```

**解決方案**:

```bash
# 1. 檢查 Redis 服務狀態
redis-cli ping
# 預期輸出: PONG

# 2. 檢查 Redis 連接參數
redis-cli -h localhost -p 6379 ping

# 3. 如果 Redis 未安裝
# 使用 Docker 快速啟動
docker run -d -p 6379:6379 redis:7-alpine

# 4. 或安裝本地 Redis
sudo apt-get install redis-server  # Ubuntu/Debian
brew install redis                  # macOS

# 5. 配置索引器使用本地快取（不需 Redis）
indexer = K8sNamespaceIndexer(redis_url=None)  # 使用本地快取
```

### 問題 6: 索引建立緩慢

**症狀**:

- 索引建立需要超過 10 分鐘
- CPU 使用率高

**診斷**:

```python
# 啟用詳細日誌
import logging
logging.basicConfig(level=logging.DEBUG)

# 監控索引進度
indexer = K8sNamespaceIndexer()
indexer.enable_progress_bar()  # 顯示進度條
await indexer.build_complete_index()
```

**優化方案**:

```python
# 1. 增加並行度
indexer.set_max_workers(8)  # 使用 8 個工作者

# 2. 使用增量索引
indexer.enable_incremental_indexing()
await indexer.update_index()  # 只更新變更的部分

# 3. 排除不需要的命名空間
indexer.exclude_namespaces(['kube-system', 'kube-public'])

# 4. 啟用快取
indexer.enable_caching(ttl=3600)  # 1 小時快取
```

---

## Schema 驗證問題

### 問題 7: JSON Schema 驗證失敗

**症狀**:

```
jsonschema.exceptions.ValidationError:
'2025-01-04' is not of type 'string'
```

**解決方案**:

```python
import json
import jsonschema
from jsonschema import validate

# 1. 檢查資料格式
with open('namespace-data.json') as f:
    data = json.load(f)

print(json.dumps(data, indent=2))  # 檢視實際資料

# 2. 驗證日期格式
# 錯誤：
"created_at": "2025-01-04"  # 只有日期

# 正確：
"created_at": "2025-01-04T10:00:00Z"  # ISO 8601 格式

# 3. 驗證數值類型
# 錯誤：
"total_size_bytes": "1024"  # 字串

# 正確：
"total_size_bytes": 1024  # 數值

# 4. 使用工具自動修正
from datetime import datetime

def fix_dates(data):
    for key, value in data.items():
        if key.endswith('_at') and isinstance(value, str):
            if 'T' not in value:
                # 補充時間部分
                data[key] = f"{value}T00:00:00Z"
    return data
```

### 問題 8: Schema 版本不相容

**症狀**:

```
Warning: Using schema version v1.0.0 but data is v2.0.0
```

**解決方案**:

```python
# 1. 檢查 schema 版本
with open('schemas/namespace-schema-v1.json') as f:
    schema = json.load(f)
    print(f"Schema version: {schema.get('$id')}")

# 2. 遷移到新版本
def migrate_v1_to_v2(data):
    """將 v1 資料遷移到 v2"""
    if data.get('metadata', {}).get('version') == '1.0.0':
        # 執行必要的欄位轉換
        data['metadata']['version'] = '2.0.0'
        # 新增 v2 需要的欄位
        if 'new_field' not in data:
            data['new_field'] = default_value
    return data

# 3. 使用正確的 schema 版本
schema_file = f"schemas/namespace-schema-{data_version}.json"
```

---

## 效能問題

### 問題 9: 查詢響應時間過長

**症狀**:

- 查詢需要超過 5 秒
- 頻繁的資料庫或 API 調用

**診斷**:

```python
import time

start = time.time()
results = await indexer.query_by_label('environment', 'production')
elapsed = time.time() - start
print(f"Query took {elapsed:.2f} seconds")
```

**優化方案**:

```python
# 1. 啟用查詢快取
indexer.enable_query_cache(
    ttl=300,           # 5 分鐘快取
    max_size=1000      # 最多快取 1000 個查詢
)

# 2. 使用索引加速
# 確保 Redis 索引已建立
await indexer.build_reverse_indexes()

# 3. 批次查詢
labels_to_query = [
    ('environment', 'production'),
    ('team', 'platform'),
    ('region', 'us-west')
]
results = await indexer.batch_query_by_labels(labels_to_query)

# 4. 使用投影減少資料量
results = await indexer.query_by_label(
    'environment', 'production',
    projection=['name', 'labels', 'created_at']  # 只返回需要的欄位
)
```

### 問題 10: 記憶體使用過高

**症狀**:

- 索引器程序使用超過 2GB 記憶體
- 系統變慢或 OOM 錯誤

**診斷**:

```python
import psutil
import os

process = psutil.Process(os.getpid())
print(f"Memory usage: {process.memory_info().rss / 1024 / 1024:.2f} MB")
```

**解決方案**:

```python
# 1. 使用串流處理
async for namespace in indexer.stream_namespaces():
    process_namespace(namespace)
    # 處理完後立即釋放記憶體

# 2. 限制快取大小
indexer.set_cache_limits(
    max_cache_entries=100,     # 最多 100 個條目
    max_cache_size_mb=500      # 最多 500MB
)

# 3. 定期清理
indexer.enable_auto_cleanup(interval=3600)  # 每小時清理一次

# 4. 使用生成器而非列表
async def get_namespaces_gen():
    async for ns in indexer.stream_namespaces():
        yield ns

# 5. 明確釋放資源
await indexer.clear_cache()
await indexer.close()  # 關閉連接
```

---

## 網路政策問題

### 問題 11: Pod 無法通訊

**症狀**:

- Pod 之間無法連接
- 服務返回 timeout 錯誤

**診斷**:

```bash
# 1. 檢查網路政策
kubectl get networkpolicy -n agency-proxy
kubectl describe networkpolicy deny-all-ingress-egress -n agency-proxy

# 2. 測試連接
kubectl run test-pod -n agency-proxy --image=busybox --rm -it -- sh
# 在 test-pod 中：
wget -O- http://service-name:8080

# 3. 檢查 DNS
kubectl run test-dns -n agency-proxy --image=busybox --rm -it -- nslookup service-name
```

**解決方案**:

```yaml
# 1. 允許 DNS 查詢
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns
  namespace: agency-proxy
spec:
  podSelector: {}
  policyTypes:
  - Egress
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          name: kube-system
    ports:
    - protocol: UDP
      port: 53

# 2. 允許命名空間內通訊
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-internal
  namespace: agency-proxy
spec:
  podSelector: {}
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - podSelector: {}
  egress:
  - to:
    - podSelector: {}
```

### 問題 12: Ingress 無法存取

**症狀**:

- 外部請求無法到達服務
- Ingress 顯示 503 錯誤

**診斷**:

```bash
# 檢查 Ingress 配置
kubectl get ingress -n agency-proxy
kubectl describe ingress agency-proxy-ingress -n agency-proxy

# 檢查後端服務
kubectl get endpoints -n agency-proxy
```

**解決方案**:

```yaml
# 允許 Ingress Controller 存取
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-ingress-controller
  namespace: agency-proxy
spec:
  podSelector:
    matchLabels:
      app: web-app
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              name: ingress-nginx
      ports:
        - protocol: TCP
          port: 8080
```

---

## 資源配額問題

### 問題 13: Pod 無法排程

**症狀**:

```
Warning  FailedScheduling  pod/app-pod
0/3 nodes are available: Insufficient cpu.
exceeded quota: resource-quota
```

**診斷**:

```bash
# 檢查配額使用情況
kubectl describe resourcequota -n agency-proxy

# 檢查 Pod 資源請求
kubectl get pods -n agency-proxy -o custom-columns=\
NAME:.metadata.name,\
CPU_REQUEST:.spec.containers[*].resources.requests.cpu,\
MEM_REQUEST:.spec.containers[*].resources.requests.memory
```

**解決方案**:

```bash
# 1. 增加配額
kubectl edit resourcequota resource-quota -n agency-proxy
# 調整 requests.cpu 和 limits.cpu

# 2. 減少 Pod 資源請求
kubectl edit deployment app-deployment -n agency-proxy
# 調整 resources.requests

# 3. 刪除未使用的資源
kubectl delete pod <unused-pod> -n agency-proxy

# 4. 暫時繞過配額（緊急情況）
kubectl delete resourcequota resource-quota -n agency-proxy
# 建立 Pod 後重新建立配額
```

---

## 資料庫命名空間問題

### 問題 14: Schema 建立失敗

**症狀**:

```sql
ERROR:  permission denied for database mydb
```

**解決方案**:

```sql
-- 1. 檢查當前權限
SELECT current_user, current_database();

-- 2. 以超級使用者連接
psql -U postgres -d mydb

-- 3. 授予建立 schema 權限
GRANT CREATE ON DATABASE mydb TO app_user;

-- 4. 建立 schema
CREATE SCHEMA IF NOT EXISTS app_schema AUTHORIZATION app_user;
```

### 問題 15: 索引過時

**症狀**:

- 查詢效能下降
- 執行計劃使用 Seq Scan

**診斷**:

```sql
-- 檢查索引使用情況
SELECT schemaname, tablename, indexname, idx_scan, idx_tup_read
FROM pg_stat_user_indexes
WHERE schemaname = 'app_schema'
ORDER BY idx_scan DESC;

-- 檢查表統計資訊
SELECT schemaname, tablename, last_analyze, last_autoanalyze
FROM pg_stat_user_tables
WHERE schemaname = 'app_schema';
```

**解決方案**:

```sql
-- 1. 更新統計資訊
ANALYZE app_schema.table_name;

-- 2. 重建索引
REINDEX TABLE app_schema.table_name;

-- 3. 啟用自動 vacuum
ALTER TABLE app_schema.table_name SET (autovacuum_enabled = true);

-- 4. 定期維護
-- 建立 cron job
-- 0 2 * * * psql -d mydb -c "ANALYZE app_schema.table_name;"
```

---

## 檔案系統命名空間問題

### 問題 16: 權限被拒絕

**症狀**:

```
PermissionError: [Errno 13] Permission denied: '/data/namespace'
```

**解決方案**:

```bash
# 1. 檢查目錄權限
ls -la /data/namespace

# 2. 修正權限
sudo chown -R appuser:appgroup /data/namespace
sudo chmod -R 755 /data/namespace

# 3. 使用 ACL 設定細緻權限
sudo setfacl -R -m u:appuser:rwx /data/namespace
sudo setfacl -R -m g:appgroup:rx /data/namespace

# 4. 檢查 SELinux 狀態（如適用）
getenforce
sudo setenforce Permissive  # 暫時停用以測試

# 5. 使用正確的使用者執行
sudo -u appuser python namespace-indexer.py
```

### 問題 17: 磁碟空間不足

**症狀**:

```
OSError: [Errno 28] No space left on device
```

**診斷與解決**:

```bash
# 1. 檢查磁碟使用情況
df -h /data

# 2. 找出大型檔案
du -sh /data/* | sort -h | tail -20

# 3. 清理暫存檔案
find /data/temp -type f -mtime +7 -delete

# 4. 壓縮舊檔案
find /data/archive -type f -name "*.log" -exec gzip {} \;

# 5. 設定自動清理
# /etc/cron.daily/cleanup-old-files
#!/bin/bash
find /data/temp -type f -mtime +30 -delete
find /data/archive -type f -name "*.log" -mtime +90 -exec gzip {} \;
```

---

## 取得協助

### 日誌收集

收集以下資訊以便診斷：

```bash
#!/bin/bash
# collect-logs.sh

OUTPUT_DIR="troubleshooting-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$OUTPUT_DIR"

# Kubernetes 資訊
kubectl get all -n agency-proxy > "$OUTPUT_DIR/k8s-resources.txt"
kubectl describe namespace agency-proxy > "$OUTPUT_DIR/namespace-details.txt"
kubectl get events -n agency-proxy > "$OUTPUT_DIR/events.txt"

# 索引器日誌
cp /var/log/namespace-indexer/*.log "$OUTPUT_DIR/"

# 系統資訊
df -h > "$OUTPUT_DIR/disk-usage.txt"
free -h > "$OUTPUT_DIR/memory-usage.txt"
top -b -n 1 > "$OUTPUT_DIR/processes.txt"

# 打包
tar czf "$OUTPUT_DIR.tar.gz" "$OUTPUT_DIR"
echo "Logs collected in $OUTPUT_DIR.tar.gz"
```

### 聯絡支援

- **Email**: platform-team@regulatory-agency.gov
- **Slack**: #namespace-support
- **Issue Tracker**: https://github.com/regulatory-agency-proxy/issues

### 社群資源

- [Stack Overflow](https://stackoverflow.com/questions/tagged/kubernetes+namespaces)
- [Kubernetes Slack](https://kubernetes.slack.com/)
- [官方文件](https://kubernetes.io/docs/)

---

**文件版本**: v1.0.0  
**最後更新**: 2025-01-04  
**維護團隊**: Platform Engineering Team

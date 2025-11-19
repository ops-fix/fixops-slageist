# 命名空間索引系統 (Namespace Indexer)

## 概述

命名空間索引系統提供 Kubernetes 命名空間的完整索引、查詢和監控功能，支援快速搜尋、資源統計和變更追蹤。

## 功能特點

- ✅ **自動索引建立**：自動掃描所有 Kubernetes 命名空間並建立完整索引
- ✅ **快速查詢**：支援標籤、註解、服務等多維度快速查詢
- ✅ **實時監控**：監聽命名空間變更並自動更新索引
- ✅ **Redis 快取**：使用 Redis 加速查詢效能
- ✅ **複合查詢**：支援多條件組合查詢
- ✅ **資源統計**：提供詳細的資源使用統計資訊
- ✅ **本地備援**：在 Redis 不可用時自動切換到本地快取

## 系統需求

### Python 依賴

```bash
pip install kubernetes aioredis asyncio
```

### 可選依賴

- **Redis**：用於索引快取（推薦但非必須）
- **kubectl**：用於 Kubernetes 集群存取

## 快速開始

### 1. 基本使用

```bash
# 建立完整索引
python namespace-indexer.py --build-index

# 建立索引並匯出到檔案
python namespace-indexer.py --build-index --export namespace-index.json

# 依標籤查詢命名空間
python namespace-indexer.py --query-label environment=production

# 不使用 Redis（僅使用本地快取）
python namespace-indexer.py --build-index --no-redis
```

### 2. 在程式中使用

```python
import asyncio
from namespace_indexer import K8sNamespaceIndexer, NamespaceQueryEngine

async def main():
    # 初始化索引器
    indexer = K8sNamespaceIndexer(
        redis_url='redis://localhost:6379',
        use_redis=True
    )
    
    # 建立完整索引
    await indexer.build_complete_index()
    
    # 查詢生產環境的命名空間
    prod_namespaces = await indexer.query_by_label('environment', 'production')
    print(f"生產環境命名空間: {prod_namespaces}")
    
    # 獲取特定命名空間的詳細資訊
    ns_index = await indexer.get_namespace_index('default')
    if ns_index:
        print(f"命名空間: {ns_index.name}")
        print(f"服務數: {len(ns_index.services)}")
        print(f"Pod 數: {len(ns_index.pods)}")
    
    # 匯出索引到檔案
    indexer.export_index_to_file('my-index.json')

if __name__ == "__main__":
    asyncio.run(main())
```

### 3. 複合查詢

```python
from namespace_indexer import K8sNamespaceIndexer, NamespaceQueryEngine

async def complex_query_example():
    indexer = K8sNamespaceIndexer()
    query_engine = NamespaceQueryEngine(indexer)
    
    await indexer.build_complete_index()
    
    # 複合查詢：生產環境 + 後端團隊 + Terraform 管理
    query = {
        "labels": {
            "environment": "production",
            "team": "backend"
        },
        "annotations": {
            "managed-by": "terraform"
        }
    }
    
    results = await query_engine.complex_query(query)
    print(f"符合條件的命名空間: {results}")
    
    # 獲取資源摘要
    summary = await query_engine.get_resource_summary(results)
    print(f"資源摘要: {summary}")
```

## 索引資料結構

### NamespaceIndex

```python
@dataclass
class NamespaceIndex:
    name: str                      # 命名空間名稱
    labels: Dict[str, str]         # 標籤
    annotations: Dict[str, str]    # 註解
    creation_timestamp: str        # 建立時間
    resource_quota: Dict           # 資源配額
    limit_ranges: List[Dict]       # 限制範圍
    network_policies: List[str]    # 網路政策
    services: List[str]            # 服務列表
    pods: List[str]                # Pod 列表
    configmaps: List[str]          # ConfigMap 列表
    secrets: List[str]             # Secret 列表
```

## Redis 索引結構

### 主索引

```
namespace:index:{namespace_name} -> JSON 資料
```

### 反向索引

```
label:{key}:{value} -> Set<namespace_name>
annotation:{key}:{value} -> Set<namespace_name>
service:{service_name} -> Set<namespace_name>
pod:{pod_name} -> Set<namespace_name>
```

## API 文件

### K8sNamespaceIndexer

#### 建立索引

```python
await indexer.build_complete_index() -> Dict[str, NamespaceIndex]
```

建立所有命名空間的完整索引。

#### 查詢方法

```python
# 依標籤查詢
await indexer.query_by_label(key: str, value: str) -> List[str]

# 依註解查詢
await indexer.query_by_annotation(key: str, value: str) -> List[str]

# 獲取特定命名空間索引
await indexer.get_namespace_index(namespace: str) -> Optional[NamespaceIndex]
```

#### 匯出索引

```python
indexer.export_index_to_file(filename: str = "namespace-index.json")
```

### NamespaceQueryEngine

#### 複合查詢

```python
await query_engine.complex_query(query: Dict) -> List[str]
```

查詢參數範例：

```python
query = {
    "labels": {
        "environment": "production",
        "team": "backend"
    },
    "annotations": {
        "managed-by": "terraform"
    },
    "has_services": ["api-service", "database-service"]
}
```

#### 資源摘要

```python
await query_engine.get_resource_summary(namespaces: List[str]) -> Dict
```

返回資料結構：

```python
{
    'total_namespaces': 5,
    'total_services': 25,
    'total_pods': 150,
    'total_configmaps': 30,
    'total_secrets': 20,
    'resource_usage': {
        'namespace1': {'cpu': '10', 'memory': '20Gi'},
        'namespace2': {'cpu': '5', 'memory': '10Gi'}
    }
}
```

## 使用案例

### 案例 1：查找所有生產環境命名空間

```python
prod_namespaces = await indexer.query_by_label('environment', 'production')
for ns in prod_namespaces:
    index = await indexer.get_namespace_index(ns)
    print(f"{ns}: {len(index.pods)} pods, {len(index.services)} services")
```

### 案例 2：查找特定團隊管理的命名空間

```python
team_namespaces = await indexer.query_by_label('team', 'backend')
summary = await query_engine.get_resource_summary(team_namespaces)
print(f"後端團隊管理 {summary['total_namespaces']} 個命名空間")
print(f"總共有 {summary['total_pods']} 個 Pods")
```

### 案例 3：審計資源使用

```python
all_namespaces = await indexer.build_complete_index()
for ns_name, ns_index in all_namespaces.items():
    if ns_index.resource_quota:
        print(f"\n命名空間: {ns_name}")
        for quota_name, quota in ns_index.resource_quota.items():
            print(f"  配額: {quota_name}")
            print(f"    限制: {quota.get('hard', {})}")
            print(f"    使用: {quota.get('used', {})}")
```

### 案例 4：網路政策審計

```python
all_namespaces = await indexer.build_complete_index()
without_network_policy = []

for ns_name, ns_index in all_namespaces.items():
    if not ns_index.network_policies:
        without_network_policy.append(ns_name)

print(f"未配置網路政策的命名空間: {without_network_policy}")
```

## 效能優化

### Redis 快取策略

- **快取時間**：1小時（可調整）
- **反向索引**：支援 O(1) 標籤和註解查詢
- **批次更新**：支援批次建立索引以提升效能

### 查詢優化建議

1. **使用 Redis**：啟用 Redis 可大幅提升查詢效能
2. **定期重建索引**：建議每小時重建一次完整索引
3. **增量更新**：使用 watch 模式進行實時增量更新
4. **查詢快取**：對頻繁查詢結果進行本地快取

## 故障排除

### 問題 1：無法連接到 Kubernetes 集群

```
錯誤: 無法載入 Kubernetes 配置
解決方案: 
1. 確認 kubeconfig 檔案存在
2. 檢查 KUBECONFIG 環境變數
3. 確認有足夠的集群存取權限
```

### 問題 2：Redis 連接失敗

```
錯誤: Redis 連接失敗
解決方案:
1. 檢查 Redis 服務是否運行
2. 確認 Redis URL 正確
3. 使用 --no-redis 參數繞過 Redis
```

### 問題 3：權限不足

```
錯誤: Forbidden: namespaces is forbidden
解決方案:
1. 確認有 list 命名空間的權限
2. 檢查 ServiceAccount 權限
3. 聯繫集群管理員授予權限
```

## 最佳實踐

1. **定期索引**：設定 cron job 每小時重建索引
2. **監控索引**：監控索引建立時間和失敗率
3. **備份索引**：定期匯出索引到檔案進行備份
4. **清理舊索引**：定期清理過期的 Redis 快取
5. **權限最小化**：僅授予必要的 Kubernetes 權限

## 未來計劃

- [ ] 支援 Elasticsearch 作為索引後端
- [ ] Web UI 界面
- [ ] 索引版本控制
- [ ] 更多查詢語法支援
- [ ] 效能指標視覺化
- [ ] 警報整合

## 相關文件

- [Kubernetes API 文件](https://kubernetes.io/docs/reference/using-api/)
- [Redis 文件](https://redis.io/documentation)
- [命名空間最佳實踐](../README.md)

## 授權

請參閱專案根目錄的 LICENSE 檔案。

## 聯絡方式

如有問題或建議，請聯繫：platform-team@regulatory-agency.gov

# 命名空間 JSON Schema 規範

## 概述

本目錄包含命名空間索引系統的完整 JSON Schema 定義，支援 Kubernetes、資料庫和檔案系統等多種命名空間類型。

## Schema 檔案

### namespace-schema-v1.json

完整的命名空間定義 JSON Schema（v1.0.0），包含以下主要組成部分：

#### 1. 核心屬性

- **metadata**: 命名空間元資料
- **identity**: 身份識別資訊
- **statistics**: 統計指標
- **permissions**: 權限設定
- **relationships**: 關聯關係
- **content**: 內容定義
- **indexing**: 索引元資料
- **validation**: 驗證資訊

#### 2. 資料結構定義

##### NamespaceMetadata

```json
{
  "version": "1.0.0",
  "namespace_type": "kubernetes",
  "engine_type": "k8s",
  "created_at": "2025-01-01T00:00:00Z",
  "description": "生產環境命名空間",
  "tags": {
    "environment": "production",
    "team": "platform"
  }
}
```

##### NamespaceIdentity

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "agency-proxy",
  "full_path": "/k8s/agency-proxy",
  "namespace_level": 2,
  "aliases": ["proxy", "agency"]
}
```

##### NamespaceStatistics

```json
{
  "size_metrics": {
    "total_size_bytes": 1073741824,
    "compression_ratio": 45.5
  },
  "count_metrics": {
    "total_objects": 150,
    "pods_count": 45,
    "services_count": 12
  },
  "performance_metrics": {
    "access_frequency": 1000,
    "query_performance_score": 85.5
  }
}
```

## 使用方式

### 1. JSON 驗證

使用標準 JSON Schema 驗證器驗證命名空間定義：

```python
import json
import jsonschema

# 載入 schema
with open('schemas/namespace-schema-v1.json') as f:
    schema = json.load(f)

# 載入要驗證的資料
namespace_data = {
    "metadata": {
        "version": "1.0.0",
        "namespace_type": "kubernetes",
        "engine_type": "k8s",
        "created_at": "2025-01-01T00:00:00Z"
    },
    "identity": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "name": "agency-proxy",
        "full_path": "/k8s/agency-proxy",
        "namespace_level": 2
    },
    "statistics": {
        "size_metrics": {"total_size_bytes": 1073741824},
        "count_metrics": {"total_objects": 150}
    }
}

# 驗證
try:
    jsonschema.validate(namespace_data, schema)
    print("✓ 驗證通過")
except jsonschema.ValidationError as e:
    print(f"✗ 驗證失敗: {e.message}")
```

### 2. 在 Python 中使用

```python
from namespace_indexer import K8sNamespaceIndexer

# 建立索引並匯出為符合 Schema 的 JSON
indexer = K8sNamespaceIndexer()
await indexer.build_complete_index()

# 匯出為 JSON（自動符合 Schema）
indexer.export_index_to_file('namespace-export.json')

# 驗證匯出的資料
with open('namespace-export.json') as f:
    data = json.load(f)
    jsonschema.validate(data, schema)
```

### 3. TypeScript 類型生成

使用工具從 JSON Schema 生成 TypeScript 類型：

```bash
# 安裝工具
npm install -g json-schema-to-typescript

# 生成 TypeScript 定義
json2ts schemas/namespace-schema-v1.json > namespace.d.ts
```

## Schema 版本

| 版本   | 發布日期   | 變更說明                             |
| ------ | ---------- | ------------------------------------ |
| v1.0.0 | 2025-01-04 | 初始版本，支援 K8s、資料庫、檔案系統 |

## 支援的命名空間類型

### 1. Kubernetes

```json
{
  "metadata": {
    "namespace_type": "kubernetes",
    "engine_type": "k8s"
  },
  "content": {
    "content_type": "kubernetes",
    "pods": ["pod-1", "pod-2"],
    "services": ["svc-1"],
    "configmaps": ["cm-1"]
  }
}
```

### 2. 資料庫

```json
{
  "metadata": {
    "namespace_type": "database",
    "engine_type": "postgresql"
  },
  "content": {
    "content_type": "database",
    "tables": ["users", "orders"],
    "views": ["user_summary"],
    "functions": ["calculate_total"]
  }
}
```

### 3. 檔案系統

```json
{
  "metadata": {
    "namespace_type": "filesystem",
    "engine_type": "filesystem"
  },
  "content": {
    "content_type": "filesystem",
    "files": ["/path/to/file1.txt"],
    "directories": ["/path/to/dir"],
    "symbolic_links": ["/path/to/link"]
  }
}
```

## 驗證規則

### 必填欄位

- metadata.version
- metadata.namespace_type
- metadata.created_at
- identity.id
- identity.name
- identity.full_path
- identity.namespace_level
- statistics.size_metrics.total_size_bytes
- statistics.count_metrics.total_objects

### 命名規範

- **name**: 必須符合 DNS-1123 標準（小寫字母、數字、連字號）
- **id**: 必須是有效的 UUID v4
- **tags**: 鍵必須以字母開頭，可包含字母、數字、底線、連字號

### 數值限制

- namespace_level: 0-20
- compression_ratio: 0-100
- 所有 count 和 size 值: ≥0

## 擴展 Schema

如需新增自訂欄位，使用 `custom_metadata` 欄位：

```json
{
  "metadata": {
    "version": "1.0.0",
    "namespace_type": "kubernetes",
    "engine_type": "k8s",
    "created_at": "2025-01-01T00:00:00Z",
    "custom_metadata": {
      "cost_center": "CC-12345",
      "billing_code": "BILL-789",
      "sla_level": "gold"
    }
  }
}
```

## 相關文件

- [命名空間索引器文件](../README-INDEXER.md)
- [Kubernetes 配置範例](../examples/)
- [命名規範指南](../../naming-conventions.md)

## 工具支援

### JSON Schema 驗證工具

- Python: `jsonschema`
- JavaScript/Node.js: `ajv`
- Go: `gojsonschema`
- Java: `json-schema-validator`

### 編輯器支援

- VS Code: 自動完成和驗證（安裝 YAML/JSON 擴充套件）
- IntelliJ IDEA: 內建 JSON Schema 支援
- Vim: 使用 `coc-json` 插件

## 常見問題

### Q: 如何驗證大型 JSON 檔案？

A: 使用串流驗證或分批處理：

```python
import ijson

for item in ijson.items(open('large-file.json'), 'item'):
    jsonschema.validate(item, schema)
```

### Q: 是否支援 Schema 繼承？

A: 使用 `$ref` 引用其他 Schema 定義實現組合。

### Q: 如何處理不同版本的 Schema？

A: 在 `metadata.version` 欄位中指定 Schema 版本，並維護向後相容性。

## 貢獻

如需建議改進或回報問題，請透過以下方式聯繫：

- Email: platform-team@regulatory-agency.gov
- Issue Tracker: GitHub Issues

---

**文件版本**: v1.0.0  
**最後更新**: 2025-01-04  
**維護團隊**: Platform Engineering Team

# 命名空間範例

本目錄包含各種命名空間類型的完整範例，展示如何正確使用命名空間 JSON Schema。

## 範例檔案

### 1. kubernetes-namespace-example.json

完整的 Kubernetes 命名空間範例，包含：

- **元資料**: 版本、類型、標籤、註解
- **身份識別**: UUID、名稱、路徑
- **統計資訊**: 大小、數量、效能、成長指標
- **權限設定**: 擁有者、存取控制、安全上下文
- **關聯關係**: 階層、依賴、交叉引用
- **內容定義**: Pods、Services、Deployments、ConfigMaps、Secrets
- **索引元資料**: 策略、狀態、檢查碼
- **驗證資訊**: 驗證狀態、合規分數

#### 使用方式

```bash
# 驗證範例檔案
python -m jsonschema -i examples/kubernetes-namespace-example.json schemas/namespace-schema-v1.json

# 或使用 Python
python3 << EOF
import json
import jsonschema

with open('schemas/namespace-schema-v1.json') as f:
    schema = json.load(f)

with open('examples/kubernetes-namespace-example.json') as f:
    data = json.load(f)

jsonschema.validate(data, schema)
print("✓ 驗證通過")
EOF
```

## 建立自己的範例

### 最小必要欄位

```json
{
  "metadata": {
    "version": "1.0.0",
    "namespace_type": "kubernetes",
    "created_at": "2025-01-04T10:00:00Z"
  },
  "identity": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "my-namespace",
    "full_path": "/k8s/my-namespace",
    "namespace_level": 0
  },
  "statistics": {
    "size_metrics": {
      "total_size_bytes": 0
    },
    "count_metrics": {
      "total_objects": 0
    }
  }
}
```

### 逐步建立完整範例

#### 步驟 1: 基本資訊

```json
{
  "metadata": {
    "version": "1.0.0",
    "namespace_type": "kubernetes",
    "engine_type": "k8s",
    "created_at": "2025-01-04T10:00:00Z",
    "description": "我的命名空間"
  },
  "identity": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "name": "my-app",
    "full_path": "/k8s/my-app",
    "namespace_level": 0
  }
}
```

#### 步驟 2: 新增統計資訊

```json
{
  "statistics": {
    "size_metrics": {
      "total_size_bytes": 104857600
    },
    "count_metrics": {
      "total_objects": 10,
      "pods_count": 3,
      "services_count": 2
    }
  }
}
```

#### 步驟 3: 新增權限

```json
{
  "permissions": {
    "owner": {
      "user_id": "developer-team",
      "username": "dev-admin"
    },
    "access_control": {
      "readable": true,
      "writable": true
    }
  }
}
```

#### 步驟 4: 新增內容

```json
{
  "content": {
    "content_type": "kubernetes",
    "pods": ["my-app-pod-1", "my-app-pod-2"],
    "services": ["my-app-service"],
    "deployments": ["my-app-deployment"]
  }
}
```

## 常見使用案例

### 案例 1: 開發環境命名空間

```json
{
  "metadata": {
    "version": "1.0.0",
    "namespace_type": "kubernetes",
    "engine_type": "k8s",
    "created_at": "2025-01-04T10:00:00Z",
    "tags": {
      "environment": "development",
      "team": "backend"
    }
  },
  "identity": {
    "id": "dev-namespace-001",
    "name": "backend-dev",
    "full_path": "/k8s/backend-dev",
    "namespace_level": 0
  },
  "statistics": {
    "size_metrics": {
      "total_size_bytes": 52428800
    },
    "count_metrics": {
      "total_objects": 5,
      "pods_count": 2,
      "services_count": 1
    }
  },
  "permissions": {
    "owner": {
      "user_id": "backend-team"
    },
    "access_control": {
      "readable": true,
      "writable": true,
      "deletable": true
    }
  }
}
```

### 案例 2: 生產環境命名空間（高安全性）

```json
{
  "metadata": {
    "version": "1.0.0",
    "namespace_type": "kubernetes",
    "engine_type": "k8s",
    "created_at": "2025-01-04T10:00:00Z",
    "tags": {
      "environment": "production",
      "compliance": "required"
    }
  },
  "identity": {
    "id": "prod-namespace-001",
    "name": "payment-prod",
    "full_path": "/k8s/payment-prod",
    "namespace_level": 0
  },
  "permissions": {
    "owner": {
      "user_id": "platform-team"
    },
    "access_control": {
      "readable": true,
      "writable": false,
      "deletable": false
    },
    "security_context": {
      "encryption_level": "enterprise",
      "security_labels": ["pci-compliant", "encrypted"],
      "access_policies": [
        {
          "policy_id": "prod-access-001",
          "policy_name": "Production MFA Required",
          "effect": "allow",
          "conditions": {
            "mfa": true,
            "ip_whitelist": true
          }
        }
      ]
    }
  }
}
```

### 案例 3: 資料庫 Schema 命名空間

```json
{
  "metadata": {
    "version": "1.0.0",
    "namespace_type": "database",
    "engine_type": "postgresql",
    "created_at": "2025-01-04T10:00:00Z"
  },
  "identity": {
    "id": "db-namespace-001",
    "name": "app_schema",
    "full_path": "/db/app_schema",
    "namespace_level": 0
  },
  "statistics": {
    "size_metrics": {
      "total_size_bytes": 1073741824
    },
    "count_metrics": {
      "total_objects": 50,
      "tables_count": 30,
      "views_count": 15,
      "functions_count": 5
    }
  },
  "content": {
    "content_type": "database",
    "tables": ["users", "orders", "products"],
    "views": ["user_summary", "order_stats"],
    "functions": ["calculate_total", "get_user_status"]
  }
}
```

## 驗證清單

使用此清單確保您的範例符合所有要求：

- [ ] 包含所有必填欄位（metadata, identity, statistics）
- [ ] metadata.version 格式正確（如 "1.0.0"）
- [ ] identity.id 是有效的 UUID
- [ ] identity.name 符合 DNS-1123 標準
- [ ] 日期時間欄位使用 ISO 8601 格式
- [ ] 數值欄位不為負數
- [ ] 枚舉值使用允許的選項
- [ ] 無額外的未定義欄位
- [ ] JSON 格式正確（可用 jsonlint 驗證）

## 工具與資源

### 驗證工具

```bash
# 使用 Python jsonschema
pip install jsonschema
python -m jsonschema -i your-file.json schemas/namespace-schema-v1.json

# 使用 ajv (Node.js)
npm install -g ajv-cli
ajv validate -s schemas/namespace-schema-v1.json -d your-file.json

# 線上工具
# https://www.jsonschemavalidator.net/
```

### 生成工具

```python
# 從現有命名空間生成範例
from namespace_indexer import K8sNamespaceIndexer

indexer = K8sNamespaceIndexer()
await indexer.build_complete_index()

# 匯出特定命名空間為範例
ns_index = await indexer.get_namespace_index('agency-proxy')
with open('examples/my-namespace-example.json', 'w') as f:
    json.dump(ns_index.to_dict(), f, indent=2)
```

## 貢獻範例

歡迎貢獻更多範例！請確保：

1. 範例具有實際用途
2. 包含清楚的說明註解
3. 通過 Schema 驗證
4. 遵循命名規範
5. 更新本 README 文件

---

**相關資源**:

- [JSON Schema 規範](../schemas/README.md)
- [命名空間索引器](../README-INDEXER.md)
- [命名規範指南](../../naming-conventions.md)

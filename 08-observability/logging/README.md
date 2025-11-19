# Logging Module

## Overview
The Logging module provides centralized log aggregation, storage, and analysis using Elasticsearch/Loki stack with integrated governance and compliance features.

## Purpose
- Centralize logs from all platform components
- Enable log search and analysis
- Implement log retention policies
- Provide audit logging capabilities
- Support compliance requirements
- Enable troubleshooting and debugging

## Prerequisites
- Kubernetes cluster
- Elasticsearch or Loki
- Fluentd/Fluent Bit or Promtail
- Kibana or Grafana for visualization
- Persistent storage for log retention

## Development

### Local Development
```bash
# Deploy with Docker Compose
docker-compose -f docker-compose-logging.yml up

# Deploy Loki stack
helm repo add grafana https://grafana.github.io/helm-charts
helm install loki grafana/loki-stack

# Deploy ELK stack
helm repo add elastic https://helm.elastic.co
helm install elasticsearch elastic/elasticsearch
helm install kibana elastic/kibana
```

### Testing
```bash
# Test log ingestion
echo '{"message": "test log"}' | curl -X POST http://localhost:9200/logs/_doc -H 'Content-Type: application/json' -d @-

# Query logs
curl http://localhost:3100/loki/api/v1/query?query='{app="platform-api"}'
```

## Deployment

### Loki Stack Deployment
```yaml
# values-loki.yaml
loki:
  enabled: true
  persistence:
    enabled: true
    size: 100Gi
  config:
    schema_config:
      configs:
        - from: 2023-01-01
          store: boltdb-shipper
          object_store: s3
          schema: v11
    storage_config:
      aws:
        s3: s3://us-east-1/loki-logs
    limits_config:
      retention_period: 30d

promtail:
  enabled: true
  config:
    clients:
      - url: http://loki:3100/loki/api/v1/push

grafana:
  enabled: true
  datasources:
    - name: Loki
      type: loki
      url: http://loki:3100
```

```bash
helm install loki grafana/loki-stack -f values-loki.yaml
```

### ELK Stack Deployment
```yaml
# elasticsearch values
replicas: 3
minimumMasterNodes: 2
volumeClaimTemplate:
  resources:
    requests:
      storage: 100Gi
resources:
  requests:
    cpu: "1000m"
    memory: "2Gi"
  limits:
    cpu: "2000m"
    memory: "4Gi"
```

```bash
helm install elasticsearch elastic/elasticsearch -f values-elasticsearch.yaml
helm install kibana elastic/kibana
helm install filebeat elastic/filebeat
```

## Log Collection

### Promtail Configuration
```yaml
# promtail-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: promtail-config
data:
  promtail.yaml: |
    server:
      http_listen_port: 9080
      grpc_listen_port: 0
    
    clients:
      - url: http://loki:3100/loki/api/v1/push
    
    positions:
      filename: /tmp/positions.yaml
    
    scrape_configs:
      - job_name: kubernetes-pods
        kubernetes_sd_configs:
          - role: pod
        relabel_configs:
          - source_labels: [__meta_kubernetes_pod_label_app]
            target_label: app
          - source_labels: [__meta_kubernetes_namespace]
            target_label: namespace
          - source_labels: [__meta_kubernetes_pod_name]
            target_label: pod
        pipeline_stages:
          - json:
              expressions:
                level: level
                message: message
          - labels:
              level:
```

### Fluent Bit Configuration
```yaml
# fluent-bit-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: fluent-bit-config
data:
  fluent-bit.conf: |
    [SERVICE]
        Flush         5
        Log_Level     info
        Daemon        off
    
    [INPUT]
        Name              tail
        Path              /var/log/containers/*.log
        Parser            docker
        Tag               kube.*
        Refresh_Interval  5
    
    [FILTER]
        Name                kubernetes
        Match               kube.*
        Kube_URL            https://kubernetes.default.svc:443
        Merge_Log           On
        Keep_Log            Off
    
    [FILTER]
        Name    lua
        Match   *
        script  /fluent-bit/scripts/pii-redaction.lua
        call    redact_pii
    
    [OUTPUT]
        Name            es
        Match           *
        Host            elasticsearch
        Port            9200
        Index           logs
        Type            _doc
        Logstash_Format On
```

## Log Queries

### Loki LogQL Examples
```bash
# Get logs for specific app
{app="platform-api"}

# Filter by log level
{app="platform-api"} |= "error"

# JSON field extraction
{app="platform-api"} | json | level="error"

# Rate calculation
rate({app="platform-api"}[5m])

# Aggregate by status
sum by (status_code) (rate({app="platform-api"}[1m]))
```

### Elasticsearch Queries
```json
GET /logs/_search
{
  "query": {
    "bool": {
      "must": [
        { "match": { "app": "platform-api" } },
        { "match": { "level": "error" } }
      ],
      "filter": [
        { "range": { "@timestamp": { "gte": "now-1h" } } }
      ]
    }
  },
  "aggs": {
    "errors_per_minute": {
      "date_histogram": {
        "field": "@timestamp",
        "interval": "1m"
      }
    }
  }
}
```

## Structured Logging

### Application Logging Best Practices
```python
# Python with structured logging
import structlog

logger = structlog.get_logger()

logger.info(
    "model_deployed",
    model_id="fraud-detection-v2",
    version="2.1.0",
    environment="production",
    user_id="admin@example.com"
)
```

```javascript
// Node.js with structured logging
const logger = require('pino')();

logger.info({
  event: 'model_deployed',
  model_id: 'fraud-detection-v2',
  version: '2.1.0',
  environment: 'production',
  user_id: 'admin@example.com'
});
```

## PII Redaction

### Lua Script for Fluent Bit
```lua
-- pii-redaction.lua
function redact_pii(tag, timestamp, record)
    -- Redact email addresses
    if record.message then
        record.message = string.gsub(
            record.message,
            "[%w%._%%-]+@[%w%._%%-]+",
            "[EMAIL_REDACTED]"
        )
    end
    
    -- Redact credit cards
    if record.message then
        record.message = string.gsub(
            record.message,
            "%d%d%d%d[%s%-]?%d%d%d%d[%s%-]?%d%d%d%d[%s%-]?%d%d%d%d",
            "[CARD_REDACTED]"
        )
    end
    
    return 2, timestamp, record
end
```

## Log Retention

### Loki Retention Policy
```yaml
limits_config:
  retention_period: 30d
  
compactor:
  working_directory: /data/retention
  shared_store: s3
  compaction_interval: 10m
  retention_enabled: true
  retention_delete_delay: 2h
  retention_delete_worker_count: 150
```

### Elasticsearch ILM Policy
```json
PUT _ilm/policy/logs-policy
{
  "policy": {
    "phases": {
      "hot": {
        "actions": {
          "rollover": {
            "max_size": "50GB",
            "max_age": "7d"
          }
        }
      },
      "warm": {
        "min_age": "7d",
        "actions": {
          "shrink": {
            "number_of_shards": 1
          },
          "forcemerge": {
            "max_num_segments": 1
          }
        }
      },
      "delete": {
        "min_age": "30d",
        "actions": {
          "delete": {}
        }
      }
    }
  }
}
```

## Dashboards

### Grafana Dashboard for Logs
```json
{
  "dashboard": {
    "title": "Application Logs",
    "panels": [
      {
        "title": "Log Volume",
        "targets": [
          {
            "expr": "sum(rate({app=\"platform-api\"}[5m]))"
          }
        ]
      },
      {
        "title": "Error Rate",
        "targets": [
          {
            "expr": "sum(rate({app=\"platform-api\"} |= \"error\"[5m]))"
          }
        ]
      }
    ]
  }
}
```

## Governance Integration
This module integrates with the AI governance framework:
- Collects events from `01-core/eventing`
- Uses telemetry from `08-observability/telemetry`
- Provides audit logs for compliance
- Monitored via `08-observability/prometheus`

# RB-004: Log Analysis & Troubleshooting | 日誌分析與故障排除

**Runbook ID**: RB-004  
**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Owner**: Platform Operations Team  
**Tier Alignment**: L2-L5

---

## Overview | 概述

This runbook provides comprehensive procedures for analyzing logs and troubleshooting issues across the AI Architect Platform. Effective log analysis is critical for rapid incident resolution and system health monitoring.

---

## Log Sources & Locations

### Docker Compose Environment

```bash
# View logs for specific service
docker-compose logs -f <service-name>

# View last 100 lines
docker-compose logs --tail=100 <service-name>

# View logs from specific time
docker-compose logs --since="2025-11-17T10:00:00" <service-name>

# Search for errors
docker-compose logs <service-name> | grep -i error
```

### Kubernetes Environment

```bash
# Current pod logs
kubectl logs <pod-name> -n <namespace>

# Previous pod logs (if crashed)
kubectl logs <pod-name> -n <namespace> --previous

# Follow logs in real-time
kubectl logs -f <pod-name> -n <namespace>

# Multiple containers in pod
kubectl logs <pod-name> -c <container-name> -n <namespace>

# All pods in deployment
kubectl logs -n <namespace> deployment/<deployment-name> --all-containers=true
```

### Centralized Logging (if configured)

- **Elasticsearch/OpenSearch**: Query via Kibana/Dashboards
- **Grafana Loki**: Query via Grafana
- **CloudWatch**: AWS CloudWatch Logs Insights
- **Stackdriver**: Google Cloud Logging

---

## Log Levels & Severity

| Level     | Description          | Action Required             |
| --------- | -------------------- | --------------------------- |
| **ERROR** | Critical failures    | Immediate investigation     |
| **WARN**  | Potential issues     | Review and monitor          |
| **INFO**  | Normal operations    | Informational only          |
| **DEBUG** | Detailed diagnostics | Development/troubleshooting |

---

## Common Log Analysis Patterns

### 1. Finding Error Patterns

```bash
# Find all errors in last hour
kubectl logs -n production deployment/backend-api --since=1h | grep -i error

# Count errors by type
kubectl logs deployment/backend-api | grep ERROR | awk '{print $5}' | sort | uniq -c | sort -nr

# Find stack traces
kubectl logs deployment/backend-api | grep -A 10 "Exception"
```

### 2. Performance Issues

```bash
# Find slow queries
kubectl logs deployment/backend-api | grep "duration" | awk '$NF > 1000'

# High memory warnings
kubectl logs deployment/backend-api | grep -i "memory"

# Connection pool exhaustion
kubectl logs deployment/backend-api | grep -i "pool.*exhausted"
```

### 3. Authentication Failures

```bash
# Failed login attempts
kubectl logs deployment/identity-service | grep "authentication failed"

# Expired tokens
kubectl logs deployment/backend-api | grep "token expired"

# Permission denied
kubectl logs deployment/backend-api | grep -i "permission denied\|unauthorized"
```

---

## Troubleshooting Workflows

### Issue: Application Errors

**Step 1: Identify Error Pattern**

```bash
# Get recent errors
kubectl logs deployment/backend-api --since=30m | grep ERROR | tail -20
```

**Step 2: Check Error Frequency**

```bash
# Count errors per minute
kubectl logs deployment/backend-api --since=1h | grep ERROR | awk '{print substr($1,1,16)}' | uniq -c
```

**Step 3: Analyze Stack Trace**

```bash
# Get full stack trace
kubectl logs deployment/backend-api | grep -A 20 "Error: "
```

**Step 4: Check Related Services**

```bash
# Check database logs
kubectl logs statefulset/postgresql | grep ERROR

# Check cache logs
kubectl logs deployment/redis | grep WARNING
```

### Issue: Performance Degradation

**Step 1: Check Response Times**

```bash
# Find slow requests
kubectl logs deployment/backend-api | grep "duration" | awk '{if ($NF > 1000) print}'
```

**Step 2: Resource Constraints**

```bash
# Check resource usage
kubectl top pod -n production

# Review OOM events
kubectl get events -n production | grep OOM
```

**Step 3: Connection Issues**

```bash
# Database connection errors
kubectl logs deployment/backend-api | grep "ECONNREFUSED\|connection refused"

# Timeout errors
kubectl logs deployment/backend-api | grep "ETIMEDOUT\|timeout"
```

---

## Log Aggregation Queries

### Elasticsearch/Kibana Queries

```json
{
  "query": {
    "bool": {
      "must": [
        { "match": { "level": "ERROR" } },
        { "range": { "@timestamp": { "gte": "now-1h" } } }
      ]
    }
  }
}
```

### Loki LogQL Queries

```logql
# Errors in last hour
{namespace="production"} |= "ERROR" | json | level="ERROR"

# Count errors by service
sum(count_over_time({namespace="production"} |= "ERROR"[1h])) by (service)

# Slow queries
{service="backend-api"} | json | duration > 1000
```

---

## Automated Log Analysis Scripts

Create `/scripts/ops/analyze-logs.sh`:

```bash
#!/bin/bash
# Log analysis automation script

SERVICE=$1
NAMESPACE=${2:-production}
SINCE=${3:-1h}

echo "📊 Analyzing logs for $SERVICE (last $SINCE)..."

# Get logs
LOGS=$(kubectl logs -n $NAMESPACE deployment/$SERVICE --since=$SINCE 2>&1)

# Count by level
echo ""
echo "### Log Level Summary ###"
echo "$LOGS" | grep -o "level=[A-Z]*" | sort | uniq -c | sort -nr

# Top errors
echo ""
echo "### Top 10 Errors ###"
echo "$LOGS" | grep ERROR | awk '{print $5}' | sort | uniq -c | sort -nr | head -10

# Performance issues
echo ""
echo "### Slow Requests (>1s) ###"
echo "$LOGS" | grep "duration" | awk '$NF > 1000 {print}' | head -10

# Resource warnings
echo ""
echo "### Resource Warnings ###"
echo "$LOGS" | grep -i "memory\|cpu" | head -10
```

---

## Best Practices

1. **Use structured logging** (JSON format)
2. **Include correlation IDs** for request tracing
3. **Log at appropriate levels**
4. **Avoid logging sensitive data** (PII, secrets)
5. **Set log retention policies** (30-90 days)
6. **Use centralized logging** for production
7. **Create log dashboards** for common patterns
8. **Set up log-based alerts**

---

## Related Runbooks

- RB-003: Service Restart Procedures
- RB-005: Incident Response
- RB-006: Service Outage Recovery

---

_For questions, contact: ops@ai-architect-platform.com_

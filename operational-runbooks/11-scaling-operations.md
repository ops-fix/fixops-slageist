# RB-011: Scaling Operations | 擴充操作

**Runbook ID**: RB-011  
**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Owner**: Platform Operations / SRE  
**Tier Alignment**: L3-L5

---

## Overview

Procedures for scaling services horizontally (more instances) and vertically (more resources per instance).

---

## Horizontal Scaling

### Kubernetes

```bash
# Scale up
kubectl scale deployment/backend-api --replicas=5 -n production

# Scale down
kubectl scale deployment/backend-api --replicas=2 -n production

# Check status
kubectl get pods -n production -l app=backend-api
```

### Auto-scaling

```yaml
# HorizontalPodAutoscaler
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: backend-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: backend-api
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

---

## Vertical Scaling

```yaml
# Update resource requests/limits
resources:
  requests:
    memory: "512Mi"  # Changed from 256Mi
    cpu: "500m"      # Changed from 250m
  limits:
    memory: "1Gi"    # Changed from 512Mi
    cpu: "1000m"     # Changed from 500m
```

---

## When to Scale

### Scale Up Triggers

- CPU > 70% for 5+ minutes
- Memory > 80% for 5+ minutes
- Request queue growing
- Response time > P95 target

### Scale Down Triggers

- CPU < 30% for 30+ minutes
- Memory < 40% for 30+ minutes  
- Low traffic period
- Cost optimization

---

## Monitoring

```promql
# CPU usage
avg(rate(container_cpu_usage_seconds_total[5m])) by (pod) * 100

# Memory usage
container_memory_usage_bytes / container_spec_memory_limit_bytes * 100

# Request rate
rate(http_requests_total[5m])
```

---

## Related: RB-009, RB-012

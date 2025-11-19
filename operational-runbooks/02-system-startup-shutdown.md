# Runbook: System Startup & Shutdown

# 操作手冊: 系統啟動與關閉

## Metadata | 元數據

- **ID**: RB-002
- **Version**: 1.0.0
- **Last Updated**: 2025-11-17
- **Owner**: SRE Team / Operations Team
- **Frequency**: As-Needed
- **Estimated Time**: 15-30 minutes
- **Risk Level**: Medium-High

## Overview | 概述

This runbook provides procedures for safely starting and shutting down the AI Architect Platform system, including all services across different tiers (L1-L5). Proper startup and shutdown procedures prevent data corruption, ensure service dependencies are respected, and minimize downtime.

本操作手冊提供安全啟動和關閉 AI 架構平台系統的程序，包括不同層級（L1-L5）的所有服務。正確的啟動和關閉程序可防止數據損壞，確保服務依賴關係得到尊重，並最大限度地減少停機時間。

## Prerequisites | 先決條件

- [ ] Access to production/staging environment
- [ ] kubectl access (for Kubernetes deployments)
- [ ] Docker/Docker Compose access (for containerized deployments)
- [ ] SSH access to infrastructure (if needed)
- [ ] Approval for maintenance window (for production)
- [ ] Notification sent to stakeholders

## Service Dependency Order | 服務依賴順序

Understanding service dependencies is critical for proper startup/shutdown:

```
┌─────────────────────────────────────────────┐
│ Layer 1: Infrastructure                     │
│ - Database (PostgreSQL)                     │
│ - Cache (Redis)                             │
│ - Message Queue                             │
└──────────────────┬──────────────────────────┘
                   ↓
┌─────────────────────────────────────────────┐
│ Layer 2: Core Services                      │
│ - Identity Service                          │
│ - Event Bus                                 │
│ - Lifecycle Manager                         │
└──────────────────┬──────────────────────────┘
                   ↓
┌─────────────────────────────────────────────┐
│ Layer 3: Intelligence & Governance          │
│ - AI Agent                                  │
│ - Policy Evaluator                          │
│ - Model Registry                            │
└──────────────────┬──────────────────────────┘
                   ↓
┌─────────────────────────────────────────────┐
│ Layer 4: Application Services               │
│ - Backend API                               │
│ - Frontend                                  │
└──────────────────┬──────────────────────────┘
                   ↓
┌─────────────────────────────────────────────┐
│ Layer 5: Observability                      │
│ - Prometheus                                │
│ - Grafana                                   │
│ - FixOps SLAgeist                          │
└─────────────────────────────────────────────┘
```

---

## Procedure: System Startup | 程序: 系統啟動

### Method 1: Docker Compose (Development/Staging)

#### Step 1: Pre-Startup Checks

```bash
# Check Docker daemon
systemctl status docker

# Check available disk space (need >10GB free)
df -h

# Check available memory (need >8GB free)
free -h

# Pull latest images (if needed)
docker-compose pull
```

#### Step 2: Start Infrastructure Layer

```bash
# Start database and cache first
docker-compose up -d database redis

# Wait for services to be ready (30 seconds)
sleep 30

# Verify they're running
docker-compose ps database redis
```

**Verification**:

```bash
# Test PostgreSQL
docker-compose exec database pg_isready

# Test Redis
docker-compose exec redis redis-cli ping
```

#### Step 3: Start Core Services

```bash
# Start identity, event-bus, lifecycle
docker-compose up -d identity event-bus lifecycle

# Wait for initialization
sleep 20

# Check logs for errors
docker-compose logs identity | tail -20
```

#### Step 4: Start Intelligence & Governance Layer

```bash
docker-compose up -d ai-agent policy-evaluator model-registry

sleep 15
```

#### Step 5: Start Application Services

```bash
docker-compose up -d backend frontend

sleep 10
```

#### Step 6: Start Observability

```bash
docker-compose up -d prometheus grafana fixops-slageist

sleep 10
```

#### Step 7: Full System Verification

```bash
# Run health check script
./scripts/ops/daily-health-check.sh

# Check all services are running
docker-compose ps

# Verify no containers are restarting
docker-compose ps | grep -i "restarting"
```

### Method 2: Kubernetes (Production)

#### Step 1: Pre-Startup Checks

```bash
# Verify cluster access
kubectl cluster-info

# Check node status
kubectl get nodes

# Check available resources
kubectl top nodes
```

#### Step 2: Start Infrastructure Layer

```bash
# Apply infrastructure manifests
kubectl apply -f 01-core/infrastructure/L3-enterprise/manifests/

# Wait for StatefulSets to be ready
kubectl wait --for=condition=ready pod -l app=database --timeout=300s
kubectl wait --for=condition=ready pod -l app=redis --timeout=300s
```

#### Step 3: Start Core Services

```bash
kubectl apply -f 01-core/identity/L3-enterprise/manifests/
kubectl apply -f 01-core/event-bus/L3-enterprise/manifests/
kubectl apply -f 01-core/lifecycle/L3-enterprise/manifests/

# Wait for deployments
kubectl rollout status deployment/identity -n production
kubectl rollout status deployment/event-bus -n production
kubectl rollout status deployment/lifecycle -n production
```

#### Step 4: Start Intelligence & Governance

```bash
kubectl apply -f 02-intelligence/ -R
kubectl apply -f 03-ai-governance/ -R

# Monitor rollout
kubectl get pods -n production -w
```

#### Step 5: Start Applications

```bash
kubectl apply -f 05-applications/backend/L3-enterprise/manifests/
kubectl apply -f 05-applications/frontend/L3-enterprise/manifests/

kubectl rollout status deployment/backend -n production
kubectl rollout status deployment/frontend -n production
```

#### Step 6: Start Observability

```bash
kubectl apply -f 08-observability/ -R

# Verify monitoring stack
kubectl get pods -n monitoring
```

#### Step 7: Verify Ingress and Services

```bash
# Check ingress
kubectl get ingress -n production

# Test endpoints
curl -f https://api.example.com/health
curl -f https://app.example.com/
```

---

## Procedure: System Shutdown | 程序: 系統關閉

### Method 1: Docker Compose (Development/Staging)

#### Step 1: Notification

```bash
# Notify users of impending shutdown (if applicable)
echo "System will shut down in 5 minutes" | wall
sleep 300
```

#### Step 2: Shutdown Observability

```bash
docker-compose stop prometheus grafana fixops-slageist
```

#### Step 3: Shutdown Application Services

```bash
docker-compose stop frontend backend

# Wait for graceful shutdown
sleep 10
```

#### Step 4: Shutdown Intelligence & Governance

```bash
docker-compose stop ai-agent policy-evaluator model-registry

sleep 10
```

#### Step 5: Shutdown Core Services

```bash
docker-compose stop identity event-bus lifecycle

sleep 10
```

#### Step 6: Shutdown Infrastructure

```bash
# Stop database last to ensure data integrity
docker-compose stop database redis

sleep 10
```

#### Step 7: Verification

```bash
# Verify all containers are stopped
docker-compose ps

# No containers should be running
docker-compose ps | grep "Up"
```

### Method 2: Kubernetes (Production)

#### Step 1: Drain Traffic

```bash
# Scale down frontend replicas gradually
kubectl scale deployment/frontend --replicas=2 -n production
sleep 60
kubectl scale deployment/frontend --replicas=1 -n production
sleep 60
```

#### Step 2: Scale Down Applications

```bash
kubectl scale deployment/backend --replicas=0 -n production
kubectl scale deployment/frontend --replicas=0 -n production

# Wait for pods to terminate
kubectl wait --for=delete pod -l app=backend --timeout=300s -n production
kubectl wait --for=delete pod -l app=frontend --timeout=300s -n production
```

#### Step 3: Scale Down Intelligence & Governance

```bash
kubectl scale deployment/ai-agent --replicas=0 -n production
kubectl scale deployment/policy-evaluator --replicas=0 -n production
kubectl scale deployment/model-registry --replicas=0 -n production
```

#### Step 4: Scale Down Core Services

```bash
kubectl scale deployment/identity --replicas=0 -n production
kubectl scale deployment/event-bus --replicas=0 -n production
kubectl scale deployment/lifecycle --replicas=0 -n production
```

#### Step 5: Scale Down Infrastructure (Optional)

```bash
# Only if doing complete cluster maintenance
kubectl scale statefulset/database --replicas=0 -n production
kubectl scale statefulset/redis --replicas=0 -n production
```

---

## Emergency Shutdown | 緊急關閉

For emergency situations (security breach, critical failure):

### Docker Compose

```bash
# Immediate stop of all services
docker-compose down

# If services don't stop gracefully
docker-compose kill
```

### Kubernetes

```bash
# Delete all deployments immediately
kubectl delete deployments --all -n production

# Force delete pods if needed
kubectl delete pods --all -n production --grace-period=0 --force
```

---

## Verification | 驗證

### Startup Verification Checklist

- [ ] All infrastructure services are running
- [ ] Core services are healthy
- [ ] Intelligence services are operational
- [ ] Application services are responding
- [ ] Health check endpoints return 200 OK
- [ ] No error logs in past 5 minutes
- [ ] Monitoring dashboards show normal metrics

### Shutdown Verification Checklist

- [ ] All application requests completed
- [ ] No active user sessions
- [ ] All containers/pods stopped gracefully
- [ ] No orphaned processes
- [ ] Logs saved and archived
- [ ] Status page updated (if applicable)

---

## Rollback | 回滾

If startup fails:

```bash
# Docker Compose
docker-compose down
# Review logs
docker-compose logs > startup-failure-$(date +%Y%m%d-%H%M%S).log
# Fix issue and retry

# Kubernetes
kubectl delete -f <manifests> --cascade=foreground
# Review events
kubectl get events -n production --sort-by='.lastTimestamp'
# Fix issue and retry
```

---

## Troubleshooting | 故障排除

### Problem: Service Won't Start

**Symptoms**: Container/pod in CrashLoopBackOff

**Solution**:

```bash
# Check logs
docker-compose logs <service>
# or
kubectl logs <pod> -n production

# Common issues:
# 1. Missing environment variables
# 2. Database not ready
# 3. Port already in use
# 4. Resource limits exceeded
```

### Problem: Slow Startup

**Symptoms**: Services taking >5 minutes to start

**Solution**:

```bash
# Check resource utilization
docker stats
# or
kubectl top pods -n production

# Possible causes:
# 1. Insufficient memory/CPU
# 2. Slow image pull
# 3. Database migrations running
# 4. Network latency
```

### Problem: Services Won't Stop

**Symptoms**: Shutdown hangs or times out

**Solution**:

```bash
# Increase timeout
docker-compose stop -t 60

# Force kill if necessary
docker-compose kill <service>

# Kubernetes
kubectl delete pod <pod> --grace-period=60 --force
```

---

## Post-Startup Tasks | 啟動後任務

- [ ] Update status page (System Operational)
- [ ] Notify stakeholders of successful startup
- [ ] Monitor system for 30 minutes
- [ ] Run smoke tests
- [ ] Document any issues encountered

## Post-Shutdown Tasks | 關閉後任務

- [ ] Verify all services stopped cleanly
- [ ] Archive logs for the session
- [ ] Update maintenance log
- [ ] Plan for next startup
- [ ] Document any issues

---

## References | 參考資料

- [TOP_LEVEL_OPERATIONAL_WORKFLOW.md](../TOP_LEVEL_OPERATIONAL_WORKFLOW.md) - Section 2.1: Daily Operations
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Kubernetes Graceful Shutdown](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#pod-termination)
- [System Startup Best Practices](https://sre.google/sre-book/managing-incidents/)

---

**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Next Review**: 2026-02-17  
**Status**: Production Ready

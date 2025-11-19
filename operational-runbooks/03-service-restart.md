# Runbook: Service Restart Procedures

# 操作手冊: 服務重啟程序

## Metadata | 元數據

- **ID**: RB-003
- **Version**: 1.0.0
- **Last Updated**: 2025-11-17
- **Owner**: Operations Team
- **Frequency**: As-Needed
- **Estimated Time**: 5-15 minutes
- **Risk Level**: Medium

## Overview | 概述

This runbook provides procedures for safely restarting services in the AI Architect Platform. Proper restart procedures ensure minimal service disruption and maintain data integrity.

本操作手冊提供安全重啟 AI 架構平台服務的程序。正確的重啟程序確保最小的服務中斷並維護數據完整性。

## Prerequisites | 先決條件

- [ ] Identify which service needs restart
- [ ] Verify no critical operations in progress
- [ ] Access to deployment environment
- [ ] kubectl/docker permissions (as needed)
- [ ] Notification sent to team (for production)

## Service Restart Decision Tree | 服務重啟決策樹

```
Is the service responding?
  ├─ Yes → Is performance degraded?
  │   ├─ Yes → Consider restart
  │   └─ No → Monitor, restart not needed
  └─ No → Is it completely down?
      ├─ Yes → Immediate restart required
      └─ Partial → Check logs, then restart
```

---

## Procedure: Docker Compose Services | 程序: Docker Compose 服務

### Individual Service Restart

```bash
# Restart single service
docker-compose restart <service-name>

# Example: Restart backend
docker-compose restart backend

# Wait and verify
sleep 10
docker-compose ps backend
docker-compose logs --tail=50 backend
```

### Service with Dependencies

```bash
# Restart service and its dependencies
docker-compose restart database backend

# Verify in order
docker-compose ps database
sleep 5
docker-compose ps backend
```

### Force Recreate (if restart fails)

```bash
# Stop service
docker-compose stop backend

# Remove container
docker-compose rm -f backend

# Recreate from scratch
docker-compose up -d backend

# Verify
docker-compose logs -f backend
```

---

## Procedure: Kubernetes Services | 程序: Kubernetes 服務

### Rolling Restart (Zero Downtime)

```bash
# Restart deployment (rolling update)
kubectl rollout restart deployment/backend -n production

# Monitor rollout
kubectl rollout status deployment/backend -n production

# Verify new pods
kubectl get pods -n production -l app=backend

# Check logs
kubectl logs -f deployment/backend -n production --tail=50
```

### Restart Specific Pod

```bash
# Get pod name
kubectl get pods -n production -l app=backend

# Delete pod (will be recreated automatically)
kubectl delete pod backend-xxxx-yyyy -n production

# Verify new pod is running
kubectl get pods -n production -l app=backend -w
```

### StatefulSet Restart (Database, Redis)

```bash
# Restart StatefulSet (one at a time)
kubectl rollout restart statefulset/database -n production

# For manual control, restart pods one by one
kubectl delete pod database-0 -n production
# Wait for it to be ready
kubectl wait --for=condition=ready pod database-0 -n production --timeout=300s

# Then restart next
kubectl delete pod database-1 -n production
```

---

## Service-Specific Procedures | 特定服務程序

### Backend API

**Pre-Restart Checks**:

```bash
# Check active connections
curl -s http://localhost:3004/metrics | grep http_requests_in_progress

# Check database connections
kubectl exec -it backend-xxx -n production -- \
  psql -U postgres -c "SELECT count(*) FROM pg_stat_activity WHERE state = 'active';"
```

**Restart**:

```bash
# Docker
docker-compose restart backend

# Kubernetes
kubectl rollout restart deployment/backend -n production
```

**Post-Restart Verification**:

```bash
# Health check
curl -f http://localhost:3004/health

# Check logs for errors
kubectl logs deployment/backend -n production --tail=100 | grep ERROR

# Verify endpoints
curl -f http://localhost:3004/api/v1/status
```

### Frontend

**Pre-Restart**:

```bash
# Check if build assets are ready
ls -la /app/dist/
```

**Restart**:

```bash
# Docker
docker-compose restart frontend

# Kubernetes
kubectl rollout restart deployment/frontend -n production
```

**Post-Restart**:

```bash
# Check accessibility
curl -f http://localhost:5173/

# Verify static assets loading
curl -I http://localhost:5173/assets/index.js
```

### Database (PostgreSQL)

**⚠️ High Risk - Extra Caution Required**

**Pre-Restart**:

```bash
# Verify no active transactions
kubectl exec -it database-0 -n production -- \
  psql -U postgres -c "SELECT * FROM pg_stat_activity WHERE state = 'active';"

# Create backup
kubectl exec -it database-0 -n production -- \
  pg_dump -U postgres dbname > backup-$(date +%Y%m%d-%H%M%S).sql
```

**Restart**:

```bash
# For StatefulSet, restart one replica at a time
for i in 0 1 2; do
  echo "Restarting database-$i"
  kubectl delete pod database-$i -n production
  kubectl wait --for=condition=ready pod database-$i -n production --timeout=600s
  sleep 30  # Allow time for replication catch-up
done
```

**Post-Restart**:

```bash
# Verify database is accepting connections
kubectl exec -it database-0 -n production -- \
  psql -U postgres -c "SELECT version();"

# Check replication status
kubectl exec -it database-0 -n production -- \
  psql -U postgres -c "SELECT * FROM pg_stat_replication;"
```

### Redis Cache

**Pre-Restart**:

```bash
# Check connected clients
kubectl exec -it redis-0 -n production -- redis-cli CLIENT LIST

# Get cache statistics
kubectl exec -it redis-0 -n production -- redis-cli INFO stats
```

**Restart**:

```bash
# Restart Redis (data will be lost if not persisted)
kubectl rollout restart statefulset/redis -n production
```

**Post-Restart**:

```bash
# Verify Redis is running
kubectl exec -it redis-0 -n production -- redis-cli PING

# Check memory usage
kubectl exec -it redis-0 -n production -- redis-cli INFO memory
```

### AI Agent Service

**Pre-Restart**:

```bash
# Check if processing any requests
curl -s http://localhost:3002/metrics | grep agent_requests_processing
```

**Restart**:

```bash
# Graceful restart with 30s termination grace period
kubectl delete pod -l app=ai-agent -n production --grace-period=30
```

**Post-Restart**:

```bash
# Verify AI service is ready
curl -f http://localhost:3002/health

# Test simple request
curl -X POST http://localhost:3002/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"query": "test"}'
```

---

## Common Restart Issues | 常見重啟問題

### Issue: Service Won't Start

**Symptoms**:

- Container/pod in CrashLoopBackOff
- Health checks failing
- Logs show errors immediately after start

**Solution**:

```bash
# Check logs for specific error
docker-compose logs backend | tail -100
# or
kubectl logs <pod> -n production --previous

# Common causes:
# 1. Database not ready
# 2. Missing environment variables
# 3. Port already in use
# 4. Configuration error

# Verify config
docker-compose config
# or
kubectl get configmap backend-config -o yaml
```

### Issue: Service Starts But Unhealthy

**Symptoms**:

- Service starts but health checks fail
- Timeouts on health endpoint
- Service accessible but not functional

**Solution**:

```bash
# Check resource usage
docker stats backend
# or
kubectl top pod -n production -l app=backend

# Check if dependencies are available
curl http://database:5432
curl http://redis:6379

# Increase health check timeouts (if needed)
# Edit deployment to increase initialDelaySeconds
```

### Issue: Data Loss After Restart

**Symptoms**:

- Redis cache empty
- Sessions lost
- Temporary data missing

**Solution**:

```bash
# For Redis: Enable persistence
# Add to docker-compose.yml:
# redis:
#   volumes:
#     - redis-data:/data
#   command: redis-server --appendonly yes

# For sessions: Use persistent session store
# Use database or Redis with persistence
```

---

## Verification Checklist | 驗證檢查清單

After any service restart:

- [ ] Service is running and healthy
- [ ] Health check endpoint returns 200 OK
- [ ] No error logs in past 5 minutes
- [ ] All dependencies accessible
- [ ] Metrics being reported
- [ ] No increase in error rate
- [ ] Response time within normal range

---

## Rollback Procedure | 回滾程序

If restart causes issues:

### Docker Compose

```bash
# Stop problematic service
docker-compose stop backend

# Roll back to previous image
docker-compose pull backend:previous-tag
docker-compose up -d backend
```

### Kubernetes

```bash
# Roll back to previous revision
kubectl rollout undo deployment/backend -n production

# Or roll back to specific revision
kubectl rollout history deployment/backend -n production
kubectl rollout undo deployment/backend --to-revision=<number> -n production
```

---

## Automation | 自動化

### Scheduled Restarts (Kubernetes CronJob)

For services that benefit from regular restarts:

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: weekly-backend-restart
  namespace: production
spec:
  schedule: '0 2 * * 0' # Every Sunday at 2 AM
  jobTemplate:
    spec:
      template:
        spec:
          containers:
            - name: restart-backend
              image: bitnami/kubectl:latest
              command:
                - /bin/sh
                - -c
                - kubectl rollout restart deployment/backend -n production
          restartPolicy: OnFailure
```

### Auto-Restart on High Memory

```yaml
# Add to deployment
resources:
  limits:
    memory: '2Gi'
  requests:
    memory: '1Gi'
# Kubernetes will automatically restart if memory limit exceeded
```

---

## Post-Restart Tasks | 重啟後任務

- [ ] Monitor service for 15-30 minutes
- [ ] Check error rates in monitoring dashboard
- [ ] Verify no spike in response times
- [ ] Update incident ticket (if applicable)
- [ ] Document reason for restart
- [ ] If restart was due to issue, create follow-up task

---

## Related Runbooks | 相關操作手冊

- [RB-002: System Startup & Shutdown](./02-system-startup-shutdown.md)
- [RB-005: Incident Response](./05-incident-response.md)
- [RB-008: Rollback Procedures](./08-rollback-procedures.md)

---

**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Next Review**: 2026-02-17  
**Status**: Production Ready

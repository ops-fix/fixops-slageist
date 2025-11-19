# Runbook: Rollback Procedures

# 操作手冊: 回滾程序

## Metadata | 元數據

- **ID**: RB-008
- **Version**: 1.0.0
- **Last Updated**: 2025-11-17
- **Owner**: DevOps Team
- **Frequency**: As-Needed (incident response)
- **Estimated Time**: 5-20 minutes
- **Risk Level**: High

## Overview | 概述

This runbook provides procedures for rolling back deployments, configuration changes, and database migrations when issues are detected in production. Fast and reliable rollback capabilities are essential for minimizing incident impact.

本操作手冊提供在生產環境檢測到問題時回滾部署、配置更改和數據庫遷移的程序。快速可靠的回滾能力對於最小化事件影響至關重要。

## When to Rollback | 何時回滾

### Trigger Conditions:

- ✅ Error rate > 5% for 5 minutes
- ✅ P95 latency > 2x baseline
- ✅ Critical functionality broken
- ✅ Security vulnerability introduced
- ✅ Data corruption detected
- ✅ Failed smoke tests post-deployment

### Don't Rollback If:

- ❌ Minor UI issues (non-breaking)
- ❌ Performance degradation < 20%
- ❌ Issue can be hotfixed faster than rollback
- ❌ Rollback would cause data loss

---

## Quick Rollback Commands | 快速回滾命令

### Docker Compose

```bash
# Rollback to previous image
docker-compose stop <service>
docker-compose pull <service>:<previous-tag>
docker-compose up -d <service>
```

### Kubernetes

```bash
# Instant rollback to previous deployment
kubectl rollout undo deployment/<name> -n production

# Rollback to specific revision
kubectl rollout undo deployment/<name> --to-revision=<N> -n production
```

### ArgoCD (GitOps)

```bash
# Rollback to previous sync
argocd app rollback <app-name> <history-id>

# Or revert Git commit
cd gitops-repo
git revert <commit-sha>
git push origin main
```

---

## Procedure: Application Rollback | 程序: 應用回滾

### Step 1: Confirm Rollback Decision

**Decision Checklist**:

- [ ] Incident Commander approval (for P0/P1)
- [ ] Issue clearly identified
- [ ] Rollback target version identified
- [ ] Team notified
- [ ] Status page updated

**Document Decision**:

```bash
# Create incident record
echo "Rollback Decision: $(date)" >> /tmp/incident-log.txt
echo "Issue: <describe issue>" >> /tmp/incident-log.txt
echo "Target Version: <version>" >> /tmp/incident-log.txt
echo "Authorized By: <name>" >> /tmp/incident-log.txt
```

### Step 2: Identify Rollback Target

#### Kubernetes - Check Deployment History

```bash
# View rollout history
kubectl rollout history deployment/backend -n production

# Example output:
# REVISION  CHANGE-CAUSE
# 1         Initial deployment
# 2         Update to v1.2.0
# 3         Update to v1.3.0 (current - broken)

# Get details of specific revision
kubectl rollout history deployment/backend --revision=2 -n production
```

#### Docker - Check Image Tags

```bash
# List recent images
docker images | grep backend

# Check running container
docker inspect backend | grep Image
```

#### Git - Check Commit History

```bash
# In GitOps repository
git log --oneline -10

# Find last working commit
git log --oneline --until="2025-11-16"
```

### Step 3: Execute Rollback

#### Method A: Kubernetes Rollout Undo

```bash
# Rollback to previous version
kubectl rollout undo deployment/backend -n production

# Monitor rollback progress
kubectl rollout status deployment/backend -n production

# Verify pods are running
kubectl get pods -n production -l app=backend
```

#### Method B: Kubernetes - Specific Revision

```bash
# Rollback to revision 2 (known good)
kubectl rollout undo deployment/backend --to-revision=2 -n production

# Watch rollout
kubectl rollout status deployment/backend -n production -w
```

#### Method C: GitOps - Revert Commit

```bash
# In GitOps repository
cd gitops-repo

# Revert the problematic commit
git revert <bad-commit-sha>

# Push revert
git commit -m "Rollback: Revert deployment of v1.3.0 due to high error rate"
git push origin main

# Monitor ArgoCD sync
argocd app get backend-production --watch
```

#### Method D: Docker Compose

```bash
# Stop current version
docker-compose stop backend

# Pull previous version
docker-compose pull backend:v1.2.0

# Update docker-compose.yml to use previous tag
sed -i 's/backend:v1.3.0/backend:v1.2.0/' docker-compose.yml

# Start with previous version
docker-compose up -d backend
```

### Step 4: Verification

```bash
# Check pod status
kubectl get pods -n production -l app=backend

# Health check
curl -f https://api.example.com/health

# Check error rate
kubectl exec -it prometheus-0 -n monitoring -- \
  promtool query instant 'rate(http_requests_total{status=~"5.."}[5m])'

# Check logs
kubectl logs -f deployment/backend -n production --tail=100
```

### Step 5: Traffic Validation

```bash
# Run smoke tests
./scripts/testing/smoke-tests.sh --env=production

# Check key metrics (5-10 minute window)
# - Error rate < 1%
# - Latency P95 < 200ms
# - All health checks passing

# Monitor dashboard
# Open: https://grafana.example.com/d/backend-overview
```

---

## Procedure: Database Rollback | 程序: 數據庫回滾

### ⚠️ CRITICAL: Database rollbacks are HIGH RISK

### Forward-Rolling vs. Rollback

**Prefer Forward-Rolling**:

```sql
-- Instead of rolling back migration
-- Create new migration to fix issue
-- Example: Rollback added column
ALTER TABLE users DROP COLUMN IF EXISTS new_column;
```

### Migration Rollback (Last Resort)

#### Step 1: Check Migration History

```bash
# Connect to database
kubectl exec -it database-0 -n production -- psql -U postgres dbname

# Check migration history
SELECT * FROM schema_migrations ORDER BY version DESC LIMIT 10;
```

#### Step 2: Backup Current State

```bash
# Create full backup before rollback
kubectl exec -it database-0 -n production -- \
  pg_dump -U postgres -Fc dbname > rollback-backup-$(date +%Y%m%d-%H%M%S).dump

# Verify backup size
ls -lh rollback-backup-*.dump
```

#### Step 3: Execute Migration Rollback

```bash
# Using migration tool (e.g., Flyway, Liquibase)
flyway undo -target=<previous-version>

# Or manual SQL rollback
kubectl exec -it database-0 -n production -- \
  psql -U postgres dbname < migrations/down/V003__rollback.sql
```

#### Step 4: Verify Data Integrity

```sql
-- Check row counts
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM orders;

-- Verify critical data
SELECT * FROM users WHERE created_at > NOW() - INTERVAL '1 hour';

-- Check constraints
SELECT * FROM pg_constraint WHERE conrelid = 'users'::regclass;
```

---

## Procedure: Configuration Rollback | 程序: 配置回滾

### ConfigMap/Secret Rollback

```bash
# Get previous ConfigMap version
kubectl get configmap backend-config -n production -o yaml > current-config.yaml

# Restore from backup
kubectl apply -f backup/backend-config-20251116.yaml

# Restart pods to pick up new config
kubectl rollout restart deployment/backend -n production
```

### Environment Variable Rollback

```bash
# Update deployment with previous env vars
kubectl edit deployment/backend -n production

# Or use kubectl patch
kubectl patch deployment/backend -n production \
  -p '{"spec":{"template":{"spec":{"containers":[{"name":"backend","env":[{"name":"FEATURE_FLAG","value":"false"}]}]}}}}'

# Rollout will happen automatically
kubectl rollout status deployment/backend -n production
```

---

## Rollback Verification Checklist | 回滾驗證檢查清單

### Immediate Checks (0-5 minutes)

- [ ] All pods running and ready
- [ ] Health checks passing
- [ ] No crash loops
- [ ] No error spikes in logs

### Short-term Validation (5-15 minutes)

- [ ] Error rate back to baseline (<1%)
- [ ] Latency within normal range
- [ ] Key user flows working
- [ ] Smoke tests passing
- [ ] No data inconsistencies

### Extended Monitoring (15-60 minutes)

- [ ] Metrics stable for 30+ minutes
- [ ] No increase in support tickets
- [ ] Customer-facing features functional
- [ ] Background jobs processing
- [ ] Database replication healthy

---

## Communication During Rollback | 回滾期間的溝通

### Internal Communication

```
Slack: #incidents

🔄 ROLLBACK IN PROGRESS
Service: Backend API
From: v1.3.0
To: v1.2.0
Reason: Error rate > 10%
ETA: 5-10 minutes
IC: @john-doe
```

### External Communication

```
Status Page Update:

[Investigating] High Error Rates - Nov 17, 19:00 UTC
We are currently experiencing elevated error rates and are rolling back
to a previous version. Service should return to normal shortly.

[Update] Rollback Complete - Nov 17, 19:10 UTC
Rollback completed successfully. Service is operating normally.
We are investigating the root cause.
```

---

## Troubleshooting Rollback Issues | 故障排除回滾問題

### Problem: Rollback Fails

**Symptoms**: Rollback command errors, pods won't start

**Solution**:

```bash
# Check rollout status
kubectl rollout status deployment/backend -n production

# Check pod events
kubectl describe pod <pod-name> -n production

# Check if image exists
docker pull <previous-image>

# Force delete pods if stuck
kubectl delete pods -l app=backend -n production --grace-period=0 --force
```

### Problem: Rollback Works But Issue Persists

**Symptoms**: Rolled back but errors continue

**Possible Causes**:

- Issue is not in application code (infrastructure, database, network)
- Multiple services need rollback
- Configuration not rolled back
- Cache holding bad data

**Solution**:

```bash
# Clear caches
kubectl exec -it redis-0 -n production -- redis-cli FLUSHALL

# Check other services
kubectl get pods -n production

# Review recent changes across all services
git log --all --oneline --since="24 hours ago"
```

### Problem: Data Loss After Rollback

**Symptoms**: Recent data missing after rollback

**Solution**:

```bash
# Check if backup exists
ls -l /backups/

# Restore from point-in-time backup
pg_restore -U postgres -d dbname /backups/backup-before-deployment.dump

# Verify data
psql -U postgres -d dbname -c "SELECT COUNT(*) FROM orders WHERE created_at > '2025-11-17 18:00:00';"
```

---

## Post-Rollback Actions | 回滾後行動

### Immediate (0-1 hour)

- [ ] Confirm system stability
- [ ] Update incident timeline
- [ ] Update status page (resolved)
- [ ] Notify stakeholders

### Short-term (1-24 hours)

- [ ] Root cause analysis
- [ ] Document what went wrong
- [ ] Identify why it wasn't caught earlier
- [ ] Update tests to catch this issue

### Medium-term (1-7 days)

- [ ] Fix the actual issue
- [ ] Improve deployment process
- [ ] Update runbooks
- [ ] Conduct post-incident review (PIR)

---

## Preventing Need for Rollbacks | 預防回滾需求

### Better Testing

- Comprehensive E2E tests
- Load testing before production
- Canary deployments (catch issues early)
- Feature flags (instant disable without deploy)

### Better Monitoring

- Real-time error tracking
- Automated smoke tests post-deploy
- SLO-based alerting
- Synthetic monitoring

### Better Deployment Process

- Gradual rollouts
- Automated rollback triggers
- Blue-green deployments
- Immutable infrastructure

---

## References | 參考資料

- [RB-009: Deployment Procedures](./09-deployment-procedures.md)
- [RB-005: Incident Response](./05-incident-response.md)
- [RB-016: Backup & Restore](./16-backup-restore.md)
- [Kubernetes Rolling Updates](https://kubernetes.io/docs/tutorials/kubernetes-basics/update/update-intro/)

---

**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Next Review**: 2026-02-17  
**Status**: Production Ready

# Runbook: Deployment Procedures

# 操作手冊: 部署程序

## Metadata | 元數據

- **ID**: RB-009
- **Version**: 1.0.0
- **Last Updated**: 2025-11-17
- **Owner**: DevOps Team
- **Frequency**: As-Needed (per release)
- **Estimated Time**: 30-60 minutes
- **Risk Level**: Medium-High

## Overview | 概述

This runbook provides standardized procedures for deploying applications and services to the AI Architect Platform across different environments (development, staging, production) and tiers (L1-L5). It follows GitOps principles and includes progressive delivery strategies.

本操作手冊提供標準化程序，用於在不同環境（開發、測試、生產）和層級（L1-L5）中部署應用程序和服務到 AI 架構平台。它遵循 GitOps 原則並包括漸進式交付策略。

## Prerequisites | 先決條件

- [ ] Code merged to appropriate branch (main/release/hotfix)
- [ ] All tests passed in CI pipeline
- [ ] Security scans completed (no critical vulnerabilities)
- [ ] Change request approved (for production)
- [ ] Deployment window scheduled (if required)
- [ ] Rollback plan documented
- [ ] Team members notified

## Deployment Environments | 部署環境

| Environment | Purpose             | Tier  | Approval Required |
| ----------- | ------------------- | ----- | ----------------- |
| Development | Feature testing     | L1-L2 | No                |
| Staging     | Integration testing | L2-L3 | Team Lead         |
| Production  | Live system         | L3-L5 | CAB/Manager       |

---

## Procedure: Standard Deployment | 程序: 標準部署

### Step 1: Pre-Deployment Checks

#### Verify Build Status

```bash
# Check CI pipeline status
gh run list --workflow=ci-pipeline.yml --limit=1

# Verify build artifacts exist
gh release view <version>

# Check container images
docker pull ghcr.io/root-gov-dev/backend:<version>
docker pull ghcr.io/root-gov-dev/frontend:<version>
```

#### Review Changes

```bash
# Compare with current production
git log production..main --oneline

# Review specific changes
git diff production..main -- <path/to/service>

# Check for breaking changes
./scripts/ops/check-breaking-changes.sh
```

### Step 2: Backup Current State

#### Backup Configuration

```bash
# Export current Kubernetes config
kubectl get deployment backend -n production -o yaml > backup/backend-deployment-$(date +%Y%m%d).yaml

# Backup environment variables
kubectl get configmap backend-config -n production -o yaml > backup/backend-config-$(date +%Y%m%d).yaml
kubectl get secret backend-secrets -n production -o yaml > backup/backend-secrets-$(date +%Y%m%d).yaml
```

#### Backup Database (if schema changes)

```bash
# Create database snapshot
./scripts/ops/backup-database.sh --tag="pre-deploy-$(date +%Y%m%d)"

# Verify backup
./scripts/ops/verify-backup.sh --tag="pre-deploy-$(date +%Y%m%d)"
```

### Step 3: Deploy to Staging

#### Update GitOps Repository

```bash
# Update staging manifests
cd gitops-repo
git checkout main

# Update image tags
kustomize edit set image backend=ghcr.io/root-gov-dev/backend:<version>
kustomize edit set image frontend=ghcr.io/root-gov-dev/frontend:<version>

# Commit changes
git add .
git commit -m "deploy: Update backend and frontend to <version> in staging"
git push origin main
```

#### Monitor Deployment

```bash
# Watch ArgoCD sync
argocd app get backend-staging --watch

# Monitor pod rollout
kubectl rollout status deployment/backend -n staging
kubectl rollout status deployment/frontend -n staging

# Check pod logs
kubectl logs -f deployment/backend -n staging --tail=50
```

#### Run Smoke Tests

```bash
# Run automated smoke tests
./scripts/testing/smoke-tests.sh --env=staging

# Manual verification
curl -f https://staging-api.example.com/health
curl -f https://staging-app.example.com/
```

### Step 4: Deploy to Production (Progressive Delivery)

#### Option A: Canary Deployment (Recommended for L3+)

**Phase 1: Deploy Canary (10%)**

```bash
# Update production manifests with canary
cd gitops-repo/production

# Create canary version
cat > backend-canary.yaml <<EOF
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend-canary
  namespace: production
spec:
  replicas: 1  # 10% of production traffic
  template:
    spec:
      containers:
      - name: backend
        image: ghcr.io/root-gov-dev/backend:<version>
EOF

git add backend-canary.yaml
git commit -m "deploy: Add backend canary <version> (10%)"
git push origin main
```

**Monitor Canary (15 minutes)**

```bash
# Watch metrics
kubectl logs -f deployment/backend-canary -n production

# Check error rate
kubectl exec -it prometheus-0 -n monitoring -- \
  promtool query instant 'rate(http_requests_total{deployment="backend-canary",status=~"5.."}[5m])'

# Compare with stable version
./scripts/ops/compare-canary-metrics.sh
```

**Phase 2: Increase to 50%**

```bash
# If canary is healthy, increase traffic
kubectl scale deployment/backend-canary --replicas=5 -n production
kubectl scale deployment/backend --replicas=5 -n production

# Monitor for 15 minutes
watch kubectl get pods -n production -l app=backend
```

**Phase 3: Full Rollout**

```bash
# Update main deployment
kubectl set image deployment/backend backend=ghcr.io/root-gov-dev/backend:<version> -n production

# Remove canary
kubectl delete deployment/backend-canary -n production
```

#### Option B: Blue-Green Deployment

**Deploy Green Environment**

```bash
# Create green deployment
kubectl apply -f manifests/backend-green.yaml

# Verify green is healthy
kubectl rollout status deployment/backend-green -n production

# Test green environment
curl -H "Host: backend-green.example.com" https://api.example.com/health
```

**Switch Traffic**

```bash
# Update service to point to green
kubectl patch service backend -n production -p '{"spec":{"selector":{"version":"green"}}}'

# Verify traffic switch
kubectl get endpoints backend -n production
```

**Cleanup Blue**

```bash
# After verification period (30 minutes), remove blue
kubectl delete deployment/backend-blue -n production
```

### Step 5: Post-Deployment Verification

#### Health Checks

```bash
# Run full health check
./scripts/ops/daily-health-check.sh

# Check specific services
for svc in backend frontend identity; do
  echo "Checking $svc..."
  curl -f "https://api.example.com/$svc/health" || echo "FAILED"
done
```

#### Metrics Validation

```bash
# Check error rate (should be < 1%)
# Check latency (P95 < 200ms, P99 < 500ms)
# Check throughput (RPS should be normal)

./scripts/ops/validate-deployment-metrics.sh --deployment=backend --version=<version>
```

#### Run Test Suite

```bash
# E2E tests
npm run test:e2e:production

# Integration tests
npm run test:integration:production

# Performance tests
npm run test:performance:production
```

---

## Procedure: Hotfix Deployment | 程序: 熱修復部署

For urgent production fixes (P0/P1 incidents):

### Step 1: Create Hotfix Branch

```bash
git checkout production
git checkout -b hotfix/<issue-number>-<description>

# Make minimal changes
# ... apply fix ...

# Commit
git add .
git commit -m "hotfix: <description> (#<issue-number>)"
```

### Step 2: Fast-Track Testing

```bash
# Run critical tests only
npm run test:critical

# Deploy to staging for quick verification
./scripts/ops/deploy-hotfix.sh --env=staging --branch=hotfix/<issue>
```

### Step 3: Emergency Deployment

```bash
# Get emergency approval
# Document in incident ticket

# Deploy directly to production
./scripts/ops/deploy-hotfix.sh --env=production --branch=hotfix/<issue>

# Monitor closely
kubectl logs -f deployment/backend -n production --tail=100
```

### Step 4: Merge Back

```bash
# After verification, merge to main
git checkout main
git merge hotfix/<issue>
git push origin main

# Tag release
git tag -a v<version>-hotfix -m "Hotfix: <description>"
git push origin v<version>-hotfix
```

---

## Rollback Procedures | 回滾程序

### Quick Rollback (< 5 minutes)

#### Kubernetes Rollback

```bash
# Rollback to previous version
kubectl rollout undo deployment/backend -n production

# Rollback to specific revision
kubectl rollout history deployment/backend -n production
kubectl rollout undo deployment/backend --to-revision=<revision> -n production

# Monitor rollback
kubectl rollout status deployment/backend -n production
```

#### ArgoCD Rollback

```bash
# Revert to previous sync
argocd app rollback backend-production

# Or sync to specific git commit
argocd app sync backend-production --revision=<git-sha>
```

### Full Rollback (< 15 minutes)

```bash
# Revert GitOps repository
cd gitops-repo
git revert <deployment-commit>
git push origin main

# Wait for ArgoCD sync or force sync
argocd app sync backend-production --prune

# Verify rollback
./scripts/ops/daily-health-check.sh
```

---

## Verification | 驗證

### Deployment Success Criteria

- [ ] All pods running and ready
- [ ] Health checks passing (200 OK)
- [ ] Error rate < 1%
- [ ] Latency within SLO (P95 < 200ms)
- [ ] No critical errors in logs
- [ ] Smoke tests passed
- [ ] E2E tests passed (if applicable)

### Monitoring Period

- **L1-L2**: 5 minutes
- **L3**: 15 minutes
- **L4-L5**: 30 minutes

---

## Troubleshooting | 故障排除

### Problem: Pods Failing to Start

```bash
# Check pod status
kubectl get pods -n production -l app=backend

# Describe pod
kubectl describe pod <pod-name> -n production

# Check logs
kubectl logs <pod-name> -n production --previous

# Common causes:
# - Image pull error
# - Resource limits
# - Missing config/secrets
# - Health check failure
```

### Problem: High Error Rate After Deployment

```bash
# Check recent errors
kubectl logs deployment/backend -n production | grep ERROR | tail -50

# Check metrics
kubectl exec -it prometheus-0 -n monitoring -- \
  promtool query instant 'rate(http_requests_total{status=~"5.."}[5m])'

# Rollback immediately
kubectl rollout undo deployment/backend -n production
```

### Problem: Slow Response Times

```bash
# Check resource utilization
kubectl top pods -n production -l app=backend

# Check for database issues
kubectl logs deployment/backend -n production | grep "database" | tail -20

# Consider:
# - Scaling up replicas
# - Checking database connection pool
# - Reviewing recent code changes
```

---

## Post-Deployment Tasks | 部署後任務

- [ ] Update release notes
- [ ] Close deployment ticket
- [ ] Update status page (if downtime occurred)
- [ ] Notify stakeholders of successful deployment
- [ ] Archive deployment logs
- [ ] Update documentation (if API changes)
- [ ] Schedule post-deployment review (for major releases)

---

## Deployment Checklist by Tier | 按層級部署檢查清單

### L1: Baseline

- [ ] Code merged to branch
- [ ] Manual testing completed
- [ ] Deploy via docker-compose

### L2: Integration

- [ ] All L1 checks
- [ ] CI pipeline passed
- [ ] Contract tests passed
- [ ] Deploy via kubectl apply

### L3: Enterprise

- [ ] All L2 checks
- [ ] E2E tests passed
- [ ] Policy scans passed
- [ ] CAB approval obtained
- [ ] Use canary or blue-green deployment

### L4: Production

- [ ] All L3 checks
- [ ] Security scans passed (no critical vulns)
- [ ] SBOM generated and attested
- [ ] Chaos tests passed
- [ ] DR plan validated

### L5: Autonomous

- [ ] All L4 checks
- [ ] Provenance verification passed
- [ ] AI-driven deployment decision
- [ ] Automated rollback configured
- [ ] Predictive scaling enabled

---

## References | 參考資料

- [TOP_LEVEL_OPERATIONAL_WORKFLOW.md](../TOP_LEVEL_OPERATIONAL_WORKFLOW.md) - Section 2.3: Release Management
- [BEST_PRACTICES_REFERENCE.md](../BEST_PRACTICES_REFERENCE.md) - Section 6: GitOps Practices
- [Rollback Procedures](./08-rollback-procedures.md)
- [ArgoCD Documentation](https://argo-cd.readthedocs.io/)
- [Kubernetes Rolling Updates](https://kubernetes.io/docs/tutorials/kubernetes-basics/update/update-intro/)

---

**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Next Review**: 2026-02-17  
**Status**: Production Ready

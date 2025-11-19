# RB-006: Service Outage Recovery | 服務中斷恢復

**Runbook ID**: RB-006  
**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Owner**: Platform Operations Team / SRE  
**Severity**: P0-P2  
**Tier Alignment**: L3-L5

---

## Overview

Procedures for recovering from complete or partial service outages, including root cause analysis, recovery steps, and prevention measures.

---

## Outage Classification

| Type         | Description             | Recovery Time |
| ------------ | ----------------------- | ------------- |
| **Complete** | All services down       | 5-15 minutes  |
| **Partial**  | Some services degraded  | 2-10 minutes  |
| **Regional** | Specific region/AZ down | 10-30 minutes |
| **Database** | Data layer failure      | 5-20 minutes  |

---

## Immediate Response (0-5 minutes)

### Step 1: Confirm Outage

```bash
# Check all services
./scripts/ops/daily-health-check.sh

# Kubernetes health
kubectl get pods --all-namespaces | grep -v Running

# Docker health
docker-compose ps | grep -v Up
```

### Step 2: Escalate

- **P0**: Page on-call immediately
- **P1**: Alert SRE team
- **P2**: Notify team lead

### Step 3: Enable Maintenance Mode (if available)

```bash
# Display maintenance page
kubectl apply -f k8s/maintenance-mode.yaml

# Or update load balancer health check
# Return 503 for /health endpoint
```

---

## Recovery Procedures

### Complete Service Outage

**Cause**: Infrastructure failure, deployment issue, resource exhaustion

```bash
# 1. Check infrastructure
kubectl get nodes
kubectl top nodes

# 2. Full system restart
cd /path/to/project
docker-compose down
docker-compose up -d

# or Kubernetes
kubectl rollout restart deployment --all -n production

# 3. Verify services sequentially
./scripts/ops/daily-health-check.sh
```

### Database Outage

**Cause**: PostgreSQL crash, disk full, connection pool exhausted

```bash
# 1. Check database status
docker-compose ps database
kubectl get pod -l app=postgresql

# 2. Check disk space
df -h
kubectl exec -it postgresql-0 -- df -h

# 3. Restart database
docker-compose restart database

# 4. Verify connections
psql -h localhost -U postgres -c "SELECT 1;"

# 5. Restart dependent services
docker-compose restart identity backend
```

### Redis Cache Outage

**Cause**: Redis crash, memory exhaustion

```bash
# 1. Check Redis
docker-compose logs redis | tail -50

# 2. Restart Redis
docker-compose restart redis

# 3. Verify
redis-cli ping

# 4. Warm cache (if needed)
curl http://localhost:3004/api/cache/warmup
```

---

## Post-Recovery

### Verification Checklist

- [ ] All services showing healthy
- [ ] No error spikes in logs
- [ ] Response times normal
- [ ] SLO metrics within targets
- [ ] Alerts cleared

### Root Cause Analysis

1. Review logs from 1 hour before outage
2. Check metrics and resource usage
3. Identify trigger event
4. Document findings

### Post-Incident Review (PIR)

- Schedule within 48 hours
- Use RB-005 PIR template
- Identify action items
- Implement preventive measures

---

## Prevention Measures

1. **Implement monitoring**
   - SLO-based alerts
   - Resource usage monitoring
   - Anomaly detection

2. **Add redundancy**
   - Multi-replica deployments
   - Database replication
   - Multi-AZ deployment

3. **Test recovery procedures**
   - Regular DR drills
   - Chaos engineering tests
   - Load testing

4. **Capacity planning**
   - Resource headroom (20-30%)
   - Auto-scaling configuration
   - Rate limiting

---

## Related Runbooks

- RB-002: System Startup & Shutdown
- RB-003: Service Restart Procedures
- RB-005: Incident Response
- RB-007: Database Recovery

---

_For emergencies, contact: oncall@ai-architect-platform.com_

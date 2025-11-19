# Runbook: Daily Health Check

# 操作手冊: 每日健康檢查

## Metadata | 元數據

- **ID**: RB-001
- **Version**: 1.0.0
- **Last Updated**: 2025-11-17
- **Owner**: SRE Team
- **Frequency**: Daily (08:00 UTC)
- **Estimated Time**: 15-20 minutes
- **Risk Level**: Low

## Overview | 概述

The daily health check ensures all platform services are operational and identifies potential issues before they impact users. This runbook follows Google SRE best practices for proactive monitoring.

每日健康檢查確保所有平台服務正常運行，並在影響用戶之前識別潛在問題。本操作手冊遵循 Google SRE 的主動監控最佳實踐。

## Prerequisites | 先決條件

- [ ] Access to monitoring dashboards (Grafana)
- [ ] Access to log aggregation (ELK/Loki)
- [ ] kubectl access to Kubernetes clusters
- [ ] Access to alerting systems (PagerDuty/AlertManager)
- [ ] SSH/console access to infrastructure

## Procedure | 程序

### Step 1: System Status Check | 系統狀態檢查

**Command:**

```bash
./scripts/ops/check-system-health.sh
```

**Expected Output:**

```
✅ Database (PostgreSQL): Healthy - 5432
✅ Cache (Redis): Healthy - 6379
✅ Identity Service: Healthy - 3001
✅ AI Agent: Healthy - 3002
✅ Policy Evaluator: Healthy - 3003
✅ Backend API: Healthy - 3004
✅ Frontend: Healthy - 5173
✅ FixOps SLAgeist: Healthy - 3010
```

**Manual Check (if script fails):**

```bash
# Check container status
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# Or for Kubernetes
kubectl get pods -A | grep -E "(Running|Ready)"
```

**✅ Pass Criteria:**

- All services showing "Healthy" status
- All containers/pods in "Running" state
- All health endpoints responding with 200 OK

**❌ Failure Action:**

- If any service is unhealthy, proceed to [Service Restart Procedures](./03-service-restart.md)
- If multiple services are down, escalate to P1 incident

### Step 2: Resource Utilization Check | 資源使用檢查

**Command:**

```bash
./scripts/ops/check-resource-usage.sh
```

**Check Points:**

1. **CPU Utilization** | CPU 使用率

   ```bash
   # Docker
   docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemPerc}}"

   # Kubernetes
   kubectl top nodes
   kubectl top pods -A
   ```

   - ✅ Target: < 80% average
   - ⚠️ Warning: 80-90%
   - 🚨 Critical: > 90%

2. **Memory Utilization** | 內存使用率
   - ✅ Target: < 80%
   - ⚠️ Warning: 80-90%
   - 🚨 Critical: > 90%

3. **Disk Space** | 磁盤空間

   ```bash
   df -h | grep -E "(sd|vd|xvd)"
   ```

   - ✅ Target: < 70% used
   - ⚠️ Warning: 70-85% used
   - 🚨 Critical: > 85% used

4. **Network** | 網絡
   ```bash
   netstat -i
   # Check for packet loss, errors
   ```

**Action on Warning/Critical:**

- Document in daily report
- Create ticket for capacity planning review
- If critical, trigger scaling operations

### Step 3: Service Availability Check | 服務可用性檢查

**Health Endpoints:**

```bash
# Identity Service
curl -f http://localhost:3001/health | jq .

# Backend API
curl -f http://localhost:3004/health | jq .

# FixOps SLAgeist
curl -f http://localhost:3010/consciousness | jq '{
  consciousness: .consciousness,
  mood: .mood,
  health: .health
}'
```

**API Response Time Check:**

```bash
# Check P95 latency
curl -w "@curl-format.txt" -o /dev/null -s http://localhost:3004/api/health

# Expected: < 200ms
```

**Database Check:**

```bash
# PostgreSQL
psql -h localhost -U postgres -c "SELECT version();"
psql -h localhost -U postgres -c "SELECT count(*) FROM pg_stat_activity;"

# Expected: < 100 connections (assuming max 200)
```

**Cache Check:**

```bash
# Redis
redis-cli ping
redis-cli info stats | grep total_connections_received
redis-cli info memory | grep used_memory_human
```

### Step 4: Alert Review | 告警審查

**Check AlertManager:**

```bash
# View active alerts
curl -s http://localhost:9093/api/v2/alerts | jq '.[] | {
  alertname: .labels.alertname,
  severity: .labels.severity,
  startsAt: .startsAt
}'
```

**Review Categories:**

- 🚨 **Critical Alerts**: Immediate action required
- ⚠️ **Warning Alerts**: Investigation needed
- ℹ️ **Info Alerts**: Monitor trends

**Action Items:**

- Document all active alerts
- Investigate warnings
- Create tickets for recurring issues

### Step 5: Backup Verification | 備份驗證

**Check Latest Backups:**

```bash
# List recent backups
ls -lht /backups/ | head -10

# Verify backup integrity
./scripts/ops/verify-backups.sh
```

**Verification Points:**

- [ ] Database backup exists (< 24h old)
- [ ] Backup size is reasonable (compare with previous)
- [ ] Backup integrity check passed
- [ ] Backup restoration test passed (weekly)

**Expected Output:**

```
✅ Database backup: backup-2025-11-17-080000.sql.gz (2.3GB)
✅ Configuration backup: config-2025-11-17-080000.tar.gz (15MB)
✅ Integrity check: PASSED
✅ Age: 2 hours
```

### Step 6: Security Status Check | 安全狀態檢查

**Check Security Scans:**

```bash
# View latest security scan results
cat /var/log/security-scan-latest.json | jq '{
  critical: .vulnerabilities.critical,
  high: .vulnerabilities.high,
  lastScan: .timestamp
}'
```

**Check Failed Login Attempts:**

```bash
# Check for suspicious activity
grep "Failed password" /var/log/auth.log | tail -20
```

**Check Certificate Expiry:**

```bash
# SSL certificates
openssl x509 -in /etc/ssl/certs/platform.crt -noout -enddate

# Expected: > 30 days remaining
```

**Action on Issues:**

- Critical/High vulnerabilities: Create security ticket
- Suspicious activity: Escalate to security team
- Certificate < 30 days: Renew immediately

### Step 7: Generate Daily Report | 生成每日報告

**Command:**

```bash
./scripts/ops/generate-daily-report.sh > /tmp/daily-health-$(date +%Y%m%d).md
```

**Report Contents:**

1. Overall system health status
2. Resource utilization summary
3. Active alerts and their status
4. Backup verification results
5. Security status summary
6. Action items for the day

**Distribute Report:**

```bash
# Send to Slack
./scripts/ops/send-to-slack.sh "#ops-daily" /tmp/daily-health-$(date +%Y%m%d).md

# Email to stakeholders
./scripts/ops/email-report.sh ops-team@ai-architect-platform.com /tmp/daily-health-$(date +%Y%m%d).md
```

## Verification | 驗證

- [ ] All services are healthy
- [ ] Resource utilization is within acceptable ranges
- [ ] No critical alerts are active
- [ ] Backups are current and verified
- [ ] No security issues detected
- [ ] Daily report generated and distributed

## Troubleshooting | 故障排除

### Problem: Service Health Check Fails

**Symptoms:**

- Health endpoint returns 500 or times out
- Container/pod is not running

**Solution:**

1. Check service logs:
   ```bash
   docker logs [container-name] --tail 100
   # or
   kubectl logs [pod-name] -n [namespace] --tail 100
   ```
2. Check for recent deployments or changes
3. Restart service if needed (see RB-003)
4. Escalate if restart doesn't resolve

### Problem: High Resource Utilization

**Symptoms:**

- CPU/Memory > 90%
- Slow response times

**Solution:**

1. Identify resource-hungry processes:
   ```bash
   top -b -n 1 | head -20
   ```
2. Check for memory leaks or runaway processes
3. Consider scaling up (see RB-011)
4. Review capacity planning

### Problem: Missing or Failed Backup

**Symptoms:**

- Backup file doesn't exist or is very old
- Integrity check fails

**Solution:**

1. Check backup service logs
2. Verify backup storage availability
3. Manually trigger backup:
   ```bash
   ./scripts/ops/manual-backup.sh
   ```
4. Escalate to P2 incident if backup repeatedly fails

## References | 參考資料

- [TOP_LEVEL_OPERATIONAL_WORKFLOW.md](../TOP_LEVEL_OPERATIONAL_WORKFLOW.md) - Section 5: Monitoring & Observability
- [OPERATIONS_MANUAL.md](../OPERATIONS_MANUAL.md) - Section 2: Daily Monitoring
- [Google SRE Book - Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)
- [Service Restart Procedures](./03-service-restart.md) - For unhealthy services

## Change Log | 變更日誌

| Version | Date       | Author                    | Changes         |
| ------- | ---------- | ------------------------- | --------------- |
| 1.0.0   | 2025-11-17 | Platform Engineering Team | Initial release |

---

**Next Review Date**: 2026-02-17  
**Status**: Production Ready

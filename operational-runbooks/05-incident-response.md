# Runbook: Incident Response Guide

# 操作手冊: 事件響應指南

## Metadata | 元數據

- **ID**: RB-005
- **Version**: 1.0.0
- **Last Updated**: 2025-11-17
- **Owner**: SRE Team
- **Frequency**: As-Needed
- **Estimated Time**: Variable (15 min - 24 hours)
- **Risk Level**: High to Critical

## Overview | 概述

This runbook provides comprehensive guidance for responding to production incidents, following Google SRE and ITIL v4 incident management best practices. The goal is to restore service quickly while maintaining clear communication and proper documentation.

本操作手冊提供了處理生產事件的全面指導，遵循 Google SRE 和 ITIL v4 事件管理最佳實踐。目標是快速恢復服務，同時保持清晰的溝通和適當的文檔記錄。

## Prerequisites | 先決條件

- [ ] Access to monitoring and alerting systems
- [ ] Access to production systems and logs
- [ ] Communication channels set up (Slack, PagerDuty)
- [ ] Incident management tool access (Jira, PagerDuty)
- [ ] Authority to make emergency changes

## Incident Severity Levels | 事件嚴重性級別

| Severity | Impact                            | Response Time | Escalation | Examples                                     |
| -------- | --------------------------------- | ------------- | ---------- | -------------------------------------------- |
| **P0**   | Critical - System completely down | Immediate     | CEO/CTO    | Complete outage, data loss, security breach  |
| **P1**   | High - Major degradation          | 15 minutes    | VP Eng     | 50%+ users affected, core functionality down |
| **P2**   | Medium - Partial impact           | 1 hour        | Team Lead  | Single service down, degraded performance    |
| **P3**   | Low - Minor impact                | 4 hours       | On-call    | Non-critical features, isolated issues       |
| **P4**   | Informational                     | Best effort   | None       | Feature requests, minor bugs                 |

## Procedure | 程序

### Phase 1: Detection & Alert | 檢測與告警

#### 1.1 Incident Detection

**Automated Detection:**

- Monitoring system alerts (Prometheus, AlertManager)
- Synthetic monitoring failures
- Error rate spikes
- SLO violations

**Manual Detection:**

- User reports
- Customer support escalation
- Engineering team observation

#### 1.2 Initial Response

**Immediate Actions (< 2 minutes):**

1. Acknowledge the alert/page

   ```bash
   # Via PagerDuty CLI
   pd ack --incident-id [ID]
   ```

2. Join incident response channel

   ```
   Slack: #incidents
   PagerDuty: Auto-created conference bridge
   ```

3. Claim incident ownership
   ```
   "I'm taking this incident - [Your Name]"
   ```

### Phase 2: Response & Triage | 響應與分類

#### 2.1 Assess Severity

**Questions to Answer:**

- How many users are affected?
- Is this impacting revenue/critical functionality?
- Is data at risk?
- Is this a security incident?

**Severity Decision Matrix:**

```
User Impact:
├─ All users + Core functionality → P0
├─ 50%+ users + Major features → P1
├─ < 50% users OR single service → P2
├─ Isolated/minor issues → P3
└─ No user impact → P4
```

#### 2.2 Create Incident Ticket

**Via PagerDuty:**

```bash
pd incident create \
  --title "Production Outage - Backend API" \
  --service "backend-api" \
  --urgency "high" \
  --body "Backend API returning 503 errors"
```

**Via Jira:**

```bash
# Use incident template
jira create --template incident \
  --summary "P1: Backend API Down" \
  --priority "Highest"
```

**Incident Ticket Must Include:**

- Severity level (P0-P4)
- Affected services/systems
- User impact description
- Detection time
- Assigned incident commander

#### 2.3 Assemble Response Team

**P0/P1 Incidents:**

- **Incident Commander (IC)**: Coordinates overall response
- **Tech Lead**: Handles technical investigation
- **Communications Lead**: Manages stakeholder communication
- **Customer Success Lead**: Handles customer impact

**P2/P3 Incidents:**

- On-call engineer (acts as IC + Tech Lead)
- Optional: Subject matter expert

**Team Assembly:**

```bash
# Page additional team members
./scripts/ops/page-team.sh \
  --incident P1-2025-11-17-001 \
  --team backend,sre,security
```

### Phase 3: Investigation & Mitigation | 調查與緩解

#### 3.1 Gather Information

**System State:**

```bash
# Service health
./scripts/ops/check-all-services.sh

# Recent deployments
git log --since="2 hours ago" --oneline

# Recent changes
kubectl describe pod [pod-name] | grep -A 5 "Events:"
```

**Logs Collection:**

```bash
# Application logs
kubectl logs [pod-name] --tail=500 > /tmp/incident-logs-app.txt

# System logs
journalctl -u [service-name] --since "1 hour ago" > /tmp/incident-logs-system.txt

# Error aggregation
grep -i error /var/log/application.log | tail -100
```

**Metrics Analysis:**

```bash
# Check Grafana dashboards
# Key metrics:
# - Request rate
# - Error rate
# - Latency (P95, P99)
# - Resource utilization

# Query Prometheus
curl 'http://localhost:9090/api/v1/query' \
  --data-urlencode 'query=rate(http_requests_total[5m])'
```

**Database Status:**

```bash
# PostgreSQL
psql -c "SELECT * FROM pg_stat_activity WHERE state != 'idle';"
psql -c "SELECT schemaname, tablename, n_live_tup FROM pg_stat_user_tables ORDER BY n_live_tup DESC LIMIT 10;"

# Check for locks
psql -c "SELECT * FROM pg_locks WHERE NOT granted;"
```

#### 3.2 Identify Root Cause

**Common Causes:**

1. **Recent Deployment**: New code introduced bugs
2. **Configuration Change**: Incorrect settings
3. **Resource Exhaustion**: OOM, disk full, CPU spike
4. **External Dependency**: Third-party service down
5. **Database Issues**: Slow queries, connection pool exhausted
6. **Security Incident**: Attack or breach

**Investigation Techniques:**

**5 Whys Method:**

```
Why is the service down?
└─ Because pods are crashlooping
   └─ Why are pods crashlooping?
      └─ Because OOM killer is terminating them
         └─ Why is memory usage so high?
            └─ Because of a memory leak in new code
               └─ Why does new code have a memory leak?
                  └─ ROOT CAUSE: Missing memory cleanup in [function]
```

**Timeline Analysis:**

```bash
# Create timeline of events
./scripts/ops/create-timeline.sh \
  --start "2025-11-17T14:00:00Z" \
  --end "2025-11-17T15:30:00Z"
```

#### 3.3 Apply Mitigation

**Temporary Mitigation Options:**

1. **Rollback to Previous Version:**

   ```bash
   # Kubernetes
   kubectl rollout undo deployment/backend -n production

   # Docker Compose
   docker-compose up -d --force-recreate backend
   ```

2. **Restart Services:**

   ```bash
   # Single service
   kubectl rollout restart deployment/backend -n production

   # Multiple services
   ./scripts/ops/restart-services.sh backend,frontend
   ```

3. **Scale Up Resources:**

   ```bash
   # Horizontal scaling
   kubectl scale deployment/backend --replicas=10 -n production

   # Vertical scaling (requires restart)
   kubectl set resources deployment/backend \
     --requests=cpu=1000m,memory=2Gi \
     --limits=cpu=2000m,memory=4Gi
   ```

4. **Enable Feature Flag (Circuit Breaker):**

   ```bash
   # Disable problematic feature
   ./scripts/ops/toggle-feature.sh \
     --feature new-recommendation-engine \
     --state disabled
   ```

5. **Traffic Routing:**

   ```bash
   # Route traffic to backup region
   ./scripts/ops/failover.sh --from us-east-1 --to us-west-2
   ```

6. **Database Failover:**
   ```bash
   # Promote read replica to primary
   ./scripts/ops/db-failover.sh --promote replica-1
   ```

**Mitigation Decision Flowchart:**

```
Is the issue from recent deployment?
├─ YES → Rollback immediately
└─ NO → Is it a resource issue?
   ├─ YES → Scale up / restart
   └─ NO → Is it a config issue?
      ├─ YES → Revert config
      └─ NO → Is external dependency down?
         ├─ YES → Enable circuit breaker / failover
         └─ NO → Continue investigation
```

### Phase 4: Resolution & Recovery | 解決與恢復

#### 4.1 Verify Mitigation

**Health Checks:**

```bash
# Service health
for svc in backend frontend identity; do
  echo "Checking $svc..."
  curl -f "http://$svc:$(get-port $svc)/health" || echo "FAILED"
done
```

**Metrics Validation:**

```bash
# Error rate should drop
# Latency should return to normal
# Success rate should be > 99%

# Query Prometheus
./scripts/ops/check-metrics.sh --after-mitigation
```

**User Impact Assessment:**

```bash
# Check active user sessions
# Verify critical user journeys
# Run smoke tests
./scripts/ops/smoke-tests.sh --env production
```

#### 4.2 Implement Permanent Fix

**For Code Issues:**

```bash
# Create hotfix branch
git checkout -b hotfix/incident-P1-2025-11-17

# Apply fix
# ... make code changes ...

# Test
npm test
npm run e2e

# Deploy
./scripts/ops/deploy-hotfix.sh --env production
```

**For Configuration Issues:**

```bash
# Update configuration
kubectl edit configmap backend-config -n production

# Restart affected services
kubectl rollout restart deployment/backend -n production
```

**For Infrastructure Issues:**

```bash
# Apply infrastructure changes
cd terraform/production
terraform plan
terraform apply

# Verify
./scripts/ops/verify-infrastructure.sh
```

#### 4.3 Monitor Recovery

**Watch Key Metrics (30 minutes):**

- Error rate: Should be < 0.1%
- Latency: P95 < 200ms, P99 < 500ms
- Success rate: > 99.9%
- Resource utilization: < 80%

**Continuous Monitoring:**

```bash
# Watch metrics in real-time
watch -n 10 './scripts/ops/check-metrics.sh'

# Monitor logs for errors
kubectl logs -f deployment/backend -n production | grep -i error
```

### Phase 5: Post-Incident Activities | 事件後活動

#### 5.1 Update Stakeholders

**Status Page Update:**

```bash
# Update status page (StatusPage.io)
./scripts/ops/update-status.sh \
  --incident resolved \
  --message "Issue has been resolved. All services are operating normally."
```

**Internal Communication:**

```markdown
## Incident Resolution - P1-2025-11-17-001

**Status**: Resolved ✅

**Summary**: Backend API outage from 14:23 to 15:47 UTC due to memory leak in recommendation engine.

**Impact**:

- Duration: 1 hour 24 minutes
- Users affected: ~45% (estimated 50,000 users)
- Services affected: Backend API, Recommendations

**Resolution**:

- Temporary: Rolled back to v2.3.1
- Permanent: Deployed hotfix v2.3.2 with memory leak fix

**Follow-up**:

- Post-incident review scheduled for 2025-11-20 10:00 UTC
- Action items tracked in JIRA-1234
```

#### 5.2 Close Incident

**Closure Checklist:**

- [ ] Service fully restored
- [ ] Permanent fix deployed
- [ ] Monitoring shows normal operation
- [ ] Stakeholders notified
- [ ] Incident ticket updated
- [ ] Documentation completed

**Close Ticket:**

```bash
pd incident resolve --incident-id P1-2025-11-17-001

jira close INCIDENT-1234 \
  --resolution "Fixed" \
  --comment "Service restored and permanent fix deployed"
```

#### 5.3 Schedule Post-Incident Review (PIR)

**Within 72 hours of incident:**

**PIR Agenda:**

1. **Incident Timeline** (10 min)
   - What happened and when?
   - Detection to resolution time?

2. **Root Cause Analysis** (15 min)
   - 5 Whys analysis
   - Contributing factors

3. **What Went Well** (5 min)
   - Positive aspects of response

4. **What Could Be Improved** (15 min)
   - Areas for improvement
   - Process gaps

5. **Action Items** (10 min)
   - Preventive measures
   - Process improvements
   - Technical debt
   - Ownership assignment

**PIR Template:**

```markdown
# Post-Incident Review: P1-2025-11-17-001

## Incident Summary

- **Date**: 2025-11-17
- **Duration**: 1h 24m
- **Severity**: P1
- **Incident Commander**: [Name]

## Timeline

| Time (UTC) | Event                       |
| ---------- | --------------------------- |
| 14:23      | Monitoring alerts triggered |
| 14:25      | On-call acknowledged        |
| 14:30      | Incident declared P1        |
| 14:35      | Team assembled              |
| 14:45      | Root cause identified       |
| 14:50      | Rollback initiated          |
| 15:00      | Service restored            |
| 15:47      | Permanent fix deployed      |

## Root Cause

[5 Whys analysis]

## Impact

- Users affected: 45% (~50,000)
- Revenue impact: $X
- SLA impact: X minutes of downtime

## What Went Well

1. Fast detection (2 minutes)
2. Clear communication
3. Effective rollback

## What Could Be Improved

1. Better memory monitoring
2. Canary deployment would have caught this
3. Faster escalation process

## Action Items

| ID   | Action                    | Owner     | Due Date   | Status |
| ---- | ------------------------- | --------- | ---------- | ------ |
| AI-1 | Implement memory alerts   | SRE       | 2025-11-24 | Open   |
| AI-2 | Enable canary deployments | DevOps    | 2025-12-01 | Open   |
| AI-3 | Update runbooks           | Tech Lead | 2025-11-20 | Open   |
```

## Verification | 驗證

- [ ] Incident detected and acknowledged within target time
- [ ] Appropriate severity assigned
- [ ] Response team assembled (for P0/P1)
- [ ] Root cause identified
- [ ] Mitigation applied successfully
- [ ] Service restored and verified
- [ ] Stakeholders notified
- [ ] Incident documented and closed
- [ ] PIR scheduled

## Communication Templates | 溝通模板

### Initial Notification

```
🚨 INCIDENT: P1 - Backend API Outage

**Status**: Investigating
**Start Time**: 14:23 UTC
**Affected**: Backend API, ~45% of users
**Impact**: Users unable to access recommendations

**Current Actions**:
- Team assembled and investigating
- Recent deployments being reviewed

**Updates**: Every 15 minutes via #incidents

IC: @john-doe
```

### Update Notification

```
📊 UPDATE: P1 - Backend API Outage

**Status**: Mitigation in progress
**Elapsed**: 27 minutes

**Progress**:
✅ Root cause identified: Memory leak in recommendation engine
✅ Rollback initiated
⏳ Waiting for service health confirmation

**Next Update**: 15:00 UTC
```

### Resolution Notification

```
✅ RESOLVED: P1 - Backend API Outage

**Status**: Resolved
**Duration**: 1h 24m
**Resolution**: Rolled back to v2.3.1, deployed hotfix v2.3.2

**Summary**: Memory leak in recommendation engine caused pod crashes. Service fully restored.

**Next Steps**:
- PIR scheduled for 2025-11-20 10:00 UTC
- Monitoring for 24h

**Thank you** to the response team: @john, @jane, @bob
```

## Troubleshooting | 故障排除

### Problem: Can't Determine Severity

**Solution**:

- Default to higher severity (can downgrade later)
- Ask: "If we do nothing, what's the worst case?"
- Consult with IC or team lead

### Problem: Multiple Issues Occurring

**Solution**:

- Create separate incident tickets
- Prioritize by user impact
- Assign different teams if possible
- Keep incidents linked in tracking system

### Problem: Fix Doesn't Resolve Issue

**Solution**:

- Don't panic - reassess the situation
- Review assumptions about root cause
- Gather more data
- Consider rollback to last known good state
- Escalate to senior engineers

### Problem: Communication Breakdown

**Solution**:

- Appoint dedicated Communications Lead
- Use single channel for updates (#incidents)
- Set update cadence (every 15-30 min)
- Use templated messages

## References | 參考資料

- [TOP_LEVEL_OPERATIONAL_WORKFLOW.md](../TOP_LEVEL_OPERATIONAL_WORKFLOW.md) - Section 6: Incident Management
- [Google SRE Book - Managing Incidents](https://sre.google/sre-book/managing-incidents/)
- [ITIL v4 - Incident Management](https://www.axelos.com/certifications/itil-service-management)
- [Rollback Procedures](./08-rollback-procedures.md)
- [Service Restart Procedures](./03-service-restart.md)

## Change Log | 變更日誌

| Version | Date       | Author                    | Changes         |
| ------- | ---------- | ------------------------- | --------------- |
| 1.0.0   | 2025-11-17 | Platform Engineering Team | Initial release |

---

**Next Review Date**: 2025-12-17  
**Status**: Production Ready

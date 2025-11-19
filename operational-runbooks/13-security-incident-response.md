# RB-013: Security Incident Response | 安全事件回應

**Runbook ID**: RB-013  
**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Owner**: Security Team  
**Severity**: P0-P2  
**Tier Alignment**: L3-L5

---

## Overview

Comprehensive procedures for responding to security incidents including intrusion attempts, data breaches, malware, and unauthorized access.

---

## Incident Classification

| Severity        | Description                      | Response Time | Examples                               |
| --------------- | -------------------------------- | ------------- | -------------------------------------- |
| **P0-Critical** | Active breach, data exfiltration | Immediate     | Root access, ransomware                |
| **P1-High**     | Confirmed security compromise    | 15 minutes    | Account takeover, API abuse            |
| **P2-Medium**   | Potential security incident      | 1 hour        | Suspicious activity, failed auth spike |
| **P3-Low**      | Security concern                 | 4 hours       | Scan attempts, policy violation        |

---

## Response Phases

### 1. Detection & Identification (0-15 min)

```bash
# Check security alerts
curl http://localhost:9090/api/v1/alerts | jq '.data.alerts[] | select(.labels.severity=="critical")'

# Review audit logs
kubectl logs deployment/identity-service | grep "security"

# Check for unauthorized access
psql -c "SELECT * FROM audit_log WHERE event_type='unauthorized_access' AND created_at > NOW() - INTERVAL '1 hour';"
```

### 2. Containment (15-60 min)

**Immediate Actions:**

```bash
# Isolate affected service
kubectl scale deployment/<affected-service> --replicas=0

# Block suspicious IPs (if identified)
kubectl apply -f network-policy-block.yaml

# Rotate compromised credentials
# See: 07-security/CRITICAL_SECURITY_GUIDELINES.md

# Enable enhanced logging
kubectl set env deployment/<service> LOG_LEVEL=debug
```

**Network Isolation:**

```yaml
# network-policy-isolate.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: isolate-compromised
spec:
  podSelector:
    matchLabels:
      app: compromised-service
  policyTypes:
    - Ingress
    - Egress
  ingress: [] # Block all incoming
  egress: [] # Block all outgoing
```

### 3. Eradication (1-4 hours)

```bash
# Remove malware/backdoors
# Rebuild from clean images
docker build -t app:clean --no-cache .
kubectl set image deployment/backend-api app=app:clean

# Patch vulnerabilities
pnpm audit fix
npm run security-scan

# Reset all secrets and keys
./scripts/ops/rotate-all-secrets.sh

# Update security policies
kubectl apply -f security-policies/
```

### 4. Recovery (4-24 hours)

```bash
# Restore from clean backup
pg_restore -d production backup-clean.dump

# Gradually restore services
kubectl scale deployment/<service> --replicas=1
# Monitor for 15 minutes
kubectl scale deployment/<service> --replicas=3

# Re-enable external access
kubectl apply -f ingress-production.yaml

# Verify security controls
./scripts/security/verify-controls.sh
```

### 5. Post-Incident (24-72 hours)

- Conduct thorough forensic analysis
- Document timeline and attack vector
- Identify root cause
- Implement preventive measures
- Update security policies
- Conduct team training

---

## Common Security Incidents

### Unauthorized Access Attempt

**Indicators:**

- Multiple failed login attempts
- Login from unusual location
- Access pattern anomaly

**Response:**

```bash
# Check failed logins
kubectl logs deployment/identity-service | grep "auth failed" | tail -50

# Block source IP
iptables -A INPUT -s <malicious-ip> -j DROP

# Force password reset for affected accounts
psql -c "UPDATE users SET force_password_reset=true WHERE id IN (SELECT DISTINCT user_id FROM audit_log WHERE event_type='failed_login' AND created_at > NOW() - INTERVAL '1 hour');"

# Enable MFA requirement
psql -c "UPDATE users SET mfa_required=true;"
```

### API Abuse / DDoS

**Indicators:**

- Abnormal request rate
- High error rate
- Resource exhaustion

**Response:**

```bash
# Enable rate limiting
kubectl apply -f rate-limit-strict.yaml

# Block abusive clients
# Add to Ingress/WAF rules

# Scale up to handle load
kubectl scale deployment/backend-api --replicas=10

# Enable CDN/DDoS protection
# Activate Cloudflare/AWS Shield
```

### Data Breach

**Indicators:**

- Unauthorized data export
- Suspicious database queries
- Large data transfers

**Response:**

```bash
# Immediately revoke all API keys
psql -c "UPDATE api_keys SET revoked=true, revoked_at=NOW();"

# Disconnect database from public access
kubectl delete service postgresql-public

# Export audit trail
pg_dump -t audit_log > audit-export-$(date +%Y%m%d).sql

# Notify affected users (legal/compliance)
# Follow breach notification requirements

# Report to authorities (if required)
# GDPR: 72 hours
# State laws: varies
```

### Malware/Ransomware

**Indicators:**

- Unusual file modifications
- Encrypted files
- Ransom notes
- Unusual process activity

**Response:**

```bash
# IMMEDIATE: Isolate affected systems
kubectl delete deployment <compromised>

# Wipe and rebuild from clean images
# DO NOT pay ransom

# Restore from clean backups
# Verify backup integrity first

# Scan all systems
clamscan -r /

# Rebuild infrastructure
terraform destroy
terraform apply
```

### Credential Compromise

**Indicators:**

- Secret found in public repo
- Key found in logs
- Token leaked

**Response:**

```bash
# IMMEDIATE: Revoke all credentials
# See: 07-security/CRITICAL_SECURITY_GUIDELINES.md

# Rotate all secrets
./scripts/ops/rotate-all-secrets.sh

# Check for unauthorized usage
# Review access logs for compromised credentials

# Remove from Git history
git filter-repo --path secrets/ --invert-paths

# Force push (coordinate with team)
git push --force

# Scan for impact
trufflehog git file://. --only-verified
```

---

## Evidence Collection

### Preserve Logs

```bash
# Export all logs
kubectl logs --all-containers --since=24h --all-namespaces > incident-logs-$(date +%Y%m%d).log

# Export database audit logs
pg_dump -t audit_log > audit-$(date +%Y%m%d).sql

# Export metrics
curl http://localhost:9090/api/v1/query_range?query=up > metrics-$(date +%Y%m%d).json
```

### System Snapshots

```bash
# Kubernetes state
kubectl get all --all-namespaces -o yaml > k8s-state-$(date +%Y%m%d).yaml

# Docker state
docker ps -a > docker-state-$(date +%Y%m%d).txt

# Process list
ps auxww > processes-$(date +%Y%m%d).txt

# Network connections
netstat -tunapl > network-$(date +%Y%m%d).txt
```

---

## Communication Templates

### Internal Alert

```
SECURITY INCIDENT ALERT

Severity: P0 - CRITICAL
Detected: 2025-11-17 14:30 UTC
Type: Unauthorized Access Attempt
Status: CONTAINED

Details:
- Multiple failed login attempts detected from IP 203.0.113.45
- 150+ attempts in 5 minutes targeting admin accounts
- Source blocked, credentials rotated

Actions Taken:
- Source IP blocked
- Enhanced monitoring enabled
- Admin passwords reset
- MFA enforced

Next Steps:
- Continue monitoring
- Post-incident review scheduled
- Security controls review

Contact: security@ai-architect-platform.com
Incident ID: SEC-2025-11-17-001
```

### External Notification (Data Breach)

```
Subject: Security Incident Notification

Dear [Customer Name],

We are writing to inform you of a security incident that may have affected your account.

What Happened:
On [DATE], we detected unauthorized access to our systems that potentially exposed [SCOPE OF DATA].

What Information Was Involved:
- [LIST OF DATA TYPES]

What We Are Doing:
- Contained the incident immediately
- Engaged security experts
- Enhanced security controls
- Notified relevant authorities

What You Should Do:
- Change your password immediately
- Enable multi-factor authentication
- Monitor your accounts for suspicious activity
- Review our updated security recommendations

We take this matter very seriously and sincerely apologize for any concern this may cause.

For questions: security@ai-architect-platform.com

Sincerely,
[Company Name] Security Team
```

---

## Escalation

| Level  | Contact            | When                         |
| ------ | ------------------ | ---------------------------- |
| **L1** | On-call Engineer   | All security events          |
| **L2** | Security Team Lead | P0-P2 incidents              |
| **L3** | CISO               | P0-P1 incidents, data breach |
| **L4** | CEO/Legal          | Data breach, regulatory      |

---

## Post-Incident Review Template

```markdown
# Security Incident Post-Mortem

**Incident ID**: SEC-2025-11-17-001
**Date**: 2025-11-17
**Severity**: P0
**Duration**: 2 hours 15 minutes

## Timeline

| Time  | Event                                   |
| ----- | --------------------------------------- |
| 14:30 | Alert triggered: Multiple failed logins |
| 14:32 | On-call acknowledged                    |
| 14:35 | Incident escalated to P0                |
| 14:40 | Source IP identified and blocked        |
| 15:00 | Credentials rotated                     |
| 16:45 | Incident resolved                       |

## Root Cause

[Detailed analysis of how the incident occurred]

## Impact

- Users affected: 0
- Data exposed: None
- Services disrupted: None
- Financial impact: $0

## What Went Well

- Rapid detection (2 minutes)
- Quick containment (10 minutes)
- No data compromise

## What Went Wrong

- Rate limiting not configured
- MFA not enforced
- Alert delay (2 minutes)

## Action Items

| Item                      | Owner    | Due Date   | Priority |
| ------------------------- | -------- | ---------- | -------- |
| Implement rate limiting   | DevOps   | 2025-11-20 | P0       |
| Enforce MFA for all users | Security | 2025-11-25 | P0       |
| Reduce alert latency      | SRE      | 2025-11-30 | P1       |

## Prevention

- Implement API rate limiting
- Enforce MFA for all accounts
- Enhanced monitoring and alerting
- Regular security training
```

---

## Security Tools & Resources

### Detection Tools

```bash
# SAST scanning
semgrep --config=p/security-audit

# Dependency scanning
pnpm audit
npm audit

# Secret scanning
trufflehog git file://.

# Container scanning
trivy image <image-name>
```

### Monitoring Queries

```promql
# Failed authentication attempts
rate(auth_failures_total[5m]) > 10

# Unusual data export
rate(data_export_bytes[1m]) > 1000000

# Privilege escalation attempts
rate(privilege_escalation_attempts[5m]) > 0
```

---

## Compliance & Reporting

### Required Notifications

- **GDPR**: 72 hours to supervisory authority
- **CCPA**: "Without unreasonable delay"
- **HIPAA**: 60 days (varies by breach size)
- **PCI DSS**: Immediately to card brands

### Documentation Requirements

- Timeline of events
- Scope of data affected
- Actions taken
- Preventive measures
- Evidence preservation

---

## Training & Drills

### Quarterly Security Drills

- Simulated phishing attack
- Incident response table-top
- Credential compromise scenario
- Data breach simulation

### Annual Training

- Security awareness
- Incident response procedures
- GDPR/compliance requirements
- Social engineering prevention

---

## Related Runbooks

- RB-005: Incident Response (General)
- RB-014: Vulnerability Remediation
- RB-015: Access Management
- 07-security/CRITICAL_SECURITY_GUIDELINES.md

---

## Emergency Contacts

- **Security Team**: security@ai-architect-platform.com
- **On-Call**: oncall@ai-architect-platform.com
- **CISO**: ciso@ai-architect-platform.com
- **Legal**: legal@ai-architect-platform.com
- **24/7 Hotline**: +1-XXX-XXX-XXXX

---

_This runbook is CONFIDENTIAL and contains security-sensitive information._  
_For security incidents, contact: security@ai-architect-platform.com_

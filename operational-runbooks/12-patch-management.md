# RB-012: Patch Management | 補丁管理

**Runbook ID**: RB-012  
**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Owner**: Security Team / Operations  
**Tier Alignment**: L3-L5

---

## Overview

Procedures for applying security patches, dependency updates, and system updates safely.

---

## Patch Categories

| Category              | Frequency     | Risk   | Process            |
| --------------------- | ------------- | ------ | ------------------ |
| **Critical Security** | Immediate     | High   | Emergency patch    |
| **High Security**     | Within 7 days | Medium | Standard patch     |
| **Dependencies**      | Monthly       | Low    | Regular update     |
| **OS Patches**        | Monthly       | Medium | Maintenance window |

---

## Security Patch Process

### Step 1: Assess Patch

```bash
# Check CVE severity
npm audit
pnpm audit --json

# Review affected dependencies
npm ls <vulnerable-package>
```

### Step 2: Test Patch

```bash
# Test in development
npm update <package>
npm test

# Build and test
npm run build
npm run test:integration
```

### Step 3: Apply to Production

```bash
# Update package
pnpm update <package>

# Build new image
docker build -t app:patched .

# Deploy with zero downtime
kubectl set image deployment/backend-api app=app:patched

# Monitor rollout
kubectl rollout status deployment/backend-api
```

---

## OS Patch Process

```bash
# Security updates only
apt-get update
apt-get upgrade -y --security

# Reboot if kernel updated
if [ -f /var/run/reboot-required ]; then
  sudo reboot
fi
```

---

## Rollback

```bash
# Rollback deployment
kubectl rollout undo deployment/backend-api

# Rollback dependency
npm install <package>@<previous-version>
```

---

## Patch Schedule

- **Critical**: Immediate (24/7)
- **High**: Within 7 days
- **Medium**: Monthly maintenance window
- **Low**: Quarterly maintenance window

---

## Related: RB-008, RB-009, RB-014

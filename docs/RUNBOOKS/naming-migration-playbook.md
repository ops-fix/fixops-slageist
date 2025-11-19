# Naming Convention Migration Playbook

## Overview

Complete operational playbook for migrating Kubernetes resources to comply with naming conventions.

**Pattern:** `(dev|staging|prod)-<name>-(deploy|svc|ing|cm|secret)-v<semver>`

**Objective:** Achieve 100% naming compliance with <20 minute rollback time.

---

## Phase 1: Discovery

### Concept

Scan all Kubernetes resources to identify naming violations and generate compliance report.

### Implementation

```bash
# Run discovery scan
./scripts/remediation/discovery.sh default reports/naming-discovery.json

# Or use Makefile
make naming-discovery
```

### Expected Output

```json
{
  "metadata": {
    "scan_timestamp": "2025-11-08T12:00:00Z",
    "namespace": "default",
    "pattern": "..."
  },
  "summary": {
    "total_resources": 100,
    "compliant": 85,
    "non_compliant": 15,
    "compliance_rate": 85.00
  },
  "resources": [...]
}
```

### Validation

- ✅ Report generated successfully
- ✅ JSON is valid and parseable
- ✅ All resource types scanned (deployments, services, ingresses, configmaps, secrets)

### Troubleshooting

| Issue               | Solution                                                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| kubectl not found   | Install kubectl: `curl -LO https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl` |
| Namespace not found | Create namespace: `kubectl create namespace <name>`                                                                              |
| Permission denied   | Check RBAC: `kubectl auth can-i get deployments -n <namespace>`                                                                  |

---

## Phase 2: Planning

### Concept

Generate remediation plan with suggested compliant names for each violation.

### Implementation

```bash
./scripts/remediation/plan.sh reports/naming-discovery.json reports/remediation-plan.json

# Or
make naming-plan
```

### Expected Output

```json
{
  "metadata": {
    "plan_timestamp": "2025-11-08T12:05:00Z",
    "discovery_file": "..."
  },
  "actions": [
    {
      "action_id": 0,
      "type": "rename",
      "resource_type": "deployments",
      "namespace": "default",
      "current_name": "myapp",
      "suggested_name": "dev-myapp-deploy-v1.0.0",
      "status": "pending",
      "estimated_duration_seconds": 10
    }
  ],
  "summary": {
    "total_actions": 15,
    "estimated_duration_seconds": 150
  }
}
```

### Validation

- ✅ Plan contains all non-compliant resources
- ✅ Suggested names follow pattern
- ✅ No duplicate suggested names
- ✅ Estimated duration reasonable

### Troubleshooting

| Issue                   | Solution                                |
| ----------------------- | --------------------------------------- |
| Invalid suggested names | Review name suggestion logic in plan.sh |
| Duplicate names         | Manually edit plan to add uniqueness    |

---

## Phase 3: Dry Run

### Concept

Simulate remediation without making changes to verify plan is executable.

### Implementation

```bash
./scripts/remediation/dry-run.sh reports/remediation-plan.json

# Or
make naming-dry-run
```

### Expected Output

```
[DRY-RUN] Action 0:
  Type:      deployments
  Namespace: default
  Current:   myapp
  New:       dev-myapp-deploy-v1.0.0
  ✓ Resource exists
  ✓ Target name available
  ↓ Would get resource spec
  ↓ Would modify metadata.name
  ↓ Would apply new resource
  ↓ Would delete old resource
```

### Validation

- ✅ All resources exist
- ✅ No name conflicts
- ✅ Dry-run completes without errors

### Troubleshooting

| Issue              | Solution                                          |
| ------------------ | ------------------------------------------------- |
| Resource not found | Resource may have been deleted - re-run discovery |
| Target name exists | Manually resolve conflict or adjust plan          |

---

## Phase 4: Staged Rename

### Concept

Execute remediation in batches with automatic backup and pause between batches.

### Implementation

```bash
# Execute with default batch size (5) and pause (2s)
./scripts/remediation/execute-remediation.sh reports/remediation-plan.json

# Custom batch size and pause
./scripts/remediation/execute-remediation.sh reports/remediation-plan.json 10 5

# Or
make naming-execute
```

### Expected Output

```
Executing Action 0:
  Type:      deployments
  Namespace: default
  Current:   myapp
  New:       dev-myapp-deploy-v1.0.0
  ↓ Backed up to: backups/remediation-20251108-120500/default-deployments-myapp.yaml
  ✓ Success

Pausing for 2s after batch...
```

### Validation

- ✅ All actions executed successfully
- ✅ Backups created for all resources
- ✅ New resources exist with correct names
- ✅ Old resources deleted

### Troubleshooting

| Issue                 | Solution                                    |
| --------------------- | ------------------------------------------- |
| Apply failed          | Check YAML syntax and RBAC permissions      |
| Delete failed         | May need to manually delete with `--force`  |
| Backup directory full | Clean old backups or use different location |

---

## Phase 5: Cutover

### Concept

Update dependent resources (services, ingresses) to reference new names.

### Implementation

This is typically automatic if using Kubernetes selectors and labels properly. If manual updates needed:

```bash
# Update service selector
kubectl patch service my-service -n default -p '{"spec":{"selector":{"app":"dev-myapp-deploy-v1.0.0"}}}'

# Update ingress backend
kubectl patch ingress my-ingress -n default --type=json -p='[{"op": "replace", "path": "/spec/rules/0/http/paths/0/backend/service/name", "value":"dev-api-svc-v1.0.0"}]'
```

### Validation

- ✅ Services routing to correct pods
- ✅ Ingresses routing to correct services
- ✅ No traffic disruption

---

## Phase 6: Validation

### Concept

Verify all resources comply with naming conventions post-remediation.

### Implementation

```bash
./scripts/remediation/verify.sh default reports/remediation-plan.json

# Or
make naming-verify
```

### Expected Output

```
Verifying Action 0:
  Type:      deployments
  Old Name:  myapp
  New Name:  dev-myapp-deploy-v1.0.0
  ✓ Old resource removed
  ✓ New resource exists

✓ All verifications passed

Running compliance check...
```

### Validation

- ✅ Compliance rate = 100%
- ✅ Zero non-compliant resources
- ✅ All actions verified

---

## Rollback Procedure

### When to Rollback

- Critical application failure
- Unexpected naming conflicts
- Failed validations

### Rollback Steps

```bash
# List available backups
ls -1d backups/remediation-*

# Rollback using backup directory
./scripts/remediation/rollback.sh backups/remediation-20251108-120500

# Or
make naming-rollback BACKUP_DIR=backups/remediation-20251108-120500
```

### Rollback Time: <20 minutes guaranteed

### Post-Rollback

1. Investigate root cause
2. Fix issues in plan
3. Re-run dry-run
4. Attempt remediation again

---

## Monitoring & SLA Metrics

### View SLA Report

```bash
make naming-report-sla
```

### Metrics

- **NCR** (Naming Compliance Rate): Target ≥95%
- **VFC** (Violation-Free Count): # of compliant resources
- **MFR** (Mean Fix Rate): Fixes per hour
- **ARS** (Auto-Remediation Success): Target ≥90%

### Push to Prometheus

```bash
make naming-report-prometheus | curl --data-binary @- http://localhost:9091/metrics/job/naming_governance
```

---

## Continuous Governance

### Pre-Commit Hook

```bash
# Install pre-commit
pip install pre-commit
pre-commit install

# Manually run
pre-commit run --all-files
```

### CI/CD Integration

Conftest validation runs automatically on all PRs via `.github/workflows/conftest-naming.yaml`.

### Auto-Labeling

```bash
# Label resources by compliance
make naming-auto-label
```

---

## Emergency Contacts

| Team       | Contact            | Escalation       |
| ---------- | ------------------ | ---------------- |
| Platform   | #platform-team     | @platform-oncall |
| Governance | #governance-alerts | @governance-lead |
| SRE        | #ops-critical      | PagerDuty        |

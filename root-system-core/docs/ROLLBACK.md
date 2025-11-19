# Rollback Procedures

This document describes rollback procedures for the AI Governance Platform's automated remediation system.

## Overview

All automated remediations follow a risk-based approach with appropriate rollback mechanisms:

- **Low Risk**: Direct execution with automatic rollback on failure
- **Medium Risk**: Dry-run validation, manual approval required
- **High Risk**: Planning only, full manual review and approval required

## Git-Level Rollback

### Revert a Specific Commit

```bash
# Identify the commit to revert
git log --oneline -n 10

# Revert the commit
git revert <commit-sha>
git push origin main
```

### Revert a PR Merge

```bash
# Revert the merge commit
git revert -m 1 <merge-commit-sha>
git push origin main
```

### Close Auto-Remediation Branch

```bash
# Delete the remediation branch
git branch -D auto/remediation-*
git push origin --delete auto/remediation-*
```

## Dependency Rollback

### Node.js / npm

```bash
# Revert to specific package version
npm install <package>@<previous-version>

# Or restore from package-lock.json backup
git checkout HEAD~1 -- package-lock.json
npm ci

# Verify security state
npm audit
```

### Python / pip

```bash
# Revert to specific package version
pip install <package>==<previous-version>

# Or restore from requirements.txt backup
git checkout HEAD~1 -- requirements.txt
pip install -r requirements.txt

# Regenerate lockfile if using poetry
poetry lock
```

### Go

```bash
# Revert to specific module version
go get <module>@<previous-version>

# Or restore from go.mod backup
git checkout HEAD~1 -- go.mod go.sum
go mod download
```

## Kubernetes Rollback

### Deployment Rollback

```bash
# Check rollout history
kubectl rollout history deployment/<deployment-name> -n <namespace>

# Rollback to previous revision
kubectl rollout undo deployment/<deployment-name> -n <namespace>

# Rollback to specific revision
kubectl rollout undo deployment/<deployment-name> --to-revision=<N> -n <namespace>

# Verify rollback status
kubectl rollout status deployment/<deployment-name> -n <namespace>
```

### Helm Rollback

```bash
# List releases
helm list -n <namespace>

# View release history
helm history <release-name> -n <namespace>

# Rollback to previous release
helm rollback <release-name> -n <namespace>

# Rollback to specific revision
helm rollback <release-name> <revision> -n <namespace>

# Verify rollback
helm status <release-name> -n <namespace>
```

### ConfigMap / Secret Rollback

```bash
# Apply previous version from backup
kubectl apply -f <backup-file>.yaml -n <namespace>

# Or restore from git
git show HEAD~1:<path-to-manifest> | kubectl apply -f - -n <namespace>
```

## File Integrity Rollback

### Using Dual-Hash Verification

```bash
# Restore files based on digest-index.json
python tools/scripts/restore-from-digest.py \
  --digest-file artifacts/digest-index.json \
  --backup-dir .backup/

# Verify integrity after restore
python tools/scripts/compute-dual-hash.py --verify
```

### Selective File Restoration

```bash
# Restore specific files from previous commit
git checkout HEAD~1 -- <file-path>

# Verify hash matches expected
python - <<'PY'
import hashlib
from pathlib import Path

file_path = Path("<file-path>")
sha3 = hashlib.sha3_512()
with open(file_path, 'rb') as f:
    for chunk in iter(lambda: f.read(8192), b''):
        sha3.update(chunk)
print(f"SHA3-512: {sha3.hexdigest()}")
PY

# Commit restoration
git add <file-path>
git commit -m "chore: restore <file-path> from previous version"
git push origin main
```

## Workflow-Specific Rollback

### Enhanced Security Scan Rollback

If a security scan causes issues:

```bash
# Disable the workflow temporarily
gh workflow disable enhanced-security-scan.yml

# Or skip specific jobs
# Edit .github/workflows/enhanced-security-scan.yml
# Set condition: if: false

# Re-enable after fixing
gh workflow enable enhanced-security-scan.yml
```

### Remediation Workflow Rollback

If automated remediation causes problems:

```bash
# 1. Close all open auto-remediation PRs
gh pr list --label auto-remediation | while read -r pr; do
  PR_NUM=$(echo "$pr" | awk '{print $1}')
  gh pr close "$PR_NUM"
done

# 2. Disable the remediation workflow
gh workflow disable enhanced-remediation.yml

# 3. Revert any merged remediation commits
git log --grep="chore(remediation)" --oneline -n 10
# Review and revert as needed

# 4. Re-enable after fixing
gh workflow enable enhanced-remediation.yml
```

## Emergency Procedures

### Complete System Rollback

In case of critical failure:

```bash
# 1. Identify last known good state
git log --oneline -n 20
GOOD_COMMIT="<commit-sha>"

# 2. Create rollback branch
git checkout -b emergency/rollback-$(date +%Y%m%d-%H%M%S)

# 3. Reset to good state (soft reset to preserve changes)
git reset --soft "$GOOD_COMMIT"

# 4. Review changes
git status
git diff --cached

# 5. Commit rollback
git commit -m "emergency: rollback to known good state $GOOD_COMMIT"

# 6. Create PR for review
gh pr create \
  --title "Emergency Rollback to $GOOD_COMMIT" \
  --body "Rolling back to known good state due to critical issue." \
  --label emergency

# 7. After approval, merge
gh pr merge --squash
```

### Disable All Automation

```bash
# Disable all auto-remediation workflows
for workflow in enhanced-remediation.yml remediate.yml auto-fix-pipeline.yml; do
  gh workflow disable "$workflow" 2>/dev/null || true
done

# Verify disabled
gh workflow list
```

## Verification After Rollback

### 1. Run Security Scans

```bash
# Trivy scan
trivy fs . --severity HIGH,CRITICAL

# Semgrep scan
semgrep --config auto .
```

### 2. Verify Dual Hashes

```bash
python tools/scripts/compute-dual-hash.py \
  --repo-root . \
  --output artifacts/digest-index-post-rollback.json

# Compare with known good state
diff artifacts/digest-index-good.json artifacts/digest-index-post-rollback.json
```

### 3. Run Tests

```bash
# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# Full test suite
npm run test
```

### 4. Manual Verification

- Review deployed services in Kubernetes
- Check application logs for errors
- Verify monitoring dashboards
- Test critical user workflows

## Rollback Audit Trail

All rollbacks should be documented:

```bash
# Create rollback record
cat > migration-reports/rollback-$(date +%Y%m%d-%H%M%S).yaml <<EOF
rollback_type: <type>
timestamp: $(date -u +"%Y-%m-%dT%H:%M:%SZ")
operator: $USER
reason: |
  <reason for rollback>
reverted_commits:
  - <commit-sha>
restored_state: <commit-sha>
verification_status: <passed|failed>
artifacts:
  - digest-index-post-rollback.json
  - test-results.json
EOF

# Commit audit record
git add migration-reports/
git commit -m "docs: add rollback audit record"
git push origin main
```

## Prevention

To minimize the need for rollbacks:

1. **Use Dry-Run Mode**: Always test changes in dry-run mode first
2. **Gradual Rollout**: Apply changes to staging before production
3. **Monitor Closely**: Watch metrics during and after deployment
4. **Maintain Backups**: Keep regular backups of critical data
5. **Version Pin**: Pin dependency versions to avoid unexpected updates
6. **Review Logs**: Regularly review decision logs and remediation reports

## Support

For assistance with rollbacks:

1. Check workflow run logs in GitHub Actions
2. Review `artifacts/remediation-report.json`
3. Consult decision logs in `03-ai-governance/rag-decision-support/decision-log.json`
4. Contact platform engineering team

## See Also

- [Enhanced Remediation Workflow](.github/workflows/enhanced-remediation.yml)
- [Dual-Hash Computation](tools/scripts/compute-dual-hash.py)
- [Remediation Engine](03-ai-governance/auto-remediation/remediation-engine.py)

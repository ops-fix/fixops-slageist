# Workflow Configuration Fixes

## Overview
After branch cleanup, the following workflow files need to be updated to remove references to non-existent branches.

## Required Changes

### 1. ci-pipeline.yml
**File:** `.github/workflows/ci-pipeline.yml`

**Current configuration (Line 5):**
```yaml
branches: [ main, develop ]
```

**Recommended fix:**
```yaml
branches: [ main ]
```

**Impact:** This workflow currently triggers on pushes to both `main` and `develop` branches. Since `develop` branch doesn't exist, this could cause confusion or unnecessary triggers.

### 2. security-scan.yml
**File:** `.github/workflows/security-scan.yml`

**Current configuration (Line 5):**
```yaml
branches: [ main, develop ]
```

**Recommended fix:**
```yaml
branches: [ main ]
```

**Impact:** Similar to ci-pipeline.yml, this references a non-existent `develop` branch.

## Implementation Steps

### Option 1: Manual Edit
1. Checkout main branch after merging this PR
2. Edit both files to remove `develop` from branches array
3. Commit and push changes

### Option 2: Automated Fix Script
Run the provided script:
```bash
./scripts/fix-workflow-branches.sh
```

## Testing After Changes

1. **Create a test PR:**
   ```bash
   git checkout -b test-ci-fix
   echo "# Test" >> TEST.md
   git add TEST.md
   git commit -m "Test CI workflows"
   git push origin test-ci-fix
   ```

2. **Verify workflows:**
   - Check that ci-pipeline.yml runs correctly
   - Check that security-scan.yml runs correctly
   - Verify no errors related to missing branches

3. **Clean up test branch:**
   ```bash
   git checkout main
   git branch -D test-ci-fix
   git push origin --delete test-ci-fix
   ```

## Additional Recommendations

### 1. Standardize Branch Strategy
Consider documenting your branch strategy:
- **Production:** `main` branch only
- **Development:** Use feature branches that are deleted after merge
- **Naming convention:** `feature/`, `fix/`, `chore/` prefixes

### 2. Workflow Trigger Best Practices
For most workflows, use:
```yaml
on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]
  workflow_dispatch:  # Allow manual triggers
```

### 3. Branch Protection Rules
Set up branch protection for `main`:
- Require pull request reviews before merging
- Require status checks to pass before merging
- Require branches to be up to date before merging
- Include administrators in these restrictions

## Verification Checklist

After implementing fixes:
- [ ] `ci-pipeline.yml` no longer references `develop`
- [ ] `security-scan.yml` no longer references `develop`
- [ ] All workflows run successfully on PR to `main`
- [ ] No workflow errors in Actions tab
- [ ] Branch protection rules configured
- [ ] Documentation updated

## Notes

- These changes should be made **after** the branch cleanup is complete
- Backup current workflow configurations before making changes
- Monitor the Actions tab for any unexpected behavior after changes
- Consider consolidating similar workflows in the future to reduce complexity

# Branch Cleanup Guide

## Overview

This document provides a comprehensive guide to clean up all branches in the repository except `main`, to resolve CI chaos issues.

## Current Branch Status

As of the last check, the following branches exist in the repository:

### Branches to DELETE:

1. `auto-compliance-fixes`
2. `claude/architect-continue-development-011CUmLVaAuQxH8kRXpEyB8a`
3. `copilot/create-regulatory-agency-proxy`
4. `copilot/delete-all-branches` (this PR branch - delete after merging)
5. `copilot/extract-architect-spark-prototype`
6. `copilot/fix-237707864-1087765734-2e1f3824-0d04-4f88-901e-23468483b49c`
7. `copilot/fix-237707864-1087765734-77b10498-93c1-489b-9acb-7e2a4c114e82`
8. `copilot/fix-237707864-1087765734-f2a41764-154e-4825-ad44-0dc7950bb6ef`
9. `copilot/fix-237707864-1087765734-f96f5240-3053-49eb-a2e7-087872c594e9`

### Branches to KEEP:

- `main` (primary branch)

## Cleanup Methods

### Method 1: Using GitHub Web Interface

1. Go to https://github.com/root-gov-dev/regulatory-agency-proxy/branches
2. Click the delete (trash) icon next to each branch listed above
3. Confirm deletion for each branch

### Method 2: Using Git Command Line

First, merge this PR to `main`, then run the following commands:

```bash
# Checkout main branch
git checkout main
git pull origin main

# Delete branches locally
git branch -D auto-compliance-fixes
git branch -D claude/architect-continue-development-011CUmLVaAuQxH8kRXpEyB8a
git branch -D copilot/create-regulatory-agency-proxy
git branch -D copilot/delete-all-branches
git branch -D copilot/extract-architect-spark-prototype
git branch -D copilot/fix-237707864-1087765734-2e1f3824-0d04-4f88-901e-23468483b49c
git branch -D copilot/fix-237707864-1087765734-77b10498-93c1-489b-9acb-7e2a4c114e82
git branch -D copilot/fix-237707864-1087765734-f2a41764-154e-4825-ad44-0dc7950bb6ef
git branch -D copilot/fix-237707864-1087765734-f96f5240-3053-49eb-a2e7-087872c594e9

# Delete branches from remote
git push origin --delete auto-compliance-fixes
git push origin --delete claude/architect-continue-development-011CUmLVaAuQxH8kRXpEyB8a
git push origin --delete copilot/create-regulatory-agency-proxy
git push origin --delete copilot/delete-all-branches
git push origin --delete copilot/extract-architect-spark-prototype
git push origin --delete copilot/fix-237707864-1087765734-2e1f3824-0d04-4f88-901e-23468483b49c
git push origin --delete copilot/fix-237707864-1087765734-77b10498-93c1-489b-9acb-7e2a4c114e82
git push origin --delete copilot/fix-237707864-1087765734-f2a41764-154e-4825-ad44-0dc7950bb6ef
git push origin --delete copilot/fix-237707864-1087765734-f96f5240-3053-49eb-a2e7-087872c594e9
```

### Method 3: Using the Cleanup Script

A cleanup script has been provided in `scripts/cleanup-branches.sh`. Run it after merging this PR:

```bash
chmod +x scripts/cleanup-branches.sh
./scripts/cleanup-branches.sh
```

## Post-Cleanup Steps

After deleting all branches:

1. **Verify cleanup:**

   ```bash
   git branch -a
   ```

   Should only show `main` branch

2. **Update CI/CD workflows:**
   - Review `.github/workflows/` for any branch-specific configurations
   - Remove or update workflows that reference deleted branches

3. **Clean up local repository:**
   ```bash
   git fetch --prune
   git remote prune origin
   ```

## Next Steps for CI Cleanup

After branch cleanup, address CI issues systematically:

1. Review and consolidate GitHub Actions workflows
2. Check for duplicate or conflicting CI configurations
3. Update workflow triggers to only target `main` branch
4. Test CI pipelines incrementally

## Notes

- This cleanup removes **all** branches except `main`
- Make sure to merge any necessary changes from these branches before deletion
- The `copilot/delete-all-branches` branch (this PR) should be deleted last, after merging
- All branches listed are unprotected and can be safely deleted

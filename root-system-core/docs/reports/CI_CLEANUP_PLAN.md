# CI Cleanup Plan

## Problem Statement
CI系统出现毀滅性混亂，部分混亂來自多個分支的存在。本文檔概述清理計劃。

(The CI system is experiencing destructive chaos, partially caused by the existence of multiple branches. This document outlines the cleanup plan.)

## Phase 1: Branch Cleanup ✓

### Current Situation
- **Total branches:** 10
- **Branches to keep:** 1 (main)
- **Branches to delete:** 9

### Branches Identified for Deletion
1. `auto-compliance-fixes`
2. `claude/architect-continue-development-011CUmLVaAuQxH8kRXpEyB8a`
3. `copilot/create-regulatory-agency-proxy`
4. `copilot/delete-all-branches` (this PR branch)
5. `copilot/extract-architect-spark-prototype`
6. `copilot/fix-237707864-1087765734-2e1f3824-0d04-4f88-901e-23468483b49c`
7. `copilot/fix-237707864-1087765734-77b10498-93c1-489b-9acb-7e2a4c114e82`
8. `copilot/fix-237707864-1087765734-f2a41764-154e-4825-ad44-0dc7950bb6ef`
9. `copilot/fix-237707864-1087765734-f96f5240-3053-49eb-a2e7-087872c594e9`

### Cleanup Resources
- **Guide:** `BRANCH_CLEANUP_GUIDE.md` - Comprehensive cleanup instructions
- **Script:** `scripts/cleanup-branches.sh` - Automated cleanup script

## Phase 2: CI/CD Workflow Analysis

### Current Workflows
Located in `.github/workflows/`:
- `auto-kb-updater.yml`
- `auto-merge-conflict-resolver.yml`
- `auto-pr-governance.yml`
- `auto-workflow-health-monitor.yml`
- `ci-pipeline.yml`
- `deployment.yml`
- `governance.yml`
- `security-scan.yml`
- `supply-chain-security.yml`

### Workflow Branch References
Current workflows reference the following branches:
- `main` - Primary branch (correct)
- `develop` - Branch that doesn't exist (needs cleanup)

### Issues Identified
1. **Non-existent branch references:** Some workflows reference `develop` branch which doesn't exist
2. **Multiple branches:** Having 9 extra branches may cause:
   - Duplicate CI runs
   - Conflicting workflow executions
   - Resource waste
   - Confusion in monitoring and debugging

## Phase 3: CI Configuration Cleanup (After Branch Deletion)

### Step 1: Update Workflow Triggers
Review and update the following workflows to remove `develop` branch references:
- `ci-pipeline.yml` (lines 5, 7)
- `security-scan.yml` (lines 5, 7)

### Step 2: Simplify Branch Strategy
Update workflows to only trigger on:
- `push` to `main` branch
- `pull_request` targeting `main` branch
- `workflow_dispatch` for manual triggers (where appropriate)

### Step 3: Consolidate Workflows
Consider consolidating or simplifying workflows:
1. **Review overlap** between similar workflows
2. **Remove redundant** checks
3. **Optimize dependencies** between jobs

### Step 4: Test CI Pipeline
After cleanup:
1. Create a test PR
2. Verify all workflows run correctly
3. Check for any missing or broken workflows
4. Monitor for any errors

## Phase 4: Ongoing Maintenance

### Branch Protection Rules
Configure branch protection for `main`:
- Require pull request reviews
- Require status checks to pass
- Require branches to be up to date
- No direct pushes to main

### CI Best Practices
1. **Single source of truth:** Keep only `main` branch for production code
2. **Feature branches:** Create temporary feature branches that are deleted after merge
3. **Clear naming:** Use consistent branch naming conventions
4. **Clean up:** Delete merged branches automatically
5. **Monitor:** Regularly review workflow runs and costs

## Execution Order

1. **Immediate:** Merge this PR with branch cleanup documentation and scripts
2. **Next:** Run cleanup script to delete all branches (manual step)
3. **Then:** Update workflow configurations to remove `develop` references
4. **Finally:** Test and validate CI pipeline on clean branch structure

## Success Criteria

- [ ] All unnecessary branches deleted
- [ ] Only `main` branch remains
- [ ] All workflows reference only existing branches
- [ ] CI pipeline runs successfully on PRs
- [ ] No duplicate or conflicting workflow runs
- [ ] Clear branch protection rules in place

## Rollback Plan

If issues arise after cleanup:
1. Branch cleanup is **permanent** - ensure you have backups of any needed code
2. Workflow changes can be reverted via git history
3. Recreate any accidentally deleted branches from their last commit SHA (listed in `BRANCH_CLEANUP_GUIDE.md`)

## Notes

- All identified branches are unprotected and can be safely deleted
- Review any open PRs from these branches before deletion
- Coordinate with team members who might have local checkouts of these branches
- Document any important work from deleted branches in issues or documentation

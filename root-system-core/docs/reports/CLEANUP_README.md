# Repository Cleanup - Complete Guide

## 📋 Overview

This guide provides a complete solution for cleaning up the repository's branch chaos and CI/CD configuration issues.

## 🎯 Quick Start

### For Chinese Speakers (中文使用者)
請查看：**`分支清理指南.md`** - 中文快速參考指南

### For English Speakers
Follow the steps below or refer to **`BRANCH_CLEANUP_GUIDE.md`** for detailed instructions.

## 🚀 Execution Steps

### Step 1: Branch Cleanup (Required)

Choose one method:

#### Method A: Automated Script (Recommended ⭐)
```bash
# After merging this PR to main
git checkout main
git pull origin main
./scripts/cleanup-branches.sh
```

#### Method B: GitHub Web Interface
1. Visit: https://github.com/root-gov-dev/regulatory-agency-proxy/branches
2. Delete branches one by one using the trash icon

#### Method C: Manual Git Commands
See `BRANCH_CLEANUP_GUIDE.md` for complete commands

### Step 2: Workflow Configuration Cleanup (Required)

After branch cleanup, fix workflow files:

```bash
# Run the automated fix script
./scripts/fix-workflow-branches.sh

# Review changes
git diff .github/workflows/

# Commit if satisfied
git add .github/workflows/
git commit -m "Remove develop branch references from workflows"
git push origin main
```

### Step 3: Verification (Required)

```bash
# Verify branches
git branch -a  # Should only show 'main'

# Test CI by creating a test PR
git checkout -b test-ci
echo "# Test" >> TEST.md
git add TEST.md
git commit -m "Test CI"
git push origin test-ci
# Create PR and verify workflows run successfully
```

## 📚 Documentation Structure

### Core Documents
1. **`CLEANUP_README.md`** (This file) - Main entry point
2. **`分支清理指南.md`** - Chinese quick reference
3. **`BRANCH_CLEANUP_GUIDE.md`** - Detailed branch cleanup guide
4. **`CI_CLEANUP_PLAN.md`** - Complete CI cleanup strategy
5. **`WORKFLOW_FIXES.md`** - Specific workflow configuration fixes

### Scripts
1. **`scripts/cleanup-branches.sh`** - Automated branch deletion
2. **`scripts/fix-workflow-branches.sh`** - Automated workflow fixes

## 🔍 Current State Analysis

### Branches (10 total)
- **To Keep:** `main` (1)
- **To Delete:** All others (9)

### Workflow Issues
- **Files affected:** 2 workflow files
- **Issue:** References to non-existent `develop` branch
- **Files:** `ci-pipeline.yml`, `security-scan.yml`

## ✅ Success Criteria

- [ ] All unnecessary branches deleted
- [ ] Only `main` branch remains
- [ ] Workflow files updated (no `develop` references)
- [ ] CI pipeline runs successfully on test PR
- [ ] No workflow errors in GitHub Actions

## 🔧 Troubleshooting

### Issue: Permission denied when running scripts
```bash
chmod +x scripts/cleanup-branches.sh
chmod +x scripts/fix-workflow-branches.sh
```

### Issue: Cannot delete branches
- Ensure you have admin/write access to the repository
- Check if branches are protected in Settings → Branches

### Issue: Workflow fails after changes
1. Check the backup directory created by scripts
2. Restore from backup: `cp .github/workflows-backup-*/* .github/workflows/`
3. Review the changes in `WORKFLOW_FIXES.md`

## 📊 Impact Assessment

### Before Cleanup
- 10 branches (causing confusion)
- Multiple branch references in workflows
- Potential for duplicate CI runs
- Difficult to maintain and monitor

### After Cleanup
- 1 branch (`main` only)
- Clean workflow configurations
- Single source of truth
- Easy to maintain and monitor
- Reduced CI costs and complexity

## 🎓 Best Practices Going Forward

### Branch Strategy
- Keep only `main` branch for production
- Create feature branches for development
- Delete feature branches after merging
- Use consistent naming: `feature/`, `fix/`, `chore/`

### CI/CD
- Trigger workflows on `main` and PRs only
- Use `workflow_dispatch` for manual triggers
- Regular workflow audits
- Monitor workflow costs and performance

### Branch Protection
Configure for `main` branch:
- Require PR reviews
- Require status checks
- Require branches to be up to date
- No direct pushes

## 📞 Support

If you encounter issues:
1. Check the specific documentation files listed above
2. Review troubleshooting section
3. Check GitHub Actions logs for detailed error messages
4. Review backup files if you need to rollback changes

## 🔐 Safety Notes

⚠️ **Important:**
- All branch deletions are **permanent**
- Backup scripts create automatic backups
- Review changes before confirming
- Coordinate with team members
- Ensure all necessary code is merged to `main` first

## 📈 Next Steps After Cleanup

1. **Set up branch protection rules**
2. **Configure automated branch cleanup** (delete merged branches)
3. **Review and consolidate workflows** if needed
4. **Document branching strategy** for team
5. **Monitor CI/CD costs and performance**

---

## Quick Command Reference

```bash
# Branch cleanup
./scripts/cleanup-branches.sh

# Workflow fixes
./scripts/fix-workflow-branches.sh

# Verify state
git branch -a
git --no-pager log --oneline -10

# Test CI
git checkout -b test-ci
echo "test" > TEST.md
git add . && git commit -m "test" && git push origin test-ci
```

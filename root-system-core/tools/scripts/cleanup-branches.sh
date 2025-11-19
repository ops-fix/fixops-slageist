#!/bin/bash

# Branch Cleanup Script
# This script deletes all branches except 'main' to resolve CI chaos
# Run this script AFTER merging the branch cleanup PR to main

set -e

echo "=========================================="
echo "Branch Cleanup Script"
echo "=========================================="
echo ""

# Check if we're on main branch
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [ "$CURRENT_BRANCH" != "main" ]; then
    echo "ERROR: Please switch to main branch before running this script"
    echo "Current branch: $CURRENT_BRANCH"
    echo "Run: git checkout main"
    exit 1
fi

# Update main branch
echo "Updating main branch..."
git pull origin main

echo ""
echo "The following branches will be deleted:"
echo "----------------------------------------"

# Define branches to delete
BRANCHES_TO_DELETE=(
    "auto-compliance-fixes"
    "claude/architect-continue-development-011CUmLVaAuQxH8kRXpEyB8a"
    "copilot/create-regulatory-agency-proxy"
    "copilot/delete-all-branches"
    "copilot/extract-architect-spark-prototype"
    "copilot/fix-237707864-1087765734-2e1f3824-0d04-4f88-901e-23468483b49c"
    "copilot/fix-237707864-1087765734-77b10498-93c1-489b-9acb-7e2a4c114e82"
    "copilot/fix-237707864-1087765734-f2a41764-154e-4825-ad44-0dc7950bb6ef"
    "copilot/fix-237707864-1087765734-f96f5240-3053-49eb-a2e7-087872c594e9"
)

for branch in "${BRANCHES_TO_DELETE[@]}"; do
    echo "  - $branch"
done

echo ""
read -p "Do you want to proceed with deletion? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    echo "Cleanup cancelled."
    exit 0
fi

echo ""
echo "Starting cleanup..."
echo ""

# Delete branches locally and remotely
for branch in "${BRANCHES_TO_DELETE[@]}"; do
    echo "Processing: $branch"
    
    # Delete local branch if it exists
    if git show-ref --verify --quiet "refs/heads/$branch"; then
        echo "  Deleting local branch..."
        git branch -D "$branch" 2>/dev/null || echo "  (local branch doesn't exist or already deleted)"
    else
        echo "  (local branch doesn't exist)"
    fi
    
    # Delete remote branch if it exists
    if git ls-remote --exit-code --heads origin "$branch" >/dev/null 2>&1; then
        echo "  Deleting remote branch..."
        git push origin --delete "$branch" 2>/dev/null || echo "  (failed to delete remote branch)"
    else
        echo "  (remote branch doesn't exist)"
    fi
    
    echo ""
done

# Clean up tracking branches
echo "Cleaning up tracking branches..."
git fetch --prune
git remote prune origin

echo ""
echo "=========================================="
echo "Cleanup Complete!"
echo "=========================================="
echo ""
echo "Remaining branches:"
git branch -a

echo ""
echo "Next steps:"
echo "1. Review GitHub Actions workflows in .github/workflows/"
echo "2. Update any branch-specific CI configurations"
echo "3. Test CI pipelines on main branch"

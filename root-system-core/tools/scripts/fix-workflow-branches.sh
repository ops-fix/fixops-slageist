#!/bin/bash

# Workflow Branch Reference Cleanup Script
# This script removes references to the non-existent 'develop' branch from workflow files

set -e

echo "=========================================="
echo "Workflow Branch Reference Cleanup"
echo "=========================================="
echo ""

# Check if we're in the right directory
if [ ! -d ".github/workflows" ]; then
    echo "ERROR: .github/workflows directory not found"
    echo "Please run this script from the repository root"
    exit 1
fi

# Define files to fix
WORKFLOW_FILES=(
    ".github/workflows/ci-pipeline.yml"
    ".github/workflows/security-scan.yml"
)

echo "This script will update the following workflow files:"
for file in "${WORKFLOW_FILES[@]}"; do
    echo "  - $file"
done
echo ""
echo "Changes to make:"
echo "  Replace: branches: [ main, develop ]"
echo "  With:    branches: [ main ]"
echo ""

read -p "Do you want to proceed? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    echo "Operation cancelled."
    exit 0
fi

echo ""
echo "Creating backups..."

# Create backup directory
BACKUP_DIR=".github/workflows-backup-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR"

# Backup files
for file in "${WORKFLOW_FILES[@]}"; do
    if [ -f "$file" ]; then
        cp "$file" "$BACKUP_DIR/"
        echo "  Backed up: $file"
    fi
done

echo ""
echo "Updating workflow files..."

# Fix ci-pipeline.yml
if [ -f ".github/workflows/ci-pipeline.yml" ]; then
    echo "  Processing ci-pipeline.yml..."
    sed -i 's/branches: \[ main, develop \]/branches: [ main ]/g' .github/workflows/ci-pipeline.yml
    echo "    ✓ Updated branch references"
fi

# Fix security-scan.yml
if [ -f ".github/workflows/security-scan.yml" ]; then
    echo "  Processing security-scan.yml..."
    sed -i 's/branches: \[ main, develop \]/branches: [ main ]/g' .github/workflows/security-scan.yml
    echo "    ✓ Updated branch references"
fi

echo ""
echo "=========================================="
echo "Cleanup Complete!"
echo "=========================================="
echo ""
echo "Backups saved to: $BACKUP_DIR"
echo ""
echo "Changes made:"
git --no-pager diff .github/workflows/

echo ""
echo "Next steps:"
echo "1. Review the changes above"
echo "2. Test the workflows by creating a test PR"
echo "3. If satisfied, commit and push the changes:"
echo "   git add .github/workflows/"
echo "   git commit -m 'Remove develop branch references from workflows'"
echo "   git push origin main"
echo ""
echo "If you need to rollback:"
echo "   cp $BACKUP_DIR/* .github/workflows/"

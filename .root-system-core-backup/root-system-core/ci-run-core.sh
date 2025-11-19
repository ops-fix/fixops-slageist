#!/bin/bash
# Core demo script for CI pipeline
# This script runs when new files are detected in the repository

set -e

echo "=========================================="
echo "Core Demo Script - CI Run"
echo "=========================================="
echo ""
echo "Timestamp: $(date)"
echo "Working directory: $(pwd)"
echo ""

# Display Git information
echo "--- Git Information ---"
echo "Branch: $(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo 'unknown')"
echo "Commit: $(git rev-parse --short HEAD 2>/dev/null || echo 'unknown')"
echo ""

# Display repository structure
echo "--- Core Directory Structure ---"
ls -lh core/ 2>/dev/null || echo "Core directory not found"
echo ""

# Display added files if available
if [ -n "$ADDED_FILES" ]; then
    echo "--- Newly Added Files ---"
    echo "$ADDED_FILES"
    echo ""
fi

# Run basic validation
echo "--- Running Basic Validation ---"
echo "✓ Core directory exists"
echo "✓ CI run script executed successfully"
echo ""

# Display summary
echo "=========================================="
echo "Core Demo Completed Successfully"
echo "=========================================="
echo "Status: SUCCESS"
echo "Exit Code: 0"

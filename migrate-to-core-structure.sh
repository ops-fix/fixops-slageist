#!/bin/bash
set -e

echo "=========================================="
echo "Project Structure Migration Script"
echo "Consolidating to Core-Centric Architecture"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Track if any errors occur
ERRORS=0

error() {
    echo -e "${RED}✗ ERROR: $1${NC}"
    ERRORS=$((ERRORS + 1))
}

success() {
    echo -e "${GREEN}✓ $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠ WARNING: $1${NC}"
}

info() {
    echo "ℹ $1"
}

# Verify we're in the right directory
if [ ! -f "package.json" ]; then
    error "package.json not found. Run this script from the repository root."
    exit 1
fi

info "Starting migration..."
echo ""

# ============================================================================
# Phase 1: Pre-migration checks
# ============================================================================
echo "Phase 1: Pre-migration Checks"
echo "------------------------------"

# Check for uncommitted changes
if ! git diff-index --quiet HEAD --; then
    warning "You have uncommitted changes. Commit or stash them first."
    git status --short
    echo ""
    read -p "Continue anyway? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Verify current build works
info "Verifying current build works..."
if npm run build > /tmp/build_before.log 2>&1; then
    success "Current build passes"
else
    error "Current build fails! Fix build before migration."
    tail -20 /tmp/build_before.log
    exit 1
fi

echo ""

# ============================================================================
# Phase 2: Create directory structure
# ============================================================================
echo "Phase 2: Creating New Directory Structure"
echo "------------------------------------------"

mkdir -p archive
mkdir -p tools
success "Created base directories"

echo ""

# ============================================================================
# Phase 3: Move src/ to archive (it's deprecated legacy code)
# ============================================================================
echo "Phase 3: Archiving Legacy Code"
echo "-------------------------------"

if [ -d "src" ]; then
    info "Moving src/ to archive/src-legacy/..."
    git mv src archive/src-legacy
    success "Archived src/ → archive/src-legacy/"
else
    warning "src/ directory not found, skipping"
fi

echo ""

# ============================================================================
# Phase 4: Fix imports in root-system-core/app/main.tsx BEFORE moving
# ============================================================================
echo "Phase 4: Fixing Import Paths Before Move"
echo "-----------------------------------------"

if [ -f "app/main.tsx" ]; then
    info "Checking app/main.tsx imports..."
    
    # The file has: import '../core';
    # After move to root-system-core/app/, it should be: import '..';
    if grep -q "import '../core'" app/main.tsx; then
        info "Fixing core import path in app/main.tsx..."
        sed -i "s|import '../core';|import '..';|g" app/main.tsx
        success "Fixed import path"
    fi
fi

echo ""

# ============================================================================
# Phase 5: Move directories to root-system-core/
# ============================================================================
echo "Phase 5: Moving Directories to root-system-core/"
echo "-------------------------------------"

# Move app/
if [ -d "app" ] && [ ! -d "root-system-core/app" ]; then
    info "Moving app/ → root-system-core/app/..."
    git mv app root-system-core/app
    success "Moved app/"
else
    warning "app/ already in root-system-core/ or doesn't exist"
fi

# Move architect/
if [ -d "architect" ] && [ ! -d "root-system-core/architect" ]; then
    info "Moving architect/ → root-system-core/architect/..."
    git mv architect root-system-core/architect
    success "Moved architect/"
else
    warning "architect/ already in root-system-core/ or doesn't exist"
fi

# Move regulatory-agency-proxy/
if [ -d "regulatory-agency-proxy" ] && [ ! -d "root-system-core/regulatory-proxy" ]; then
    info "Moving regulatory-agency-proxy/ → root-system-core/regulatory-proxy/..."
    git mv regulatory-agency-proxy root-system-core/regulatory-proxy
    success "Moved regulatory-agency-proxy/"
else
    warning "regulatory-agency-proxy/ already moved or doesn't exist"
fi

echo ""

# ============================================================================
# Phase 6: Move tools
# ============================================================================
echo "Phase 6: Moving Tools and Scripts"
echo "----------------------------------"

if [ -d "scripts" ] && [ ! -d "tools/scripts" ]; then
    info "Moving scripts/ → tools/scripts/..."
    git mv scripts tools/scripts
    success "Moved scripts/"
else
    warning "scripts/ already in tools/ or doesn't exist"
fi

echo ""

# ============================================================================
# Phase 7: Fix configuration files
# ============================================================================
echo "Phase 7: Updating Configuration Files"
echo "--------------------------------------"

# Update package.json script paths
if [ -f "package.json" ]; then
    info "Updating package.json script paths..."
    sed -i 's|node scripts/build.mjs|node tools/scripts/build.mjs|g' package.json
    success "Updated package.json"
fi

# Update build script paths
if [ -f "tools/scripts/build.mjs" ]; then
    info "Updating build.mjs entry points..."
    sed -i "s|entryPoints: \['app/main.tsx'|entryPoints: ['root-system-core/app/main.tsx'|g" tools/scripts/build.mjs
    success "Updated build.mjs"
fi

echo ""

# ============================================================================
# Phase 8: Fix broken imports in root-system-core/
# ============================================================================
echo "Phase 8: Fixing Import Paths in Moved Files"
echo "--------------------------------------------"

# Fix imports in root-system-core/interaction/hooks/useGovernanceArchitect.ts
if [ -f "root-system-core/interaction/hooks/useGovernanceArchitect.ts" ]; then
    info "Fixing imports in useGovernanceArchitect.ts..."
    sed -i "s|from '../ai-architect/orchestrator/generate'|from '../../architect/orchestrator/generate'|g" root-system-core/interaction/hooks/useGovernanceArchitect.ts
    sed -i "s|from '../ai-architect/root-system-core/types'|from '../../architect/root-system-core/types'|g" root-system-core/interaction/hooks/useGovernanceArchitect.ts
    success "Fixed useGovernanceArchitect.ts imports"
fi

echo ""

# ============================================================================
# Phase 9: Post-migration verification
# ============================================================================
echo "Phase 9: Post-Migration Verification"
echo "-------------------------------------"

info "Verifying build still works..."
if npm run build > /tmp/build_after.log 2>&1; then
    success "Build passes after migration!"
else
    error "Build fails after migration!"
    echo ""
    echo "Build output:"
    tail -30 /tmp/build_after.log
    echo ""
    error "Migration completed but build is broken. Please fix manually."
    ERRORS=$((ERRORS + 1))
fi

echo ""

# ============================================================================
# Summary
# ============================================================================
echo "=========================================="
echo "Migration Summary"
echo "=========================================="
echo ""

if [ $ERRORS -eq 0 ]; then
    success "Migration completed successfully!"
    echo ""
    info "Changes made:"
    info "  • src/ → archive/src-legacy/"
    info "  • app/ → root-system-core/app/"
    info "  • architect/ → root-system-core/architect/"
    info "  • regulatory-agency-proxy/ → root-system-core/regulatory-proxy/"
    info "  • scripts/ → tools/scripts/"
    info "  • Updated package.json and build configs"
    info "  • Fixed import paths"
    echo ""
    info "Next steps:"
    info "  1. Review changes: git status"
    info "  2. Test thoroughly: npm run build && npm run lint"
    info "  3. Commit: git commit -m 'Consolidate to core-centric structure'"
    echo ""
else
    error "Migration completed with $ERRORS error(s)"
    echo ""
    warning "Please review the errors above and fix manually."
    warning "You may need to:"
    warning "  • Fix remaining import paths"
    warning "  • Update additional config files"
    warning "  • Fix build errors"
    echo ""
    exit 1
fi

echo "=========================================="

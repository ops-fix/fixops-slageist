#!/bin/bash

# fix-ci-failures.sh
# 本地修復 CI 常見失敗問題
# 使用：./scripts/fix-ci-failures.sh

set -e

echo "🔧 CI Failures Auto-Fix Script"
echo "================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if we're in a git repository
if [ ! -d ".git" ]; then
    print_error "Not in a git repository. Please run this script from the project root."
    exit 1
fi

# Check for uncommitted changes
if ! git diff-index --quiet HEAD --; then
    print_warning "You have uncommitted changes. They will be modified by this script."
    read -p "Continue? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_error "Aborted by user"
        exit 1
    fi
fi

echo ""
echo "🔍 Analyzing and fixing common CI failures..."
echo ""

# 1. Fix ESLint issues
echo "📝 Step 1: Fixing ESLint issues..."
if [ -f "package.json" ] && grep -q "\"lint\"" package.json; then
    if npm run lint -- --fix 2>/dev/null; then
        print_success "ESLint fixes applied"
    else
        print_warning "ESLint fix had some issues (may need manual review)"
    fi
else
    print_warning "No lint script found in package.json"
fi

echo ""

# 2. Fix Prettier formatting
echo "🎨 Step 2: Fixing code formatting with Prettier..."
if command -v npx &> /dev/null; then
    if npx prettier --write . 2>/dev/null; then
        print_success "Prettier formatting applied"
    else
        print_warning "Prettier formatting had some issues"
    fi
else
    print_warning "npx not found, skipping Prettier"
fi

echo ""

# 3. Check and fix package dependencies
echo "📦 Step 3: Checking package dependencies..."
if [ -f "package.json" ]; then
    read -p "Reinstall dependencies? This may take a few minutes. (y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        if npm ci 2>/dev/null; then
            print_success "Dependencies reinstalled successfully"
        else
            print_warning "Dependency installation had issues, trying npm install..."
            if npm install 2>/dev/null; then
                print_success "Dependencies installed with npm install"
            else
                print_error "Failed to install dependencies"
            fi
        fi
    else
        print_warning "Skipped dependency reinstall"
    fi
else
    print_warning "No package.json found"
fi

echo ""

# 4. Check TypeScript errors (don't auto-fix, just report)
echo "📘 Step 4: Checking TypeScript errors..."
if [ -f "tsconfig.json" ]; then
    if npx tsc --noEmit 2>/dev/null; then
        print_success "No TypeScript errors found"
    else
        print_warning "TypeScript errors detected. These need manual review."
        echo "   Run 'npx tsc --noEmit' to see details"
    fi
else
    print_warning "No tsconfig.json found"
fi

echo ""

# 5. Show git status
echo "📊 Summary of changes:"
echo ""
git status --short

echo ""
echo "================================"
echo "🎉 Fix script completed!"
echo ""
echo "Next steps:"
echo "  1. Review the changes: git diff"
echo "  2. Test locally: npm run lint && npm run test && npm run build"
echo "  3. Commit changes: git add . && git commit -m 'fix: resolve CI failures'"
echo "  4. Push to remote: git push"
echo ""
print_success "All automatic fixes have been applied."
print_warning "Please review TypeScript errors manually if any were reported."

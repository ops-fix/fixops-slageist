#!/bin/bash
# Governance Validation Script
# Validates governance framework compliance

# Note: Not using set -e to allow script to continue on errors
# and provide full validation report

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counters
PASSED=0
FAILED=0
WARNINGS=0

echo "=================================="
echo "Governance Framework Validation"
echo "=================================="
echo ""

# Function to print success
success() {
    echo -e "${GREEN}✅ $1${NC}"
    ((PASSED++))
}

# Function to print failure
failure() {
    echo -e "${RED}❌ $1${NC}"
    ((FAILED++))
}

# Function to print warning
warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
    ((WARNINGS++))
}

# Check 1: GOVERNANCE.manifest.json exists and is valid
echo "Checking GOVERNANCE.manifest.json..."
if [ -f "$ROOT_DIR/GOVERNANCE.manifest.json" ]; then
    if jq empty "$ROOT_DIR/GOVERNANCE.manifest.json" 2>/dev/null; then
        success "GOVERNANCE.manifest.json is valid JSON"
        
        # Check required fields
        SPEC_VERSION=$(jq -r '.specVersion // "missing"' "$ROOT_DIR/GOVERNANCE.manifest.json")
        MODULES_INDEX=$(jq -r '.governance.modulesIndex // "missing"' "$ROOT_DIR/GOVERNANCE.manifest.json")
        K8S_VERSION=$(jq -r '.platform.kubernetes.version // "missing"' "$ROOT_DIR/GOVERNANCE.manifest.json")
        
        if [ "$SPEC_VERSION" != "missing" ] && [ "$MODULES_INDEX" != "missing" ] && [ "$K8S_VERSION" != "missing" ]; then
            success "All required fields present in GOVERNANCE.manifest.json"
            echo "  - Spec Version: $SPEC_VERSION"
            echo "  - Modules Index: $MODULES_INDEX"
            echo "  - K8s Version: $K8S_VERSION"
        else
            failure "Missing required fields in GOVERNANCE.manifest.json"
            [ "$SPEC_VERSION" = "missing" ] && echo "  - Missing: specVersion"
            [ "$MODULES_INDEX" = "missing" ] && echo "  - Missing: governance.modulesIndex"
            [ "$K8S_VERSION" = "missing" ] && echo "  - Missing: platform.kubernetes.version"
        fi
    else
        failure "GOVERNANCE.manifest.json is invalid JSON"
    fi
else
    failure "GOVERNANCE.manifest.json not found"
fi
echo ""

# Check 2: .governance/index.yaml exists and is valid
echo "Checking .governance/index.yaml..."
if [ -f "$ROOT_DIR/.governance/index.yaml" ]; then
    if python3 -c "import yaml; yaml.safe_load(open('$ROOT_DIR/.governance/index.yaml'))" 2>/dev/null; then
        success ".governance/index.yaml is valid YAML"
        
        # Check required sections
        if python3 -c "import yaml; data = yaml.safe_load(open('$ROOT_DIR/.governance/index.yaml')); exit(0 if data.get('spec', {}).get('discover') else 1)" 2>/dev/null; then
            success "Discovery section present in .governance/index.yaml"
        else
            warning "Discovery section missing in .governance/index.yaml"
        fi
    else
        failure ".governance/index.yaml is invalid YAML"
    fi
else
    failure ".governance/index.yaml not found"
fi
echo ""

# Check 3: Directory structure
echo "Checking directory structure..."
REQUIRED_DIRS=(
    ".governance"
    "conftest/policies"
    "gatekeeper/templates"
    "templates/impl"
)

for dir in "${REQUIRED_DIRS[@]}"; do
    if [ -d "$ROOT_DIR/$dir" ]; then
        success "Directory exists: $dir"
    else
        failure "Directory missing: $dir"
    fi
done
echo ""

# Check 4: Policy files
echo "Checking policy files..."
if [ -d "$ROOT_DIR/conftest/policies" ]; then
    REGO_COUNT=$(find "$ROOT_DIR/conftest/policies" -name "*.rego" -type f | wc -l)
    if [ "$REGO_COUNT" -gt 0 ]; then
        success "Found $REGO_COUNT Rego policy file(s)"
        find "$ROOT_DIR/conftest/policies" -name "*.rego" -type f | while read -r file; do
            echo "  - $(basename "$file")"
        done
    else
        warning "No Rego policy files found in conftest/policies"
    fi
fi

if [ -d "$ROOT_DIR/gatekeeper/templates" ]; then
    TEMPLATE_COUNT=$(find "$ROOT_DIR/gatekeeper/templates" -name "*.yaml" -type f | wc -l)
    if [ "$TEMPLATE_COUNT" -gt 0 ]; then
        success "Found $TEMPLATE_COUNT Gatekeeper template(s)"
        find "$ROOT_DIR/gatekeeper/templates" -name "*.yaml" -type f | while read -r file; do
            echo "  - $(basename "$file")"
        done
    else
        warning "No Gatekeeper templates found in gatekeeper/templates"
    fi
fi
echo ""

# Check 5: Namespace validation
echo "Checking namespace files..."
if [ -d "$ROOT_DIR/namespaces" ]; then
    NAMESPACE_FILES=$(find "$ROOT_DIR/namespaces" -name "*.yaml" -type f | grep -E "(namespace|00-)" || true)
    
    if [ -n "$NAMESPACE_FILES" ]; then
        while IFS= read -r ns_file; do
            if grep -q "kind: Namespace" "$ns_file" 2>/dev/null; then
                echo "Validating: $(basename "$ns_file")"
                
                # Check for required labels
                if grep -q "namespace.io/lifecycle" "$ns_file"; then
                    success "  Has namespace.io/lifecycle label"
                else
                    warning "  Missing namespace.io/lifecycle label"
                fi
                
                if grep -q "namespace.io/name" "$ns_file"; then
                    success "  Has namespace.io/name label"
                else
                    warning "  Missing namespace.io/name label"
                fi
                
                # Check for recommended annotations
                if grep -q "namespace.io/description" "$ns_file"; then
                    success "  Has namespace.io/description annotation"
                else
                    warning "  Missing namespace.io/description annotation (recommended)"
                fi
            fi
        done <<< "$NAMESPACE_FILES"
    else
        warning "No namespace files found"
    fi
else
    warning "namespaces directory not found"
fi
echo ""

# Check 6: Required workflows
echo "Checking required workflows..."
REQUIRED_WORKFLOWS=(
    "conflict-governance-check.yaml"
    "bootstrap-governance.yaml"
)

for workflow in "${REQUIRED_WORKFLOWS[@]}"; do
    if [ -f "$ROOT_DIR/.github/workflows/$workflow" ]; then
        success "Workflow exists: $workflow"
    else
        failure "Workflow missing: $workflow"
    fi
done
echo ""

# Summary
echo "=================================="
echo "Validation Summary"
echo "=================================="
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo -e "${YELLOW}Warnings: $WARNINGS${NC}"
echo ""

if [ "$FAILED" -gt 0 ]; then
    echo -e "${RED}❌ Validation FAILED${NC}"
    exit 1
else
    echo -e "${GREEN}✅ Validation PASSED${NC}"
    if [ "$WARNINGS" -gt 0 ]; then
        echo -e "${YELLOW}⚠️  $WARNINGS warning(s) found${NC}"
    fi
    exit 0
fi

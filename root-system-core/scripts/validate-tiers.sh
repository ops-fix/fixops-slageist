#!/bin/bash

# Tier Validation Script
# This script validates module structure and tier compliance
# Can be run locally or in CI/CD

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
TIER_LEVEL="${1:-all}"
VALIDATION_MODE="${2:-minimal}"

# Counters
TOTAL_MODULES=0
PASSED_MODULES=0
FAILED_MODULES=0
WARNINGS=0

echo -e "${BLUE}========================================"
echo "Tier Validation Script"
echo -e "========================================${NC}"
echo "Tier Level: $TIER_LEVEL"
echo "Validation Mode: $VALIDATION_MODE"
echo "Root Directory: $ROOT_DIR"
echo ""

# Function to validate module structure
validate_module_structure() {
    local module_path=$1
    local module_name=$2
    local errors=0
    
    echo -e "${BLUE}Validating: $module_path${NC}"
    
    # Check for module.yaml
    if [ ! -f "$module_path/module.yaml" ]; then
        echo -e "${RED}  ✗ Missing module.yaml${NC}"
        ((errors++))
    else
        echo -e "${GREEN}  ✓ module.yaml exists${NC}"
        
        # Validate YAML syntax
        if command -v python3 &> /dev/null; then
            if python3 -c "import yaml; yaml.safe_load(open('$module_path/module.yaml'))" 2>/dev/null; then
                echo -e "${GREEN}  ✓ Valid YAML syntax${NC}"
            else
                echo -e "${RED}  ✗ Invalid YAML syntax${NC}"
                ((errors++))
            fi
        fi
        
        # Check required fields
        if grep -q "apiVersion:" "$module_path/module.yaml"; then
            echo -e "${GREEN}  ✓ Has apiVersion${NC}"
        else
            echo -e "${RED}  ✗ Missing apiVersion${NC}"
            ((errors++))
        fi
        
        if grep -q "kind: Module" "$module_path/module.yaml"; then
            echo -e "${GREEN}  ✓ Has kind: Module${NC}"
        else
            echo -e "${RED}  ✗ Missing kind: Module${NC}"
            ((errors++))
        fi
        
        if grep -q "moduleIdBase:" "$module_path/module.yaml"; then
            echo -e "${GREEN}  ✓ Has moduleIdBase${NC}"
        else
            echo -e "${RED}  ✗ Missing moduleIdBase${NC}"
            ((errors++))
        fi
        
        # Check tier configuration
        for tier_num in {1..5}; do
            if grep -q "moduleId:.*@L${tier_num}" "$module_path/module.yaml"; then
                echo -e "${GREEN}  ✓ Tier L${tier_num} configured${NC}"
            else
                echo -e "${YELLOW}  ⚠ Tier L${tier_num} not found${NC}"
                ((WARNINGS++))
            fi
        done
    fi
    
    # Check for README.md
    if [ ! -f "$module_path/README.md" ]; then
        echo -e "${RED}  ✗ Missing README.md${NC}"
        ((errors++))
    else
        echo -e "${GREEN}  ✓ README.md exists${NC}"
    fi
    
    # Check for tier directories
    for tier in L1 L2 L3 L4 L5; do
        tier_dir="$module_path/${module_name}-${tier}"
        if [ -d "$tier_dir" ]; then
            echo -e "${GREEN}  ✓ Tier directory ${module_name}-${tier} exists${NC}"
        else
            echo -e "${RED}  ✗ Missing tier directory ${module_name}-${tier}${NC}"
            ((errors++))
        fi
    done
    
    return $errors
}

# Function to validate naming convention
validate_naming_convention() {
    local module_path=$1
    local domain=$2
    local module_name=$3
    local errors=0
    
    # Extract moduleIdBase from module.yaml
    if [ -f "$module_path/module.yaml" ]; then
        module_id_base=$(grep "moduleIdBase:" "$module_path/module.yaml" | awk '{print $2}' | tr -d '"')
        expected_id="${domain}.${module_name}"
        
        if [ "$module_id_base" == "$expected_id" ]; then
            echo -e "${GREEN}  ✓ Naming convention correct: $module_id_base${NC}"
        else
            echo -e "${RED}  ✗ Naming convention mismatch. Expected: $expected_id, Got: $module_id_base${NC}"
            ((errors++))
        fi
    fi
    
    return $errors
}

# Main validation loop
cd "$ROOT_DIR"

# Module definitions
declare -A MODULE_DOMAINS
MODULE_DOMAINS=(
    ["01-core"]="core"
    ["02-intelligence"]="intelligence"
    ["03-ai-governance"]="ai-governance"
    ["04-platform"]="platform"
    ["05-applications"]="applications"
    ["06-devops"]="devops"
    ["07-security"]="security"
    ["08-observability"]="observability"
    ["09-integration"]="integration"
    ["10-shared"]="shared"
    ["11-examples"]="examples"
    ["12-documentation"]="documentation"
    ["13-testing"]="testing"
)

# Iterate through all category directories
for category in 01-core 02-intelligence 03-ai-governance 04-platform 05-applications 06-devops 07-security 08-observability 09-integration 10-shared 11-examples 12-documentation 13-testing; do
    if [ ! -d "$category" ]; then
        continue
    fi
    
    domain="${MODULE_DOMAINS[$category]}"
    
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}Category: $category (domain: $domain)${NC}"
    echo -e "${BLUE}========================================${NC}\n"
    
    # Iterate through modules in this category
    for module_path in "$category"/*; do
        if [ ! -d "$module_path" ] || [ "$(basename "$module_path")" == "README.md" ]; then
            continue
        fi
        
        module_name=$(basename "$module_path")
        ((TOTAL_MODULES++))
        
        # Validate module structure
        if validate_module_structure "$module_path" "$module_name"; then
            # Validate naming convention
            if validate_naming_convention "$module_path" "$domain" "$module_name"; then
                echo -e "${GREEN}  ✓ Module validation passed${NC}\n"
                ((PASSED_MODULES++))
            else
                echo -e "${RED}  ✗ Naming validation failed${NC}\n"
                ((FAILED_MODULES++))
            fi
        else
            echo -e "${RED}  ✗ Structure validation failed${NC}\n"
            ((FAILED_MODULES++))
        fi
    done
done

# Print summary
echo -e "\n${BLUE}========================================"
echo "Validation Summary"
echo -e "========================================${NC}"
echo -e "Total Modules:  $TOTAL_MODULES"
echo -e "${GREEN}Passed:         $PASSED_MODULES${NC}"
echo -e "${RED}Failed:         $FAILED_MODULES${NC}"
echo -e "${YELLOW}Warnings:       $WARNINGS${NC}"

# Calculate success rate
if [ $TOTAL_MODULES -gt 0 ]; then
    success_rate=$((PASSED_MODULES * 100 / TOTAL_MODULES))
    echo -e "\nSuccess Rate:   ${success_rate}%"
fi

echo ""

# Exit with appropriate code
if [ $FAILED_MODULES -gt 0 ]; then
    echo -e "${RED}Validation FAILED${NC}"
    exit 1
else
    echo -e "${GREEN}Validation PASSED${NC}"
    exit 0
fi

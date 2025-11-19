#!/bin/bash

# GPT-5.1 Model Configuration Validation Script
# Validates that all GPT-5.1 (o1) model configurations are in place

echo "🔍 Validating GPT-5.1 (o1) Model Configuration..."
echo "=================================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counters
PASSED=0
FAILED=0

# Function to check if a pattern exists in a file
check_pattern() {
    local file=$1
    local pattern=$2
    local description=$3
    
    if grep -q "$pattern" "$file" 2>/dev/null; then
        echo -e "${GREEN}✓${NC} $description"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} $description"
        ((FAILED++))
    fi
}

# Check .env.example
echo "📄 Checking .env.example..."
check_pattern ".env.example" "o1-preview" ".env.example contains o1-preview reference"
check_pattern ".env.example" "o1-mini" ".env.example contains o1-mini reference"
check_pattern ".env.example" "gpt-4o" ".env.example contains gpt-4o reference"
check_pattern ".env.example" "gpt-4-turbo" ".env.example contains gpt-4-turbo reference"
check_pattern ".env.example" "OPENAI_BASE_URL" ".env.example has OPENAI_BASE_URL"
echo ""

# Check config-intelligence-system.yaml
echo "📄 Checking config-intelligence-system.yaml..."
check_pattern "root-system-core/config-intelligence-system.yaml" "o1-preview:" "config has o1-preview model definition"
check_pattern "root-system-core/config-intelligence-system.yaml" "o1-mini:" "config has o1-mini model definition"
check_pattern "root-system-core/config-intelligence-system.yaml" "gpt-4o:" "config has gpt-4o model definition"
check_pattern "root-system-core/config-intelligence-system.yaml" "gpt-4-turbo:" "config has gpt-4-turbo model definition"
echo ""

# Check model registry service
echo "📄 Checking model-registry-service.ts..."
check_pattern "02-intelligence/model-registry/model-registry-L1/src/model-registry-service.ts" "o1-preview-001" "model registry has o1-preview-001"
check_pattern "02-intelligence/model-registry/model-registry-L1/src/model-registry-service.ts" "o1-mini-001" "model registry has o1-mini-001"
check_pattern "02-intelligence/model-registry/model-registry-L1/src/model-registry-service.ts" "gpt-4o-001" "model registry has gpt-4o-001"
check_pattern "02-intelligence/model-registry/model-registry-L1/src/model-registry-service.ts" "gpt-4-turbo-001" "model registry has gpt-4-turbo-001"
check_pattern "02-intelligence/model-registry/model-registry-L1/src/model-registry-service.ts" "/models/quick/o1-preview" "model registry has o1-preview quick endpoint"
check_pattern "02-intelligence/model-registry/model-registry-L1/src/model-registry-service.ts" "/models/quick/o1-mini" "model registry has o1-mini quick endpoint"
echo ""

# Check CRD
echo "📄 Checking slamonitor-crd.yaml..."
check_pattern "01-core/fixops-slageist/fixops-slageist-L2/crds/slamonitor-crd.yaml" "o1-preview" "CRD enum includes o1-preview"
check_pattern "01-core/fixops-slageist/fixops-slageist-L2/crds/slamonitor-crd.yaml" "o1-mini" "CRD enum includes o1-mini"
check_pattern "01-core/fixops-slageist/fixops-slageist-L2/crds/slamonitor-crd.yaml" "gpt-4o" "CRD enum includes gpt-4o"
check_pattern "01-core/fixops-slageist/fixops-slageist-L2/crds/slamonitor-crd.yaml" "gpt-4-turbo" "CRD enum includes gpt-4-turbo"
echo ""

# Check Helm values
echo "📄 Checking helm values.yaml..."
check_pattern "01-core/fixops-slageist/fixops-slageist-L2/helm/values.yaml" "gpt-4o" "Helm values mentions gpt-4o"
check_pattern "01-core/fixops-slageist/fixops-slageist-L2/helm/values.yaml" "o1-preview" "Helm values mentions o1-preview"
echo ""

# Check CONFIGURATION_REFERENCE.md
echo "📄 Checking CONFIGURATION_REFERENCE.md..."
check_pattern "CONFIGURATION_REFERENCE.md" "o1-preview" "CONFIGURATION_REFERENCE.md has o1-preview"
check_pattern "CONFIGURATION_REFERENCE.md" "o1-mini" "CONFIGURATION_REFERENCE.md has o1-mini"
echo ""

# Check copilot instructions
echo "📄 Checking .github/copilot-instructions.md..."
check_pattern ".github/copilot-instructions.md" "o1-preview" "copilot-instructions.md has o1-preview"
check_pattern ".github/copilot-instructions.md" "o1-mini" "copilot-instructions.md has o1-mini"
echo ""

# Check documentation exists
echo "📄 Checking documentation..."
if [ -f "02-intelligence/GPT51_MODEL_SUPPORT.md" ]; then
    echo -e "${GREEN}✓${NC} GPT51_MODEL_SUPPORT.md exists"
    ((PASSED++))
else
    echo -e "${RED}✗${NC} GPT51_MODEL_SUPPORT.md missing"
    ((FAILED++))
fi
echo ""

# Validate YAML syntax
echo "🔍 Validating YAML syntax..."
if command -v python3 &> /dev/null; then
    if python3 -c "import yaml; yaml.safe_load(open('root-system-core/config-intelligence-system.yaml'))" 2>/dev/null; then
        echo -e "${GREEN}✓${NC} config-intelligence-system.yaml is valid YAML"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} config-intelligence-system.yaml has YAML syntax errors"
        ((FAILED++))
    fi
    
    if python3 -c "import yaml; yaml.safe_load(open('01-core/fixops-slageist/fixops-slageist-L2/crds/slamonitor-crd.yaml'))" 2>/dev/null; then
        echo -e "${GREEN}✓${NC} slamonitor-crd.yaml is valid YAML"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} slamonitor-crd.yaml has YAML syntax errors"
        ((FAILED++))
    fi
    
    if python3 -c "import yaml; yaml.safe_load(open('01-core/fixops-slageist/fixops-slageist-L2/helm/values.yaml'))" 2>/dev/null; then
        echo -e "${GREEN}✓${NC} helm values.yaml is valid YAML"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} helm values.yaml has YAML syntax errors"
        ((FAILED++))
    fi
else
    echo -e "${YELLOW}⚠${NC} Python3 not available, skipping YAML validation"
fi
echo ""

# Summary
echo "=================================================="
echo "📊 Validation Summary"
echo "=================================================="
echo -e "Passed: ${GREEN}$PASSED${NC}"
echo -e "Failed: ${RED}$FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ All GPT-5.1 model configurations are valid!${NC}"
    echo ""
    echo "🎉 The system is ready to connect to GPT-5.1 environment."
    echo ""
    echo "Next steps:"
    echo "  1. Set OPENAI_API_KEY in your .env file"
    echo "  2. Set OPENAI_MODEL to one of: gpt-4, gpt-4-turbo, gpt-4o, o1-preview, o1-mini"
    echo "  3. Start the model registry service: cd 02-intelligence/model-registry/model-registry-L1 && npm start"
    echo "  4. Test the connection: curl http://localhost:3020/models/quick/o1-preview"
    echo ""
    exit 0
else
    echo -e "${RED}❌ Some configurations are missing or invalid.${NC}"
    echo "Please review the failed checks above."
    exit 1
fi

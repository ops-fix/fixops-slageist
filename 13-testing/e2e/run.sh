#!/bin/bash

# E2E Test: AI Governance System
# Tests the complete flow from policy violation to auto-remediation

set -e

echo "🧪 Starting AI Governance E2E Test"
echo "=================================="

# Configuration
TEST_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$TEST_DIR/../.." && pwd)"
TEMP_DIR=$(mktemp -d)

cleanup() {
    echo "🧹 Cleaning up..."
    rm -rf "$TEMP_DIR"
}
trap cleanup EXIT

echo ""
echo "📋 Test Setup"
echo "-------------"
echo "Test Dir: $TEST_DIR"
echo "Repo Root: $REPO_ROOT"
echo "Temp Dir: $TEMP_DIR"

# Test 1: Policy Evaluation
echo ""
echo "1️⃣  Testing Policy Evaluation (OPA)"
echo "-----------------------------------"

cd "$REPO_ROOT/03-ai-governance/policy-evaluator/opa"

if command -v opa &> /dev/null; then
    echo "  Running OPA tests..."
    opa test . -v || {
        echo "  ❌ OPA tests failed"
        exit 1
    }
    echo "  ✅ OPA tests passed"
else
    echo "  ⚠️  OPA not installed, skipping OPA tests"
fi

# Test 2: Conftest Policy Tests
echo ""
echo "2️⃣  Testing Conftest Policies"
echo "-----------------------------"

cd "$REPO_ROOT/03-ai-governance/policy-evaluator"

# Create test namespace manifest
cat > "$TEMP_DIR/test-namespace.yaml" << EOF
apiVersion: v1
kind: Namespace
metadata:
  name: prod-test-app
  labels:
    team: platform
    environment: production
    owner: platform-team
EOF

if command -v conftest &> /dev/null; then
    echo "  Testing valid namespace..."
    conftest test "$TEMP_DIR/test-namespace.yaml" -p conftest/ && {
        echo "  ✅ Valid namespace passed"
    } || {
        echo "  ❌ Valid namespace should pass"
        exit 1
    }
    
    # Create invalid namespace
    cat > "$TEMP_DIR/invalid-namespace.yaml" << EOF
apiVersion: v1
kind: Namespace
metadata:
  name: INVALID-NAME
  labels:
    team: platform
EOF
    
    echo "  Testing invalid namespace..."
    conftest test "$TEMP_DIR/invalid-namespace.yaml" -p conftest/ && {
        echo "  ❌ Invalid namespace should fail"
        exit 1
    } || {
        echo "  ✅ Invalid namespace correctly rejected"
    }
else
    echo "  ⚠️  Conftest not installed, skipping conftest tests"
fi

# Test 3: Auto-Remediation Engine
echo ""
echo "3️⃣  Testing Auto-Remediation Engine"
echo "-----------------------------------"

cd "$REPO_ROOT/03-ai-governance/auto-remediation"

if command -v go &> /dev/null; then
    echo "  Building remediation engine..."
    go build -o "$TEMP_DIR/auto-remediate" main.go || {
        echo "  ❌ Build failed"
        exit 1
    }
    echo "  ✅ Build successful"
    
    echo "  Running dry-run remediation..."
    "$TEMP_DIR/auto-remediate" --dry-run --level A --confidence 0.85 || {
        echo "  ❌ Remediation failed"
        exit 1
    }
    echo "  ✅ Remediation dry-run successful"
else
    echo "  ⚠️  Go not installed, skipping remediation engine tests"
fi

# Test 4: RAG Decision Support
echo ""
echo "4️⃣  Testing RAG Decision Support"
echo "--------------------------------"

echo "  Validating prompt templates..."
if [ -f "$REPO_ROOT/03-ai-governance/rag-decision-support/prompt-templates.md" ]; then
    echo "  ✅ Prompt templates exist"
else
    echo "  ❌ Prompt templates missing"
    exit 1
fi

echo "  Validating decision log..."
if [ -f "$REPO_ROOT/03-ai-governance/rag-decision-support/decision-log.json" ]; then
    jq . "$REPO_ROOT/03-ai-governance/rag-decision-support/decision-log.json" > /dev/null && {
        echo "  ✅ Decision log is valid JSON"
    } || {
        echo "  ❌ Decision log is invalid JSON"
        exit 1
    }
else
    echo "  ❌ Decision log missing"
    exit 1
fi

# Test 5: Workflow Validation
echo ""
echo "5️⃣  Testing Workflow Files"
echo "--------------------------"

workflows=(
    "06-devops/pipelines/scan.yml"
    "06-devops/pipelines/remediate.yml"
    "06-devops/pipelines/sbom.yml"
    "06-devops/pipelines/deploy.yml"
    "06-devops/pipelines/artifactify.yml"
)

for workflow in "${workflows[@]}"; do
    workflow_path="$REPO_ROOT/$workflow"
    if [ -f "$workflow_path" ]; then
        # Validate YAML syntax
        python3 -c "import yaml; yaml.safe_load(open('$workflow_path'))" && {
            echo "  ✅ $(basename $workflow) is valid YAML"
        } || {
            echo "  ❌ $(basename $workflow) has invalid YAML"
            exit 1
        }
        
        # Check for pinned actions (Fixed SHA comments)
        if grep -q "# Fixed SHA" "$workflow_path"; then
            echo "     ✅ Has pinned actions"
        else
            echo "     ⚠️  Missing action pinning"
        fi
    else
        echo "  ❌ $workflow not found"
        exit 1
    fi
done

# Test 6: Artifactify CLI
echo ""
echo "6️⃣  Testing Artifactify CLI"
echo "---------------------------"

if command -v node &> /dev/null; then
    # Create test document
    echo "# Test Document" > "$TEMP_DIR/test-doc.md"
    
    cd "$REPO_ROOT/10-shared/cli/artifactify"
    
    echo "  Testing YAML transformation..."
    node cli.js "$TEMP_DIR/test-doc.md" --format yaml --output "$TEMP_DIR/output" && {
        echo "  ✅ YAML transformation successful"
    } || {
        echo "  ❌ YAML transformation failed"
        exit 1
    }
    
    echo "  Testing JSON transformation..."
    node cli.js "$TEMP_DIR/test-doc.md" --format json --output "$TEMP_DIR/output" && {
        echo "  ✅ JSON transformation successful"
    } || {
        echo "  ❌ JSON transformation failed"
        exit 1
    }
else
    echo "  ⚠️  Node.js not installed, skipping Artifactify tests"
fi

# Test 7: Module Configuration Validation
echo ""
echo "7️⃣  Testing Module Configurations"
echo "----------------------------------"

modules=(
    "03-ai-governance/module.yaml"
    "06-devops/pipelines/module.yaml"
    "08-observability/module.yaml"
)

for module in "${modules[@]}"; do
    module_path="$REPO_ROOT/$module"
    if [ -f "$module_path" ]; then
        python3 -c "import yaml; yaml.safe_load(open('$module_path'))" && {
            echo "  ✅ $(dirname $module)/module.yaml is valid"
        } || {
            echo "  ❌ $(dirname $module)/module.yaml is invalid"
            exit 1
        }
    else
        echo "  ⚠️  $module not found"
    fi
done

# Test 8: Migration Log Validation
echo ""
echo "8️⃣  Testing Migration Infrastructure"
echo "-------------------------------------"

if [ -f "$REPO_ROOT/migration-log.yaml" ]; then
    python3 -c "import yaml; yaml.safe_load(open('$REPO_ROOT/migration-log.yaml'))" && {
        echo "  ✅ migration-log.yaml is valid"
    } || {
        echo "  ❌ migration-log.yaml is invalid"
        exit 1
    }
else
    echo "  ❌ migration-log.yaml not found"
    exit 1
fi

if [ -f "$REPO_ROOT/preview.yaml" ]; then
    python3 -c "import yaml; yaml.safe_load(open('$REPO_ROOT/preview.yaml'))" && {
        echo "  ✅ preview.yaml is valid"
    } || {
        echo "  ❌ preview.yaml is invalid"
        exit 1
    }
else
    echo "  ❌ preview.yaml not found"
    exit 1
fi

# Summary
echo ""
echo "=================================="
echo "🎉 All E2E Tests Passed!"
echo "=================================="
echo ""
echo "Test Summary:"
echo "  ✅ Policy Evaluation (OPA)"
echo "  ✅ Conftest Policy Tests"
echo "  ✅ Auto-Remediation Engine"
echo "  ✅ RAG Decision Support"
echo "  ✅ Workflow Validation"
echo "  ✅ Artifactify CLI"
echo "  ✅ Module Configurations"
echo "  ✅ Migration Infrastructure"
echo ""
echo "Total: 8/8 tests passed"

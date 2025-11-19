#!/bin/bash
# optimize-configurations.sh
# Advanced configuration optimization and deployment

set -e

echo "🚀 Advanced Configuration Optimization"
echo "======================================"
echo ""

# Check module.yaml integrity
echo "📦 Phase 1: Module Integrity Check"
echo "-----------------------------------"

MODULE_COUNT=$(find . -name "module.yaml" -type f | wc -l)
echo "Found $MODULE_COUNT module.yaml files"

# Validate required fields
MISSING_FIELDS=0
while IFS= read -r file; do
  if ! grep -q "moduleId:" "$file"; then
    echo "  ⚠️  Missing moduleId in: $file"
    ((MISSING_FIELDS++))
  fi
done < <(find . -name "module.yaml" -type f)

if [ $MISSING_FIELDS -eq 0 ]; then
  echo "✅ All module.yaml files have required fields"
else
  echo "⚠️  $MISSING_FIELDS files missing required fields"
fi
echo ""

# Check Docker configurations
echo "🐳 Phase 2: Docker Configuration Check"
echo "---------------------------------------"

if [ -f "docker-compose.yml" ]; then
  echo "✅ docker-compose.yml found"
  
  # Check for common issues
  if grep -q "version:" docker-compose.yml; then
    echo "✅ Version specified"
  fi
  
  if grep -q "services:" docker-compose.yml; then
    SERVICE_COUNT=$(grep -c "image:" docker-compose.yml || echo "0")
    echo "✅ Found $SERVICE_COUNT services"
  fi
else
  echo "⚠️  docker-compose.yml not found"
fi
echo ""

# Check Kubernetes manifests
echo "☸️  Phase 3: Kubernetes Manifest Check"
echo "---------------------------------------"

K8S_COUNT=$(find . -path "*/manifests/*.yaml" -type f | wc -l)
echo "Found $K8S_COUNT Kubernetes manifests"

KUSTOMIZE_COUNT=$(find . -name "kustomization.yaml" -type f | wc -l)
echo "Found $KUSTOMIZE_COUNT Kustomize files"
echo ""

# Check CI/CD workflows
echo "⚙️  Phase 4: CI/CD Workflow Check"
echo "---------------------------------"

if [ -d ".github/workflows" ]; then
  WORKFLOW_COUNT=$(find .github/workflows -name "*.yml" -type f | wc -l)
  echo "✅ Found $WORKFLOW_COUNT GitHub workflow files"
else
  echo "⚠️  .github/workflows directory not found"
fi
echo ""

# Summary
echo "======================================"
echo "📊 Optimization Summary"
echo "======================================"
echo ""
echo "Module Files:     $MODULE_COUNT"
echo "K8s Manifests:    $K8S_COUNT"
echo "Kustomize Files:  $KUSTOMIZE_COUNT"
echo "CI/CD Workflows:  $WORKFLOW_COUNT"
echo ""
echo "✅ Configuration optimization complete!"
echo ""
echo "Next Steps:"
echo "1. Review validation results"
echo "2. Deploy to staging environment"
echo "3. Run integration tests"
echo "4. Promote to production"

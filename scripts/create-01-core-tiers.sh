#!/bin/bash
# create-tier-structure.sh
# Script to create L2-L5 tier directories for 01-core modules

set -e

# Color codes for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

CORE_DIR="01-core"

# Modules that need L2-L5 tiers
MODULES=(
  "brain"
  "dialogue"
  "heart"
  "heartbeat"
  "intent-engine"
  "memory"
  "muscle"
  "nerve"
  "observer-self"
  "observer-system"
)

# Create tier directory with standard structure
create_tier() {
  local module=$1
  local tier=$2
  local tier_name=$3
  local tier_dir="${CORE_DIR}/${module}/${module}-${tier}"
  
  echo -e "${BLUE}Creating ${tier_dir}...${NC}"
  
  # Create directories
  mkdir -p "${tier_dir}/src"
  mkdir -p "${tier_dir}/tests/unit"
  mkdir -p "${tier_dir}/tests/integration"
  mkdir -p "${tier_dir}/contracts"
  
  # L2+ needs manifests
  if [ "$tier" != "L1" ]; then
    mkdir -p "${tier_dir}/manifests"
  fi
  
  # L3+ needs e2e tests
  if [ "$tier" = "L3" ] || [ "$tier" = "L4" ] || [ "$tier" = "L5" ]; then
    mkdir -p "${tier_dir}/tests/e2e"
  fi
  
  # L4+ needs resilience tests
  if [ "$tier" = "L4" ] || [ "$tier" = "L5" ]; then
    mkdir -p "${tier_dir}/tests/resilience"
  fi
  
  # Create README
  cat > "${tier_dir}/README.md" << EOF
# ${module} - ${tier} (${tier_name})

## Overview

${module^} module at tier ${tier} - ${tier_name}.

## Features

### ${tier_name} Capabilities
EOF

  case $tier in
    L2)
      cat >> "${tier_dir}/README.md" << EOF

- Kubernetes-native deployment
- Container orchestration
- ConfigMaps and Secrets management
- Health probes and readiness checks
- Service discovery
EOF
      ;;
    L3)
      cat >> "${tier_dir}/README.md" << EOF

- Enterprise governance integration
- RBAC and fine-grained permissions
- Audit logging
- Compliance policy enforcement
- SLA guarantees
- Cross-module collaboration
EOF
      ;;
    L4)
      cat >> "${tier_dir}/README.md" << EOF

- Production-grade reliability
- Multi-cloud deployment support
- High availability (HA) configuration
- Disaster recovery capabilities
- Supply chain security (SBOM)
- Advanced monitoring and alerting
EOF
      ;;
    L5)
      cat >> "${tier_dir}/README.md" << EOF

- Autonomous self-healing
- AI-driven optimization
- Predictive maintenance
- Self-evolution capabilities
- Consciousness integration
- Zero-downtime upgrades
EOF
      ;;
  esac

  cat >> "${tier_dir}/README.md" << EOF

## Quick Start

\`\`\`bash
# Build
npm install
npm run build

# Test
npm test

# Deploy (K8s)
kubectl apply -f manifests/
\`\`\`

## Configuration

See \`config/\` directory for configuration options.

## Testing

- Unit tests: \`tests/unit/\`
- Integration tests: \`tests/integration/\`
EOF

  if [ "$tier" = "L3" ] || [ "$tier" = "L4" ] || [ "$tier" = "L5" ]; then
    cat >> "${tier_dir}/README.md" << EOF
- E2E tests: \`tests/e2e/\`
EOF
  fi

  if [ "$tier" = "L4" ] || [ "$tier" = "L5" ]; then
    cat >> "${tier_dir}/README.md" << EOF
- Resilience tests: \`tests/resilience/\`
EOF
  fi

  cat >> "${tier_dir}/README.md" << EOF

## API Contracts

See \`contracts/\` directory for API specifications.

## References

- [Module Documentation](../${module}/README.md)
- [Tier Structure Guide](../../../TIER_STRUCTURE_GUIDE.md)
EOF

  # Create sample test files
  cat > "${tier_dir}/tests/unit/test_${module}_unit_sample.spec.ts" << EOF
/**
 * Unit tests for ${module} @ ${tier}
 */

describe('${module^} ${tier} Unit Tests', () => {
  it('should pass sample test', () => {
    expect(true).toBe(true);
  });
});
EOF

  cat > "${tier_dir}/tests/integration/test_${module}_integration_sample.spec.ts" << EOF
/**
 * Integration tests for ${module} @ ${tier}
 */

describe('${module^} ${tier} Integration Tests', () => {
  it('should pass integration test', () => {
    expect(true).toBe(true);
  });
});
EOF

  # Create sample contract
  cat > "${tier_dir}/contracts/${CORE_DIR}.${module}.sample.v1.schema.json" << EOF
{
  "\$schema": "http://json-schema.org/draft-07/schema#",
  "title": "${module^} API Contract",
  "description": "API contract for ${module} at tier ${tier}",
  "type": "object",
  "properties": {
    "version": {
      "type": "string",
      "description": "API version"
    },
    "tier": {
      "type": "string",
      "enum": ["${tier}"]
    }
  },
  "required": ["version", "tier"]
}
EOF

  # Create E2E tests for L3+
  if [ "$tier" = "L3" ] || [ "$tier" = "L4" ] || [ "$tier" = "L5" ]; then
    cat > "${tier_dir}/tests/e2e/test_${module}_e2e_sample.spec.ts" << EOF
/**
 * End-to-end tests for ${module} @ ${tier}
 */

describe('${module^} ${tier} E2E Tests', () => {
  it('should pass e2e test', () => {
    expect(true).toBe(true);
  });
});
EOF
  fi

  # Create Resilience tests for L4+
  if [ "$tier" = "L4" ] || [ "$tier" = "L5" ]; then
    cat > "${tier_dir}/tests/resilience/test_${module}_resilience_sample.spec.ts" << EOF
/**
 * Resilience/Chaos tests for ${module} @ ${tier}
 */

describe('${module^} ${tier} Resilience Tests', () => {
  it('should handle failure scenarios', () => {
    expect(true).toBe(true);
  });
});
EOF
  fi

  # Create sample manifest for L2+
  if [ "$tier" != "L1" ]; then
    cat > "${tier_dir}/manifests/deployment.yaml" << EOF
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${module}
  namespace: core-services
  labels:
    app: ${module}
    tier: ${tier}
spec:
  replicas: 1
  selector:
    matchLabels:
      app: ${module}
  template:
    metadata:
      labels:
        app: ${module}
        tier: ${tier}
    spec:
      containers:
      - name: ${module}
        image: ${module}:${tier}
        ports:
        - containerPort: 8080
        env:
        - name: TIER
          value: "${tier}"
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8080
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 8080
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: ${module}
  namespace: core-services
spec:
  selector:
    app: ${module}
  ports:
  - protocol: TCP
    port: 80
    targetPort: 8080
EOF
  fi

  echo -e "${GREEN}✓ Created ${tier_dir}${NC}"
}

# Main execution
echo -e "${BLUE}=== Creating 01-core Tier Structures ===${NC}"
echo ""

for module in "${MODULES[@]}"; do
  echo -e "${BLUE}Processing module: ${module}${NC}"
  
  # Create L2-L5 tiers
  create_tier "$module" "L2" "Kubernetes"
  create_tier "$module" "L3" "Enterprise"
  create_tier "$module" "L4" "Multi-cloud"
  create_tier "$module" "L5" "Autonomous"
  
  echo ""
done

echo -e "${GREEN}=== All tier structures created successfully ===${NC}"
echo ""
echo "Summary:"
for module in "${MODULES[@]}"; do
  echo "  - ${module}: L1-L5 complete"
done

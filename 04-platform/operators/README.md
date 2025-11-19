# Platform Operators Module

## Overview
The Operators module contains Kubernetes operators that automate the management of AI governance platform resources using custom resource definitions (CRDs).

## Purpose
- Automate lifecycle management of AI models and governance policies
- Provide declarative APIs for platform resources
- Handle reconciliation and state management
- Integrate with platform runtime and orchestration
- Enforce governance policies at the operator level

## Prerequisites
- Kubernetes cluster (v1.24+)
- Operator SDK or Kubebuilder
- Go 1.21+
- kubectl and kustomize

## Development

### Local Development
```bash
# Install dependencies
go mod download

# Generate CRDs and code
make generate manifests

# Run operator locally
make run

# Build operator binary
make build
```

### Testing
```bash
# Run unit tests
make test

# Run integration tests with envtest
make test-integration

# Run end-to-end tests
make test-e2e
```

## Deployment
```bash
# Install CRDs
make install

# Deploy operator to cluster
make deploy IMG=myregistry/ai-operators:v1.0.0

# Verify deployment
kubectl get deployment -n ai-governance-system
```

## Usage Examples

### Deploy AI Model with Operator
```yaml
apiVersion: operators.ai/v1
kind: AIModel
metadata:
  name: fraud-detection-model
  namespace: production
spec:
  modelRef:
    registry: model-registry
    name: fraud-detection
    version: v2.1.0
  replicas: 3
  resources:
    limits:
      memory: 2Gi
      cpu: 1000m
  governance:
    policyRef: model-deployment-policy
    auditEnabled: true
```

### Apply Governance Policy
```yaml
apiVersion: operators.ai/v1
kind: GovernancePolicy
metadata:
  name: model-deployment-policy
spec:
  rules:
    - name: bias-check
      enforce: true
    - name: provenance-verification
      enforce: true
  notifications:
    slack: "#ai-governance"
```

## Operators Included
- **Model Operator**: Manages AI model deployments and serving
- **Policy Operator**: Enforces governance policies on resources
- **Audit Operator**: Handles compliance auditing and reporting

## Governance Integration
This module integrates with the AI governance framework:
- Uses lifecycle hooks from `01-core/lifecycle`
- Emits events to `01-core/eventing`
- Deploys runtime images from `04-platform/runtime-images`
- Enforces policies from `03-ai-governance/policy-evaluator`

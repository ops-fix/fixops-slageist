# Governance Metadata Module

## Overview
The Governance Metadata module provides a centralized repository for storing, managing, and querying metadata related to AI governance policies, data classifications, and compliance artifacts.

## Purpose
- Store governance policy metadata and definitions
- Manage data classification schemes
- Track compliance requirements and mappings
- Provide searchable governance metadata catalog
- Emit events for governance metadata changes

## Prerequisites
- Kubernetes cluster with persistent storage
- Access to core metadata schemas (`01-core/metadata-schemas`)
- Event bus for publishing governance events
- Database (PostgreSQL or MongoDB) for metadata storage

## Development

### Local Development
```bash
# Install dependencies
npm install

# Run metadata service locally
npm run dev

# Validate metadata schemas
npm run validate
```

### Testing
```bash
# Run unit tests
npm run test:unit

# Run metadata validation tests
npm run test:validation

# Run integration tests
npm run test:integration
```

## Deployment
```bash
# Deploy to development
kubectl apply -f deploy/dev/

# Deploy to production with validation
kubectl apply -f deploy/prod/
```

## Usage Examples

### Register New Governance Policy Metadata
```yaml
apiVersion: governance.ai/v1
kind: PolicyMetadata
metadata:
  name: model-bias-check
spec:
  category: fairness
  severity: high
  applicableTo:
    - ml-models
    - training-data
  complianceStandards:
    - iso42001
    - eu-ai-act
```

### Query Metadata
```bash
# Search for policies by category
curl -X GET http://localhost:8085/api/v1/metadata/policies?category=fairness

# Get compliance mappings
curl -X GET http://localhost:8085/api/v1/metadata/compliance/iso42001
```

## Events Published
- `governance.metadata.created` - New governance metadata registered
- `governance.metadata.updated` - Metadata updated
- `governance.policy.applied` - Policy metadata applied to resource

## Governance Integration
This module integrates with the AI governance framework:
- Stores metadata schemas from `01-core/metadata-schemas`
- Emits events to `01-core/eventing`
- Used by `03-ai-governance/policy-evaluator` for policy evaluation
- Referenced by `12-documentation/governance-maps` for visualization

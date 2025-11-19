# Platform APIs Module

## Overview
The Platform APIs module provides comprehensive RESTful and GraphQL APIs for managing and orchestrating AI governance platform resources.

## Purpose
- Expose platform management capabilities via APIs
- Provide unified interface for resource CRUD operations
- Handle authentication and authorization
- Implement rate limiting and request validation
- Enable platform automation and integration

## Prerequisites
- Node.js 20+ or equivalent runtime
- PostgreSQL or compatible database
- Redis for caching and rate limiting
- Identity provider for authentication
- TLS certificates for HTTPS

## Development

### Local Development
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Generate OpenAPI documentation
npm run docs:generate
```

### Testing
```bash
# Run unit tests
npm run test:unit

# Run API integration tests
npm run test:api

# Run load tests
npm run test:load
```

## Deployment
```bash
# Build for production
npm run build

# Deploy to Kubernetes
kubectl apply -f deploy/

# Verify API health
curl https://platform-api.ai-governance.io/health
```

## API Endpoints

### REST API Examples

#### List Models
```bash
curl -X GET https://api.ai-governance.io/v1/models \
  -H "Authorization: Bearer $TOKEN"
```

#### Deploy Model
```bash
curl -X POST https://api.ai-governance.io/v1/models/deploy \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "modelId": "fraud-detection-v2",
    "environment": "production",
    "replicas": 3
  }'
```

#### Create Governance Policy
```bash
curl -X POST https://api.ai-governance.io/v1/policies \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "bias-detection",
    "rules": ["fairness-check", "demographic-parity"],
    "enforcement": "strict"
  }'
```

### GraphQL API Examples

#### Query Models and Policies
```graphql
query {
  models(environment: "production") {
    id
    name
    version
    status
    governancePolicies {
      name
      status
    }
  }
}
```

#### Mutation: Deploy Model
```graphql
mutation {
  deployModel(input: {
    modelId: "fraud-detection-v2"
    environment: "production"
    config: {
      replicas: 3
      resources: { cpu: "1000m", memory: "2Gi" }
    }
  }) {
    id
    status
    deploymentUrl
  }
}
```

## API Features
- **Authentication**: OAuth2/OIDC via identity module
- **Rate Limiting**: Per-user and per-endpoint limits
- **Versioning**: API version management (v1, v2)
- **Documentation**: Auto-generated OpenAPI/Swagger docs
- **Validation**: Request/response schema validation
- **Caching**: Redis-based response caching

## Rate Limits
- Anonymous: 100 requests/hour
- Authenticated: 10,000 requests/hour
- Premium: 100,000 requests/hour

## Governance Integration
This module integrates with the AI governance framework:
- Authentication via `01-core/identity`
- Emits events to `01-core/eventing`
- Manages operators via `04-platform/operators`
- Queries models from `02-intelligence/model-registry`
- Monitored via `08-observability/tracing`

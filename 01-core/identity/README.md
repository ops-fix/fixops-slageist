# Core Identity Module

## Overview
The Identity module provides centralized authentication, authorization, and identity management capabilities for the AI governance platform.

## Purpose
- Manage user identities and credentials
- Handle authentication flows (OAuth2, OIDC, SAML)
- Enforce authorization policies
- Emit identity-related events for governance

## Prerequisites
- Kubernetes cluster with RBAC enabled
- Secret management system (Vault or equivalent)
- Event bus (Kafka/NATS) for event publishing

## Development

### Local Development
```bash
# Install dependencies
npm install

# Run tests
npm test

# Build
npm run build
```

### Testing
```bash
# Run unit tests
npm run test:unit

# Run integration tests
npm run test:integration
```

## Deployment
```bash
# Deploy to development
kubectl apply -f deploy/dev/

# Deploy to production
kubectl apply -f deploy/prod/
```

## Events Published
- `identity.user.created` - New user registered
- `identity.user.updated` - User profile updated
- `identity.auth.success` - Successful authentication
- `identity.auth.failure` - Failed authentication attempt

## Security
- All credentials stored encrypted
- Audit logs for all identity operations
- Rate limiting on authentication endpoints
- Multi-factor authentication support

## Governance Integration
This module integrates with the AI governance framework:
- Emits events to `01-core/eventing`
- Follows policies from `03-ai-governance/policy-evaluator`
- Monitored via `08-observability`

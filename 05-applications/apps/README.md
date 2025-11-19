# Production Applications Module

## Overview
The Apps module contains production-ready applications and services that deliver AI governance capabilities to end users.

## Purpose
- Provide user-facing applications for governance management
- Deliver mobile and web interfaces
- Integrate frontend and backend components
- Ensure accessibility and compliance
- Support multi-tenant deployments

## Prerequisites
- Kubernetes cluster or serverless platform
- Frontend and backend modules deployed
- Platform APIs accessible
- Identity provider configured
- TLS certificates for HTTPS

## Development

### Local Development
```bash
# Install all dependencies
npm install

# Run all apps in development mode
npm run dev:all

# Run specific app
npm run dev:governance-dashboard
```

### Testing
```bash
# Run unit tests
npm run test:unit

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e

# Run accessibility tests
npm run test:a11y
```

## Deployment
```bash
# Build all applications
npm run build

# Deploy to Kubernetes
kubectl apply -f deploy/production/

# Deploy to serverless
npm run deploy:serverless
```

## Available Applications

### Governance Dashboard
Web-based dashboard for managing AI governance policies and compliance.

```bash
# Access dashboard
https://dashboard.ai-governance.io

# Features:
# - Policy management
# - Compliance reporting
# - Model monitoring
# - Audit logs
```

### Model Management Portal
Application for managing AI models throughout their lifecycle.

```bash
# Access portal
https://models.ai-governance.io

# Features:
# - Model registration
# - Version control
# - Deployment management
# - Performance monitoring
```

### Compliance Reporter
Automated compliance reporting and audit trail application.

```bash
# Access reporter
https://compliance.ai-governance.io

# Features:
# - Automated reports
# - Custom dashboards
# - Export capabilities
# - Alert management
```

## Application Architecture
```
┌─────────────────────────────────────┐
│        Load Balancer (HTTPS)        │
└─────────────────┬───────────────────┘
                  │
      ┌───────────┴───────────┐
      │                       │
┌─────▼─────┐         ┌──────▼──────┐
│  Frontend │         │   Backend   │
│ Components│◄────────┤  Services   │
└───────────┘         └──────┬──────┘
                             │
                    ┌────────┴────────┐
                    │  Platform APIs  │
                    └─────────────────┘
```

## Configuration

### Environment Variables
```bash
# Frontend configuration
VITE_API_URL=https://api.ai-governance.io
VITE_AUTH_DOMAIN=auth.ai-governance.io

# Backend configuration
DATABASE_URL=postgresql://user:pass@db:5432/governance
REDIS_URL=redis://cache:6379
API_BASE_URL=https://api.ai-governance.io
```

### Feature Flags
```yaml
features:
  modelDeployment: true
  complianceReporting: true
  experimentalUI: false
  advancedAnalytics: true
```

## Governance Integration
This module integrates with the AI governance framework:
- Uses `05-applications/frontend` for UI components
- Uses `05-applications/backend` for business logic
- Authenticates via `01-core/identity`
- Calls `04-platform/platform-apis` for operations
- Monitored via `08-observability`

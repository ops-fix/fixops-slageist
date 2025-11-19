# Core Lifecycle Module

## Overview
The Lifecycle module manages the complete lifecycle of platform components, services, and governance policies from creation through retirement.

## Purpose
- Track component lifecycle states (alpha → beta → stable → deprecated → retired)
- Enforce versioning policies (semantic versioning)
- Manage deprecation workflows
- Coordinate upgrade and migration paths
- Emit lifecycle events for governance tracking

## Lifecycle States
1. **Alpha** - Early development, unstable API
2. **Beta** - Feature complete, API may change
3. **Stable** - Production-ready, API stable
4. **Deprecated** - Scheduled for removal, migration path available
5. **Retired** - No longer supported

## Prerequisites
- Event bus configured (see `01-core/eventing`)
- Identity and RBAC (see `01-core/identity`)
- Metadata storage

## Development

### Local Development
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run with hot reload
npm run dev:watch
```

### Testing
```bash
# Run all tests
npm test

# Run lifecycle state machine tests
npm run test:states

# Run integration tests
npm run test:integration
```

## API Examples

### Register Component
```bash
curl -X POST http://localhost:8082/api/v1/components \
  -H "Content-Type: application/json" \
  -d '{
    "name": "my-service",
    "version": "1.0.0",
    "state": "alpha",
    "owner": "team-a"
  }'
```

### Transition State
```bash
curl -X PUT http://localhost:8082/api/v1/components/my-service/state \
  -H "Content-Type: application/json" \
  -d '{"state": "beta"}'
```

## Events Emitted
- `lifecycle.created` - Component registered
- `lifecycle.updated` - Component metadata updated
- `lifecycle.state.changed` - Lifecycle state transition
- `lifecycle.deprecated` - Component marked deprecated
- `lifecycle.deleted` - Component retired

## Versioning Policy
All components must follow [Semantic Versioning 2.0.0](https://semver.org/):
- MAJOR version for incompatible API changes
- MINOR version for backwards-compatible functionality
- PATCH version for backwards-compatible bug fixes

## Governance Integration
- Lifecycle transitions trigger policy evaluations
- Deprecated components generate alerts in `08-observability`
- Auto-remediation can enforce deprecation timelines
- All transitions audited for compliance

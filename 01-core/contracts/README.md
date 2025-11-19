# Core Contracts Module

## Overview
The Contracts module defines and validates API contracts, service interfaces, and integration points across the platform.

## Purpose
- Define API contracts (OpenAPI, AsyncAPI, gRPC, GraphQL)
- Validate API compatibility and breaking changes
- Enable contract-driven development
- Support consumer-driven contract testing
- Generate client SDKs and documentation

## Supported Contract Types
1. **OpenAPI 3.0** - REST API contracts
2. **AsyncAPI 2.0** - Event-driven API contracts
3. **gRPC/Proto3** - RPC service contracts
4. **GraphQL Schema** - GraphQL API contracts

## Prerequisites
- Schema validation tools (spectral, asyncapi-cli)
- Contract testing framework (Pact, Spring Cloud Contract)

## Development

### Local Development
```bash
# Install dependencies
npm install

# Validate all contracts
npm run validate

# Generate client SDKs
npm run generate:clients
```

### Testing
```bash
# Run contract tests
npm run test:contracts

# Check for breaking changes
npm run test:breaking-changes
```

## Contract Examples

### OpenAPI Contract
```yaml
openapi: 3.0.3
info:
  title: Identity Service API
  version: 1.0.0
paths:
  /users:
    get:
      summary: List users
      responses:
        '200':
          description: Success
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/User'
```

### AsyncAPI Contract
```yaml
asyncapi: 2.6.0
info:
  title: Lifecycle Events
  version: 1.0.0
channels:
  lifecycle.created:
    publish:
      message:
        payload:
          type: object
          properties:
            componentId:
              type: string
            state:
              type: string
```

## Contract Validation
```bash
# Validate OpenAPI specs
spectral lint contracts/openapi/*.yaml

# Validate AsyncAPI specs
asyncapi validate contracts/asyncapi/*.yaml

# Check for breaking changes
npm run breaking-change-check
```

## Governance Integration
- Contract changes require approval from `03-ai-governance/policy-evaluator`
- Breaking changes trigger alerts and require migration plan
- All contracts versioned with `01-core/lifecycle`
- Contract tests run in `13-testing/contract-tests`
- Documentation auto-generated to `12-documentation/docs-site`

# Core Eventing Module

## Overview
The Eventing module provides the event-driven architecture foundation for the AI governance platform, enabling reactive and event-sourced workflows.

## Purpose
- Publish and subscribe to platform events
- Enforce event schema validation
- Route events to appropriate consumers
- Maintain event audit trail
- Support event replay and time-travel debugging

## Event Types
The following event types are defined in `01-core/metadata-schemas`:
- `commitevent` - Git commit events
- `workflowrunevent` - CI/CD workflow execution events
- `scanresultevent` - Security/compliance scan results
- `artifactpublished_event` - Artifact publication events
- `policyviolation_event` - Policy violation detected
- `remediation_event` - Auto-remediation actions

## Prerequisites
- Event bus (Kafka, NATS, or Pulsar)
- Schema registry
- Event storage (for replay capabilities)

## Development

### Local Development
```bash
# Start local event bus (using Docker Compose)
docker-compose up -d kafka schema-registry

# Install dependencies
npm install

# Run in development mode
npm run dev
```

### Testing
```bash
# Run tests with event mocks
npm test

# Test event publishing
npm run test:publish

# Test event consumption
npm run test:consume
```

## Event Schema
All events must conform to CloudEvents 1.0 specification:
```json
{
  "specversion": "1.0",
  "type": "com.governance.policy.violation",
  "source": "/policy-evaluator",
  "id": "uuid",
  "time": "2025-11-06T21:00:00Z",
  "datacontenttype": "application/json",
  "data": {}
}
```

## Deployment
```bash
# Deploy event infrastructure
kubectl apply -f deploy/kafka/
kubectl apply -f deploy/schema-registry/

# Deploy event router
kubectl apply -f deploy/event-router/
```

## Governance Integration
- All events are audited and retained per governance policies
- Event schemas validated against `01-core/metadata-schemas`
- Events trigger actions in `03-ai-governance/auto-remediation`
- Monitored via `08-observability/telemetry`

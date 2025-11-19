# 👁️ Observer-System - System-Wide Observation Layer - L1

**Unified monitoring and observation for all 01-core modules**

## Overview

The System Observer Engine provides system-wide monitoring, event aggregation, and health tracking across all 01-core modules. It serves as the central observation layer, correlating cross-module status and providing a unified view of system health.

## Features

- **System-Wide Health Monitoring**
  - Monitors 10 core modules continuously
  - Automatic health polling every 30 seconds
  - Unified health status aggregation
  - Health percentage calculations

- **Event Aggregation**
  - Centralized event collection
  - Event correlation across modules
  - Severity-based filtering
  - Event history tracking (200 events)

- **Alert Management**
  - Automatic alert generation
  - Severity levels: warning, error, critical
  - Alert acknowledgment
  - Alert resolution tracking

- **Module Registry**
  - Auto-discovery of known modules
  - Status tracking per module
  - Module metrics storage
  - Uptime monitoring

## Quick Start

### Installation

```bash
cd 01-core/observer-system/observer-system-L1
npm install
```

### Configuration

Environment variables:

```bash
# Service Configuration
OBSERVER_SYSTEM_PORT=3032

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
```

### Run

```bash
# Production
npm start

# Development (with auto-reload)
npm run dev

# Health check
npm run health
```

### Docker

```bash
# Build
docker build -t ops-core/observer-system:L1 .

# Run
docker run -p 3032:3032 \
  -e REDIS_HOST=redis \
  ops-core/observer-system:L1
```

## API Reference

### Health Check

```bash
GET /health
```

Response:

```json
{
  "status": "healthy",
  "service": "observer-system",
  "tier": "L1",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "stats": {
    "totalObservations": 456,
    "eventsProcessed": 234,
    "alertsGenerated": 12,
    "healthChecks": 120,
    "modulesMonitored": 10,
    "recentEvents": 50,
    "activeAlerts": 2
  },
  "systemHealth": {
    "overallStatus": "healthy",
    "healthyModules": 9,
    "degradedModules": 1,
    "unhealthyModules": 0,
    "unknownModules": 0,
    "healthPercentage": 90,
    "criticalIssues": 0
  },
  "redis": "connected"
}
```

### Update Module Status

```bash
POST /module/status
Content-Type: application/json

{
  "moduleId": "brain",
  "name": "Brain Controller",
  "status": "healthy",
  "metrics": {
    "decisionsProcessed": 45,
    "averageConfidence": 0.85
  },
  "uptime": 36000
}
```

Status values: `healthy`, `degraded`, `unhealthy`, `unknown`

### Record System Event

```bash
POST /event
Content-Type: application/json

{
  "source": "brain",
  "type": "decision_made",
  "severity": "info",
  "message": "Decision made with high confidence",
  "data": {
    "confidence": 0.92
  }
}
```

Severity values: `info`, `warning`, `error`, `critical`

### Get System Overview

```bash
GET /overview
```

Response:

```json
{
  "success": true,
  "overview": {
    "timestamp": "2024-01-01T00:00:00.000Z",
    "health": { ... },
    "modules": [ ... ],
    "recentEvents": [ ... ],
    "activeAlerts": [ ... ],
    "stats": { ... }
  }
}
```

### Get All Modules

```bash
GET /modules
```

### Get Module Details

```bash
GET /module/:moduleId
```

Returns module status, recent events, and active alerts for that module.

### Get Events

```bash
GET /events?severity=error&source=brain&limit=20
```

Query parameters:

- `severity`: Filter by severity level
- `source`: Filter by module ID
- `limit`: Maximum number of events (default: 50)

### Get Alerts

```bash
GET /alerts?acknowledged=false
```

Query parameters:

- `acknowledged`: Filter by acknowledgment status (true/false)

### Acknowledge Alert

```bash
POST /alert/:alertId/acknowledge
```

### Resolve Alert

```bash
POST /alert/:alertId/resolve
```

## Monitored Modules

The Observer System monitors the following core modules:

| Module          | Port | Purpose                |
| --------------- | ---- | ---------------------- |
| brain           | 3015 | AI decision engine     |
| heart           | 3018 | Resource orchestration |
| heartbeat       | 3020 | System heartbeat       |
| muscle          | 3022 | Task execution         |
| nerve           | 3024 | Event reactions        |
| memory          | 3026 | Decision history       |
| intent-engine   | 3028 | Intent recognition     |
| observer-self   | 3030 | Meta-cognition         |
| identity        | 3001 | Authentication         |
| fixops-slageist | 3010 | SLA consciousness      |

## Health Calculation

### Overall System Status

- **healthy**: All modules healthy, no critical issues
- **degraded**: One or more degraded modules
- **unhealthy**: One or more unhealthy modules or critical issues
- **unknown**: More than half of modules have unknown status

### Health Percentage

```
healthPercentage = (healthyModules / totalModules) * 100
```

## Alert Generation

Alerts are automatically generated when:

- A module reports `unhealthy` status (severity: error)
- A module reports `degraded` status (severity: warning)
- An event with `error` or `critical` severity is recorded
- A module health check fails repeatedly

## Event Processing

### Event Storage

- Maximum 200 events in memory
- Events stored in Redis for 1 hour
- Oldest events automatically removed when limit reached

### Event Correlation

Events from the same source are grouped and correlated for pattern detection.

## Background Tasks

### Health Polling (Every 30 seconds)

- Polls each module's `/health` endpoint
- Updates module status
- Generates alerts for unhealthy modules
- Tracks health check statistics

### Redis Event Subscription

- Subscribes to `system:events` channel
- Auto-generates alerts for severe events
- Publishes alerts to `system:alerts` channel

## Integration

### With Heartbeat

- Reports system-wide health
- Provides module status aggregation

### With Observer-Self

- Monitors Observer-Self meta-cognition
- Tracks cognitive health

### With All Modules

- Polls health endpoints
- Collects status updates
- Aggregates metrics

## Monitoring

### Metrics Tracked

- Total observations
- Events processed
- Alerts generated
- Health checks performed
- Modules monitored
- Recent events count
- Active alerts count

### Logging

All operations include emoji prefixes:

- 👁️ Module status updates
- 📋 Event recording
- 🚨 Alert generation
- ✅ Alert acknowledgment/resolution
- ⚠️ Warnings
- ❌ Errors

## Testing

```bash
# Run tests
npm test

# Type check
npm run type-check

# Lint
npm run lint
```

### Test System Observation

```bash
# Update module status
curl -X POST http://localhost:3032/module/status \
  -H "Content-Type: application/json" \
  -d '{"moduleId":"brain","status":"healthy","name":"Brain"}'

# Record event
curl -X POST http://localhost:3032/event \
  -H "Content-Type: application/json" \
  -d '{"source":"brain","type":"test","severity":"info","message":"Test event"}'

# Get overview
curl http://localhost:3032/overview

# Get module details
curl http://localhost:3032/module/brain
```

## Tier Progression

### L1 (Current)

- In-memory storage
- Local health polling
- Basic event aggregation
- Simple alerting

### L2 (Kubernetes)

- Distributed observation
- Pod-level monitoring
- Enhanced event correlation
- Cluster-wide health

### L3 (Enterprise)

- Advanced analytics
- ML-based anomaly detection
- Compliance tracking
- Governance integration

### L4 (Multi-cloud)

- Global system observation
- Cross-cloud health monitoring
- Distributed alerting
- Unified dashboards

### L5 (Autonomous)

- Self-healing observation
- Predictive monitoring
- Autonomous alert management
- Emergent system awareness

## Troubleshooting

### Module Shows Unknown Status

- Check if module is running
- Verify module port configuration
- Review health endpoint availability

### High Alert Volume

- Check module health
- Review event severity thresholds
- Analyze system load

### Missing Events

- Verify Redis connection
- Check event publication
- Review module integration

## Security

- Module authentication (TODO)
- Alert access control (TODO)
- Event validation
- Status update authorization (TODO)

## License

Apache-2.0

## Support

- GitHub Issues: [ops-core-root-system](https://github.com/root-gov-dev/ops-core-root-system)
- Team: observability-team@ops-core.io

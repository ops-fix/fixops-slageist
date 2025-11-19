# 🧠⚡ Nerve - Fast Event Response Engine

**Core nervous system for rapid event processing and reflex actions**

## Overview

The Nerve Engine is the reactive nervous system of the 01-core life system, responsible for fast event processing and automated reflex responses. It operates on a four-tier reaction model based on response time requirements.

## Features

- **Four-Tier Reaction Model**
  - 🔥 **Instant** (< 100ms): Immediate reflexes like circuit breakers
  - ⚡ **Fast** (< 1s): Quick responses like resource scaling
  - 🤔 **Considered** (1-5s): Thoughtful actions with context
  - 🧠 **Escalated** (> 5s): Complex decisions delegated to Brain

- **Event Pattern Recognition**
  - Automatic pattern detection
  - Frequency analysis
  - Anomaly detection
  - Trend identification

- **Reflex Action Library**
  - Pre-configured automated responses
  - Customizable action triggers
  - Safe defaults and fallbacks

- **Brain Integration**
  - Automatic escalation for complex scenarios
  - Learning feedback loop
  - Pattern sharing

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Event Sources                         │
│  (System, Health, Resource, Deployment, Security, User) │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                  Nerve Engine                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Event      │  │   Pattern    │  │   Reflex     │  │
│  │  Processor   │→ │  Recognition │→ │   Actions    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                           │                              │
│                           ▼                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Instant    │  │     Fast     │  │  Considered  │  │
│  │   Reflexes   │  │   Responses  │  │   Actions    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                           │                              │
│                           ▼                              │
│                   ┌──────────────┐                       │
│                   │  Escalation  │                       │
│                   │   to Brain   │                       │
│                   └──────────────┘                       │
└─────────────────────────────────────────────────────────┘
                     │         │         │
                     ▼         ▼         ▼
              ┌─────────┐ ┌──────┐ ┌────────┐
              │  Brain  │ │Muscle│ │ Memory │
              └─────────┘ └──────┘ └────────┘
```

## Quick Start

### Installation

```bash
cd 01-core/nerve/nerve-L1
npm install
```

### Configuration

Environment variables:

```bash
# Service Configuration
NERVE_PORT=3024
NERVE_STATUS_PORT=3025

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379

# Service URLs
BRAIN_URL=http://localhost:3015
MUSCLE_URL=http://localhost:3022
MEMORY_URL=http://localhost:3026
HEARTBEAT_URL=http://localhost:3020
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
docker build -t ops-core/nerve:L1 .

# Run
docker run -p 3024:3024 -p 3025:3025 \
  -e REDIS_HOST=redis \
  -e BRAIN_URL=http://brain:3015 \
  ops-core/nerve:L1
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
  "service": "nerve",
  "tier": "L1",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "stats": {
    "totalEvents": 1234,
    "instantReactions": 456,
    "fastReactions": 567,
    "consideredActions": 180,
    "escalatedDecisions": 31,
    "averageResponseTime": 234.5,
    "patternMatches": 15
  },
  "patterns": 23
}
```

### Submit Event

```bash
POST /event
Content-Type: application/json

{
  "type": "resource_threshold",
  "source": "monitoring",
  "severity": "warning",
  "data": {
    "resource": "cpu",
    "current": 85,
    "threshold": 80,
    "service": "api-server"
  }
}
```

### Get Statistics

```bash
GET /stats
```

### Get Patterns

```bash
GET /patterns
```

### Get Available Reflexes

```bash
GET /reflexes
```

## Event Schema

```javascript
{
  eventId: "uuid",           // Optional, auto-generated
  type: "string",            // Required: event type
  source: "string",          // Required: event source
  severity: "info|warning|error|critical",  // Required
  data: {                    // Required: event-specific data
    // ... custom fields
  },
  timestamp: "ISO8601"       // Optional, auto-generated
}
```

## Event Types

### System Events

- `circuit_breaker_trigger`
- `service_unhealthy`
- `config_outdated`

### Resource Events

- `resource_threshold`
- `memory_pressure`
- `disk_full`

### Deployment Events

- `deployment_failed`
- `deployment_success`
- `rollback_needed`

### Security Events

- `auth_failure`
- `ddos_detected`
- `security_threat`

### Health Events

- `health_degraded`
- `health_recovered`
- `sla_breach`

## Reflex Actions

### Instant (< 100ms)

- **alert_notification**: Send immediate alerts
- **circuit_breaker**: Open circuit breaker
- **cache_invalidate**: Invalidate cache entries

### Fast (< 1s)

- **resource_scale**: Scale resources up/down
- **service_restart**: Restart unhealthy services
- **auto_rollback**: Automatic deployment rollback
- **traffic_reroute**: Reroute traffic

### Considered (1-5s)

- **config_reload**: Reload configuration
- **health_check**: Perform health checks
- **log_analysis**: Analyze recent logs

### Escalated (> 5s)

- **incident_creation**: Create incident tickets
- **brain_consultation**: Get Brain decision
- **human_notification**: Alert on-call humans
- **emergency_shutdown**: Emergency system shutdown

## Pattern Recognition

The Nerve Engine automatically detects recurring patterns:

- **Frequency Analysis**: Events per minute
- **Temporal Patterns**: Time-based correlations
- **Anomaly Detection**: Unusual event combinations
- **Trend Analysis**: Pattern evolution over time

Patterns are shared with Brain for learning and optimization.

## Integration

### With Brain

- Escalates complex decisions
- Shares learned patterns
- Receives strategy updates

### With Muscle

- Delegates execution tasks
- Coordinates action sequences
- Monitors execution status

### With Memory

- Records all events and reactions
- Recalls similar past events
- Learns from history

### With Heartbeat

- Monitors system health
- Coordinates health checks
- Tracks consciousness state

## Monitoring

### Metrics

- Total events processed
- Reaction type distribution
- Average response time
- Pattern matches
- Escalation rate

### Logging

All events include emoji prefixes for easy scanning:

- ⚡ Event processing
- 🔥 Instant reactions
- ⚡ Fast responses
- 🤔 Considered actions
- 🧠 Brain escalations
- 🔍 Pattern detection
- ❌ Errors
- ✅ Success

## Testing

```bash
# Run tests
npm test

# Lint
npm run lint
```

## Tier Progression

### L1 (Current)

- Basic event processing
- Rule-based reactions
- Simple pattern recognition

### L2 (Kubernetes)

- Distributed event processing
- Enhanced pattern recognition
- Container-native actions

### L3 (Enterprise)

- Complex event processing (CEP)
- Advanced pattern learning
- Enterprise compliance

### L4 (Multi-cloud)

- Cross-cloud event correlation
- Global pattern analysis
- Ultra-low latency reactions

### L5 (Autonomous)

- Predictive event handling
- Self-learning reflexes
- Autonomous optimization

## Troubleshooting

### High Response Times

- Check Redis connection
- Review event volume
- Monitor pattern complexity

### Failed Escalations

- Verify Brain service URL
- Check network connectivity
- Review Brain logs

### Missing Patterns

- Increase pattern threshold
- Check event frequency
- Review pattern analysis interval

## Security

- Event validation with Joi
- Safe default actions
- Rate limiting (TODO)
- Authentication (TODO)

## License

Apache-2.0

## Support

- GitHub Issues: [ops-core-root-system](https://github.com/root-gov-dev/ops-core-root-system)
- Team: reactive-systems-team@ops-core.io

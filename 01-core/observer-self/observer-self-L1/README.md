# 🧠👁️ Observer-Self (Meta-Cognition Engine) - L1

**Self-observation and introspection system for cognitive awareness**

## Overview

The Meta-Cognition Engine (Observer-Self) is the self-awareness component of the 01-core life system. It provides introspection capabilities, monitors cognitive performance, tracks internal states, and generates self-assessment insights.

## Features

- **Cognitive State Tracking**
  - Decision quality monitoring
  - Learning rate analysis
  - Response time tracking
  - Error rate monitoring
  - Confidence level assessment

- **Self-Observation**
  - Module performance observation
  - Metric tracking and assessment
  - Automatic insight generation
  - Historical observation storage

- **Introspection**
  - Cognitive health analysis
  - Performance introspection
  - Learning pattern analysis
  - Deep correlation analysis

- **Self-Assessment**
  - Automated health checks
  - Trend analysis
  - Performance recommendations
  - Continuous improvement suggestions

## Quick Start

### Installation

```bash
cd 01-core/observer-self/observer-self-L1
npm install
```

### Configuration

Environment variables:

```bash
# Service Configuration
OBSERVER_SELF_PORT=3030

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
docker build -t ops-core/observer-self:L1 .

# Run
docker run -p 3030:3030 \
  -e REDIS_HOST=redis \
  ops-core/observer-self:L1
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
  "service": "observer-self",
  "tier": "L1",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "stats": {
    "totalObservations": 234,
    "statesTracked": 156,
    "introspectionQueries": 45,
    "selfAssessments": 23,
    "insights": 12,
    "recentStates": 20,
    "observations": 30
  },
  "cognitiveHealth": {
    "overall": 0.85,
    "decisionQuality": 0.82,
    "learningEfficiency": 0.88,
    "responsePerformance": 0.87,
    "errorManagement": 0.9,
    "confidence": 0.78
  },
  "redis": "connected"
}
```

### Record Cognitive State

```bash
POST /state
Content-Type: application/json

{
  "decisionQuality": 0.85,
  "learningRate": 0.78,
  "responseTime": 150,
  "errorRate": 0.02,
  "confidence": 0.88,
  "awareness": "high"
}
```

Response:

```json
{
  "success": true,
  "state": {
    "stateId": "uuid",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "decisionQuality": 0.85,
    "learningRate": 0.78,
    "responseTime": 150,
    "errorRate": 0.02,
    "confidence": 0.88,
    "awareness": "high"
  },
  "health": { ... }
}
```

### Self-Observation

```bash
POST /observe
Content-Type: application/json

{
  "module": "brain",
  "metric": "performance",
  "value": 0.92
}
```

Response:

```json
{
  "success": true,
  "observation": {
    "observationId": "uuid",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "module": "brain",
    "metric": "performance",
    "value": 0.92,
    "assessment": "excellent",
    "insight": null
  }
}
```

### Introspection

```bash
POST /introspect
Content-Type: application/json

{
  "aspect": "cognitive",
  "depth": "deep"
}
```

Aspects:

- `all` - All aspects
- `cognitive` - Cognitive health and states
- `performance` - Performance metrics
- `learning` - Learning patterns

Depth:

- `shallow` - Basic analysis
- `deep` - Detailed analysis with trends and correlations

Response:

```json
{
  "success": true,
  "introspection": {
    "aspect": "cognitive",
    "depth": "deep",
    "findings": {
      "cognitive": {
        "health": { ... },
        "recentStates": [ ... ]
      },
      "trends": { ... },
      "correlations": { ... }
    }
  }
}
```

### Self-Assessment

```bash
GET /assess
```

Response:

```json
{
  "success": true,
  "assessment": {
    "timestamp": "2024-01-01T00:00:00.000Z",
    "cognitiveHealth": {
      "overall": 0.85,
      "decisionQuality": 0.82,
      "learningEfficiency": 0.88,
      "responsePerformance": 0.87,
      "errorManagement": 0.9,
      "confidence": 0.78
    },
    "recentPerformance": {
      "period": "last-10-states",
      "avgDecisionQuality": 0.82,
      "avgResponseTime": 180,
      "avgErrorRate": 0.025,
      "status": "optimal"
    },
    "trends": {
      "direction": "improving",
      "confidence": "high",
      "keyMetrics": {
        "decisionQuality": {
          "trend": "improving",
          "change": 0.05
        }
      }
    },
    "recommendations": ["System performing optimally - maintain current practices"]
  }
}
```

### Get Cognitive States

```bash
GET /states
```

### Get Observations

```bash
GET /observations
```

### Get Insights

```bash
GET /insights
```

## Cognitive Health Metrics

### Overall Health Score (0.0 - 1.0)

Calculated as average of:

- **Decision Quality** (0.0 - 1.0): Quality of decisions made
- **Learning Efficiency** (0.0 - 1.0): Rate of learning and adaptation
- **Response Performance** (0.0 - 1.0): Speed and efficiency of responses
- **Error Management** (0.0 - 1.0): Error rate handling
- **Confidence** (0.0 - 1.0): System confidence level

### Assessment Levels

- **Excellent**: > 0.8
- **Good**: 0.5 - 0.8
- **Needs Improvement**: < 0.5

## Introspection Capabilities

### Cognitive Introspection

- Current cognitive health
- Recent state history
- Decision quality trends

### Performance Introspection

- Response time analysis
- Error rate tracking
- Efficiency metrics

### Learning Introspection

- Learning patterns
- Insight generation rate
- Adaptation effectiveness

### Deep Analysis (depth=deep)

- Trend detection
- Correlation analysis
- Pattern recognition
- Predictive insights

## Self-Assessment Features

### Automated Recommendations

The system generates recommendations based on:

- Cognitive health thresholds
- Performance trends
- Learning efficiency
- Error patterns

Example recommendations:

- "Review decision-making processes and increase data quality"
- "Enhance learning algorithms and feedback mechanisms"
- "Optimize processing pipelines and reduce latency"
- "Implement better error handling and recovery strategies"

## Integration

### With Brain

- Monitors decision quality
- Tracks reasoning performance
- Provides self-assessment feedback

### With Memory

- Observes learning patterns
- Tracks memory effectiveness
- Analyzes recall efficiency

### With Heartbeat

- Reports cognitive health
- Provides system-wide status
- Enables health monitoring

### With All Modules

- Accepts observations from any module
- Provides introspection capabilities
- Generates cross-module insights

## Monitoring

### Metrics Tracked

- Total observations
- States tracked
- Introspection queries
- Self-assessments performed
- Insights generated
- Recent states count
- Observations count

### Logging

All operations include emoji prefixes:

- 🧠 State recording
- 👁️ Observations
- 🔍 Introspection
- 📊 Assessment
- ⚠️ Warnings
- ❌ Errors
- ✅ Success

## Testing

```bash
# Run tests
npm test

# Type check
npm run type-check

# Lint
npm run lint
```

### Test Self-Observation

```bash
# Record cognitive state
curl -X POST http://localhost:3030/state \
  -H "Content-Type: application/json" \
  -d '{"decisionQuality":0.85,"learningRate":0.78}'

# Self-observe
curl -X POST http://localhost:3030/observe \
  -H "Content-Type: application/json" \
  -d '{"module":"brain","metric":"performance","value":0.92}'

# Introspect
curl -X POST http://localhost:3030/introspect \
  -H "Content-Type: application/json" \
  -d '{"aspect":"all","depth":"deep"}'

# Self-assess
curl http://localhost:3030/assess
```

## Tier Progression

### L1 (Current)

- In-memory state tracking
- Basic introspection
- Simple trend analysis
- Local observations

### L2 (Kubernetes)

- Distributed state storage
- Enhanced pattern recognition
- Pod-level meta-cognition
- Cluster awareness

### L3 (Enterprise)

- Advanced analytics
- ML-based introspection
- Cross-environment awareness
- Governance integration

### L4 (Multi-cloud)

- Global cognitive state
- Cross-cloud introspection
- Distributed self-assessment
- Unified consciousness

### L5 (Autonomous)

- Self-improving meta-cognition
- Predictive self-awareness
- Autonomous optimization
- Emergent consciousness

## Troubleshooting

### No Cognitive States

- Check if modules are recording states
- Verify Redis connection
- Review API endpoints

### Low Health Scores

- Review recent performance
- Check error rates
- Analyze response times
- Review recommendations

### Missing Insights

- Ensure observations include metrics
- Check value thresholds
- Review assessment criteria

## Security

- Input validation
- State data isolation
- Observation privacy (TODO)
- Introspection access control (TODO)

## License

Apache-2.0

## Support

- GitHub Issues: [ops-core-root-system](https://github.com/root-gov-dev/ops-core-root-system)
- Team: cognitive-systems-team@ops-core.io

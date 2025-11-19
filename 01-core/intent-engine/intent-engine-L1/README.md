# 🎯 Intent Engine - Natural Language Intent Recognition

**Intelligent intent recognition and routing system for natural language commands**

## Overview

The Intent Engine is the natural language understanding component of the 01-core life system, responsible for parsing user intent from text, extracting entities, calculating confidence scores, and routing requests to the appropriate modules.

## Features

- **Natural Language Processing**
  - Keyword matching
  - Pattern recognition
  - Entity extraction
  - Stemming and tokenization
  - TF-IDF similarity

- **Intent Recognition**
  - Multi-category classification
  - Confidence scoring
  - Ambiguity detection
  - Context awareness

- **Smart Routing**
  - Module mapping
  - Confidence-based routing
  - Multi-intent handling
  - Fallback strategies

- **Learning System**
  - Feedback integration
  - Pattern refinement
  - Model improvement (L2+)

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                 User Input (Text)                    │
└────────────────────┬────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────┐
│                Intent Engine                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────┐  │
│  │     NLP      │  │   Entity     │  │ Pattern  │  │
│  │  Processing  │→ │  Extraction  │→ │ Matching │  │
│  └──────────────┘  └──────────────┘  └──────────┘  │
│                           │                          │
│                           ▼                          │
│                   ┌──────────────┐                   │
│                   │  Confidence  │                   │
│                   │   Scoring    │                   │
│                   └──────────────┘                   │
│                           │                          │
│                           ▼                          │
│                   ┌──────────────┐                   │
│                   │   Routing    │                   │
│                   │   Engine     │                   │
│                   └──────────────┘                   │
└─────────────────────────────────────────────────────┘
         │        │         │         │         │
         ▼        ▼         ▼         ▼         ▼
    ┌───────┐ ┌──────┐ ┌───────┐ ┌──────┐ ┌────────┐
    │ Brain │ │Nerve │ │Muscle │ │Memory│ │ Health │
    └───────┘ └──────┘ └───────┘ └──────┘ └────────┘
```

## Quick Start

### Installation

```bash
cd 01-core/intent-engine/intent-engine-L1
npm install
```

### Configuration

Environment variables:

```bash
# Service Configuration
INTENT_PORT=3028
INTENT_STATUS_PORT=3029

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379

# Service URLs
BRAIN_URL=http://localhost:3015
NERVE_URL=http://localhost:3024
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
docker build -t ops-core/intent-engine:L1 .

# Run
docker run -p 3028:3028 -p 3029:3029 \
  -e REDIS_HOST=redis \
  -e BRAIN_URL=http://brain:3015 \
  ops-core/intent-engine:L1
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
  "service": "intent-engine",
  "tier": "L1",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "stats": {
    "totalIntents": 1234,
    "successfulRouting": 1100,
    "ambiguousIntents": 45,
    "failedIntents": 89,
    "averageConfidence": 0.78,
    "byModule": {
      "brain": 234,
      "nerve": 123,
      "muscle": 456,
      "memory": 178,
      "health": 89,
      "investigate": 20
    }
  }
}
```

### Parse Intent

```bash
POST /parse
Content-Type: application/json

{
  "text": "Deploy version 2.0 to production",
  "context": {
    "userId": "user123",
    "sessionId": "session456"
  }
}
```

Response:

```json
{
  "success": true,
  "result": {
    "intentId": "uuid",
    "text": "Deploy version 2.0 to production",
    "context": { ... },
    "intents": [
      {
        "category": "muscle",
        "score": 0.85,
        "confidence": 0.72
      },
      {
        "category": "brain",
        "score": 0.45,
        "confidence": 0.36
      }
    ],
    "primaryIntent": {
      "category": "muscle",
      "confidence": 0.72
    },
    "entities": {
      "services": [],
      "versions": ["2.0"],
      "environments": ["production"],
      "actions": ["deploy"],
      "numbers": ["2.0"]
    },
    "isAmbiguous": false,
    "confidence": 0.72,
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

### Get Intent by ID

```bash
GET /intent/:intentId
```

### Submit Feedback

```bash
POST /feedback
Content-Type: application/json

{
  "intentId": "uuid",
  "correctCategory": "muscle",
  "wasCorrect": true
}
```

### Get Statistics

```bash
GET /stats
```

### Get Supported Intents

```bash
GET /intents
```

Response:

```json
{
  "intents": [
    {
      "category": "brain",
      "keywords": ["decide", "analyze", "recommend", "strategy"],
      "examplePatterns": ["/what.*should.*do/i", "/how.*optimize/i"]
    },
    ...
  ]
}
```

## Intent Categories

### Brain Intents (Strategic Decisions)

- **Keywords**: decide, analyze, recommend, strategy, evaluate, compare, optimize
- **Examples**:
  - "What should I do about the deployment?"
  - "Recommend a strategy for scaling"
  - "How to optimize performance?"

### Nerve Intents (Immediate Reactions)

- **Keywords**: alert, urgent, immediate, now, quickly, emergency, critical
- **Examples**:
  - "Alert me about critical issues"
  - "Immediate action required"
  - "Emergency response needed"

### Muscle Intents (Execution)

- **Keywords**: deploy, execute, run, scale, restart, rollback, start, stop
- **Examples**:
  - "Deploy version 2.0 to production"
  - "Scale up the API service"
  - "Restart the backend server"

### Memory Intents (Recall)

- **Keywords**: recall, remember, history, past, previous, similar, before
- **Examples**:
  - "Recall similar deployments"
  - "What happened last time?"
  - "Show deployment history"

### Health Intents (Monitoring)

- **Keywords**: health, status, check, monitoring, heartbeat, alive
- **Examples**:
  - "Check system health"
  - "What is the service status?"
  - "Is everything healthy?"

### Investigate Intents (Root Cause)

- **Keywords**: why, investigate, debug, diagnose, root cause, problem
- **Examples**:
  - "Why did the deployment fail?"
  - "Investigate the issue"
  - "What went wrong?"

## Entity Extraction

The engine automatically extracts:

- **Services**: api, backend, frontend, database, server
- **Versions**: v1.0.0, 2.0, version 3.1
- **Environments**: production, staging, development, prod, dev, test
- **Actions**: deploy, scale, restart, rollback (verbs)
- **Numbers**: Any numeric values

## Confidence Scoring

Confidence is calculated based on:

1. **Keyword Matching** (30% weight)
   - Presence of category keywords
2. **Pattern Matching** (50% weight)
   - Regular expression patterns
3. **TF-IDF Similarity** (20% weight)
   - Vector similarity with training data

Final confidence = score × category_confidence_factor

## Ambiguity Detection

Intent is considered ambiguous when:

- Top two intents differ by < 0.1 (10%)
- Multiple intents have similar confidence

Example:

```
Intent 1: muscle (0.72)
Intent 2: brain (0.68)
Difference: 0.04 < 0.10 → Ambiguous
```

## Routing Strategy

### Confidence-Based Routing

- Confidence >= 0.6: Route to module
- Confidence < 0.6: Don't route (require clarification)

### Module Routing

**Brain**: Strategic decisions requiring analysis

```javascript
POST /decide
{
  "context": "intent_based",
  "intent": { ... },
  "text": "original text"
}
```

**Nerve**: Immediate reactions to urgent situations

```javascript
PUBLISH events:user
{
  "type": "user_intent",
  "severity": "warning",
  "data": { "intent": {...}, "urgency": "high" }
}
```

**Muscle**: Execution of actions and tasks

```javascript
PUBLISH muscle:execute
{
  "taskId": "uuid",
  "source": "intent-engine",
  "action": "deploy",
  "target": "service-name"
}
```

**Memory**: Recall of historical information

```javascript
POST /recall
{
  "eventType": "type",
  "context": { ... },
  "tags": ["tag1", "tag2"]
}
```

**Health**: System health checks

```javascript
GET /health/:service
```

**Investigate**: Root cause analysis (Brain + Memory)

- Routes to both Brain and Memory
- Combines analysis with historical context

## NLP Processing

### Tokenization

```
"Deploy version 2.0" → ["Deploy", "version", "2.0"]
```

### Stemming

```
["deploying", "deployed"] → ["deploy", "deploy"]
```

### Entity Recognition

Uses compromise.js for:

- Noun extraction (services)
- Verb extraction (actions)
- Number extraction (versions)
- Custom patterns (environments)

## Context Awareness

Intent history is maintained per session:

- Previous intents
- User preferences
- Session context
- Multi-turn understanding (L2+)

## Feedback Loop

Users can provide feedback on intent recognition:

```javascript
{
  "intentId": "uuid",
  "correctCategory": "muscle",
  "wasCorrect": false
}
```

This helps improve future recognition (model updates in L2+).

## Monitoring

### Metrics

- Total intents processed
- Successful routing rate
- Ambiguous intent rate
- Failed intent rate
- Average confidence score
- Routing by module

### Logging

All operations include emoji prefixes:

- 🎯 Intent parsing
- 🚀 Intent routing
- 💡 Learning/feedback
- ⚠️ Ambiguity warnings
- ❌ Errors
- ✅ Success

## Testing

```bash
# Run tests
npm test

# Lint
npm run lint
```

### Test Intent Parsing

```bash
curl -X POST http://localhost:3028/parse \
  -H "Content-Type: application/json" \
  -d '{"text":"Deploy version 2.0 to production"}'
```

## Tier Progression

### L1 (Current)

- Keyword and pattern matching
- Basic NLP with compromise.js
- Rule-based routing
- Simple entity extraction

### L2 (Kubernetes)

- Enhanced NLP models
- Machine learning classification
- Context-aware parsing
- Multi-turn dialogue

### L3 (Enterprise)

- Advanced NLP with transformers
- Custom model training
- Domain-specific intents
- Intent composition

### L4 (Multi-cloud)

- Multilingual support
- Real-time learning
- Distributed intent processing
- Cross-region consistency

### L5 (Autonomous)

- Self-adapting models
- Zero-shot learning
- Proactive intent prediction
- Cognitive intent understanding

## Troubleshooting

### Low Confidence Scores

- Add more keywords to patterns
- Improve training data
- Adjust confidence thresholds

### Ambiguous Intents

- Make patterns more specific
- Add context awareness
- Increase ambiguity threshold

### Failed Routing

- Check service URLs
- Verify Redis connection
- Review module health

## Security

- Input validation with Joi
- Rate limiting (TODO)
- Authentication (TODO)
- Intent audit logging

## License

Apache-2.0

## Support

- GitHub Issues: [ops-core-root-system](https://github.com/root-gov-dev/ops-core-root-system)
- Team: intelligence-team@ops-core.io

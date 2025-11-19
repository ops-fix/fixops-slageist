# 🧠💾 Memory - Decision History and Learning Engine

**Cognitive memory system for storing decisions, learning patterns, and providing recall**

## Overview

The Memory Engine is the cognitive memory system of the 01-core life system, responsible for storing decision history, learning from patterns, managing evidence chains, and providing similarity-based recall capabilities.

## Features

- **Decision History Tracking**
  - Complete decision audit trail
  - Input/output recording
  - Reasoning preservation
  - Outcome tracking

- **Error and Correction Memory**
  - Error pattern recognition
  - Correction effectiveness tracking
  - Learning from mistakes
  - Success analysis

- **Pattern Learning**
  - Automatic pattern extraction
  - Occurrence tracking
  - Success rate calculation
  - Insight generation

- **Evidence Chain Management**
  - Cryptographic attestation
  - Tamper detection
  - Audit trail maintenance
  - Compliance proof

- **Similarity-Based Recall**
  - Context-aware search
  - Temporal queries
  - Pattern-based retrieval
  - Importance-weighted results

## Architecture

```
┌───────────────────────────────────────────────────────────┐
│                    Data Sources                            │
│    (Brain, Nerve, Muscle, Heartbeat, Events)              │
└────────────────────┬──────────────────────────────────────┘
                     │
                     ▼
┌───────────────────────────────────────────────────────────┐
│                   Memory Engine                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Record     │  │   Pattern    │  │   Evidence   │    │
│  │   Manager    │→ │   Learner    │→ │    Chain     │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
│                            │                               │
│                            ▼                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │  PostgreSQL  │  │    Redis     │  │   Insights   │    │
│  │   Storage    │  │    Cache     │  │   Generator  │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
│                            │                               │
│                            ▼                               │
│                   ┌──────────────┐                         │
│                   │    Recall    │                         │
│                   │    Engine    │                         │
│                   └──────────────┘                         │
└───────────────────────────────────────────────────────────┘
                     │         │         │
                     ▼         ▼         ▼
              ┌─────────┐ ┌──────┐ ┌────────┐
              │  Brain  │ │Nerve │ │Analytics│
              └─────────┘ └──────┘ └────────┘
```

## Quick Start

### Installation

```bash
cd 01-core/memory/memory-L1
npm install
```

### Configuration

Environment variables:

```bash
# Service Configuration
MEMORY_PORT=3026
MEMORY_STATUS_PORT=3027

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ops_core
DB_USER=postgres
DB_PASSWORD=postgres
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
docker build -t ops-core/memory:L1 .

# Run
docker run -p 3026:3026 -p 3027:3027 \
  -e REDIS_HOST=redis \
  -e DB_HOST=postgres \
  ops-core/memory:L1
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
  "service": "memory",
  "tier": "L1",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "stats": {
    "totalRecords": 5678,
    "decisionsRecorded": 1234,
    "errorsRecorded": 89,
    "patternsLearned": 45,
    "recallQueries": 567,
    "evidenceChains": 234
  },
  "recentMemories": 100,
  "patterns": 45,
  "insights": 12
}
```

### Record Memory

```bash
POST /record
Content-Type: application/json

{
  "type": "decision",
  "data": {
    "context": "deployment",
    "action": "rollback",
    "reason": "health_degraded"
  },
  "context": {
    "service": "api-server",
    "environment": "production"
  },
  "tags": ["deployment", "rollback"],
  "importance": 0.8
}
```

### Recall Similar Memories

```bash
POST /recall
Content-Type: application/json

{
  "eventType": "deployment_decision",
  "context": {
    "service": "api-server",
    "environment": "production"
  },
  "tags": ["deployment"],
  "limit": 10,
  "minSimilarity": 0.7
}
```

Response:

```json
{
  "query": { ... },
  "similar": [
    {
      "memoryId": "uuid",
      "type": "deployment_decision",
      "data": { ... },
      "similarity": 0.95,
      "timestamp": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 10
}
```

### Record Decision

```bash
POST /decision
Content-Type: application/json

{
  "context": "deployment_strategy",
  "input": {
    "service": "api-server",
    "targetVersion": "v2.0.0"
  },
  "output": {
    "strategy": "blue_green",
    "confidence": 0.85
  },
  "reasoning": "Previous deployments successful with blue-green",
  "confidence": 0.85,
  "outcome": "pending"
}
```

### Record Error

```bash
POST /error
Content-Type: application/json

{
  "error": {
    "type": "deployment_failed",
    "message": "Health check timeout",
    "service": "api-server"
  },
  "correction": {
    "action": "rollback",
    "successful": true
  },
  "context": {
    "deployment": "v2.0.0",
    "environment": "production"
  }
}
```

### Get Patterns

```bash
GET /patterns
```

### Get Insights

```bash
GET /insights
```

### Verify Evidence Chain

```bash
GET /evidence/:eventId/verify
```

Response:

```json
{
  "valid": true,
  "length": 5
}
```

## Data Model

### Memory Record

```javascript
{
  memoryId: "uuid",
  type: "string",              // Type of memory
  data: {},                    // Memory data
  context: {},                 // Contextual information
  tags: ["string"],            // Search tags
  importance: 0.5,             // 0.0 - 1.0 (affects retention)
  createdAt: "timestamp",
  expiresAt: "timestamp"
}
```

### Decision Record

```javascript
{
  decisionId: "uuid",
  context: "string",           // Decision context
  input: {},                   // Decision input
  output: {},                  // Decision output
  reasoning: "string",         // Decision reasoning
  confidence: 0.85,            // 0.0 - 1.0
  outcome: "success|failure|pending",
  createdAt: "timestamp"
}
```

### Pattern

```javascript
{
  patternId: "uuid",
  patternKey: "string",        // Unique pattern identifier
  occurrences: 10,             // Number of times seen
  successRate: 0.8,            // Success rate
  learnedInsights: {},         // Extracted insights
  firstSeen: "timestamp",
  lastSeen: "timestamp"
}
```

### Evidence Chain Link

```javascript
{
  chainId: "uuid",
  eventId: "uuid",             // Event this evidence relates to
  sequenceNumber: 0,           // Position in chain
  evidenceType: "string",      // Type of evidence
  evidenceData: {},            // Evidence data
  hash: "sha256",              // Current hash
  previousHash: "sha256",      // Previous link hash
  createdAt: "timestamp"
}
```

## Memory Retention

Memories are retained based on importance:

- **High Importance** (>= 0.8): 365 days (1 year)
- **Medium Importance** (>= 0.5): 90 days (3 months)
- **Low Importance** (< 0.5): 7 days (1 week)

Expired memories are automatically cleaned.

## Pattern Learning

Patterns are automatically extracted from memories when:

- Same pattern occurs >= 3 times (configurable)
- Pattern shows statistical significance
- Pattern has actionable insights

Learned patterns include:

- Occurrence frequency
- Success rate
- Common context
- Temporal patterns

## Evidence Chains

Evidence chains provide tamper-proof audit trails:

1. **Chain Structure**: Linked list with cryptographic hashing
2. **Immutability**: Each link includes previous hash
3. **Verification**: Complete chain can be verified
4. **Compliance**: Meets audit requirements

### Chain Integrity

Each evidence link contains:

- SHA-256 hash of current evidence
- Hash of previous link (except first)
- Sequence number
- Timestamp

Tampering with any link invalidates the entire chain.

## Similarity Calculation

Similarity between contexts is calculated as:

```
similarity = matching_keys / total_unique_keys
```

Example:

```javascript
context1 = { service: 'api', env: 'prod', region: 'us' };
context2 = { service: 'api', env: 'prod', region: 'eu' };

// 2 matching (service, env) / 4 total (service, env, region:us, region:eu)
similarity = 0.5;
```

## Background Tasks

### Expired Memory Cleanup (Hourly)

Removes memories past their expiration date.

### Pattern Analysis (Every 10 minutes)

Analyzes significant patterns for insights.

### Insight Generation (Every 30 minutes)

Generates insights from decision outcomes.

## Integration

### With Brain

- Records all Brain decisions
- Provides historical context
- Shares learned patterns
- Supplies evidence chains

### With Nerve

- Records all reactions
- Provides similar past events
- Enables pattern-based reflexes

### With Muscle

- Records all executions
- Tracks success/failure rates
- Enables execution optimization

## Monitoring

### Metrics

- Total records stored
- Decisions recorded
- Errors recorded
- Patterns learned
- Recall queries executed
- Evidence chains created

### Logging

All operations include emoji prefixes:

- 💾 Memory operations
- 🧠 Decision recording
- ❌ Error recording
- 📚 Pattern learning
- 💭 Recall queries
- 🔗 Evidence chain operations
- 📊 Analytics
- ✅ Success
- ⚠️ Warnings

## Testing

```bash
# Run tests
npm test

# Lint
npm run lint
```

## Tier Progression

### L1 (Current)

- PostgreSQL storage
- Basic pattern learning
- Simple similarity search
- Local evidence chains

### L2 (Kubernetes)

- Distributed storage
- Enhanced pattern recognition
- Vector similarity search
- Replicated chains

### L3 (Enterprise)

- Advanced analytics
- Machine learning integration
- Complex pattern mining
- Compliance reporting

### L4 (Multi-cloud)

- Global memory federation
- Cross-region recall
- Distributed evidence verification
- Geographic optimization

### L5 (Autonomous)

- Predictive recall
- Self-optimizing patterns
- Autonomous insight generation
- Cognitive memory management

## Troubleshooting

### High Memory Usage

- Check retention policies
- Review pattern cache size
- Monitor recent memories cache

### Slow Recall Queries

- Add database indexes
- Increase similarity threshold
- Limit result set size

### Evidence Chain Verification Fails

- Check for database corruption
- Review timestamp consistency
- Verify hash calculations

## Security

- Evidence chain tamper detection
- Cryptographic hashing (SHA-256)
- Database access controls
- Sensitive data handling (TODO)

## License

Apache-2.0

## Support

- GitHub Issues: [ops-core-root-system](https://github.com/root-gov-dev/ops-core-root-system)
- Team: cognitive-systems-team@ops-core.io

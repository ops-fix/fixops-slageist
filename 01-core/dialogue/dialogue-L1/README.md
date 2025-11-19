# 💬 Dialogue - Contextual Dialogue Engine - L1

**Multi-turn conversation management with context preservation**

## Overview

The Contextual Dialogue Engine manages multi-turn conversations, maintains session context, and provides intelligent response generation. It integrates with the Intent Engine for understanding and Memory for recall, enabling natural and context-aware interactions.

## Features

- **Session Management**
  - Create and manage dialogue sessions
  - Automatic session expiration (1 hour)
  - Session cleanup for inactive conversations
  - User-specific session tracking

- **Context Preservation**
  - Maintain conversation context across turns
  - Extract and track entities
  - Topic tracking
  - Intent history

- **Multi-Turn Dialogue**
  - Conversation history (up to 50 messages)
  - Turn counting
  - Context-aware responses
  - Intent-based routing

- **Intent Integration**
  - Automatic intent parsing via Intent Engine
  - Entity extraction
  - Confidence scoring
  - Context updates from entities

## Quick Start

### Installation

```bash
cd 01-core/dialogue/dialogue-L1
npm install
```

### Configuration

Environment variables:

```bash
# Service Configuration
DIALOGUE_PORT=3034

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379

# Service URLs
INTENT_ENGINE_URL=http://localhost:3028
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
docker build -t ops-core/dialogue:L1 .

# Run
docker run -p 3034:3034 \
  -e REDIS_HOST=redis \
  -e INTENT_ENGINE_URL=http://intent-engine:3028 \
  ops-core/dialogue:L1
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
  "service": "dialogue",
  "tier": "L1",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "stats": {
    "totalSessions": 45,
    "totalMessages": 230,
    "activeSessions": 5,
    "averageTurns": 5.1,
    "contextSwitches": 12
  },
  "redis": "connected"
}
```

### Start New Session

```bash
POST /session/start
Content-Type: application/json

{
  "userId": "user123"
}
```

Response:

```json
{
  "success": true,
  "session": {
    "sessionId": "uuid",
    "startedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Send Message

```bash
POST /session/:sessionId/message
Content-Type: application/json

{
  "content": "Deploy version 2.0 to production"
}
```

Response:

```json
{
  "success": true,
  "userMessage": {
    "messageId": "uuid",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "role": "user",
    "content": "Deploy version 2.0 to production",
    "intent": "muscle",
    "confidence": 0.85,
    "entities": {
      "versions": ["2.0"],
      "environments": ["production"],
      "actions": ["deploy"]
    }
  },
  "systemMessage": {
    "messageId": "uuid",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "role": "system",
    "content": "I can execute that action. Please confirm the details."
  },
  "session": {
    "sessionId": "uuid",
    "turns": 1,
    "context": {
      "environment": "production",
      "action": "deploy"
    }
  }
}
```

### Get Session

```bash
GET /session/:sessionId
```

Returns complete session information including context and metadata.

### Get Session History

```bash
GET /session/:sessionId/history
```

Returns conversation history for the session.

### Update Context

```bash
POST /session/:sessionId/context
Content-Type: application/json

{
  "context": {
    "environment": "staging",
    "service": "api-server"
  }
}
```

### End Session

```bash
POST /session/:sessionId/end
```

Response:

```json
{
  "success": true,
  "message": "Session ended",
  "summary": {
    "duration": 1234567,
    "turns": 8,
    "topics": ["service", "environment", "action"],
    "intents": ["muscle", "brain", "health"]
  }
}
```

### Get Active Sessions

```bash
GET /sessions
```

## Data Models

### DialogueSession

```typescript
{
  sessionId: string;
  userId: string;
  startedAt: string;
  lastInteraction: string;
  context: {
    service?: string;
    environment?: string;
    action?: string;
    // ... other extracted entities
  };
  conversationHistory: Message[];
  metadata: {
    turns: number;
    topics: string[];
    intents: string[];
  };
}
```

### Message

```typescript
{
  messageId: string;
  timestamp: string;
  role: 'user' | 'system';
  content: string;
  intent?: string;
  confidence?: number;
  entities?: {
    services?: string[];
    versions?: string[];
    environments?: string[];
    actions?: string[];
    numbers?: string[];
  };
}
```

## Context Management

### Automatic Context Updates

The system automatically updates context from:

- **Services**: Extracted service names
- **Environments**: production, staging, development
- **Actions**: deploy, scale, restart, etc.
- **Intents**: Tracked throughout conversation

### Context Persistence

Context is maintained across conversation turns and influences:

- Response generation
- Intent interpretation
- Topic tracking
- Recommendations

## Intent-Based Responses

The system generates contextual responses based on intent:

### Brain/Decide Intents

"I can help you make a decision. What factors should I consider?"

### Muscle/Execute Intents

"I can execute that action. Please confirm the details."

### Memory/Recall Intents

"Let me recall relevant information from our history..."

### Health/Status Intents

"I can check the system health for you. Which component?"

## Session Lifecycle

1. **Start**: User creates session with `POST /session/start`
2. **Conversation**: Multiple message exchanges via `POST /session/:sessionId/message`
3. **Context Updates**: Automatic from entities or manual via `POST /session/:sessionId/context`
4. **End**: Explicit via `POST /session/:sessionId/end` or automatic timeout

### Session Timeout

- **Duration**: 1 hour (3600 seconds)
- **Cleanup**: Automatic every minute
- **Storage**: Redis with TTL for persistence

## Integration

### With Intent Engine

- Parses user messages for intent
- Extracts entities
- Provides confidence scores
- Enables intent-aware responses

### With Memory

- Stores conversation summaries
- Enables recall of past dialogues
- Tracks conversation patterns

### With Brain

- Requests decisions when needed
- Provides conversation context
- Enables strategic responses

## Message History

- **Capacity**: Up to 50 messages per session
- **Storage**: In-memory with Redis backup
- **Rotation**: Oldest messages removed when limit reached
- **Access**: Via `/session/:sessionId/history`

## Topics and Intents Tracking

### Topics

Automatically tracked from:

- Extracted entities (service, environment, action)
- User intents

### Intents

- All detected intents tracked
- Provides conversation flow analysis
- Enables context-appropriate responses

## Monitoring

### Metrics Tracked

- Total sessions created
- Total messages processed
- Active sessions count
- Average turns per session
- Context switches

### Logging

All operations include emoji prefixes:

- 💬 Session operations
- 📞 Message processing
- 🔄 Context updates
- 🧹 Session cleanup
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

### Test Dialogue Flow

```bash
# Start session
SESSION_ID=$(curl -X POST http://localhost:3034/session/start \
  -H "Content-Type: application/json" \
  -d '{"userId":"test-user"}' | jq -r '.session.sessionId')

# Send message
curl -X POST http://localhost:3034/session/$SESSION_ID/message \
  -H "Content-Type: application/json" \
  -d '{"content":"Deploy version 2.0 to production"}'

# Get history
curl http://localhost:3034/session/$SESSION_ID/history

# Update context
curl -X POST http://localhost:3034/session/$SESSION_ID/context \
  -H "Content-Type: application/json" \
  -d '{"context":{"service":"api-server"}}'

# End session
curl -X POST http://localhost:3034/session/$SESSION_ID/end
```

## Use Cases

### 1. Interactive Deployment

```
User: "I want to deploy the API"
System: "I understand you want to deploy. Which version and environment?"
User: "Version 2.0 to production"
System: "I can execute that action. Please confirm the details."
```

### 2. Troubleshooting

```
User: "The service is slow"
System: "I can help investigate. Which service?"
User: "The API server"
System: "Let me recall relevant information about the API server..."
```

### 3. Decision Support

```
User: "Should I scale up?"
System: "I can help you make a decision. What factors should I consider?"
User: "High CPU usage and increased traffic"
System: "Based on our conversation about performance, scaling up is recommended."
```

## Tier Progression

### L1 (Current)

- In-memory sessions
- Basic context tracking
- Simple response generation
- Intent Engine integration

### L2 (Kubernetes)

- Distributed sessions
- Enhanced context
- Multi-modal dialogue
- Advanced NLP

### L3 (Enterprise)

- Workflow integration
- Policy-aware responses
- Audit logging
- Role-based context

### L4 (Multi-cloud)

- Global sessions
- Cross-region continuity
- Distributed context
- Multi-tenant support

### L5 (Autonomous)

- Predictive dialogue
- Self-improving responses
- Proactive suggestions
- Emergent conversations

## Troubleshooting

### Session Not Found

- Check if session was created
- Verify session has not expired (1 hour)
- Review session ID

### Intent Not Detected

- Verify Intent Engine is running
- Check Intent Engine URL configuration
- Review message content

### Context Not Updating

- Check entity extraction
- Verify message format
- Review context update endpoint

## Security

- Session authentication (TODO)
- User authorization (TODO)
- Message validation
- Context isolation per user

## License

Apache-2.0

## Support

- GitHub Issues: [ops-core-root-system](https://github.com/root-gov-dev/ops-core-root-system)
- Team: intelligence-team@ops-core.io

# core.muscle@L1 - Execution Engine

## Overview

**Domain**: 01-core  
**Module**: muscle  
**Tier**: L1  
**Stability**: stable  
**Risk Level**: low

The Muscle module is the execution engine of the system, responsible for task execution, workflow management, and resource scheduling. At L1, it provides basic execution capabilities with simple task orchestration.

## Purpose

Muscle represents the "action" component of the living system architecture - it takes decisions from the Brain and executes them. Think of it as the muscles in a body that carry out commands from the brain.

## Features

### L1 Capabilities

- **Task Execution**: Execute individual tasks and commands
- **Workflow Management**: Basic workflow orchestration
- **Resource Scheduling**: Simple resource allocation and scheduling
- **Execution Monitoring**: Track execution status and progress
- **Error Handling**: Basic error recovery and retry mechanisms

## Architecture

```
┌─────────────────────────────────────────┐
│           Muscle Engine (L1)            │
├─────────────────────────────────────────┤
│                                         │
│  ┌──────────────┐   ┌──────────────┐  │
│  │ Task Queue   │   │  Scheduler   │  │
│  │              │──▶│              │  │
│  └──────────────┘   └──────┬───────┘  │
│                            │           │
│                            ▼           │
│  ┌──────────────┐   ┌──────────────┐  │
│  │  Executor    │◀──│  Monitor     │  │
│  │              │   │              │  │
│  └──────────────┘   └──────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

## API Endpoints

- `GET /health` - Health check endpoint
- `GET /ready` - Readiness check endpoint
- `POST /api/v1/tasks/execute` - Execute a task
- `GET /api/v1/tasks/:id` - Get task status
- `POST /api/v1/workflows/start` - Start a workflow
- `GET /api/v1/workflows/:id` - Get workflow status

## Configuration

```javascript
{
  "runtime": "nodejs",
  "port": 3011,
  "executor": {
    "maxConcurrent": 10,
    "timeout": 300000,  // 5 minutes
    "retries": 3
  },
  "scheduler": {
    "interval": 1000,  // 1 second
    "queueSize": 1000
  }
}
```

## Usage Example

```javascript
import { MuscleEngine } from './src/index';

// Initialize the engine
const muscle = new MuscleEngine({
  maxConcurrent: 5,
  timeout: 60000
});

// Execute a task
const task = await muscle.executeTask({
  id: 'task-001',
  type: 'deployment',
  payload: {
    service: 'api-server',
    action: 'deploy'
  }
});

// Monitor task status
const status = await muscle.getTaskStatus(task.id);
console.log('Task status:', status);
```

## Integration

### Dependencies

- None at L1 (standalone execution)

### Integrates With

- **Brain** (core.brain): Receives execution commands
- **Heart** (core.heart): Coordinates resource allocation
- **Heartbeat** (core.heartbeat): Reports execution health

## Development

### Prerequisites

- Node.js 18+
- Docker (optional)

### Local Setup

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Run tests
npm test

# Build
npm run build

# Start
npm start
```

### Testing

```bash
# Run all tests
npm test

# Run unit tests
npm run test:unit

# Run with coverage
npm test -- --coverage
```

## Directory Structure

```
muscle-L1/
├── src/
│   ├── index.ts           # Main entry point
│   ├── executor.ts        # Task executor
│   ├── scheduler.ts       # Task scheduler
│   └── monitor.ts         # Execution monitor
├── tests/
│   ├── unit/              # Unit tests
│   └── integration/       # Integration tests
├── Dockerfile             # Container image
├── package.json           # Node.js dependencies
├── module.yaml            # Module configuration
└── README.md              # This file
```

## Monitoring

### Metrics

- `muscle_tasks_total` - Total tasks executed
- `muscle_tasks_failed` - Failed tasks count
- `muscle_tasks_duration` - Task execution duration
- `muscle_queue_size` - Current queue size
- `muscle_executor_busy` - Active executors

### Logs

All logs are structured in JSON format:

```json
{
  "timestamp": "2025-11-17T04:00:00Z",
  "level": "info",
  "module": "muscle",
  "message": "Task executed successfully",
  "taskId": "task-001",
  "duration": 1234
}
```

## Troubleshooting

### Task Execution Fails

```bash
# Check task status
curl http://localhost:3011/api/v1/tasks/task-001

# Check executor health
curl http://localhost:3011/health

# View logs
docker logs muscle-l1
```

### High Queue Size

- Increase `maxConcurrent` executors
- Check task timeout settings
- Monitor resource availability

## Security

- No external dependencies at L1
- Local execution only
- Basic input validation
- Error sanitization in responses

## Performance

- **Throughput**: ~100 tasks/second (L1)
- **Latency**: <100ms per task
- **Memory**: ~50MB baseline
- **CPU**: Single core sufficient

## Future Enhancements (L2+)

- Distributed task execution
- Advanced scheduling algorithms
- Resource quotas and limits
- Integration with Kubernetes
- Persistent task queue
- Advanced monitoring and tracing

## References

- [Main Documentation](../../README.md)
- [Module Configuration](module.yaml)
- [Source Code](src/)
- [Tests](tests/)

## Support

- **Team**: platform-team@ops-core.io
- **Slack**: #core-muscle
- **Issues**: GitHub Issues

## License

Apache 2.0 - See [LICENSE](../../../LICENSE)

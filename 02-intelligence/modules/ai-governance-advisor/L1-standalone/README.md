# AI Governance Advisor - L1 Standalone Deployment

**Ready-to-deploy** enterprise AI governance system for single-machine environments.

## Architecture Overview

L1-standalone provides a **complete, production-ready** governance advisor that runs on a single machine using Docker Compose. All services are containerized and fully functional.

### Components

```
┌─────────────────────────────────────────────────┐
│          AI Governance Advisor (L1)             │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌──────────────┐      ┌──────────────┐       │
│  │ Web Dashboard│◄─────┤  API Service │       │
│  │  (Port 3000) │      │  (Port 8080) │       │
│  └──────────────┘      └───────┬──────┘       │
│                                 │               │
│  ┌──────────────┬───────────────┴──────┐       │
│  │              │                       │       │
│  │  PostgreSQL  │    Qdrant (Vector)   │       │
│  │  (Database)  │    (RAG Knowledge)   │       │
│  │              │                       │       │
│  └──────────────┴──────────────────────┘       │
│                                                 │
│  ┌──────────────┬──────────────┬──────────┐   │
│  │              │              │          │   │
│  │    NATS      │    Redis     │  Ollama  │   │
│  │  (Events)    │   (Cache)    │  (LLM)   │   │
│  │              │              │          │   │
│  └──────────────┴──────────────┴──────────┘   │
│                                                 │
└─────────────────────────────────────────────────┘
```

## Quick Start (5 minutes)

### Prerequisites

- Docker 20.10+ and Docker Compose 2.0+
- 8GB RAM minimum (16GB recommended)
- 20GB disk space

### 1. Deploy All Services

```bash
cd L1-standalone/
docker-compose up -d
```

This will start:

- PostgreSQL (database with schema auto-initialized)
- Qdrant (vector database for RAG)
- NATS (message bus for events)
- Redis (caching and rate limiting)
- Ollama (local LLM - llama3:8b)
- API Service (Go REST API)
- Web Dashboard (Node.js frontend)

### 2. Wait for Initialization

The Ollama service needs to download the LLM model (4.7GB). Check status:

```bash
# Check all services are healthy
docker-compose ps

# Follow Ollama initialization
docker-compose logs -f ollama-init

# Wait for "Model already exists" or download completion
```

### 3. Access the Dashboard

Open your browser to:

```
http://localhost:3000
```

You'll see:

- Real-time metrics dashboard
- Recent decisions table
- Interactive recommendation tester

### 4. Test the API

**Get a Recommendation:**

```bash
curl -X POST http://localhost:8080/api/v1/advisor/recommend \
  -H "Content-Type: application/json" \
  -d '{
    "context": {
      "event_type": "pull_request",
      "repository": "myorg/myrepo",
      "pull_request_number": 123,
      "changes": [
        {"file": "src/auth.js", "additions": 50, "deletions": 10}
      ]
    }
  }'
```

**Response:**

```json
{
  "recommendation": {
    "action": "approve_with_conditions",
    "confidence": 0.85,
    "risk_level": "medium",
    "reasoning": "Authentication code changes detected. Recommend security review before merge.",
    "evidence": [],
    "alternatives": []
  },
  "decision_id": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2025-11-07T10:30:00Z"
}
```

**Assess Risk:**

```bash
curl -X POST http://localhost:8080/api/v1/advisor/assess-risk \
  -H "Content-Type: application/json" \
  -d '{
    "changes": [
      {"file": "database.sql", "type": "migration"}
    ],
    "context": {},
    "scope": "full"
  }'
```

**Generate Remediation Plan:**

```bash
curl -X POST http://localhost:8080/api/v1/advisor/plan-remediation \
  -H "Content-Type: application/json" \
  -d '{
    "issue": {
      "type": "security_vulnerability",
      "severity": "high",
      "description": "SQL injection vulnerability detected"
    },
    "context": {},
    "constraints": {}
  }'
```

## API Endpoints

| Endpoint                           | Method | Description               |
| ---------------------------------- | ------ | ------------------------- |
| `/health`                          | GET    | Health check              |
| `/api/v1/advisor/recommend`        | POST   | Get AI recommendation     |
| `/api/v1/advisor/assess-risk`      | POST   | Assess risk level         |
| `/api/v1/advisor/plan-remediation` | POST   | Generate remediation plan |
| `/api/v1/decisions`                | GET    | List recent decisions     |
| `/api/v1/decisions/:id`            | GET    | Get specific decision     |
| `/api/v1/metrics/dashboard`        | GET    | Dashboard metrics         |
| `/metrics`                         | GET    | Prometheus metrics        |

## Configuration

All services are configured via environment variables in `docker-compose.yml`.

### Key Configuration Options

**API Service:**

```yaml
environment:
  DATABASE_URL: 'postgresql://advisor:password@postgres:5432/ai_governance'
  QDRANT_URL: 'http://qdrant:6333'
  NATS_URL: 'nats://nats:4222'
  REDIS_URL: 'redis://redis:6379'
  LLM_PROVIDER: 'ollama' # or "openai"
  LLM_MODEL: 'llama3:8b'
  RATE_LIMIT_RPM: '60'
```

**Web Dashboard:**

```yaml
environment:
  API_URL: 'http://api-service:8080'
  PORT: '3000'
```

### Using OpenAI Instead of Ollama

To use OpenAI's API instead of the local LLM:

1. Edit `docker-compose.yml`:

```yaml
api-service:
  environment:
    LLM_PROVIDER: 'openai'
    LLM_ENDPOINT: 'https://api.openai.com/v1'
    OPENAI_API_KEY: 'sk-...' # Your API key
```

2. Remove or comment out the `ollama` and `ollama-init` services.

## Data Persistence

All data is persisted in Docker volumes:

- `postgres_data` - Decisions, assessments, knowledge base
- `qdrant_data` - Vector embeddings for RAG
- `redis_data` - Cache data
- `ollama_data` - LLM models (4.7GB+)

**Backup data:**

```bash
docker-compose down
docker run --rm -v ai-advisor_postgres_data:/data -v $(pwd):/backup alpine \
  tar czf /backup/postgres-backup.tar.gz -C /data .
```

**Restore data:**

```bash
docker volume create ai-advisor_postgres_data
docker run --rm -v ai-advisor_postgres_data:/data -v $(pwd):/backup alpine \
  tar xzf /backup/postgres-backup.tar.gz -C /data
```

## Monitoring

**Check Service Health:**

```bash
# All services status
docker-compose ps

# API health
curl http://localhost:8080/health

# Dashboard health
curl http://localhost:3000/health

# Database connection
docker-compose exec postgres psql -U advisor -d ai_governance -c "SELECT COUNT(*) FROM decisions;"
```

**View Logs:**

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api-service
docker-compose logs -f web-dashboard
```

**Prometheus Metrics:**

```bash
curl http://localhost:8080/metrics
```

## Troubleshooting

### Ollama Model Download Stuck

If the Ollama model download fails or hangs:

```bash
# Restart the init container
docker-compose restart ollama-init

# Or pull manually
docker-compose exec ollama ollama pull llama3:8b
```

### API Service Can't Connect to Database

Check that PostgreSQL is healthy:

```bash
docker-compose logs postgres
docker-compose exec postgres pg_isready -U advisor
```

### Out of Memory

L1-standalone requires at least 8GB RAM. If services are killed:

```bash
# Check Docker resource limits
docker stats

# Increase Docker Desktop memory allocation (Settings > Resources)
```

## Development

### Rebuild After Code Changes

```bash
# Rebuild API service
docker-compose build api-service
docker-compose up -d api-service

# Rebuild web dashboard
docker-compose build web-dashboard
docker-compose up -d web-dashboard
```

### Run Tests

```bash
# API service tests
cd src/api-service
go test ./...

# Integration tests
./run-integration-tests.sh
```

## Architecture Compliance

This L1-standalone implementation follows the **Fractal Architecture** specification:

✅ **Module Structure** - Complete `module.yaml` with metadata
✅ **Capability Declaration** - `.module/capabilities.yaml`
✅ **Dependency Management** - `.module/dependencies.yaml`
✅ **API Contracts** - `.module/contracts/api.yaml` (OpenAPI 3.1)
✅ **Application Container** - Future apps go in `apps/` directory
✅ **Sub-module Ready** - Future sub-modules go in `modules/` directory
✅ **L1 Capability Level** - Single-machine deployment with Docker Compose

## Next Steps

- **Scale to L2-integrated**: Deploy on Kubernetes for production
- **Add Sub-modules**: Implement rag-engine, remediation-advisor, supply-chain-analyzer
- **Add Applications**: Create CLI tool, Slack bot, GitHub App
- **Enable L3-distributed**: Multi-cluster deployment
- **Implement L4-resilient**: HA and disaster recovery
- **Activate L5-autonomous**: Self-healing and AI-driven operations

## License

MIT License - See root LICENSE file

## Support

For issues or questions:

- GitHub Issues: https://github.com/yourorg/ops-core-root-system/issues
- Documentation: /02-intelligence/modules/ai-governance-advisor/README.md

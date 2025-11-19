# Backend Services Module

## Overview
The Backend module provides core business logic, data processing, and service orchestration for the AI governance platform.

## Purpose
- Implement business logic and workflows
- Handle data processing and transformations
- Orchestrate microservices
- Manage background jobs and tasks
- Provide internal APIs for frontend consumption

## Prerequisites
- Python 3.11+
- PostgreSQL 14+
- Redis for caching and job queues
- Message queue (RabbitMQ or Kafka)
- Docker for local development

## Development

### Local Development
```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
pip install -r requirements-dev.txt

# Run development server
uvicorn app.main:app --reload

# Run worker processes
celery -A app.tasks worker --loglevel=info
```

### Testing
```bash
# Run unit tests
pytest tests/unit

# Run integration tests
pytest tests/integration

# Run with coverage
pytest --cov=app --cov-report=html

# Run type checking
mypy app/
```

## Deployment
```bash
# Build Docker image
docker build -t ai-governance-backend:latest .

# Deploy to Kubernetes
kubectl apply -f deploy/

# Run database migrations
alembic upgrade head
```

## Service Architecture

### API Services
```python
# Model management service
from app.services import ModelService

service = ModelService()
model = await service.deploy_model(
    model_id="fraud-detection-v2",
    environment="production",
    config={"replicas": 3}
)
```

### Background Tasks
```python
# Governance compliance check
from app.tasks import check_model_compliance

result = check_model_compliance.delay(
    model_id="fraud-detection-v2"
)
```

### Event Handlers
```python
# Handle model deployment events
@event_handler("model.deployed")
async def on_model_deployed(event):
    await trigger_compliance_scan(event.model_id)
    await update_audit_log(event)
```

## API Endpoints

### Model Management
```bash
# Get model details
GET /api/v1/models/{model_id}

# Update model configuration
PUT /api/v1/models/{model_id}/config

# Trigger model evaluation
POST /api/v1/models/{model_id}/evaluate
```

### Governance Operations
```bash
# Run compliance check
POST /api/v1/governance/compliance-check
{
  "modelId": "fraud-detection-v2",
  "standards": ["iso27001", "gdpr"]
}

# Get audit logs
GET /api/v1/governance/audit-logs?model={model_id}

# Apply policy
POST /api/v1/governance/policies/apply
{
  "policyId": "bias-detection",
  "targetId": "fraud-detection-v2"
}
```

## Database Schema

### Models Table
```sql
CREATE TABLE models (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    version VARCHAR(50) NOT NULL,
    status VARCHAR(50),
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    metadata JSONB
);
```

### Governance Policies Table
```sql
CREATE TABLE governance_policies (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    rules JSONB NOT NULL,
    enforcement_level VARCHAR(50),
    created_at TIMESTAMP
);
```

## Background Jobs
- **Compliance Scanning**: Periodic model compliance checks
- **Audit Log Aggregation**: Collect and process audit events
- **Metric Collection**: Gather performance and governance metrics
- **Notification Delivery**: Send alerts and reports
- **Data Cleanup**: Archive old records and logs

## Performance Optimization
- Database connection pooling
- Redis caching for frequent queries
- Async/await for I/O operations
- Background job processing
- Query optimization and indexing

## Governance Integration
This module integrates with the AI governance framework:
- Authenticates via `01-core/identity`
- Emits events to `01-core/eventing`
- Queries models from `02-intelligence/model-registry`
- Uses shared libraries from `10-shared/libs`
- Monitored via `08-observability/logging`

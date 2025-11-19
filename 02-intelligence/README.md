# 02-intelligence - AI Intelligence Platform

## Overview

The Intelligence Platform provides core AI capabilities including model management, AI agents, prompt governance, and evaluation frameworks for the AI-driven governance system.

## Components

### Model Registry

Central repository for AI models, weights, and configurations.

**Location**: `model-registry/`

**Capabilities**:

- Model versioning and storage
- Model metadata management
- Multi-format support (PyTorch, TensorFlow, ONNX, HuggingFace)
- Model lifecycle management

### AI Agents

Autonomous AI agents for automated decision making and remediation.

**Location**: `agents/`

**Agent Types**:

- **Governance Agent**: Policy evaluation and compliance checking
- **Remediation Agent**: Automated fix generation and application
- **Evaluation Agent**: Quality and safety assessment
- **Decision Support Agent**: RAG-powered decision assistance

### Prompt Policies

Governance and management of AI prompts and templates.

**Location**: `prompt-policies/`

**Features**:

- Versioned prompt templates
- Safety validation
- Performance optimization
- Context management

### Evaluation Suites

Testing and evaluation frameworks for AI components.

**Location**: `eval-suites/`

**Metrics**:

- Accuracy and quality
- Latency and performance
- Cost optimization
- Safety compliance

## Prerequisites

- Python 3.10+
- PyTorch 2.1+
- CUDA 11.8+ (for GPU support)
- 16GB+ RAM recommended

## Installation

```bash
# Install dependencies
pip install -r requirements.txt

# Verify installation
python -c "import torch; print(torch.__version__)"
```

## Development

### Running Tests

```bash
# Run all tests
pytest eval-suites/

# Run specific component tests
pytest eval-suites/test_agents.py

# Run with coverage
pytest --cov=. --cov-report=html
```

### Model Deployment

```bash
# Register a new model
python model-registry/register_model.py \
  --model-path /path/to/model \
  --name governance-llm \
  --version 1.0.0

# Deploy model
python agents/deploy_agent.py \
  --model governance-llm:1.0.0 \
  --agent-type governance
```

### Prompt Management

```bash
# Validate prompts
python prompt-policies/validate.py --all

# Test prompt
python prompt-policies/test_prompt.py \
  --template governance-evaluation \
  --test-data test_cases.json
```

## Configuration

Configure via environment variables or `config.yaml`:

```yaml
model_registry:
  storage_backend: s3
  bucket: ai-models

agents:
  max_concurrent: 10
  timeout_seconds: 300

prompts:
  validation_enabled: true
  max_tokens: 4096
```

## Security

- All models are scanned for vulnerabilities
- Prompts are validated for safety
- Access control via RBAC
- Audit logging enabled

## Monitoring

Metrics available in Grafana dashboard:

- Model inference latency
- Agent success/failure rates
- Prompt token usage
- Cost tracking

## Troubleshooting

### Model Loading Issues

```bash
# Check model availability
python model-registry/list_models.py

# Validate model integrity
python model-registry/validate_model.py --model-id <id>
```

### Agent Failures

```bash
# View agent logs
tail -f logs/agents/*.log

# Debug specific agent
python agents/debug_agent.py --agent-id <id>
```

## Related Documentation

- [Model Registry Guide](model-registry/README.md)
- [Agent Development Guide](agents/README.md)
- [Prompt Engineering Guide](prompt-policies/README.md)
- [Evaluation Framework](eval-suites/README.md)

## Support

- **Team**: ai-engineering-team
- **Email**: ai-engineering@ai-architect-platform.com
- **Slack**: #ai-intelligence

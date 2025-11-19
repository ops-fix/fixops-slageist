# GPT-5.1 (o1) Model Support

## Overview

The AI Architect Platform now supports OpenAI's latest reasoning models from the GPT-5.1 series (o1-preview and o1-mini), alongside enhanced support for GPT-4 Turbo and GPT-4o.

## Supported Models

### GPT-5.1 Series (o1 Models)

#### o1-preview

- **Model ID**: `o1-preview`
- **Registry ID**: `o1-preview-001`
- **Context Window**: 128,000 tokens
- **Reasoning Effort**: High
- **Best For**: Complex reasoning tasks, advanced problem-solving, multi-step analysis
- **Temperature**: 1.0 (fixed by OpenAI)
- **Use Cases**:
  - Complex governance policy evaluation
  - Multi-step security analysis
  - Advanced remediation planning
  - Strategic decision support

#### o1-mini

- **Model ID**: `o1-mini`
- **Registry ID**: `o1-mini-001`
- **Context Window**: 65,536 tokens
- **Reasoning Effort**: Medium
- **Best For**: Efficient reasoning tasks, code analysis, moderate complexity problems
- **Temperature**: 1.0 (fixed by OpenAI)
- **Use Cases**:
  - Code review and analysis
  - Compliance checking
  - Quick remediation suggestions
  - Cost-effective reasoning tasks

### GPT-4 Series

#### GPT-4o (Optimized)

- **Model ID**: `gpt-4o`
- **Registry ID**: `gpt-4o-001`
- **Context Window**: 128,000 tokens
- **Best For**: High-performance general-purpose tasks
- **Temperature**: 0.7 (configurable)

#### GPT-4 Turbo

- **Model ID**: `gpt-4-turbo`
- **Registry ID**: `gpt-4-turbo-001`
- **Context Window**: 128,000 tokens
- **Best For**: Large context tasks, document analysis
- **Temperature**: 0.7 (configurable)

#### GPT-4 (Standard)

- **Model ID**: `gpt-4`
- **Registry ID**: `gpt-4-001`
- **Context Window**: 8,192 tokens
- **Best For**: Standard reasoning and generation tasks
- **Temperature**: 0.7 (configurable)

#### GPT-3.5 Turbo

- **Model ID**: `gpt-3.5-turbo`
- **Registry ID**: `gpt-3.5-turbo-001`
- **Context Window**: 4,096 tokens
- **Best For**: Fast, cost-effective tasks
- **Temperature**: 0.5 (configurable)

## Configuration

### Environment Variables

Add these to your `.env` file:

```bash
# OpenAI Configuration
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_MODEL=gpt-4
# Options: gpt-4, gpt-4-turbo, gpt-4o, o1-preview, o1-mini, gpt-3.5-turbo
OPENAI_BASE_URL=https://api.openai.com/v1
AI_TEMPERATURE=0.7
AI_MAX_TOKENS=4096
```

### Model Registry API

Access models via the Model Registry Service:

```bash
# Quick access endpoints
GET http://localhost:3020/models/quick/gpt-4
GET http://localhost:3020/models/quick/gpt-4-turbo
GET http://localhost:3020/models/quick/gpt-4o
GET http://localhost:3020/models/quick/o1-preview
GET http://localhost:3020/models/quick/o1-mini

# List all models
GET http://localhost:3020/models

# Get specific model
GET http://localhost:3020/models/o1-preview-001

# Get model deployments
GET http://localhost:3020/deployments?modelId=o1-preview-001
```

### AI Agents Configuration

Update agent configuration to use new models:

```typescript
const agent: AgentConfig = {
  id: 'reasoning-agent',
  name: 'Advanced Reasoning Agent',
  type: 'decision-support',
  model: 'o1-preview', // Use GPT-5.1 for complex reasoning
  temperature: 1.0, // Fixed for o1 models
  maxTokens: 32000,
  tools: ['policy-analysis', 'risk-assessment'],
};
```

### Kubernetes CRD

Use o1 models in SLA monitoring:

```yaml
apiVersion: fixops.io/v1alpha1
kind: SLAMonitor
metadata:
  name: critical-service-monitor
spec:
  target:
    type: deployment
    selector:
      app: critical-service
  threshold:
    metric: availability
    value: 99.99
    comparison: greaterThan
  window: 24h
  aiAnalysis:
    enabled: true
    model: o1-preview # Use GPT-5.1 for advanced analysis
    autoRemediation: false
    remediationApproval: manual
```

**Note**: To use the new models (gpt-4-turbo, gpt-4o, o1-preview, o1-mini) in the SLAMonitor CRD, you need to manually update the enum in the CRD definition at `01-core/fixops-slageist/fixops-slageist-L2/crds/slamonitor-crd.yaml`.

Update line 70 to include all models:

```yaml
enum:
  ['gpt-4', 'gpt-4-turbo', 'gpt-4o', 'o1-preview', 'o1-mini', 'gpt-3.5-turbo', 'claude-3-sonnet']
```

### Helm Configuration

Update `values.yaml` for Helm deployments:

```yaml
ai:
  provider: openai
  openai:
    apiKey: 'sk-your-api-key'
    model: o1-preview
    maxTokens: 32000
    temperature: 1.0
```

## Best Practices

### When to Use o1-preview

Use o1-preview for:

- **Complex Multi-Step Reasoning**: Tasks requiring multiple logical steps
- **Critical Decisions**: High-stakes governance or security decisions
- **Advanced Analysis**: Deep code analysis, architecture reviews
- **Strategic Planning**: Long-term remediation strategies

**Note**: o1-preview is more expensive and slower due to extended reasoning time.

### When to Use o1-mini

Use o1-mini for:

- **Code Review**: Efficient code analysis and suggestions
- **Quick Reasoning**: Moderate complexity problems
- **Compliance Checks**: Policy validation and compliance verification
- **Cost-Sensitive Tasks**: Balance between reasoning capability and cost

### When to Use GPT-4o or GPT-4 Turbo

Use GPT-4o/Turbo for:

- **Large Context**: Processing large documents or codebases
- **General Purpose**: Standard generation and analysis tasks
- **Real-Time Responses**: When speed is important
- **Variable Temperature**: When you need fine-tuned creativity control

### When to Use GPT-3.5 Turbo

Use GPT-3.5 Turbo for:

- **Simple Tasks**: Basic text generation or analysis
- **High Volume**: Many lightweight requests
- **Development**: Testing and development environments
- **Cost Optimization**: Budget-constrained scenarios

## Pricing Considerations

| Model         | Input Cost | Output Cost | Speed     | Reasoning Quality |
| ------------- | ---------- | ----------- | --------- | ----------------- |
| o1-preview    | $$$$$      | $$$$$       | Slow      | Excellent         |
| o1-mini       | $$$        | $$$         | Medium    | Very Good         |
| gpt-4o        | $$         | $$          | Fast      | Very Good         |
| gpt-4-turbo   | $$$        | $$$         | Fast      | Very Good         |
| gpt-4         | $$$        | $$$         | Medium    | Very Good         |
| gpt-3.5-turbo | $          | $           | Very Fast | Good              |

**Note**: o1 models have higher costs due to extended reasoning time. Use strategically for complex tasks.

## Migration Guide

### Upgrading from GPT-4 to o1-preview

1. **Update Environment Variables**:

   ```bash
   OPENAI_MODEL=o1-preview
   ```

2. **Adjust Temperature** (if manually set):

   ```typescript
   // o1 models use fixed temperature of 1.0
   temperature: 1.0;
   ```

3. **Increase Token Limits** (optional):

   ```bash
   AI_MAX_TOKENS=32000  # Take advantage of larger context
   ```

4. **Update Agent Configurations**:
   - Select critical agents for o1-preview upgrade
   - Keep non-critical agents on GPT-4 or o1-mini
   - Monitor costs and performance

### Testing New Models

1. **Model Registry Health Check**:

   ```bash
   curl http://localhost:3020/health
   curl http://localhost:3020/models/quick/o1-preview
   ```

2. **Test Agent with New Model**:

   ```bash
   curl -X POST http://localhost:3002/agents/test \
     -H "Content-Type: application/json" \
     -d '{
       "model": "o1-preview",
       "prompt": "Analyze this governance policy...",
       "temperature": 1.0
     }'
   ```

3. **Monitor Performance**:
   - Check response times
   - Monitor token usage
   - Evaluate reasoning quality
   - Track costs

## Troubleshooting

### Model Not Available

If you get a "model not found" error:

1. Check OpenAI API key has access to the model
2. Verify model is available in your OpenAI organization
3. Check model registry is running: `curl http://localhost:3020/health`
4. Restart model registry service

### High Latency

o1 models have higher latency due to reasoning time:

1. **Expected**: 20-60 seconds for complex reasoning
2. **Use Async Processing**: Implement async patterns for o1 queries
3. **Consider o1-mini**: Use o1-mini for faster responses
4. **Cache Results**: Cache common reasoning patterns

### Cost Management

To manage costs:

1. **Use Model Tiers**: Reserve o1-preview for critical tasks
2. **Set Token Limits**: Limit max_tokens to control costs
3. **Implement Caching**: Cache frequent queries
4. **Monitor Usage**: Track API usage and costs
5. **Fallback Strategy**: Configure fallback to cheaper models

## API Reference

### Model Registry Endpoints

```bash
# Get all models
GET /models

# Get specific model
GET /models/:modelId

# Search models
GET /models/search?type=reasoning&tags=openai,gpt-5.1

# Get model stats
GET /stats

# Quick access
GET /models/quick/o1-preview
GET /models/quick/o1-mini
GET /models/quick/gpt-4o
GET /models/quick/gpt-4-turbo
GET /models/quick/gpt-4
```

### AI Agents Service Endpoints

```bash
# List agents
GET /agents

# Create task with specific model
POST /tasks
{
  "agentId": "reasoning-agent",
  "type": "policy-analysis",
  "input": {
    "policy": "...",
    "context": "..."
  },
  "model": "o1-preview"
}

# Get task status
GET /tasks/:taskId
```

## Support and Resources

- **OpenAI Documentation**: https://platform.openai.com/docs/models
- **Model Registry Service**: `02-intelligence/model-registry/`
- **AI Agents Service**: `02-intelligence/agents/`
- **Configuration Reference**: `/CONFIGURATION_REFERENCE.md`

## Changelog

### 2025-11-17

- ✅ Added support for o1-preview and o1-mini models
- ✅ Added support for gpt-4o and gpt-4-turbo
- ✅ Updated model registry with new models
- ✅ Updated CRD and Helm charts
- ✅ Updated documentation and configuration examples

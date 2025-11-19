# AI Agents Module

## Overview
Autonomous AI agents that perform governance, security, and platform management tasks.

## Purpose
- Execute automated governance decisions
- Perform code reviews and security scans
- Suggest and apply remediations
- Learn from past decisions (reinforcement learning)
- Coordinate multi-agent workflows

## Agent Types
1. **Policy Evaluator Agent** - Evaluates policy compliance
2. **Remediation Agent** - Applies automated fixes
3. **Code Review Agent** - Reviews PRs and suggests improvements
4. **Security Scanner Agent** - Detects vulnerabilities

## Prerequisites
- LLM inference endpoint (OpenAI API, local LLM, or Anthropic)
- Vector database for RAG (Pinecone, Weaviate, or Qdrant)
- Decision logging storage

## Development
```bash
# Install dependencies
pip install -r requirements.txt

# Run agent locally
python -m agents.policy_evaluator --config config.yaml

# Run tests
pytest tests/agents/
```

## Agent Configuration
```yaml
agent:
  name: policy-evaluator
  model: gpt-4
  temperature: 0.1
  max_tokens: 2000
  decision_threshold: 0.85
  logging:
    level: INFO
    log_decisions: true
```

## Safety & Governance
- All agent decisions logged to `03-ai-governance/rag-decision-support`
- Decisions below confidence threshold require human approval
- Actions constrained by safety policies from `02-intelligence/prompt-policies`
- Audit trail maintained for all autonomous actions

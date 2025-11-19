# AI Governance Module

## Overview

The AI Governance module provides AI-driven policy evaluation, decision support, and auto-remediation capabilities for the platform. It implements governance-as-code with RAG (Retrieval-Augmented Generation) enhanced decision making.

## Architecture

```
03-ai-governance/
├── policy-evaluator/       # Policy evaluation engine
│   ├── opa/               # Open Policy Agent rules
│   ├── kyverno/           # Kyverno policies
│   └── conftest/          # Conftest tests
├── rag-decision-support/   # RAG-based decision system
├── auto-remediation/       # Automated remediation engine
└── governance-metadata/    # Governance metadata store
```

## Components

### Policy Evaluator

Evaluates governance policies using multiple engines:

- **OPA/Rego**: General-purpose policy language
- **Kyverno**: Kubernetes-native policies
- **Conftest**: Configuration testing

### RAG Decision Support

AI-powered decision support system that:

- Retrieves relevant documentation and policies
- Generates context-aware recommendations
- Logs all decisions with confidence scores
- Requires human review for low-confidence decisions

### Auto-Remediation

Automated remediation engine with three levels:

- **Level A**: Generate PR only (requires human approval)
- **Level B**: Auto-merge with validation (high confidence)
- **Level C**: Auto-merge and auto-delete (whitelist only)

### Governance Metadata

Central metadata store for:

- Policy definitions
- Compliance requirements
- Audit trails
- Decision logs

## Quick Start

### Prerequisites

- Node.js 18+
- Docker (for OPA)
- kubectl (for Kyverno)

### Installation

```bash
# Install OPA
curl -L -o opa https://openpolicyagent.org/downloads/latest/opa_linux_amd64
chmod +x opa
sudo mv opa /usr/local/bin/

# Install Conftest
brew install conftest  # macOS
# or
wget https://github.com/open-policy-agent/conftest/releases/download/v0.45.0/conftest_0.45.0_Linux_x86_64.tar.gz
tar xzf conftest_0.45.0_Linux_x86_64.tar.gz
sudo mv conftest /usr/local/bin/
```

### Running Policy Evaluation

```bash
# Test OPA policies
opa test policy-evaluator/opa/

# Run Conftest tests
conftest test deployment.yaml -p policy-evaluator/conftest/

# Validate Kyverno policies
kubectl apply -f policy-evaluator/kyverno/ --dry-run=server
```

### Running Auto-Remediation

```bash
# Dry-run mode (Level A)
./auto-remediation/engine --mode=dry-run --type=dependencies

# Automated mode (Level B)
./auto-remediation/engine --mode=auto --confidence=0.85
```

## Development

### Adding New Policies

1. Create policy file in appropriate directory:
   - OPA: `policy-evaluator/opa/my-policy.rego`
   - Kyverno: `policy-evaluator/kyverno/my-policy.yaml`

2. Add tests:
   - OPA: `policy-evaluator/opa/my-policy_test.rego`
   - Conftest: `policy-evaluator/conftest/tests/`

3. Update metadata in `module.yaml`

### Testing

```bash
# Run all policy tests
make test-policies

# Test specific policy
opa test policy-evaluator/opa/namespace_naming.rego

# Validate all policies
make validate-policies
```

## Configuration

### RAG Decision Support

Configure in `rag-decision-support/config.yaml`:

```yaml
confidence_threshold: 0.85
retrieval:
  max_documents: 10
  similarity_threshold: 0.7
decision_log:
  enabled: true
  path: governance-metadata/decision-logs/
```

### Auto-Remediation Levels

Configure in `auto-remediation/levels.yaml`:

```yaml
levels:
  A:
    auto_merge: false
    description: 'PR generation only'
  B:
    auto_merge: true
    requires:
      - validation_passed
      - confidence >= 0.85
  C:
    auto_merge: true
    auto_delete: true
    whitelist_only: true
```

## Monitoring

Governance metrics available in Grafana:

- Policy evaluation success rate
- Auto-remediation execution count
- Decision confidence distribution
- Compliance status by policy

Dashboard: `08-observability/grafana/dashboards/governance.json`

## Troubleshooting

### Policy evaluation failing

```bash
# Check OPA syntax
opa check policy-evaluator/opa/

# Validate against schema
conftest verify -p policy-evaluator/conftest/
```

### RAG decisions low confidence

- Review retrieved documents quality
- Adjust similarity threshold
- Add more context to prompts

## References

- [OPA Documentation](https://www.openpolicyagent.org/docs/)
- [Kyverno Documentation](https://kyverno.io/docs/)
- [Conftest Documentation](https://www.conftest.dev/)
- [Module Architecture](../12-documentation/design-decisions/governance-architecture.md)

## Contributing

See main [CONTRIBUTING.md](../CONTRIBUTING.md) for guidelines.

## License

Apache 2.0 - See [LICENSE](../LICENSE)

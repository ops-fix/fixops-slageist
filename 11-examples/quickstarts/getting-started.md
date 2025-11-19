# Quickstart: AI Governance Platform

## Overview

This quickstart guide will help you set up and run the AI Governance Platform in under 10 minutes.

## Prerequisites

- Docker 20+
- Kubernetes 1.25+ (minikube, kind, or cloud cluster)
- Node.js 18+
- Go 1.21+ (optional, for building from source)

## Quick Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/root-gov-dev/ops-core-root-system.git
cd ops-core-root-system
```

### Step 2: Install Dependencies

```bash
# Install Node.js dependencies
npm ci

# Or with pnpm
pnpm install
```

### Step 3: Run E2E Tests

```bash
# Verify everything is working
./13-testing/e2e/run.sh
```

Expected output:

```
🎉 All E2E Tests Passed!
Total: 8/8 tests passed
```

### Step 4: Deploy to Kubernetes (Optional)

```bash
# Create namespace
kubectl create namespace ai-governance

# Apply governance policies
kubectl apply -f 03-ai-governance/policy-evaluator/kyverno/

# Deploy observability stack
kubectl apply -f 08-observability/
```

## Try It Out

### 1. Test Policy Evaluation

```bash
cd 03-ai-governance/policy-evaluator

# Test valid namespace
cat > test-namespace.yaml << EOF
apiVersion: v1
kind: Namespace
metadata:
  name: prod-myapp
  labels:
    team: platform
    environment: production
    owner: platform-team
EOF

# Evaluate with OPA (if installed)
opa test opa/ -v

# Or with Conftest (if installed)
conftest test test-namespace.yaml -p conftest/
```

### 2. Run Auto-Remediation

```bash
cd 03-ai-governance/auto-remediation

# Build the engine
go build -o auto-remediate main.go

# Run in dry-run mode
./auto-remediate --dry-run --level A --confidence 0.85
```

### 3. Transform Documents with Artifactify

```bash
cd 10-shared/cli/artifactify

# Create a test document
echo "# Test Policy Document" > test.md

# Transform to YAML
node cli.js test.md --format yaml --output ./output

# Check the output
cat ./output/test.yaml
```

### 4. View Observability Dashboards

If you deployed to Kubernetes:

```bash
# Port-forward Grafana
kubectl port-forward -n observability svc/grafana 3000:3000

# Open http://localhost:3000
# Import dashboard from 08-observability/telemetry/grafana/naming_governance.json
```

## What's Next?

### Customize Policies

Edit policies in `03-ai-governance/policy-evaluator/opa/`:

```rego
package governance.custom

deny[msg] {
    input.kind == "Deployment"
    not input.spec.replicas >= 2
    msg := "Deployments must have at least 2 replicas"
}
```

### Add RAG Prompts

Add custom prompts in `03-ai-governance/rag-decision-support/prompt-templates.md`

### Create Workflows

Add custom workflows in `06-devops/pipelines/`:

```yaml
name: Custom Workflow
on: [push]
jobs:
  custom-job:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4.2.2
      # Your custom steps
```

### Monitor Metrics

View metrics in Prometheus:

- `governance_policy_violations_total`
- `governance_remediation_confidence`
- `sbom_generation_successes_total`

## Troubleshooting

### OPA/Conftest not found

Install them:

```bash
# OPA
curl -L -o opa https://openpolicyagent.org/downloads/latest/opa_linux_amd64
chmod +x opa && sudo mv opa /usr/local/bin/

# Conftest
wget https://github.com/open-policy-agent/conftest/releases/download/v0.45.0/conftest_0.45.0_Linux_x86_64.tar.gz
tar xzf conftest_0.45.0_Linux_x86_64.tar.gz
sudo mv conftest /usr/local/bin/
```

### Go build fails

Ensure Go 1.21+ is installed:

```bash
go version  # Should show 1.21 or higher
```

### Tests fail

Check prerequisites:

```bash
node --version  # 18+
python3 --version  # 3.8+
jq --version  # any version
```

## Architecture Overview

```
┌─────────────────────────────────────────────┐
│          AI Governance Platform             │
├─────────────────────────────────────────────┤
│                                             │
│  ┌──────────────┐    ┌─────────────────┐  │
│  │  Policies    │───▶│  RAG Decision   │  │
│  │  (OPA/Kyv)   │    │  Support        │  │
│  └──────────────┘    └─────────────────┘  │
│         │                      │            │
│         ▼                      ▼            │
│  ┌──────────────────────────────────────┐  │
│  │      Auto-Remediation Engine         │  │
│  │  (Level A / B / C automation)        │  │
│  └──────────────────────────────────────┘  │
│         │                                   │
│         ▼                                   │
│  ┌──────────────────────────────────────┐  │
│  │    Observability & Audit Logging     │  │
│  │  (Prometheus, Grafana, Logs)         │  │
│  └──────────────────────────────────────┘  │
│                                             │
└─────────────────────────────────────────────┘
```

## Resources

- [Full Documentation](../12-documentation/docs-site/)
- [Architecture Decisions](../12-documentation/design-decisions/)
- [Migration Guide](../MIGRATION_README.md)
- [API Reference](../04-platform/platform-apis/)

## Support

- GitHub Issues: https://github.com/root-gov-dev/ops-core-root-system/issues
- Email: support@ai-architect-platform.com
- Documentation: https://docs.ai-architect-platform.com

---

**Time to Complete**: ~10 minutes  
**Difficulty**: Beginner  
**Last Updated**: 2025-11-06

# FixOpsSLAgeist L2-Kubernetes

**Cloud-Native SLA Monitoring with AI-Powered Auto-Remediation**

## Overview

L2 brings FixOpsSLAgeist to Kubernetes with enterprise-grade scalability, high availability, and cloud-native best practices.

## Key Features

- 🎯 **Custom Resource Definitions (CRDs)**: Native Kubernetes SLA monitoring
- 🤖 **Kubernetes Operator**: Automated SLA management
- 📊 **Integrated Monitoring**: Prometheus + Grafana dashboards
- 🔄 **Auto-Remediation**: AI-powered automatic fixes
- 📈 **Horizontal Scaling**: Auto-scale based on load
- 🔒 **Security**: RBAC, Pod Security, Network Policies

## Quick Start

### Install via Helm

```bash
# Add Helm repo (future)
helm repo add fixops https://charts.fixops.io
helm repo update

# Install with default values
helm install fixops-slageist fixops/fixops-slageist \
  --namespace fixops-system \
  --create-namespace

# Or install from source
cd 01-core/fixops-slageist/fixops-slageist-L2/helm
helm install fixops-slageist . \
  --namespace fixops-system \
  --create-namespace \
  --set ai.openai.apiKey="sk-..." \
  --set ingress.hosts[0].host=sla.yourdomain.com
```

## Configuration

### AI Provider Setup

```yaml
ai:
  provider: openai
  openai:
    apiKey: "sk-..."  # OpenAI API key
    model: gpt-4

  # Fallback to Anthropic
  fallback:
    enabled: true
    provider: anthropic
```

### Enable Auto-Remediation

```yaml
autoRemediation:
  enabled: true
  approvalRequired: true  # Require manual approval
  dryRun: false          # Set true for testing
```

## Create SLA Monitor

```yaml
apiVersion: fixops.io/v1alpha1
kind: SLAMonitor
metadata:
  name: api-availability
  namespace: production
spec:
  target:
    type: deployment
    selector:
      app: api-server
    namespace: production

  threshold:
    metric: availability
    value: 99.9
    comparison: greaterThan
    unit: percent

  window: 24h

  aiAnalysis:
    enabled: true
    model: gpt-4
    autoRemediation: false
    remediationApproval: manual

  alerting:
    channels:
      - type: slack
        config:
          webhookUrl: https://hooks.slack.com/...
          channel: "#sla-alerts"
      - type: pagerduty
        config:
          integrationKey: xxx
    severity: P1
```

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Kubernetes Cluster                    │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────┐      ┌──────────────┐                │
│  │ SLA Monitor  │─────▶│   Operator   │                │
│  │     CRD      │      │  (Controller) │                │
│  └──────────────┘      └──────┬───────┘                │
│                               │                          │
│                               ▼                          │
│  ┌──────────────┐      ┌──────────────┐                │
│  │  Prometheus  │◀─────│   AI Engine  │                │
│  │   Metrics    │      │  (GPT-4/Claude)               │
│  └──────────────┘      └──────┬───────┘                │
│                               │                          │
│                               ▼                          │
│  ┌──────────────┐      ┌──────────────┐                │
│  │   Grafana    │      │ Auto-Remedy  │                │
│  │  Dashboard   │      │   Service    │                │
│  └──────────────┘      └──────────────┘                │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

## Monitoring

Access Grafana dashboard:

```bash
kubectl port-forward -n fixops-system svc/grafana 3000:80
# Open http://localhost:3000
# Default: admin / admin
```

## Pricing

**L2-Kubernetes Tier**
- **Pricing**: $5,000/month base + $50/monitored service
- **Includes**:
  - Up to 100 SLA monitors
  - Kubernetes operator
  - Basic AI analysis (GPT-3.5)
  - Community support

**Professional Upgrade**: +$10,000/month
- GPT-4 analysis
- Auto-remediation
- Priority support
- Custom integrations

## Commercial License Required

L2-Kubernetes requires a commercial license for production use.

**Trial**: 30-day free trial available
**Contact**: sales@fixops.io

---

**Next Level**: [L3-Enterprise](../L3-enterprise/) - Multi-tenancy, SSO, Compliance

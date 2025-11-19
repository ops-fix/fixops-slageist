# GitOps Flux Module

## Overview
The GitOps Flux module provides Flux CD configurations and manifests for automated, declarative deployments of the AI governance platform using GitOps principles.

## Purpose
- Enable GitOps-based continuous deployment
- Manage infrastructure as code
- Automate deployment synchronization
- Handle multi-environment deployments
- Implement progressive delivery strategies

## Prerequisites
- Kubernetes cluster (v1.24+)
- Flux CLI installed
- Git repository with write access
- GitHub/GitLab personal access token
- kubectl configured

## Development

### Local Development
```bash
# Install Flux CLI
curl -s https://fluxcd.io/install.sh | sudo bash

# Bootstrap Flux in cluster
flux bootstrap github \
  --owner=your-org \
  --repository=ai-governance-platform \
  --branch=main \
  --path=./clusters/development \
  --personal
```

### Testing
```bash
# Validate manifests
flux check

# Dry-run reconciliation
flux diff kustomization apps --path ./apps

# Validate Helm releases
flux diff helmrelease platform-apis
```

## Deployment

### Bootstrap Environments
```bash
# Development
flux bootstrap github \
  --owner=your-org \
  --repository=ai-governance-platform \
  --branch=main \
  --path=./clusters/development

# Production
flux bootstrap github \
  --owner=your-org \
  --repository=ai-governance-platform \
  --branch=main \
  --path=./clusters/production
```

## Repository Structure
```
gitops-flux/
├── clusters/
│   ├── development/
│   │   ├── flux-system/
│   │   ├── infrastructure/
│   │   └── apps/
│   ├── staging/
│   └── production/
├── infrastructure/
│   ├── sources/
│   ├── configs/
│   └── controllers/
└── apps/
    ├── base/
    └── overlays/
```

## Flux Resources

### GitRepository Source
```yaml
apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata:
  name: ai-governance-platform
  namespace: flux-system
spec:
  interval: 1m
  url: https://github.com/your-org/ai-governance-platform
  ref:
    branch: main
  secretRef:
    name: github-credentials
```

### Kustomization
```yaml
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: platform-apps
  namespace: flux-system
spec:
  interval: 10m
  sourceRef:
    kind: GitRepository
    name: ai-governance-platform
  path: ./apps/production
  prune: true
  validation: client
  healthChecks:
    - apiVersion: apps/v1
      kind: Deployment
      name: platform-api
      namespace: ai-governance
```

### HelmRelease
```yaml
apiVersion: helm.toolkit.fluxcd.io/v2beta1
kind: HelmRelease
metadata:
  name: platform-apis
  namespace: ai-governance
spec:
  interval: 5m
  chart:
    spec:
      chart: platform-apis
      version: 1.0.0
      sourceRef:
        kind: HelmRepository
        name: ai-governance-charts
  values:
    replicaCount: 3
    image:
      repository: ghcr.io/ai-governance/platform-apis
      tag: v1.0.0
```

### Notification
```yaml
apiVersion: notification.toolkit.fluxcd.io/v1beta1
kind: Alert
metadata:
  name: deployment-alerts
  namespace: flux-system
spec:
  providerRef:
    name: slack
  eventSeverity: info
  eventSources:
    - kind: Kustomization
      name: '*'
    - kind: HelmRelease
      name: '*'
```

## Progressive Delivery

### Canary Deployment
```yaml
apiVersion: flagger.app/v1beta1
kind: Canary
metadata:
  name: platform-api
  namespace: ai-governance
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: platform-api
  progressDeadlineSeconds: 60
  service:
    port: 8443
  analysis:
    interval: 1m
    threshold: 5
    maxWeight: 50
    stepWeight: 10
    metrics:
      - name: request-success-rate
        thresholdRange:
          min: 99
      - name: request-duration
        thresholdRange:
          max: 500
```

## Secret Management
```bash
# Seal secrets for Git storage
kubeseal --format=yaml < secret.yaml > sealed-secret.yaml

# SOPS encryption
sops --encrypt --in-place secret.yaml
```

## Operations

### Check Status
```bash
# Check Flux components
flux check

# Get all Flux resources
flux get all

# Watch reconciliation
flux get kustomizations --watch
```

### Suspend/Resume
```bash
# Suspend reconciliation
flux suspend kustomization apps

# Resume reconciliation
flux resume kustomization apps
```

### Force Reconciliation
```bash
# Force reconcile
flux reconcile kustomization apps --with-source

# Force Helm release update
flux reconcile helmrelease platform-apis
```

## Governance Integration
This module integrates with the AI governance framework:
- Deploys operators from `04-platform/operators`
- Uses CI templates from `06-devops/ci-templates`
- Manages secrets via `07-security/secrets-operator-integration`
- Monitored via `08-observability`

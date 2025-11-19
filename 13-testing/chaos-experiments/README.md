# Chaos Experiments Module

## Overview
Chaos engineering experiments using Chaos Mesh and Litmus for testing platform resilience and failure scenarios.

## Purpose
- Test system resilience
- Validate failure recovery
- Identify weaknesses
- Improve reliability
- Build confidence in disaster recovery

## Prerequisites
- Kubernetes cluster
- Chaos Mesh or Litmus installed
- Monitoring and alerting configured

## Development
```bash
# Install Chaos Mesh
helm install chaos-mesh chaos-mesh/chaos-mesh

# Install Litmus
kubectl apply -f https://litmuschaos.github.io/litmus/litmus-operator-v2.0.0.yaml
```

## Chaos Experiments

### Pod Failure
```yaml
apiVersion: chaos-mesh.org/v1alpha1
kind: PodChaos
metadata:
  name: pod-failure-test
spec:
  action: pod-failure
  mode: one
  selector:
    namespaces:
      - ai-governance
    labelSelectors:
      app: platform-api
  duration: '30s'
  scheduler:
    cron: '@hourly'
```

### Network Chaos
```yaml
apiVersion: chaos-mesh.org/v1alpha1
kind: NetworkChaos
metadata:
  name: network-delay
spec:
  action: delay
  mode: all
  selector:
    namespaces:
      - ai-governance
  delay:
    latency: '100ms'
    correlation: '100'
  duration: '1m'
```

### Stress Testing
```yaml
apiVersion: chaos-mesh.org/v1alpha1
kind: StressChaos
metadata:
  name: memory-stress
spec:
  mode: one
  selector:
    namespaces:
      - ai-governance
  stressors:
    memory:
      workers: 4
      size: '256MB'
  duration: '2m'
```

## Running Experiments
```bash
# Apply experiment
kubectl apply -f experiments/pod-failure.yaml

# Check status
kubectl get podchaos

# View results
kubectl describe podchaos pod-failure-test
```

## Governance Integration
Tests operators from `04-platform/operators`, monitored via `08-observability/logging` and `08-observability/tracing`.

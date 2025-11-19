# L5 Advanced Baseline Integration Guide

## 🎯 Overview

This guide explains how to integrate the L5 Advanced Baseline into your existing Kubernetes infrastructure and CI/CD pipelines.

## 📋 Prerequisites

### Infrastructure Requirements

- Kubernetes cluster v1.26 or higher
- Cluster admin access for initial setup
- Sufficient cluster resources (see namespace.yaml for quotas)

### Tool Requirements

- `kubectl` v1.26+
- `helm` v3.0+ (optional, for package management)
- `jq` (for JSON processing)
- `yq` (for YAML processing)

### Monitoring Stack (Recommended)

- Prometheus (for metrics)
- Grafana (for visualization)
- Jaeger (for distributed tracing)
- Fluentd/Elasticsearch (for log aggregation)

## 🔄 Integration Steps

### Step 1: Deploy L5 Baseline

#### Quick Deploy

```bash
cd deployment/k8s-l5-advanced-baseline
./deploy-l5-baseline.sh
```

#### Manual Deploy

```bash
# Deploy in order
kubectl apply -f namespace.yaml
kubectl apply -f advanced-security-policies.yaml
kubectl apply -f cicd-automation-policies.yaml
kubectl apply -f autonomy-self-healing.yaml
kubectl apply -f advanced-observability.yaml
```

### Step 2: Configure CI/CD Integration

#### GitHub Actions Integration

Update your CI/CD workflows to reference L5 policies:

```yaml
# .github/workflows/ci-pipeline.yml
env:
  K8S_NAMESPACE: intelligent-hyperautomation-l5-advanced
  SECURITY_LEVEL: advanced

jobs:
  security-scan:
    runs-on: ubuntu-latest
    steps:
      - name: Run security scans
        run: |
          npm run ai-threat-detection
          npm run evaluate-security-gates
          npm run generate-security-compliance
```

#### ArgoCD Integration

```yaml
# argocd/l5-application.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: l5-advanced-baseline
  namespace: argocd
spec:
  project: platform-governance
  source:
    repoURL: https://github.com/root-gov-dev/regulatory-agency-proxy.git
    targetRevision: main
    path: deployment/k8s-l5-advanced-baseline
  destination:
    server: https://kubernetes.default.svc
    namespace: intelligent-hyperautomation-l5-advanced
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

### Step 3: Configure Observability

#### Prometheus Integration

```yaml
# prometheus/scrape-config.yaml
- job_name: 'l5-advanced-workloads'
  kubernetes_sd_configs:
    - role: pod
      namespaces:
        names:
          - intelligent-hyperautomation-l5-advanced
  relabel_configs:
    - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
      action: keep
      regex: true
```

#### Grafana Dashboards

Import the L5 monitoring dashboards from the observability configuration.

### Step 4: Enable Self-Healing

The L5 baseline includes automatic self-healing capabilities. To enable:

```bash
# Verify HPA is deployed
kubectl get hpa -n intelligent-hyperautomation-l5-advanced

# Check self-healing configuration
kubectl get configmap l5-autonomy-config -n intelligent-hyperautomation-l5-advanced -o yaml
```

## 🔍 Verification

### Run Validation Script

```bash
./scripts/validate-l5-baseline.sh
```

### Manual Verification

```bash
# Check all resources
kubectl get all -n intelligent-hyperautomation-l5-advanced

# Verify security policies
kubectl get networkpolicy,role,rolebinding -n intelligent-hyperautomation-l5-advanced

# Check configurations
kubectl get configmap -n intelligent-hyperautomation-l5-advanced
```

## 🔐 Security Configuration

### Update Secrets

Replace placeholder secrets with actual credentials:

```bash
# Create sealed secret for CI/CD credentials
kubectl create secret generic l5-cicd-credentials \
  --from-literal=github-token=YOUR_TOKEN \
  --from-literal=registry-username=YOUR_USERNAME \
  --from-literal=registry-password=YOUR_PASSWORD \
  --namespace=intelligent-hyperautomation-l5-advanced \
  --dry-run=client -o yaml | kubeseal -o yaml > sealed-secret.yaml

kubectl apply -f sealed-secret.yaml
```

### Configure Network Policies

Customize network policies for your specific requirements:

```yaml
# custom-network-policy.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: l5-custom-allow
  namespace: intelligent-hyperautomation-l5-advanced
spec:
  podSelector:
    matchLabels:
      app: your-app
  policyTypes:
    - Egress
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: backend-service
      ports:
        - protocol: TCP
          port: 8080
```

## 📊 Monitoring & Alerting

### Key Metrics to Monitor

1. **Security Metrics**
   - Network policy violations
   - Failed authentication attempts
   - Vulnerability scan results

2. **Performance Metrics**
   - Pod CPU/Memory utilization
   - Request latency (P95, P99)
   - Error rates

3. **Autonomy Metrics**
   - Auto-scaling events
   - Self-healing actions
   - Remediation success rate

### Alert Configuration

Configure alerts in your monitoring system:

```yaml
# prometheus/alerts.yaml
groups:
  - name: l5-advanced-alerts
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.01
        annotations:
          summary: 'High error rate in L5 namespace'
```

## 🔄 Upgrade Path

### From L4 to L5

If upgrading from L4 Workload Baseline:

```bash
# 1. Backup existing configuration
kubectl get all -n your-namespace -o yaml > backup.yaml

# 2. Deploy L5 baseline
./deploy-l5-baseline.sh

# 3. Migrate workloads
kubectl label namespace your-namespace namespace.io/level=l5-advanced

# 4. Update resource references
# Update your workload manifests to use L5 resources
```

## 🆘 Troubleshooting

### Common Issues

#### 1. Network Policy Blocking Traffic

```bash
# Temporarily disable default deny (for debugging only)
kubectl delete networkpolicy l5-advanced-default-deny-all -n intelligent-hyperautomation-l5-advanced

# Add specific allow rules
kubectl apply -f custom-network-policy.yaml

# Re-enable default deny
kubectl apply -f advanced-security-policies.yaml
```

#### 2. Resource Quota Exceeded

```bash
# Check current usage
kubectl describe resourcequota -n intelligent-hyperautomation-l5-advanced

# Adjust quota if needed
kubectl edit resourcequota l5-advanced-quota -n intelligent-hyperautomation-l5-advanced
```

#### 3. RBAC Permission Issues

```bash
# Check service account permissions
kubectl auth can-i --list --as=system:serviceaccount:intelligent-hyperautomation-l5-advanced:l5-advanced-sa

# Grant additional permissions if needed
kubectl edit role l5-advanced-role -n intelligent-hyperautomation-l5-advanced
```

## 📚 Related Documentation

- [L5 Advanced Baseline README](./README.md)
- [L1 Constitutional Baseline](../k8s-l1-constitutional-baseline/README.md)
- [L2 Platform Baseline](../k8s-l2-platform-baseline/README.md)
- [L3 Application Baseline](../k8s-l3-application-baseline/README.md)
- [L4 Workload Baseline](../k8s-l4-workload-baseline/README.md)

## 📞 Support

For issues or questions:

- GitHub Issues: https://github.com/root-gov-dev/regulatory-agency-proxy/issues
- Email: platform-engineering@example.com

---

**Version**: v1.0.0  
**Last Updated**: 2025-11-04  
**Maintainer**: Platform Engineering Team

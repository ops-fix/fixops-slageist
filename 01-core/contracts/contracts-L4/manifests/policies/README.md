# Core Service Governance Policies - L4 Enterprise

This directory contains enterprise-grade governance policies for the `01-core`
services ecosystem, designed to enforce security, resource management, and
operational standards.

## 📁 Policy Files

### `core-governance-policies.yaml`

Mixed Gatekeeper + Kyverno policies for core service governance

- ✅ **Resource Limits**: Enforces memory/CPU limits (128Mi-4Gi range)
- ✅ **Security Baseline**: Disallows privileged containers, enforces non-root
- ✅ **Auto-labeling**: Automatically adds `app.ops-core/*` labels
- ✅ **Naming Standards**: Validates core service naming conventions

### `gatekeeper-constraints.yaml`

OPA Gatekeeper constraint templates and constraints

- ✅ **Service Validation**: Validates required ports (3001, 3002, 3003, 3004, 3010)
- ✅ **Service Types**: Restricts to ClusterIP, NodePort, LoadBalancer
- ✅ **Core Service Registry**: ConfigMap with service discovery configuration

## 🎯 Target Services

These policies specifically govern:

- **identity** (port 3001) - JWT authentication service
- **eventing** (port 6379) - Redis-based event bus  
- **lifecycle** (port 3010) - FixOpsSLAgeist consciousness monitoring
- **ai-agent** (port 3002) - AI decision engine
- **policy-evaluator** (port 3003) - Policy evaluation engine
- **backend** (port 3004) - Main API server

## 🚀 Usage

### Deploy Policies

```bash
# Apply all core governance policies
kubectl apply -f core-governance-policies.yaml

# Apply Gatekeeper constraints  
kubectl apply -f gatekeeper-constraints.yaml

# Verify policies are active
kubectl get clusterpolicies.kyverno.io | grep ops-core
kubectl get constraints.gatekeeper.sh | grep core-service
```

### Test Policy Compliance

```bash
# Test a deployment that should pass
kubectl apply --dry-run=server -f - <<EOF
apiVersion: apps/v1
kind: Deployment  
metadata:
  name: identity
  namespace: ops-core
spec:
  template:
    metadata:
      labels:
        app.ops-core/tier: L4
    spec:
      containers:
      - name: identity
        image: ops-core/identity:latest
        resources:
          limits: {memory: "512Mi", cpu: "500m"}
          requests: {memory: "256Mi", cpu: "250m"}
        securityContext:
          privileged: false
          runAsNonRoot: true
          readOnlyRootFilesystem: true
EOF
```

## 📊 Resource Quotas by Tier

| Tier | CPU Limit | Memory Limit | Storage Limit |
|------|-----------|--------------|---------------|
| L1   | 500m      | 512Mi        | 1Gi          |
| L2   | 1000m     | 1Gi          | 5Gi          |
| L3   | 2000m     | 2Gi          | 10Gi         |
| L4   | 4000m     | 4Gi          | 20Gi         |
| L5   | 8000m     | 8Gi          | 50Gi         |

## 🔒 Security Standards

All policies enforce:

- **No privileged containers** without explicit justification
- **Resource limits required** for all containers
- **Network policies enforced** via namespace annotations
- **Image signing validation** (configurable)
- **Non-root execution** mandatory
- **Read-only root filesystem** where possible

## ⚡ Auto-Applied Labels

The policies automatically add these labels to core service resources:

- `app.ops-core/managed: "true"`
- `app.ops-core/version: "<version-or-unknown>"`
- `app.ops-core/component: "<resource-name>"`
- `app.ops-core/tier: "L1|L2|L3|L4|L5"`

## 🧪 Validation

All policies must:

- Pass `kubectl --dry-run=server` validation
- Be tested with policy testing frameworks
- Include documentation and examples
- Support core service discovery and health checking

---

**Note**: These policies are designed to work seamlessly with the `01-core`
service architecture and will be automatically enforced when deploying to L4+
environments.

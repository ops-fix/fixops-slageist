# Architect Control Plane

控制平面：治理、政策、證據與運維編排

## Overview

Architect is a comprehensive control plane for governance, policy enforcement, supply chain security, and operational orchestration. It provides:

- **Policy Enforcement**: OPA/Gatekeeper-based policy engine with pre-built policy packs
- **Fitness Monitoring**: Real-time system health and fitness scoring
- **Risk Management**: Continuous risk assessment and mitigation
- **Supply Chain Security**: SBOM generation, signing, and attestation
- **GitOps Integration**: Seamless integration with ArgoCD/Flux
- **Observability**: Built-in metrics, tracing, and logging

## Quick Start

### Prerequisites

- Kubernetes cluster (1.24+)
- kubectl configured
- Helm 3.x
- (Optional) OPA Gatekeeper installed

### Installation

```bash
# 1. Load environment variables
source architect/init/.architect.env.sh

# 2. Run bootstrap script
./architect/init/.architect.init.d/L1-10-bootstrap.sh

# 3. Install using Helm
helm install architect ./architect/deploy/helm \
  --namespace architect-system \
  --create-namespace \
  --values architect/deploy/helm/values.yaml

# 4. Sync policies
./architect/init/.architect.init.d/L4-40-policy-sync.sh
```

## Directory Structure

```
architect/
├── README.md                    # This file
├── VERSIONING.md                # Version rules and compatibility matrix
├── Makefile                     # Build, test, and deployment tasks
├── envs/prod/                   # Production environment configuration
├── globals/                     # Global gates mapping
├── policies/                    # Policy definitions
│   ├── schemas/                 # JSON schemas for validation
│   ├── rego/                    # OPA Rego policies
│   ├── constraints/             # Gatekeeper constraints
│   └── packs/                   # Policy packs (PCI-DSS, CIS-K8s)
├── bundles/                     # Policy bundles and baselines
│   ├── jobs/                    # Attestation and hash-lock bundles
│   └── baselines/               # Security baselines (prod, dev)
├── deploy/                      # Deployment configurations
│   ├── helm/                    # Helm charts
│   └── operator/                # Kubernetes operator
├── init/                        # Initialization scripts
│   ├── .architect.env.sh        # Environment setup
│   └── .architect.init.d/       # Bootstrap scripts (L1-L10)
└── pipelines/                   # CI/CD integration
    ├── adapters/                # GitOps/CI/CD adapters
    └── .github/workflows/       # GitHub Actions workflows
```

## Policy Packs

### Baseline Security

Core security policies for all workloads:

- runAsNonRoot enforcement
- Privilege escalation prevention
- Read-only root filesystem

### CIS Kubernetes Benchmark

Implementation of CIS Kubernetes Benchmark v1.8.0:

- No privileged containers
- Capability restrictions
- Host filesystem protection
- Network isolation

### PCI-DSS v4.0

Payment Card Industry compliance:

- Encryption requirements
- Audit logging
- Network segmentation
- Vulnerability management

## Custom Resources

### GatePolicy

Defines policy gates for resources:

```yaml
apiVersion: architect.gov.dev/v1alpha1
kind: GatePolicy
metadata:
  name: production-gate
spec:
  targets:
    - services/billing
    - services/identity
  policies:
    - baseline-security
    - pci-dss
  enforce: true
```

### FitnessProfile

Monitors system fitness:

```yaml
apiVersion: architect.gov.dev/v1alpha1
kind: FitnessProfile
metadata:
  name: billing-service-fitness
spec:
  metrics:
    - name: latency
      type: performance
      weight: 0.4
    - name: error-rate
      type: reliability
      weight: 0.6
  thresholds:
    healthy: 0.8
    degraded: 0.6
    unhealthy: 0.4
```

### RiskProfile

Assesses and manages risk:

```yaml
apiVersion: architect.gov.dev/v1alpha1
kind: RiskProfile
metadata:
  name: production-risk
spec:
  levels:
    - level: low
      action: allow
    - level: high
      action: require-approval
    - level: critical
      action: block
```

## CI/CD Integration

The `gate-lock-attest.yaml` workflow provides:

1. **Policy Validation**: Conftest-based policy checks
2. **SBOM Generation**: Syft SBOM creation
3. **Vulnerability Scanning**: Grype security scanning
4. **Signing & Attestation**: Cosign-based signing
5. **Provenance**: SLSA provenance generation

## Supply Chain Security

Architect implements a complete supply chain security workflow:

1. **SBOM Generation**: Automatic SBOM creation for all artifacts
2. **Vulnerability Scanning**: Continuous vulnerability assessment
3. **Signing**: Cryptographic signing of all artifacts
4. **Attestation**: SLSA provenance attestation
5. **Verification**: Runtime verification of signatures

## Configuration

### Environment Variables

See `init/.architect.env.sh` for all configuration options:

- `ARCH_KMS_PROVIDER`: KMS provider (aws-kms, gcp-kms, vault)
- `ARCH_GITOPS_PROVIDER`: GitOps provider (argocd, flux)
- `ARCH_OTEL_COLLECTOR`: OpenTelemetry collector endpoint
- `ARCH_POLICY_BUNDLE_URL`: Policy bundle URL

### Helm Values

Customize deployment via `deploy/helm/values.yaml`:

```yaml
operator:
  enabled: true
  replicas: 2

gates:
  enabled: true
  defaultEnforcement: deny

fitness:
  enabled: true
  evaluationInterval: 30s

supplyChain:
  enabled: true
  attestation:
    cosignEnabled: true
```

## Development

### Building the Operator

```bash
cd deploy/operator
go build -o bin/manager cmd/manager/main.go
```

### Testing Policies

```bash
# Test a policy with conftest
conftest test <resource.yaml> \
  --policy policies/rego/baseline-security.rego
```

### Generating CRDs

```bash
cd deploy/operator
controller-gen crd paths=./api/... output:crd:dir=config/crd
```

## Support

For issues, questions, or contributions:

- GitHub Issues: https://github.com/root-gov-dev/regulatory-agency-proxy/issues
- Documentation: ./docs/
- Security: See SECURITY.md

## License

Apache 2.0 - See LICENSE file for details.

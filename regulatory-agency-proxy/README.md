# Regulatory Agency Proxy

完整的控制平面、服務與基礎設施架構

## Overview

This repository contains a comprehensive platform architecture with:

- **Architect Control Plane**: Governance, policy enforcement, and orchestration
- **Microservices**: Backend services for various domains
- **Web Applications**: Frontend console and portal
- **Infrastructure as Code**: Terraform and Kubernetes configurations
- **Supply Chain Security**: SBOM, signing, and attestation workflows

## Directory Structure

```
regulatory-agency-proxy/
├── architect/                    # 控制平面：治理、政策、證據與運維編排
│   ├── README.md                 # Architect documentation
│   ├── VERSIONING.md             # Version and compatibility matrix
│   ├── Makefile                  # Build and deployment tasks
│   ├── envs/prod/                # Production environment configs
│   ├── globals/                  # Global gates mapping
│   ├── policies/                 # OPA policies and constraints
│   │   ├── schemas/              # JSON schemas
│   │   ├── rego/                 # OPA Rego policies
│   │   ├── constraints/          # Gatekeeper constraints
│   │   └── packs/                # Policy packs (PCI-DSS, CIS-K8s)
│   ├── bundles/                  # Policy bundles and baselines
│   ├── deploy/                   # Deployment configurations
│   │   ├── helm/                 # Helm charts
│   │   └── operator/             # Kubernetes operator
│   ├── init/                     # Initialization scripts
│   └── pipelines/                # CI/CD workflows
├── docs/                         # Documentation
│   ├── adr/                      # Architecture Decision Records
│   ├── threat-model/             # Security threat models
│   └── runbooks/                 # Operational runbooks
├── build/                        # Build artifacts
│   ├── docker/                   # Dockerfiles
│   ├── sbom/                     # Software Bill of Materials
│   └── provenance/               # Supply chain provenance
├── gateway/                      # API Gateway
├── pkg/                          # Shared packages
├── platform-infra/               # Platform infrastructure
│   ├── terraform/                # Terraform IaC
│   ├── k8s/helm/                 # Kubernetes Helm charts
│   ├── opa-policies/             # OPA policies
│   └── pipelines/                # CI/CD pipelines
├── services/                     # Microservices
│   ├── edge-bff/                 # Backend-for-Frontend
│   ├── identity/                 # Authentication & Authorization
│   ├── tenant/                   # Multi-tenancy management
│   ├── audit/                    # Audit logging
│   ├── catalog/                  # Service catalog
│   ├── notifications/            # Notification service
│   ├── billing/                  # Billing & payments
│   └── domain-xxx/               # Domain services
├── web/                          # Web applications
│   ├── apps/                     # Applications
│   │   ├── console/              # Admin console
│   │   └── portal/               # User portal
│   └── libs/                     # Shared libraries
│       ├── core-auth/            # Authentication
│       ├── core-api/             # API client
│       ├── feature-flags/        # Feature flags
│       ├── ui/                   # UI components
│       └── telemetry/            # Telemetry
├── Makefile                      # Root Makefile
├── .env.example                  # Environment variables template
└── CODEOWNERS                    # Code ownership rules
```

## Quick Start

### Prerequisites

- Kubernetes cluster (1.24+)
- kubectl configured
- Helm 3.x
- Docker
- Terraform (for infrastructure)
- Node.js 18+ (for web apps)
- Go 1.21+ (for services and operator)

### Installation

1. **Set up environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

2. **Bootstrap Architect**:
   ```bash
   make architect-bootstrap
   ```

3. **Install Architect Control Plane**:
   ```bash
   make architect-install
   ```

4. **Deploy infrastructure**:
   ```bash
   make infra-apply
   ```

5. **Build and deploy services**:
   ```bash
   make build
   make deploy
   ```

## Components

### Architect Control Plane

The heart of the platform providing:

- **Policy Enforcement**: OPA/Gatekeeper policies
  - Baseline security policies
  - CIS Kubernetes Benchmark v1.8.0
  - PCI-DSS v4.0.0 compliance
  
- **Fitness Monitoring**: Real-time system health scoring
- **Risk Management**: Continuous risk assessment
- **Supply Chain Security**: SBOM, signing, attestation
- **GitOps Integration**: ArgoCD/Flux support

See [architect/README.md](architect/README.md) for details.

### Services

Microservices architecture with:

- **edge-bff**: Backend-for-Frontend aggregation
- **identity**: OAuth2/OIDC authentication
- **tenant**: Multi-tenancy isolation
- **audit**: Immutable audit logging
- **catalog**: Service discovery and metadata
- **notifications**: Multi-channel notifications
- **billing**: Payment processing (PCI-DSS compliant)

### Web Applications

- **Console**: Administrative interface
- **Portal**: User-facing application

Built with modern frontend stack and shared libraries.

### Platform Infrastructure

- **Terraform**: Cloud resource provisioning
- **Kubernetes**: Container orchestration
- **Helm**: Application deployment
- **OPA**: Policy enforcement

## Development Workflow

### Building

```bash
# Build everything
make build

# Build specific components
make services-build
make web-build
make architect-build-operator
```

### Testing

```bash
# Run all tests
make test

# Test specific components
make architect-test
make services-test
make web-test
```

### Linting

```bash
# Lint all code
make lint

# Lint specific components
make architect-lint-policies
make architect-lint-go
```

## Supply Chain Security

This project implements comprehensive supply chain security:

1. **SBOM Generation**: Automatic SBOM for all components
2. **Vulnerability Scanning**: Continuous security scanning
3. **Signing**: Cryptographic signing with Sigstore/Cosign
4. **Attestation**: SLSA provenance attestation
5. **Verification**: Runtime verification

Generate SBOM:
```bash
make sbom
```

Scan for vulnerabilities:
```bash
make scan
```

Sign artifacts:
```bash
make sign
```

## CI/CD Integration

GitHub Actions workflow (`architect/pipelines/.github/workflows/gate-lock-attest.yaml`) provides:

- Policy validation with Conftest
- SBOM generation with Syft
- Vulnerability scanning with Grype
- Signing and attestation with Cosign
- PR status updates

## Policy Packs

### Baseline Security (v1.0.0)
- runAsNonRoot enforcement
- No privilege escalation
- Read-only root filesystem

### CIS Kubernetes (v1.8.0)
- No privileged containers
- Capability restrictions
- Host filesystem protection
- Network isolation

### PCI-DSS (v4.0.0)
- Encryption requirements
- Audit logging
- Network segmentation
- Vulnerability management

Enable/disable packs in `architect/envs/prod/.architect.modules.yaml`.

## Configuration

### Environment Variables

See `.env.example` for all configuration options.

Key variables:
- `ARCH_KMS_PROVIDER`: KMS provider (aws-kms, gcp-kms, vault)
- `ARCH_GITOPS_PROVIDER`: GitOps tool (argocd, flux)
- `ARCH_POLICY_BUNDLE_URL`: Policy bundle URL

### Helm Values

Customize Architect deployment in `architect/deploy/helm/values.yaml`.

## Monitoring

Built-in monitoring with:
- **Prometheus**: Metrics collection
- **Grafana**: Visualization
- **Jaeger**: Distributed tracing
- **OpenTelemetry**: Unified observability

## Security

Security is our top priority:

- All containers run as non-root
- Read-only root filesystems
- Network policies enforced
- Secrets encrypted at rest
- mTLS between services
- Regular vulnerability scanning

Report security issues to: security@example.com

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md) for contribution guidelines.

## Code Owners

See [CODEOWNERS](CODEOWNERS) for component ownership.

## License

Apache 2.0 - See [LICENSE](../LICENSE) for details.

## Support

- GitHub Issues: https://github.com/root-gov-dev/regulatory-agency-proxy/issues
- Documentation: [docs/](docs/)
- Architect Docs: [architect/README.md](architect/README.md)

## Architecture Decisions

See [docs/adr/](docs/adr/) for Architecture Decision Records.

## Roadmap

- [ ] Add Istio service mesh integration
- [ ] Implement chaos engineering with Chaos Mesh
- [ ] Add canary deployment support
- [ ] Enhance fitness scoring with ML models
- [ ] Multi-cluster federation support

---

Built with ❤️ by the Platform Team

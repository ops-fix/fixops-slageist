# core/auto-remediation

Core automated remediation and self-healing system integrated into the platform foundation.

- **ModuleIdBase**: `core.auto-remediation`
- **Tier Structure**: L1-L5

## Overview

The auto-remediation module provides automated detection, analysis, and remediation of system issues. As a core module, it integrates deeply with the platform's foundational services including identity, lifecycle, and eventing systems.

## Tier Overview

| Tier | Module ID                  | Stability | Risk Level  | Description                                     |
| ---- | -------------------------- | --------- | ----------- | ----------------------------------------------- |
| L1   | `core.auto-remediation@L1` | stable    | low         | Minimal viable functionality, low risk baseline |
| L2   | `core.auto-remediation@L2` | stable    | medium      | Kubernetes deployment, contract tests           |
| L3   | `core.auto-remediation@L3` | beta      | medium-high | Enterprise governance integration               |
| L4   | `core.auto-remediation@L4` | alpha     | high        | Multi-cloud support with HA                     |
| L5   | `core.auto-remediation@L5` | alpha     | very-high   | Completely autonomous, self-evolving            |

## Features by Tier

### L1 - Standalone

- Basic issue detection
- Simple rule-based remediation
- Local execution mode
- DRY_RUN support for testing
- Manual approval required

### L2 - Kubernetes

- Kubernetes CRD deployment
- Container-based execution
- Service mesh integration
- Basic horizontal scaling
- Health check endpoints

### L3 - Enterprise

- Policy-driven governance
- Audit logging and compliance
- Multi-tenant support
- RBAC integration
- Advanced monitoring

### L4 - Multi-Cloud

- Cross-cloud orchestration
- High availability setup
- Disaster recovery capabilities
- Supply chain security
- Chaos engineering validation

### L5 - Autonomous

- AI-powered decision making
- Self-learning from patterns
- Autonomous evolution
- Predictive remediation
- Zero-touch operations

## Directory Structure

```
01-core/auto-remediation/
├── auto-remediation-L1/        # L1: Minimum viable, low risk
├── auto-remediation-L2/        # L2: Kubernetes deployment
├── auto-remediation-L3/        # L3: Enterprise governance
├── auto-remediation-L4/        # L4: Multi-cloud HA
├── auto-remediation-L5/        # L5: Autonomous operation
├── module.yaml                 # Module tier configuration
└── README.md                   # This file
```

## Getting Started

### Testing L1 Locally

```bash
cd 01-core/auto-remediation/auto-remediation-L1
DRY_RUN=true npm start
```

### Running with Docker

```bash
docker-compose up auto-remediation
```

## Integration with Core Services

- **Identity**: RBAC and authentication
- **Lifecycle**: System state management
- **Eventing**: Event-driven remediation triggers
- **Contracts**: API contract validation
- **Metadata**: System metadata access

## Required Checks by Tier

### L1 (Baseline)

- schema-validate
- contracts-validate

### L2 (Integration)

- All L1 checks
- contract-tests

### L3 (Collaboration)

- All L2 checks
- e2e
- policy-scan

### L4 (Production)

- All L3 checks
- security-scan
- sbom-attest
- chaos

### L5 (Enterprise)

- All L4 checks
- provenance-verify
- dr-strategy

## Monitoring

The auto-remediation system provides metrics at:

- `/health` - Health check endpoint
- `/ready` - Readiness probe
- `/metrics` - Prometheus metrics

## Configuration

See individual tier directories for specific configuration options.

## CI/CD Integration

Workflow: `.github/workflows/core-auto-remediation.yml`

- Automatic monitoring enabled
- Auto-fix capabilities
- Progressive deployment across tiers

## Contributing

Follow the [TIER_STRUCTURE_GUIDE.md](/TIER_STRUCTURE_GUIDE.md) for standards and conventions.

## License

See [LICENSE](/LICENSE) in the repository root.

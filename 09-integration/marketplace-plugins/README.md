# integration/marketplace-plugins

Marketplace plugins and extensions

- **ModuleIdBase**: `integration.marketplace-plugins`
- **Tier Structure**: L1-L5

## Tier Overview

| Tier | Module ID                            | Stability | Risk Level  | Description                                              |
| ---- | ------------------------------------ | --------- | ----------- | -------------------------------------------------------- |
| L1   | `integration.marketplace-plugins@L1` | stable    | low         | Minimal viable functionality, low risk baseline          |
| L2   | `integration.marketplace-plugins@L2` | stable    | medium      | Contract tests and lightweight integration               |
| L3   | `integration.marketplace-plugins@L3` | beta      | medium-high | Cross-module collaboration, rollback/canary              |
| L4   | `integration.marketplace-plugins@L4` | alpha     | high        | Production-grade, HA/self-healing, supply chain evidence |
| L5   | `integration.marketplace-plugins@L5` | alpha     | very-high   | Enterprise compliance, strict governance, DR strategy    |

## Release and Validation

- **CI Workflow Pattern**: `ci-<check>-integration.marketplace-plugins@Lx`
- **Release Naming**: `integration-marketplace-plugins-l<x>`
- **Artifact Naming**: `bundle-integration.marketplace-plugins@Lx-<semver>-<shortsha>`

## Directory Structure

```
09-integration/marketplace-plugins/
├── marketplace-plugins-L1/        # L1: Minimum viable, low risk
├── marketplace-plugins-L2/        # L2: Contract tests, integration
├── marketplace-plugins-L3/        # L3: Cross-module, canary deployment
├── marketplace-plugins-L4/        # L4: Production HA, supply chain
├── marketplace-plugins-L5/        # L5: Enterprise compliance, DR
├── module.yaml               # Module tier configuration
└── README.md                 # This file
```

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

## Getting Started

Each tier directory can contain:

- `src/` - Source code
- `contracts/` - API contracts
- `manifests/` - Kubernetes manifests
- `tests/` - Test suites

Refer to the main repository documentation for detailed implementation guidelines.

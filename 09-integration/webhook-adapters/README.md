# integration/webhook-adapters

Webhook adapters and handlers

- **ModuleIdBase**: `integration.webhook-adapters`
- **Tier Structure**: L1-L5

## Tier Overview

| Tier | Module ID                         | Stability | Risk Level  | Description                                              |
| ---- | --------------------------------- | --------- | ----------- | -------------------------------------------------------- |
| L1   | `integration.webhook-adapters@L1` | stable    | low         | Minimal viable functionality, low risk baseline          |
| L2   | `integration.webhook-adapters@L2` | stable    | medium      | Contract tests and lightweight integration               |
| L3   | `integration.webhook-adapters@L3` | beta      | medium-high | Cross-module collaboration, rollback/canary              |
| L4   | `integration.webhook-adapters@L4` | alpha     | high        | Production-grade, HA/self-healing, supply chain evidence |
| L5   | `integration.webhook-adapters@L5` | alpha     | very-high   | Enterprise compliance, strict governance, DR strategy    |

## Release and Validation

- **CI Workflow Pattern**: `ci-<check>-integration.webhook-adapters@Lx`
- **Release Naming**: `integration-webhook-adapters-l<x>`
- **Artifact Naming**: `bundle-integration.webhook-adapters@Lx-<semver>-<shortsha>`

## Directory Structure

```
09-integration/webhook-adapters/
├── webhook-adapters-L1/        # L1: Minimum viable, low risk
├── webhook-adapters-L2/        # L2: Contract tests, integration
├── webhook-adapters-L3/        # L3: Cross-module, canary deployment
├── webhook-adapters-L4/        # L4: Production HA, supply chain
├── webhook-adapters-L5/        # L5: Enterprise compliance, DR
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

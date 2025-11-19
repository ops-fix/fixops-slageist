# documentation/design-decisions

Architecture decision records

- **ModuleIdBase**: `documentation.design-decisions`
- **Tier Structure**: L1-L5

## Tier Overview

| Tier | Module ID                           | Stability | Risk Level  | Description                                              |
| ---- | ----------------------------------- | --------- | ----------- | -------------------------------------------------------- |
| L1   | `documentation.design-decisions@L1` | stable    | low         | Minimal viable functionality, low risk baseline          |
| L2   | `documentation.design-decisions@L2` | stable    | medium      | Contract tests and lightweight integration               |
| L3   | `documentation.design-decisions@L3` | beta      | medium-high | Cross-module collaboration, rollback/canary              |
| L4   | `documentation.design-decisions@L4` | alpha     | high        | Production-grade, HA/self-healing, supply chain evidence |
| L5   | `documentation.design-decisions@L5` | alpha     | very-high   | Enterprise compliance, strict governance, DR strategy    |

## Release and Validation

- **CI Workflow Pattern**: `ci-<check>-documentation.design-decisions@Lx`
- **Release Naming**: `documentation-design-decisions-l<x>`
- **Artifact Naming**: `bundle-documentation.design-decisions@Lx-<semver>-<shortsha>`

## Directory Structure

```
12-documentation/design-decisions/
├── design-decisions-L1/        # L1: Minimum viable, low risk
├── design-decisions-L2/        # L2: Contract tests, integration
├── design-decisions-L3/        # L3: Cross-module, canary deployment
├── design-decisions-L4/        # L4: Production HA, supply chain
├── design-decisions-L5/        # L5: Enterprise compliance, DR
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

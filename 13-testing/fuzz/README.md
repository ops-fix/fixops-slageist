# testing/fuzz

Fuzz testing and security testing

- **ModuleIdBase**: `testing.fuzz`
- **Tier Structure**: L1-L5

## Tier Overview

| Tier | Module ID         | Stability | Risk Level  | Description                                              |
| ---- | ----------------- | --------- | ----------- | -------------------------------------------------------- |
| L1   | `testing.fuzz@L1` | stable    | low         | Minimal viable functionality, low risk baseline          |
| L2   | `testing.fuzz@L2` | stable    | medium      | Contract tests and lightweight integration               |
| L3   | `testing.fuzz@L3` | beta      | medium-high | Cross-module collaboration, rollback/canary              |
| L4   | `testing.fuzz@L4` | alpha     | high        | Production-grade, HA/self-healing, supply chain evidence |
| L5   | `testing.fuzz@L5` | alpha     | very-high   | Enterprise compliance, strict governance, DR strategy    |

## Release and Validation

- **CI Workflow Pattern**: `ci-<check>-testing.fuzz@Lx`
- **Release Naming**: `testing-fuzz-l<x>`
- **Artifact Naming**: `bundle-testing.fuzz@Lx-<semver>-<shortsha>`

## Directory Structure

```
13-testing/fuzz/
├── fuzz-L1/        # L1: Minimum viable, low risk
├── fuzz-L2/        # L2: Contract tests, integration
├── fuzz-L3/        # L3: Cross-module, canary deployment
├── fuzz-L4/        # L4: Production HA, supply chain
├── fuzz-L5/        # L5: Enterprise compliance, DR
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

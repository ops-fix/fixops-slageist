# intelligence/eval-suites

AI evaluation and testing suites

- **ModuleIdBase**: `intelligence.eval-suites`
- **Tier Structure**: L1-L5

## Tier Overview

| Tier | Module ID                     | Stability | Risk Level  | Description                                              |
| ---- | ----------------------------- | --------- | ----------- | -------------------------------------------------------- |
| L1   | `intelligence.eval-suites@L1` | stable    | low         | Minimal viable functionality, low risk baseline          |
| L2   | `intelligence.eval-suites@L2` | stable    | medium      | Contract tests and lightweight integration               |
| L3   | `intelligence.eval-suites@L3` | beta      | medium-high | Cross-module collaboration, rollback/canary              |
| L4   | `intelligence.eval-suites@L4` | alpha     | high        | Production-grade, HA/self-healing, supply chain evidence |
| L5   | `intelligence.eval-suites@L5` | alpha     | very-high   | Enterprise compliance, strict governance, DR strategy    |

## Release and Validation

- **CI Workflow Pattern**: `ci-<check>-intelligence.eval-suites@Lx`
- **Release Naming**: `intelligence-eval-suites-l<x>`
- **Artifact Naming**: `bundle-intelligence.eval-suites@Lx-<semver>-<shortsha>`

## Directory Structure

```
02-intelligence/eval-suites/
├── eval-suites-L1/        # L1: Minimum viable, low risk
├── eval-suites-L2/        # L2: Contract tests, integration
├── eval-suites-L3/        # L3: Cross-module, canary deployment
├── eval-suites-L4/        # L4: Production HA, supply chain
├── eval-suites-L5/        # L5: Enterprise compliance, DR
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

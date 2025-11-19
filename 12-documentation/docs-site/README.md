# documentation/docs-site

Documentation website and content

- **ModuleIdBase**: `documentation.docs-site`
- **Tier Structure**: L1-L5

## Tier Overview

| Tier | Module ID                    | Stability | Risk Level  | Description                                              |
| ---- | ---------------------------- | --------- | ----------- | -------------------------------------------------------- |
| L1   | `documentation.docs-site@L1` | stable    | low         | Minimal viable functionality, low risk baseline          |
| L2   | `documentation.docs-site@L2` | stable    | medium      | Contract tests and lightweight integration               |
| L3   | `documentation.docs-site@L3` | beta      | medium-high | Cross-module collaboration, rollback/canary              |
| L4   | `documentation.docs-site@L4` | alpha     | high        | Production-grade, HA/self-healing, supply chain evidence |
| L5   | `documentation.docs-site@L5` | alpha     | very-high   | Enterprise compliance, strict governance, DR strategy    |

## Release and Validation

- **CI Workflow Pattern**: `ci-<check>-documentation.docs-site@Lx`
- **Release Naming**: `documentation-docs-site-l<x>`
- **Artifact Naming**: `bundle-documentation.docs-site@Lx-<semver>-<shortsha>`

## Directory Structure

```
12-documentation/docs-site/
├── docs-site-L1/        # L1: Minimum viable, low risk
├── docs-site-L2/        # L2: Contract tests, integration
├── docs-site-L3/        # L3: Cross-module, canary deployment
├── docs-site-L4/        # L4: Production HA, supply chain
├── docs-site-L5/        # L5: Enterprise compliance, DR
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

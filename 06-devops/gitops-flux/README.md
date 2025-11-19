# devops/gitops-flux

GitOps with Flux CD configurations

- **ModuleIdBase**: `devops.gitops-flux`
- **Tier Structure**: L1-L5

## Tier Overview

| Tier | Module ID               | Stability | Risk Level  | Description                                              |
| ---- | ----------------------- | --------- | ----------- | -------------------------------------------------------- |
| L1   | `devops.gitops-flux@L1` | stable    | low         | Minimal viable functionality, low risk baseline          |
| L2   | `devops.gitops-flux@L2` | stable    | medium      | Contract tests and lightweight integration               |
| L3   | `devops.gitops-flux@L3` | beta      | medium-high | Cross-module collaboration, rollback/canary              |
| L4   | `devops.gitops-flux@L4` | alpha     | high        | Production-grade, HA/self-healing, supply chain evidence |
| L5   | `devops.gitops-flux@L5` | alpha     | very-high   | Enterprise compliance, strict governance, DR strategy    |

## Release and Validation

- **CI Workflow Pattern**: `ci-<check>-devops.gitops-flux@Lx`
- **Release Naming**: `devops-gitops-flux-l<x>`
- **Artifact Naming**: `bundle-devops.gitops-flux@Lx-<semver>-<shortsha>`

## Directory Structure

```
06-devops/gitops-flux/
├── gitops-flux-L1/        # L1: Minimum viable, low risk
├── gitops-flux-L2/        # L2: Contract tests, integration
├── gitops-flux-L3/        # L3: Cross-module, canary deployment
├── gitops-flux-L4/        # L4: Production HA, supply chain
├── gitops-flux-L5/        # L5: Enterprise compliance, DR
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

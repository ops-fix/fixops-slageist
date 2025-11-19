# ai-governance/auto-remediation

Automated remediation and self-healing

- **ModuleIdBase**: `ai-governance.auto-remediation`
- **Tier Structure**: L1-L5

## Tier Overview

| Tier | Module ID                           | Stability | Risk Level  | Description                                              |
| ---- | ----------------------------------- | --------- | ----------- | -------------------------------------------------------- |
| L1   | `ai-governance.auto-remediation@L1` | stable    | low         | Minimal viable functionality, low risk baseline          |
| L2   | `ai-governance.auto-remediation@L2` | stable    | medium      | Contract tests and lightweight integration               |
| L3   | `ai-governance.auto-remediation@L3` | beta      | medium-high | Cross-module collaboration, rollback/canary              |
| L4   | `ai-governance.auto-remediation@L4` | alpha     | high        | Production-grade, HA/self-healing, supply chain evidence |
| L5   | `ai-governance.auto-remediation@L5` | alpha     | very-high   | Enterprise compliance, strict governance, DR strategy    |

## Release and Validation

- **CI Workflow Pattern**: `ci-<check>-ai-governance.auto-remediation@Lx`
- **Release Naming**: `ai-governance-auto-remediation-l<x>`
- **Artifact Naming**: `bundle-ai-governance.auto-remediation@Lx-<semver>-<shortsha>`

## Directory Structure

```
03-ai-governance/auto-remediation/
├── auto-remediation-L1/        # L1: Minimum viable, low risk
├── auto-remediation-L2/        # L2: Contract tests, integration
├── auto-remediation-L3/        # L3: Cross-module, canary deployment
├── auto-remediation-L4/        # L4: Production HA, supply chain
├── auto-remediation-L5/        # L5: Enterprise compliance, DR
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

## Quality Automation & Coverage

This module includes Go-specific automation to integrate with the platform-wide DevOps and testing toolchain:

- `Makefile` targets (`make test-coverage`, `make test-coverage-detailed`, `make test-coverage-by-package`, `make coverage-report`) collect coverage profiles, enforce a 95% quality gate, and surface package-level insights.
- `scripts/coverage-report.go` parses `coverage.out`, reports uncovered lines, and fails builds when the threshold is not met.
- `sonar-project.properties` aligns SonarCloud analysis (coverage, lint, vet artifacts) with auto-remediation sources.
- GitHub Actions workflow `ai-governance-auto-remediation-ci.yml` orchestrates linting, testing, coverage enforcement, security scans, optional E2E containers, and conditional Docker image publishing.

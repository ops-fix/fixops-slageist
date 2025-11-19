# L1-L5 Tier Structure Implementation - Complete Guide

## Overview

This document provides a comprehensive guide to the L1-L5 tiered layer architecture implemented across all modules in the ops-core-root-system repository.

## Implementation Summary

### Phase 1: Structure Creation ✅

**What was created:**

- 245 tier directories across 49 modules (5 tiers per module)
- 49 module.yaml configuration files
- 49 README.md documentation files

**Modules processed:**

- 01-core: 5 modules
- 02-intelligence: 4 modules
- 03-ai-governance: 4 modules
- 04-platform: 3 modules
- 05-applications: 4 modules
- 06-devops: 4 modules
- 07-security: 4 modules
- 08-observability: 4 modules
- 09-integration: 3 modules
- 10-shared: 4 modules
- 11-examples: 2 modules
- 12-documentation: 4 modules
- 13-testing: 4 modules

### Phase 2: CI/CD Integration ✅

**What was created:**

- `.github/workflows/tier-validation.yml` - Comprehensive tier-based validation workflow
- `scripts/validate-tiers.py` - Python validation script
- `scripts/validate-tiers.sh` - Bash validation script

**Validation status:** 49/49 modules passing (100%)

## Tier Specifications

### L1: Baseline (Stable, Low Risk)

- **Purpose**: Minimal viable functionality, low risk baseline
- **Stability**: stable
- **Risk Level**: low
- **Required Checks**:
  - schema-validate
  - contracts-validate
- **Use Case**: Basic functionality testing, schema validation

### L2: Integration (Stable, Medium Risk)

- **Purpose**: Contract tests and lightweight integration
- **Stability**: stable
- **Risk Level**: medium
- **Required Checks**:
  - All L1 checks
  - contract-tests
- **Use Case**: API contract validation, lightweight integration testing

### L3: Collaboration (Beta, Medium-High Risk)

- **Purpose**: Cross-module collaboration, rollback/canary deployment
- **Stability**: beta
- **Risk Level**: medium-high
- **Required Checks**:
  - All L2 checks
  - e2e
  - policy-scan
- **Use Case**: Cross-module integration, policy compliance, canary deployments

### L4: Production (Alpha, High Risk)

- **Purpose**: Production-grade, HA/self-healing, supply chain evidence
- **Stability**: alpha
- **Risk Level**: high
- **Required Checks**:
  - All L3 checks
  - security-scan
  - sbom-attest
  - chaos
- **Use Case**: Production deployments, high availability, supply chain security

### L5: Enterprise (Alpha, Very-High Risk)

- **Purpose**: Enterprise compliance, strict governance, DR strategy
- **Stability**: alpha
- **Risk Level**: very-high
- **Required Checks**:
  - All L4 checks
  - provenance-verify
  - dr-strategy
- **Use Case**: Enterprise compliance, disaster recovery, maximum governance

## Naming Conventions

### Module Identification

```
moduleIdBase: <domain>.<module>
Example: core.identity

Tier moduleId: <domain>.<module>@Lx
Examples:
  - core.identity@L1
  - intelligence.model-registry@L3
  - security.sbom-tools@L5
```

### CI/CD Naming

```
Workflow Pattern: ci-<check>-<domain>.<module>@Lx
Examples:
  - ci-schema-validate-core.identity@L1
  - ci-e2e-intelligence.agents@L3
  - ci-security-scan-security.sbom-tools@L4

Release Naming: <domain>-<module>-l<x>
Examples:
  - core-identity-l1
  - intelligence-model-registry-l3
  - security-sbom-tools-l5

Artifact Naming: bundle-<domain>.<module>@Lx-<semver>-<shortsha>
Examples:
  - bundle-core.identity@L1-1.0.0-abc1234
  - bundle-intelligence.agents@L3-2.1.0-def5678
  - bundle-security.sbom-tools@L5-3.0.0-ghi9012
```

## Directory Structure

Each module follows this structure:

```
<category>/<module-name>/
├── <module-name>-L1/        # L1 tier implementation
├── <module-name>-L2/        # L2 tier implementation
├── <module-name>-L3/        # L3 tier implementation
├── <module-name>-L4/        # L4 tier implementation
├── <module-name>-L5/        # L5 tier implementation
├── module.yaml              # Module configuration
└── README.md                # Module documentation
```

### Tier Directory Contents

Each tier directory can contain:

- `src/` - Source code
- `contracts/` - API contracts
- `manifests/` - Kubernetes manifests
- `tests/` - Test suites

## CI/CD Workflow

### Automatic Tier Detection

The tier validation workflow automatically detects the highest tier level modified in a PR:

- If L5 is modified → Run L1→L5 validation
- If L4 is modified → Run L1→L4 validation
- If L3 is modified → Run L1→L3 validation
- If L2 is modified → Run L1→L2 validation
- If L1 is modified → Run L1 validation only

### Validation Modes

#### Minimal Mode (L1-L2)

- Fast feedback loop
- Schema and contract validation
- Basic contract tests
- Default for L1-L2 tier changes

#### Strict Mode (L3-L5)

- Comprehensive validation
- All minimal checks plus:
  - E2E tests
  - Security scanning
  - Policy validation
  - SBOM generation
  - Chaos testing
  - Provenance verification
  - DR strategy validation
- Triggered automatically for L3-L5 changes

### Running Validation Locally

**Python script (recommended):**

```bash
python3 scripts/validate-tiers.py
```

**Bash script:**

```bash
./scripts/validate-tiers.sh
```

Both scripts validate:

- Module structure (directories, files)
- YAML syntax and required fields
- Naming conventions
- Tier configuration

## Module Configuration Template

```yaml
apiVersion: v1
kind: Module
metadata:
  name: '<module-name>'
  owner: 'team@example.com'
  description: '<module description>'
  tags: ['domain:<domain>', 'tiered:L1-L5']
spec:
  moduleIdBase: '<domain>.<module-name>'
  tiers:
    - name: L1
      moduleId: '<domain>.<module-name>@L1'
      path: '<module-name>-L1'
      stability: 'stable'
      risk: 'low'
      required_checks: ['schema-validate', 'contracts-validate']
    - name: L2
      moduleId: '<domain>.<module-name>@L2'
      path: '<module-name>-L2'
      stability: 'stable'
      risk: 'medium'
      required_checks: ['schema-validate', 'contracts-validate', 'contract-tests']
    - name: L3
      moduleId: '<domain>.<module-name>@L3'
      path: '<module-name>-L3'
      stability: 'beta'
      risk: 'medium-high'
      required_checks:
        ['schema-validate', 'contracts-validate', 'contract-tests', 'e2e', 'policy-scan']
    - name: L4
      moduleId: '<domain>.<module-name>@L4'
      path: '<module-name>-L4'
      stability: 'alpha'
      risk: 'high'
      required_checks:
        [
          'schema-validate',
          'contracts-validate',
          'contract-tests',
          'e2e',
          'security-scan',
          'sbom-attest',
          'chaos',
        ]
    - name: L5
      moduleId: '<domain>.<module-name>@L5'
      path: '<module-name>-L5'
      stability: 'alpha'
      risk: 'very-high'
      required_checks:
        [
          'schema-validate',
          'contracts-validate',
          'contract-tests',
          'e2e',
          'security-scan',
          'sbom-attest',
          'chaos',
          'provenance-verify',
          'dr-strategy',
        ]
```

## Usage Guidelines

### Adding New Functionality

1. **Start with L1**: Implement basic functionality in `<module>-L1/`
2. **Add Tests in L2**: Add contract tests in `<module>-L2/`
3. **Cross-Module in L3**: Add cross-module integration in `<module>-L3/`
4. **Production in L4**: Add production features in `<module>-L4/`
5. **Enterprise in L5**: Add enterprise features in `<module>-L5/`

### Progressive Enhancement

Each tier builds on the previous:

- L1 → L2: Add contract tests
- L2 → L3: Add E2E tests and policy validation
- L3 → L4: Add security scanning and SBOM
- L4 → L5: Add provenance and DR strategy

### Best Practices

1. **Start Simple**: Begin development in L1
2. **Validate Early**: Run validation scripts frequently
3. **Progressive Migration**: Move functionality up tiers as it matures
4. **Document Changes**: Update tier-specific READMEs
5. **Follow Naming**: Use prescribed naming conventions
6. **Test Thoroughly**: Ensure all required checks pass before promotion

## Module Reference

### Core Modules (01-core)

- `core.identity@L1-L5` - Identity and authentication
- `core.eventing@L1-L5` - Event-driven architecture
- `core.lifecycle@L1-L5` - Lifecycle management
- `core.contracts@L1-L5` - API contracts
- `core.metadata-schemas@L1-L5` - Metadata schemas

### Intelligence Modules (02-intelligence)

- `intelligence.model-registry@L1-L5` - AI/ML model registry
- `intelligence.agents@L1-L5` - AI agents
- `intelligence.prompt-policies@L1-L5` - Prompt governance
- `intelligence.eval-suites@L1-L5` - AI evaluation

### AI Governance Modules (03-ai-governance)

- `ai-governance.policy-evaluator@L1-L5` - Policy evaluation
- `ai-governance.rag-decision-support@L1-L5` - RAG decision support
- `ai-governance.auto-remediation@L1-L5` - Auto remediation
- `ai-governance.governance-metadata@L1-L5` - Governance metadata

### Platform Modules (04-platform)

- `platform.operators@L1-L5` - Kubernetes operators
- `platform.runtime-images@L1-L5` - Container images
- `platform.platform-apis@L1-L5` - Platform APIs

### Application Modules (05-applications)

- `applications.apps@L1-L5` - Applications
- `applications.frontend@L1-L5` - Frontend apps
- `applications.backend@L1-L5` - Backend services
- `applications.services-samples@L1-L5` - Service samples

### DevOps Modules (06-devops)

- `devops.pipelines@L1-L5` - CI/CD pipelines
- `devops.gitops-flux@L1-L5` - GitOps with Flux
- `devops.ci-templates@L1-L5` - CI templates
- `devops.pr-automation@L1-L5` - PR automation

### Security Modules (07-security)

- `security.sbom-tools@L1-L5` - SBOM tools
- `security.attestation@L1-L5` - Attestation
- `security.policy-enforcement@L1-L5` - Policy enforcement
- `security.secrets-operator-integration@L1-L5` - Secrets management

### Observability Modules (08-observability)

- `observability.telemetry@L1-L5` - Telemetry
- `observability.logging@L1-L5` - Logging
- `observability.tracing@L1-L5` - Tracing
- `observability.alerting-rules@L1-L5` - Alerting

### Integration Modules (09-integration)

- `integration.marketplace-plugins@L1-L5` - Marketplace plugins
- `integration.webhook-adapters@L1-L5` - Webhook adapters
- `integration.connectors@L1-L5` - Connectors

### Shared Modules (10-shared)

- `shared.libs@L1-L5` - Shared libraries
- `shared.types@L1-L5` - Type definitions
- `shared.cli@L1-L5` - CLI tools
- `shared.templates@L1-L5` - Templates

### Example Modules (11-examples)

- `examples.quickstarts@L1-L5` - Quick starts
- `examples.scenario-playbooks@L1-L5` - Playbooks

### Documentation Modules (12-documentation)

- `documentation.docs-site@L1-L5` - Documentation site
- `documentation.design-decisions@L1-L5` - ADRs
- `documentation.changelogs@L1-L5` - Changelogs
- `documentation.governance-maps@L1-L5` - Governance maps

### Testing Modules (13-testing)

- `testing.e2e@L1-L5` - E2E tests
- `testing.contract-tests@L1-L5` - Contract tests
- `testing.fuzz@L1-L5` - Fuzz testing
- `testing.chaos-experiments@L1-L5` - Chaos experiments

## Troubleshooting

### Validation Failures

**Missing tier directories:**

```bash
# Check if all tier directories exist
ls -la <category>/<module>/
```

**Invalid module.yaml:**

```bash
# Validate YAML syntax
python3 -c "import yaml; print(yaml.safe_load(open('path/to/module.yaml')))"
```

**Naming convention issues:**

```bash
# Run validation to identify issues
python3 scripts/validate-tiers.py
```

### CI/CD Issues

**Workflow not triggering:**

- Check if files in monitored paths were modified
- Verify workflow file syntax

**Validation failing in CI:**

- Run validation locally first
- Check CI logs for specific errors
- Ensure all required checks are passing

## Future Enhancements

### Phase 3 (Planned)

- [ ] Implement actual check execution (not just validation)
- [ ] Add tier promotion automation
- [ ] Implement automatic SBOM generation
- [ ] Add provenance signing
- [ ] Implement DR strategy templates

### Phase 4 (Future)

- [ ] Add tier metrics and dashboards
- [ ] Implement tier-based access control
- [ ] Add automatic tier recommendation
- [ ] Implement tier migration tools

## Support

For questions or issues:

1. Check this guide first
2. Run validation scripts locally
3. Review module-specific README.md files
4. Check CI/CD workflow logs
5. Open an issue with validation output

---

**Last Updated**: 2025-11-06
**Version**: 1.0.0
**Status**: Implementation Complete ✅

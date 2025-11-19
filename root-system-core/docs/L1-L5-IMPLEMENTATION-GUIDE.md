# L1-L5 Module Structure Implementation Guide

## Overview

This document describes the L1-L5 layered module structure implementation across all 245 layer directories in the ops-core-root-system repository.

## Architecture

### Layer Hierarchy

```
Repository Root
├── 01-core/          (5 modules × 5 layers = 25 directories)
├── 02-intelligence/  (4 modules × 5 layers = 20 directories)
├── 03-ai-governance/ (4 modules × 5 layers = 20 directories)
├── 04-platform/      (3 modules × 5 layers = 15 directories)
├── 05-applications/  (4 modules × 5 layers = 20 directories)
├── 06-devops/        (4 modules × 5 layers = 20 directories)
├── 07-security/      (4 modules × 5 layers = 20 directories)
├── 08-observability/ (4 modules × 5 layers = 20 directories)
├── 09-integration/   (3 modules × 5 layers = 15 directories)
├── 10-shared/        (4 modules × 5 layers = 20 directories)
├── 11-examples/      (5 modules × 5 layers = 25 directories)
└── 13-testing/       (5 modules × 5 layers = 25 directories)

Total: 47 modules × 5 layers = 245 layer directories
```

### Layer Definitions

#### L1 - Minimal (Baseline)

- **Stability**: Stable
- **Risk**: Low
- **Description**: Minimal viable functionality, low risk baseline
- **Required Structure**:
  - `src/` - Source code
  - `contracts/` - API/event/data contracts
  - `manifests/kustomize/` - Basic deployment
  - `tests/unit/` - Unit tests
- **Required Checks**:
  - schema-validate
  - contracts-validate
  - unit-tests

#### L2 - Integration

- **Stability**: Stable
- **Risk**: Medium
- **Description**: Contract tests and lightweight integration
- **Required Structure**: L1 +
  - `tests/integration/` - Integration tests
- **Required Checks**: L1 +
  - contract-tests
  - integration-tests

#### L3 - Collaboration

- **Stability**: Beta
- **Risk**: Medium-High
- **Description**: Cross-module collaboration, rollback/canary deployment
- **Required Structure**: L2 +
  - `manifests/policies/` - Kyverno/Gatekeeper policies
  - `tests/e2e/` - End-to-end tests
- **Required Checks**: L2 +
  - e2e
  - policy-scan

#### L4 - Production

- **Stability**: Alpha
- **Risk**: High
- **Description**: Production-grade, HA/self-healing, supply chain evidence
- **Required Structure**: L3 +
  - `tests/resilience/` - Chaos/fault-injection tests
- **Required Checks**: L3 +
  - security-scan
  - sbom-attest
  - chaos

#### L5 - Enterprise

- **Stability**: Alpha
- **Risk**: Very High
- **Description**: Enterprise compliance, strict governance, DR strategy
- **Required Structure**: L4 (same)
- **Required Checks**: L4 +
  - provenance-verify
  - dr-strategy

## Directory Structure Standard

Each layer directory follows this structure:

```
<module>-Lx/
├── README.md                    # Layer documentation
├── src/                         # Source code and executable logic
│   └── README.md
├── contracts/                   # API/Event/Data model contracts
│   ├── version-map.yaml         # Version tracking
│   ├── CHANGELOG.md             # Contract changes
│   └── <domain>.<module>.<artifact>.<version>.(openapi|asyncapi|schema|proto).(yaml|json)
├── manifests/                   # Kubernetes/Helm/Kustomize manifests
│   ├── README.md
│   ├── kustomize/
│   │   └── kustomization.yaml
│   └── policies/                # L3+ only
│       └── README.md
└── tests/                       # Test suites
    ├── README.md
    ├── unit/                    # All layers
    │   ├── README.md
    │   └── test_*_*.spec.(ts|py|go|sh)
    ├── integration/             # L2+ only
    │   ├── README.md
    │   └── test_*_*.spec.(ts|py|go|sh)
    ├── e2e/                     # L3+ only
    │   ├── README.md
    │   └── test_*_*.spec.(ts|py|go|sh)
    └── resilience/              # L4+ only
        ├── README.md
        └── test_*_*.spec.(ts|py|go|sh)
```

## Naming Conventions

### Contracts

**Pattern**: `<domain>.<module>.<artifact>.<version>.(openapi|asyncapi|schema|proto).(yaml|yml|json)`

**Examples**:

- `01-core.identity.api.v1.openapi.yaml`
- `02-intelligence.agents.events.v1.asyncapi.yaml`
- `03-ai-governance.policy.schema.v1.schema.json`

### Tests

**Pattern**: `test_<area>_<case>.spec.(py|ts|go|sh)`

**Examples**:

- `test_identity_authentication_sample.spec.ts`
- `test_agents_evaluation_sample.spec.py`
- `test_policy_validation_sample.spec.go`

## Standards and Rules

### src/ Directory

- Maintain consistent language formatting:
  - Python: `black`, `isort`
  - Go: `gofmt`, `goimports`
  - TypeScript: `eslint`, `prettier`
  - Rust: `rustfmt`
- **Forbidden**: Contracts or K8s manifests in src/
- Use clear separation of concerns

### contracts/ Directory

- **Required Files**:
  - `version-map.yaml` - Version tracking
  - `CHANGELOG.md` - Contract change log
  - At least one contract file
- **Validation**:
  - JSON Schema: draft-2020-12
  - OpenAPI: v3.1
  - AsyncAPI: v3.0
  - Protobuf: proto3
- **Version Field**: Required in all contracts
- **Breaking Changes**: Must be tracked in CHANGELOG

### manifests/ Directory

- **Kubernetes Version**: 1.30
- **Validation Mode**: Strict
- **Unknown Fields**: Forbidden
- **Tools**:
  - Kustomize: Primary deployment method
  - Kubeconform: Manifest validation
  - kubectl dry-run: Runtime validation
- **Security**:
  - Minimal RBAC permissions
  - Resource limits required
  - Security contexts recommended
  - No privileged containers without justification

### tests/ Directory

- **Output Format**:
  - JUnit XML
  - JSON test results
  - Coverage reports (when applicable)
- **Naming**: `test_<area>_<case>.spec.(py|ts|go|sh)`
- **Deterministic**: All tests must be repeatable
- **CI Integration**: Automatic execution on code changes

## CI/CD Workflows

### 1. Layer Structure Validation

**File**: `.github/workflows/layer-structure-validation.yml`

**Triggers**:

- Pull requests on module paths
- Push to main/develop

**Validates**:

- Directory structure compliance
- Required files presence
- Naming conventions
- Layer-specific requirements

### 2. Contract Validation

**File**: `.github/workflows/contract-validation.yml`

**Triggers**:

- Changes to `**/contracts/**`

**Validates**:

- JSON Schema files (draft-2020-12)
- OpenAPI specifications (v3.1)
- AsyncAPI specifications (v3.0)
- CHANGELOG presence
- Breaking change detection

### 3. Manifest Validation

**File**: `.github/workflows/manifest-validation.yml`

**Triggers**:

- Changes to `**/manifests/**`

**Validates**:

- Kubeconform validation (K8s 1.30)
- Kubectl dry-run (client-side)
- RBAC and security policies
- Unknown fields detection

### 4. Test Automation

**File**: `.github/workflows/test-automation.yml`

**Triggers**:

- Changes to `**/src/**` or `**/tests/**`

**Executes**:

- Unit tests (all layers)
- Integration tests (L2+)
- E2E tests (L3+)
- Resilience tests (L4+)

**Supports**:

- TypeScript/JavaScript (Vitest)
- Python (Pytest)
- Go (go test)

### 5. Layer SBOM & Attestation

**File**: `.github/workflows/layer-sbom-attestation.yml`

**Triggers**:

- Changes to L4/L5 layers

**Generates**:

- SBOM (CycloneDX JSON)
- SHA3-512 checksums
- BLAKE3 checksums
- Vulnerability reports
- Attestation metadata
- Provenance (L5 only)

## Security Standards

### Hash Algorithms

- **Primary**: SHA3-512 (cryptographic strength)
- **Secondary**: BLAKE3 (fast comparison)

### SBOM Format

- **Standard**: CycloneDX JSON 1.5
- **Alternative**: SPDX (when required)

### Provenance

- **Standard**: SLSA v0.2
- **Format**: in-toto attestation

### Vulnerability Scanning

- **Tools**: Grype, Trivy, Semgrep
- **Fail Threshold**: Critical vulnerabilities

## Kubernetes Standards

### API Version

- **Required**: 1.30
- **Compatibility**: 1.28+

### Validation

- **Mode**: Strict
- **Unknown Fields**: Forbidden
- **Tools**: kubeconform, kubectl

### Security

- **RBAC**: Minimal permissions
- **PodSecurity**: Standard enforcement
- **Privileged**: Justification required
- **Resources**: Limits required
- **Security Context**: Recommended

## Progressive Checks (L1→L5)

### Triggering Rules

1. **Change Detection**: Workflows detect the highest layer modified
2. **Progressive Execution**: All checks from L1 up to the highest layer are executed
3. **Example**: Change to L3 → Execute L1, L2, and L3 checks

### Check Matrix

| Check Type         | L1  | L2  | L3  | L4  | L5  |
| ------------------ | --- | --- | --- | --- | --- |
| schema-validate    | ✓   | ✓   | ✓   | ✓   | ✓   |
| contracts-validate | ✓   | ✓   | ✓   | ✓   | ✓   |
| unit-tests         | ✓   | ✓   | ✓   | ✓   | ✓   |
| contract-tests     | -   | ✓   | ✓   | ✓   | ✓   |
| integration-tests  | -   | ✓   | ✓   | ✓   | ✓   |
| e2e                | -   | -   | ✓   | ✓   | ✓   |
| policy-scan        | -   | -   | ✓   | ✓   | ✓   |
| security-scan      | -   | -   | -   | ✓   | ✓   |
| sbom-attest        | -   | -   | -   | ✓   | ✓   |
| chaos              | -   | -   | -   | ✓   | ✓   |
| provenance-verify  | -   | -   | -   | -   | ✓   |
| dr-strategy        | -   | -   | -   | -   | ✓   |

## Artifact Storage

### Test Reports

**Location**: `artifact/test-reports/<domain>.<module>@Lx/`

**Contents**:

- JUnit XML reports
- JSON test results
- Coverage reports

### Supply Chain

**Location**: `artifact/supplychain/<domain>.<module>@Lx/`

**Contents**:

- `sbom.json` - CycloneDX SBOM
- `sbom.sha3-512` - Primary checksum
- `sbom.blake3` - Secondary checksum
- `vulnerabilities.json` - Scan results
- `attestation.json` - Attestation metadata
- `provenance.json` - SLSA provenance (L5 only)

## Development Workflow

### Creating a New Layer Implementation

1. **Navigate to layer directory**:

   ```bash
   cd <domain>/<module>/<module>-Lx/
   ```

2. **Review README.md** for layer requirements

3. **Implement source code** in `src/`:

   ```bash
   # Follow language-specific standards
   # Python: black, isort
   # TypeScript: eslint, prettier
   # Go: gofmt
   ```

4. **Define contracts** in `contracts/`:

   ```bash
   # Follow naming convention
   # Update version-map.yaml
   # Document changes in CHANGELOG.md
   ```

5. **Create manifests** in `manifests/`:

   ```bash
   # Use kustomize
   # Add policies for L3+
   # Validate with kubeconform
   ```

6. **Write tests** in `tests/`:

   ```bash
   # Unit tests (all layers)
   # Integration tests (L2+)
   # E2E tests (L3+)
   # Resilience tests (L4+)
   ```

7. **Validate locally**:

   ```bash
   # Structure validation
   python3 scripts/populate-layer-structure.py

   # Contract validation
   ajv validate -s contracts/*.schema.json

   # Manifest validation
   kubeconform -strict -kubernetes-version 1.30.0 manifests/kustomize/

   # Test execution
   npm test  # or pytest, go test
   ```

8. **Commit and push**:

   ```bash
   git add .
   git commit -m "feat: Implement <module>@Lx"
   git push
   ```

9. **CI/CD automatically runs**:
   - Structure validation
   - Contract validation
   - Manifest validation
   - Test automation
   - SBOM generation (L4+)

## Validation Commands

### Structure Validation

```bash
# Check directory structure
python3 scripts/populate-layer-structure.py

# Validate module.yaml files
find . -name "module.yaml" -exec python3 -c "import yaml; yaml.safe_load(open('{}'))" \;
```

### Contract Validation

```bash
# Validate JSON Schema
ajv validate -s contracts/*.schema.json

# Validate OpenAPI
openapi-spec-validator contracts/*.openapi.yaml

# Validate AsyncAPI
asyncapi validate contracts/*.asyncapi.yaml
```

### Manifest Validation

```bash
# Validate with kubeconform
kubeconform -strict -kubernetes-version 1.30.0 manifests/kustomize/

# Dry-run with kubectl
kubectl apply -k manifests/kustomize/ --dry-run=client

# Build kustomize
kustomize build manifests/kustomize/
```

### Test Execution

```bash
# Run all tests
make test

# Run unit tests
make test-unit

# Run integration tests
make test-integration

# Run E2E tests
npm run test:e2e
```

### SBOM Generation

```bash
# Generate SBOM
syft . -o cyclonedx-json --file sbom.json

# Scan for vulnerabilities
grype sbom:sbom.json

# Generate checksums
python3 -c "import hashlib; print(hashlib.sha3_512(open('sbom.json','rb').read()).hexdigest())"
b3sum sbom.json
```

## Troubleshooting

### Common Issues

#### Missing Required Directories

**Symptom**: CI fails with "Missing src/ in layer directory"
**Solution**: Ensure all required directories exist for the layer level

#### Invalid Contract Naming

**Symptom**: Warning about contract naming convention
**Solution**: Rename contract to follow `<domain>.<module>.<artifact>.<version>.(openapi|asyncapi|schema|proto).(yaml|json)`

#### Kustomization Build Failed

**Symptom**: "Kustomize build failed for directory"
**Solution**: Check `kustomization.yaml` syntax and referenced resources

#### Test Discovery Failed

**Symptom**: No tests found in directory
**Solution**: Ensure test files follow naming pattern `test_<area>_<case>.spec.(ts|py|go|sh)`

#### SBOM Generation Failed

**Symptom**: "SBOM generation failed for layer"
**Solution**: Ensure `src/` directory has analyzable content (package files, lock files)

## Migration Guide

### Migrating Existing Code to L1-L5 Structure

1. **Identify current module location**

2. **Determine appropriate layer** (start with L1-L2)

3. **Move source code** to `<module>-Lx/src/`

4. **Extract contracts** to `<module>-Lx/contracts/`

5. **Move manifests** to `<module>-Lx/manifests/kustomize/`

6. **Organize tests** into appropriate subdirectories

7. **Update imports and references**

8. **Validate structure** with validation script

9. **Run local tests**

10. **Submit PR** for CI/CD validation

## Best Practices

### Layer Selection

- **L1**: New modules, experimental features, development
- **L2**: Modules with integration requirements
- **L3**: Cross-module dependencies, production candidates
- **L4**: Production workloads, customer-facing services
- **L5**: Mission-critical, compliance-required services

### Contract Versioning

- Use semantic versioning: v1, v2, v3
- Document breaking changes in CHANGELOG
- Maintain backward compatibility when possible
- Use deprecation notices before removing old versions

### Test Organization

- Keep unit tests fast and isolated
- Use mocks for external dependencies
- E2E tests should cover critical user paths
- Resilience tests should test failure scenarios

### Security

- Never commit secrets or credentials
- Use environment variables for configuration
- Implement least privilege RBAC
- Enable security contexts on all workloads
- Regular vulnerability scanning

### Documentation

- Keep README.md up to date in each layer
- Document architectural decisions
- Provide examples in documentation
- Link to related modules and dependencies

## References

- [Main Repository README](../../README.md)
- [Module Configuration Guide](../module.yaml.example)
- [CI/CD Workflows](/.github/workflows/)
- [Testing Standards](../tests/README.md)
- [Security Guidelines](../../SECURITY.md)
- [JSON Schema Specification](https://json-schema.org/draft/2020-12/schema)
- [OpenAPI Specification](https://spec.openapis.org/oas/v3.1.0)
- [AsyncAPI Specification](https://www.asyncapi.com/docs/reference/specification/v3.0.0)
- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [Kustomize Documentation](https://kustomize.io/)
- [CycloneDX SBOM Standard](https://cyclonedx.org/)
- [SLSA Provenance](https://slsa.dev/provenance/v0.2)

## Support

For questions or issues:

1. Check this documentation
2. Review module-specific README files
3. Check CI/CD workflow logs
4. Open an issue in the repository
5. Contact the platform team

## Changelog

### 2024-11-06

- Initial implementation of L1-L5 structure across 245 directories
- Created 5 CI/CD validation workflows
- Established naming conventions and standards
- Generated comprehensive documentation

---

**Last Updated**: 2024-11-06  
**Version**: 1.0.0  
**Maintained By**: Platform Engineering Team

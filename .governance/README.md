# Governance Framework

This directory contains the governance framework for the ops-core-root-system repository.

## Overview

The governance framework enforces:

- **Platform-neutral standards**: Works with any Kubernetes distribution and GitOps tool (Argo CD, Flux)
- **Strict validation**: All resources must pass schema validation and policy checks
- **Naming conventions**: Standardized naming patterns for namespaces and resources
- **Lifecycle management**: Clear lifecycle stages (active, deprecated, retired)
- **Brand-neutral terminology**: Uses namespace.io/\* labels instead of vendor-specific terms

## Structure

```
.governance/
├── index.yaml              # Main governance index and discovery configuration
├── README.md              # This file

GOVERNANCE.manifest.json    # Root-level governance manifest
conftest/
└── policies/
    └── namespace.rego     # Conftest policies for namespace validation

gatekeeper/
└── templates/
    └── namespace-naming.yaml  # Gatekeeper constraint templates

templates/
└── impl/
    └── namespace.yaml     # Namespace template following team-domain-env pattern
```

## Key Files

### GOVERNANCE.manifest.json

Root-level manifest defining:

- Governance specification version (v1)
- Required CI checks
- Kubernetes version (1.30)
- Platform neutrality settings
- Validation requirements

### .governance/index.yaml

Central index for:

- Module discovery (templates, policies, workflows)
- Required workflows
- Policy enforcement settings
- Naming standards
- Compliance requirements

### conftest/policies/namespace.rego

OPA/Rego policies that validate:

- Namespace naming patterns: `^(team|tenant|feature)-[a-z0-9-]+$`
- Required labels: `namespace.io/lifecycle`, `namespace.io/name`
- Lifecycle values: active, deprecated, retired
- Annotations for metadata

### gatekeeper/templates/namespace-naming.yaml

Gatekeeper ConstraintTemplate and Constraint for:

- Runtime enforcement of naming conventions
- Label validation
- Lifecycle state validation

### templates/impl/namespace.yaml

Standard namespace template including:

- Namespace with required labels
- ResourceQuota
- LimitRange
- NetworkPolicies (deny-all, allow-internal)

## Validation

### Schema Validation

All YAML/JSON files must pass strict schema validation with no unknown fields.

### Policy Validation

#### Using Conftest

```bash
# Install conftest
brew install conftest  # or download from https://github.com/open-policy-agent/conftest

# Validate a namespace
conftest test namespaces/foundation/00-namespace.yaml -p conftest/policies/

# Validate all namespaces
find namespaces -name "*.yaml" -exec conftest test {} -p conftest/policies/ \;
```

#### Using OPA

```bash
# Install OPA
brew install opa  # or download from https://www.openpolicyagent.org/

# Compile rego policies
opa build conftest/policies/

# Test policies
opa test conftest/policies/
```

### Gatekeeper Validation

```bash
# Apply constraint template to cluster
kubectl apply -f gatekeeper/templates/namespace-naming.yaml

# Test namespace creation (should be blocked if invalid)
kubectl apply -f test-invalid-namespace.yaml
```

## CI Integration

The following workflows enforce governance:

1. **conflict-governance-check**: Validates governance compliance
2. **bootstrap-governance**: Initializes governance framework
3. **governance.yml**: Main governance validation workflow
4. **namespace-validation.yml**: Namespace-specific validation
5. **naming-governance-ci.yml**: Naming convention enforcement

## Naming Standards

### Namespaces

- **Pattern**: `^(team|tenant|feature)-[a-z0-9-]+$`
- **Examples**:
  - ✅ `team-platform-dev`
  - ✅ `tenant-customer-prod`
  - ✅ `feature-analytics-staging`
  - ❌ `my-namespace` (doesn't match pattern)
  - ❌ `Team-Platform` (uppercase not allowed)

### Labels

#### Required Labels

- `namespace.io/name`: Must match namespace metadata.name
- `namespace.io/lifecycle`: One of [active, deprecated, retired]

#### Recommended Labels

- `namespace.io/tier`: Tier level (foundation, platform, application)
- `namespace.io/team`: Owning team
- `namespace.io/domain`: Domain area
- `namespace.io/environment`: Environment (dev, staging, prod)

#### Standard Kubernetes Labels

- `app.kubernetes.io/managed-by`: Management tool (e.g., gitops)
- `app.kubernetes.io/part-of`: System name

### Annotations

#### Required Annotations

- `namespace.io/description`: Human-readable description
- `namespace.io/owner`: Owner email or team identifier

#### Recommended Annotations

- `namespace.io/created`: Creation timestamp
- `gitops.namespace.io/sync-wave`: Sync order (for GitOps)
- `gitops.namespace.io/prune`: Enable pruning (true/false)

## Lifecycle Management

Namespaces progress through lifecycle stages:

1. **active**: Currently in use, accepting new resources
2. **deprecated**: Still operational but scheduled for removal
3. **retired**: No longer accepting new resources, scheduled for deletion

### Lifecycle Transitions

```
active → deprecated → retired
```

#### Deprecated Namespaces

- Must maintain all existing functionality
- Should have migration plan documented
- Can accept critical updates only

#### Retired Namespaces

- Must have `namespace.io/retirement-date` annotation
- No new resources allowed
- Should be empty before deletion

## Hash Verification

All modified files must include dual hashes:

- **SHA3-512**: Quantum-resistant hash
- **BLAKE3**: High-performance hash

Example:

```
namespaces/foundation/00-namespace.yaml
  SHA3-512: [hash]
  BLAKE3: [hash]
```

## Rollback Procedures

To rollback governance changes:

```bash
# Revert last commit
git revert HEAD

# Revert specific commit
git revert <commit-sha>

# Revert PR merge
git revert -m 1 <merge-commit-sha>
```

## External System Requirements

Some operations require external permissions:

- **Gatekeeper installation**: Cluster admin access
- **CI workflow updates**: Repository write access
- **Policy enforcement**: Admission controller setup

Mark items as "需人工外部系統" if they require manual intervention.

## References

- [Kubernetes v1.30 Documentation](https://kubernetes.io/docs/)
- [Open Policy Agent](https://www.openpolicyagent.org/)
- [Conftest](https://www.conftest.dev/)
- [Gatekeeper](https://open-policy-agent.github.io/gatekeeper/)
- [GitOps Principles](https://opengitops.dev/)

## Support

For questions or issues:

1. Check existing workflows in `.github/workflows/`
2. Review policy files in `conftest/policies/`
3. Consult team documentation
4. Raise an issue in the repository

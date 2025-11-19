#!/usr/bin/env python3
"""
Populate L1-L5 layer directories with standardized structure.
Creates src/, contracts/, manifests/, and tests/ directories with appropriate files.
"""

import os
import sys
import yaml
from pathlib import Path
from typing import Dict, List

# Define layer requirements
LAYER_REQUIREMENTS = {
    "L1": {
        "description": "Minimal viable functionality, low risk baseline",
        "stability": "stable",
        "risk": "low",
        "required_dirs": ["src", "contracts", "manifests", "tests/unit"],
        "required_checks": ["schema-validate", "contracts-validate", "unit-tests"],
        "features": [
            "Basic schema validation",
            "Contract validation",
            "Unit tests",
            "Minimal RBAC permissions",
            "Basic deployment manifests"
        ]
    },
    "L2": {
        "description": "Contract tests and lightweight integration",
        "stability": "stable",
        "risk": "medium",
        "required_dirs": ["src", "contracts", "manifests", "tests/unit", "tests/integration"],
        "required_checks": ["All L1 checks", "contract-tests", "integration-tests"],
        "features": [
            "Contract testing",
            "Integration tests",
            "LimitRange/ResourceQuota",
            "Service mesh integration"
        ]
    },
    "L3": {
        "description": "Cross-module collaboration, rollback/canary deployment",
        "stability": "beta",
        "risk": "medium-high",
        "required_dirs": ["src", "contracts", "manifests/kustomize", "manifests/policies", "tests/unit", "tests/integration", "tests/e2e"],
        "required_checks": ["All L2 checks", "e2e", "policy-scan"],
        "features": [
            "E2E testing",
            "Policy scanning (Kyverno/Gatekeeper)",
            "Rollback strategies",
            "Canary deployments",
            "Cross-module contracts"
        ]
    },
    "L4": {
        "description": "Production-grade, HA/self-healing, supply chain evidence",
        "stability": "alpha",
        "risk": "high",
        "required_dirs": ["src", "contracts", "manifests/kustomize", "manifests/policies", "tests/unit", "tests/integration", "tests/e2e", "tests/resilience"],
        "required_checks": ["All L3 checks", "security-scan", "sbom-attest", "chaos"],
        "features": [
            "Security scanning (SAST/SCA)",
            "SBOM generation (CycloneDX/SPDX)",
            "Attestation/Provenance",
            "Chaos testing",
            "High availability configurations"
        ]
    },
    "L5": {
        "description": "Enterprise compliance, strict governance, DR strategy",
        "stability": "alpha",
        "risk": "very-high",
        "required_dirs": ["src", "contracts", "manifests/kustomize", "manifests/policies", "tests/unit", "tests/integration", "tests/e2e", "tests/resilience"],
        "required_checks": ["All L4 checks", "provenance-verify", "dr-strategy"],
        "features": [
            "DR drills",
            "Multi-region/multi-tenant",
            "Change freeze compliance",
            "Audit evidence",
            "Strict mode testing (no skips)"
        ]
    }
}


def create_readme(layer_dir: Path, domain: str, module: str, layer: str, module_id: str) -> None:
    """Create README.md for a layer directory."""
    layer_info = LAYER_REQUIREMENTS[layer]
    
    content = f"""# {module_id}

## Overview

**Domain**: {domain}  
**Module**: {module}  
**Layer**: {layer}  
**Stability**: {layer_info['stability']}  
**Risk Level**: {layer_info['risk']}

{layer_info['description']}

## Directory Structure

```
{layer_dir.name}/
├── src/              # Source code and executable logic
├── contracts/        # API/Event/Data model contracts
├── manifests/        # Kubernetes/Helm/Kustomize manifests
└── tests/            # Test suites
    ├── unit/         # Unit tests
    ├── integration/  # Integration tests (L2+)
    ├── e2e/          # End-to-end tests (L3+)
    └── resilience/   # Chaos/fault-injection tests (L4+)
```

## Required Checks

{chr(10).join(f"- {check}" for check in layer_info['required_checks'])}

## Features

{chr(10).join(f"- {feature}" for feature in layer_info['features'])}

## Standards and Rules

### src/
- Maintain consistent language formatting (Python: black, Go: fmt, TS: eslint/prettier)
- NO contracts or K8s manifests in src/

### contracts/
- **Naming**: `<domain>.<module>.<artifact>.<version>.(openapi|asyncapi|schema|proto).yaml|json`
- **Required**: Version field and CHANGELOG
- **Validation**: Schema must pass schema-validate (JSON Schema draft-2020-12 or OpenAPI v3.1)

### manifests/
- Support kustomize OR helm (choose one, or separate into subdirs)
- Must pass kubeconform/kubeval validation
- Must pass `kubectl --dry-run=server` test
- **Strict mode**: No unknown fields allowed

### tests/
- **Naming**: `test_<area>_<case>.spec.(py|ts|go|sh)`
- **Output**: Machine-readable reports (JUnit XML, JSON)
- **Coverage**: CI archival required

## Security

- **Primary Hash**: SHA3-512
- **Secondary Hash**: BLAKE3 (fast comparison)
- **RBAC**: Minimal permissions only
- **K8s Version**: 1.30
- **PodSecurity**: Standard enforcement

## Getting Started

1. Implement source code in `src/`
2. Define contracts in `contracts/` with proper versioning
3. Create deployment manifests in `manifests/`
4. Write comprehensive tests in `tests/`
5. Run layer-specific validation: `make validate-{layer.lower()}`

## CI/CD Integration

Changes to this layer trigger:
- Schema validation (contracts/)
- Manifest validation (kubeconform + dry-run)
- Test execution (appropriate level)
- Security scanning (L4+)
- Supply chain evidence generation (L4+)

## References

- [Main Documentation](../../README.md)
- [Module Configuration](../module.yaml)
- [CI/CD Workflows](/.github/workflows/)
"""
    
    readme_path = layer_dir / "README.md"
    readme_path.write_text(content)
    print(f"  ✓ Created {readme_path.relative_to(Path.cwd())}")


def create_contracts_structure(contracts_dir: Path, domain: str, module: str, layer: str) -> None:
    """Create contracts/ directory structure with templates."""
    contracts_dir.mkdir(parents=True, exist_ok=True)
    
    # Create version-map.yaml
    version_map = {
        "apiVersion": "v1",
        "kind": "VersionMap",
        "metadata": {
            "domain": domain,
            "module": module,
            "layer": layer
        },
        "spec": {
            "api_versions": {
                "v1": {
                    "status": "draft",
                    "breaking_changes": False
                }
            },
            "schema_versions": {
                "v1": {
                    "status": "draft",
                    "breaking_changes": False
                }
            },
            "event_versions": {
                "v1": {
                    "status": "draft",
                    "breaking_changes": False
                }
            }
        }
    }
    
    version_map_path = contracts_dir / "version-map.yaml"
    with open(version_map_path, 'w') as f:
        yaml.dump(version_map, f, default_flow_style=False, sort_keys=False)
    print(f"  ✓ Created {version_map_path.relative_to(Path.cwd())}")
    
    # Create sample schema template
    schema_template = {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "$id": f"https://schemas.ops-core/{domain}.{module}.sample.v1.schema.json",
        "title": f"{module.title()} Sample Schema",
        "description": f"Sample data schema for {domain}.{module}@{layer}",
        "type": "object",
        "properties": {
            "id": {
                "type": "string",
                "description": "Unique identifier"
            },
            "version": {
                "type": "string",
                "description": "Schema version",
                "const": "v1"
            },
            "metadata": {
                "type": "object",
                "properties": {
                    "created_at": {"type": "string", "format": "date-time"},
                    "updated_at": {"type": "string", "format": "date-time"}
                }
            }
        },
        "required": ["id", "version"]
    }
    
    schema_path = contracts_dir / f"{domain}.{module}.sample.v1.schema.json"
    with open(schema_path, 'w') as f:
        yaml.dump(schema_template, f, default_flow_style=False, indent=2)
    print(f"  ✓ Created {schema_path.relative_to(Path.cwd())}")
    
    # Create CHANGELOG
    changelog_content = f"""# {domain}.{module}@{layer} - Contract CHANGELOG

## [v1] - Draft

### Added
- Initial contract definitions
- Sample schema template
- Version mapping

### Standards
- JSON Schema: draft-2020-12
- OpenAPI: v3.1 (when applicable)
- AsyncAPI: v3.0 (when applicable)
- Protobuf: proto3 (when applicable)

### Validation
All contracts must pass:
- Schema validation (draft-2020-12)
- Breaking change detection
- Backward compatibility checks
"""
    
    changelog_path = contracts_dir / "CHANGELOG.md"
    changelog_path.write_text(changelog_content)
    print(f"  ✓ Created {changelog_path.relative_to(Path.cwd())}")


def create_manifests_structure(manifests_dir: Path, domain: str, module: str, layer: str) -> None:
    """Create manifests/ directory structure."""
    manifests_dir.mkdir(parents=True, exist_ok=True)
    
    # Create kustomize structure
    kustomize_dir = manifests_dir / "kustomize"
    kustomize_dir.mkdir(exist_ok=True)
    
    kustomization_yaml = {
        "apiVersion": "kustomize.config.k8s.io/v1beta1",
        "kind": "Kustomization",
        "metadata": {
            "name": f"{module}-{layer.lower()}"
        },
        "namespace": f"{domain}-{module}",
        "commonLabels": {
            "app.kubernetes.io/name": module,
            "app.kubernetes.io/part-of": domain,
            "app.kubernetes.io/layer": layer,
            "app.kubernetes.io/managed-by": "kustomize"
        },
        "resources": [],
        "configMapGenerator": [],
        "secretGenerator": []
    }
    
    kustomization_path = kustomize_dir / "kustomization.yaml"
    with open(kustomization_path, 'w') as f:
        yaml.dump(kustomization_yaml, f, default_flow_style=False, sort_keys=False)
    print(f"  ✓ Created {kustomization_path.relative_to(Path.cwd())}")
    
    # Create policies directory for L3+
    if layer in ["L3", "L4", "L5"]:
        policies_dir = manifests_dir / "policies"
        policies_dir.mkdir(exist_ok=True)
        
        readme_content = """# Policy Manifests

This directory contains policy definitions for:
- Kyverno policies
- OPA Gatekeeper constraints
- Pod Security Standards

## Validation

All policies must:
- Pass `kubectl --dry-run=server` validation
- Be tested with policy testing frameworks
- Include documentation and examples

## Standards

- No privileged containers without explicit justification
- Resource limits required
- Network policies enforced
- Image signing validation
"""
        policies_readme = policies_dir / "README.md"
        policies_readme.write_text(readme_content)
        print(f"  ✓ Created {policies_readme.relative_to(Path.cwd())}")
    
    # Create README
    readme_content = f"""# Kubernetes Manifests - {domain}.{module}@{layer}

## Structure

- `kustomize/` - Kustomize-based deployment
- `policies/` - Policy definitions (L3+)

## Validation

All manifests must pass:
```bash
# Kubeconform validation
kubeconform -strict -kubernetes-version 1.30.0 kustomize/

# Kubectl dry-run
kubectl apply -k kustomize/ --dry-run=server

# Policy validation
kubectl apply -f policies/ --dry-run=server
```

## Deployment

```bash
# Apply with kustomize
kubectl apply -k kustomize/

# Verify deployment
kubectl get all -n {domain}-{module}
```

## Standards

- Kubernetes version: 1.30
- Strict validation enabled
- Unknown fields: forbidden
- Minimal RBAC permissions
- PodSecurity: restricted (enforced)
"""
    
    manifests_readme = manifests_dir / "README.md"
    manifests_readme.write_text(readme_content)
    print(f"  ✓ Created {manifests_readme.relative_to(Path.cwd())}")


def create_tests_structure(tests_dir: Path, domain: str, module: str, layer: str) -> None:
    """Create tests/ directory structure."""
    tests_dir.mkdir(parents=True, exist_ok=True)
    
    # Determine which test directories to create based on layer
    test_subdirs = ["unit"]
    if layer in ["L2", "L3", "L4", "L5"]:
        test_subdirs.append("integration")
    if layer in ["L3", "L4", "L5"]:
        test_subdirs.append("e2e")
    if layer in ["L4", "L5"]:
        test_subdirs.append("resilience")
    
    for subdir in test_subdirs:
        test_subdir = tests_dir / subdir
        test_subdir.mkdir(exist_ok=True)
        
        # Create README for each test directory
        readme_content = f"""# {subdir.title()} Tests - {domain}.{module}@{layer}

## Purpose

{get_test_purpose(subdir)}

## Naming Convention

Test files must follow: `test_<area>_<case>.spec.(py|ts|go|sh)`

## Output Format

Tests must produce machine-readable reports:
- JUnit XML format
- JSON test results
- Coverage reports (when applicable)

## Running Tests

```bash
# Run all {subdir} tests
make test-{subdir}

# Run specific test
pytest {subdir}/test_example.spec.py  # Python
npm test {subdir}/test_example.spec.ts  # TypeScript
go test ./{subdir}/...  # Go
```

## Standards

- All tests must be deterministic
- No external dependencies without mocks
- Proper cleanup after test execution
- Meaningful test names and descriptions
"""
        
        test_readme = test_subdir / "README.md"
        test_readme.write_text(readme_content)
        print(f"  ✓ Created {test_readme.relative_to(Path.cwd())}")
        
        # Create sample test file
        create_sample_test(test_subdir, domain, module, layer, subdir)
    
    # Create main tests README
    main_readme_content = f"""# Test Suite - {domain}.{module}@{layer}

## Test Structure

{chr(10).join(f"- `{d}/` - {get_test_purpose(d)}" for d in test_subdirs)}

## Test Execution

```bash
# Run all tests
make test

# Run specific test level
make test-unit
make test-integration  # L2+
make test-e2e         # L3+
make test-resilience  # L4+
```

## CI/CD Integration

Tests are automatically triggered on:
- Changes to `src/`
- Changes to `tests/`
- Pull request validation
- Pre-deployment checks

## Standards

- **Naming**: `test_<area>_<case>.spec.(py|ts|go|sh)`
- **Output**: JUnit XML + JSON reports
- **Coverage**: Minimum 80% for L4+
- **Performance**: Tests must complete within reasonable time

## Test Reports

Test reports are archived in: `artifact/test-reports/{domain}.{module}@{layer}/`
"""
    
    main_readme = tests_dir / "README.md"
    main_readme.write_text(main_readme_content)
    print(f"  ✓ Created {main_readme.relative_to(Path.cwd())}")


def get_test_purpose(test_type: str) -> str:
    """Get test purpose description."""
    purposes = {
        "unit": "Unit tests for individual components and functions",
        "integration": "Integration tests for component interactions",
        "e2e": "End-to-end tests for complete workflows",
        "resilience": "Chaos engineering and fault injection tests"
    }
    return purposes.get(test_type, "Test suite")


def create_sample_test(test_dir: Path, domain: str, module: str, layer: str, test_type: str) -> None:
    """Create a sample test file."""
    # Create TypeScript sample test
    ts_test = f"""// {domain}.{module}@{layer} - {test_type} test sample
import {{ describe, it, expect }} from 'vitest';

describe('{module} {test_type} tests', () => {{
  it('should validate basic functionality', () => {{
    // Arrange
    const input = {{ id: 'test-1', version: 'v1' }};
    
    // Act
    const result = input.id;
    
    // Assert
    expect(result).toBe('test-1');
  }});
  
  it('should handle error cases', () => {{
    // Test error handling
    expect(() => {{
      throw new Error('Expected error');
    }}).toThrow('Expected error');
  }});
}});
"""
    
    ts_test_path = test_dir / f"test_{module}_{test_type}_sample.spec.ts"
    ts_test_path.write_text(ts_test)
    print(f"  ✓ Created {ts_test_path.relative_to(Path.cwd())}")


def create_src_structure(src_dir: Path, domain: str, module: str, layer: str) -> None:
    """Create src/ directory structure."""
    src_dir.mkdir(parents=True, exist_ok=True)
    
    readme_content = f"""# Source Code - {domain}.{module}@{layer}

## Structure

This directory contains the source code and executable logic for {module}.

## Standards

### Code Formatting
- **Python**: black, isort
- **Go**: gofmt, goimports
- **TypeScript**: eslint, prettier
- **Rust**: rustfmt

### Linting
Run language-specific linters before commit:
```bash
# Python
black src/ && isort src/
pylint src/

# TypeScript
npm run lint
npm run type-check

# Go
go fmt ./...
golangci-lint run
```

### File Organization
- Keep contracts OUT of src/ (use contracts/ directory)
- Keep K8s manifests OUT of src/ (use manifests/ directory)
- Maintain clear separation of concerns
- Use consistent naming conventions

## Building

```bash
# TypeScript
npm run build

# Python
python -m build

# Go
go build -o bin/{module}
```

## Security

- No hardcoded secrets
- Use environment variables for configuration
- Validate all inputs
- Follow OWASP security guidelines
"""
    
    readme_path = src_dir / "README.md"
    readme_path.write_text(readme_content)
    print(f"  ✓ Created {readme_path.relative_to(Path.cwd())}")


def populate_layer_directory(layer_dir: Path, domain: str, module: str, layer: str, module_id: str) -> None:
    """Populate a single layer directory with standard structure."""
    print(f"\nPopulating {layer_dir.relative_to(Path.cwd())}...")
    
    # Remove .gitkeep if it exists
    gitkeep = layer_dir / ".gitkeep"
    if gitkeep.exists():
        gitkeep.unlink()
        print(f"  ✓ Removed .gitkeep")
    
    # Create README
    create_readme(layer_dir, domain, module, layer, module_id)
    
    # Create src/ structure
    create_src_structure(layer_dir / "src", domain, module, layer)
    
    # Create contracts/ structure
    create_contracts_structure(layer_dir / "contracts", domain, module, layer)
    
    # Create manifests/ structure
    create_manifests_structure(layer_dir / "manifests", domain, module, layer)
    
    # Create tests/ structure
    create_tests_structure(layer_dir / "tests", domain, module, layer)


def find_and_populate_layers(repo_root: Path) -> None:
    """Find all L1-L5 directories and populate them."""
    # Find all module.yaml files
    module_files = list(repo_root.glob("*/*/module.yaml"))
    
    print(f"Found {len(module_files)} modules with module.yaml")
    
    processed = 0
    for module_file in module_files:
        module_dir = module_file.parent
        module_name = module_dir.name
        domain_dir = module_dir.parent
        domain_name = domain_dir.name
        
        # Skip domain-level module.yaml files
        if module_dir == domain_dir:
            continue
        
        # Load module.yaml to get module info
        try:
            with open(module_file, 'r') as f:
                module_data = yaml.safe_load(f)
            
            module_id_base = module_data.get('spec', {}).get('moduleIdBase', f"{domain_name}.{module_name}")
            tiers = module_data.get('spec', {}).get('tiers', [])
            
            # Process each tier/layer
            for tier in tiers:
                layer_name = tier.get('name', '')
                layer_path = tier.get('path', '')
                module_id = tier.get('moduleId', f"{module_id_base}@{layer_name}")
                
                if layer_name and layer_path:
                    layer_dir = module_dir / layer_path
                    if layer_dir.exists():
                        populate_layer_directory(layer_dir, domain_name, module_name, layer_name, module_id)
                        processed += 1
        
        except Exception as e:
            print(f"Error processing {module_file}: {e}")
            continue
    
    print(f"\n✅ Successfully populated {processed} layer directories")


def main():
    """Main execution function."""
    # Try to determine repository root dynamically
    repo_root = Path(os.getenv('GITHUB_WORKSPACE', Path.cwd()))
    
    # If not in GitHub Actions, try to find .git directory
    if not (repo_root / '.git').exists():
        current = Path.cwd()
        while current != current.parent:
            if (current / '.git').exists():
                repo_root = current
                break
            current = current.parent
    
    if not repo_root.exists() or not (repo_root / '.git').exists():
        print(f"Error: Repository root not found. Current directory: {Path.cwd()}")
        print("Please run this script from within the repository.")
        sys.exit(1)
    
    print("=" * 80)
    print("L1-L5 Layer Structure Population Script")
    print("=" * 80)
    print(f"Repository: {repo_root}")
    print()
    
    find_and_populate_layers(repo_root)
    
    print("\n" + "=" * 80)
    print("✅ Layer structure population complete!")
    print("=" * 80)


if __name__ == "__main__":
    main()

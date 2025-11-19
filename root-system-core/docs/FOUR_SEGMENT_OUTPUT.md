# Four-Segment Output Structure

This document describes the standardized four-segment output structure for all CI/CD governance operations.

## Overview

All governance workflows produce a standardized four-segment output:

1. **Result** - Executable artifacts and evidence
2. **Validation** - Structure checks and integrity verification
3. **Rollback** - Recovery procedures and commands
4. **Required Inputs** - Dependencies and prerequisites

This structure ensures:
- **Zero Fabrication**: All outputs based on actual artifacts
- **Evidence-Based**: Traceable sources for every result
- **Actionable**: Clear procedures for validation and rollback
- **Reproducible**: Complete dependency documentation

## Segment 1: Result (Executable Artifacts)

### Purpose
Contains all concrete outputs from scans, tests, and remediations.

### Structure

```
result/
├── security-scan.json          # Security scan results
├── code-quality.json           # Code quality results
├── digest-index.json           # Dual-hash file index
├── remediation-report.json     # Remediation execution report
└── sbom/
    ├── sbom.cdx.json          # CycloneDX SBOM
    └── sbom.spdx.json         # SPDX SBOM
```

### Content Requirements

#### security-scan.json

```json
{
  "tool": "Trivy + Semgrep",
  "version": "latest",
  "timestamp": "2024-01-01T00:00:00Z",
  "scan_id": "enhanced-scan-20240101-120000-12345",
  "target": {
    "repository": "org/repo",
    "ref": "refs/heads/main",
    "commit": "abc123..."
  },
  "severity_distribution": {
    "critical": 0,
    "high": 2,
    "medium": 5,
    "low": 10,
    "info": 3
  },
  "findings": [
    {
      "id": "CVE-2024-XXXX",
      "severity": "HIGH",
      "package": "express",
      "current_version": "4.17.1",
      "fixed_version": "4.18.2",
      "file": "package.json",
      "line": 15,
      "remediation": "npm install express@4.18.2"
    }
  ],
  "scan_results_location": "artifacts/scan-results/security/"
}
```

#### code-quality.json

```json
{
  "tool": "flake8 + pylint + ESLint + golangci-lint",
  "version": "latest",
  "timestamp": "2024-01-01T00:00:00Z",
  "scan_id": "enhanced-scan-20240101-120000-12345",
  "languages": {
    "python": {
      "tools": ["flake8", "pylint", "bandit"],
      "status": "success"
    },
    "javascript_typescript": {
      "tools": ["eslint", "typescript"],
      "status": "success"
    },
    "golang": {
      "tools": ["golangci-lint"],
      "status": "success"
    }
  },
  "metrics": {
    "total_errors": 5,
    "total_warnings": 20,
    "total_info": 15
  },
  "file_details": [
    {
      "file": "src/auth.js",
      "tool": "eslint",
      "errors": 2,
      "warnings": 5,
      "auto_fixable": true,
      "issues": [
        {
          "line": 42,
          "column": 10,
          "rule": "no-unused-vars",
          "severity": "error",
          "message": "'userId' is defined but never used",
          "fix_available": true
        }
      ]
    }
  ]
}
```

#### digest-index.json

```json
{
  "version": "1.0.0",
  "algorithm": {
    "primary": "SHA3-512",
    "secondary": "BLAKE3"
  },
  "total_files": 1234,
  "digests": [
    {
      "path": "src/index.ts",
      "sha3_512": "abc123...",
      "blake3": "def456...",
      "size": 4096
    }
  ]
}
```

#### remediation-report.json

```json
{
  "timestamp": "2024-01-01T00:00:00Z",
  "inputs": {
    "eslint_report": true,
    "flake8_report": true,
    "semgrep_report": true,
    "trivy_report": true
  },
  "plans": [
    {
      "id": "eslint-fix",
      "risk": "low",
      "mode": "execute",
      "cmd": ["npx", "eslint", ".", "--fix"],
      "explain": "Auto-fix ESLint issues",
      "files_affected": ["*.js", "*.ts"]
    },
    {
      "id": "deps-bump-plan",
      "risk": "medium",
      "mode": "plan-only",
      "cmd": ["npm", "update", "--save"],
      "proposed_actions": ["npm update --save"],
      "packages": ["express", "react"],
      "explain": "Dependency upgrade plan (dry-run only)"
    }
  ],
  "execution": [
    {
      "id": "eslint-fix",
      "risk": "low",
      "mode": "execute",
      "rc": 0,
      "executed": true,
      "output": "Fixed 15 issues..."
    }
  ],
  "risk_policy": {
    "low": "直接執行自動化修復（可回滾），產出 PR 與變更清單",
    "medium": "先試跑與靜態驗證，提供可執行命令，不入侵主分支",
    "high": "先試跑與靜態驗證，提供可執行命令，不入侵主分支"
  }
}
```

### Evidence Requirements

All results MUST:
- Reference source files with absolute or relative paths
- Include timestamps (ISO 8601 format)
- Specify tool names and versions
- Provide severity/confidence scores
- List affected files with line numbers where applicable

## Segment 2: Validation (Structure & Integrity Checks)

### Purpose
Provides verification that results are correct and complete.

### Structure

```
validation/
├── kubeconform.txt            # K8s manifest validation
├── json-validation-summary.txt # JSON schema validation
├── json-validation-errors.txt  # Detailed JSON errors
├── python-syntax-check.txt     # Python syntax validation
└── dual-hash-verification.txt  # Hash integrity check
```

### Validation Procedures

#### Kubernetes Manifests

```bash
# Validate with kubeconform (Kubernetes 1.30)
find . \( -name "*.yaml" -o -name "*.yml" \) | \
  grep -E '(k8s|kubernetes|manifests|deployment)' | \
  while read -r file; do
    kubeconform -strict -summary -kubernetes-version 1.30.0 "$file"
  done
```

#### JSON Schema Validation

```bash
# Validate all JSON files
find . -name "*.json" -not -path "*/node_modules/*" | \
  while read -r file; do
    if ! jq empty "$file" 2>/dev/null; then
      echo "Invalid: $file"
    fi
  done
```

#### Dual-Hash Verification

```bash
# Verify file integrity
python tools/scripts/compute-dual-hash.py --verify

# Expected output:
# ✓ All hashes verified successfully
```

#### Test Execution

```bash
# Run all tests
npm run test:unit
npm run test:integration

# Or specific test suites
python -m pytest tests/
go test ./...
```

### Validation Criteria

A validation PASSES if:
- All JSON files parse correctly
- All K8s manifests pass kubeconform strict mode
- All dual-hash verifications match
- All unit tests pass
- No critical security vulnerabilities remain

A validation FAILS if:
- Any schema validation fails
- Hash mismatches detected
- Tests fail
- Critical/high severity issues unresolved

## Segment 3: Rollback (Recovery Procedures)

### Purpose
Documents exact steps to revert changes if needed.

### Structure

```
rollback/
├── git-rollback.sh            # Git revert commands
├── k8s-rollback.sh           # Kubernetes rollback commands
├── deps-rollback.sh          # Dependency reversion
└── README.md                 # Rollback documentation
```

### Rollback Templates

#### Git Rollback

```bash
#!/bin/bash
# Rollback to commit: {{ commit_sha }}

git revert {{ commit_sha }}
git push origin {{ branch_name }}
```

#### Kubernetes Rollback

```bash
#!/bin/bash
# Rollback deployment

kubectl rollout undo deployment/{{ deployment_name }} -n {{ namespace }}
kubectl rollout status deployment/{{ deployment_name }} -n {{ namespace }}
```

#### Dependency Rollback

```bash
#!/bin/bash
# Restore previous dependency versions

# Node.js
git checkout HEAD~1 -- package.json package-lock.json
npm ci

# Python
git checkout HEAD~1 -- requirements.txt
pip install -r requirements.txt
```

### Rollback Requirements

Every remediation MUST include:
- Exact commands to revert changes
- Expected state after rollback
- Verification steps
- Estimated rollback time

See [ROLLBACK.md](ROLLBACK.md) for complete procedures.

## Segment 4: Required Inputs (Dependencies & Prerequisites)

### Purpose
Documents all tools, credentials, and configurations needed.

### Structure

```
required-inputs/
├── tools.txt                 # Required tools and versions
├── env-vars.txt             # Environment variables
├── credentials.txt          # Required credentials
└── README.md               # Setup instructions
```

### Required Tools

```yaml
# Minimal required tools
tools:
  python:
    version: ">=3.11"
    packages:
      - blake3
      - flake8
      - black
      - autopep8
  
  nodejs:
    version: ">=20"
    packages:
      - eslint
      - typescript
  
  go:
    version: ">=1.21"
    optional: true
  
  security:
    - trivy: latest
    - semgrep: latest
    - kubeconform: "0.6.6"
  
  utilities:
    - jq: latest
    - gh: latest  # GitHub CLI
    - git: ">=2.30"
```

### Environment Variables

```bash
# Required
GITHUB_TOKEN="<token>"          # For API access and PR creation

# Optional
PYTHON_VERSION="3.11"           # Python version
NODE_VERSION="20"               # Node.js version
GO_VERSION="1.21"              # Go version
CONFIDENCE_THRESHOLD="0.85"     # Automation threshold
AUTOMATION_LEVEL="B"            # A, B, or C
```

### Credentials

```yaml
credentials:
  github:
    token: GITHUB_TOKEN
    permissions:
      - contents: write
      - pull-requests: write
      - security-events: write
  
  optional:
    container_registry:
      username: REGISTRY_USERNAME
      password: REGISTRY_PASSWORD
```

### Installation Script

```bash
#!/bin/bash
# Install all required tools

# Python
python -m pip install --upgrade pip
pip install blake3 flake8 black autopep8

# Node.js
npm ci

# Trivy
curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin

# Semgrep
pip install semgrep

# kubeconform
wget https://github.com/yannh/kubeconform/releases/download/v0.6.6/kubeconform-linux-amd64.tar.gz
tar xf kubeconform-linux-amd64.tar.gz
sudo mv kubeconform /usr/local/bin/
```

## Comment Alignment Policy

### Zero Fabrication Rule

CI comments MUST NOT claim "all checks passed" if ANY check failed.

### Comment Generation Logic

```python
def generate_comment(scan_results):
    """Generate CI comment aligned with actual results."""
    
    # Extract actual results
    failed_checks = []
    for check in scan_results:
        if check['status'] != 'success':
            failed_checks.append({
                'name': check['name'],
                'severity': check['severity'],
                'files': check['files'],
                'line_numbers': check['line_numbers'],
                'remediation': check['remediation']
            })
    
    # Generate comment
    if failed_checks:
        comment = "## ❌ Checks Failed\n\n"
        comment += f"**Total Failed**: {len(failed_checks)}\n\n"
        
        for check in failed_checks:
            comment += f"### {check['name']}\n"
            comment += f"- Severity: {check['severity']}\n"
            comment += f"- Files: {', '.join(check['files'])}\n"
            comment += f"- Remediation: {check['remediation']}\n\n"
    else:
        comment = "## ✅ All Checks Passed\n\n"
    
    return comment
```

### Comment Template

```markdown
## 🔒 CI Scan Results

**Scan ID**: `{{ scan_id }}`
**Timestamp**: {{ timestamp }}

### Failed Checks

{{ #if failed_checks }}
| Tool | Severity | File | Line | Remediation |
|------|----------|------|------|-------------|
{{ #each failed_checks }}
| {{ tool }} | {{ severity }} | {{ file }} | {{ line }} | {{ remediation }} |
{{ /each }}

### Auto Remediation Coverage

- **Total Issues**: {{ total_issues }}
- **Auto-Fixed**: {{ auto_fixed }} ({{ coverage_percent }}%)
- **Requires Review**: {{ requires_review }}

{{ else }}
✅ All automated checks passed
{{ /if }}

### Artifacts

- [Security Scan Results]({{ security_scan_url }})
- [Code Quality Results]({{ quality_scan_url }})
- [Dual-Hash Index]({{ digest_index_url }})

### Actions

{{ #if failed_checks }}
- [ ] Review failed checks
- [ ] Apply suggested remediations
- [ ] Re-run security scan
{{ else }}
- [x] All checks passed
- [ ] Ready to merge
{{ /if }}
```

## Usage in Workflows

### Enhanced Security Scan

```yaml
- name: Generate four-segment output
  run: |
    mkdir -p final-report/{result,validation,rollback,required-inputs}
    
    # Segment 1: Result
    cp artifacts/security-scan.json final-report/result/
    cp artifacts/code-quality.json final-report/result/
    cp artifacts/digest-index.json final-report/result/
    
    # Segment 2: Validation
    cp artifacts/reports/validation/* final-report/validation/
    
    # Segment 3: Rollback
    generate-rollback-procedures.sh > final-report/rollback/README.md
    
    # Segment 4: Required Inputs
    list-dependencies.sh > final-report/required-inputs/tools.txt
```

### Enhanced Remediation

```yaml
- name: Generate remediation report
  run: |
    # Include all four segments in remediation report
    python generate-remediation-report.py \
      --result artifacts/remediation-report.json \
      --validation artifacts/dual-hash-post.tsv \
      --rollback docs/ROLLBACK.md \
      --required-inputs tools/install.sh
```

## Validation Checklist

Before finalizing any workflow output:

- [ ] All result files exist and are valid JSON/YAML
- [ ] Source paths are listed for every finding
- [ ] Validation procedures are documented and executable
- [ ] Rollback commands are tested and verified
- [ ] Required inputs are complete and accurate
- [ ] Comments accurately reflect scan results
- [ ] No fabricated data or placeholder values
- [ ] Dual-hash verification passes
- [ ] All artifacts are uploaded with proper retention

## See Also

- [Enhanced Security Scan Workflow](.github/workflows/enhanced-security-scan.yml)
- [Enhanced Remediation Workflow](.github/workflows/enhanced-remediation.yml)
- [Rollback Procedures](ROLLBACK.md)
- [Dual-Hash Computation](../tools/scripts/compute-dual-hash.py)

# Enhanced Security & Quality Scanning Implementation Guide

## Overview

This document provides a comprehensive guide to the enhanced security and quality scanning infrastructure implemented for the AI Governance Platform.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Architecture](#architecture)
3. [Components](#components)
4. [Workflows](#workflows)
5. [Tools](#tools)
6. [Configuration](#configuration)
7. [Usage Examples](#usage-examples)
8. [Troubleshooting](#troubleshooting)

---

## Quick Start

### Prerequisites

```bash
# System Requirements
- Python 3.11+
- Node.js 20+
- Go 1.21+ (optional, for Go projects)

# Install Python dependencies
pip install blake3

# Install Node dependencies
npm install

# Install optional security tools
# Trivy
curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin

# Semgrep
python3 -m pip install semgrep

# Kubeconform
wget https://github.com/yannh/kubeconform/releases/download/v0.6.4/kubeconform-linux-amd64.tar.gz
tar xf kubeconform-linux-amd64.tar.gz
sudo mv kubeconform /usr/local/bin/
```

### Running the Enhanced Scan

#### Via GitHub Actions

The enhanced security scan runs automatically on:
- Push to `main`, `develop`, `feature/**`, `copilot/**` branches
- Pull requests to `main` or `develop`
- Daily at 02:00 UTC
- Manual trigger via workflow dispatch

#### Locally

```bash
# Compute dual hashes
python3 tools/scripts/compute-dual-hash.py \
    --repo-root . \
    --output artifacts/digest-index.json

# Verify hashes
python3 tools/scripts/compute-dual-hash.py \
    --repo-root . \
    --output artifacts/digest-index.json \
    --verify

# Run auto-remediation (dry-run)
python3 03-ai-governance/auto-remediation/remediation-engine.py \
    --input issues.json \
    --dry-run \
    --output remediation-results.json

# Run E2E tests
bash 13-testing/e2e/run.sh
```

---

## Architecture

### Four-Segment Output Model

The enhanced scanning follows a four-segment output model:

#### 1. Result (Executable Artifacts)
- `security-scan.json`: Security vulnerability results
- `code-quality.json`: Code quality metrics
- `digest-index.json`: SHA3-512 + BLAKE3 file hashes
- `sbom-spdx.json`: Software Bill of Materials (SPDX format)
- `sbom-cyclonedx.json`: SBOM (CycloneDX format)

#### 2. Validation
- Kubernetes manifest validation (kubeconform 1.30, strict mode)
- JSON schema validation
- Dual hash verification
- Test execution reports

#### 3. Rollback
- Git revert procedures
- Kubectl rollback commands
- Helm rollback procedures
- Snapshot restoration guides

#### 4. Required Inputs
- Tool dependencies
- Environment variables
- Minimal required inputs
- Reasonable defaults

---

## Components

### 1. Dual Hash Computation (`tools/scripts/compute-dual-hash.py`)

**Purpose**: Compute authoritative (SHA3-512) and fast (BLAKE3) hashes for all repository files.

**Features**:
- Excludes build artifacts and dependencies
- Generates structured JSON output
- Supports verification mode
- Progress reporting

**Output Format** (`digest-index.json`):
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
      "path": "relative/path/to/file.ts",
      "sha3_512": "abc123...",
      "blake3": "def456...",
      "size": 4096
    }
  ]
}
```

### 2. Enhanced Security Scan Workflow

**Location**: `.github/workflows/enhanced-security-scan.yml`

**Jobs**:
1. **Metadata Generation**: Creates scan ID and timestamp
2. **Security Scan**: Trivy + Semgrep SAST
3. **Code Quality (Python)**: flake8, pylint, bandit
4. **Code Quality (JS/TS)**: ESLint, TypeScript type checking
5. **Code Quality (Go)**: golangci-lint
6. **Quality Summary**: Aggregates all quality results
7. **Compute Hashes**: Generates SHA3-512 + BLAKE3 digests
8. **Supply Chain**: SBOM generation with Syft
9. **Validation**: Kubernetes + JSON schema validation
10. **Final Report**: Four-segment output generation

**Key Features**:
- All actions use pinned SHAs for security
- Minimal permissions (least privilege)
- Concurrent job execution for speed
- Comprehensive artifact retention (90 days)
- GitHub Security tab integration

### 3. Auto-Remediation Engine

**Location**: `03-ai-governance/auto-remediation/remediation-engine.py`

**Capabilities**:
- Security vulnerability fixes
- Code quality improvements
- Naming convention corrections
- Dependency updates

**Automation Levels**:
- **Level A**: Generate PR for manual review
- **Level B**: Auto-merge after validation (confidence ≥ 0.85)
- **Level C**: Auto-merge + auto-delete (confidence ≥ 0.95)

**Usage**:
```bash
python3 03-ai-governance/auto-remediation/remediation-engine.py \
    --input issues.json \
    --confidence-threshold 0.85 \
    --output results.json
```

### 4. RAG Decision Support

**Location**: `03-ai-governance/rag-decision-support/`

**Components**:
- **Prompt Templates**: Pre-defined prompts for common scenarios
- **Decision Log**: Audit trail of all AI decisions
- **Knowledge Base**: Retrieved documentation and best practices

**Decision Log Schema**:
```json
{
  "decision_id": "unique-id",
  "timestamp": "ISO-8601",
  "trigger": {
    "type": "security alert | policy violation | ...",
    "details": "..."
  },
  "llm_interaction": {
    "prompt": "...",
    "output": "...",
    "confidence": 0.92
  },
  "selected_action": {
    "action": "...",
    "automation_level": "B"
  }
}
```

### 5. OPA Policy Evaluator

**Location**: `03-ai-governance/policy-evaluator/`

**Policies**:
- Namespace naming conventions
- Resource quota requirements
- Network policy enforcement
- Label and annotation requirements

**Testing**:
```bash
# Run OPA tests
opa test 03-ai-governance/policy-evaluator/opa/

# Run Conftest tests
conftest verify -p 03-ai-governance/policy-evaluator/opa/ \
    03-ai-governance/policy-evaluator/conftest/tests/
```

### 6. Observability

**Prometheus Rules**: `08-observability/prometheus/rules/ai-governance-rules.yaml`

**Alert Groups**:
1. Security & Vulnerability Alerts
2. Code Quality Alerts
3. Hash Integrity Alerts
4. SBOM & Supply Chain Alerts
5. Governance & Policy Alerts
6. AI Governance Metrics
7. Workflow Health Alerts
8. SLA Monitoring

**Grafana Dashboard**: `08-observability/grafana/dashboards/ai-governance-dashboard.json`

**Panels**:
- Security scan overview
- Code quality errors
- Hash verification status
- Dependency vulnerabilities
- AI governance metrics
- Policy violations timeline
- Workflow success rate
- SBOM generation status
- Test coverage trend
- SLA compliance

---

## Workflows

### Enhanced Security Scan Workflow

**Trigger Events**:
```yaml
on:
  push:
    branches: [main, develop, 'feature/**', 'copilot/**']
  pull_request:
    branches: [main, develop]
  schedule:
    - cron: '0 2 * * *'  # Daily at 02:00 UTC
  workflow_dispatch:
```

**Workflow Inputs**:
- `scan_scope`: all | security | quality | supply-chain

**Environment Variables**:
```yaml
ARTIFACT_DIR: artifacts
REPORT_DIR: artifacts/reports
CONFIDENCE_THRESHOLD: '0.85'
AUTOMATION_LEVEL: 'B'
PYTHON_VERSION: '3.11'
GO_VERSION: '1.21'
NODE_VERSION: '20'
```

**Artifacts Generated**:
- `security-scan-results-{scan_id}/`
- `quality-python-{scan_id}/`
- `quality-javascript-{scan_id}/`
- `quality-golang-{scan_id}/`
- `digest-index-{scan_id}/digest-index.json`
- `sbom-{scan_id}/`
- `validation-{scan_id}/`
- `final-report-{scan_id}/`

---

## Tools

### 1. Security Scanners

**Trivy**:
```bash
# Filesystem scan
trivy fs --format json --output trivy-fs.json .

# Config scan
trivy config --format json --output trivy-config.json .

# Container scan
trivy image --format json --output trivy-image.json image:tag
```

**Semgrep**:
```bash
# SAST scan
semgrep --config "p/security-audit" \
    --config "p/owasp-top-ten" \
    --json --output semgrep.json .
```

### 2. Code Quality Tools

**Python**:
```bash
# flake8
flake8 --max-line-length=120 --format=json --output-file=flake8.json .

# pylint
pylint --output-format=json . > pylint.json

# bandit (security)
bandit -f json -o bandit.json -r .
```

**JavaScript/TypeScript**:
```bash
# ESLint
npx eslint . --ext .ts,.tsx,.js,.jsx --format json --output-file eslint.json

# TypeScript
npx tsc --noEmit
```

**Go**:
```bash
# golangci-lint
golangci-lint run --out-format json > golangci-lint.json
```

### 3. SBOM Generators

**Syft**:
```bash
# SPDX format
syft . -o spdx-json > sbom-spdx.json

# CycloneDX format
syft . -o cyclonedx-json > sbom-cyclonedx.json
```

**CycloneDX (Node.js)**:
```bash
cyclonedx-npm --output-file sbom-cyclonedx.json
```

### 4. Kubernetes Validation

**Kubeconform**:
```bash
# Validate manifests
kubeconform -strict -kubernetes-version 1.30.0 -summary manifest.yaml
```

---

## Configuration

### Module Configuration (`module.yaml`)

Every module should have a `module.yaml` file:

```yaml
name: "module-name"
version: "1.0.0"
owner: "team-name"
language: "typescript"

dependencies:
  internal: ["01-core/identity"]
  external: ["@radix-ui/react-dialog@^1.0.0"]

governance-policies:
  - "naming-conventions"
  - "security-baseline"

sbom-enabled: true
security-level: "high"

ai-governance:
  auto-remediation: true
  rag-enabled: true
  automation-level: "B"
  confidence-threshold: 0.85
```

### Workflow Configuration

Customize the enhanced scan workflow:

```yaml
# .github/workflows/enhanced-security-scan.yml
env:
  CONFIDENCE_THRESHOLD: '0.90'  # Increase for stricter auto-merge
  AUTOMATION_LEVEL: 'A'         # Change to A for manual review only
```

---

## Usage Examples

### Example 1: Run Complete Enhanced Scan

```bash
# Trigger via GitHub CLI
gh workflow run enhanced-security-scan.yml

# With specific scope
gh workflow run enhanced-security-scan.yml \
    -f scan_scope=security
```

### Example 2: Compute and Verify Hashes

```bash
# Compute hashes
python3 tools/scripts/compute-dual-hash.py \
    --repo-root /path/to/repo \
    --output digest-index.json

# Verify hashes
python3 tools/scripts/compute-dual-hash.py \
    --repo-root /path/to/repo \
    --output digest-index.json \
    --verify
```

### Example 3: Auto-Remediation

```bash
# Create issues file
cat > issues.json <<EOF
{
  "issues": [
    {
      "id": "CVE-2024-12345",
      "type": "security_vulnerability",
      "package": "lodash",
      "current_version": "4.17.15",
      "fixed_version": "4.17.21",
      "severity": "HIGH",
      "cve_id": "CVE-2024-12345"
    }
  ]
}
EOF

# Run remediation
python3 03-ai-governance/auto-remediation/remediation-engine.py \
    --input issues.json \
    --confidence-threshold 0.85 \
    --output results.json

# Dry run first
python3 03-ai-governance/auto-remediation/remediation-engine.py \
    --input issues.json \
    --dry-run \
    --output results.json
```

### Example 4: OPA Policy Evaluation

```bash
# Test namespace
cat > namespace.yaml <<EOF
apiVersion: v1
kind: Namespace
metadata:
  name: ai-governance-platform
  labels:
    app.kubernetes.io/name: governance
    app.kubernetes.io/instance: main
    app.kubernetes.io/managed-by: kustomize
  annotations:
    governance.ai/owner: platform-team
    governance.ai/resource-quota: enabled
    governance.ai/network-policy: enabled
EOF

# Evaluate policy
opa eval -d 03-ai-governance/policy-evaluator/opa/namespace_naming.rego \
    -i namespace.yaml \
    'data.namespace.naming.allow'
```

### Example 5: E2E Testing

```bash
# Run all E2E tests
bash 13-testing/e2e/run.sh

# View test results
cat /tmp/ai-governance-e2e-test/report.html
```

---

## Troubleshooting

### Common Issues

#### 1. Blake3 Module Not Found

```bash
# Solution: Install blake3
pip install blake3
```

#### 2. Workflow Fails on Semgrep

```bash
# Check Semgrep installation
semgrep --version

# Install if missing
python3 -m pip install semgrep
```

#### 3. Hash Verification Fails

```bash
# Recompute hashes
python3 tools/scripts/compute-dual-hash.py \
    --repo-root . \
    --output artifacts/digest-index.json

# Check for file modifications
git status
```

#### 4. OPA Policy Tests Fail

```bash
# Check OPA installation
opa version

# Run tests with verbose output
opa test -v 03-ai-governance/policy-evaluator/opa/
```

#### 5. Auto-Remediation Not Creating PRs

- Ensure GitHub token has correct permissions
- Check automation level setting
- Verify confidence threshold

### Debug Mode

Enable debug logging:

```bash
# For Python scripts
export LOG_LEVEL=DEBUG
python3 tools/scripts/compute-dual-hash.py ...

# For workflows
# Add to workflow file:
env:
  ACTIONS_STEP_DEBUG: true
  ACTIONS_RUNNER_DEBUG: true
```

---

## Best Practices

1. **Always run dry-run first** for auto-remediation
2. **Verify hashes regularly** to detect tampering
3. **Keep SBOM up-to-date** after dependency changes
4. **Monitor Prometheus alerts** for policy violations
5. **Review decision logs** for AI governance audit trail
6. **Test policies** before deploying to production
7. **Use automation levels appropriately**:
   - Level A: For critical changes
   - Level B: For routine fixes
   - Level C: For trivial updates only

---

## Support

For issues or questions:
- Create an issue in GitHub
- Review decision logs for AI governance decisions
- Check Prometheus alerts for system health
- Consult RAG prompt templates for examples

---

**Version**: 1.0.0  
**Last Updated**: 2025-11-06  
**Maintained by**: AI Governance Team

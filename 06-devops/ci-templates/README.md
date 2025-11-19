# CI Templates Module

## Overview
The CI Templates module provides reusable, secure CI/CD pipeline templates for building, testing, and deploying AI governance platform components across multiple platforms.

## Purpose
- Standardize CI/CD workflows across teams
- Implement security best practices in pipelines
- Enable SBOM generation and artifact signing
- Automate testing and quality gates
- Support multi-platform deployments

## Prerequisites
- GitHub Actions, GitLab CI, or Jenkins
- Container registry access
- Signing keys for artifact attestation
- Secret management system

## Development

### Local Development
```bash
# Validate GitHub Actions workflow
act -l

# Test workflow locally
act -j build

# Validate GitLab CI
gitlab-ci-lint .gitlab-ci.yml
```

### Testing
```bash
# Test templates with mock data
npm run test:templates

# Validate all workflows
make validate-workflows
```

## GitHub Actions Templates

### Build and Test Template
```yaml
# .github/workflows/build-test.yml
name: Build and Test

on:
  pull_request:
  push:
    branches: [main, develop]

jobs:
  build-test:
    uses: ai-governance/ci-templates/.github/workflows/build-test-template.yml@v1
    with:
      node-version: '20'
      run-tests: true
      coverage-threshold: 80
    secrets:
      REGISTRY_TOKEN: ${{ secrets.REGISTRY_TOKEN }}
```

### Security Scan Template
```yaml
# .github/workflows/security.yml
name: Security Scan

on:
  pull_request:
  schedule:
    - cron: '0 2 * * *'

jobs:
  security:
    uses: ai-governance/ci-templates/.github/workflows/security-scan.yml@v1
    with:
      enable-sbom: true
      enable-sast: true
      enable-dependency-scan: true
```

### Release Template
```yaml
# .github/workflows/release.yml
name: Release

on:
  push:
    tags:
      - 'v*'

jobs:
  release:
    uses: ai-governance/ci-templates/.github/workflows/release.yml@v1
    with:
      sign-artifacts: true
      generate-sbom: true
      publish-registry: ghcr.io
    secrets:
      SIGNING_KEY: ${{ secrets.SIGNING_KEY }}
      REGISTRY_TOKEN: ${{ secrets.REGISTRY_TOKEN }}
```

## GitLab CI Templates

### Build Template
```yaml
# .gitlab-ci.yml
include:
  - project: 'ai-governance/ci-templates'
    file: '/templates/build.yml'

build:
  extends: .build-template
  variables:
    BUILD_ENV: production
    ENABLE_CACHE: "true"
```

### Test Template
```yaml
test:
  extends: .test-template
  variables:
    TEST_SUITE: all
    COVERAGE_THRESHOLD: 80
  coverage: '/Coverage: \d+\.\d+%/'
```

### Deploy Template
```yaml
deploy:
  extends: .deploy-template
  variables:
    ENVIRONMENT: production
    K8S_CLUSTER: prod-cluster
  only:
    - main
```

## Template Features

### 1. Build Templates
- Multi-language support (Node.js, Python, Go, Java)
- Dependency caching
- Artifact generation
- SBOM creation

### 2. Test Templates
- Unit test execution
- Integration tests
- Code coverage reporting
- Quality gate enforcement

### 3. Security Templates
- SAST scanning
- Dependency vulnerability scanning
- Secret detection
- License compliance

### 4. Deploy Templates
- Multi-environment support
- Blue-green deployments
- Canary releases
- Rollback automation

### 5. Release Templates
- Semantic versioning
- Changelog generation
- Artifact signing
- Release notes automation

## Reusable Workflows

### Composite Action Example
```yaml
# .github/actions/governance-check/action.yml
name: 'Governance Check'
description: 'Validate governance policies'
inputs:
  policy-file:
    description: 'Path to policy file'
    required: true
runs:
  using: 'composite'
  steps:
    - name: Validate policies
      shell: bash
      run: |
        governance-cli validate ${{ inputs.policy-file }}
```

## Pipeline Examples

### Complete CI/CD Pipeline
```yaml
name: Complete Pipeline

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build
        uses: ai-governance/ci-templates/actions/build@v1
  
  test:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Test
        uses: ai-governance/ci-templates/actions/test@v1
  
  security:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Security Scan
        uses: ai-governance/ci-templates/actions/security@v1
  
  deploy:
    needs: [test, security]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy
        uses: ai-governance/ci-templates/actions/deploy@v1
        with:
          environment: production
```

## Custom Template Usage

### Extending Templates
```yaml
jobs:
  custom-build:
    uses: ai-governance/ci-templates/.github/workflows/build.yml@v1
    with:
      node-version: '20'
      # Add custom steps
      pre-build-script: './scripts/pre-build.sh'
      post-build-script: './scripts/post-build.sh'
```

## Best Practices
- Use template versions for stability
- Cache dependencies for speed
- Implement quality gates
- Sign all artifacts
- Generate SBOMs for all builds
- Run security scans on every commit
- Automate deployment to staging
- Require manual approval for production

## Governance Integration
This module integrates with the AI governance framework:
- Generates SBOMs via `07-security/sbom-tools`
- Signs artifacts via `07-security/attestation`
- Runs contract tests from `13-testing/contract-tests`
- Deploys via `06-devops/gitops-flux`

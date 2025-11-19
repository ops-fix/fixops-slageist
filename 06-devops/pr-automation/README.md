# PR Automation Module

## Overview
The PR Automation module provides intelligent automation for pull request workflows, including governance validation, automated reviews, labeling, and merge management.

## Purpose
- Automate pull request governance checks
- Implement automated code review assistance
- Manage PR labels and assignments
- Enable auto-merge for compliant PRs
- Enforce repository policies
- Streamline developer workflows

## Prerequisites
- GitHub App or GitLab Bot credentials
- Webhook endpoint accessible from GitHub/GitLab
- Node.js 20+ for running the bot
- Redis for state management
- Database for audit logs

## Development

### Local Development
```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env

# Run bot locally
npm run dev

# Test webhook locally with ngrok
ngrok http 3000
```

### Testing
```bash
# Run unit tests
npm run test:unit

# Run webhook tests
npm run test:webhooks

# Test automation rules
npm run test:rules
```

## Deployment
```bash
# Build for production
npm run build

# Deploy as GitHub App
npm run deploy

# Deploy to Kubernetes
kubectl apply -f deploy/
```

## Configuration

### GitHub App Setup
```yaml
# .github/pr-automation.yml
governance:
  require_policy_check: true
  require_sbom: true
  block_security_issues: true

auto_label:
  enabled: true
  rules:
    - pattern: "*.py"
      labels: ["python"]
    - pattern: "*.ts"
      labels: ["typescript"]
    - contains: "governance"
      labels: ["governance"]

auto_assign:
  enabled: true
  reviewers:
    - team: platform-team
      paths: ["04-platform/**"]
    - team: security-team
      paths: ["07-security/**"]

auto_merge:
  enabled: true
  conditions:
    - approvals: 2
    - checks_pass: true
    - no_conflicts: true
    - governance_approved: true
```

## Automation Features

### 1. Governance Checks
```typescript
// Automatic governance validation
async function checkGovernance(pr: PullRequest) {
  const results = await Promise.all([
    validateContracts(pr),
    checkSecurityPolicies(pr),
    verifyCompliance(pr),
    validateSBOM(pr)
  ]);
  
  if (results.every(r => r.passed)) {
    await addLabel(pr, 'governance:approved');
  } else {
    await requestChanges(pr, results);
  }
}
```

### 2. Auto-Labeling
```typescript
// Automatically label PRs based on files changed
const labelRules = {
  'security': /security|auth|crypto/i,
  'breaking-change': /BREAKING/,
  'documentation': /\.md$|docs\//,
  'governance': /governance|policy|compliance/i,
};
```

### 3. Review Assignment
```typescript
// Assign reviewers based on code ownership
const codeOwners = {
  '04-platform/': ['@platform-team'],
  '07-security/': ['@security-team'],
  '**/*.go': ['@go-experts'],
};
```

### 4. Auto-Merge
```typescript
// Merge when conditions are met
async function autoMerge(pr: PullRequest) {
  if (
    pr.approvals >= 2 &&
    pr.checksPass &&
    pr.governanceApproved &&
    !pr.hasConflicts
  ) {
    await mergePR(pr, { method: 'squash' });
  }
}
```

## Webhook Handlers

### Pull Request Opened
```typescript
app.on('pull_request.opened', async (context) => {
  const pr = context.payload.pull_request;
  
  // Add labels
  await autoLabel(pr);
  
  // Assign reviewers
  await assignReviewers(pr);
  
  // Run governance checks
  await runGovernanceChecks(pr);
  
  // Add welcome comment
  await addComment(pr, welcomeMessage);
});
```

### Pull Request Updated
```typescript
app.on('pull_request.synchronize', async (context) => {
  const pr = context.payload.pull_request;
  
  // Re-run checks
  await runGovernanceChecks(pr);
  
  // Update status
  await updateStatus(pr);
});
```

### Review Submitted
```typescript
app.on('pull_request_review.submitted', async (context) => {
  const pr = context.payload.pull_request;
  const review = context.payload.review;
  
  if (review.state === 'approved') {
    // Check if ready for auto-merge
    await checkAutoMerge(pr);
  }
});
```

## Custom Checks

### Governance Policy Check
```yaml
# Check that runs on every PR
name: Governance Policy
on: [pull_request]

jobs:
  governance:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run Governance Check
        uses: ai-governance/pr-automation/actions/governance-check@v1
        with:
          policy-file: .github/governance-policy.yml
```

### Contract Validation
```yaml
# Validate API contracts
name: Contract Validation
on: [pull_request]

jobs:
  contracts:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Validate Contracts
        uses: ai-governance/pr-automation/actions/contract-check@v1
```

## Bot Commands

Users can interact with the bot via PR comments:

```bash
# Run governance checks
/governance check

# Auto-merge when ready
/auto-merge enable

# Assign specific reviewers
/assign @security-team

# Add labels
/label governance security

# Request SBOM generation
/sbom generate
```

## Metrics and Reporting
```typescript
// Track automation metrics
const metrics = {
  prsAutoLabeled: 150,
  prsAutoMerged: 45,
  governanceChecksFailed: 12,
  averageTimeToMerge: '4.5 hours'
};
```

## Governance Integration
This module integrates with the AI governance framework:
- Validates contracts via `01-core/contracts`
- Enforces policies via `07-security/policy-enforcement`
- Runs contract tests from `13-testing/contract-tests`
- Reports metrics to `08-observability/logging`

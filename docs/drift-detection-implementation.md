# Drift Detection Implementation Guide

## Overview

The AI Architect Platform - Drift Detection workflow monitors and remediates configuration, infrastructure, and AI governance drift across the platform.

## Workflow Jobs

### 1. Configuration Drift Detection
**Purpose**: Detects drift in configuration files across the platform

**Scripts**:
- `detect-configuration-drift.js` - Scans for configuration changes
- `analyze-drift-patterns.js` - Identifies patterns in detected drifts
- `generate-drift-report.js` - Creates comprehensive drift summary

**Output**: `drift-reports/` directory with JSON reports

### 2. Infrastructure Drift Detection
**Purpose**: Detects drift in infrastructure configurations

**Scripts**:
- `detect-infrastructure-drift.js` - Scans infrastructure resources
- `compare-infrastructure-state.js` - Compares desired vs actual state
- `generate-infrastructure-drift-report.js` - Creates infrastructure summary

**Output**: `infrastructure-reports/` directory with JSON reports

### 3. AI Governance Drift Detection
**Purpose**: Detects drift in AI governance policies and configurations

**Scripts**:
- `detect-ai-governance-drift.js` - Scans AI governance policies
- `check-policy-compliance-drift.js` - Validates policy compliance
- `generate-governance-drift-report.js` - Creates governance summary

**Output**: `governance-drift-reports/` directory with JSON reports

### 4. Automated Drift Remediation
**Purpose**: Evaluates and executes remediation for detected drifts

**Scripts**:
- `evaluate-remediation-needs.js` - Determines required actions
- `execute-automated-remediation.js` - Runs automated fixes
- `ai-powered-remediation.js` - Uses AI for complex scenarios
- `verify-remediation-success.js` - Validates remediation
- `update-remediation-metrics.js` - Updates telemetry

**Output**: Console logs and metrics updates

## Workflow Triggers

- **Schedule**: Daily at 6 AM UTC (`cron: '0 6 * * *'`)
- **Manual**: Via `workflow_dispatch` in GitHub Actions UI

## Running Locally

### All Jobs Sequentially
```bash
# Configuration Drift
npm run detect-configuration-drift
npm run analyze-drift-patterns
npm run generate-drift-report

# Infrastructure Drift
npm run detect-infrastructure-drift
npm run compare-infrastructure-state
npm run generate-infrastructure-drift-report

# AI Governance Drift
npm run detect-ai-governance-drift
npm run check-policy-compliance-drift
npm run generate-governance-drift-report

# Remediation
npm run evaluate-remediation-needs
npm run execute-automated-remediation
npm run ai-powered-remediation
npm run verify-remediation-success
npm run update-remediation-metrics
```

### Individual Jobs
```bash
# Run just configuration drift detection
npm run detect-configuration-drift

# Run just remediation evaluation
npm run evaluate-remediation-needs
```

## Report Structure

### Configuration Drift Report
```json
{
  "timestamp": "2025-11-18T09:00:00.000Z",
  "type": "configuration",
  "status": "no-drift-detected",
  "files_checked": 0,
  "drifts_found": 0,
  "details": []
}
```

### Infrastructure Drift Report
```json
{
  "timestamp": "2025-11-18T09:00:00.000Z",
  "type": "infrastructure",
  "status": "no-drift-detected",
  "resources_checked": 0,
  "drifts_found": 0,
  "details": []
}
```

### AI Governance Drift Report
```json
{
  "timestamp": "2025-11-18T09:00:00.000Z",
  "type": "ai-governance",
  "status": "compliant",
  "policies_checked": 0,
  "violations_found": 0,
  "details": []
}
```

## Current Implementation Status

✅ **Completed**:
- Workflow structure and job definitions
- npm script integration
- Basic script implementations
- Report generation
- Error handling and timeouts
- Artifact uploads

🚧 **Future Enhancements**:
- Actual drift detection logic (currently placeholder)
- Integration with infrastructure tools (Terraform, Kubernetes)
- AI model integration for intelligent remediation
- Slack/Teams notifications
- Dashboard for drift visualization
- Historical trend analysis
- Automated PR creation for fixes

## Architecture

```
.github/workflows/drift-detection.yml
├── configuration-drift (Job 1)
├── infrastructure-drift (Job 2)
├── ai-governance-drift (Job 3)
└── auto-remediation (Job 4)
    └── needs: [Job 1, Job 2, Job 3]

scripts/
├── detect-configuration-drift.js
├── analyze-drift-patterns.js
├── generate-drift-report.js
├── detect-infrastructure-drift.js
├── compare-infrastructure-state.js
├── generate-infrastructure-drift-report.js
├── detect-ai-governance-drift.js
├── check-policy-compliance-drift.js
├── generate-governance-drift-report.js
├── evaluate-remediation-needs.js
├── execute-automated-remediation.js
├── ai-powered-remediation.js
├── verify-remediation-success.js
└── update-remediation-metrics.js
```

## Error Handling

All jobs include:
- Timeout limits (10-15 minutes)
- Proper Node.js setup with caching
- Artifact upload even on failure (`if: always()`)
- Graceful handling of missing files (`if-no-files-found: ignore`)

## Security Considerations

- Scripts use only Node.js fs and path modules
- No external network calls
- No eval() or exec() usage
- Reports stored as artifacts (30-day retention)
- Proper permissions: `contents: read`

## Monitoring

View workflow runs:
```
https://github.com/root-gov-dev/ops-core-root-system/actions/workflows/drift-detection.yml
```

Download artifacts:
```
- drift-detection-reports
- infrastructure-drift-reports
- governance-drift-reports
```

## Troubleshooting

### Job fails with "npm: command not found"
Ensure Node.js setup step is present:
```yaml
- name: Setup Node.js
  uses: actions/setup-node@v4
  with:
    node-version: '18'
    cache: 'npm'
```

### Script not found error
Verify script exists and is executable:
```bash
ls -la scripts/detect-*.js
chmod +x scripts/detect-*.js
```

### No reports generated
Check script output for errors:
```bash
npm run detect-configuration-drift
```

## Contributing

To add new drift detection types:

1. Create script in `scripts/`
2. Add npm script to `package.json`
3. Update workflow with new job or steps
4. Test locally before committing
5. Update this documentation

## References

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Drift Detection Best Practices](https://github.com/root-gov-dev/ops-core-root-system/blob/main/docs/)
- [AI Architect Platform Documentation](../README.md)

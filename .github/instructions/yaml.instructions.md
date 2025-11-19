---
applyTo: "**/*.yaml,**/*.yml"
excludeAgent: copilot-chat
---

# YAML/Workflow Review Guidelines

## GitHub Actions Workflows
- Use minimal permissions principle
- Include timeout values for jobs
- Cache dependencies (npm, pnpm)
- Proper error handling
- Clear job and step names

## Module Configuration (module.yaml)
- Valid moduleId format: `<domain>.<module>@Lx`
- Proper tier designation (L1-L5)
- Correct stability level
- Appropriate risk level
- Required checks defined

## Security
- No secrets in workflow files
- Use GitHub Secrets for sensitive data
- Validate workflow inputs

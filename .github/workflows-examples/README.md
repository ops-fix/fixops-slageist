# GitHub Workflows Examples

This directory contains example workflows that demonstrate advanced features and best practices for the ops-core-root-system platform.

## Available Examples

### 1. GitHub App Authentication (`github-app-auth-example.yml`)

Demonstrates how to use GitHub App authentication for secure automation workflows.

**Features Demonstrated:**
- Creating pull requests with GitHub App tokens
- Cross-repository access using app credentials
- Git operations (commit, push) with app authentication
- Security validation and best practices

**Use Cases:**
- Automated PR creation
- Cross-repository automation
- Secure git operations
- Enhanced audit trails

**Prerequisites:**
- GitHub App created and installed
- Secrets configured:
  - `GH_APP_ID`: GitHub App ID
  - `GH_APP_PRIVATE_KEY`: Private key in PEM format
  - `GH_APP_INSTALLATION_ID`: (Optional) Installation ID

**To Run:**
```bash
# Via GitHub UI: Actions → Example: GitHub App Authentication → Run workflow
# Select the action type (create-pr, cross-repo-access, git-operations)

# Via GitHub CLI:
gh workflow run github-app-auth-example.yml -f action-type=create-pr
```

## Using These Examples

### Option 1: Copy to Workflows Directory

To use an example as an active workflow:

```bash
cp .github/workflows-examples/github-app-auth-example.yml .github/workflows/
```

### Option 2: Reference in Your Workflows

Extract relevant steps from examples and incorporate them into your workflows:

```yaml
steps:
  - uses: ./.github/actions/github-app-auth
    id: auth
    with:
      app-id: ${{ secrets.GH_APP_ID }}
      private-key: ${{ secrets.GH_APP_PRIVATE_KEY }}
  
  - name: Use the token
    env:
      GITHUB_TOKEN: ${{ steps.auth.outputs.token }}
    run: |
      # Your automation here
```

### Option 3: Run Manually

Examples are configured with `workflow_dispatch` triggers and can be run manually through the GitHub Actions UI or CLI.

## Security Considerations

All examples follow security best practices:

- ✅ Minimal workflow permissions
- ✅ SHA-pinned actions
- ✅ Timeout limits on jobs
- ✅ Token masking
- ✅ Secure credential handling
- ✅ Input validation

## Adding New Examples

When adding new example workflows:

1. **Name Convention**: `{feature}-example.yml`
2. **Documentation**: Include clear comments and descriptions
3. **Prerequisites**: Document required secrets/configuration
4. **Security**: Follow security best practices
5. **Testing**: Test examples before committing

### Example Template

```yaml
# Example: {Feature Name}
# This workflow demonstrates {what it does}

name: 'Example: {Feature Name}'

on:
  workflow_dispatch:
    inputs:
      # Define inputs

permissions:
  contents: read  # Minimal permissions

jobs:
  example-job:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      # Your steps here
```

## Related Documentation

- [GitHub App Authentication Action](../.github/actions/github-app-auth/README.md)
- [GitHub App Auth Implementation](../../GITHUB_APP_AUTH_IMPLEMENTATION.md)
- [Workflows README](../.github/workflows/README.md)
- [Repository Instructions](../../.github/copilot-instructions.md)

## Support

For questions or issues with examples:

1. Check the example's inline comments
2. Review related action/workflow documentation
3. Check the repository's main README
4. Open an issue with the `documentation` label

## Contributing

Contributions of new examples are welcome! Please ensure:

- Examples are well-documented
- Security best practices are followed
- Prerequisites are clearly listed
- Examples are tested and working
- Code follows repository conventions

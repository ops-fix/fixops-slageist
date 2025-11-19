# GitHub App Authentication Action

A reusable composite action that generates short-lived installation access tokens from GitHub App credentials for secure automation workflows.

## Overview

This action enables GitHub workflows to authenticate as a GitHub App instead of using personal access tokens (PATs) or the default `GITHUB_TOKEN`. This provides several security and operational benefits:

- **Enhanced Security**: Short-lived tokens that expire automatically
- **Fine-grained Permissions**: Scoped to specific repositories and permissions
- **Better Audit Trails**: Actions appear as the GitHub App in audit logs
- **No PAT Management**: Eliminates the need for personal access tokens
- **Compliance**: Aligns with GitHub's security best practices and privacy policies

## Prerequisites

### 1. Create a GitHub App

1. Navigate to your organization or user settings
2. Go to **Developer settings** → **GitHub Apps** → **New GitHub App**
3. Configure the app:
   - **Name**: Choose a descriptive name (e.g., "Automation Bot")
   - **Homepage URL**: Your repository or organization URL
   - **Webhook**: Can be disabled for basic automation
   - **Permissions**: Grant only the permissions your workflows need
     - Repository permissions (e.g., Contents: Read & Write, Pull Requests: Read & Write)
     - Organization permissions (if needed)
   - **Where can this GitHub App be installed?**: Choose appropriately

4. After creation:
   - Note the **App ID**
   - Generate and download a **Private Key** (PEM format)
   - Install the app on your repository or organization
   - Note the **Installation ID** (found in the installation URL)

### 2. Store Credentials as Secrets

Add the following secrets to your repository:

- `GH_APP_ID`: Your GitHub App ID
- `GH_APP_PRIVATE_KEY`: The private key (PEM format, include headers)
- `GH_APP_INSTALLATION_ID`: (Optional) Installation ID for faster token generation

## Usage

### Basic Usage

```yaml
- name: Authenticate with GitHub App
  id: github-app
  uses: ./.github/actions/github-app-auth
  with:
    app-id: ${{ secrets.GH_APP_ID }}
    private-key: ${{ secrets.GH_APP_PRIVATE_KEY }}

- name: Use GitHub App token
  run: |
    # Use the token for API calls or git operations
    git config --global user.name "App Name[bot]"
    git config --global user.email "app-id+app-name[bot]@users.noreply.github.com"
  env:
    GITHUB_TOKEN: ${{ steps.github-app.outputs.token }}
```

### With Installation ID

For faster token generation, provide the installation ID:

```yaml
- name: Authenticate with GitHub App
  id: github-app
  uses: ./.github/actions/github-app-auth
  with:
    app-id: ${{ secrets.GH_APP_ID }}
    private-key: ${{ secrets.GH_APP_PRIVATE_KEY }}
    installation-id: ${{ secrets.GH_APP_INSTALLATION_ID }}
```

### For Specific Repository

Generate token for a different repository:

```yaml
- name: Authenticate with GitHub App
  id: github-app
  uses: ./.github/actions/github-app-auth
  with:
    app-id: ${{ secrets.GH_APP_ID }}
    private-key: ${{ secrets.GH_APP_PRIVATE_KEY }}
    repository: 'owner/other-repo'
```

### Complete Workflow Example

```yaml
name: Automated PR Creation
on:
  push:
    branches: [main]

jobs:
  create-pr:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v4

      - name: Authenticate with GitHub App
        id: github-app
        uses: ./.github/actions/github-app-auth
        with:
          app-id: ${{ secrets.GH_APP_ID }}
          private-key: ${{ secrets.GH_APP_PRIVATE_KEY }}

      - name: Create Pull Request
        uses: peter-evans/create-pull-request@v6
        with:
          token: ${{ steps.github-app.outputs.token }}
          title: 'Automated updates'
          branch: 'automated-updates'
```

## Inputs

| Name | Description | Required | Default |
|------|-------------|----------|---------|
| `app-id` | GitHub App ID | Yes | - |
| `private-key` | GitHub App private key (PEM format) | Yes | - |
| `installation-id` | GitHub App installation ID | No | Auto-detected |
| `repository` | Target repository (format: owner/repo) | No | Current repository |

## Outputs

| Name | Description |
|------|-------------|
| `token` | Generated installation access token |
| `token-expiration` | Token expiration timestamp (ISO 8601 format) |

## Security Considerations

### Token Security

- ✅ Tokens are automatically masked in workflow logs
- ✅ Tokens expire after 1 hour (GitHub's default)
- ✅ Tokens are scoped to the permissions granted to the GitHub App
- ✅ Private key is only used during token generation and never logged

### Best Practices

1. **Minimal Permissions**: Grant only the permissions your workflows need
2. **Secure Secrets**: Store App ID and private key as repository/organization secrets
3. **Rotate Keys**: Regularly rotate GitHub App private keys
4. **Monitor Usage**: Review GitHub App activity in audit logs
5. **Separate Apps**: Use different GitHub Apps for different purposes/environments

### Private Key Management

The private key should be stored as a secret in PEM format:

```
-----BEGIN RSA PRIVATE KEY-----
[key contents]
-----END RSA PRIVATE KEY-----
```

⚠️ **Never** commit the private key to your repository!

## Comparison with Other Authentication Methods

| Method | Security | Permissions | Audit Trail | Expiration |
|--------|----------|-------------|-------------|------------|
| **GITHUB_TOKEN** | Good | Limited | Workflow | 1 hour |
| **Personal Access Token** | Fair | Broad | User | Manual |
| **GitHub App** | Best | Scoped | App | 1 hour |

## Troubleshooting

### Error: "Could not find installation"

**Solution**: Ensure the GitHub App is installed on the target repository or organization.

### Error: "Bad credentials"

**Solution**: 
- Verify the App ID is correct
- Ensure the private key includes the header and footer lines
- Check that the private key hasn't been revoked

### Error: "Resource not accessible by integration"

**Solution**: The GitHub App doesn't have the required permissions. Update the app's permissions in its settings.

### Token expiration issues

**Solution**: Tokens expire after 1 hour. Regenerate the token if your workflow runs longer, or structure your workflow to complete within the expiration window.

## References

- [GitHub Apps Documentation](https://docs.github.com/en/apps)
- [Authenticating with GitHub Apps](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app)
- [GitHub App Permissions](https://docs.github.com/en/rest/overview/permissions-required-for-github-apps)
- [GitHub Security Best Practices](https://docs.github.com/en/actions/security-guides/security-hardening-for-github-actions)

## Contributing

Issues and pull requests are welcome! Please ensure all security credentials are properly masked and never committed to the repository.

## License

This action is part of the ops-core-root-system platform and follows the repository's license terms.

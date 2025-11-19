# Security Policy

## Supported Versions

Currently supported versions of the Auto-Remediation Engine:

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

We take the security of the Auto-Remediation Engine seriously. If you discover a security vulnerability, please follow these steps:

### 1. **Do Not** Open a Public Issue

Please do not open a public GitHub issue if the bug is a security vulnerability.

### 2. Report via Email

Send details of the vulnerability to: **security@ops-core-root-system.dev**

Include:

- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

### 3. Response Timeline

- **Initial Response**: Within 48 hours
- **Status Update**: Within 7 days
- **Fix Timeline**: Based on severity
  - Critical: 1-3 days
  - High: 7 days
  - Medium: 14 days
  - Low: 30 days

## Security Best Practices

### Token Management

1. **Never** commit GitHub tokens to the repository
2. Use environment variables or GitHub Secrets
3. Rotate tokens regularly (at least every 90 days)
4. Use tokens with minimum required permissions

### Permissions

The Auto-Remediation Engine requires:

**Minimum Required**:

- `contents: write` - To create branches and commits
- `pull-requests: write` - To create and manage PRs
- `actions: read` - To detect workflow failures

**Optional**:

- `issues: write` - For issue management
- `checks: write` - For check run updates

### Running in Production

1. **Enable Dry-Run First**: Test with `DRY_RUN=true`
2. **Start with Level A**: Conservative automation
3. **Monitor Activity**: Review PRs created by the engine
4. **Gradual Rollout**: Increase automation level progressively
5. **Branch Protection**: Enable required reviews for critical branches

### Known Security Considerations

1. **Command Execution**: The engine executes git and npm commands
   - Commands are sanitized and validated
   - No user input is directly executed
   - All commands run in isolated context

2. **GitHub API Access**: Limited by token permissions
   - Use fine-grained personal access tokens
   - Scope tokens to specific repositories

3. **Dependency Security**: Automated security fixes
   - `npm audit fix` is used conservatively
   - `--force` only in Level C automation
   - Changes always create PRs for review

## Security Updates

Security updates are released as soon as possible after discovery. Subscribe to:

- GitHub Security Advisories
- Release notifications
- Security mailing list (security@ops-core-root-system.dev)

## Responsible Disclosure

We believe in responsible disclosure. We commit to:

1. Acknowledging receipt of vulnerability reports within 48 hours
2. Providing regular updates on remediation progress
3. Crediting researchers in security advisories (if desired)
4. Not taking legal action against good-faith security researchers

## Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [GitHub Security Best Practices](https://docs.github.com/en/code-security)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)

---

**Last Updated**: 2025-01-09
**Security Contact**: security@ops-core-root-system.dev

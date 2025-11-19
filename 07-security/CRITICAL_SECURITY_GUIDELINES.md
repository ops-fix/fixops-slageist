# 🔐 Critical Security Guidelines | 關鍵安全指南

**Version**: 1.0.0  
**Last Updated**: 2025-11-17  
**Severity**: CRITICAL

---

## ⚠️ NEVER COMMIT SECRETS TO VERSION CONTROL

### ❌ Prohibited Actions | 禁止操作

**DO NOT** commit any of the following to Git repositories:

1. **Private Keys** (RSA, EC, SSH keys)

   ```
   -----BEGIN RSA PRIVATE KEY-----
   -----BEGIN EC PRIVATE KEY-----
   -----BEGIN OPENSSH PRIVATE KEY-----
   ```

2. **API Keys & Tokens**
   - GitHub Personal Access Tokens
   - AWS Access Keys
   - API Keys for any service
   - OAuth tokens
   - JWT secrets

3. **Passwords & Credentials**
   - Database passwords
   - Service account credentials
   - Admin passwords
   - Any authentication credentials

4. **Certificates & Key Stores**
   - SSL/TLS certificates with private keys
   - Java keystores (.jks, .p12)
   - PFX files

5. **Configuration Files with Secrets**
   - `.env` files with real values
   - `config.yml` with sensitive data
   - Database connection strings with passwords

### ✅ Proper Secret Management | 正確的密鑰管理

#### 1. Use Environment Variables

```bash
# ✅ CORRECT: Use environment variables
export DATABASE_PASSWORD="${DATABASE_PASSWORD}"
export API_KEY="${API_KEY}"

# ❌ WRONG: Hardcoded secrets
export DATABASE_PASSWORD="mySecretPassword123"
```

#### 2. Use Secret Management Tools

**Recommended Tools**:

- **GitHub Secrets**: For GitHub Actions workflows
- **HashiCorp Vault**: Enterprise secret management
- **AWS Secrets Manager**: For AWS environments
- **Azure Key Vault**: For Azure environments
- **GCP Secret Manager**: For Google Cloud

**Example - GitHub Secrets**:

```yaml
# .github/workflows/deploy.yml
env:
  DATABASE_URL: ${{ secrets.DATABASE_URL }}
  API_KEY: ${{ secrets.API_KEY }}
```

#### 3. Use .env.example Templates

```bash
# ✅ .env.example (commit this)
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
API_KEY=your_api_key_here
JWT_SECRET=your_jwt_secret_here

# ❌ .env (DO NOT commit - listed in .gitignore)
DATABASE_URL=postgresql://admin:RealPassword123@prod.example.com:5432/production
API_KEY=sk-live-abc123def456
JWT_SECRET=super-secret-key-production
```

#### 4. Verify .gitignore Protection

Our `.gitignore` already protects:

```gitignore
# Security files
secrets/
*.key
*.pem
*.crt
*.p12
*.env
*.env.local
*.env.*.local
```

**Verify protection**:

```bash
# Check if secret files are ignored
git check-ignore -v secrets/private.key
git check-ignore -v .env
```

---

## 🚨 If You Accidentally Committed Secrets

### Immediate Actions | 立即行動

1. **REVOKE THE SECRET IMMEDIATELY**
   - Rotate API keys
   - Change passwords
   - Regenerate certificates
   - Invalidate tokens

2. **Remove from Git History**

```bash
# Using git-filter-repo (recommended)
git filter-repo --path secrets/private.key --invert-paths

# Or using BFG Repo-Cleaner
bfg --delete-files private.key

# Force push (coordinate with team)
git push origin --force --all
```

3. **Report the Incident**
   - Notify security team immediately
   - Document in incident log
   - Follow incident response procedure (RB-013)

4. **Scan for Exposure**

```bash
# Check if secret was pushed to remote
git log --all --full-history -- secrets/private.key

# Scan for secrets in history
trufflehog git file://. --only-verified
```

---

## 🔍 Security Scanning Tools

### 1. Pre-commit Hooks

Install `detect-secrets`:

```bash
# Install
pip install detect-secrets

# Initialize
detect-secrets scan > .secrets.baseline

# Add to pre-commit
cat << 'EOF' > .git/hooks/pre-commit
#!/bin/bash
detect-secrets scan --baseline .secrets.baseline
if [ $? -ne 0 ]; then
  echo "❌ Secrets detected! Commit aborted."
  exit 1
fi
EOF

chmod +x .git/hooks/pre-commit
```

### 2. GitHub Secret Scanning

Already enabled in our repository:

- Automatically scans for known secret patterns
- Alerts on push to public/private repos
- Partner with secret providers for automatic revocation

### 3. TruffleHog (in CI/CD)

Our security workflow includes TruffleHog:

```yaml
# .github/workflows/security-unified.yml
- name: TruffleHog secret scan
  uses: trufflesecurity/trufflehog@main
  with:
    path: ./
    extra_args: --only-verified
```

### 4. Semgrep Rules

SAST scanning with Semgrep checks for:

- Hardcoded secrets
- Weak cryptography
- Insecure configurations

---

## 🎯 Security Best Practices | 安全最佳實踐

### 1. Principle of Least Privilege

```yaml
# ✅ GOOD: Minimal permissions
permissions:
  contents: read
  pull-requests: write

# ❌ BAD: Excessive permissions
permissions: write-all
```

### 2. Rotate Secrets Regularly

- API Keys: Every 90 days
- Passwords: Every 90 days
- Certificates: Before expiration
- Service Account Keys: Every 90 days

### 3. Use Short-Lived Tokens

```bash
# ✅ GOOD: Short-lived token (1 hour)
gh auth login --with-token --scopes repo --expires 1h

# ❌ BAD: Long-lived token (never expires)
gh auth login --with-token
```

### 4. Encrypt Secrets at Rest

```bash
# Using Age encryption
age -r <public-key> -o secrets.enc secrets.txt

# Using sops with Age
sops -e -i secrets.yaml
```

### 5. Audit Secret Access

```bash
# AWS CloudTrail for Secrets Manager
aws cloudtrail lookup-events \
  --lookup-attributes AttributeKey=ResourceType,AttributeValue=AWS::SecretsManager::Secret

# GitHub audit log
gh api /orgs/{org}/audit-log | jq '.[] | select(.action | startswith("secret"))'
```

---

## 📋 Security Checklist | 安全檢查清單

### Before Committing Code

- [ ] No hardcoded passwords or API keys
- [ ] No private keys or certificates
- [ ] `.env` files are in `.gitignore`
- [ ] Only `.env.example` templates are committed
- [ ] No database connection strings with real credentials
- [ ] No JWT secrets or encryption keys
- [ ] Run `detect-secrets scan` or similar tool
- [ ] Review `git diff` carefully before commit

### Before Pushing to Remote

- [ ] Run security scan (`npm run security-scan` or equivalent)
- [ ] Verify no secrets in commit history
- [ ] Check `.gitignore` is comprehensive
- [ ] Confirm CI/CD secrets are using GitHub Secrets
- [ ] Review all environment variables

### Regular Security Audits

- [ ] Monthly: Review secret rotation schedule
- [ ] Quarterly: Audit who has access to secrets
- [ ] Quarterly: Review and update `.gitignore`
- [ ] Annually: Security training on secret management
- [ ] Annually: Penetration testing

---

## 🔐 Secret Types & Handling Matrix

| Secret Type        | Storage Method      | Rotation Frequency | Risk Level |
| ------------------ | ------------------- | ------------------ | ---------- |
| RSA Private Key    | Vault, AWS KMS      | Per security event | CRITICAL   |
| API Keys           | GitHub Secrets      | 90 days            | HIGH       |
| Database Passwords | Secrets Manager     | 90 days            | HIGH       |
| JWT Secrets        | Vault               | 180 days           | HIGH       |
| SSL Certificates   | Certificate Manager | Before expiry      | HIGH       |
| Service Tokens     | Dynamic secrets     | 1-24 hours         | MEDIUM     |
| Encryption Keys    | HSM, KMS            | 365 days           | CRITICAL   |
| OAuth Tokens       | Identity Provider   | 1-7 days           | MEDIUM     |

---

## 📞 Incident Response | 事件響應

### If Secret Exposure Detected

**Severity**: P0 (Critical)

1. **Immediate** (0-5 minutes):
   - Stop all deployments
   - Revoke exposed secret
   - Alert security team

2. **Short-term** (5-60 minutes):
   - Rotate affected credentials
   - Remove from Git history
   - Scan for unauthorized access
   - Review access logs

3. **Follow-up** (1-24 hours):
   - Complete post-incident review
   - Update security procedures
   - Conduct team training
   - Implement preventive measures

### Contact Information

- **Security Team**: security@ai-architect-platform.com
- **On-Call**: oncall@ai-architect-platform.com
- **Emergency**: +1-XXX-XXX-XXXX (24/7)

---

## 📚 References | 參考資料

### Industry Standards

1. **OWASP Top 10**
   - A02:2021 - Cryptographic Failures
   - A07:2021 - Identification and Authentication Failures

2. **NIST SP 800-53**
   - IA-5: Authenticator Management
   - SC-12: Cryptographic Key Establishment

3. **CIS Controls**
   - Control 3: Data Protection
   - Control 6: Access Control Management

### Tools & Resources

- **GitHub Secret Scanning**: https://docs.github.com/en/code-security/secret-scanning
- **TruffleHog**: https://github.com/trufflesecurity/trufflehog
- **detect-secrets**: https://github.com/Yelp/detect-secrets
- **git-secrets**: https://github.com/awslabs/git-secrets
- **HashiCorp Vault**: https://www.vaultproject.io/
- **AWS Secrets Manager**: https://aws.amazon.com/secrets-manager/
- **SOPS**: https://github.com/mozilla/sops

### Training Resources

- GitHub Security Lab: https://securitylab.github.com/
- OWASP Cheat Sheets: https://cheatsheetseries.owasp.org/
- SANS Secure Coding: https://www.sans.org/cyber-security-courses/

---

## 🎓 Training Module | 培訓模組

### For All Team Members

**Duration**: 30 minutes  
**Frequency**: Quarterly  
**Topics**:

- What are secrets and why they matter
- How to identify sensitive data
- Proper secret storage methods
- What to do if you expose a secret
- Using GitHub Secrets in workflows

### For Developers

**Duration**: 2 hours  
**Frequency**: Annually  
**Topics**:

- Secure coding practices
- Secret management tools (Vault, KMS)
- Encryption best practices
- Security scanning tools integration
- Incident response procedures

### Certification

Upon completion:

- [ ] Understand secret management principles
- [ ] Know how to use GitHub Secrets
- [ ] Can identify common secret exposure risks
- [ ] Know incident response procedures
- [ ] Have configured pre-commit hooks

---

## ⚡ Quick Reference | 快速參考

### Emergency Commands

```bash
# Check if file contains secrets
detect-secrets scan filename.txt

# Remove secret from Git history
git filter-repo --path secrets/private.key --invert-paths

# Rotate GitHub token
gh auth refresh -h github.com

# Generate secure random secret
openssl rand -base64 32

# Encrypt file with GPG
gpg --symmetric --cipher-algo AES256 secrets.txt
```

### Common Patterns to Avoid

```bash
# ❌ WRONG: Hardcoded credentials
DATABASE_URL="postgresql://admin:password123@prod.db.com:5432/app"

# ✅ CORRECT: Use environment variable
DATABASE_URL="${DATABASE_URL}"
```

```yaml
# ❌ WRONG: Secret in config file
api_key: sk-live-abc123def456ghi789

# ✅ CORRECT: Reference to secret
api_key: ${API_KEY}
```

```javascript
// ❌ WRONG: Hardcoded token
const apiKey = 'sk-live-abc123def456';

// ✅ CORRECT: From environment
const apiKey = process.env.API_KEY;
```

---

## 📝 Version History

- **v1.0.0** (2025-11-17): Initial creation with comprehensive secret management guidelines

---

**Remember**: When in doubt, ask the security team. It's better to ask than to expose a secret.

**關鍵原則**: 當有疑問時，請諮詢安全團隊。詢問比洩露秘密要好。

---

_This document is part of the AI Architect Platform Security Framework._  
_For questions, contact: security@ai-architect-platform.com_

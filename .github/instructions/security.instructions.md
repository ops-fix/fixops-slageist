---
applyTo: "**/07-security/**,**/*.security.*,**/conftest/**,**/gatekeeper/**"
excludeAgent: copilot-chat
---

# Security Review Guidelines

## Critical Checks
- No hardcoded secrets, API keys, or credentials
- Proper input validation and sanitization
- Secure error handling (no sensitive data in errors)
- Authentication and authorization checks
- HTTPS/TLS for all external communications

## Vulnerability Prevention
- SQL injection prevention
- XSS prevention
- CSRF protection
- Command injection prevention
- Path traversal prevention

## Compliance
- SAST scan compliance
- SCA scan compliance
- Container security
- SBOM generation
- Secret scanning

## Risk Assessment
Security changes are HIGH or VERY HIGH risk:
- Require thorough testing
- Need security scan validation
- Document security implications
- Consider rollback procedures

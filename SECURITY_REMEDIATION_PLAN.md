# Security Remediation & Structure Improvement Plan

# 安全修復與結構改善計劃

> **Version**: 1.0.0  
> **Date**: 2025-11-17  
> **Priority**: High  
> **Status**: Action Plan

---

## Executive Summary | 執行摘要

This document provides a top-level security remediation plan addressing high-risk security issues and structural improvements for the AI Architect Platform. The plan follows industry best practices from OWASP, NIST, and CIS Security Benchmarks.

本文檔提供了一個頂級安全修復計劃，解決 AI 架構平台的高風險安全問題和結構改進。該計劃遵循 OWASP、NIST 和 CIS 安全基準的行業最佳實踐。

---

## Current Security Assessment | 當前安全評估

### ✅ Good Security Practices Already in Place

1. **Secrets Management**:
   - ✅ Using environment variables for sensitive data
   - ✅ No hardcoded passwords, tokens, or API keys found
   - ✅ GitHub webhook secret verification implemented
   - ✅ `.env.example` files for configuration templates

2. **Code Quality**:
   - ✅ TypeScript for type safety
   - ✅ ESLint configuration in place
   - ✅ Prettier for code formatting

3. **Documentation**:
   - ✅ Comprehensive operational runbooks
   - ✅ Security operations procedures
   - ✅ Incident response guide

### ⚠️ Areas Requiring Improvement

1. **Input Validation**:
   - ⚠️ Need stronger validation in webhook handlers
   - ⚠️ Sanitize user inputs in auto-remediation engine

2. **Dependency Security**:
   - ⚠️ Need automated dependency scanning
   - ⚠️ Regular security updates required

3. **Error Handling**:
   - ⚠️ Improve error messages to avoid information disclosure
   - ⚠️ Implement structured logging with security context

4. **Authentication & Authorization**:
   - ⚠️ Implement rate limiting on API endpoints
   - ⚠️ Add JWT token expiration and refresh mechanisms

---

## Priority Security Fixes | 優先安全修復

### Priority 1: Critical (Immediate Action)

#### 1.1 Input Validation & Sanitization

**Risk**: High - Could lead to injection attacks

**Action Items**:

```typescript
// Add input validation middleware
import { z } from 'zod';

const webhookPayloadSchema = z.object({
  repository: z.object({
    name: z.string().regex(/^[a-zA-Z0-9-_]+$/),
    owner: z.object({
      login: z.string().regex(/^[a-zA-Z0-9-_]+$/),
    }),
  }),
  sender: z.object({
    login: z.string().regex(/^[a-zA-Z0-9-_]+$/),
  }),
});

// Validate before processing
try {
  const validated = webhookPayloadSchema.parse(payload);
} catch (error) {
  throw new ValidationError('Invalid webhook payload');
}
```

**Files to Update**:

- `01-core/auto-remediation/auto-remediation-L1/src/webhook/handler.ts`
- `01-core/auto-remediation/auto-remediation-L1/src/auto-fix-engine.ts`

#### 1.2 Rate Limiting

**Risk**: High - DoS attacks, API abuse

**Implementation**:

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);
app.use(
  '/webhook/',
  rateLimit({
    windowMs: 60 * 1000,
    max: 10, // More strict for webhooks
  })
);
```

#### 1.3 Security Headers

**Risk**: Medium - Clickjacking, XSS

**Implementation**:

```typescript
import helmet from 'helmet';

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  })
);
```

### Priority 2: High (Within 1 Week)

#### 2.1 Dependency Scanning Automation

**Risk**: High - Vulnerable dependencies

**Action**:

```yaml
# .github/workflows/security-scan.yml
name: Security Scan

on:
  push:
    branches: [main, develop]
  pull_request:
  schedule:
    - cron: '0 2 * * *' # Daily at 2 AM

jobs:
  dependency-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Run npm audit
        run: npm audit --production --audit-level=moderate

      - name: Run Snyk
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}

      - name: Upload results
        uses: github/codeql-action/upload-sarif@v2
        with:
          sarif_file: snyk.sarif
```

#### 2.2 Secret Scanning

**Risk**: High - Accidental secret exposure

**Implementation**:

```yaml
# .github/workflows/secret-scan.yml
name: Secret Scan

on: [push, pull_request]

jobs:
  trufflehog:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
        with:
          fetch-depth: 0

      - name: TruffleHog OSS
        uses: trufflesecurity/trufflehog@main
        with:
          path: ./
          base: main
          head: HEAD
```

#### 2.3 Error Handling Improvements

**Risk**: Medium - Information disclosure

**Implementation**:

```typescript
// Structured error handling
class SecurityError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'SecurityError';
  }
}

// Error handler middleware
app.use((err, req, res, next) => {
  // Log full error for debugging
  logger.error('Error occurred', {
    error: err,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
  });

  // Send sanitized error to client
  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' ? 'An error occurred' : err.message;

  res.status(statusCode).json({
    error: {
      message,
      code: err.code || 'INTERNAL_ERROR',
      timestamp: new Date().toISOString(),
    },
  });
});
```

### Priority 3: Medium (Within 2 Weeks)

#### 3.1 Authentication Enhancements

**Risk**: Medium - Unauthorized access

**Implementation**:

```typescript
import jwt from 'jsonwebtoken';

// JWT configuration
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRY = '1h';
const JWT_REFRESH_EXPIRY = '7d';

interface TokenPayload {
  userId: string;
  role: string;
}

export function generateTokens(payload: TokenPayload) {
  const accessToken = jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRY,
    issuer: 'ai-architect-platform',
    audience: 'api',
  });

  const refreshToken = jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRY,
    issuer: 'ai-architect-platform',
    audience: 'refresh',
  });

  return { accessToken, refreshToken };
}

export function verifyToken(token: string, audience: string) {
  try {
    return jwt.verify(token, JWT_SECRET, { audience });
  } catch (error) {
    throw new SecurityError('Invalid token', 'TOKEN_INVALID');
  }
}
```

#### 3.2 Audit Logging

**Risk**: Medium - Insufficient audit trail

**Implementation**:

```typescript
// Audit logger
import winston from 'winston';

const auditLogger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [
    new winston.transports.File({
      filename: 'logs/audit.log',
      maxsize: 10485760, // 10MB
      maxFiles: 10,
    }),
  ],
});

export function logSecurityEvent(event: {
  type: 'auth' | 'access' | 'change' | 'error';
  action: string;
  userId?: string;
  ip: string;
  resource?: string;
  success: boolean;
  metadata?: object;
}) {
  auditLogger.info({
    ...event,
    timestamp: new Date().toISOString(),
  });
}
```

#### 3.3 Database Security

**Risk**: Medium - SQL injection, connection security

**Implementation**:

```typescript
// Use parameterized queries
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432'),
  ssl:
    process.env.NODE_ENV === 'production'
      ? {
          rejectUnauthorized: true,
        }
      : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Always use parameterized queries
async function getUserById(userId: string) {
  const result = await pool.query(
    'SELECT * FROM users WHERE id = $1',
    [userId] // Parameterized - safe from SQL injection
  );
  return result.rows[0];
}
```

---

## Structure Improvements | 結構改善

### 1. Code Organization

#### Current Structure Issues:

- Mixed concerns in some modules
- Inconsistent error handling
- Duplicate code in multiple places

#### Proposed Structure:

```
src/
├── core/
│   ├── auth/
│   │   ├── jwt.service.ts
│   │   ├── rate-limiter.ts
│   │   └── middleware.ts
│   ├── validation/
│   │   ├── schemas.ts
│   │   └── validators.ts
│   ├── security/
│   │   ├── input-sanitizer.ts
│   │   ├── audit-logger.ts
│   │   └── error-handler.ts
│   └── database/
│       ├── connection.ts
│       └── query-builder.ts
├── modules/
│   ├── auto-remediation/
│   ├── webhook/
│   └── brain/
├── shared/
│   ├── types/
│   ├── utils/
│   └── constants/
└── tests/
    ├── unit/
    ├── integration/
    └── security/
```

### 2. Testing Strategy

#### Security Tests:

```typescript
// tests/security/input-validation.test.ts
import { validateWebhookPayload } from '../src/core/validation/validators';

describe('Input Validation Security', () => {
  it('should reject malicious repository names', () => {
    const payload = {
      repository: {
        name: '../../../etc/passwd', // Path traversal attempt
        owner: { login: 'test' },
      },
    };

    expect(() => validateWebhookPayload(payload)).toThrow('Invalid repository name');
  });

  it('should reject SQL injection attempts', () => {
    const payload = {
      repository: {
        name: "'; DROP TABLE users; --",
        owner: { login: 'test' },
      },
    };

    expect(() => validateWebhookPayload(payload)).toThrow('Invalid repository name');
  });
});
```

### 3. Configuration Management

#### Centralized Config:

```typescript
// src/config/index.ts
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production']),
  PORT: z.string().transform(Number),
  DB_HOST: z.string(),
  DB_PORT: z.string().transform(Number),
  DB_NAME: z.string(),
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
  JWT_SECRET: z.string().min(32),
  GITHUB_TOKEN: z.string().optional(),
  WEBHOOK_SECRET: z.string().optional(),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

export const config = envSchema.parse(process.env);
```

---

## Implementation Roadmap | 實施路線圖

### Week 1: Critical Fixes

- [ ] Day 1-2: Implement input validation and sanitization
- [ ] Day 3: Add rate limiting
- [ ] Day 4: Implement security headers
- [ ] Day 5: Testing and verification

### Week 2: High Priority

- [ ] Day 1-2: Set up automated dependency scanning
- [ ] Day 3: Implement secret scanning
- [ ] Day 4-5: Improve error handling and logging

### Week 3: Medium Priority

- [ ] Day 1-2: Enhance authentication system
- [ ] Day 3: Implement audit logging
- [ ] Day 4-5: Database security improvements

### Week 4: Testing & Documentation

- [ ] Day 1-2: Comprehensive security testing
- [ ] Day 3: Update security documentation
- [ ] Day 4: Team training on security practices
- [ ] Day 5: Security audit and sign-off

---

## Monitoring & Metrics | 監控與指標

### Security Metrics to Track:

1. **Vulnerability Metrics**:
   - Number of critical/high vulnerabilities
   - Time to remediation
   - Dependency freshness score

2. **Access Metrics**:
   - Failed authentication attempts
   - Rate limit hits
   - Suspicious activity patterns

3. **Code Quality Metrics**:
   - Test coverage (target: >80%)
   - Code complexity scores
   - Security lint warnings

### Dashboards:

```yaml
# Grafana Security Dashboard
panels:
  - title: 'Failed Auth Attempts (24h)'
    query: 'sum(rate(auth_failures_total[24h]))'

  - title: 'Rate Limit Hits'
    query: 'sum(rate(rate_limit_exceeded_total[1h]))'

  - title: 'Vulnerability Count'
    query: "security_vulnerabilities{severity='critical'}"
```

---

## Compliance Checklist | 合規檢查清單

### OWASP Top 10 (2021)

- [x] A01: Broken Access Control - Implementing JWT + rate limiting
- [x] A02: Cryptographic Failures - Using env vars, no hardcoded secrets
- [x] A03: Injection - Adding input validation
- [ ] A04: Insecure Design - Need architecture review
- [x] A05: Security Misconfiguration - Using helmet, secure headers
- [ ] A06: Vulnerable Components - Adding dependency scanning
- [ ] A07: Authentication Failures - Enhancing auth system
- [x] A08: Software and Data Integrity - SBOM generation in place
- [x] A09: Security Logging - Implementing audit logging
- [ ] A10: SSRF - Need to add URL validation

### CIS Controls

- [x] Control 1: Inventory and Control of Enterprise Assets
- [ ] Control 2: Inventory and Control of Software Assets
- [x] Control 3: Data Protection
- [x] Control 4: Secure Configuration
- [x] Control 5: Account Management
- [x] Control 6: Access Control Management
- [ ] Control 7: Continuous Vulnerability Management
- [x] Control 8: Audit Log Management

---

## Success Criteria | 成功標準

### Security Posture Improvement:

- ✅ Zero critical vulnerabilities in production
- ✅ All high-severity vulnerabilities remediated within 7 days
- ✅ 100% of secrets stored in environment variables or secret management
- ✅ Rate limiting on all public endpoints
- ✅ Comprehensive audit logging
- ✅ Automated security scanning in CI/CD

### Code Quality:

- ✅ Test coverage > 80%
- ✅ No security linting warnings
- ✅ All inputs validated
- ✅ Proper error handling throughout

---

## References | 參考資料

### Industry Standards:

- **OWASP Top 10**: https://owasp.org/Top10/
- **CIS Controls**: https://www.cisecurity.org/controls
- **NIST Cybersecurity Framework**: https://www.nist.gov/cyberframework
- **SANS Top 25**: https://www.sans.org/top25-software-errors/

### Tools & Resources:

- **npm audit**: https://docs.npmjs.com/cli/v8/commands/npm-audit
- **Snyk**: https://snyk.io/
- **TruffleHog**: https://github.com/trufflesecurity/trufflehog
- **OWASP ZAP**: https://www.zaproxy.org/

---

**Version**: 1.0.0  
**Date**: 2025-11-17  
**Owner**: Security & Platform Engineering Team  
**Next Review**: 2025-12-17  
**Status**: Action Plan - Ready for Implementation

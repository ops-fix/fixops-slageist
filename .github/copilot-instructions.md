# GitHub Copilot Instructions - AI Architect Platform

## Repository Overview

This is the **AI Architect Platform** (ops-core-root-system), a next-generation AI-driven
intelligent governance and automation platform. The repository implements a sophisticated
**L1-L5 tiered architecture** with comprehensive AI governance, security, and compliance
capabilities.

**Key Characteristics:**

- Monorepo structure with 49+ modules organized into 13 functional tiers
- L1-L5 maturity levels for each module (standalone → autonomous)
- TypeScript/Node.js primary stack with React frontend
- Enterprise-grade CI/CD, security scanning, and compliance checking
- AI-powered governance and self-healing capabilities

## Architecture & Directory Structure

### Top-Level Tier Organization (01-13)

```
01-core/              # Core services (identity, eventing, lifecycle, contracts)
02-intelligence/      # AI layer (agents, model-registry, prompt-policies)
03-ai-governance/     # AI governance (policy-evaluation, auto-remediation)
04-platform/          # Platform layer (operators, runtime)
05-applications/      # Application layer (frontend, backend, services)
06-devops/            # DevOps (CI/CD, GitOps, pr-automation)
07-security/          # Security layer (SBOM, attestation, policies)
08-observability/     # Observability (telemetry, logging, tracing)
09-integration/       # Integration layer (plugins, adapters)
10-shared/            # Shared libraries (types, utils, templates)
11-examples/          # Examples and quickstarts
12-documentation/     # Documentation site
13-testing/           # Testing (E2E, contract, chaos)
20-common-tools/      # Common utilities
66-development-area/  # Development workspace
99-gitops/            # GitOps configurations
root-system-core/     # Legacy codebase (apps and packages)
```

### L1-L5 Maturity Levels

Each module contains 5 maturity tiers with standardized structure:

- **L1-standalone**: Independent implementation (local development, low risk)
- **L2-kubernetes**: Kubernetes-native (containerized, medium risk)
- **L3-enterprise**: Enterprise governance (policies, compliance, medium-high risk)
- **L4-multicloud**: Multi-cloud orchestration (cross-cloud, high risk)
- **L5-autonomous**: Autonomous self-healing (AI-driven, very-high risk)

Each tier directory contains:

```
L*-<tier-name>/
├── src/              # Source code
├── tests/            # Tests (unit, integration, e2e)
├── config/           # Configuration files
├── docs/             # Documentation
└── deployment/       # Deployment manifests
```

### Module Identification

Modules use namespaced IDs: `<domain>.<module>@Lx`

Examples:

- `core.identity@L1` - Core identity service at L1
- `intelligence.agents@L5` - AI agents at L5 autonomous level
- `applications.backend@L3` - Backend application at enterprise level

## Coding Standards & Conventions

### TypeScript/JavaScript

**ESLint Configuration** (`eslint.config.mjs`):

- Use TypeScript ESLint parser
- React JSX support enabled
- `@typescript-eslint/no-explicit-any`: warn (avoid `any` types)
- `@typescript-eslint/no-unused-vars`: warn (prefix unused with `_`)
- No undef checking (rely on TypeScript)

**Prettier Configuration** (`.prettierrc.json`):

- **Line length**: 100 characters (printWidth: 100)
- **Indentation**: 2 spaces (tabWidth: 2)
- Semicolons: yes (semi: true)
- Single quotes: yes (singleQuote: true)
- Trailing commas: ES5 (trailingComma: "es5")
- Arrow parens: avoid (arrowParens: "avoid")
- Line ending: LF (endOfLine: "lf")

**Key Rules:**

1. Keep lines under 100 characters
2. Use single quotes for strings
3. Use arrow functions with minimal parens
4. Avoid explicit `any` types - use proper typing
5. Prefix unused variables with underscore `_`

### Naming Conventions

**Files & Folders** (must be lowercase):

- Use kebab-case: `fixops-slageist/`, `my-component.ts`
- Workflow files: `.github/workflows/my-workflow.yml`
- Container names: lowercase with hyphens

**Identifiers & Metadata** (can be mixed case):

- CLI tools: `FixOpsSLAgeist` (display), `fixops-slageist` (executable)
- Dashboard titles: `FixOpsSLAgeist SLA Overview`
- Metadata IDs: `id: fixops-slageist`, `name: FixOpsSLAgeist`

**Code** (PascalCase/camelCase):

- Classes/Types: PascalCase (`FixOpsSLAgeist`, `PolicyEvaluator`)
- Functions/Variables: camelCase (`evaluatePolicy`, `agentConfig`)
- Constants: UPPER_SNAKE_CASE (`MAX_RETRIES`, `DEFAULT_PORT`)

### Module Structure Standards

**Required Files in Each Module:**

- `module.yaml` - Module metadata and configuration
- `README.md` - Module documentation
- `src/` - Source code directory
- `tests/` - Test directory

**module.yaml Format:**

```yaml
moduleId: '<domain>.<module>@Lx'
name: 'Module Name'
version: '1.0.0'
tier: 'Lx'
stability: 'stable|beta|alpha'
riskLevel: 'low|medium|medium-high|high|very-high'
requiredChecks:
  - schema-validate
  - contract-tests
```

## Testing Requirements

### Test Organization

Tests must be organized by type:

```
tests/
├── unit/              # Unit tests
├── integration/       # Integration tests
├── e2e/               # End-to-end tests
├── contract/          # Contract tests
├── resilience/        # Resilience/chaos tests
└── performance/       # Performance tests
```

### Test Naming Convention

- Unit tests: `test_<module>_unit_<feature>.spec.ts`
- Integration tests: `test_<module>_integration_<feature>.spec.ts`
- E2E tests: `test_<module>_e2e_<scenario>.spec.ts`

### Tier-Specific Testing

- **L1**: Schema validation, contract validation
- **L2**: L1 + contract tests
- **L3**: L2 + E2E tests, policy scans
- **L4**: L3 + security scans, SBOM attestation, chaos tests
- **L5**: L4 + provenance verification, DR strategy validation

## CI/CD & Workflows

### Core Workflows (`.github/workflows/`)

**Primary Pipelines:**

- `ci-pipeline.yml` - Main CI pipeline (lint, test, build)
- `security-scan.yml` - SAST, SCA, container security
- `compliance-check.yml` - Policy validation, architecture compliance
- `supply-chain-security.yml` - SBOM generation, signing, attestation
- `ai-governance-events.yml` - AI governance event processing

**Quality Checks:**

- TypeScript type checking: `tsc --noEmit`
- ESLint: Fix auto-fixable issues, report others
- Prettier: Format code automatically
- Tests: Run relevant test suites per tier

### GitHub Actions Standards

- Use minimal permissions principle
- Include timeout values for long-running jobs
- Cache dependencies (npm, pnpm)
- Upload artifacts for important outputs (30-day retention)
- Include proper error handling and status reporting

## Security & Compliance

### Security Scanning

**Required Scans:**

- SAST with Semgrep
- Dependency scanning (SCA)
- Container security scanning
- Secret scanning
- CodeQL analysis

**Security Practices:**

- No hardcoded secrets (use GitHub Secrets)
- Validate all external inputs
- Use signed commits for releases
- Generate and verify SBOM for all releases
- Implement supply chain attestation

### Compliance Requirements

**Governance Files:**

- `GOVERNANCE.manifest.json` - Governance rules
- `.governance/index.yaml` - Governance index
- `conftest/policies/*.rego` - OPA policies
- `gatekeeper/templates/*.yaml` - Gatekeeper constraints

**Policy Validation:**

- Architecture compliance checks
- Naming convention validation
- Module structure validation
- Tier-appropriate security controls

## AI Governance

### AI Agent Development

**Key Modules:**

- `02-intelligence/agents/` - AI agent implementations
- `02-intelligence/model-registry/` - Model versioning
- `02-intelligence/prompt-policies/` - Prompt governance
- `03-ai-governance/policy-evaluation/` - Policy evaluation engine

**AI Development Guidelines:**

- Register all models in model-registry
- Apply prompt policies for safety
- Implement evaluation suites for testing
- Include governance hooks in agent workflows
- Document AI decision-making processes

### Auto-Remediation

**Module:** `03-ai-governance/auto-remediation/`

Guidelines:

- Implement graduated response (detect → assess → remediate)
- Include rollback mechanisms
- Log all automated actions
- Require human approval for high-risk changes
- Monitor remediation effectiveness

## Observability

### Logging Standards

- Use structured logging (JSON format)
- Include correlation IDs for tracing
- Set appropriate log levels (debug, info, warn, error)
- Avoid logging sensitive data (PII, credentials)

### Monitoring

**Key Services:**

- `fixops-slageist` - SLA monitoring and consciousness tracking
- Prometheus (port 9090) - Metrics collection
- Grafana (port 3001) - Dashboards and visualization

**Monitoring Endpoints:**

- `/health` - Health check
- `/ready` - Readiness check
- `/metrics` - Prometheus metrics
- `/consciousness` - System consciousness state

## Development Workflow

### Local Development

```bash
# Install dependencies
npm install  # or pnpm install

# Run development server
npm run dev

# Run specific app
npm run dev:frontend  # Port 5173
npm run dev:backend   # Port 3004

# Type checking
npm run type-check

# Linting
npm run lint

# Testing
npm run test
```

### Docker Development

```bash
# Start all services
docker-compose up -d

# Start specific tier
docker-compose up -d database redis identity backend

# Check service health
curl http://localhost:3001/health  # Identity service
curl http://localhost:3004/health  # Backend
curl http://localhost:3010/consciousness  # FixOps SLAgeist

# View logs
docker-compose logs -f backend
```

### Pull Request Guidelines

1. **Branch Naming:** `feature/description`, `fix/description`, `docs/description`
2. **Commit Messages:** Follow conventional commits
   - `feat:` - New feature
   - `fix:` - Bug fix
   - `docs:` - Documentation
   - `refactor:` - Code refactoring
   - `test:` - Test additions/changes
   - `chore:` - Maintenance tasks
3. **PR Checks:** All CI checks must pass
4. **Code Review:** Required before merge
5. **Documentation:** Update relevant docs with code changes

## Code Review Guidelines

### Using GitHub Copilot for Code Reviews

GitHub Copilot can be used as a reviewer on pull requests to provide AI-powered code review feedback.

**How to Request a Review:**

1. Open your pull request on GitHub
2. In the "Reviewers" section, add `@copilot` as a reviewer
3. Copilot will analyze the changes and provide feedback within ~30 seconds
4. Review comments will appear as regular PR comments

**What Copilot Reviews:**

- Code quality and best practices
- Potential bugs and edge cases
- Security vulnerabilities
- Performance concerns
- Architecture and design patterns
- Test coverage gaps
- Documentation completeness

### Code Review Focus Areas

**For All Changes:**

- **Architecture Compliance**: Ensure changes follow the L1-L5 tier structure
- **Naming Conventions**: Verify kebab-case for files, PascalCase/camelCase for code
- **Type Safety**: No `any` types, proper TypeScript typing
- **Error Handling**: Proper try-catch blocks with structured logging
- **Testing**: Appropriate test coverage for tier level
- **Documentation**: Updated READs, JSDoc comments for public APIs

**Tier-Specific Reviews:**

- **L1 (Standalone)**: Schema validation, basic functionality
- **L2 (Kubernetes)**: Container security, resource limits, health checks
- **L3 (Enterprise)**: Policy compliance, governance rules, audit logging
- **L4 (Multicloud)**: Cloud-agnostic design, resilience patterns
- **L5 (Autonomous)**: Self-healing logic, AI governance integration

**Security Review Checklist:**

- [ ] No hardcoded secrets or credentials
- [ ] Input validation and sanitization
- [ ] Proper authentication and authorization
- [ ] RBAC policies correctly applied
- [ ] Dependencies scanned for vulnerabilities
- [ ] SBOM generation for new dependencies
- [ ] Secure communication (TLS/HTTPS)
- [ ] SQL injection prevention
- [ ] XSS protection in frontend code

**Performance Review Checklist:**

- [ ] Efficient database queries (avoid N+1)
- [ ] Proper caching strategies
- [ ] Resource cleanup (connections, files, memory)
- [ ] Async/await usage for I/O operations
- [ ] Bundle size optimization for frontend
- [ ] Lazy loading where appropriate

**Code Quality Checklist:**

- [ ] Lines under 100 characters
- [ ] Single responsibility principle
- [ ] DRY (Don't Repeat Yourself)
- [ ] Proper separation of concerns
- [ ] Clear and descriptive names
- [ ] No commented-out code
- [ ] No console.log in production code

### Responding to Review Feedback

**When Copilot Provides Suggestions:**

1. **Evaluate**: Review each comment carefully
2. **Discuss**: Use PR comments to discuss or ask questions
3. **Apply**: Accept valid suggestions and make changes
4. **Commit**: Push updates to the same branch
5. **Re-review**: Request another review if significant changes made

**Review Reactions:**

- 👍 Thumbs up for helpful feedback
- 👎 Thumbs down for incorrect suggestions (helps improve Copilot)
- 💭 Comment to discuss or clarify

**Addressing Feedback:**

```bash
# After making changes based on review
git add .
git commit -m "fix: address code review feedback - <summary>"
git push

# Copilot will not auto-review after push
# Re-select @copilot as reviewer to request another review
```

### Review Best Practices

**For PR Authors:**

- Keep PRs small and focused (< 400 lines changed)
- Write clear PR descriptions explaining what and why
- Self-review before requesting Copilot review
- Run linters and tests locally first
- Add relevant labels (feature, bug, security, etc.)
- Link to related issues

**For Reviewers (Human):**

- Review within 24 hours if possible
- Be constructive and specific in feedback
- Ask questions to understand context
- Approve only when all concerns addressed
- Consider running the code locally for complex changes

**Review Workflow:**

```
1. Author creates PR
   └── Self-review and cleanup
2. Add @copilot reviewer
   └── Address Copilot feedback
3. Request human reviewers
   └── Address human feedback
4. All CI checks pass
5. Approval received
6. Merge to main
```

### Automated Review Tools

This repository uses several automated review tools:

- **ESLint**: Code style and quality checks
- **Prettier**: Code formatting
- **TypeScript**: Type checking
- **Semgrep**: Security scanning (SAST)
- **Dependency Scanning**: Known vulnerabilities in dependencies
- **CodeQL**: Advanced security analysis

**Run locally before PR:**

```bash
# Code quality
npm run lint
npm run type-check

# Tests
npm run test

# Build
npm run build

# All checks
npm run lint && npm run type-check && npm run test && npm run build
```

## Common Development Patterns

### Service Implementation

```typescript
// Use proper typing
interface ServiceConfig {
  port: number;
  timeout: number;
}

// Prefer arrow functions
const createService = (config: ServiceConfig) => {
  // Implementation
};

// Error handling
try {
  await riskyOperation();
} catch (error) {
  logger.error('Operation failed', { error, context });
  throw new ServiceError('Friendly message', { cause: error });
}
```

### Module Exports

```typescript
// index.ts - Clean public API
export { ServiceA } from './service-a';
export { ServiceB } from './service-b';
export type { ConfigType } from './types';

// Avoid barrel exports of internal utilities
```

### Configuration Management

```typescript
// Use environment variables with defaults
const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  dbUrl: process.env.DATABASE_URL || 'postgresql://localhost/db',
};

// Validate configuration at startup
validateConfig(config);
```

## Documentation Standards

### README Structure

Each module README should include:

1. **Overview** - Purpose and responsibilities
2. **Architecture** - Design and components
3. **Quick Start** - How to run/use
4. **Configuration** - Available options
5. **API Reference** - If applicable
6. **Testing** - How to test
7. **Deployment** - Deployment instructions
8. **Troubleshooting** - Common issues

### Code Comments

- Use JSDoc for public APIs
- Comment complex algorithms or business logic
- Avoid obvious comments ("increment counter")
- Keep comments up-to-date with code

### Bilingual Support

Some documents support bilingual (English/Chinese) format:

- Use clear section markers
- Maintain consistency across languages
- Follow `BILINGUAL-MD-REFACTORING-GUIDE.md` guidelines

## Important Environment Variables

```bash
# Application
NODE_ENV=development|production
PORT=3004

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/db
REDIS_URL=redis://localhost:6379

# AI Services
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4
# Supported models: gpt-4, gpt-4-turbo, gpt-4o, o1-preview, o1-mini, gpt-3.5-turbo
OPENAI_BASE_URL=https://api.openai.com/v1

# Security
JWT_SECRET=your-secret-key
ENCRYPTION_KEY=your-encryption-key

# GitHub Integration
GITHUB_TOKEN=ghp_...
GITHUB_REPO=root-gov-dev/ops-core-root-system

# Service Ports
IDENTITY_SERVICE_PORT=3001
AI_AGENT_PORT=3002
POLICY_EVALUATOR_PORT=3003
BACKEND_PORT=3004
FRONTEND_PORT=5173
HEARTBEAT_PORT=3010
```

## Helpful Commands

### Repository Navigation

```bash
# Find all L5 autonomous modules
find . -type d -name "*-L5"

# Find specific module tiers
ls -la 05-applications/backend/backend-L*

# Search for module by functionality
grep -r "moduleId.*identity" . --include="module.yaml"
```

### Validation

```bash
# Validate module structure
npm run validate

# Validate governance
npm run validate-governance

# Validate architecture
npm run validate-architecture

# Generate compliance report
npm run generate-compliance-report
```

### Maintenance

```bash
# Clean build artifacts
npm run clean

# Update dependencies
npm update

# Build all packages
npm run build

# Run all tests
npm run test
```

## Key Resources

- **Main README:** [`/README.md`](../README.md)
- **Tier Guide:** [`/TIER_STRUCTURE_GUIDE.md`](../TIER_STRUCTURE_GUIDE.md)
- **Module Catalog:** [`/MODULE_CATALOG.md`](../MODULE_CATALOG.md)
- **Operations Manual:** [`/OPERATIONS_MANUAL.md`](../OPERATIONS_MANUAL.md)
- **Configuration Reference:** [`/CONFIGURATION_REFERENCE.md`](../CONFIGURATION_REFERENCE.md)
- **GitHub Workflows KB:** [`/.github/KB.md`](.github/KB.md)

## Quick Reference: Port Map

| Service          | Port | Purpose                        |
| ---------------- | ---- | ------------------------------ |
| Identity         | 3001 | Authentication & authorization |
| AI Agent         | 3002 | AI decision engine             |
| Policy Evaluator | 3003 | Policy evaluation              |
| Backend          | 3004 | Main API server                |
| Frontend         | 5173 | Web UI (Vite dev server)       |
| Database         | 5432 | PostgreSQL                     |
| Redis            | 6379 | Cache & event bus              |
| Prometheus       | 9090 | Metrics                        |
| Grafana          | 3001 | Dashboards                     |
| FixOps SLAgeist  | 3010 | SLA monitoring & consciousness |

---

**Remember:** This platform emphasizes AI governance, security, and self-healing capabilities.
Always consider the tier level (L1-L5) when developing features and ensure proper testing,
security scanning, and compliance validation for higher tiers.

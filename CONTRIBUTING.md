# Contributing to AI Architect Platform

Thank you for your interest in contributing to the AI Architect Platform! This guide will help you get started.

## 🚀 Quick Start

1. **Fork the repository** and clone it locally
2. **Install dependencies**: `pnpm install`
3. **Create a branch**: `git checkout -b feature/your-feature-name`
4. **Make your changes** following our coding standards
5. **Test your changes**: `pnpm run test`
6. **Commit your changes**: Follow conventional commit format
7. **Push and create a Pull Request**

## 📋 Creating Issues

Please use our issue templates to report bugs or request features:

- **🐛 Bug Report**: For reporting bugs or unexpected behavior
- **✨ Feature Request**: For suggesting new features or enhancements
- **📝 Documentation**: For documentation issues or improvements

**Important**: Please provide detailed information in your issues. Issues with minimal or unclear information (e.g., just "+" or "@mention") cannot be properly addressed and may be closed.

## 🏗️ Repository Structure

This repository uses a **tiered architecture** with L1-L5 maturity levels:

```
01-core/              # Core services (identity, eventing, lifecycle)
02-intelligence/      # AI layer (agents, model-registry)
03-ai-governance/     # AI governance (policy-evaluation, auto-remediation)
04-platform/          # Platform layer (operators, runtime)
05-applications/      # Application layer (frontend, backend)
06-devops/            # DevOps (CI/CD, GitOps)
07-security/          # Security layer (SBOM, attestation)
08-observability/     # Observability (telemetry, logging)
09-integration/       # Integration layer (plugins, adapters)
10-shared/            # Shared libraries
11-examples/          # Examples and quickstarts
12-documentation/     # Documentation site
13-testing/           # Testing infrastructure
```

### Maturity Levels

Each module contains 5 maturity tiers:
- **L1-standalone**: Independent implementation (local development)
- **L2-kubernetes**: Kubernetes-native (containerized)
- **L3-enterprise**: Enterprise governance (policies, compliance)
- **L4-multicloud**: Multi-cloud orchestration
- **L5-autonomous**: Autonomous self-healing (AI-driven)

## 💻 Development Guidelines

### Code Style

We use ESLint and Prettier for code formatting:

```bash
# Check code style
pnpm run lint

# Format code
pnpm run format

# Type check
pnpm run type-check
```

**Key Standards:**
- Line length: 100 characters max
- Use single quotes for strings
- 2 spaces for indentation
- Use TypeScript - avoid `any` types
- Prefix unused variables with `_`

### File Naming

- **Files & folders**: lowercase with hyphens (`my-component.ts`)
- **Classes/Types**: PascalCase (`MyComponent`, `PolicyEvaluator`)
- **Functions/Variables**: camelCase (`myFunction`, `myVariable`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_RETRIES`)

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new feature
fix: resolve bug in module
docs: update documentation
refactor: refactor code structure
test: add tests
chore: update dependencies
```

## 🧪 Testing

Run tests before submitting PRs:

```bash
# Run all tests
pnpm run test

# Run unit tests
pnpm run test:unit

# Run tests for specific package
pnpm run test --filter=@ai-architect/backend
```

### Test Organization

```
tests/
├── unit/              # Unit tests
├── integration/       # Integration tests
├── e2e/               # End-to-end tests
└── contract/          # Contract tests
```

## 🔒 Security

- **Never commit secrets** or credentials
- Run security scans: `pnpm run ai-security-scan`
- Report security issues privately via GitHub Security Advisories

## 📚 Documentation

- Update relevant documentation with code changes
- Keep README files up-to-date
- Add JSDoc comments for public APIs
- Update the CHANGELOG.md for significant changes

## 🔍 Code Review

All PRs require:
- Passing CI/CD checks
- Code review approval
- No merge conflicts
- Updated documentation (if applicable)

## 📖 Additional Resources

- [Architecture Guide](./TIER_STRUCTURE_GUIDE.md)
- [Operations Manual](./OPERATIONS_MANUAL.md)
- [Configuration Reference](./CONFIGURATION_REFERENCE.md)
- [Module Catalog](./MODULE_CATALOG.md)

## 🤝 Code of Conduct

- Be respectful and constructive
- Welcome newcomers
- Focus on collaboration
- Follow GitHub's Community Guidelines

## ❓ Questions?

- Check [Documentation](./README.md)
- Search existing [Issues](https://github.com/root-gov-dev/ops-core-root-system/issues)
- Start a [Discussion](https://github.com/root-gov-dev/ops-core-root-system/discussions)

## 📝 License

By contributing, you agree that your contributions will be licensed under the Apache 2.0 License.

---

Thank you for contributing to AI Architect Platform! 🎉

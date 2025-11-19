# Contributing to AI Architect Platform

Thank you for your interest in contributing to the AI Architect Platform (ops-core-root-system)! This document provides guidelines and best practices for contributing to this project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Development Workflow](#development-workflow)
- [Documentation Guidelines](#documentation-guidelines)
- [Coding Standards](#coding-standards)
- [Testing Requirements](#testing-requirements)
- [Pull Request Process](#pull-request-process)
- [Issue Reporting](#issue-reporting)

## Code of Conduct

By participating in this project, you are expected to uphold our Code of Conduct:

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on what is best for the community
- Show empathy towards other community members

## Getting Started

### Prerequisites

- Node.js (v18 or later)
- npm or pnpm
- Docker and Docker Compose (for containerized development)
- Git

### Setting Up Your Development Environment

1. Fork the repository on GitHub
2. Clone your fork locally:
   ```bash
   git clone https://github.com/YOUR-USERNAME/ops-core-root-system.git
   cd ops-core-root-system
   ```

3. Add the upstream repository:
   ```bash
   git remote add upstream https://github.com/root-gov-dev/ops-core-root-system.git
   ```

4. Install dependencies:
   ```bash
   npm install
   # or
   pnpm install
   ```

5. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

6. Start the development environment:
   ```bash
   npm run dev
   # or use Docker Compose
   docker-compose up -d
   ```

For detailed setup instructions, see [QUICKSTART.md](./QUICKSTART.md).

## How to Contribute

### Types of Contributions

We welcome various types of contributions:

- **Bug fixes**: Fix issues in the codebase
- **Feature development**: Add new features or enhance existing ones
- **Documentation**: Improve or add documentation
- **Testing**: Add or improve tests
- **Code review**: Review pull requests from other contributors
- **Issue triage**: Help manage and organize issues

### Finding Issues to Work On

- Look for issues labeled `good first issue` for beginner-friendly tasks
- Check issues labeled `help wanted` for tasks that need contributors
- Review the [PRODUCT_ROADMAP.md](./PRODUCT_ROADMAP.md) for planned features

## Development Workflow

### Branch Naming Convention

Use descriptive branch names following this pattern:

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring
- `test/description` - Test additions or modifications
- `chore/description` - Maintenance tasks

### Commit Message Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short summary>

<body>

<footer>
```

**Types:**
- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, missing semicolons, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(identity): add JWT token refresh mechanism

Implements automatic token refresh to improve user experience
and reduce authentication failures.

Closes #123
```

```
fix(backend): resolve database connection timeout issue

Increases connection timeout from 5s to 30s and adds retry logic
to handle temporary network issues.
```

## Documentation Guidelines

See [Writing for AI Architect Platform Docs](./12-documentation/contributing/writing-for-docs.md) for comprehensive documentation guidelines.

### Key Documentation Principles

1. **Keep it current**: Update documentation when you change code
2. **Be clear and concise**: Write for readers who may not know the context
3. **Use examples**: Provide code examples and use cases
4. **Support bilingual content**: When applicable, provide both English and Chinese versions
5. **Follow the structure**: Adhere to the L1-L5 tier organization

### Documentation File Naming

- Use lowercase with hyphens: `my-feature-guide.md`
- Be descriptive: Avoid generic names like `guide.md`
- Include tier level when relevant: `identity-L3-guide.md`

### Required Documentation for New Modules

Each new module must include:

- `README.md` - Module overview and quick start
- `module.yaml` - Module metadata and configuration
- API documentation (if applicable)
- Architecture diagrams (if complex)
- Testing documentation

## Coding Standards

### TypeScript/JavaScript

- **Line length**: Maximum 100 characters
- **Indentation**: 2 spaces
- **Quotes**: Single quotes for strings
- **Semicolons**: Required
- **Naming**:
  - Classes/Types: `PascalCase`
  - Functions/Variables: `camelCase`
  - Constants: `UPPER_SNAKE_CASE`
  - Files/Folders: `kebab-case`

### Code Quality

- Run ESLint before committing:
  ```bash
  npm run lint
  ```

- Format code with Prettier:
  ```bash
  npm run format
  ```

- Perform type checking:
  ```bash
  npm run type-check
  ```

### Best Practices

- Avoid explicit `any` types - use proper typing
- Prefix unused variables with underscore: `_unused`
- Use arrow functions for callbacks and short functions
- Keep functions small and focused (single responsibility)
- Write self-documenting code with clear names
- Add comments only for complex logic or business rules

## Testing Requirements

### Test Organization

Tests are organized by type:

```
tests/
├── unit/           # Unit tests
├── integration/    # Integration tests
├── e2e/            # End-to-end tests
├── contract/       # Contract tests
├── resilience/     # Chaos/resilience tests
└── performance/    # Performance tests
```

### Naming Convention

- Unit tests: `test_<module>_unit_<feature>.spec.ts`
- Integration tests: `test_<module>_integration_<feature>.spec.ts`
- E2E tests: `test_<module>_e2e_<scenario>.spec.ts`

### Tier-Specific Testing Requirements

- **L1 (Standalone)**: Schema validation, contract validation
- **L2 (Kubernetes)**: L1 + contract tests
- **L3 (Enterprise)**: L2 + E2E tests, policy scans
- **L4 (Multi-cloud)**: L3 + security scans, SBOM attestation, chaos tests
- **L5 (Autonomous)**: L4 + provenance verification, DR strategy validation

### Running Tests

```bash
# Run all tests
npm test

# Run specific test suite
npm run test:unit
npm run test:integration
npm run test:e2e

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Test Coverage Requirements

- Minimum 80% code coverage for new code
- All public APIs must have tests
- Critical paths must have integration tests
- User-facing features should have E2E tests

## Pull Request Process

### Before Submitting

1. **Sync with upstream**:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Run quality checks**:
   ```bash
   npm run lint
   npm run type-check
   npm test
   ```

3. **Update documentation**: Ensure all relevant docs are updated

4. **Test locally**: Verify your changes work as expected

### Pull Request Guidelines

1. **Title**: Use conventional commit format
2. **Description**: 
   - Explain what changes you made and why
   - Reference related issues (e.g., "Closes #123")
   - Include screenshots for UI changes
   - List any breaking changes
3. **Size**: Keep PRs focused and reasonably sized
4. **Tests**: Include tests for new functionality
5. **Documentation**: Update relevant documentation

### Pull Request Template

```markdown
## Description
Brief description of changes

## Related Issues
Closes #123

## Changes Made
- Change 1
- Change 2

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Documentation
- [ ] README updated
- [ ] API docs updated (if applicable)
- [ ] Comments added for complex code

## Screenshots (if applicable)
[Add screenshots here]

## Breaking Changes
None / [List breaking changes]
```

### Review Process

1. Automated checks must pass (CI/CD, linting, tests)
2. At least one maintainer review required
3. All conversations must be resolved
4. No merge conflicts with main branch

### After Approval

- Maintainers will merge using "Squash and merge" strategy
- Your branch will be automatically deleted
- Update will appear in the next release notes

## Issue Reporting

### Before Creating an Issue

1. Search existing issues to avoid duplicates
2. Verify the issue in the latest version
3. Collect relevant information (logs, screenshots, etc.)

### Issue Template

**Bug Report:**
```markdown
## Description
Clear description of the bug

## Steps to Reproduce
1. Step 1
2. Step 2
3. Step 3

## Expected Behavior
What should happen

## Actual Behavior
What actually happens

## Environment
- OS: [e.g., Ubuntu 22.04]
- Node version: [e.g., 18.16.0]
- Browser: [e.g., Chrome 120]

## Logs/Screenshots
[Attach relevant logs or screenshots]
```

**Feature Request:**
```markdown
## Problem Statement
What problem does this solve?

## Proposed Solution
How should this work?

## Alternatives Considered
What other approaches did you consider?

## Additional Context
Any other relevant information
```

## Security Issues

**Do not create public issues for security vulnerabilities.**

Please report security issues by:
1. Email: [security contact - add appropriate email]
2. Following our [Security Policy](./SECURITY.md)

## Getting Help

- **Documentation**: Check our [docs](./docs) and [README](./README.md)
- **Discussions**: Use [GitHub Discussions](https://github.com/root-gov-dev/ops-core-root-system/discussions)
- **Issues**: For bugs and feature requests

## License

By contributing to this project, you agree that your contributions will be licensed under the same license as the project (see [LICENSE](./LICENSE)).

## Recognition

Contributors are recognized in:
- [CHANGELOG.md](./CHANGELOG.md) for each release
- GitHub's contributor page
- Special mentions in release notes for significant contributions

Thank you for contributing to the AI Architect Platform! 🚀

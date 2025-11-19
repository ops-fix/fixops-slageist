# Contributing to Auto-Remediation Engine

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the Auto-Remediation Engine.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Making Changes](#making-changes)
- [Testing](#testing)
- [Submitting Changes](#submitting-changes)
- [Coding Standards](#coding-standards)
- [Project Structure](#project-structure)

## Code of Conduct

This project adheres to the Contributor Covenant [Code of Conduct](./CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## Getting Started

1. **Fork the repository**
2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR-USERNAME/ops-core-root-system.git
   cd ops-core-root-system/01-core/auto-remediation/auto-remediation-L1
   ```
3. **Add upstream remote**
   ```bash
   git remote add upstream https://github.com/root-gov-dev/ops-core-root-system.git
   ```

## Development Setup

### Prerequisites

- Node.js >= 18.0.0
- npm >= 8.0.0
- Git

### Installation

```bash
# Install dependencies
npm ci

# Build the project
npm run build

# Run in development mode
npm run dev
```

### Environment Setup

Create a `.env` file:

```bash
GITHUB_TOKEN=your_github_token
GITHUB_REPOSITORY=owner/repo
AUTOMATION_LEVEL=B
CONFIDENCE_THRESHOLD=0.85
DRY_RUN=true  # Always start with dry-run in development
```

## Making Changes

### Branch Naming

- Features: `feature/description`
- Bug fixes: `fix/description`
- Documentation: `docs/description`
- Refactoring: `refactor/description`

Example:

```bash
git checkout -b feature/add-new-detector
```

### Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types**:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples**:

```
feat(detector): add support for TypeScript compilation errors

Add a new detector that identifies TypeScript compilation failures
and generates appropriate fixes.

Closes #123
```

```
fix(strategy): improve confidence scoring for security fixes

The previous scoring was too conservative for CVE-based vulnerabilities.
This change increases confidence when fixes come from npm audit.
```

## Testing

### Run Tests

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test -- detector.test.ts

# Watch mode
npm test -- --watch
```

### Writing Tests

- Place tests in `tests/` directory
- Use descriptive test names
- Follow AAA pattern (Arrange, Act, Assert)
- Aim for >80% code coverage

Example:

```typescript
describe('WorkflowFailureDetector', () => {
  it('should detect lint failures with high confidence', async () => {
    // Arrange
    const detector = new WorkflowFailureDetector(octokit, config);

    // Act
    const issues = await detector.detect();

    // Assert
    expect(issues).toHaveLength(1);
    expect(issues[0].type).toBe('lint');
    expect(issues[0].confidence).toBeGreaterThan(0.9);
  });
});
```

## Submitting Changes

### Pull Request Process

1. **Update your fork**

   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Push your changes**

   ```bash
   git push origin feature/your-feature
   ```

3. **Create Pull Request**
   - Use a clear, descriptive title
   - Fill out the PR template completely
   - Link related issues
   - Add screenshots/recordings if applicable

4. **PR Requirements**
   - All tests must pass
   - Code coverage must not decrease
   - Linting must pass
   - Documentation must be updated
   - CHANGELOG.md must be updated

### PR Template

```markdown
## Description

Brief description of changes

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing

- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist

- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] CHANGELOG.md updated
- [ ] No new warnings generated
```

## Coding Standards

### TypeScript Style Guide

- Use TypeScript strict mode
- Prefer `const` over `let`
- Use descriptive variable names
- Add JSDoc comments for public APIs
- Keep functions small and focused
- Use async/await over Promises

### File Organization

```
src/
├── detectors/       # Issue detection logic
├── strategies/      # Fix generation strategies
├── logger.ts        # Logging utilities
├── error-handler.ts # Error handling
├── types.ts         # Type definitions
└── index.ts         # Entry point
```

### Code Quality

```bash
# Lint code
npm run lint

# Format code
npx prettier --write .

# Type check
npm run build
```

## Project Structure

```
auto-remediation-L1/
├── .github/           # GitHub Actions workflows
├── src/               # Source code
│   ├── detectors/     # Issue detectors
│   ├── strategies/    # Fix strategies
│   └── *.ts          # Core modules
├── tests/             # Test files
├── docs/              # Documentation
├── action.yml         # GitHub Action metadata
├── package.json       # Dependencies
├── tsconfig.json      # TypeScript config
└── README.md          # Main documentation
```

## Need Help?

- 📖 Read the [Documentation](./docs/)
- 💬 Join our [Discussions](https://github.com/root-gov-dev/ops-core-root-system/discussions)
- 🐛 Report [Issues](https://github.com/root-gov-dev/ops-core-root-system/issues)
- 📧 Email: contribute@ops-core-root-system.dev

## Recognition

Contributors will be recognized in:

- README.md contributors section
- Release notes
- Annual contributor report

Thank you for contributing! 🎉

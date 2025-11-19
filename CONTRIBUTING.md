# Contributing to AI Architect Platform

Thank you for your interest in contributing to the AI Architect Platform! This document provides guidelines for contributing to this project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Code Review Process](#code-review-process)
- [Coding Standards](#coding-standards)
- [Testing Requirements](#testing-requirements)
- [Documentation](#documentation)
- [Submitting Changes](#submitting-changes)

## Code of Conduct

We are committed to providing a welcoming and inclusive environment. All contributors are expected to:

- Be respectful and considerate
- Accept constructive feedback gracefully
- Focus on what's best for the community
- Show empathy towards others

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm 8+
- Git 2.30+
- Docker 20+ (optional, for containerized development)
- Kubernetes 1.25+ (optional, for L2+ tier development)

### Setup

1. **Fork and Clone**

   ```bash
   git clone https://github.com/YOUR_USERNAME/ops-core-root-system.git
   cd ops-core-root-system
   ```

2. **Install Dependencies**

   ```bash
   pnpm install
   ```

3. **Set Up Environment**

   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Verify Setup**

   ```bash
   pnpm run lint
   pnpm run type-check
   pnpm run test
   pnpm run build
   ```

## Development Workflow

### 1. Create a Branch

```bash
git checkout -b feature/my-feature
# or
git checkout -b fix/bug-description
# or
git checkout -b docs/documentation-update
```

**Branch Naming Convention:**

- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Test additions or modifications
- `chore/` - Maintenance tasks

### 2. Make Changes

- Follow the [coding standards](#coding-standards) below
- Write tests for new functionality
- Update documentation as needed
- Keep commits focused and atomic

### 3. Commit Changes

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```bash
git commit -m "feat: add user authentication"
git commit -m "fix: resolve null pointer in user service"
git commit -m "docs: update API documentation"
```

**Commit Types:**

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation only
- `style:` - Code style/formatting (no logic change)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks
- `perf:` - Performance improvements
- `ci:` - CI/CD changes

### 4. Push and Create PR

```bash
git push origin feature/my-feature
```

Then create a Pull Request on GitHub using our [PR template](.github/PULL_REQUEST_TEMPLATE.md).

## Code Review Process

We use a comprehensive code review process to maintain high code quality and knowledge sharing.

### For Authors

1. **Self-Review First**
   - Review your own changes before requesting review
   - Check for debug code, console.logs, commented code
   - Ensure tests pass and code is formatted

2. **Request Copilot Review**
   - Add `@copilot` as a reviewer for AI-powered feedback
   - Address any issues found by Copilot
   - See [CODE_REVIEW_GUIDE](.github/CODE_REVIEW_GUIDE.md) for details

3. **Request Human Review**
   - Add appropriate team members as reviewers
   - Respond to feedback promptly (within 24 hours)
   - Make requested changes or discuss concerns

4. **Merge**
   - All CI checks must pass
   - At least one approval required
   - Resolve any merge conflicts
   - Squash commits if requested

### For Reviewers

1. **Review Promptly**
   - Aim to review within 24 hours
   - Prioritize blocking PRs

2. **Provide Constructive Feedback**
   - Be specific about what needs to change
   - Explain why changes are needed
   - Suggest solutions

3. **Use Review Guidelines**
   - Follow [CODE_REVIEW_GUIDE](.github/CODE_REVIEW_GUIDE.md)
   - Check tier-specific requirements
   - Verify security and performance

### Review Checklist

See the complete checklist in [CODE_REVIEW_GUIDE](.github/CODE_REVIEW_GUIDE.md#review-checklist).

## Coding Standards

### General Principles

- **KISS**: Keep It Simple, Stupid
- **DRY**: Don't Repeat Yourself
- **YAGNI**: You Aren't Gonna Need It
- **SOLID**: Follow SOLID principles for OOP

### TypeScript/JavaScript

**Style Guide:**

- Use TypeScript for all new code
- Line length: 100 characters max
- Indentation: 2 spaces
- Semicolons: required
- Quotes: single quotes
- Trailing commas: ES5 style

**Type Safety:**

```typescript
// ✅ Good - Proper typing
interface UserConfig {
  name: string;
  age: number;
}

function createUser(config: UserConfig): User {
  return new User(config);
}

// ❌ Bad - Using any
function createUser(config: any): any {
  return new User(config);
}
```

**Error Handling:**

```typescript
// ✅ Good - Structured error handling
try {
  await riskyOperation();
} catch (error) {
  logger.error('Operation failed', { error, context });
  throw new ServiceError('User-friendly message', { cause: error });
}

// ❌ Bad - Silent failure
try {
  await riskyOperation();
} catch (error) {
  // Empty catch
}
```

### Naming Conventions

**Files and Folders:**

- Use `kebab-case`: `user-service.ts`, `auth-middleware.ts`
- Components: `UserProfile.tsx` (PascalCase for React components)

**Code:**

- Classes/Interfaces: `PascalCase` (`UserService`, `AuthConfig`)
- Functions/Variables: `camelCase` (`getUserById`, `isAuthenticated`)
- Constants: `UPPER_SNAKE_CASE` (`MAX_RETRIES`, `API_URL`)
- Private members: prefix with `_` (`_privateMethod`)

### Module Structure

Every module should follow the L1-L5 tier structure:

```
module-name/
├── module-name-L1/
│   ├── src/
│   ├── tests/
│   ├── docs/
│   ├── module.yaml
│   └── README.md
├── module-name-L2/
│   └── ... (same structure)
...
```

**module.yaml Format:**

```yaml
moduleId: 'domain.module@L1'
name: 'Module Name'
version: '1.0.0'
tier: 'L1'
stability: 'stable'
riskLevel: 'low'
requiredChecks:
  - schema-validate
  - contract-tests
```

## Testing Requirements

### Test Coverage

- **L1**: Unit tests for core functionality
- **L2**: L1 + Integration tests
- **L3**: L2 + E2E tests
- **L4**: L3 + Chaos/Resilience tests
- **L5**: L4 + AI governance tests

### Writing Tests

```typescript
// tests/unit/user-service.spec.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { UserService } from '../src/user-service';

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    service = new UserService();
  });

  describe('createUser', () => {
    it('should create a user with valid data', async () => {
      const user = await service.createUser({
        name: 'John Doe',
        email: 'john@example.com',
      });

      expect(user.id).toBeDefined();
      expect(user.name).toBe('John Doe');
    });

    it('should throw error for invalid email', async () => {
      await expect(
        service.createUser({
          name: 'John Doe',
          email: 'invalid-email',
        })
      ).rejects.toThrow('Invalid email format');
    });
  });
});
```

### Running Tests

```bash
# All tests
pnpm test

# Specific test file
pnpm test user-service.spec.ts

# Watch mode
pnpm test --watch

# Coverage report
pnpm test --coverage
```

## Documentation

### Code Documentation

**JSDoc for Public APIs:**

```typescript
/**
 * Creates a new user in the system.
 *
 * @param config - User configuration object
 * @param config.name - Full name of the user
 * @param config.email - Email address (must be unique)
 * @returns Promise resolving to the created user
 * @throws {ValidationError} If email is invalid
 * @throws {DuplicateError} If email already exists
 *
 * @example
 * ```typescript
 * const user = await createUser({
 *   name: 'John Doe',
 *   email: 'john@example.com'
 * });
 * ```
 */
export async function createUser(config: UserConfig): Promise<User> {
  // Implementation
}
```

### Module Documentation

Each module must have a README.md with:

1. **Overview** - What the module does
2. **Architecture** - How it's structured
3. **Quick Start** - Getting started guide
4. **Configuration** - Available options
5. **API Reference** - Public interfaces
6. **Testing** - How to test
7. **Deployment** - How to deploy (L2+)
8. **Troubleshooting** - Common issues

### Updating Documentation

- Update README files when behavior changes
- Update inline comments when code changes
- Add migration guides for breaking changes
- Update CHANGELOG.md for notable changes

## Submitting Changes

### Before Submitting

1. **Run All Checks**

   ```bash
   pnpm run lint
   pnpm run type-check
   pnpm run test
   pnpm run build
   ```

2. **Update Documentation**

   - README files
   - Code comments
   - CHANGELOG.md

3. **Self-Review**
   - Review your own PR diff
   - Check for unintended changes
   - Verify all tests pass

### Pull Request Guidelines

1. **Use the PR Template**

   - Fill out all sections
   - Select appropriate type
   - Specify tier level

2. **Keep PRs Focused**

   - One feature/fix per PR
   - < 400 lines changed (ideally)
   - Split large changes into multiple PRs

3. **Write Clear Descriptions**

   ```markdown
   ## What

   Add JWT authentication to the API

   ## Why

   Required for securing user endpoints

   ## How

   - Implemented JWT middleware
   - Added auth endpoints (login/logout)
   - Updated frontend to store tokens
   ```

4. **Add Tests**

   - Test new functionality
   - Test edge cases
   - Maintain or improve coverage

5. **Update Changelog**
   ```markdown
   ## [Unreleased]
   ### Added
   - JWT authentication for API endpoints
   ```

### After Submission

1. **Monitor CI**

   - Ensure all checks pass
   - Fix any failing tests

2. **Respond to Reviews**

   - Address feedback promptly
   - Ask for clarification if needed
   - Update PR based on feedback

3. **Keep Branch Updated**
   ```bash
   git checkout main
   git pull origin main
   git checkout feature/my-feature
   git rebase main
   git push --force-with-lease origin feature/my-feature
   ```

## Additional Resources

### Documentation

- [README.md](README.md) - Project overview
- [CODE_REVIEW_GUIDE](.github/CODE_REVIEW_GUIDE.md) - Detailed review guidelines
- [copilot-instructions.md](.github/copilot-instructions.md) - Copilot configuration
- [TIER_STRUCTURE_GUIDE](TIER_STRUCTURE_GUIDE.md) - L1-L5 architecture
- [OPERATIONS_MANUAL](OPERATIONS_MANUAL.md) - Operations guide

### External Resources

- [Conventional Commits](https://www.conventionalcommits.org/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [GitHub Flow](https://guides.github.com/introduction/flow/)
- [Semantic Versioning](https://semver.org/)

## Getting Help

- **Issues**: [GitHub Issues](https://github.com/root-gov-dev/ops-core-root-system/issues)
- **Discussions**: [GitHub Discussions](https://github.com/root-gov-dev/ops-core-root-system/discussions)
- **Documentation**: Check the docs folder and wiki

## Recognition

Contributors are recognized in our:

- CHANGELOG.md
- Contributors section in README
- GitHub contributors page

Thank you for contributing to the AI Architect Platform! 🎉

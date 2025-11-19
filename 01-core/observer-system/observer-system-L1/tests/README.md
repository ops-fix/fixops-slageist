# Tests - core.observer-system@L1

## Overview

Test suite for the observer-system module L1 tier - system-wide observation and monitoring.

## Test Structure

```
tests/
├── unit/              # Unit tests for individual components
└── integration/       # Integration tests (future)
```

## Running Tests

```bash
# Run all tests
npm test

# Run specific test suite
npm test unit

# Run with coverage
npm test -- --coverage

# Watch mode for development
npm test -- --watch
```

## Test Requirements

### L1 Tests
- ✅ Component initialization
- ✅ Core functionality
- ✅ Error handling
- ✅ Configuration validation

## Writing Tests

Follow these guidelines:
- Use descriptive test names
- Test one thing per test case
- Include both positive and negative test cases
- Mock external dependencies
- Follow AAA pattern (Arrange, Act, Assert)
- Use meaningful assertions

## Test Standards

### Naming Convention
- Test files: `*.test.ts` or `*.spec.ts`
- Test suites: `describe('ComponentName', ...)`
- Test cases: `it('should do something', ...)`

### Code Quality
- Maintain test coverage above 80%
- Keep tests independent
- Use proper setup/teardown
- Clean up resources after tests

## Coverage Goals

- Unit tests: 80%+
- Integration tests: 60%+ (L2+)
- Critical paths: 100%

## CI/CD Integration

Tests are automatically run on:
- Pull requests
- Commits to main branch
- Pre-release checks

## Debugging

```bash
# Run tests in debug mode
node --inspect-brk node_modules/.bin/jest --runInBand

# Run specific test
npm test -- -t "test name pattern"

# Verbose output
npm test -- --verbose
```

## Resources

- [Testing Best Practices](../../../12-documentation/)
- [Module Documentation](../README.md)
- [CI/CD Workflows](../../../../.github/workflows/)

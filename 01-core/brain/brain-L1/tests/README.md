# Tests - core.brain@L1

## Overview

Test suite for the Brain module L1 tier - basic reasoning engine with rule-based decision making.

## Test Structure

```
tests/
├── unit/              # Unit tests for individual components
│   └── brain-engine.test.ts
└── integration/       # Integration tests (future)
```

## Running Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test brain-engine.test.ts

# Run with coverage
npm test -- --coverage
```

## Test Requirements

### L1 Tests
- ✅ Basic initialization
- ✅ Rule-based reasoning
- ✅ Simple decision making
- ✅ Event-driven logic

## Writing Tests

Follow these guidelines:
- Use descriptive test names
- Test one thing per test case
- Include both positive and negative test cases
- Mock external dependencies
- Follow AAA pattern (Arrange, Act, Assert)

## Coverage Goals

- Unit tests: 80%+
- Integration tests: 60%+
- Critical paths: 100%

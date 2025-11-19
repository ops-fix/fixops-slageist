# Unit Tests - 07-security.secrets-operator-integration@L1

## Purpose

Unit tests for individual components and functions

## Naming Convention

Test files must follow: `test_<area>_<case>.spec.(py|ts|go|sh)`

## Output Format

Tests must produce machine-readable reports:

- JUnit XML format
- JSON test results
- Coverage reports (when applicable)

## Running Tests

```bash
# Run all unit tests
make test-unit

# Run specific test
pytest unit/test_example.spec.py  # Python
npm test unit/test_example.spec.ts  # TypeScript
go test ./unit/...  # Go
```

## Standards

- All tests must be deterministic
- No external dependencies without mocks
- Proper cleanup after test execution
- Meaningful test names and descriptions

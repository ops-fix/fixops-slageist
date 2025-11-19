# E2E Tests - 07-security.secrets-operator-integration@L3

## Purpose

End-to-end tests for complete workflows

## Naming Convention

Test files must follow: `test_<area>_<case>.spec.(py|ts|go|sh)`

## Output Format

Tests must produce machine-readable reports:

- JUnit XML format
- JSON test results
- Coverage reports (when applicable)

## Running Tests

```bash
# Run all e2e tests
make test-e2e

# Run specific test
pytest e2e/test_example.spec.py  # Python
npm test e2e/test_example.spec.ts  # TypeScript
go test ./e2e/...  # Go
```

## Standards

- All tests must be deterministic
- No external dependencies without mocks
- Proper cleanup after test execution
- Meaningful test names and descriptions

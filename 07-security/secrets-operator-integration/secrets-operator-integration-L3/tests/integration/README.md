# Integration Tests - 07-security.secrets-operator-integration@L3

## Purpose

Integration tests for component interactions

## Naming Convention

Test files must follow: `test_<area>_<case>.spec.(py|ts|go|sh)`

## Output Format

Tests must produce machine-readable reports:

- JUnit XML format
- JSON test results
- Coverage reports (when applicable)

## Running Tests

```bash
# Run all integration tests
make test-integration

# Run specific test
pytest integration/test_example.spec.py  # Python
npm test integration/test_example.spec.ts  # TypeScript
go test ./integration/...  # Go
```

## Standards

- All tests must be deterministic
- No external dependencies without mocks
- Proper cleanup after test execution
- Meaningful test names and descriptions

# Resilience Tests - 07-security.secrets-operator-integration@L4

## Purpose

Chaos engineering and fault injection tests

## Naming Convention

Test files must follow: `test_<area>_<case>.spec.(py|ts|go|sh)`

## Output Format

Tests must produce machine-readable reports:

- JUnit XML format
- JSON test results
- Coverage reports (when applicable)

## Running Tests

```bash
# Run all resilience tests
make test-resilience

# Run specific test
pytest resilience/test_example.spec.py  # Python
npm test resilience/test_example.spec.ts  # TypeScript
go test ./resilience/...  # Go
```

## Standards

- All tests must be deterministic
- No external dependencies without mocks
- Proper cleanup after test execution
- Meaningful test names and descriptions

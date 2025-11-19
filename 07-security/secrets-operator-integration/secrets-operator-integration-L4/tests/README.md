# Test Suite - 07-security.secrets-operator-integration@L4

## Test Structure

- `unit/` - Unit tests for individual components and functions
- `integration/` - Integration tests for component interactions
- `e2e/` - End-to-end tests for complete workflows
- `resilience/` - Chaos engineering and fault injection tests

## Test Execution

```bash
# Run all tests
make test

# Run specific test level
make test-unit
make test-integration  # L2+
make test-e2e         # L3+
make test-resilience  # L4+
```

## CI/CD Integration

Tests are automatically triggered on:

- Changes to `src/`
- Changes to `tests/`
- Pull request validation
- Pre-deployment checks

## Standards

- **Naming**: `test_<area>_<case>.spec.(py|ts|go|sh)`
- **Output**: JUnit XML + JSON reports
- **Coverage**: Minimum 80% for L4+
- **Performance**: Tests must complete within reasonable time

## Test Reports

Test reports are archived in: `artifact/test-reports/07-security.secrets-operator-integration@L4/`

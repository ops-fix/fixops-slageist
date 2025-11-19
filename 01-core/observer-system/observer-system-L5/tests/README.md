# Tests - observer-system L5

Test suites for L5.

## Organization

- `unit/` - Unit tests (all tiers)
- `integration/` - Integration tests (L2+)
- `e2e/` - End-to-end tests (L3+)
- `resilience/` - Chaos/fault injection tests (L4+)

## Naming Convention

`test_<module>_<tier>_<feature>.spec.(ts|js|py|go)`

## Requirements

- Machine-readable reports (JUnit XML, JSON)
- CI archival required
- Appropriate coverage for tier level

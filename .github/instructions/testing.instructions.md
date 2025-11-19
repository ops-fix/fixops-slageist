---
applyTo: "**/*.test.ts,**/*.spec.ts,**/tests/**"
excludeAgent: copilot-chat
---

# Testing Review Guidelines

## Test Organization
- Unit tests: `tests/unit/`
- Integration tests: `tests/integration/`
- E2E tests: `tests/e2e/`
- Contract tests: `tests/contract/`

## Test Quality
- Clear test descriptions
- Proper setup and teardown
- Test edge cases
- Mock external dependencies
- Assert expected outcomes

## Tier-Specific Requirements
- **L1**: Schema validation, contract validation
- **L2**: L1 + contract tests
- **L3**: L2 + E2E tests
- **L4**: L3 + security scans, chaos tests
- **L5**: L4 + provenance verification

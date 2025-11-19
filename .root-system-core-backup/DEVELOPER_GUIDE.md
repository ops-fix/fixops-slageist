# Core Platform - Developer Guide

> **Event-Driven Development | Configuration-First | Auto-Evolution**

This guide explains how to work with the Core governance platform foundation as a developer. Remember: this is not a traditional application - it's an **autonomous governance platform** that auto-evolves based on configuration changes and events.

---

## 🎯 Development Philosophy

### This Platform Is:

- ✅ **Event-Driven**: Reacts to Git commits, CI/CD pipelines, file changes
- ✅ **Configuration-First**: All behavior defined in YAML/JSON/TypeScript configs
- ✅ **Auto-Evolutionary**: Self-modifies based on governance rules
- ✅ **Self-Healing**: Automatically fixes detected issues
- ✅ **Non-Interactive**: No CLI commands or manual triggers in production

### This Platform Is NOT:

- ❌ A web application with user interfaces
- ❌ A CLI tool waiting for commands
- ❌ An API service responding to requests
- ❌ A chatbot or conversational AI

---

## 🚀 Quick Start

### Prerequisites

```bash
Node.js >= 18.x
npm >= 9.x
```

### Installation

```bash
# Install all dependencies
npm install

# The platform auto-initializes on first import
# No manual setup commands needed
```

### Verify Installation

```bash
# Run governance tests
npm run test:core

# Validate code quality
npm run validate:core
```

---

## 📋 Available Scripts

### Build & Compilation

#### `npm run build:core`

Compiles TypeScript code to JavaScript with type definitions.

**When to use:**

- Before committing code changes
- To generate distribution files
- To verify compilation succeeds

**Event-Driven Mode:**

```bash
npm run build:watch
```

Automatically recompiles when files change - mimics CI/CD behavior locally.

---

### Testing

#### `npm run test:core`

Runs all governance validation tests once.

**What it tests:**

- ✅ Configuration schema validation
- ✅ Event pipeline functionality
- ✅ Auto-healing mechanisms
- ✅ Supply chain integrity
- ✅ Governance rule compliance

**Coverage Reporting:**

```bash
npm run test:core:coverage
```

Generates detailed coverage reports showing governance rule enforcement.

**Continuous Testing:**

```bash
npm run test:core:watch
```

Auto-runs tests on file changes - simulates CI/CD test automation.

**Current Status:**

- 93 tests passing
- All governance layers validated
- Event pipelines verified

---

### Code Quality

#### `npm run lint`

Validates code against governance patterns and quality rules.

**What it checks:**

- Event-driven architecture patterns
- Configuration-first approach adherence
- Non-interactive interface compliance
- TypeScript best practices
- React patterns (for architect dashboards)

**Auto-Fix Issues:**

```bash
npm run lint:fix
```

Automatically fixes fixable governance pattern violations.

**Core-Only Linting:**

```bash
npm run lint:core
```

Focuses validation on root-system-core/ directory only.

---

### Code Formatting

#### `npm run format`

Auto-formats code for consistency and readability.

**What it formats:**

- TypeScript/TSX files
- JSON configuration files
- YAML governance configs
- Markdown documentation

**Check Without Modifying:**

```bash
npm run format:check
```

Verifies formatting without making changes - useful in CI/CD.

---

### Type Checking

#### `npm run type-check:core`

Validates TypeScript type safety without emitting files.

**What it validates:**

- Type contracts between modules
- Governance interface compliance
- Event payload types
- Configuration schema types

**Fast Validation:**
Uses TypeScript's `--noEmit` flag for quick validation without compilation.

---

### Complete Validation

#### `npm run validate:core`

Runs the complete validation pipeline:

1. Type-check → Ensures type safety
2. Lint → Validates governance patterns
3. Test → Verifies functionality

This mimics the CI/CD pipeline locally before committing.

---

## 🏗️ Development Workflow

### 1. Configuration-Driven Development

When adding new governance capabilities:

```bash
# 1. Define configuration schema (YAML/JSON)
root-system-core/governance/policy/new-policy.yaml

# 2. Add TypeScript types
root-system-core/governance/core/types.ts

# 3. Implement governance logic
root-system-core/governance/rules/new-rule.ts

# 4. Add validation tests
root-system-core/governance/__tests__/new-rule.test.ts

# 5. Validate
npm run validate:core
```

### 2. Event-Driven Development

When adding event handlers:

```bash
# 1. Define event types
root-system-core/governance/pipelines/governanceEvents.ts

# 2. Implement event handler
root-system-core/governance/triggers/newTrigger.ts

# 3. Register in event bus
root-system-core/governance/pipelines/eventBus.ts

# 4. Add integration tests
root-system-core/governance/__tests__/event-flow.test.ts

# 5. Continuous validation
npm run test:core:watch
```

### 3. Auto-Evolution Development

When adding evolution capabilities:

```bash
# 1. Define evolution rules
root-system-core/governance/evolution/new-evolution.ts

# 2. Add version management
root-system-core/governance/evolution/versionManager.ts

# 3. Implement self-healing
root-system-core/governance/validators/newValidator.ts

# 4. Test evolution cycles
npm run test:core:coverage
```

---

## 📁 Project Structure

```
root-system-core/
├── package.json              # Core-specific scripts and dependencies
├── README.md                 # Platform overview and philosophy
├── DEVELOPER_GUIDE.md        # This file
├── governance/               # Governance logic and rules
│   ├── root-system-core/                 # GovernedState + Zod validation
│   ├── rules/                # Governance rules engine
│   ├── evolution/            # Auto-evolution engine
│   ├── triggers/             # Event-driven triggers
│   └── __tests__/            # Governance tests
├── intelligence/             # AI intelligence layer
├── interaction/              # Architect observation interfaces
├── observability/            # Metrics and monitoring
└── supplychain/              # Supply chain security
```

---

## 🔍 Testing Guidelines

### Test Philosophy

Tests validate **governance behavior**, not user interactions:

```typescript
// ✅ GOOD: Tests governance rule
it('should auto-evolve when configuration changes', () => {
  const config = { version: '2.0.0' };
  const evolution = evolutionEngine.detect(config);
  expect(evolution.triggered).toBe(true);
});

// ❌ BAD: Tests user interaction
it('should respond when user clicks button', () => {
  // This platform doesn't have user interactions
});
```

### Running Tests

```bash
# Run all core tests
npm run test:core

# Run specific test file
npm run test:core -- governance/__tests__/governanceCoreMap.test.ts

# Run tests matching pattern
npm run test:core -- --grep "evolution"

# Watch mode during development
npm run test:core:watch
```

---

## 🐛 Debugging

### Enable Debug Logging

```typescript
// In code
import { governanceLogger } from './observability/governanceLogger';
governanceLogger.setLevel('debug');
```

### Check Platform Status

```typescript
import { getPlatformStatus } from './core';

const status = getPlatformStatus();
console.log(status);
// {
//   bootstrap: { initialized: true },
//   stateMachine: { currentState: 'IDLE' },
//   evolution: { successRate: 98.5 }
// }
```

### Health Check

```typescript
import { checkPlatformHealth } from './core';

const health = checkPlatformHealth();
if (!health.healthy) {
  console.error('Issues:', health.issues);
}
```

---

## 🚨 Common Issues

### Issue: Build Fails with Type Errors

**Cause**: Missing type definitions or interface mismatches

**Solution**:

```bash
# Check specific errors
npm run type-check:core

# Review error output and fix types
# Then validate
npm run validate:core
```

### Issue: Tests Fail

**Cause**: Governance rule changes broke existing contracts

**Solution**:

```bash
# Run tests with verbose output
npm run test:core -- --reporter=verbose

# Check which governance layer failed
# Update tests to match new rules
```

### Issue: Lint Warnings

**Cause**: Code doesn't follow governance patterns

**Solution**:

```bash
# Auto-fix what can be fixed
npm run lint:fix

# Manually fix remaining issues
# Validate again
npm run lint
```

---

## 📊 Code Quality Metrics

### Current Status

- **Tests**: 93 passing
- **Coverage**: Check with `npm run test:core:coverage`
- **Lint**: Warnings only, no errors
- **Type Safety**: Strict TypeScript enabled

### Quality Gates

Before committing code, ensure:

- ✅ All tests pass
- ✅ No TypeScript errors
- ✅ Lint produces no new warnings
- ✅ Code is formatted

```bash
npm run validate:core
```

---

## 🤝 Contributing

### Development Flow

1. **Configuration First**: Define behavior in config files
2. **Implement Logic**: Add TypeScript implementation
3. **Add Tests**: Validate governance rules
4. **Validate**: Run full validation pipeline
5. **Commit**: Git automatically triggers CI/CD

### Code Style

- Use TypeScript strict mode
- Follow event-driven patterns
- Avoid imperative commands
- Prefer declarative configuration

### Commit Messages

Follow conventional commits:

```
feat(governance): add new evolution rule
fix(pipeline): resolve event bus race condition
docs(core): update developer guide
test(validation): add schema validation tests
```

---

## 📞 Support

For questions about development:

- Review `root-system-core/README.md` for platform philosophy
- Check `root-system-core/governance/governanceCoreMap.ts` for capabilities
- Examine existing tests for patterns
- Read Architecture Decision Records in `docs/adr/`

---

**Remember**: You're not building a tool. You're evolving a foundation.

**This platform doesn't wait. It reacts. It evolves. It heals.**

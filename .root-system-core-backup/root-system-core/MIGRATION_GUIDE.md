# Core Directory Migration Guide

This guide helps you migrate from the old file structure to the new consolidated `core` directory.

## Overview

All governance, AI intelligence, supply chain, and related files have been reorganized into the `core` directory for better organization and maintainability.

## Import Path Changes

### Before and After Import Paths

#### Governance Core - GovernedState + Zod

**Before:**

```typescript
import { GovernedState, GovernedValidator } from '@/ai-architect/core/governance';
import { QualityReport } from '@/ai-architect/core/types';
```

**After:**

```typescript
// Option 1: Import from core root
import { GovernedState, GovernedValidator } from './core';

// Option 2: Import from governance module
import { GovernedState, GovernedValidator } from './core/governance';

// Option 3: Import directly from file
import { GovernedState, GovernedValidator } from './core/governance/core/governance';
```

#### Rules Engine

**Before:**

```typescript
import { GovernanceRulesEngine } from '@/ai-architect/governance/rules-engine';
```

**After:**

```typescript
// From core root
import { GovernanceRulesEngine } from './core';

// From governance module
import { GovernanceRulesEngine } from './core/governance';

// Directly from file
import { GovernanceRulesEngine } from './core/governance/rules/rules-engine';
```

#### AI Validator & Writer

**Before:**

```typescript
import { schemaValidator } from '@/ai-architect/modules/gov-ai-validator/generators/schema-validator';
import { reactHook } from '@/ai-architect/modules/gov-ai-writer/generators/react-hook';
```

**After:**

```typescript
// From intelligence module
import { schemaValidator } from './core/intelligence/gov-ai-validator/generators/schema-validator';
import { reactHook } from './core/intelligence/gov-ai-writer/generators/react-hook';

// Or from intelligence index
import * as govAiValidator from './core/intelligence/gov-ai-validator/generators/schema-validator';
import * as govAiWriter from './core/intelligence/gov-ai-writer/generators/react-hook';
```

#### Governance Metadata & Ownership

**Before:**

```typescript
import { GovernancePrompt, PromptAction, OwnershipInfo } from '@/modules/governanceMeta';
```

**After:**

```typescript
// From core root
import { GovernancePrompt, PromptAction, OwnershipInfo } from './core';

// From governance module
import { GovernancePrompt, PromptAction, OwnershipInfo } from './core/governance';

// Directly from file
import {
  GovernancePrompt,
  PromptAction,
  OwnershipInfo,
} from './core/governance/meta/governanceMeta';
```

#### Audit System

**Before:**

```typescript
import { auditLog } from '@/modules/auditLog';
import { governanceAuditConfig } from '@/config/governanceAuditConfig';
```

**After:**

```typescript
// From core root
import { auditLog, governanceAuditConfig } from './core';

// From governance module
import { auditLog, governanceAuditConfig } from './core/governance';

// Directly from files
import { auditLog } from './core/governance/audit/auditLog';
import { governanceAuditConfig } from './core/governance/audit/governanceAuditConfig';
```

#### Prompt System

**Before:**

```typescript
import { governancePromptTracker } from '@/modules/promptTracker';
import { promptSystemIntegrator } from '@/modules/promptSystemIntegrator';
import { promptSystemConfig } from '@/config/promptSystemConfig';
```

**After:**

```typescript
// From core root
import { promptTracker, promptSystemIntegrator } from './core';

// From intelligence module
import { promptTracker, promptSystemIntegrator } from './core/intelligence';

// Directly from files
import { promptTracker } from './core/intelligence/promptTracker';
import { promptSystemIntegrator } from './core/intelligence/promptSystemIntegrator';
import { promptSystemConfig } from './core/intelligence/config/promptSystemConfig';
```

#### UI Components

**Before:**

```typescript
import { ComplianceScanner } from '@/components/ComplianceScanner';
import { AIGovernanceDashboard } from '@/components/AIGovernanceDashboard';
import { EnhancedGovernancePrompt } from '@/components/EnhancedGovernancePrompt';
```

**After:**

```typescript
// ComplianceScanner (now in governance/compliance)
import { ComplianceScanner } from './core/governance/compliance/ComplianceScanner';

// AIGovernanceDashboard (now in governance/dashboard)
import { AIGovernanceDashboard } from './core/governance/dashboard/AIGovernanceDashboard';

// EnhancedGovernancePrompt (now in interaction/prompts)
import { EnhancedGovernancePrompt } from './core/interaction/prompts/EnhancedGovernancePrompt';
```

#### Config Files

**Before:**

```typescript
import { eventAuditConfig } from '@/config/eventAuditConfig';
import { supplyChainConfig } from '@/config/supplyChainConfig';
import { versionDiffConfig } from '@/config/versionDiffConfig';
```

**After:**

```typescript
// Event Audit Config (now in governance/pipelines)
import { eventAuditConfig } from './core/governance/pipelines/eventAuditConfig';

// Supply Chain Config (now in supplychain)
import { supplyChainConfig } from './core/supplychain/supplyChainConfig';

// Version Diff Config (now in governance/evolution)
import { versionDiffConfig } from './core/governance/evolution/versionDiffConfig';
```

## File Location Mapping

### Complete File Migration Map

| Original Location                                              | New Location                                             | Description                     |
| -------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------- |
| `src/ai-architect/core/governance.ts`                          | `core/governance/core/governance.ts`                     | GovernedState + Zod validation  |
| `src/ai-architect/core/types.ts`                               | `core/governance/core/types.ts`                          | Governance types                |
| `src/ai-architect/governance/rules-engine.ts`                  | `core/governance/rules/rules-engine.ts`                  | Rules engine                    |
| `src/ai-architect/modules/gov-ai-validator/`                   | `core/intelligence/gov-ai-validator/`                    | AI validator                    |
| `src/ai-architect/modules/gov-ai-writer/`                      | `core/intelligence/gov-ai-writer/`                       | AI writer                       |
| `skills/compliance-automation/policy-intelligence-center.yaml` | `core/governance/policy/policy-intelligence-center.yaml` | Policy center                   |
| `skills/compliance-automation/*`                               | `core/governance/compliance/automation/`                 | Compliance automation (6 files) |
| `.github/workflows/sbom-attest-provenance.yml`                 | `core/supplychain/workflows/sbom-attest-provenance.yml`  | SBOM attestation                |
| `.github/workflows/sbom-sign-attest.yaml`                      | `core/supplychain/workflows/sbom-sign-attest.yaml`       | SBOM signing                    |
| `.github/workflows/supply-chain-security.yml`                  | `core/supplychain/workflows/supply-chain-security.yml`   | Supply chain security           |
| `src/components/ComplianceScanner.tsx`                         | `core/governance/compliance/ComplianceScanner.tsx`       | Compliance scanner              |
| `src/components/AIGovernanceDashboard.tsx`                     | `core/governance/dashboard/AIGovernanceDashboard.tsx`    | Governance dashboard            |
| `src/components/EnhancedGovernancePrompt.tsx`                  | `core/interaction/prompts/EnhancedGovernancePrompt.tsx`  | Enhanced prompt                 |
| `src/modules/governanceMeta.ts`                                | `core/governance/meta/governanceMeta.ts`                 | Governance metadata             |
| `src/modules/auditLog.ts`                                      | `core/governance/audit/auditLog.ts`                      | Audit log                       |
| `src/modules/promptTracker.ts`                                 | `core/intelligence/promptTracker.ts`                     | Prompt tracker                  |
| `src/modules/promptSystemIntegrator.ts`                        | `core/intelligence/promptSystemIntegrator.ts`            | Prompt integrator               |
| `src/config/governanceAuditConfig.ts`                          | `core/governance/audit/governanceAuditConfig.ts`         | Audit config                    |
| `src/config/promptSystemConfig.ts`                             | `core/intelligence/config/promptSystemConfig.ts`         | Prompt config                   |
| `src/config/eventAuditConfig.ts`                               | `core/governance/pipelines/eventAuditConfig.ts`          | Event audit config              |
| `src/config/supplyChainConfig.ts`                              | `core/supplychain/supplyChainConfig.ts`                  | Supply chain config             |
| `src/config/versionDiffConfig.ts`                              | `core/governance/evolution/versionDiffConfig.ts`         | Version diff config             |

## Usage Examples

### Example 1: Using GovernedState

```typescript
import { z } from 'zod';
import { GovernedState, useGovernedState } from './core/governance';

// Define a schema
const UserSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  age: z.number().min(0)
});

// Create governed state
const userState = new GovernedState(UserSchema, {
  name: 'John',
  email: 'john@example.com',
  age: 30
});

// Update state with validation
userState.setState({
  name: 'Jane',
  email: 'jane@example.com',
  age: 25
});

// React Hook version
function MyComponent() {
  const [user, setUser] = useGovernedState(UserSchema, {
    name: 'John',
    email: 'john@example.com',
    age: 30
  });

  return (
    <div>
      <input
        value={user.name}
        onChange={(e) => setUser({ ...user, name: e.target.value })}
      />
    </div>
  );
}
```

### Example 2: Using GovernanceRulesEngine

```typescript
import { GovernanceRulesEngine } from './core/governance';

const engine = new GovernanceRulesEngine();

// Define a module
const module = {
  name: 'my-validator',
  type: 'validator' as const,
  files: [
    {
      path: 'validator.ts',
      content: '// validator code',
      metadata: {},
    },
  ],
  dependencies: ['zod'],
};

// Apply governance rules
const governedModule = await engine.applyGovernance(module, {
  version: '1.0.0',
  compliance: ['GDPR', 'SOX'],
  constraints: {
    maxComplexity: 10,
    minCoverage: 80,
  },
});

console.log('Governance applied:', governedModule.governance);
```

### Example 3: Using Prompt System

```typescript
import { promptTracker } from './core/intelligence';
import { EnhancedGovernancePrompt } from './core/interaction/prompts/EnhancedGovernancePrompt';

// Track prompt execution
const context = {
  moduleId: 'my-module',
  userId: 'user-123',
  timestamp: new Date().toISOString()
};

await promptTracker.trackPromptExecution(prompt, context);

// Use Enhanced Governance Prompt component
function MyGovernanceComponent() {
  return (
    <EnhancedGovernancePrompt
      prompt={myPrompt}
      context={context}
      onActionExecuted={(action, result) => {
        console.log('Action executed:', action, result);
      }}
      autoTrack={true}
    />
  );
}
```

### Example 4: Using Supply Chain Verification

```typescript
import { artifactVerifier, attestationEngine, sbomGenerator } from './core/supplychain';

// Generate SBOM
const sbom = await sbomGenerator.generate({
  packageName: 'my-package',
  version: '1.0.0',
  dependencies: [
    /* ... */
  ],
});

// Create attestation
const attestation = await attestationEngine.attest({
  subject: sbom,
  predicate: {
    type: 'SBOM',
    format: 'CycloneDX',
  },
});

// Verify artifact
const isValid = await artifactVerifier.verify({
  artifact: myArtifact,
  attestation: attestation,
});
```

## Migration Checklist

When migrating your code, follow these steps:

- [ ] 1. **Identify imports**: Search for all imports from old locations
- [ ] 2. **Update import paths**: Use find-and-replace to update paths
- [ ] 3. **Test imports**: Verify all imports resolve correctly
- [ ] 4. **Run type checker**: `tsc --noEmit` to verify TypeScript types
- [ ] 5. **Run tests**: Ensure all tests pass with new imports
- [ ] 6. **Update documentation**: Update any docs that reference old paths
- [ ] 7. **Clean up**: Remove old files after verification (optional)

## Common Issues and Solutions

### Issue: Import not found

**Problem:**

```typescript
// Error: Cannot find module './src/ai-architect/core/governance'
import { GovernedState } from './src/ai-architect/core/governance';
```

**Solution:**

```typescript
// Use the new path
import { GovernedState } from './core/governance';
```

### Issue: Type errors after migration

**Problem:**

```
Error: Type 'GovernedState<T>' is not assignable to type 'any'
```

**Solution:**
Make sure you're importing both the class and the types:

```typescript
import { GovernedState, type QualityReport, type GovernanceIssue } from './core/governance';
```

### Issue: Module not found with @/ alias

**Problem:**

```
// Error: Cannot find module '@/governance/...'
import { something } from '@/governance/core/governance';
```

**Solution:**
The `@/` alias points to `src/`, not `core/`. Use relative imports or update tsconfig.json:

```typescript
// Use relative path
import { something } from '../core/governance';

// Or update tsconfig.json to add core alias
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"],
      "@core/*": ["./core/*"]  // Add this
    }
  }
}
```

## Support

If you encounter issues during migration:

1. Check the `CORE_STRUCTURE.md` for detailed file mappings
2. Review the module-specific index files (`core/governance/index.ts`, etc.)
3. Look at the examples in this guide
4. Check the main `core/README.md` for architecture details

## Notes

- All original files remain in place (copied, not moved)
- The `architect` folder was not modified as per requirements
- All functionality is preserved - no deletions, only integration
- Import paths in `core` directory have been updated to use relative paths

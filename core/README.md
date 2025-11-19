# Core - Governance Platform Foundation

> **Auto-Evolution Platform | Configuration-Driven | Event-Aware | Self-Healing**

## 🎯 Platform Philosophy

This is **NOT** an interactive tool or command-line interface. This is a **fully automated governance platform** that:

- **Auto-evolves** based on configuration changes and event streams
- **Self-heals** when issues are detected
- Operates through **non-natural language interfaces** (YAML/JSON config, Git events, CI/CD signals)
- Functions as an **architect-specific foundation layer** (like Base44)

### What This Is NOT

❌ A chatbot or conversational interface  
❌ A tool waiting for user commands  
❌ An interactive dashboard requiring manual triggers  
❌ A system requiring human input to function

### What This IS

✅ A self-organizing governance engine  
✅ A configuration-injection system  
✅ An event-driven automation platform  
✅ A supply chain integrity enforcer  
✅ An architect's foundation layer

---

## 📁 Directory Structure

```
core/
├── modules/                    # Governance targets (UI, YAML, TS, Hooks)
│   └── registry/               # Module registry and configuration
│
├── governance/                 # Governance logic layer
│   ├── core/                   # 核心治理：GovernedState + Zod 验证
│   │   ├── governance.ts       # GovernedState, GovernedValidator, QualityChecker, GovernedSchema
│   │   └── types.ts            # 治理类型定义
│   ├── rules/                  # 智能规则引擎
│   │   └── rules-engine.ts     # GovernanceRulesEngine - 规则加载、合并和应用
│   ├── policy/                 # 策略智能中心
│   │   └── policy-intelligence-center.yaml
│   ├── compliance/             # 合规治理管线
│   │   ├── ComplianceScanner.tsx
│   │   └── automation/         # 合规自动化 (6个文件)
│   │       ├── adaptive-workflow.yaml
│   │       ├── auto-remediation-engine.yaml
│   │       ├── decision-engine.py
│   │       ├── intelligent-scanner.py
│   │       └── policy-intelligence-center.yaml
│   ├── dashboard/              # 治理仪表板
│   │   └── AIGovernanceDashboard.tsx
│   ├── meta/                   # 身份/所有权模型 - Metadata-driven governance
│   │   ├── governanceMeta.ts   # OwnershipInfo interface, 完整的所有权追踪系统
│   │   └── governanceMetadata.ts
│   ├── validators/             # Validation engines (identity, ownership, channel health)
│   ├── triggers/               # Event-driven triggers (auto-repair, conflict resolution)
│   ├── evolution/              # Evolution engine and version management
│   │   ├── evolutionEngine.ts
│   │   ├── versionManager.ts
│   │   └── versionDiffConfig.ts
│   ├── orchestrator/           # Orchestration (conflict detection, policy override, selection)
│   │   ├── conflictDetector.ts
│   │   ├── policyOverrideTracker.ts  # 策略覆寫追踪
│   │   ├── selectionTransformer.ts
│   │   └── automationOrchestrator.ts
│   ├── bootstrap/              # Auto-initialization system
│   ├── state/                  # State machine for governance lifecycle
│   ├── audit/                  # 审计系统 - Audit logging and compliance tracking
│   │   ├── auditLog.ts         # 审计日志
│   │   ├── auditLogger.ts
│   │   ├── auditConfig.ts
│   │   └── governanceAuditConfig.ts
│   ├── pipelines/              # Event pipelines and governance events
│   │   ├── eventAuditConfig.ts
│   │   ├── eventBus.ts
│   │   ├── evolutionEvent.ts
│   │   └── governanceEvents.ts
│   ├── governanceLayerMap.ts   # Layer definitions and hierarchy
│   └── governanceCoreMap.ts    # Core capability registry
│
├── intelligence/               # AI 智能模块 - Intelligence sensing layer
│   ├── gov-ai-validator/       # AI 验证器 - gov-ai-validator
│   │   └── generators/
│   │       └── schema-validator.ts
│   ├── gov-ai-writer/          # AI 生成器 - gov-ai-writer
│   │   └── generators/
│   │       └── react-hook.ts
│   ├── config/
│   │   └── promptSystemConfig.ts  # 提示系统配置
│   ├── intelligenceGraph.ts    # Auto-sensing governance knowledge graph
│   ├── intelligenceGenerator.ts # Intelligence generation
│   ├── semanticEngine.ts       # Semantic analysis engine
│   ├── promptTracker.ts        # 提示追踪系统 - Pattern tracking (not user prompts)
│   ├── promptSystemIntegrator.ts # 提示系统整合
│   └── validatorGenerator.ts   # Auto-generate validators from patterns
│
├── interaction/                # 交互层 - Architect interaction layer (non-user-facing)
│   ├── prompts/                # 提示系统
│   │   └── EnhancedGovernancePrompt.tsx  # 增强型治理提示
│   ├── ui/                     # Architect-facing panels (monitoring, not control)
│   │   ├── governanceDashboard.tsx
│   │   └── governancePromptPanel.tsx
│   ├── hooks/                  # React hooks for governance state observation
│   └── channels/               # Event channels (REST, WebSocket, SSE)
│
├── observability/              # Metrics and monitoring
│   ├── metricsCollector.ts     # System metrics collection
│   ├── governanceLogger.ts     # Structured logging
│   └── healthTracker.ts        # Health status tracking
│
├── supplychain/                # 供应链安全 - Supply chain integrity
│   ├── workflows/              # CI/CD 供应链工作流
│   │   ├── sbom-attest-provenance.yml    # Syft SPDX + Trivy + Cosign
│   │   ├── sbom-sign-attest.yaml         # CycloneDX + Grype + OPA/Rego
│   │   └── supply-chain-security.yml     # 完整生命周期管理
│   ├── sbomGenerator.ts        # SBOM generation
│   ├── attestationEngine.ts    # Attestation and signing
│   ├── artifactVerifier.ts     # Artifact verification
│   ├── supplyChainConfig.ts    # Supply chain configuration
│   ├── core.ts
│   ├── events.ts
│   └── config.yaml             # SBOM configuration
│
├── ci/                         # CI/CD governance workflows
│   ├── governance-auto-evolution.yml
│   ├── conflict-auto-repair.yml
│   ├── continuous-compliance.yml
│   ├── governance-event-driven.yml
│   └── supplychain-verification.yml
│
├── CORE_STRUCTURE.md           # Detailed structure documentation
├── index.ts                    # Main export file
└── README.md                   # This file
```

---

## 🌟 Integrated Governance Pipelines

### 1. 智能治理管线 (完整实现)

#### Core AI 治理 - GovernedState + Zod
Located in `core/governance/core/governance.ts`:
- **GovernedState<T>**: Type-safe state container with Zod schema enforcement
- **GovernedValidator**: Zod-based structural/compliance/performance validator
- **QualityChecker**: Quality and governance checker for generated modules
- **GovernedSchema**: Governance-enhanced wrapper around Zod schema
- **useGovernedState**: React hook wrapping GovernedState

#### AI 验证器 (gov-ai-validator)
- Located in `core/intelligence/gov-ai-validator/`
- Schema validation generator for AI-powered validation

#### AI 生成器 (gov-ai-writer)
- Located in `core/intelligence/gov-ai-writer/`
- React hook generator for AI-powered code generation

#### 智能规则引擎
- Located in `core/governance/rules/rules-engine.ts`
- **GovernanceRulesEngine**: Load, merge and apply governance rules
- Module type support: validator, writer, visual, ci, test, docs, api, state

#### 策略智能中心
- Located in `core/governance/policy/policy-intelligence-center.yaml`
- Centralized policy intelligence configuration

### 2. 合规治理管线 (完全实现)

- **ComplianceScanner**: `core/governance/compliance/ComplianceScanner.tsx`
- **AIGovernanceDashboard**: `core/governance/dashboard/AIGovernanceDashboard.tsx`
- **Compliance Automation**: `core/governance/compliance/automation/` (6 files)
  - Adaptive workflow automation
  - Auto-remediation engine
  - Decision engine (Python)
  - Intelligent scanner (Python)
  - Policy intelligence center
- **Policy Override Tracker**: `core/governance/orchestrator/policyOverrideTracker.ts`

### 3. 身份治理管线 (已实现)

- **Governance Meta**: `core/governance/meta/governanceMeta.ts`
  - **OwnershipInfo** interface
  - Complete ownership tracking system
- **Governance Metadata**: `core/governance/meta/governanceMetadata.ts`
  - Full metadata management

### 4. 选择治理管线 (AI增强)

- **AI Selection Engine**: gov-ai-validator and gov-ai-writer modules
- **Context Guidance**: Through GovernedState and AI orchestrator implementation

### 5. 所有权治理管线 (完全实现)

- **Ownership Validation**: `core/governance/validators/ownershipValidator.ts`
- **Audit System**:
  - `core/governance/audit/auditLog.ts`
  - `core/governance/audit/governanceAuditConfig.ts`

### 6. 治理提示行为验证

- **EnhancedGovernancePrompt**: `core/interaction/prompts/EnhancedGovernancePrompt.tsx`
- **Prompt Tracker**: `core/intelligence/promptTracker.ts`
- **Prompt System Integrator**: `core/intelligence/promptSystemIntegrator.ts`
- **Prompt System Config**: `core/intelligence/config/promptSystemConfig.ts`

### 7. 供应链安全 (完整生命周期)

#### SBOM Generation & Attestation

**sbom-attest-provenance.yml** (`core/supplychain/workflows/`):
- Syft generates SPDX JSON SBOM
- Trivy executes vulnerability scanning (SARIF format)
- Cosign Evidence Hash / SHA3-512 generates attestation

**sbom-sign-attest.yaml** (`core/supplychain/workflows/`):
- Multi-image SBOM generation (CycloneDX format)
- Grype vulnerability threshold High/Critical
- Cosign signing (keyless OIDC)
- Policy validation (OPA/Rego)
- Auto-remediation mechanism

**supply-chain-security.yml** (`core/supplychain/workflows/`):
- Complete lifecycle management (SPDX+CycloneDX)
- Dependency integrity checking
- Digital signature verification
- Supply chain security gates

---

## 🔄 Core Concepts

### 1. Auto-Evolution

The system monitors configuration files, Git events, and CI/CD pipelines. When changes are detected, it automatically:

- Updates module registries
- Regenerates validators
- Reconfigures policies
- Triggers self-healing

**No manual intervention required.**

### 2. Configuration Injection

All governance behavior is defined in:

- YAML/JSON configuration files
- Module manifests (`*.metadata.json`)
- Policy bundles (`policies/*.rego`)
- Registry entries (`modules/registry/*.json`)

**No command-line arguments or user inputs.**

### 3. Event-Driven Architecture

The system reacts to:

- **Git events**: Commits, merges, tags
- **CI/CD events**: Pipeline success/failure, deployment
- **WebSocket/SSE events**: Real-time governance signals
- **File system events**: Configuration file changes

**No polling or manual triggers.**

### 4. Self-Healing

When issues are detected:

1. **Conflict Detector** identifies module conflicts
2. **Governance Trigger** evaluates severity
3. **Selection Transformer** determines resolution strategy
4. **Evolution Engine** applies fixes
5. **Audit Logger** records the entire process

**Happens automatically without user involvement.**

---

## 🛠️ Governance Layers

Defined in `governance/governanceLayerMap.ts`:

| Layer | Purpose | Injection Method |
|-------|---------|------------------|
| **global** | Unified governance logic | Auto-inject |
| **tooling** | Evolution engine, audit, validators | Event-triggered |
| **closure** | Versioning, registry, templates | Post-repair inject |
| **channel** | Channel manager, event bus | Universal |
| **policy** | Policy bundles, transformations | Guidance-driven |
| **security** | SBOM, hash, attestation | CLI-driven |
| **evolution** | Evolution planning | Post-healing trigger |
| **ui** | Architect panels (monitoring) | User observation |
| **docs** | ADR, audit logs | Event-triggered |
| **sensing** | AI intelligence graph | Event-triggered |
| **identity** | Ownership verification | Validator-triggered |

---

## 📊 Governance Core Map

Defined in `governance/governanceCoreMap.ts`:

Each entry defines:
- **Ability**: What governance capability this provides
- **Modules**: Which files implement it
- **Layer**: Which governance layer it belongs to
- **Injection**: How it's activated (not "triggered by user")
- **Validators**: What validates its correctness
- **Evidence**: What proof it generates (SBOM, hash, attestation)
- **Audit**: What events it logs

---

## 🚀 Activation Flow

```
1. System Startup
   ↓
2. Bootstrap (governance/bootstrap/governanceBootstrap.ts)
   - Load configuration from YAML/JSON
   - Initialize state machine
   - Start event monitoring
   ↓
3. Event Detection
   - Git commit detected
   - CI/CD pipeline completed
   - Configuration file changed
   ↓
4. State Transition (governance/state/governanceStateMachine.ts)
   IDLE → MONITORING → ANALYZING → EVOLVING/HEALING → VALIDATING → IDLE
   ↓
5. Auto-Repair
   - Conflict detector scans
   - Issues identified
   - Selection transformer applies fix
   - Evolution engine executes
   ↓
6. Validation & Audit
   - Validators verify correctness
   - Audit logger records everything
   - Metrics collected
   ↓
7. Self-Healing Complete
   - System returns to IDLE
   - Ready for next event
```

---

## 🔐 Supply Chain Integrity

All modules must provide:

1. **SBOM** (Software Bill of Materials)
   - Generated in `supplychain/sbomGenerator.ts`
   - Stored in CycloneDX/SPDX format
   
2. **Hash Verification**
   - Blake3 + SHA3 dual hashing
   - Stored in `deployment/k8s-l1-constitutional-baseline/hash.lock.yaml`
   
3. **Attestation**
   - In-toto attestation
   - Signed with private key
   - Stored in `artifacts/reports/attestation.intoto.json`

**All automated. No manual signing or verification.**

---

## 📈 Observability

### Metrics
- Evolution success rate
- Conflict resolution time
- Validation pass/fail rates
- State transition frequency

### Logs
- Structured JSON logs
- Auto-indexed by severity
- Audit trail for compliance

### Health Tracking
- Module health scores
- Channel connectivity
- Validator status

**All collected automatically and exposed for architect observation.**

---

## 🧬 Intelligence Layer

The intelligence graph auto-detects:

- **Patterns**: Frequently co-occurring modules
- **Anomalies**: Isolated or circular dependencies
- **Trends**: Evolution frequency over time
- **Correlations**: Event relationships

This is **not AI in the conversational sense**. It's pattern recognition and graph analysis for governance optimization.

---

## 👨‍💼 Architect Interface

Architects can:

1. **Observe** governance state via read-only dashboards
2. **Configure** policies via YAML/JSON files
3. **Review** audit logs and decision records (ADRs)
4. **Monitor** metrics and health scores

Architects **cannot**:

❌ "Tell" the system what to do  
❌ Override auto-healing mid-process  
❌ Manually trigger evolution  
❌ Inject commands via chat

**The system is autonomous. Architects set the rules, then observe.**

---

## 📝 Key Files

| File | Purpose |
|------|---------|
| `governance/governanceCoreMap.ts` | Master registry of governance capabilities |
| `governance/governanceLayerMap.ts` | Governance layer hierarchy |
| `governance/bootstrap/governanceBootstrap.ts` | Auto-initialization system |
| `governance/state/governanceStateMachine.ts` | State management |
| `governance/evolution/evolutionEngine.ts` | Auto-evolution engine |
| `governance/triggers/governanceTrigger.ts` | Event-driven trigger system |
| `intelligence/intelligenceGraph.ts` | Knowledge graph and pattern detection |
| `supplychain/sbomGenerator.ts` | SBOM generation |
| `supplychain/attestationEngine.ts` | Signing and attestation |

---

## 🔄 Example: Auto-Repair Flow

```yaml
# Event: Developer commits code with governance issue
git commit -m "Add new module"
  ↓
# CI/CD: GitHub Actions workflow triggers
.github/workflows/governance-auto-evolution.yml
  ↓
# Detection: Conflict detector scans
core/governance/orchestrator/conflictDetector.ts
  ↓
# Analysis: Governance trigger evaluates
core/governance/triggers/governanceTrigger.ts
  ↓
# State: Transition to HEALING
core/governance/state/governanceStateMachine.ts
  ↓
# Repair: Selection transformer applies fix
core/governance/orchestrator/selectionTransformer.ts
  ↓
# Validation: Identity and ownership validators check
core/governance/validators/identityValidator.ts
core/governance/validators/ownershipValidator.ts
  ↓
# Audit: Everything logged
core/governance/audit/auditLogger.ts
  ↓
# Complete: System returns to IDLE
```

**Zero human intervention. Fully automated.**

---

## 🎓 Design Principles

1. **Configuration Over Convention**: Everything is configurable
2. **Events Over Commands**: React to events, not instructions
3. **Auto-Healing Over Manual Fixes**: System repairs itself
4. **Evidence Over Trust**: All changes generate proof (SBOM, hash, attestation)
5. **Observation Over Control**: Architects observe, system acts

---

## 🛠️ Developer Scripts

The core platform includes automated scripts for development workflow management. These scripts support the **event-driven development cycle** - they monitor code changes and auto-trigger validation, not wait for manual commands.

### Build Scripts

**Auto-Evolution Build** - Compiles TypeScript to JavaScript with type definitions:
```bash
npm run build:core          # One-time compilation
npm run build:watch         # Continuous auto-compilation on file changes
```

The build system operates in **configuration-injection mode**: when TypeScript files change, compilation automatically triggers. No manual rebuild commands needed.

### Test Scripts

**Auto-Validation Tests** - Executes governance validation tests:
```bash
npm run test:core           # Run tests once
npm run test:core:watch     # Continuous test execution on changes
npm run test:core:coverage  # Generate coverage reports
```

**Test Philosophy**: Tests validate governance rules compliance, not user interactions. They ensure:
- ✅ Configuration schemas are valid
- ✅ Event pipelines function correctly  
- ✅ Auto-healing mechanisms work
- ✅ Supply chain integrity maintained

Currently: **93 tests passing** across governance layers.

### Lint Scripts

**Code Quality Validation** - Auto-detects code quality issues:
```bash
npm run lint                # Check all code quality rules
npm run lint:fix            # Auto-fix fixable issues
npm run lint:core           # Check only core/ directory
```

**Linting Philosophy**: ESLint rules enforce governance patterns, not style preferences. They ensure:
- Event-driven patterns are followed
- Configuration-first approach maintained
- Non-interactive interfaces preserved

### Format Scripts

**Code Formatting** - Ensures consistent code structure:
```bash
npm run format              # Auto-format all files
npm run format:check        # Check formatting without changes
npm run format:core         # Format only core/ directory
```

**Formatting Philosophy**: Prettier ensures code readability for pattern recognition and auto-evolution, not human preferences.

### Type-Check Scripts

**TypeScript Validation** - Validates type safety:
```bash
npm run type-check          # Check entire project
npm run type-check:core     # Check only core/ directory
```

**Type-Check Philosophy**: TypeScript ensures compile-time governance contract enforcement, preventing runtime governance violations.

### Validation Workflow

**Complete Validation Pipeline** - Run all checks:
```bash
npm run validate            # Full project validation
npm run validate:core       # Core-only validation
```

This runs: type-check → lint → test in sequence, mimicking the CI/CD auto-validation pipeline.

---

## 📚 Further Reading

- `docs/adr/` - Architecture Decision Records
- `governance/governanceCoreMap.ts` - Complete capability map
- `ci/governance-auto-evolution.yml` - Auto-evolution workflow
- `supplychain/` - Supply chain integrity implementation

---

**This is not a tool. This is a foundation.**

**It doesn't wait for commands. It reacts to reality.**

**It's Base44 for governance.**

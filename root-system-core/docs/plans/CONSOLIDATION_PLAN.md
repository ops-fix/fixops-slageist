# Project Structure Consolidation Plan

## Proper Location Allocation and Management Attributes

### 1. Core Application (root-system-core/)

**Management Attribute**: Primary application code, libraries, and modules
**Location**: `root-system-core/`

**Consolidate INTO root-system-core/:**

- `architect/` → `root-system-core/architect/` - Evolution system and marketplace apps
- `app/` → `root-system-core/app/` - Frontend application
- `src/` → `archive/src-legacy/` - Legacy code (deprecated, keep for reference)
- `regulatory-agency-proxy/` → `root-system-core/regulatory-proxy/` - Proxy implementation

**Already in root-system-core/:**

- `root-system-core/governance/` - Governance engine
- `root-system-core/intelligence/` - AI intelligence modules
- `root-system-core/interaction/` - User interaction layer
- `root-system-core/modules/` - Core modules
- `root-system-core/observability/` - Observability within core
- `root-system-core/supplychain/` - Supply chain security within core

---

### 2. Infrastructure & Deployment (infrastructure/)

**Management Attribute**: Infrastructure as Code, deployment configs, K8s resources
**Location**: `infrastructure/`

**Consolidate INTO infrastructure/:**

- `deployment/` → `infrastructure/deployment/` - Deployment configs
- `infra/` → MERGE with `infrastructure/` - Duplicate, merge
- `ci/` → `infrastructure/ci/` - CI configurations
- `ci-cd/` → MERGE into `infrastructure/ci/` - Duplicate
- `argocd-hooks/` → `infrastructure/gitops/argocd/` - ArgoCD hooks
- `gitops/` → `infrastructure/gitops/` - GitOps configs
- `kyverno/` → `infrastructure/policies/kyverno/` - Policy engine configs
- `gatekeeper/` → `infrastructure/policies/gatekeeper/` - Policy engine configs
- `platform/` → `infrastructure/platform/` - Platform configs
- `manifests/` → `infrastructure/manifests/` - K8s manifests
- `namespaces/` → `infrastructure/namespaces/` - Namespace definitions

---

### 3. Governance & Compliance (governance/)

**Management Attribute**: Governance policies, compliance rules, security configs
**Location**: `governance/`

**Consolidate INTO governance/:**

- `policies/` → `governance/policies/` - Policy definitions
- `compliance/` → `governance/compliance/` - Compliance rules
- `security/` → `governance/security/` - Security policies
- `platform-governance/` → MERGE with `governance/` - Duplicate
- `governance-artifacts/` → `governance/artifacts/` - Generated artifacts

**Keep separate but related:**

- `observability/` → `infrastructure/observability/` - Monitoring infrastructure
- `monitoring/` → MERGE into `infrastructure/observability/` - Duplicate

---

### 4. Supply Chain Security (supplychain/)

**Management Attribute**: SBOM, attestation, provenance, dependency security
**Location**: `supplychain/`

**Already exists**, keep as top-level for security visibility

---

### 5. Configuration (config/)

**Management Attribute**: Application and system configuration files
**Location**: `config/`

**Consolidate INTO config/:**

- `automation-config/` → `config/automation/` - Automation configurations
- `templates/` → `config/templates/` - Configuration templates

---

### 6. Documentation (docs/)

**Management Attribute**: All project documentation
**Location**: `docs/`

**Consolidate INTO docs/:**

- All `*.md` files in root → `docs/architecture/`, `docs/implementation/`, `docs/guides/`, `docs/reports/`, `docs/knowledge-base/`
- `skills/` → `docs/skills/` - Skills documentation

**Structure:**

```
docs/
├── architecture/        # ARCHITECTURE*.md
├── implementation/      # IMPLEMENTATION*.md, MARKETPLACE*.md
├── guides/             # CONTRIBUTING.md, SECURITY.md, deployment guides
├── reports/            # PR reports, cleanup summaries, project health
├── knowledge-base/     # KB*.md, MAIN_KB.md
└── skills/             # Skills documentation
```

---

### 7. Tools & Scripts (tools/)

**Management Attribute**: Development tools, build scripts, utilities
**Location**: `tools/`

**Consolidate INTO tools/:**

- `scripts/` → `tools/scripts/` - Build and utility scripts
- `tools/` - Already exists, keep

---

### 8. Tests (tests/)

**Management Attribute**: Test suites and test infrastructure
**Location**: `tests/`

**Keep as-is**, top-level for visibility

---

### 9. Data & Artifacts (data/)

**Management Attribute**: Application data, generated artifacts, temporary files
**Location**: `data/`

**Consolidate INTO data/:**

- `artifacts/` → `data/artifacts/` - Build artifacts
- `output/` → `data/output/` - Generated output
- `automation-data/` → `data/automation/` - Automation data
- `examples/` → `data/examples/` - Example data
- `metadata/` → `data/metadata/` - Metadata files

---

### 10. Secrets & Registry (secrets/, registry/)

**Management Attribute**: Secrets management and registry data
**Location**: Keep separate for security

**Keep as-is:**

- `secrets/` - Secrets (should be .gitignored)
- `registry/` - Registry data

---

### 11. Specialized Systems (ai-ml/, intelligent-automation/)

**Management Attribute**: Specialized AI/ML and automation systems
**Decision**: Evaluate if these are active or should be archived

**Options:**

- If active: Move to `root-system-core/ai-ml/` and `root-system-core/automation/`
- If experimental: Move to `experiments/ai-ml/` and `experiments/automation/`
- If deprecated: Move to `archive/`

---

### 12. Archive (archive/)

**Management Attribute**: Deprecated code, old implementations, reference material
**Location**: `archive/`

**Move INTO archive/:**

- `src/` → `archive/src-legacy/` - Old source code
- `deaxiomized-workflows/` → `archive/deaxiomized-workflows/` - Old workflow system
- Any other deprecated directories

---

### 13. Build Artifacts (should be .gitignored)

**Management Attribute**: Generated build output - NEVER commit
**Action**: Add to .gitignore

- `dist/`
- `build/`
- `node_modules/`
- `*.tsbuildinfo`
- `.next/`

---

## Final Structure

```
regulatory-agency-proxy/
├── .github/                 # GitHub configs (workflows, etc.)
├── root-system-core/                    # ⭐ Core application code
│   ├── architect/          # Evolution system
│   ├── app/                # Frontend app
│   ├── governance/         # Governance engine
│   ├── intelligence/       # AI modules
│   ├── regulatory-proxy/   # Proxy implementation
│   └── ...
├── infrastructure/          # ⭐ Infrastructure & deployment
│   ├── ci/                 # CI configs
│   ├── deployment/         # Deployment configs
│   ├── gitops/             # GitOps & ArgoCD
│   ├── policies/           # Kyverno, Gatekeeper
│   ├── platform/           # Platform configs
│   ├── manifests/          # K8s manifests
│   └── observability/      # Monitoring
├── governance/              # ⭐ Governance & compliance
│   ├── policies/           # Policy definitions
│   ├── compliance/         # Compliance rules
│   ├── security/           # Security policies
│   └── artifacts/          # Generated artifacts
├── supplychain/             # ⭐ Supply chain security
├── config/                  # Configuration files
│   ├── automation/         # Automation configs
│   └── templates/          # Config templates
├── docs/                    # ⭐ Documentation
│   ├── architecture/       # Architecture docs
│   ├── implementation/     # Implementation docs
│   ├── guides/             # User guides
│   ├── reports/            # Reports
│   └── knowledge-base/     # KB docs
├── tools/                   # Build scripts & utilities
│   └── scripts/            # Build scripts
├── tests/                   # Test suites
├── data/                    # Data & artifacts
│   ├── artifacts/          # Build artifacts
│   ├── output/             # Generated output
│   └── examples/           # Example data
├── secrets/                 # Secrets (gitignored)
├── registry/                # Registry data
├── archive/                 # ⭐ Deprecated code
│   ├── src-legacy/         # Old src/
│   └── ...
├── package.json             # Root package.json
├── tsconfig.json            # Root TypeScript config
└── README.md                # Main README
```

## Management Attributes Summary

| Directory           | Attribute     | Purpose                     | Git Tracking       |
| ------------------- | ------------- | --------------------------- | ------------------ |
| `root-system-core/` | Primary Code  | Application source code     | ✅ Yes             |
| `infrastructure/`   | IaC           | Infrastructure & deployment | ✅ Yes             |
| `governance/`       | Policy        | Governance & compliance     | ✅ Yes             |
| `supplychain/`      | Security      | Supply chain security       | ✅ Yes             |
| `config/`           | Configuration | Config files                | ✅ Yes             |
| `docs/`             | Documentation | All documentation           | ✅ Yes             |
| `tools/`            | Utilities     | Scripts & tools             | ✅ Yes             |
| `tests/`            | Quality       | Test suites                 | ✅ Yes             |
| `data/`             | Runtime Data  | Generated data              | ⚠️ Selective       |
| `secrets/`          | Sensitive     | Secret data                 | ❌ No (gitignore)  |
| `registry/`         | Registry      | Registry data               | ⚠️ Selective       |
| `archive/`          | Historical    | Deprecated code             | ✅ Yes (reference) |
| `dist/`, `build/`   | Build Output  | Generated artifacts         | ❌ No (gitignore)  |

## Implementation Priority

1. **Phase 1**: Fix immediate CI issues
   - Update .gitignore
   - Fix TypeScript config
   - Add missing dependencies

2. **Phase 2**: Core consolidation
   - Move architect/ → root-system-core/architect/
   - Move app/ → root-system-core/app/
   - Archive src/ → archive/src-legacy/

3. **Phase 3**: Documentation organization
   - Move all MD files to docs/
   - Organize into proper subdirectories

4. **Phase 4**: Infrastructure consolidation
   - Merge duplicate directories
   - Organize K8s configs

5. **Phase 5**: Final cleanup
   - Remove empty directories
   - Update import paths
   - Verify all CI passes

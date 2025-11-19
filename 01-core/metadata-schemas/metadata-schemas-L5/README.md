# core.metadata-schemas@L5

## Overview

**Domain**: 01-core  
**Module**: metadata-schemas  
**Layer**: L5  
**Stability**: alpha  
**Risk Level**: very-high

Enterprise compliance, strict governance, DR strategy

## Directory Structure

```
metadata-schemas-L5/
├── src/              # Source code and executable logic
├── contracts/        # API/Event/Data model contracts
├── manifests/        # Kubernetes/Helm/Kustomize manifests
└── tests/            # Test suites
    ├── unit/         # Unit tests
    ├── integration/  # Integration tests (L2+)
    ├── e2e/          # End-to-end tests (L3+)
    └── resilience/   # Chaos/fault-injection tests (L4+)
```

## Required Checks

- All L4 checks
- provenance-verify
- dr-strategy

## Features

- DR drills
- Multi-region/multi-tenant
- Change freeze compliance
- Audit evidence
- Strict mode testing (no skips)

## Standards and Rules

### src/

- Maintain consistent language formatting (Python: black, Go: fmt, TS: eslint/prettier)
- NO contracts or K8s manifests in src/

### contracts/

- **Naming**: `<domain>.<module>.<artifact>.<version>.(openapi|asyncapi|schema|proto).yaml|json`
- **Required**: Version field and CHANGELOG
- **Validation**: Schema must pass schema-validate (JSON Schema draft-2020-12 or OpenAPI v3.1)

### manifests/

- Support kustomize OR helm (choose one, or separate into subdirs)
- Must pass kubeconform/kubeval validation
- Must pass `kubectl --dry-run=server` test
- **Strict mode**: No unknown fields allowed

### tests/

- **Naming**: `test_<area>_<case>.spec.(py|ts|go|sh)`
- **Output**: Machine-readable reports (JUnit XML, JSON)
- **Coverage**: CI archival required

## Security

- **Primary Hash**: SHA3-512
- **Secondary Hash**: BLAKE3 (fast comparison)
- **RBAC**: Minimal permissions only
- **K8s Version**: 1.30
- **PodSecurity**: Standard enforcement

## Getting Started

1. Implement source code in `src/`
2. Define contracts in `contracts/` with proper versioning
3. Create deployment manifests in `manifests/`
4. Write comprehensive tests in `tests/`
5. Run layer-specific validation: `make validate-l5`

## CI/CD Integration

Changes to this layer trigger:

- Schema validation (contracts/)
- Manifest validation (kubeconform + dry-run)
- Test execution (appropriate level)
- Security scanning (L4+)
- Supply chain evidence generation (L4+)

## Implementation Assessment / 實施評估

### Completeness Status / 完成度狀態

#### ✅ Completed / 已完成

**Infrastructure & Configuration / 基礎設施與配置**

- ✅ Directory structure established / 目錄結構已建立
- ✅ 1 source file(s) / 1 個源文件
- ✅ 9 test file(s) / 9 個測試文件
- ✅ 4 manifest file(s) / 4 個清單文件
- ✅ 3 contract file(s) / 3 個契約文件
- ✅ Module metadata configured / 模塊元數據已配置

#### ⚠️ Partially Implemented / 部分實現

**Core Implementation / 核心實現**

- ⚠️ Source code skeleton exists but needs L5 features / 源代碼框架存在但需要 L5 功能
- ⚠️ Test structure present but needs L5 test content / 測試結構存在但需要 L5 測試內容
- ⚠️ Building on lower tier foundation / 基於較低層級基礎構建

**L5-Specific Features Needed / L5 特定功能需求**

- ⚠️ Provenance verification / Provenance verification
- ⚠️ DR drills / DR drills
- ⚠️ Multi-region deployment / Multi-region deployment
- ⚠️ Audit evidence / Audit evidence

#### ❌ Not Started / 未開始

**Advanced L5 Features / 進階 L5 功能**

- ❌ Complete implementation of L5-specific features / L5 特定功能的完整實現
- ❌ Comprehensive test scenarios for L5 / L5 的全面測試場景
- ❌ Production-ready configurations / 生產就緒配置
- ❌ L5-specific documentation / L5 特定文檔

### Architecture Assessment / 架構評估

**Current State / 當前狀態**

- Scaffolding phase for L5 tier / L5 層級的腳手架階段
- Structure ready for L5 features / 結構準備就緒以實現 L5 功能
- Test framework includes L5-appropriate tests / 測試框架包括 L5 適當的測試
- Ready for L5 feature development / 準備進行 L5 功能開發

**Gap Analysis / 差距分析**

- Need to implement lower tier features first / 需要先實施較低層級功能
- Requires L5-specific capabilities / 需要 L5 特定能力
- Missing L5 validation and testing / 缺少 L5 驗證和測試
- Need comprehensive L5 documentation / 需要全面 L5 文檔

**Recommended Implementation Priority / 推薦實施優先級**

1. Complete all lower tier features / 完成所有較低層級功能
2. Implement L5-specific core features / 實施 L5 特定核心功能
3. Add L5-level test scenarios / 添加 L5 級別測試場景
4. Configure L5 deployment requirements / 配置 L5 部署要求
5. Create L5-specific documentation / 創建 L5 特定文檔
6. Validate L5 compliance / 驗證 L5 合規性

### Quality Metrics / 質量指標

| Metric / 指標            | Status / 狀態 | Target / 目標 | Gap / 差距             |
| ------------------------ | ------------- | ------------- | ---------------------- |
| Source Files / 源文件    | 1             | 14-18         | Need L5 implementation |
| Test Files / 測試文件    | 9             | 19+           | Need test scenarios    |
| Test Coverage / 測試覆蓋 | Unknown       | 90%+          | Need implementation    |
| L5 Features / L5 功能    | 0%            | 100%          | Not implemented        |

### Production Readiness Score / 生產就緒評分

**L5 Tier Readiness**: ⭐⭐☆☆☆ (2/5)

- Structure: ✅ Complete / 完整
- Implementation: ❌ Scaffolding only / 僅腳手架
- Testing: ⚠️ Framework ready / 框架就緒
- L5 Features: ❌ Not implemented / 未實現

**Overall Assessment / 整體評估**: 🔨 Pre-Implementation / 實施前

- Ready for L5 feature development / 準備進行 L5 功能開發
- Requires implementation of lower tier features / 需要實施較低層級功能
- Focus on L5 capabilities / 專注於 L5 能力

**Risk Level / 風險級別**: 🔴 Very-High / very-high

- Appropriate for alpha/beta stability / 適合 alpha/beta 穩定性
- Not recommended for production / 不建議用於生產

## References

- [Main Documentation](../../README.md)
- [Module Configuration](../module.yaml)
- [CI/CD Workflows](/.github/workflows/)

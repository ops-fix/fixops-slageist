# core.metadata-schemas@L4

## Overview

**Domain**: 01-core  
**Module**: metadata-schemas  
**Layer**: L4  
**Stability**: alpha  
**Risk Level**: high

Production-grade, HA/self-healing, supply chain evidence

## Directory Structure

```
metadata-schemas-L4/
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

- All L3 checks
- security-scan
- sbom-attest
- chaos

## Features

- Security scanning (SAST/SCA)
- SBOM generation (CycloneDX/SPDX)
- Attestation/Provenance
- Chaos testing
- High availability configurations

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
5. Run layer-specific validation: `make validate-l4`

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

- ⚠️ Source code skeleton exists but needs L4 features / 源代碼框架存在但需要 L4 功能
- ⚠️ Test structure present but needs L4 test content / 測試結構存在但需要 L4 測試內容
- ⚠️ Building on lower tier foundation / 基於較低層級基礎構建

**L4-Specific Features Needed / L4 特定功能需求**

- ⚠️ Security scanning / Security scanning
- ⚠️ SBOM generation / SBOM generation
- ⚠️ Chaos testing / Chaos testing
- ⚠️ High availability / High availability

#### ❌ Not Started / 未開始

**Advanced L4 Features / 進階 L4 功能**

- ❌ Complete implementation of L4-specific features / L4 特定功能的完整實現
- ❌ Comprehensive test scenarios for L4 / L4 的全面測試場景
- ❌ Production-ready configurations / 生產就緒配置
- ❌ L4-specific documentation / L4 特定文檔

### Architecture Assessment / 架構評估

**Current State / 當前狀態**

- Scaffolding phase for L4 tier / L4 層級的腳手架階段
- Structure ready for L4 features / 結構準備就緒以實現 L4 功能
- Test framework includes L4-appropriate tests / 測試框架包括 L4 適當的測試
- Ready for L4 feature development / 準備進行 L4 功能開發

**Gap Analysis / 差距分析**

- Need to implement lower tier features first / 需要先實施較低層級功能
- Requires L4-specific capabilities / 需要 L4 特定能力
- Missing L4 validation and testing / 缺少 L4 驗證和測試
- Need comprehensive L4 documentation / 需要全面 L4 文檔

**Recommended Implementation Priority / 推薦實施優先級**

1. Complete all lower tier features / 完成所有較低層級功能
2. Implement L4-specific core features / 實施 L4 特定核心功能
3. Add L4-level test scenarios / 添加 L4 級別測試場景
4. Configure L4 deployment requirements / 配置 L4 部署要求
5. Create L4-specific documentation / 創建 L4 特定文檔
6. Validate L4 compliance / 驗證 L4 合規性

### Quality Metrics / 質量指標

| Metric / 指標            | Status / 狀態 | Target / 目標 | Gap / 差距             |
| ------------------------ | ------------- | ------------- | ---------------------- |
| Source Files / 源文件    | 1             | 12-16         | Need L4 implementation |
| Test Files / 測試文件    | 9             | 16+           | Need test scenarios    |
| Test Coverage / 測試覆蓋 | Unknown       | 87%+          | Need implementation    |
| L4 Features / L4 功能    | 0%            | 100%          | Not implemented        |

### Production Readiness Score / 生產就緒評分

**L4 Tier Readiness**: ⭐⭐☆☆☆ (2/5)

- Structure: ✅ Complete / 完整
- Implementation: ❌ Scaffolding only / 僅腳手架
- Testing: ⚠️ Framework ready / 框架就緒
- L4 Features: ❌ Not implemented / 未實現

**Overall Assessment / 整體評估**: 🔨 Pre-Implementation / 實施前

- Ready for L4 feature development / 準備進行 L4 功能開發
- Requires implementation of lower tier features / 需要實施較低層級功能
- Focus on L4 capabilities / 專注於 L4 能力

**Risk Level / 風險級別**: 🔴 High / high

- Appropriate for alpha/beta stability / 適合 alpha/beta 穩定性
- Not recommended for production / 不建議用於生產

## References

- [Main Documentation](../../README.md)
- [Module Configuration](../module.yaml)
- [CI/CD Workflows](/.github/workflows/)

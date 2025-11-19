# core.contracts@L4

## Overview

**Domain**: 01-core  
**Module**: contracts  
**Layer**: L4  
**Stability**: alpha  
**Risk Level**: high

Production-grade, HA/self-healing, supply chain evidence

## Directory Structure

```
contracts-L4/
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
- ✅ 5 source files / 5 個源文件
- ✅ 9 test files including resilience / 9 個測試文件包括韌性測試
- ✅ 5 manifest files / 5 個清單文件
- ✅ 3 contract files / 3 個契約文件
- ✅ Resilience test framework present / 韌性測試框架存在

#### ⚠️ Partially Implemented / 部分實現

**Core Implementation / 核心實現**

- ⚠️ 5 source files (same as L3) / 5 個源文件（與 L3 相同）
- ⚠️ Resilience test structure ready / 韌性測試結構就緒
- ⚠️ Test scenarios need implementation / 測試場景需要實現

**L4-Specific Features Needed / L4 特定功能需求**

- ⚠️ Security scanning integration / 安全掃描集成
- ⚠️ SBOM generation pipeline / SBOM 生成流水線
- ⚠️ Chaos testing scenarios / 混沌測試場景
- ⚠️ High availability configs / 高可用性配置
- ⚠️ Attestation workflow / 證明工作流

#### ❌ Not Fully Implemented / 未完全實現

**Advanced L4 Features / 進階 L4 功能**

- ❌ SAST/SCA security scanning / SAST/SCA 安全掃描
- ❌ SBOM (CycloneDX/SPDX) generation / SBOM 生成
- ❌ Attestation and signing / 證明和簽名
- ❌ Complete chaos testing suite / 完整混沌測試套件
- ❌ Supply chain security evidence / 供應鏈安全證據
- ❌ HA deployment with PDB / 帶 PDB 的 HA 部署
- ❌ Self-healing automation / 自我修復自動化

### Architecture Assessment / 架構評估

**Current State / 當前狀態**

- Building on L3 foundation / 基於 L3 基礎構建
- 5 source files (no growth from L3) / 5 個源文件（與 L3 無增長）
- 9 test files (resilience testing ready) / 9 個測試文件（韌性測試就緒）
- 5 manifests (one more than L3) / 5 個清單（比 L3 多一個）
- Ready for production-grade features / 準備實現生產級功能

**Progress Analysis / 進展分析**

- Source files: 5 (no change from L3) ⚠️ / 源文件無變化
- Test files: 9 (added resilience) ✅ / 測試文件增加韌性測試
- Manifests: 5 vs L3's 4 ✅ / 清單數量增加

**Gap Analysis / 差距分析**

- Need to complete L3 features first / 需要先完成 L3 功能
- Requires security scanning pipeline / 需要安全掃描流水線
- Missing SBOM generation workflow / 缺少 SBOM 生成工作流
- Need chaos engineering tests / 需要混沌工程測試
- HA configuration incomplete / HA 配置不完整
- Self-healing not implemented / 自我修復未實現
- Supply chain evidence not generated / 供應鏈證據未生成

**Recommended Implementation Priority / 推薦實施優先級**

1. Complete L3 E2E and policy features / 完成 L3 E2E 和策略功能
2. Integrate security scanning (Semgrep, SCA) / 集成安全掃描
3. Implement SBOM generation / 實施 SBOM 生成
4. Add chaos testing scenarios / 添加混沌測試場景
5. Configure HA deployment with PDB / 配置帶 PDB 的 HA 部署
6. Set up attestation workflow / 設置證明工作流
7. Implement self-healing policies / 實施自我修復策略

### Quality Metrics / 質量指標

| Metric / 指標             | Status / 狀態 | Target / 目標 | Gap / 差距        |
| ------------------------- | ------------- | ------------- | ----------------- |
| Source Files / 源文件     | 5             | 12-15         | Need L4 features  |
| Test Files / 測試文件     | 9             | 20+           | Need test content |
| Security Scans / 安全掃描 | 0             | Continuous    | Not integrated    |
| SBOM / SBOM               | 0             | Every build   | Not implemented   |
| Chaos Tests / 混沌測試    | 0             | 10+           | Not started       |
| Test Coverage / 測試覆蓋  | Unknown       | 90%+          | Need verification |
| HA Score / HA 評分        | 0%            | 100%          | Not configured    |

### Production Readiness Score / 生產就緒評分

**L4 Tier Readiness**: ⭐⭐☆☆☆ (2/5)

- Structure: ✅ Complete / 完整
- Implementation: ⚠️ Same as L3 / 與 L3 相同
- Testing: ⚠️ Framework ready / 框架就緒
- Security: ❌ Not integrated / 未集成
- SBOM: ❌ Not implemented / 未實現
- Chaos Testing: ❌ Not started / 未開始
- HA: ❌ Not configured / 未配置

**Overall Assessment / 整體評估**: 🔨 Early Production Phase / 早期生產階段

- Same source files as L3 (⚠️ concern) / 與 L3 相同的源文件（需關注）
- Resilience framework added / 添加了韌性框架
- Need significant L4 feature work / 需要大量 L4 功能工作
- Security and SBOM critical gaps / 安全和 SBOM 關鍵缺口

**Production Deployment Readiness / 生產部署就緒**: ⭐☆☆☆☆ (1/5)

- Not ready for production / 尚未準備好生產
- Missing critical security features / 缺少關鍵安全功能
- Need SBOM and attestation / 需要 SBOM 和證明
- HA not configured / HA 未配置

**Security Posture / 安全態勢**: ⚠️ Not Established / 未建立

- Security scanning not integrated / 安全掃描未集成
- SBOM generation missing / SBOM 生成缺失
- Supply chain evidence not collected / 供應鏈證據未收集

## References

- [Main Documentation](../../README.md)
- [Module Configuration](../module.yaml)
- [CI/CD Workflows](/.github/workflows/)

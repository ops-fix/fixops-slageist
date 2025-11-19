# GitHub Actions 工作流程

## 當前活躍的工作流程（已優化✨）

**優化成果：從 21 個工作流程減少到 9 個！**

### 核心 CI/CD 流程

1. **ci-pipeline.yml** - 核心 CI 管道
   - 代碼質量檢查
   - 單元測試和覆蓋率
   - 構建驗證

2. **deployment.yml** - 部署流程
   - 自動化部署
   - 配置驗證

### 治理和安全

3. **governance.yml** - 治理自動化
   - 治理策略執行
   - 模組衝突檢測

4. **security-scan.yml** - 安全掃描
   - SAST 分析
   - 依賴漏洞掃描

5. **supply-chain-security.yml** - 供應鏈安全
   - SBOM 生成和簽名

### 自動化工具

6. **auto-kb-updater.yml** - 知識庫更新
7. **auto-merge-conflict-resolver.yml** - 衝突解決
8. **auto-pr-governance.yml** - PR 治理
9. **auto-workflow-health-monitor.yml** - 健康監控

## 已移除的重複工作流程

以下 12 個工作流程因功能重複已移除：
- ci-stage3-pipeline.yml
- naming-governance-ci.yml
- yaml-deep-validation.yml
- ai-governance-events.yml
- matrix-governance.yaml
- continuous-compliance.yaml
- compliance-check.yml
- sbom-attest-provenance.yml
- drift-and-rollback.yml
- drift-detection.yml
- workflow-monitor-and-repair.yml
- sbom-sign-attest.yaml

## 優化效果

- ✅ 減少 57% 的工作流程文件
- ✅ 消除功能重複和衝突
- ✅ 降低 CI/CD 資源消耗
- ✅ 提高可維護性

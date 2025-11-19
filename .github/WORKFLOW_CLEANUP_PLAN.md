# GitHub Actions 工作流程清理計劃

## 現狀分析

目前有 **21 個工作流程文件**，存在以下問題：

- 功能重複（例如：3 個 SBOM 相關工作流程）
- 命名不一致（中英文混用）
- 觸發條件衝突
- 缺乏組織結構

## 清理策略

### 保留並整合的核心工作流程

1. **ci-pipeline.yml** (核心 CI)
   - 合併 naming-governance-ci.yml
   - 合併 yaml-deep-validation.yml
   - 保持代碼質量檢查

2. **governance.yml** (治理自動化)
   - 合併 ai-governance-events.yml
   - 合併 ci-stage3-pipeline.yml
   - 合併 matrix-governance.yaml
   - 整合所有治理檢查

3. **compliance.yml** (合規檢查 - 新建)
   - 合併 compliance-check.yml
   - 合併 continuous-compliance.yaml
   - 統一合規檢查流程

4. **security.yml** (安全掃描 - 新建)
   - 合併 security-scan.yml
   - 合併 supply-chain-security.yml
   - 合併 sbom-attest-provenance.yml
   - 合併 sbom-sign-attest.yaml
   - 統一安全和供應鏈檢查

5. **deployment.yml** (部署)
   - 保持現有功能
   - 添加 drift detection 功能
   - 合併 drift-and-rollback.yml
   - 合併 drift-detection.yml

6. **automation.yml** (自動化工具 - 新建)
   - 合併 auto-kb-updater.yml
   - 合併 auto-merge-conflict-resolver.yml
   - 合併 auto-pr-governance.yml
   - 合併 auto-workflow-health-monitor.yml
   - 合併 workflow-monitor-and-repair.yml

### 刪除的工作流程

所有被合併的舊工作流程將移動到 `.github/workflows-backup/`

## 新的工作流程結構

```
.github/workflows/
├── ci-pipeline.yml           # 核心 CI（代碼質量、測試、Lint）
├── governance.yml            # 治理自動化（事件、策略、檢查）
├── compliance.yml            # 合規檢查（持續合規、審計）
├── security.yml              # 安全掃描（SAST、供應鏈、SBOM）
├── deployment.yml            # 部署（配置漂移檢測、回滾）
└── automation.yml            # 自動化工具（KB 更新、衝突解決）
```

## 實施步驟

1. ✅ 創建工作流程備份
2. 🔄 創建新的整合工作流程
3. ⏳ 測試新工作流程
4. ⏳ 移除舊工作流程
5. ⏳ 更新文檔

## 預期效果

- 從 21 個工作流程減少到 6 個
- 減少觸發衝突和資源浪費
- 提高可維護性
- 統一命名和結構

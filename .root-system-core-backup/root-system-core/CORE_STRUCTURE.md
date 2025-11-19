# Core Directory Structure

> **全自動化治理平台 | 事件驅動 | 配置注入 | 自我演化 | 自我修復**

這是一個**自動運行的治理基座**，不是工具或應用程式。

- 所有行為來自**治理規則、配置檔、事件流**
- 不需要人類指令或觸發
- 系統自動感知變更並演化
- 架構者專屬的基礎設施層

## ⚠️ 重要：這不是「被使用」的系統

這個系統：

- ❌ 不需要「調用」或「執行」
- ❌ 不等待人類輸入或指令
- ❌ 不是互動式工具或 CLI
- ✅ **自動運行**當配置變更時
- ✅ **自動演化**當事件發生時
- ✅ **自動修復**當問題檢測到時

所有行為源自：YAML/JSON 配置 → Git 事件 → CI/CD 信號 → WebSocket/SSE 流

## Directory Layout

```
root-system-core/
├── governance/           # 治理核心模块
│   ├── core/            # GovernedState + Zod 验证
│   │   ├── governance.ts      # 核心治理类：GovernedState, GovernedValidator, QualityChecker
│   │   └── types.ts           # 治理类型定义
│   ├── rules/           # 智能规则引擎
│   │   └── rules-engine.ts    # GovernanceRulesEngine
│   ├── policy/          # 策略智能中心
│   │   └── policy-intelligence-center.yaml
│   ├── compliance/      # 合规治理
│   │   ├── ComplianceScanner.tsx
│   │   └── automation/  # 合规自动化 (6个文件)
│   │       ├── adaptive-workflow.yaml
│   │       ├── auto-remediation-engine.yaml
│   │       ├── decision-engine.py
│   │       ├── intelligent-scanner.py
│   │       ├── policy-intelligence-center.yaml
│   │       └── README.md
│   ├── dashboard/       # 治理仪表板
│   │   └── AIGovernanceDashboard.tsx
│   ├── meta/           # 身份/所有权模型
│   │   ├── governanceMeta.ts      # OwnershipInfo interface
│   │   └── governanceMetadata.ts  # 元数据管理
│   ├── audit/          # 审计系统
│   │   ├── auditLog.ts
│   │   ├── auditLogger.ts
│   │   ├── auditConfig.ts
│   │   └── governanceAuditConfig.ts
│   ├── orchestrator/   # 治理编排
│   │   ├── automationOrchestrator.ts
│   │   ├── conflictDetector.ts
│   │   ├── policyOverrideTracker.ts
│   │   └── selectionTransformer.ts
│   ├── evolution/      # 架构演化
│   │   ├── evolutionEngine.ts
│   │   ├── versionManager.ts
│   │   └── versionDiffConfig.ts
│   ├── pipelines/      # 事件管线
│   │   ├── eventBus.ts
│   │   ├── eventAuditConfig.ts
│   │   ├── evolutionEvent.ts
│   │   └── governanceEvents.ts
│   ├── state/          # 状态机
│   │   └── governanceStateMachine.ts
│   ├── triggers/       # 触发器
│   │   └── governanceTrigger.ts
│   ├── validators/     # 验证器
│   │   ├── identityValidator.ts
│   │   ├── ownershipValidator.ts
│   │   └── sectionValidator.ts
│   └── bootstrap/      # 引导程序
│       └── governanceBootstrap.ts
├── intelligence/       # AI 智能模块
│   ├── gov-ai-validator/        # AI 验证器
│   │   └── generators/
│   │       └── schema-validator.ts
│   ├── gov-ai-writer/           # AI 生成器
│   │   └── generators/
│   │       └── react-hook.ts
│   ├── config/
│   │   └── promptSystemConfig.ts
│   ├── intelligenceGenerator.ts
│   ├── intelligenceGraph.ts
│   ├── promptTracker.ts         # 提示追踪系统
│   ├── promptSystemIntegrator.ts # 提示系统整合
│   ├── semanticEngine.ts
│   └── validatorGenerator.ts
├── interaction/        # 交互层
│   ├── prompts/       # 提示系统
│   │   └── EnhancedGovernancePrompt.tsx
│   ├── ui/            # 用户界面
│   │   ├── governanceDashboard.tsx
│   │   └── governancePromptPanel.tsx
│   ├── channels/      # 通信通道
│   │   ├── RestChannel.ts
│   │   ├── SSEChannel.ts
│   │   ├── WebSocketChannel.ts
│   │   └── governanceChannel.ts
│   └── hooks/         # React Hooks
│       ├── useGovernanceArchitect.ts
│       └── useGovernanceSections.ts
├── supplychain/       # 供应链安全
│   ├── workflows/     # CI/CD 工作流
│   │   ├── sbom-attest-provenance.yml
│   │   ├── sbom-sign-attest.yaml
│   │   └── supply-chain-security.yml
│   ├── artifactVerifier.ts
│   ├── attestationEngine.ts
│   ├── sbomGenerator.ts
│   ├── supplyChainConfig.ts
│   ├── core.ts
│   ├── events.ts
│   └── config.yaml
├── observability/     # 可观测性
│   ├── governanceLogger.ts
│   └── metricsCollector.ts
├── modules/          # 模块注册表
│   └── registry/
│       └── configRegistry.ts
├── ci/              # CI/CD 配置
│   ├── conflict-auto-repair.yml
│   ├── continuous-compliance.yml
│   ├── governance-auto-evolution.yml
│   ├── governance-event-driven.yml
│   └── supplychain-verification.yml
├── index.ts         # 主导出文件
└── README.md        # 核心文档
```

## 核心功能模块

### 1. 智能治理管线 (完整实现)

#### Core AI 治理

- **GovernedState + Zod**: `core/governance/core/governance.ts`
  - `GovernedState<T>`: 类型安全的状态容器
  - `GovernedValidator`: Zod 基础验证器
  - `QualityChecker`: 质量检查器
  - `GovernedSchema`: 治理增强的 Schema
  - `useGovernedState`: React Hook

#### AI 验证器

- **gov-ai-validator**: `core/intelligence/gov-ai-validator/`
  - Schema 验证生成器

#### AI 生成器

- **gov-ai-writer**: `core/intelligence/gov-ai-writer/`
  - React Hook 生成器

#### 智能规则引擎

- **rules-engine.ts**: `core/governance/rules/rules-engine.ts`
  - `GovernanceRulesEngine`: 规则引擎类
  - 规则加载、合并和应用

#### 策略智能中心

- **policy-intelligence-center.yaml**: `core/governance/policy/`

### 2. 合规治理管线 (完全实现)

- **ComplianceScanner.tsx**: `core/governance/compliance/`
- **AIGovernanceDashboard.tsx**: `core/governance/dashboard/`
- **compliance-automation**: `core/governance/compliance/automation/` (6个文件)
  - adaptive-workflow.yaml
  - auto-remediation-engine.yaml
  - decision-engine.py
  - intelligent-scanner.py
  - policy-intelligence-center.yaml
  - README.md
- **policyOverrideTracker.ts**: `core/governance/orchestrator/`

### 3. 身份治理管线 (已实现)

- **governanceMeta.ts**: `core/governance/meta/`
  - `OwnershipInfo` interface
  - 完整的所有权追踪系统
- **governanceMetadata.ts**: `core/governance/meta/`

### 4. 选择治理管线 (AI增强)

- **AI选择引擎**: gov-ai-validator 和 gov-ai-writer 模块
- **上下文导引**: 通过 GovernedState 和 AI 协调器实现

### 5. 所有权治理管线 (完全实现)

- **所有权验证**: `core/governance/validators/ownershipValidator.ts`
- **审计系统**:
  - `core/governance/audit/auditLog.ts`
  - `core/governance/audit/governanceAuditConfig.ts`

### 6. 治理提示行为验证 (找到了!)

- **EnhancedGovernancePrompt.tsx**: `core/interaction/prompts/`
- **promptTracker.ts**: `core/intelligence/`
- **promptSystemIntegrator.ts**: `core/intelligence/`
- **promptSystemConfig.ts**: `core/intelligence/config/`

### 7. 供应链安全 (完整生命周期)

#### SBOM 生成与验证

- **sbom-attest-provenance.yml**: `core/supplychain/workflows/`
  - Syft 生成 SPDX JSON SBOM
  - Trivy 执行漏洞扫描 (SARIF 格式)
  - Cosign Evidence Hash / SHA3-512 产生证明

- **sbom-sign-attest.yaml**: `core/supplychain/workflows/`
  - 多映像档 SBOM 生成 (CycloneDX 格式)
  - Grype 漏洞门槛 High/Critical
  - Cosign 签章 (keyless OIDC)
  - 策略验证 (OPA/Rego)
  - 自动修复机制

- **supply-chain-security.yml**: `core/supplychain/workflows/`
  - 完整生命周期管理 (SPDX+CycloneDX)
  - 依赖完整性检查
  - 数位签章验证
  - 供应链安全门控

## 自動運行機制

### 配置注入（Configuration Injection）

系統透過監控以下配置來源自動演化：

**YAML/JSON 配置檔**

- `core/governance/policy/*.yaml` - 策略定義自動載入
- `core/supplychain/config.yaml` - 供應鏈規則自動應用
- `core/governance/compliance/automation/*.yaml` - 合規規則自動執行

**模組清單（Module Manifests）**

- `*.metadata.json` - 模組身份自動驗證
- Registry 檔案變更 → 自動重新索引
- 依賴更新 → 自動觸發安全掃描

### 事件驅動（Event-Driven）

系統自動響應以下事件流：

**Git 事件**

- Commit 推送 → 自動掃描衝突
- Tag 建立 → 自動生成 SBOM
- Merge → 自動驗證治理合規性

**CI/CD 事件**

- Pipeline 完成 → 自動更新狀態機
- 部署成功 → 自動記錄審計日誌
- 測試失敗 → 自動觸發修復流程

**WebSocket/SSE 事件流**

- 通道狀態變更 → 自動調整路由
- 模組健康度下降 → 自動執行自我修復
- 策略違規 → 自動阻斷並記錄

### 自我演化（Auto-Evolution）

當檢測到變更時，系統自動執行：

1. **衝突檢測** → `conflictDetector.ts` 自動掃描
2. **策略評估** → `policyOverrideTracker.ts` 自動判斷
3. **版本管理** → `versionManager.ts` 自動處理
4. **模組重組** → `evolutionEngine.ts` 自動執行
5. **驗證確認** → `validators/` 自動驗證
6. **審計記錄** → `auditLogger.ts` 自動記錄

**沒有手動步驟，沒有觸發指令，完全自動化。**

## 迁移完成的文件

以下文件已从原位置迁移到 core 目录：

### 从 src/ai-architect 迁移

- `src/ai-architect/core/governance.ts` → `core/governance/core/governance.ts`
- `src/ai-architect/core/types.ts` → `core/governance/core/types.ts`
- `src/ai-architect/governance/rules-engine.ts` → `core/governance/rules/rules-engine.ts`
- `src/ai-architect/modules/gov-ai-validator/` → `core/intelligence/gov-ai-validator/`
- `src/ai-architect/modules/gov-ai-writer/` → `core/intelligence/gov-ai-writer/`

### 从 src/components 迁移

- `src/components/ComplianceScanner.tsx` → `core/governance/compliance/ComplianceScanner.tsx`
- `src/components/AIGovernanceDashboard.tsx` → `core/governance/dashboard/AIGovernanceDashboard.tsx`
- `src/components/EnhancedGovernancePrompt.tsx` → `core/interaction/prompts/EnhancedGovernancePrompt.tsx`

### 从 src/modules 迁移

- `src/modules/governanceMeta.ts` → `core/governance/meta/governanceMeta.ts`
- `src/modules/auditLog.ts` → `core/governance/audit/auditLog.ts`
- `src/modules/promptSystemIntegrator.ts` → `core/intelligence/promptSystemIntegrator.ts`

### 从 src/config 迁移

- `src/config/governanceAuditConfig.ts` → `core/governance/audit/governanceAuditConfig.ts`
- `src/config/promptSystemConfig.ts` → `core/intelligence/config/promptSystemConfig.ts`
- `src/config/eventAuditConfig.ts` → `core/governance/pipelines/eventAuditConfig.ts`
- `src/config/supplyChainConfig.ts` → `core/supplychain/supplyChainConfig.ts`
- `src/config/versionDiffConfig.ts` → `core/governance/evolution/versionDiffConfig.ts`

### 从 skills/compliance-automation 迁移

- `skills/compliance-automation/*` → `core/governance/compliance/automation/`

### 从 .github/workflows 迁移

- `.github/workflows/sbom-attest-provenance.yml` → `core/supplychain/workflows/sbom-attest-provenance.yml`
- `.github/workflows/sbom-sign-attest.yaml` → `core/supplychain/workflows/sbom-sign-attest.yaml`
- `.github/workflows/supply-chain-security.yml` → `core/supplychain/workflows/supply-chain-security.yml`

## 注意事项

1. **保留原文件**: 所有迁移都是复制操作，原文件仍保留在原位置，确保不影响现有功能
2. **导入路径**: 部分文件的导入路径已更新，指向 core 目录内的新位置
3. **architect 文件夹**: 按照要求，architect 文件夹未被触及
4. **功能完整性**: 所有功能保持完整，仅进行整合和重构，没有删除任何功能

## 下一步

1. 更新应用代码中的导入路径，从 core 模块导入
2. 运行测试确保所有功能正常
3. 逐步移除原位置的文件（在确认所有导入已更新后）

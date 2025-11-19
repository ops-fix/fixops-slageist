# .github 知识库文档

## 目录概述

`.github` 目录是项目的 GitHub 生态系统配置中心，包含所有 GitHub Actions 工作流、自定义操作、AI 代理配置和相关文档。这个目录实现了企业级的 CI/CD、安全、合规、AI 治理和基础设施管理自动化。

**核心目标：**

- 实现完整的 CI/CD 流水线自动化
- 提供多层次的安全扫描和合规检查
- 支持 AI 治理事件处理和策略执行
- 实现基础设施漂移检测和自动化修复
- 生成和验证供应链安全证明

**自动化范围：**

- 代码质量检查（lint、type-check、测试）
- 安全扫描（SAST、SCA、容器安全）
- 合规验证（策略验证、架构检查）
- AI 治理（事件处理、策略执行）
- 基础设施管理（漂移检测、自动修复）
- 供应链安全（SBOM、签名、证明）

---

## 目录结构树

```
.github/
├── README.md                          # GitHub 工作流文档
├── KB.md                              # 本知识库文档
├── workflows/                         # GitHub Actions 工作流定义（统一后）
│   ├── ci-core-unified.yml           # 核心 CI 流水线（质量、测试、构建）
│   ├── governance-unified.yml        # 治理与合规流水线
│   ├── security-unified.yml          # 安全掃描與供應鏈流水线
│   ├── deployment-unified.yml        # 部署与运维流水线
│   ├── docker-image.yml              # **增強** Docker映像CI（企業級建構與安全）
│   ├── automation-monitor.yml        # 自动化监控与自愈（含主动检测）
│   └── auto-fix-checks.yml           # **新增** 自动修复失败检查 (L5)
├── workflows-backup/                  # 旧工作流备份（56个已归档）
├── actions/                           # 自定义 GitHub Actions
│   └── action-workflow-linter/       # 工作流 Linter 和自动修复
│       ├── action.yml                # Action 定义
│       └── README.md                 # Action 文档
├── agents/                            # AI 代理配置
│   └── my-agent.md                   # 代理定义模板
└── KB.md                             # 本文档
```

**总计：** 3 个子目录，16 个工作流文件，1 个自定义操作，1 个代理配置

---

## 详细文件说明

### 一、workflows 目录（工作流定义）

#### 1.1 ci-pipeline.yml

**功能：** 核心持续集成流水线

**触发条件：**

- Push 到 main 或 develop 分支
- Pull request 到 main 分支

**流水线阶段：**

| 阶段 | 名称              | 职责               | 依赖         |
| ---- | ----------------- | ------------------ | ------------ |
| 1    | code-quality      | 代码质量和静态分析 | 无           |
| 2    | unit-tests        | 单元测试和覆盖率   | code-quality |
| 3    | security-scan     | 安全扫描（SAST）   | code-quality |
| 4    | integration-tests | 集成测试           | unit-tests   |
| 5    | build             | 项目构建           | code-quality |

**代码质量检查（code-quality job）：**

- TypeScript 类型检查（tsc --noEmit）
- ESLint 代码风格检查
- Prettier 代码格式检查
- AI 驱动的代码分析

**单元测试（unit-tests job）：**

- 运行单元测试套件
- 收集代码覆盖率
- 上传到 Codecov

**安全扫描（security-scan job）：**

- Semgrep SAST 扫描
- 输出 JSON 结果
- 上传为构建工件（30天保留）

**关键环境变量：**

```yaml
NODE_VERSION: '18'
REGISTRY: ghcr.io
IMAGE_NAME: ${{ github.repository }}
```

**依赖关系：**

- 依赖 npm 脚本：lint、type-check、test、ai-code-analysis
- 生成 Codecov 报告

---

#### 1.2 ci-stage3-pipeline.yml

**功能：** Stage 3 特定的 CI 流水线

**说明：** 与 ci-pipeline.yml 类似，但针对 Stage 3 功能/版本的特定配置。

---

#### 1.3 security-scan.yml

**功能：** 专门的安全扫描工作流

**触发条件：**

- Push 到 main 或 develop 分支
- Pull request 到 main 分支
- 每周一早上 2 点定时执行

**扫描作业：**

| 作业           | 工具                              | 说明             |
| -------------- | --------------------------------- | ---------------- |
| sast           | Semgrep                           | 静态应用安全测试 |
| sca            | OWASP Dependency Check、npm audit | 软件成分分析     |
| container-scan | Trivy                             | 容器镜像漏洞扫描 |

**详细流程：**

1. **SAST（静态应用安全测试）**
   - 运行 Semgrep 安全审计规则集
   - 输出格式：JSON
   - 上传工件名：sast-results
   - 保留期：30 天

2. **SCA（软件成分分析）**
   - OWASP Dependency Check 分析依赖
   - npm audit 检查 npm 包漏洞
   - 审计级别：moderate（中危级以上）
   - 生成 HTML 报告
   - 上传工件名：sca-results

3. **容器扫描**
   - 构建 Docker 镜像
   - Trivy 漏洞扫描
   - 生成 SARIF 格式报告
   - 上传到 GitHub Security tab

**依赖关系：**

- 依赖 Dockerfile（用于容器镜像构建）
- 生成安全报告工件

---

#### 1.4 compliance-check.yml

**功能：** 合规性检查工作流

**触发条件：**

- Push 到 main 分支
- Pull request 到 main 分支
- 每周一早上 3 点定时执行

**检查作业：**

| 作业                    | 检查项     | 说明                                         |
| ----------------------- | ---------- | -------------------------------------------- |
| policy-validation       | 策略验证   | OPA 策略、监管合规性（ISO27001、SOC2、GDPR） |
| architecture-compliance | 架构合规性 | 架构模式验证、设计原则检查、生成合规报告     |

**详细过程：**

1. **策略验证（policy-validation）**
   - 验证 AI 治理策略
   - 监管合规性检查（ISO27001、SOC2、GDPR）
   - 运行 OPA 策略
   - 上传策略报告和合规报告（90天保留）

2. **架构合规性（architecture-compliance）**
   - 验证 AI 架构模式
   - 检查设计原则合规性
   - 生成架构合规性报告
   - 上传工件（90天保留）

**依赖关系：**

- 依赖 npm 脚本：validate-policies、check-regulatory-compliance、opa-validation
- 生成合规报告

---

#### 1.5 continuous-compliance.yaml

**功能：** 持续合规监控工作流

**说明：** 比 compliance-check.yml 更频繁的合规性监控，可能在代码变更时实时执行。

---

#### 1.6 ai-governance-events.yml

**功能：** AI 治理事件处理和策略执行

**触发条件：**

- 每日早上 8 点定时执行
- 手动触发（workflow_dispatch），支持事件类型选择

**事件类型选项：**

```yaml
event-type:
  - routine-monitoring # 日常监控
  - policy-violation # 策略违规
  - performance-anomaly # 性能异常
  - security-incident # 安全事件
  - evolution-trigger # 演化触发
```

**执行作业：**

| 作业               | 职责           | 说明                                 |
| ------------------ | -------------- | ------------------------------------ |
| event-processing   | 事件处理和分析 | 处理治理事件、分析模式、触发自动响应 |
| policy-enforcement | 策略执行       | 评估合规性、执行策略、生成报告       |

**工作流程：**

1. **事件处理（event-processing）**

   ```
   处理治理事件
      ↓
   分析事件模式
      ↓
   触发自动响应
      ↓
   上传报告（90天保留）
   ```

2. **策略执行（policy-enforcement）**
   ```
   评估策略合规性
      ↓
   执行策略强制措施
      ↓
   生成执行报告
      ↓
   上传结果
   ```

**依赖关系：**

- 依赖 npm 脚本：process-governance-events、analyze-event-patterns、trigger-automated-responses
- 支持手动触发不同事件类型

---

#### 1.7 deployment.yml

**功能：** 部署流水线

**触发条件：**

- Push 到 main 分支
- Release 发布事件

**部署流程：**

| 阶段 | 名称                  | 职责           | 说明                                       |
| ---- | --------------------- | -------------- | ------------------------------------------ |
| 1    | build-and-push        | 构建和推送镜像 | 构建 Docker 镜像并推送到 GHCR              |
| 2    | deployment-validation | 部署验证       | 验证配置、预检查、部署到 staging、烟雾测试 |

**详细步骤：**

1. **构建和推送（build-and-push）**
   - Checkout 代码
   - Setup Node.js 18
   - 安装依赖
   - 构建应用
   - 运行 AI 部署优化
   - 登录到 GHCR（使用 GITHUB_TOKEN）
   - 提取元数据（版本号、分支、SHA）
   - 构建和推送 Docker 镜像
   - 使用 GitHub Actions 缓存加速构建

2. **部署验证（deployment-validation）**
   - 依赖：build-and-push 完成
   - 环境：staging
   - 步骤：
     - 验证部署配置
     - 运行预部署检查
     - 部署到 staging 环境
     - 运行烟雾测试
     - 验证 staging 中的 AI 治理

**镜像标签策略：**

```yaml
tags:
  - type=ref,event=branch
  - type=ref,event=pr
  - type=semver,pattern={{version}}
  - type=semver,pattern={{major}}.{{minor}}
  - type=sha,prefix={{branch}}-
```

**权限配置：**

```yaml
permissions:
  contents: read
  packages: write
```

---

#### 1.8 drift-detection.yml

**功能：** 配置和基础设施漂移检测

**触发条件：**

- 每日早上 6 点定时执行
- 手动触发（workflow_dispatch）

**检测作业：**

| 作业                 | 检测范围     | 说明                                       |
| -------------------- | ------------ | ------------------------------------------ |
| configuration-drift  | 配置漂移     | 检测配置变化、分析模式、生成报告           |
| infrastructure-drift | 基础设施漂移 | 检测基础设施变化、比对期望vs实际、生成报告 |
| ai-governance-drift  | AI 治理漂移  | AI 治理配置和策略漂移                      |

**漂移检测流程：**

1. **配置漂移（configuration-drift）**

   ```
   检测配置漂移
      ↓
   分析漂移模式
      ↓
   生成漂移报告
      ↓
   上传报告（30天保留）
   ```

2. **基础设施漂移（infrastructure-drift）**
   ```
   检测基础设施漂移
      ↓
   比对期望状态 vs 实际状态
      ↓
   生成基础设施报告
      ↓
   上传报告（30天保留）
   ```

**依赖关系：**

- 依赖 npm 脚本：detect-configuration-drift、analyze-drift-patterns、generate-drift-report
- 支持定时和手动触发

---

#### 1.9 drift-and-rollback.yml

**功能：** 漂移检测和自动回滚

**说明：** 增强版的 drift-detection.yml，包含自动修复和回滚能力。

---

#### 1.10 supply-chain-security.yml

**功能：** 供应链安全工作流

**触发条件：**

- Push 到 main 分支
- Release 发布事件
- 每周一早上 4 点定时执行

**供应链安全作业：**

| 作业                  | 目的            | 输出                      |
| --------------------- | --------------- | ------------------------- |
| sbom-generation       | SBOM 生成和验证 | SPDX JSON、CycloneDX JSON |
| provenance-generation | 构建证明和签名  | Provenance 文件、签名     |
| dependency-integrity  | 依赖完整性检查  | Hash 验证、来源确认       |

**详细过程：**

1. **SBOM 生成（sbom-generation）**
   - 生成 SPDX 格式 SBOM
   - 生成 CycloneDX 格式 SBOM
   - 验证 SBOM 完整性
   - 上传工件（365天保留）

2. **证明生成（provenance-generation）**
   - 生成构建证明（Build Provenance）
   - 创建软件证明（Software Attestation）
   - 使用 Cosign 签名工件
   - 上传证明和签名（365天保留）

3. **依赖完整性（dependency-integrity）**
   - 验证依赖 Hash
   - 检查依赖来源
   - 审计依赖更新

**依赖关系：**

- 依赖 npm 脚本：generate-sbom-spdx、generate-sbom-cyclonedx、validate-sbom-integrity
- 生成供应链安全证明

---

#### 1.11 sbom-attest-provenance.yml

**功能：** SBOM、证明和来源生成

**说明：** 专门用于 SBOM 生成、证明创建和来源证明的工作流。

---

#### 1.12 sbom-sign-attest.yaml

**功能：** SBOM 签名和证明

**说明：** 专门用于对 SBOM 进行数字签名和创建证明的工作流。

---

#### 1.13 naming-governance-ci.yml

**功能：** 命名治理检查

**职责：**

- 检查代码、文件、变量命名规范
- 验证命名与治理策略一致性
- 确保命名可读性和一致性

**应用场景：**

- 变量和函数命名规范
- 文件和目录命名规范
- API 端点命名规范
- 数据库对象命名规范

---

#### 1.14 matrix-governance.yaml

**功能：** 矩阵治理策略

**说明：** 实现多维度治理矩阵，涉及多个治理维度的交叉验证。

---

#### 1.15 yaml-deep-validation.yml

**功能：** YAML 深度验证

**职责：**

- YAML 语法验证
- Schema 验证
- 内容合规性检查
- 结构一致性验证

**验证对象：**

- 工作流文件（.github/workflows/\*.yml）
- 配置文件（_.yaml、_.yml）
- Kubernetes 清单
- Docker Compose 配置

---

#### 1.16 workflow-monitor-and-repair.yml

**功能：** 工作流监控和自动修复

**职责：**

- 监控工作流执行状态
- 检测工作流失败
- 自动修复常见问题
- 生成监控报告

**修复能力：**

- 重试失败步骤
- 自动清理资源
- 修复权限问题
- 更新过期依赖

---

#### 1.17 hashlock-verify.yaml.txt

**功能：** Hash 锁验证

**说明：** 验证依赖的 Hash 锁文件，确保依赖来源完整性和再现性。

---

## ⭐ 新增統一工作流程（基於 01-core L1-L5 架構）

### 1.A ci-core-unified.yml

**功能：** 核心 CI 流水线 - 统一质量与测试

**设计级别：** L3-enterprise（企业级治理，含 AI 自愈）

**触发条件：**

- Push 到 main、develop、feature/** 或 copilot/** 分支
- Pull request 到 main 或 develop 分支
- 手动触发（workflow_dispatch）

**流水线阶段：**

| 阶段 | 作业名称         | 职责                                     | 依赖                            |
| ---- | ---------------- | ---------------------------------------- | ------------------------------- |
| 1    | preflight        | 预检分析和文件变更检测                   | 无                              |
| 2    | code-quality     | 代码质量（TypeScript、ESLint、Prettier） | preflight                       |
| 3    | unit-tests       | 单元测试和覆盖率                         | preflight, code-quality         |
| 4    | build            | 构建验证                                 | preflight, code-quality         |
| 5    | failure-analysis | AI 驱动的失败分析（自愈）                | code-quality, unit-tests, build |
| 6    | ci-summary       | 最终总结和报告                           | 所有作业                        |

**核心特性：**

- ✅ 智能预检：只运行必要的检查
- ✅ 并行执行：代码质量、测试、构建并行
- ✅ AI 失败分析：自动分析失败原因并提供修复建议
- ✅ PR 自动评论：在 PR 中发布失败分析报告

**已整合的旧工作流：**

- ci-pipeline.yml
- test-automation.yml
- complete-pipeline.yml
- ci-validate.yml

---

### 1.B governance-unified.yml

**功能：** 治理与合规流水线

**设计级别：** L3-enterprise（企业级治理）

**说明：** 统一所有治理相关检查，包括模块结构验证、架构合规、OPA 策略验证等。

**已整合的旧工作流：**

- governance.yml
- compliance-check.yml
- ai-governance-events.yml
- naming-governance-ci.yml

---

### 1.C security-unified.yml

**功能：** 安全与供应链流水线

**设计级别：** L4-multicloud（含 SBOM 和风险评分）

**说明：** 统一所有安全扫描、SBOM 生成、供应链证明等功能。

**已整合的旧工作流：**

- security-scan.yml
- supply-chain-security.yml
- sbom-attest-provenance.yml
- sbom-sign-attest.yaml

---

### 1.D deployment-unified.yml

**功能：** 部署与运维流水线

**设计级别：** L3-L5（支持不同成熟度层级）

**说明：** 统一部署流程，支持 staging 和 production 环境，含配置漂移检测。

**已整合的旧工作流：**

- deployment.yml
- drift-detection.yml
- drift-and-rollback.yml

---

### 1.E docker-image.yml（增強版）

**功能：** 企業級Docker映像建構、安全掃描與發布流水線

**设计级别：** L4-multicloud（多雲編排成熟度）

**触发条件：**

- Push到主要分支（main, develop, feature/**, copilot/**）
- PR更新（涉及Docker相關文件）
- 每週定時安全掃描（週日 03:00 UTC）
- 手動觸發（workflow_dispatch）

**流水線架構（7個階段）：**

| 階段 | Job名稱         | 職責                                 | 超時   |
| ---- | --------------- | ------------------------------------ | ------ |
| 1    | preflight       | 預檢分析、變更檢測、版本生成         | 5分鐘  |
| 2    | dockerfile-lint | Dockerfile靜態分析（hadolint）       | 5分鐘  |
| 3    | build           | 多平台建構（production+development） | 30分鐘 |
| 4    | security-scan   | 容器漏洞掃描（Trivy）                | 15分鐘 |
| 5    | sbom-generate   | SBOM生成（Syft/CycloneDX）           | 10分鐘 |
| 6    | publish         | 發布到GHCR（條件式）                 | 30分鐘 |
| 7    | cleanup         | 清理舊映像                           | 10分鐘 |

**核心功能：**

1. **智能建構決策**
   - 自動檢測Docker相關文件變更
   - 條件式建構（僅在需要時）
   - 條件式發布（僅main分支或手動觸發）

2. **多平台支援**
   - linux/amd64（標準x86架構）
   - linux/arm64（ARM架構，如Apple Silicon）
   - Docker BuildKit加速
   - QEMU模擬器支援

3. **多階段建構**
   - Production階段：最小化、優化的生產映像
   - Development階段：包含開發工具的完整映像
   - 並行建構：兩個階段同時進行

4. **安全掃描矩陣**

   | 工具     | 掃描內容           | 輸出格式       | 嚴重度               |
   | -------- | ------------------ | -------------- | -------------------- |
   | hadolint | Dockerfile最佳實踐 | SARIF          | WARNING+             |
   | Trivy    | 容器漏洞           | SARIF+MD       | CRITICAL/HIGH/MEDIUM |
   | Syft     | 軟體組件清單       | CycloneDX JSON | N/A                  |

5. **智能標籤策略**

   ```
   # Branch標籤
   main-production
   develop-production

   # Semver標籤
   2.0.0-production
   2.0-production

   # SHA標籤（精確追蹤）
   main-a1b2c3d-production

   # Latest標籤
   production-latest （main分支）
   development-latest （main分支）
   latest （僅production，僅main）
   ```

6. **健康檢查驗證**
   - 容器啟動測試
   - 10秒等待期
   - 日誌收集和分析
   - 失敗自動報告

7. **供應鏈安全**
   - SBOM生成（CycloneDX格式）
   - 90天保留期
   - GitHub Security整合
   - SARIF結果上傳

8. **自動化清理**
   - 保留最近10個版本
   - 刪除未標記映像
   - 防止存儲空間浪費

**輸出產物：**

| 產物       | 位置         | 保留期 | 用途         |
| ---------- | ------------ | ------ | ------------ |
| Docker映像 | GHCR         | 10版本 | 部署使用     |
| 安全報告   | Artifacts    | 30天   | 審計追蹤     |
| SBOM       | Artifacts    | 90天   | 供應鏈透明度 |
| SARIF      | Security標籤 | 永久   | 安全監控     |

**最佳實踐：**

```bash
# 1. 開發時：在feature分支測試
git checkout -b feature/update-docker
# 修改Dockerfile
git commit -m "feat: optimize Docker layers"
git push origin feature/update-docker
# 查看CI結果，確保建構和掃描通過

# 2. 發布時：合併到main觸發自動發布
git checkout main
git merge feature/update-docker
git push origin main
# 自動發布到GHCR

# 3. 緊急發布：手動觸發
gh workflow run docker-image.yml -f publish=true

# 4. 使用映像
docker pull ghcr.io/root-gov-dev/ops-core-root-system:production-latest
docker run -d -p 3000:3000 ghcr.io/root-gov-dev/ops-core-root-system:production-latest
```

**監控指標：**

- 建構時間：20-30分鐘（多平台）
- 映像大小：production ~200MB, development ~400MB
- 漏洞數：目標 0 CRITICAL, 0 HIGH
- 層緩存命中率：80%+
- 發布成功率：95%+

**安全合規：**

- ✅ 所有Actions使用SHA固定
- ✅ 最小權限原則（contents:read, packages:write）
- ✅ SARIF上傳到GitHub Security
- ✅ SBOM供應鏈透明度
- ✅ 多級別漏洞掃描
- ✅ 健康檢查驗證
- ✅ 自動化清理策略

**已整合/增強的功能：**

- 原始的 docker-image.yml（18行）→ 現在457行
- 從簡單建構 → 企業級7階段流水線
- 無安全掃描 → 3層安全檢查
- 單平台 → 多平台支援
- 無標籤策略 → 智能多標籤
- 無健康檢查 → 容器驗證
- 無SBOM → CycloneDX格式

---

### 1.F automation-monitor.yml

**功能：** 自动化监控与自愈

**设计级别：** L5-autonomous（完全自主）

**触发条件：**

- 每 6 小时定时执行
- 手动触发（workflow_dispatch）

**核心功能：**

1. **工作流健康检查**：监控工作流数量和状态
2. **主动失败检测**：检查 main 分支上的失败检查
3. **知识库更新**：自动更新文档
4. **自愈触发**：检测到失败时自动触发 auto-fix 工作流

**新增特性（本次更新）：**

- ✅ 主动检测 main 分支的 Check Status 失败
- ✅ 自动触发 auto-fix-checks.yml 修复失败
- ✅ 生成详细的健康报告

**已整合的旧工作流：**

- auto-workflow-health-monitor.yml
- workflow-monitor-and-repair.yml
- auto-kb-updater.yml

---

### 🆕 1.F auto-fix-checks.yml

**功能：** 自动修复失败检查（L5 自主自愈）

**设计级别：** L5-autonomous（完全自主，零人工干预）

**触发条件：**

- 任何工作流完成时（workflow_run）
- 每 2 小时定时检查
- 手动触发（workflow_dispatch）

**流水线阶段：**

| 阶段 | 作业名称        | 职责                  |
| ---- | --------------- | --------------------- |
| 1    | detect-failures | 检测失败的检查        |
| 2    | analyze-and-fix | 分析失败并应用修复    |
| 3    | create-pr       | 创建修复 Pull Request |
| 4    | report          | 生成结果报告          |

**自动修复能力：**

| 失败类型        | 自动修复动作                  | 成功率 |
| --------------- | ----------------------------- | ------ |
| ESLint 错误     | 运行 `npm run lint -- --fix`  | 高     |
| Prettier 格式   | 运行 `npx prettier --write .` | 高     |
| 依赖问题        | 运行 `npm ci` 重新安装        | 中     |
| TypeScript 错误 | 检测并标记（需人工审查）      | 低     |
| 测试失败        | 检测并标记（需人工审查）      | 低     |

**工作流程：**

```
1. 检测 Check Failures
   ↓
2. 创建修复分支 (auto-fix/check-failures-TIMESTAMP)
   ↓
3. 应用自动修复
   - ESLint --fix
   - Prettier --write
   - 依赖重装
   ↓
4. 提交并推送修复
   ↓
5. 创建 Pull Request
   - 标题：🤖 Auto-fix: Resolve N check failure(s)
   - 标签：auto-fix, bot, automated-pr
   - 包含详细失败信息
   ↓
6. 生成结果报告
```

**核心特性：**

- ✅ **主动监控**：每 2 小时检查 + 工作流完成时触发
- ✅ **智能修复**：根据失败类型应用不同修复策略
- ✅ **自动 PR**：自动创建带详细信息的 PR
- ✅ **零人工干预**：常见问题自动解决
- ✅ **详细报告**：生成失败分析和修复摘要

**使用场景：**

1. **开发期间**：检测到 CI 失败，自动创建修复 PR
2. **主分支维护**：定期检查 main 分支健康状态
3. **团队协作**：减少手动修复的时间，提高效率

**手动触发示例：**

```bash
# 检查并修复 main 分支
gh workflow run auto-fix-checks.yml -f branch=main

# 强制修复（即使无失败）
gh workflow run auto-fix-checks.yml -f branch=main -f force-fix=true
```

**与其他工作流的集成：**

- **automation-monitor.yml** 会检测到 main 分支失败时自动触发
- **ci-core-unified.yml** 失败时会触发此工作流
- 任何工作流完成时都会触发检查

**安全措施：**

- 只修复可安全自动化的问题
- 需人工审查的问题会在 PR 中标记
- 所有修复都通过 PR 审查流程

---

#### 1.17 hashlock-verify.yaml.txt (舊)

### 二、actions 目录（自定义 GitHub Actions）

#### 2.1 action-workflow-linter（目录）

**功能：** 工作流 Linter 和自动修复 Action

**主要职责：**

- 扫描 .github/workflows 目录中的所有工作流
- 检查安全和最佳实践问题
- 自动修复常见问题
- 生成审计报告

**修复功能：**

1. **Action SHA 固定**
   - 检测使用 branch（如 @v1、@main）的 action
   - 自动固定为特定 commit SHA
   - 确保可重现性和安全性

2. **权限最小化**
   - 检查过宽泛的权限配置
   - 建议最小权限（如 contents: read）
   - 遵循最小权限原则

3. **并发控制**
   - 添加 concurrency 配置
   - 防止并发执行的冲突
   - 优化 CI/CD 性能

4. **超时设置**
   - 添加 job 级别的超时
   - 防止无限等待
   - 提高系统可靠性

**输入参数（action.yml）：**

| 参数        | 说明                   | 默认值                       |
| ----------- | ---------------------- | ---------------------------- |
| patch-out   | 统一 diff 补丁输出路径 | outputs/patch.diff           |
| report-json | JSON 报告输出路径      | outputs/auto-fix-report.json |
| report-md   | Markdown 报告输出路径  | outputs/auto-fix-report.md   |

**执行流程：**

```
1. 创建输出目录
2. 执行 scripts/workflow_repair.sh 脚本
3. 生成统一补丁（patch）
4. 生成 JSON 报告
5. 生成 Markdown 报告
6. 输出完成消息
```

**实现方式：**

- Composite Action（复合 Action）
- Bash 脚本实现
- 无外部依赖

**使用示例：**

```yaml
- uses: ./.github/actions/action-workflow-linter
  with:
    patch-out: outputs/patch.diff
    report-json: outputs/auto-fix.json
    report-md: outputs/auto-fix.md
```

**关键特性：**

- 零第三方 action 依赖（安全性高）
- 仅依赖 bash 和 git（兼容性好）
- 适合组织级治理
- 可用于 GitHub Marketplace

---

### 三、agents 目录（AI 代理配置）

#### 3.1 my-agent.md

**功能：** AI 代理定义模板

**内容：**

- 代理名称（待填充）
- 代理描述（待填充）
- 代理功能（待定义）

**说明：** 这是一个模板文件，用于定义 AI 代理的功能、行为和配置。

---

### 四、根文件

#### 4.1 README.md

**功能：** GitHub 工作流中心文档

**内容包括：**

1. 概述 - 说明目录用途和功能
2. 目录结构 - 展示完整的目录树
3. 核心工作流 - 描述 5 个主要工作流
4. 使用指南 - 手动触发和监控工作流的命令
5. 安全要求 - 权限管理、密钥管理说明
6. 监控告警 - 工作流指标和告警规则
7. 维护指南 - 更新流程和故障排除
8. 最佳实践 - 工作流设计和性能优化

**文档链接：**

- 技术支持：tech-support@ai-architect-platform.com
- 安全问题：security@ai-architect-platform.com
- 合规问题：compliance@ai-architect-platform.com

---

## 关键配置说明

### CI/CD 流水线架构

```
代码提交
   ↓
┌─────────────────────────────────┐
│      CI-Pipeline 流水线         │
├─────────────────────────────────┤
│  1. Code Quality                │
│     ├─ TypeScript 类型检查      │
│     ├─ ESLint 代码风格          │
│     └─ Prettier 格式检查        │
│                                 │
│  2. Unit Tests & Coverage       │
│     ├─ 单元测试执行             │
│     ├─ 覆盖率收集               │
│     └─ Codecov 上传             │
│                                 │
│  3. Security Scan               │
│     ├─ Semgrep SAST             │
│     ├─ npm audit SCA            │
│     └─ 容器 Trivy 扫描          │
│                                 │
│  4. Integration Tests           │
│     └─ 集成测试套件             │
│                                 │
│  5. Build                       │
│     └─ 项目构建                 │
└─────────────────────────────────┘
   ↓（所有检查通过）
┌─────────────────────────────────┐
│    Compliance & Governance      │
├─────────────────────────────────┤
│  1. Policy Validation           │
│  2. Architecture Compliance     │
│  3. AI Governance Check         │
└─────────────────────────────────┘
   ↓
┌─────────────────────────────────┐
│      Deployment Stage           │
├─────────────────────────────────┤
│  1. Build & Push to GHCR        │
│  2. Deploy to Staging           │
│  3. Smoke Tests                 │
│  4. Staging Validation          │
└─────────────────────────────────┘
   ↓（Production Push/Release）
┌─────────────────────────────────┐
│    Supply Chain Security        │
├─────────────────────────────────┤
│  1. SBOM Generation             │
│  2. Provenance Creation         │
│  3. Artifact Signing            │
│  4. Dependency Verification     │
└─────────────────────────────────┘
```

### 安全扫描三层防御

```
Layer 1: SAST（静态应用安全测试）
  └─ Semgrep：扫描源代码中的安全漏洞

Layer 2: SCA（软件成分分析）
  ├─ OWASP Dependency Check：分析依赖安全
  └─ npm audit：检查 npm 包漏洞

Layer 3: 容器安全
  └─ Trivy：扫描 Docker 镜像漏洞
```

### 工作流触发策略

| 工作流                | 触发事件                   | 触发频率     | 用途             |
| --------------------- | -------------------------- | ------------ | ---------------- |
| ci-pipeline           | Push/PR                    | 每次代码变更 | 代码质量和安全   |
| security-scan         | Push/PR + 定时             | 每周一早2点  | 定期安全审查     |
| compliance-check      | Push/main + 定时           | 每周一早3点  | 合规性定期检查   |
| ai-governance-events  | 定时 + 手动                | 每天早8点    | 日常治理事件处理 |
| deployment            | Push/main + Release        | 每次发布     | 部署到生产       |
| drift-detection       | 定时 + 手动                | 每天早6点    | 漂移监控         |
| supply-chain-security | Push/main + Release + 定时 | 每周一早4点  | 供应链安全       |

### 权限最小化策略

**CI 工作流权限示例：**

```yaml
permissions:
  contents: read # 只读源代码
  packages: write # 写入包注册表（部署时需要）
  # 不赋予其他权限
```

**关键原则：**

- 默认权限最小
- 仅授予必需权限
- 定期审计权限使用
- 敏感操作需要人工审批

### 秘密管理

**GitHub Secrets 使用：**

- `GITHUB_TOKEN` - 自动生成，用于身份验证
- 其他敏感信息通过 GitHub Secrets 管理

**密钥轮换：**

- 定期轮换访问密钥
- 监控密钥使用日志
- 检测异常访问模式

---

## 工作流交互关系图

```
                    ┌─────────────────┐
                    │   代码提交/PR    │
                    └────────┬────────┘
                             │
                    ┌────────▼─────────┐
                    │  CI-Pipeline     │
                    │ (质量+安全基础)   │
                    └────────┬─────────┘
                             │
                  ┌──────────┴──────────┐
                  │                     │
         ┌────────▼────────┐   ┌───────▼────────┐
         │ Security-Scan   │   │ Compliance-    │
         │ (深度安全)       │   │ Check (合规)   │
         └────────┬────────┘   └───────┬────────┘
                  │                     │
                  └──────────┬──────────┘
                             │
                    ┌────────▼─────────┐
                    │  All Pass?        │
                    │  -> Merge PR      │
                    └────────┬─────────┘
                             │
           ┌─────────────────┼─────────────────┐
           │                 │                 │
      ┌────▼────┐     ┌─────▼──────┐   ┌─────▼─────┐
      │Deployment│     │Drift-Detect│   │Governance │
      │Pipeline  │     │(监控)      │   │Events(AI) │
      └────┬─────┘     └─────┬──────┘   └─────┬─────┘
           │                 │               │
      ┌────▼────┐           │               │
      │SBOM+Sign│     (Daily/定时)    (Daily/手动)
      │& Deploy │
      └─────────┘
```

---

## 使用指南

### 手动触发工作流

```bash
# 列出所有工作流
gh workflow list

# 手动触发 AI 治理事件
gh workflow run ai-governance-events.yml \
  --field event-type=evolution-trigger

# 手动触发漂移检测
gh workflow run drift-detection.yml

# 手动触发安全扫描
gh workflow run security-scan.yml
```

### 监控工作流执行

```bash
# 查看 CI 流水线的所有运行
gh run list --workflow=ci-pipeline.yml --limit 5

# 查看特定运行的详情和日志
gh run view <RUN_ID> --log

# 查看失败的工作流
gh run list --workflow=ci-pipeline.yml --status failure

# 取消进行中的工作流
gh run cancel <RUN_ID>
```

### 查看工作流结果

```bash
# 查看工作流文件
gh workflow view ci-pipeline.yml

# 查看工作流的最后一次运行
gh run view --workflow=ci-pipeline.yml

# 下载工作流工件
gh run download <RUN_ID> -n sast-results

# 查看所有工件
gh run view <RUN_ID> --json artifacts
```

---

## 常见任务

### 添加新的工作流

**步骤：**

1. 在 `.github/workflows/` 目录创建新的 YAML 文件
2. 定义 `name` 和 `on` 触发条件
3. 定义 `jobs` 和 `steps`
4. 测试工作流（推送到分支或 PR）
5. 更新此 KB 文档

**模板：**

```yaml
name: New Workflow Name

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 0 * * *' # 每天午夜

env:
  NODE_VERSION: '18'

jobs:
  job-name:
    name: Job Display Name
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Do something
        run: npm run your-command
```

### 调试失败的工作流

**步骤：**

1. 查看工作流日志
2. 检查错误信息
3. 验证环境变量和秘密
4. 检查权限配置
5. 在本地复现问题

```bash
# 查看详细日志
gh run view <RUN_ID> --log

# 查看工作流定义
cat .github/workflows/your-workflow.yml

# 本地验证语法
act -j job-name  # 需要安装 act
```

### 优化工作流性能

**缓存优化：**

```yaml
- uses: actions/setup-node@v4
  with:
    node-version: ${{ env.NODE_VERSION }}
    cache: 'npm' # 缓存 node_modules
```

**并行执行：**

```yaml
jobs:
  job1:
    runs-on: ubuntu-latest
    # ...

  job2:
    runs-on: ubuntu-latest
    # 并行执行，不依赖 job1
    # ...

  job3:
    runs-on: ubuntu-latest
    needs: [job1, job2] # 依赖前两个作业
    # ...
```

**矩阵构建：**

```yaml
jobs:
  test:
    strategy:
      matrix:
        node-version: [16, 18, 20]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
```

---

## 故障排除

### 常见问题

| 问题         | 原因             | 解决方案                                      |
| ------------ | ---------------- | --------------------------------------------- |
| 工作流不执行 | 触发条件不匹配   | 检查 `on` 配置是否正确                        |
| 权限错误     | 权限不足         | 检查工作流权限配置，考虑是否需要 GITHUB_TOKEN |
| 步骤超时     | 执行时间过长     | 添加超时配置，优化步骤逻辑                    |
| 缓存未生效   | 缓存键不匹配     | 检查缓存键和恢复条件                          |
| 工件丢失     | 工件未上传或过期 | 检查上传步骤和保留期配置                      |

### 调试工具

```bash
# 启用调试日志（在推送前设置秘密）
echo "ACTIONS_STEP_DEBUG=true" >> $GITHUB_ENV

# 使用 act 本地测试
act -j job-name

# 查看工作流语法
yamllint .github/workflows/workflow.yml
```

---

## 最佳实践

### 工作流设计

1. **保持简洁模块化**
   - 单一职责原则
   - 逻辑清晰
   - 易于维护

2. **使用可重用工作流**

   ```yaml
   jobs:
     test:
       uses: ./.github/workflows/test.yml@main
   ```

3. **添加合理的超时**

   ```yaml
   jobs:
     build:
       runs-on: ubuntu-latest
       timeout-minutes: 30
   ```

4. **包含完整的错误处理**
   ```yaml
   - name: Deploy
     run: npm run deploy
     continue-on-error: false # 或 true
   ```

### 安全实践

1. **使用 SHA 固定 action**

   ```yaml
   - uses: actions/checkout@a81bbbf (SHA) # 而不是 @v4
   ```

2. **最小化权限**

   ```yaml
   permissions:
     contents: read
     # 其他权限不赋予
   ```

3. **审计日志**
   - 监控工作流执行
   - 审计敏感操作
   - 记录失败原因

4. **秘密保护**
   - 不在日志中输出秘密
   - 使用 GitHub Secrets
   - 定期轮换凭证

### 性能优化

1. **使用缓存**
   - npm 依赖缓存
   - Docker 镜像缓存
   - 构建输出缓存

2. **并行执行**
   - 独立的作业并行
   - 矩阵测试
   - 分布式任务

3. **早期失败**
   - 优化检查顺序
   - 快速反馈
   - 减少资源消耗

---

## 监控和告警

### 工作流指标

**关键指标：**

- 执行成功率（Success Rate）
- 平均执行时间（Average Duration）
- 失败原因分析（Failure Analysis）
- 资源消耗（Resource Usage）

**监控方式：**

```bash
# 查看工作流统计
gh run list --workflow=ci-pipeline.yml --json status,conclusion,durationMinutes

# 导出为 CSV 进行分析
gh run list --workflow=ci-pipeline.yml --json ... > metrics.csv
```

### 告警规则

**应该告警的事件：**

1. 关键工作流失败（ci-pipeline、deployment）
2. 安全扫描发现高危漏洞
3. 合规检查不通过
4. 供应链完整性验证失败
5. 漂移检测发现重大变化

**告警配置（GitHub Actions）：**

- 通过 GitHub Notifications 设置
- 可集成 Slack、PagerDuty 等

---

## 维护和更新

### 工作流更新流程

**步骤：**

1. 在本地创建新分支
2. 修改工作流文件
3. 创建 PR 进行审查
4. 通过 Code Review
5. 合并到 main 分支
6. 验证修改效果
7. 更新文档

### 版本管理

**Action 版本：**

- 使用已发布的稳定版本
- 定期更新（不要过于频繁）
- 测试兼容性

**工具版本：**

```yaml
env:
  NODE_VERSION: '18' # 固定到 LTS 版本
  SEMGREP_VERSION: '1.x' # 指定主版本
```

### 清理和维护

```bash
# 删除过期的工作流运行
gh run list --workflow=ci-pipeline.yml --status completed \
  --json databaseId,createdAt --jq '.[] | select(.createdAt < "2024-01-01") | .databaseId' \
  | xargs -I {} gh run delete {} --confirm

# 清理过期的工件（GitHub UI 配置）
# 或通过 API 进行清理
```

---

## 相关资源

### 官方文档

- **GitHub Actions 官方文档**：https://docs.github.com/en/actions
- **Workflow Syntax**：https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions
- **Security Best Practices**：https://docs.github.com/en/actions/security-guides

### 工具文档

- **Semgrep 安全规则**：https://semgrep.dev/
- **Trivy 容器扫描**：https://github.com/aquasecurity/trivy
- **OPA 策略引擎**：https://www.openpolicyagent.org/
- **Syft SBOM 工具**：https://github.com/anchore/syft

### 本项目相关

- **项目 README**：/README.md
- **架构文档**：/ARCHITECTURE.md
- **开发容器**：/.devcontainer/KB.md
- **VSCode 配置**：/.vscode/KB.md

---

## 更新历史

| 日期       | 版本 | 改动                         |
| ---------- | ---- | ---------------------------- |
| 2025-11-01 | 1.0  | 初始创建，包含所有工作流说明 |
| 2025-11-02 | 1.1  | 添加交互关系图和最佳实践     |

---

## 联系信息

**工作流问题：**

- 技术支持：tech-support@ai-architect-platform.com
- 安全问题：security@ai-architect-platform.com
- 合规问题：compliance@ai-architect-platform.com

---

_本知识库文档提供详细的 .github 配置说明、工作流说明和使用指南。如有更新，请同步修改此文档。_

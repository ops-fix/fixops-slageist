# CI (持续集成) 知识库

## 目录概述

**目录位置**: `/home/user/ArchitectSparkPrototypeDev/ci`

**功能**: 本目录包含 AI Architect Platform 的完整持续集成配置，实现自动化代码质量检查、测试验证、安全扫描和制品构建。

**核心职责**:

- 定义CI流水线阶段和契约
- 管理代码质量门控规则
- 配置安全扫描和合规检查
- 管理测试和构建策略

---

## 目录结构树

```
ci/
├── README.md                              # 持续集成中心文档
├── policies/                              # CI策略和契约定义目录
│   └── stage3_pipeline_contract.yaml      # 阶段3管道执行契约
└── KB.md                                  # 本知识库文档
```

---

## 文件详细说明

### 1. README.md

**位置**: `ci/README.md`

**文件类型**: Markdown 文档

**功能**:

- 提供CI配置中心的完整概述
- 定义CI工作流程和执行阶段
- 说明质量门控和安全门控机制
- 文档化测试策略和构建策略

**核心内容**:

- CI流程概述和目标
- 三个主要阶段定义:
  - 阶段1: 代码质量检查 (lint, type-check, complexity)
  - 阶段2: 安全扫描 (SAST, SCA, secrets)
  - 阶段3: 测试验证 (unit, integration, AI)
- CI工作流程 (代码提交 → 并行执行 → 质量门控)
- 安全门控规则 (no-critical-vulnerabilities, no-secrets-exposed)
- 合规门控规则 (license-compliance, SBOM generation)
- 测试策略 (单元测试, 集成测试, AI模型测试)
- 构建策略 (多架构构建, 缓存策略)
- 工具配置 (ESLint, Prettier, Semgrep, Trivy, Snyk)
- 监控指标 (build-duration, test-coverage, vulnerabilities)
- 报告格式 (HTML, JSON, SARIF)
- 最佳实践和支持联系方式

**依赖关系**:

- 依赖 `policies/` 目录下的具体策略定义
- 引用外部工具: ESLint, TypeScript, Jest, Cypress, Semgrep, Trivy, Snyk
- 与CI/CD流水线紧密集成

**职责边界**:

- 定义CI规范和标准
- 提供配置示例和模板
- 不包含实际的脚本实现
- 不包含工具的具体安装步骤

---

### 2. policies/stage3_pipeline_contract.yaml

**位置**: `ci/policies/stage3_pipeline_contract.yaml`

**文件类型**: YAML 配置文件

**功能**:

- 定义阶段3 CI管道的执行契约
- 指定管道的目标和产出物
- 配置审计和失败处理策略
- 定义证据输出格式

**核心配置**:

| 字段                   | 值                                | 说明           |
| ---------------------- | --------------------------------- | -------------- |
| metadata.name          | stage3-ci                         | 管道名称       |
| metadata.version       | 1.0.0                             | 契约版本       |
| trigger                | [pull_request, workflow_dispatch] | 触发事件       |
| build.goals            | ["compile", "package"]            | 构建目标       |
| test.goals             | ["unit", "integration"]           | 测试目标       |
| scan.goals             | ["sast", "sca", "policy"]         | 扫描目标       |
| attest.goals           | ["provenance", "sign"]            | 验证目标       |
| report.goals           | ["summary", "evidence"]           | 报告目标       |
| artifacts.expire_in    | 14d                               | 制品保留时间   |
| evidence_output.format | [json, jsonl]                     | 证据输出格式   |
| evidence_output.hash   | [SHA3-512]                        | 哈希算法       |
| audit_log.retention    | 90d                               | 审计日志保留期 |

**主要阶段**:

1. **Build阶段**: 编译和打包应用
2. **Test阶段**: 执行单元测试和集成测试
3. **Scan阶段**: 执行静态分析、依赖扫描和策略检查
4. **Attest阶段**: 生成来源证明和签名
5. **Report阶段**: 生成总结和证据

**失败处理**:

- 失败时通知Slack频道 (slack://team-channel-placeholder)
- 保留完整审计日志用于后续分析

**输出产物**:

- 构建制品路径: `artifacts/stage3`
- 审计日志路径: `artifacts/stage3/audit.jsonl`
- 证据输出格式: JSON/JSONL
- 所有输出必须进行SHA3-512哈希

**职责**:

- 作为stage3执行的正式契约
- 确保所有阶段输出一致性
- 支持供应链安全和证明需求

**依赖关系**:

- 被CI/CD流水线引用
- 与合规框架的证据要求相关联

---

## 关键配置说明

### 质量门控标准

```yaml
质量门控 (Quality Gates):
  代码覆盖率: 90%
  安全漏洞: 0个Critical级别
  测试通过率: 100%
  构建成功: 必须成功
```

### 安全扫描工具栈

| 工具       | 类型     | 用途                          |
| ---------- | -------- | ----------------------------- |
| ESLint     | 代码质量 | JavaScript/TypeScript代码检查 |
| Prettier   | 代码格式 | 代码风格统一                  |
| TypeScript | 类型检查 | 类型安全验证                  |
| Semgrep    | SAST     | 静态应用安全测试              |
| Trivy      | SCA      | 容器和依赖扫描                |
| Snyk       | 漏洞管理 | 依赖漏洞检测                  |
| Gitleaks   | 密钥检测 | 防止密钥泄露                  |
| Jest       | 单元测试 | JavaScript单元测试框架        |
| Cypress    | E2E测试  | 前端集成测试                  |

### 测试策略

| 测试类型 | 框架    | 覆盖率目标 | 超时时间 |
| -------- | ------- | ---------- | -------- |
| 单元测试 | Jest    | 90%        | 10分钟   |
| 集成测试 | Cypress | 各场景覆盖 | 30分钟   |
| AI测试   | 自定义  | 95%准确率  | N/A      |

### 缓存策略

```yaml
缓存配置:
  node_modules:
    - 基于 package-lock.json 的哈希
    - 加速依赖安装

  build缓存:
    - 基于 git SHA 的哈希
    - 加速增量构建
```

---

## 流程设计

### CI工作流程

```
代码提交 (git push/pull_request)
    ↓
触发CI流水线
    ↓
┌─────────────────────────────────────┐
│   并行执行 (可提高效率)              │
├─────────────────────────────────────┤
│ 1. 代码质量检查                      │
│    - Lint检查 (ESLint)              │
│    - 类型检查 (TypeScript)          │
│    - 复杂度分析                      │
│                                     │
│ 2. 安全扫描                         │
│    - SAST (Semgrep)                 │
│    - SCA (Trivy, Snyk)              │
│    - 密钥检测 (Gitleaks)           │
│                                     │
│ 3. 单元测试                         │
│    - Jest框架                       │
│    - 覆盖率≥90%                    │
│                                     │
│ 4. 集成测试                         │
│    - Cypress框架                    │
│    - 场景验证                       │
└─────────────────────────────────────┘
    ↓
质量门控评估 (所有检查必须通过)
    ↓
┌────────────────────────────────┐
│ 门控检查                        │
├────────────────────────────────┤
│ ✓ 无Critical漏洞               │
│ ✓ 无密钥泄露                   │
│ ✓ 代码覆盖率≥90%              │
│ ✓ 测试100%通过                │
│ ✓ License合规                  │
│ ✓ SBOM生成                     │
└────────────────────────────────┘
    ↓
成功 → 制品推送 → 进入CD流程
失败 → 通知开发者 → 等待修复
```

---

## 集成指南

### 与CI-CD流水线集成

```
CI (ci/目录)
    ↓
    定义: 代码质量、安全、测试标准
    输出: 通过质量门控的制品
    ↓
CI-CD (ci-cd/目录)
    ↓
    定义: 部署策略、交付流程
    输入: CI的制品
    输出: 已部署的应用
```

### 与Config集成

- **deployment-management.yaml**: 使用CI的构建产物进行部署
- **monitoring-alerts.yaml**: 监控CI构建成功率
- **project-config.yaml**: 项目级别的CI配置继承

### 与Compliance集成

- CI阶段执行时生成的证据支持合规审计
- stage3_pipeline_contract中的证据输出满足合规要求
- 审计日志支持SOC2/HIPAA等合规框架

---

## 最佳实践

### 1. 配置管理

- ✓ 使用版本控制管理所有CI配置
- ✓ 定期更新工具和依赖版本
- ✓ 实施配置变更审查流程
- ✓ 监控配置漂移

### 2. 性能优化

- ✓ 使用缓存加速构建 (node_modules, build)
- ✓ 并行执行独立任务
- ✓ 优化测试执行顺序 (快速失败原则)
- ✓ 减少不必要的重复步骤

### 3. 安全实践

- ✓ 使用最新版本的安全扫描工具
- ✓ 定期更新扫描规则
- ✓ 持续监控新出现的漏洞
- ✓ 建立漏洞修复SLA

### 4. 可观测性

- ✓ 收集详细的构建指标
- ✓ 实时监控构建状态
- ✓ 保留完整的审计日志
- ✓ 定期分析和优化

---

## 常见问题与排查

### 问题: 构建超时

**原因**: 测试或扫描耗时过长
**解决方案**:

1. 检查timeout配置是否合理
2. 优化测试用例执行顺序
3. 考虑启用并行执行
4. 分析性能瓶颈

### 问题: 安全扫描误报

**原因**: 扫描工具配置过严或规则不当
**解决方案**:

1. 调整扫描规则和排除列表
2. 更新扫描工具到最新版本
3. 建立false positive处理流程
4. 定期审查和优化规则

### 问题: 测试覆盖率不足

**原因**: 新增代码缺少测试
**解决方案**:

1. 在CI中强制进行覆盖率检查
2. 建立覆盖率目标递进计划
3. 定期分析覆盖率缺失点
4. 提供测试最佳实践指导

---

## 支持与维护

**CI支持团队**:

- 构建问题: ci-support@ai-architect-platform.com
- 测试问题: test-support@ai-architect-platform.com
- 安全问题: security@ai-architect-platform.com

**文档更新**: 2025年10月
**维护状态**: 活跃维护中

---

## 版本历史

| 版本  | 日期    | 变更                  |
| ----- | ------- | --------------------- |
| 1.0.0 | 2024-01 | 初始版本 - 完整CI配置 |
| 1.1.0 | 2024-06 | 增强安全扫描支持      |
| 1.2.0 | 2024-09 | 新增AI模型测试        |
| 1.3.0 | 2025-01 | 优化性能和合规支持    |

---

**最后更新**: 2025年11月3日
**文档维护者**: AI Architect Platform团队

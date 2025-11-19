# Automation Config 自动化配置 - 知识库文档

## 目录概述

`automation-config` 目录用于存储**平台级别的自动化配置文件**，定义整个 AI Architect Platform 的自动化流程、治理规则、供应链验证策略等关键配置。该目录是平台自动化能力的配置中心。

### 核心功能
- **自动化管理**: 配置自动化流程、机器人和决策引擎
- **治理控制**: 定义自动修复、演化引擎和策略执行规则
- **供应链安全**: 配置软件包验证、签名和 SBOM 生成策略
- **中央配置**: 集中管理所有自动化系统的配置参数
- **版本管理**: 跟踪配置变更历史和回滚能力

---

## 目录结构树

```
automation-config/
├── automation-config.json                 # 主自动化配置文件
└── KB.md                                  # 本知识库文档
```

**说明**: 当前目录结构简洁，仅包含一个主配置文件。随着项目发展，可能会扩展为：
```
automation-config/
├── automation-config.json                 # 主配置文件
├── governance/
│   ├── policies.json                      # 治理策略配置
│   ├── compliance-rules.json              # 合规规则
│   └── auto-healing-config.json           # 自动修复配置
├── supply-chain/
│   ├── verification-rules.json            # 验证规则
│   ├── signing-policies.json              # 签名策略
│   └── sbom-config.json                   # SBOM 配置
├── workflows/
│   ├── automation-flows.json              # 自动化流程定义
│   ├── triggers.json                      # 触发器配置
│   └── escalation-rules.json              # 升级规则
└── webhooks/
    └── webhook-endpoints.json             # Webhook 端点配置
```

---

## 文件详细说明

### 1. automation-config.json
**位置**: `/automation-config/automation-config.json`  
**类型**: JSON 配置文件  
**大小**: ~19 行  
**版本**: 1.0.0  
**格式**: JSON  

#### 功能说明
主配置文件定义了整个平台的自动化和治理策略。它是一个集中配置点，用于启用/禁用各个自动化功能模块。

#### 文件结构详解

```json
{
  "version": "1.0.0",                         // 配置版本号
  "automation": {
    "enabled": true,                          // 是否启用自动化
    "processes": [],                          // 自动化流程定义列表
    "bots": [],                               // 机器人配置列表
    "decisions": []                           // 自动决策规则列表
  },
  "governance": {
    "autoHealing": true,                      // 自动修复功能启用标志
    "evolutionEngine": true,                  // 系统演化引擎启用标志
    "policyEnforcement": true                 // 策略执行启用标志
  },
  "supplyChain": {
    "verification": true,                     // 软件包验证启用标志
    "signing": true,                          // 代码签名启用标志
    "sbomGeneration": true                    // SBOM 生成启用标志
  }
}
```

---

## 配置字段详解

### 1. version (配置版本)
**类型**: String  
**当前值**: "1.0.0"  
**用途**: 标识配置架构版本  
**升级规则**:
- 主版本号 (X.0.0): 架构不兼容的重大改变
- 次版本号 (X.Y.0): 新增功能，向后兼容
- 修订版本号 (X.Y.Z): Bug 修复

**示例升级路径**:
```
1.0.0 → 1.1.0 (增加新的自动化类型)
1.1.0 → 2.0.0 (重构配置架构)
```

---

### 2. automation (自动化配置)
**用途**: 定义自动化流程、机器人和决策规则  

#### 2.1 automation.enabled
**类型**: Boolean  
**当前值**: true  
**含义**: 
- `true`: 启用所有自动化功能
- `false`: 禁用自动化（仅用于维护或测试）

**生效范围**: 影响 processes、bots、decisions 的执行

#### 2.2 automation.processes
**类型**: Array<Process>  
**当前值**: [] (空列表)  
**用途**: 定义自动化流程  

**预期结构**:
```json
"processes": [
  {
    "id": "process-001",
    "name": "Auto-Deploy",
    "description": "自动部署流程",
    "enabled": true,
    "triggers": [
      {
        "type": "git-push",
        "branch": "main",
        "event": "push"
      }
    ],
    "steps": [
      {
        "name": "Build",
        "action": "npm run build",
        "onFailure": "stop"
      },
      {
        "name": "Test",
        "action": "npm run test",
        "onFailure": "stop"
      },
      {
        "name": "Deploy",
        "action": "kubectl apply -f manifests/",
        "onFailure": "rollback"
      }
    ],
    "notifications": {
      "onSuccess": ["slack://channel-id"],
      "onFailure": ["email://devops@company.com"]
    }
  }
]
```

**关键字段**:
- `id`: 流程唯一标识
- `triggers`: 触发条件（Git push、定时器、Webhook 等）
- `steps`: 顺序执行的步骤
- `notifications`: 成功/失败通知配置

---

#### 2.3 automation.bots
**类型**: Array<Bot>  
**当前值**: [] (空列表)  
**用途**: 定义自动化机器人行为  

**预期结构**:
```json
"bots": [
  {
    "id": "bot-001",
    "name": "PR-ReviewBot",
    "description": "自动化 PR 评审机器人",
    "enabled": true,
    "type": "review-automation",
    "triggers": [
      {
        "event": "pull_request",
        "action": "opened"
      }
    ],
    "actions": [
      {
        "type": "code-analysis",
        "tools": ["eslint", "sonarqube", "trivy"],
        "failThreshold": "medium"
      },
      {
        "type": "auto-approve",
        "condition": "allChecksPass && filesChanged < 50"
      },
      {
        "type": "notify",
        "channels": ["github-pr-comments", "slack"]
      }
    ]
  }
]
```

**常见机器人类型**:
- `review-automation`: 代码审查自动化
- `issue-automation`: Issue 管理自动化
- `deployment-automation`: 部署自动化
- `security-automation`: 安全检查自动化
- `maintenance-automation`: 维护任务自动化

---

#### 2.4 automation.decisions
**类型**: Array<Decision>  
**当前值**: [] (空列表)  
**用途**: 定义自动决策规则  

**预期结构**:
```json
"decisions": [
  {
    "id": "decision-001",
    "name": "AutoMergeDecision",
    "description": "自动合并 PR 的决策规则",
    "enabled": true,
    "conditions": [
      {
        "field": "pr.status",
        "operator": "equals",
        "value": "approved",
        "weight": 40
      },
      {
        "field": "ci.status",
        "operator": "equals",
        "value": "passed",
        "weight": 40
      },
      {
        "field": "test.coverage",
        "operator": "greaterThan",
        "value": 80,
        "weight": 20
      }
    ],
    "threshold": 80,                         // 决策分数阈值（0-100）
    "action": "merge",
    "escalation": {
      "enabled": true,
      "threshold": 50,
      "escalateTo": "team-leads"
    }
  }
]
```

**决策引擎特性**:
- **多条件评估**: 支持多个条件组合
- **加权评分**: 每个条件可设置权重
- **阈值判断**: 基于总分判断
- **自动升级**: 低于阈值时升级给人工审查

---

### 3. governance (治理配置)
**用途**: 定义系统级治理和合规策略  

#### 3.1 governance.autoHealing
**类型**: Boolean  
**当前值**: true  
**含义**: 启用自动修复功能  

**自动修复场景**:
```
系统检测到问题 → 自动诊断 → 自动修复 → 验证修复 → 上报结果
```

**修复规则示例**:
```json
{
  "autoHealing": {
    "enabled": true,
    "rules": [
      {
        "issue": "unhealthy-pod",
        "action": "restart-pod",
        "maxRetries": 3,
        "notification": "always"
      },
      {
        "issue": "high-memory-usage",
        "action": "scale-horizontally",
        "threshold": 85,
        "notification": "on-failure"
      },
      {
        "issue": "failed-deployment",
        "action": "rollback-previous",
        "timeWindow": "5m",
        "notification": "always"
      }
    ]
  }
}
```

**修复操作类型**:
- 自动重启（容器、服务、实例）
- 自动扩缩容（水平、垂直）
- 自动回滚（到前一个稳定版本）
- 自动清理（临时文件、缓存）
- 自动补丁（安全补丁、依赖更新）

---

#### 3.2 governance.evolutionEngine
**类型**: Boolean  
**当前值**: true  
**含义**: 启用系统演化引擎  

**演化引擎功能**:
- **自适应优化**: 根据性能指标自动优化
- **渐进更新**: 灰度发布和金丝雀部署
- **版本演进**: 自动升级依赖和组件
- **容量规划**: 根据使用趋势自动扩容

**演化策略示例**:
```json
{
  "evolutionEngine": {
    "enabled": true,
    "strategies": [
      {
        "type": "canary-deployment",
        "targetVersion": "2.0.0",
        "initialTraffic": 5,                 // 5% 流量
        "increment": 10,                     // 每次增加 10%
        "interval": "15m",                   // 每 15 分钟增加一次
        "rolbackCondition": "errorRate > 1%"
      },
      {
        "type": "automatic-scaling",
        "metric": "cpu-usage",
        "threshold": 70,
        "scaleUpIncrement": 2,               // 增加 2 个副本
        "scaleDownThreshold": 20
      }
    ]
  }
}
```

---

#### 3.3 governance.policyEnforcement
**类型**: Boolean  
**当前值**: true  
**含义**: 启用策略执行  

**策略执行框架**:
```
代码/部署 → 策略检查 → 合规/不合规 → 执行/阻止
```

**策略配置示例**:
```json
{
  "policyEnforcement": {
    "enabled": true,
    "policies": [
      {
        "id": "security-policy",
        "name": "安全策略",
        "rules": [
          {
            "name": "禁止硬编码密钥",
            "check": "no-hardcoded-secrets",
            "severity": "critical",
            "action": "block"
          },
          {
            "name": "必须进行代码审查",
            "check": "code-review-required",
            "severity": "high",
            "action": "block"
          }
        ]
      },
      {
        "id": "compliance-policy",
        "name": "合规策略",
        "rules": [
          {
            "name": "SBOM 生成验证",
            "check": "sbom-generated",
            "severity": "medium",
            "action": "warn"
          },
          {
            "name": "许可证合规检查",
            "check": "license-compliance",
            "severity": "high",
            "action": "block"
          }
        ]
      }
    ]
  }
}
```

**策略执行动作**:
- `block`: 阻止操作（严格执行）
- `warn`: 警告但允许（提示用户）
- `audit`: 仅记录（审计目的）
- `notify`: 通知相关人员（信息通知）

---

### 4. supplyChain (供应链安全配置)
**用途**: 定义供应链验证、签名和 SBOM 生成策略  

#### 4.1 supplyChain.verification
**类型**: Boolean  
**当前值**: true  
**含义**: 启用软件包验证  

**验证流程**:
```
接收软件包 → 完整性验证 → 签名验证 → 来源验证 → 通过/拒绝
```

**验证配置示例**:
```json
{
  "verification": {
    "enabled": true,
    "checks": [
      {
        "type": "checksum",
        "algorithm": "sha256",
        "required": true
      },
      {
        "type": "signature",
        "algorithm": "RSA-4096",
        "required": true,
        "trustedKeys": ["key-001", "key-002"]
      },
      {
        "type": "attestation",
        "format": "in-toto",
        "required": true,
        "policy": "slsa-l3"
      },
      {
        "type": "sbom",
        "format": "spdx",
        "required": true,
        "vulnerabilityCheck": true
      }
    ],
    "failureAction": "reject"                // 验证失败时拒绝
  }
}
```

**验证类型**:
- **校验和验证**: 哈希值匹配
- **签名验证**: 数字签名有效性
- **证明验证**: SLSA/in-toto 证明
- **SBOM 验证**: 物料清单完整性和漏洞检查

---

#### 4.2 supplyChain.signing
**类型**: Boolean  
**当前值**: true  
**含义**: 启用代码签名  

**签名流程**:
```
代码/制品 → 生成签名 → 添加证明 → 发布签名版本
```

**签名配置示例**:
```json
{
  "signing": {
    "enabled": true,
    "algorithms": [
      {
        "type": "rsa",
        "keySize": 4096,
        "hash": "sha256"
      },
      {
        "type": "ecdsa",
        "curve": "P-256",
        "hash": "sha256"
      }
    ],
    "targets": [
      {
        "type": "binary",
        "pattern": "dist/**/*.exe",
        "required": true
      },
      {
        "type": "container",
        "pattern": "registry/**",
        "required": true
      },
      {
        "type": "release",
        "pattern": "releases/**",
        "required": true
      }
    ],
    "attestation": {
      "enabled": true,
      "format": "in-toto",
      "predicateType": "slsa-provenance"
    }
  }
}
```

**签名目标**:
- 二进制文件
- 容器镜像
- 发布包
- 配置文件
- 文档

---

#### 4.3 supplyChain.sbomGeneration
**类型**: Boolean  
**当前值**: true  
**含义**: 启用 SBOM 自动生成  

**SBOM 生成流程**:
```
扫描依赖 → 收集信息 → 生成清单 → 验证合规 → 发布 SBOM
```

**SBOM 配置示例**:
```json
{
  "sbomGeneration": {
    "enabled": true,
    "format": "spdx",
    "version": "2.3",
    "schedules": [
      {
        "trigger": "on-build",
        "immediate": true
      },
      {
        "trigger": "on-release",
        "immediate": true
      },
      {
        "trigger": "scheduled",
        "frequency": "daily",
        "time": "02:00 UTC"
      }
    ],
    "components": {
      "includeDevDependencies": true,
      "includeLicenses": true,
      "includeVulnerabilities": true,
      "includePatchData": true
    },
    "tools": [
      {
        "name": "syft",
        "enabled": true,
        "options": ["--scope all-layers"]
      },
      {
        "name": "cyclonedx",
        "enabled": true,
        "format": "json"
      }
    ],
    "validation": {
      "checkMissingComponents": true,
      "validateLicenses": true,
      "checkVulnerabilities": true
    }
  }
}
```

**SBOM 覆盖范围**:
- 应用程序依赖
- 系统库
- Docker 镜像层
- 构建工具
- 运行时环境

---

## 配置管理流程

### 1. 配置创建流程
```
需求分析 → 设计方案 → 编写配置 → 验证格式 → 测试功能 → 版本控制 → 部署
```

### 2. 配置变更流程
```
提交更改 → 代码审查 → 验证兼容性 → 分阶段发布 → 监控效果 → 回滚机制
```

### 3. 配置验证
```bash
# 验证 JSON 格式
jq . automation-config.json

# 验证配置架构
ajv validate -s schema.json -d automation-config.json

# 验证配置的完整性
./scripts/validate-config.sh automation-config.json
```

---

## 配置最佳实践

### 1. 版本控制
- 所有配置文件都应纳入 Git 版本控制
- 使用语义化版本号
- 每次修改都有清晰的提交信息

```bash
git log --oneline automation-config/automation-config.json
```

### 2. 配置分层
```
全局配置 (Global)
    ↓
环境配置 (Prod/Staging/Dev)
    ↓
服务配置 (Service-specific)
    ↓
功能配置 (Feature-specific)
```

### 3. 环境特定配置
```
automation-config.json          # 全局默认配置
automation-config.prod.json     # 生产环境覆盖
automation-config.staging.json  # 预发布环境覆盖
automation-config.dev.json      # 开发环境覆盖
```

### 4. 配置即代码 (ConfigAsCode)
```yaml
# 配置应该满足以下原则
- Versioned: 版本控制
- Reviewable: 可审查
- Testable: 可测试
- Monitorable: 可监控
- Auditable: 可审计
```

---

## 配置应用场景

### 场景 1: CI/CD 自动化
```json
{
  "automation": {
    "enabled": true,
    "processes": [
      {
        "id": "ci-pipeline",
        "triggers": [{ "type": "git-push", "branch": "main" }],
        "steps": [
          { "name": "checkout", "action": "git checkout" },
          { "name": "build", "action": "npm run build" },
          { "name": "test", "action": "npm run test" },
          { "name": "deploy", "action": "kubectl apply -f manifests/" }
        ]
      }
    ]
  }
}
```

### 场景 2: 安全自动化
```json
{
  "automation": {
    "enabled": true,
    "bots": [
      {
        "id": "security-bot",
        "type": "security-automation",
        "triggers": [{ "event": "pull_request", "action": "opened" }],
        "actions": [
          { "type": "sast-scan", "tools": ["sonarqube", "semgrep"] },
          { "type": "dependency-check", "tools": ["snyk", "trivy"] },
          { "type": "secret-scan", "tools": ["gitleaks"] }
        ]
      }
    ]
  }
}
```

### 场景 3: 供应链安全
```json
{
  "supplyChain": {
    "verification": true,
    "signing": true,
    "sbomGeneration": true
  },
  "governance": {
    "policyEnforcement": true
  }
}
```

---

## 与其他模块的关系

### 依赖关系
```
automation-config/
    ├─→ automation-data/          (数据和状态)
    ├─→ artifacts/                (构建产物)
    ├─→ .github/workflows/        (CI/CD 实现)
    └─→ architect/               (系统架构)
```

### 相关配置文件位置
- **CI/CD 工作流**: `.github/workflows/`
- **自动化数据**: `automation-data/`
- **构建制品**: `artifacts/`
- **系统架构**: `architect/`

---

## 监控和日志

### 配置应用监控
```bash
# 查看配置应用状态
kubectl get configmap automation-config

# 查看配置变更日志
git log --follow -- automation-config/automation-config.json

# 监控自动化执行
kubectl logs -l app=automation-controller
```

### 重要指标
- 自动化成功率
- 平均处理时间
- 策略违规率
- 修复成功率

---

## 故障排除

### 常见问题

**Q: 配置文件格式错误**
```bash
# 使用 jq 检查 JSON 格式
jq . automation-config.json

# 输出错误信息
jq . automation-config.json 2>&1 | head -20
```

**Q: 自动化流程未生效**
```bash
# 检查配置是否被正确加载
kubectl get configmap automation-config -o yaml

# 重启自动化控制器
kubectl rollout restart deployment automation-controller

# 查看日志
kubectl logs -f deployment/automation-controller
```

**Q: 策略执行有延迟**
```bash
# 检查处理队列
kubectl top pod -l app=automation-controller

# 增加副本数
kubectl scale deployment automation-controller --replicas=3
```

---

## 扩展和集成

### 添加新的自动化流程
1. 在 `automation.processes` 数组中添加新项
2. 定义 `triggers` 和 `steps`
3. 配置 `notifications`
4. 更新 `kubernetes` 配置
5. 测试和验证

### 添加新的治理策略
1. 在 `governance.policies` 中定义新策略
2. 指定检查规则和执行动作
3. 配置严重级别和通知
4. 在策略引擎中注册
5. 测试合规性

### 添加新的供应链验证
1. 在 `supplyChain.verification.checks` 中添加
2. 定义验证算法和必需的信任标识
3. 配置失败处理方式
4. 更新文档
5. 部署和监控

---

## 相关文档

- [automation-data - 自动化数据知识库](../automation-data/KB.md)
- [artifacts - 构建制品知识库](../artifacts/KB.md)
- [CI/CD 工作流配置](.github/workflows/)
- [系统架构文档](../architect/)

---

## 支持和反馈

配置相关问题，请联系：
- **自动化问题**: automation@ai-architect-platform.com
- **治理问题**: governance@ai-architect-platform.com
- **供应链问题**: supply-chain@ai-architect-platform.com

---

*知识库最后更新: 2025年11月3日*  
*版本: 1.0*

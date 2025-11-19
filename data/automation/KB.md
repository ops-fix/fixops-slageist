# Automation Data 自动化数据 - 知识库文档

## 目录概述

`automation-data` 目录用于存储**自动化流程的数据和运行时状态**，包括自动化工作流定义、变量、触发器配置、执行状态、历史数据等。该目录是自动化系统的**数据中心**。

### 核心功能
- **流程定义**: 存储自动化工作流和步骤定义
- **状态管理**: 记录自动化执行的运行时状态
- **数据存储**: 保存自动化过程中的变量和中间数据
- **历史追踪**: 记录自动化执行的完整历史
- **触发器配置**: 定义自动化触发条件和事件
- **元数据**: 存储创建时间、作者、版本等信息

---

## 目录结构树

```
automation-data/
├── invoice-automation.json                # 发票自动化流程定义
└── KB.md                                  # 本知识库文档
```

**说明**: 当前目录结构简洁，仅包含一个发票自动化示例流程。随着项目发展，可能会扩展为：
```
automation-data/
├── invoice-automation.json                # 发票自动化流程
├── workflows/
│   ├── approval-workflow.json             # 审批工作流
│   ├── deployment-workflow.json           # 部署工作流
│   ├── scaling-workflow.json              # 扩缩容工作流
│   └── incident-response-workflow.json    # 事件响应工作流
├── execution-state/
│   ├── current/                           # 当前执行状态
│   │   ├── workflow-001-state.json        # 工作流运行时状态
│   │   └── variables-001.json             # 工作流变量
│   ├── history/                           # 执行历史
│   │   ├── 2025-11-01/
│   │   ├── 2025-11-02/
│   │   └── 2025-11-03/
│   └── metrics/
│       └── execution-metrics.json         # 执行指标
├── triggers/
│   ├── scheduled-triggers.json            # 定时触发器配置
│   ├── event-triggers.json                # 事件触发器配置
│   └── webhook-triggers.json              # Webhook 触发器配置
└── archived/
    └── old-workflows/                     # 已弃用的旧工作流
```

---

## 文件详细说明

### 1. invoice-automation.json
**位置**: `/automation-data/invoice-automation.json`  
**类型**: JSON 工作流定义文件  
**大小**: ~12 行  
**创建时间**: 2025-11-01T19:32:45.326Z  
**作者**: automation-cli  

#### 功能说明
定义了一个自动化工作流，用于处理发票自动化流程。这是自动化系统的工作流描述文件，用于描述自动化任务的步骤、触发条件和执行配置。

#### 文件结构详解

```json
{
  "name": "invoice-automation",              // 工作流名称
  "version": "1.0.0",                        // 工作流版本
  "description": "自动化流程",               // 工作流描述
  "triggers": [],                            // 触发器列表（当前为空）
  "steps": [],                               // 工作流步骤（当前为空）
  "variables": {},                           // 工作流变量（当前为空）
  "metadata": {
    "created": "2025-11-01T19:32:45.326Z",  // 创建时间戳
    "author": "automation-cli"               // 创建者
  }
}
```

---

## 字段详解

### 1. name (工作流名称)
**类型**: String  
**当前值**: "invoice-automation"  
**用途**: 唯一标识工作流  

**命名规则**:
- 使用小写字母和中划线
- 格式: `{domain}-{process}-{automation}`
- 示例:
  - `invoice-automation` - 发票处理自动化
  - `approval-workflow` - 审批流程自动化
  - `deployment-automation` - 部署自动化
  - `incident-response` - 事件响应自动化

**最佳实践**:
```
invoice-automation         ✓ (好：清晰简洁)
InvoiceAutomation         ✗ (不好：混合大小写)
invoice_automation        ✗ (不好：使用下划线)
auto-process-invoice      ✓ (好：动作+对象)
```

---

### 2. version (版本号)
**类型**: String  
**当前值**: "1.0.0"  
**格式**: 语义化版本控制 (Semantic Versioning)  

**版本规则**:
- **主版本 (X)**: 不兼容的修改
- **次版本 (Y)**: 向后兼容的功能新增
- **修订版本 (Z)**: 向后兼容的 Bug 修复

**版本演进示例**:
```
1.0.0 → 初始版本
1.0.1 → Bug 修复
1.1.0 → 新增功能（向后兼容）
2.0.0 → 重大变更（可能不兼容）
```

**版本管理规则**:
- 每次修改都应更新版本号
- 主版本号变更需要迁移计划
- 废弃功能需要提前通知
- 保留至少最近 3 个版本

---

### 3. description (描述)
**类型**: String  
**当前值**: "自动化流程"  
**用途**: 简述工作流的目的和功能  

**描述模板**:
```
{动作} {对象} 的 {工作流类型}
```

**示例**:
```
"自动化发票处理流程"
"自动化部署工作流，包含构建、测试、部署阶段"
"自动化事件响应工作流，处理生产环境告警"
```

---

### 4. triggers (触发器)
**类型**: Array<Trigger>  
**当前值**: [] (空列表)  
**用途**: 定义工作流的触发条件  

**触发器类型和结构**:

#### 4.1 时间触发器 (Scheduled Trigger)
```json
{
  "id": "trigger-001",
  "type": "scheduled",
  "name": "Daily Invoice Processing",
  "enabled": true,
  "schedule": {
    "frequency": "daily",
    "time": "02:00 UTC",
    "timezone": "UTC"
  },
  "metadata": {
    "description": "每天凌晨2点处理发票"
  }
}
```

**时间频率选项**:
- `once` - 一次性
- `hourly` - 每小时
- `daily` - 每天
- `weekly` - 每周
- `monthly` - 每月
- `cron` - Cron 表达式

#### 4.2 事件触发器 (Event Trigger)
```json
{
  "id": "trigger-002",
  "type": "event",
  "name": "Invoice File Upload",
  "enabled": true,
  "event": {
    "source": "s3",
    "bucket": "invoice-uploads",
    "eventTypes": ["s3:ObjectCreated:*"],
    "keyFilter": "*.pdf"
  },
  "metadata": {
    "description": "当 S3 上传 PDF 发票时触发"
  }
}
```

**常见事件源**:
- `git` - Git 推送事件
- `s3` - AWS S3 对象事件
- `webhook` - Webhook 调用
- `api` - API 调用
- `database` - 数据库变更
- `message-queue` - 消息队列事件

#### 4.3 Webhook 触发器
```json
{
  "id": "trigger-003",
  "type": "webhook",
  "name": "External System Notification",
  "enabled": true,
  "webhook": {
    "path": "/webhook/invoice-automation",
    "method": "POST",
    "secretToken": "webhook-secret-token",
    "payloadValidation": true
  },
  "metadata": {
    "description": "外部系统调用触发自动化"
  }
}
```

#### 4.4 手动触发器
```json
{
  "id": "trigger-004",
  "type": "manual",
  "name": "Manual Trigger",
  "enabled": true,
  "roles": ["admin", "automation-operator"],
  "metadata": {
    "description": "由授权用户手动触发"
  }
}
```

**触发器配置最佳实践**:
- 为每个触发器设置唯一 ID
- 定义清晰的触发条件
- 配置失败重试策略
- 设置限流和速率限制
- 记录触发日志

---

### 5. steps (工作流步骤)
**类型**: Array<Step>  
**当前值**: [] (空列表)  
**用途**: 定义工作流顺序执行的步骤  

**步骤结构**:
```json
{
  "id": "step-001",
  "name": "Extract Invoice",
  "type": "extract",
  "enabled": true,
  "action": "extract-pdf-content",
  "input": {
    "file": "${trigger.payload.file}",
    "format": "json"
  },
  "output": {
    "extractedData": "output.data"
  },
  "timeout": 300,                          // 超时时间（秒）
  "retryPolicy": {
    "maxRetries": 3,
    "backoffMultiplier": 2,
    "initialDelay": 1000                   // 初始延迟（毫秒）
  },
  "errorHandling": {
    "onFailure": "continue",               // continue / stop / rollback
    "fallback": "manual-review"
  },
  "notifications": {
    "onSuccess": ["log"],
    "onFailure": ["email", "slack"]
  }
}
```

**常见步骤类型**:

#### 5.1 提取步骤 (Extract Step)
```json
{
  "type": "extract",
  "action": "extract-pdf-content",
  "input": { "file": "${trigger.file}" }
}
```

#### 5.2 转换步骤 (Transform Step)
```json
{
  "type": "transform",
  "action": "transform-to-structured",
  "input": { "data": "${step-001.output.data}" },
  "transformation": {
    "format": "json",
    "schema": "invoice-schema-v1"
  }
}
```

#### 5.3 验证步骤 (Validation Step)
```json
{
  "type": "validation",
  "action": "validate-invoice",
  "input": { "invoice": "${step-002.output.data}" },
  "rules": {
    "schema": "invoice-schema-v1",
    "customRules": ["amount > 0", "invoice_date <= today"]
  }
}
```

#### 5.4 处理步骤 (Processing Step)
```json
{
  "type": "processing",
  "action": "process-invoice",
  "input": { "invoice": "${step-003.output.data}" },
  "output": { "processedResult": "output.result" }
}
```

#### 5.5 批准步骤 (Approval Step)
```json
{
  "type": "approval",
  "action": "require-approval",
  "input": { "invoice": "${step-004.output.result}" },
  "approvers": ["finance-manager", "controller"],
  "timeout": 86400,                        // 24 小时
  "escalation": {
    "afterDays": 2,
    "escalateTo": "cfo"
  }
}
```

#### 5.6 通知步骤 (Notification Step)
```json
{
  "type": "notification",
  "action": "send-notification",
  "channels": ["email", "slack", "teams"],
  "message": "Invoice processed: ${step-004.output.result.invoice_id}",
  "recipients": ["${trigger.payload.submitter}"]
}
```

#### 5.7 条件步骤 (Conditional Step)
```json
{
  "type": "conditional",
  "condition": "${step-003.output.isValid} == true",
  "onTrue": {
    "nextStep": "step-004"                 // 转到处理步骤
  },
  "onFalse": {
    "nextStep": "step-006"                 // 转到手动审查步骤
  }
}
```

#### 5.8 并行步骤 (Parallel Step)
```json
{
  "type": "parallel",
  "steps": ["step-004", "step-005"],       // 并行执行
  "joinStrategy": "all",                   // all / any / first
  "joinTimeout": 600
}
```

**步骤配置最佳实践**:
- 步骤名称清晰且有意义
- 每个步骤单一职责
- 配置适当的超时时间
- 实现错误处理和重试
- 记录关键步骤的输入输出

---

### 6. variables (工作流变量)
**类型**: Object  
**当前值**: {} (空对象)  
**用途**: 定义工作流使用的变量和参数  

**变量定义示例**:
```json
{
  "variables": {
    "invoice_types": {
      "type": "array",
      "default": ["standard", "credit-note"],
      "description": "支持的发票类型"
    },
    "max_amount": {
      "type": "number",
      "default": 100000,
      "description": "发票最大金额限额"
    },
    "approval_required": {
      "type": "boolean",
      "default": true,
      "description": "是否需要批准"
    },
    "notification_email": {
      "type": "string",
      "default": "finance@company.com",
      "description": "通知邮箱"
    },
    "processing_timeout": {
      "type": "integer",
      "default": 300,
      "description": "处理超时（秒）"
    }
  }
}
```

**变量作用域**:
- **全局变量**: 在整个工作流中访问
- **步骤变量**: 仅在特定步骤中访问
- **环境变量**: 从运行环境继承
- **触发器变量**: 从触发器事件获取

**变量引用格式**:
```
${workflow.variable_name}      # 工作流级别变量
${step-001.output.field_name}  # 步骤输出
${trigger.payload.field_name}  # 触发器载荷
${env.ENV_VAR_NAME}            # 环境变量
```

---

### 7. metadata (元数据)
**类型**: Object  
**用途**: 记录工作流的创建和维护信息  

**元数据字段**:
```json
{
  "metadata": {
    "created": "2025-11-01T19:32:45.326Z",      // 创建时间（ISO 8601）
    "author": "automation-cli",                  // 创建者
    "lastModified": "2025-11-02T10:15:30.000Z",  // 最后修改时间
    "lastModifiedBy": "admin-user",              // 最后修改者
    "owner": "finance-team",                     // 所有者
    "tags": ["invoice", "automation", "finance"],// 标签
    "documentation": "https://docs.company.com/invoice-automation",  // 文档链接
    "slackChannel": "#finance-automation",       // 相关 Slack 频道
    "escalationContacts": [                      // 升级联系人
      {"name": "Finance Manager", "email": "fm@company.com"},
      {"name": "Controller", "email": "controller@company.com"}
    ]
  }
}
```

---

## 自动化流程生命周期

### 1. 创建阶段 (Creation)
```
需求分析 → 流程设计 → 步骤实现 → 变量定义 → 触发器配置
```

**输出**: 工作流定义文件

### 2. 配置阶段 (Configuration)
```
环境配置 → 权限设置 → 通知配置 → 限流设置 → 参数调优
```

**输出**: 完整的配置

### 3. 测试阶段 (Testing)
```
单步测试 → 端到端测试 → 负载测试 → 故障恢复测试
```

**输出**: 测试报告

### 4. 部署阶段 (Deployment)
```
灰度发布 → 金丝雀部署 → 全量发布 → 监控告警
```

**输出**: 生产流程

### 5. 运行阶段 (Execution)
```
触发 → 步骤执行 → 状态跟踪 → 结果记录 → 通知反馈
```

**输出**: 执行记录和数据

### 6. 维护阶段 (Maintenance)
```
监控运行 → 性能优化 → Bug 修复 → 版本升级
```

**输出**: 优化后的流程

### 7. 归档阶段 (Archival)
```
使用评估 → 计划废弃 → 迁移替代 → 最终归档
```

**输出**: 归档记录

---

## 运行时状态管理

### 执行状态类型
```
PENDING     → 等待执行
RUNNING     → 正在执行
PAUSED      → 已暂停
COMPLETED   → 已完成
FAILED      → 已失败
ROLLED_BACK → 已回滚
CANCELLED   → 已取消
```

### 状态转移图
```
[PENDING] → [RUNNING] → [COMPLETED]
              ↓           ↑
             [FAILED] → [ROLLED_BACK]
              
[RUNNING] → [PAUSED] → [RUNNING] → [COMPLETED]
          
[RUNNING] → [CANCELLED]
```

### 运行时状态文件示例
```json
{
  "workflowId": "invoice-automation-001",
  "executionId": "exec-20251103-001",
  "status": "RUNNING",
  "startTime": "2025-11-03T10:30:00Z",
  "currentStep": "step-002",
  "progress": {
    "totalSteps": 6,
    "completedSteps": 2,
    "percentage": 33
  },
  "variables": {
    "invoice_id": "INV-2025-001",
    "extracted_amount": 5000,
    "is_valid": true
  },
  "stepExecutions": [
    {
      "stepId": "step-001",
      "status": "COMPLETED",
      "startTime": "2025-11-03T10:30:00Z",
      "endTime": "2025-11-03T10:30:05Z",
      "duration": 5
    },
    {
      "stepId": "step-002",
      "status": "RUNNING",
      "startTime": "2025-11-03T10:30:05Z"
    }
  ]
}
```

---

## 数据持久化策略

### 存储层次
```
运行时内存    → 执行状态缓存
   ↓
实时数据库    → 当前执行跟踪
   ↓
持久化存储    → 历史数据（JSON 文件或数据库）
   ↓
归档存储      → 年度归档（压缩、加密）
```

### 历史数据保留策略
```
最近 1 天  → 内存缓存（快速查询）
最近 30 天 → 热存储（数据库）
最近 1 年  → 冷存储（S3/NAS）
> 1 年    → 归档存储（加密压缩）
```

### 数据清理规则
```bash
# 自动清理规则
- 清理 FAILED 执行记录：保留 30 天
- 清理 CANCELLED 记录：保留 7 天
- 清理临时变量：执行完成后清理
- 压缩历史日志：按月压缩
```

---

## 监控和指标

### 关键指标
- **执行成功率**: 成功 / 总执行数
- **平均执行时间**: 所有执行的平均耗时
- **步骤失败率**: 各步骤的失败率
- **触发频率**: 每日/每月触发次数
- **错误率**: 错误 / 总执行数

### 告警规则
```
成功率 < 95%        → 警告
平均耗时 > SLA 值   → 预警
连续失败 > 3 次     → 严重告警
触发器失败          → 严重告警
数据存储接近满      → 警告
```

---

## 与其他模块的关系

### 依赖关系
```
automation-data/
    ├─→ automation-config/        (配置定义)
    ├─→ artifacts/                (构建产物)
    └─→ 执行引擎                  (运行时执行)
```

### 数据流向
```
[触发器] → [工作流执行] → [步骤执行] → [状态记录] → [历史存储]
   ↓           ↓             ↓            ↓             ↓
automation-  automation-   execution-  automation-  archived-
 data/        data/         state/      data/       data/
triggers    workflows    current/     history/
```

---

## 最佳实践

### 1. 工作流设计
- **单一职责**: 每个步骤只做一件事
- **解耦设计**: 步骤之间低耦合
- **可重用组件**: 抽象通用步骤
- **清晰的错误处理**: 定义所有可能的失败路径
- **完整的日志**: 记录关键信息

### 2. 数据管理
- **敏感数据加密**: 密钥、密码等敏感信息加密
- **数据验证**: 每个步骤验证输入数据
- **数据版本化**: 跟踪数据变更历史
- **定期备份**: 备份历史数据
- **访问控制**: 限制数据访问权限

### 3. 性能优化
- **并行执行**: 使用并行步骤加速
- **缓存结果**: 缓存中间结果避免重复计算
- **异步处理**: 使用异步处理长耗时操作
- **批量处理**: 合并多个请求
- **资源限制**: 设置合理的超时和限流

### 4. 故障处理
- **自动重试**: 配置重试策略
- **优雅降级**: 定义降级方案
- **人工干预**: 关键步骤配置批准
- **日志记录**: 记录所有失败信息
- **告警通知**: 及时通知相关人员

---

## 常见场景实现

### 场景 1: 定时任务
```json
{
  "name": "daily-data-sync",
  "triggers": [
    {
      "type": "scheduled",
      "frequency": "daily",
      "time": "02:00 UTC"
    }
  ],
  "steps": [
    {"name": "extract", "type": "extract"},
    {"name": "transform", "type": "transform"},
    {"name": "load", "type": "processing"}
  ]
}
```

### 场景 2: 事件驱动
```json
{
  "name": "file-processing",
  "triggers": [
    {
      "type": "event",
      "source": "s3",
      "eventTypes": ["s3:ObjectCreated:*"]
    }
  ],
  "steps": [
    {"name": "process-file", "type": "processing"},
    {"name": "notify", "type": "notification"}
  ]
}
```

### 场景 3: 审批工作流
```json
{
  "name": "approval-workflow",
  "steps": [
    {"name": "submit", "type": "processing"},
    {"name": "approve", "type": "approval"},
    {"name": "execute", "type": "processing"}
  ]
}
```

---

## 故障排除

### 常见问题

**Q: 工作流无法启动？**
```bash
# 检查触发器配置
jq '.triggers' automation-data.json

# 检查工作流状态
curl http://automation-api/workflows/invoice-automation

# 查看执行日志
curl http://automation-api/executions?workflow=invoice-automation&limit=10
```

**Q: 步骤执行超时？**
```bash
# 检查超时设置
jq '.steps[] | {name, timeout}' automation-data.json

# 查看步骤性能
curl http://automation-api/metrics?step=step-001

# 调整超时时间
# 更新 steps[].timeout 值
```

**Q: 数据丢失？**
```bash
# 检查备份
ls -la automation-data/archived/

# 恢复备份
cp automation-data/archived/backup-20251102.tar.gz ./
tar -xzf backup-20251102.tar.gz
```

---

## 版本升级指南

### 升级检查清单
- [ ] 备份当前工作流
- [ ] 更新 version 字段
- [ ] 测试新步骤
- [ ] 更新文档
- [ ] 灰度发布新版本
- [ ] 监控执行情况
- [ ] 如有问题立即回滚

### 版本兼容性
```
1.0.0 → 1.0.x  (兼容)
1.0.0 → 1.x.0  (兼容，可能需要参数调整)
1.0.0 → 2.0.0  (不兼容，需要迁移)
```

---

## 相关文档

- [automation-config - 自动化配置知识库](../automation-config/KB.md)
- [artifacts - 构建制品知识库](../artifacts/KB.md)
- 工作流执行 API 文档
- 监控和告警配置指南

---

## 支持和反馈

自动化数据相关问题，请联系：
- **工作流问题**: workflows@ai-architect-platform.com
- **数据问题**: data-support@ai-architect-platform.com
- **性能问题**: performance@ai-architect-platform.com

---

*知识库最后更新: 2025年11月3日*  
*版本: 1.0*

# GitHub Actions 工作流中心

✅ 名稱使用準則

1. 檔案與資料夾命名（必須小寫）
- 在 GitHub、Kubernetes、Docker、CI/CD workflows、Unix 系統中，檔案與資料夾名稱通常要求全小寫，並使用 - 或 _ 分隔。
- ✅ 建議：fixops-slageist 作為資料夾、模組、workflow、container 名稱。

2. 識別字、metadata、CLI 名稱（可混合大小寫）
- 在 metadata.yaml、CLI 工具、dashboard 標題、PR 標籤中，可以使用大小寫混合，尤其是為了可讀性與品牌感。
- ✅ 建議：FixOpsSLAgeist 作為 agent 名稱、CLI banner、Grafana dashboard 標題。

3. 程式碼中的 class、struct、type 名稱（PascalCase）
- 在 TypeScript、Go、Python 中，類別與結構體通常使用 PascalCase。
- ✅ 建議：FixOpsSLAgeist 作為 struct/class 名稱。

---

🧬 建議命名策略

| 用途 | 建議命名 |
|------|----------|
| 資料夾 | fixops-slageist/ |
| workflow | .github/workflows/fixops-slageist.yaml |
| CLI | FixOpsSLAgeist（顯示名稱），fixops-slageist（執行檔） |
| metadata | id: fixops-slageist，name: FixOpsSLAgeist |
| dashboard | FixOpsSLAgeist SLA Overview |
| struct/class | FixOpsSLAgeist |

---

## 🎯 概述
本目录包含 AI Architect Platform 的所有 GitHub Actions 工作流配置，实现自动化 CI/CD、安全扫描、合规检查和 AI 治理。

## 📁 目录结构
```
.github/
├── workflows/                 # GitHub Actions 工作流
│   ├── ci-pipeline.yml       # 持续集成流水线
│   ├── security-scan.yml     # 安全扫描
│   ├── compliance-check.yml  # 合规检查
│   ├── supply-chain-security.yml # 供应链安全
│   ├── drift-detection.yml   # 漂移检测
│   └── ai-governance-events.yml # AI 治理事件
├── actions/                  # 自定义 GitHub Actions
│   └── action-workflow-linter/ # 工作流语法检查
└── README.md                # 本文档
```

## 🔧 核心工作流

### 持续集成 (CI)
- **ci-pipeline.yml**: 完整的代码质量检查、单元测试、构建打包
- **触发条件**: push 到 main/develop 分支，pull request

### 安全扫描
- **security-scan.yml**: SAST、SCA、容器安全扫描
- **触发条件**: 每日定时 + push/pull request

### 合规检查
- **compliance-check.yml**: 策略验证、架构合规、AI 治理审计
- **触发条件**: 每周定时 + push 到 main 分支

### 供应链安全
- **supply-chain-security.yml**: SBOM 生成、数字签名、制品验证
- **触发条件**: 发布时自动执行

### AI 治理事件
- **ai-governance-events.yml**: AI 治理事件处理、策略执行、演化触发
- **触发条件**: 定时执行 + 手动触发

## 🚀 使用指南

### 手动触发工作流
```bash
# 触发安全扫描
gh workflow run security-scan.yml

# 触发合规检查
gh workflow run compliance-check.yml

# 触发 AI 治理事件
gh workflow run ai-governance-events.yml --field event-type=evolution-trigger
```

### 工作流监控
```bash
# 查看工作流状态
gh run list --workflow=ci-pipeline.yml

# 查看工作流日志
gh run view <run-id> --log
```

## 🔒 安全要求

### 权限管理
- 工作流使用最小权限原则
- 敏感操作需要人工审批
- 关键工作流需要代码所有者审查

### 密钥管理
- 所有密钥通过 GitHub Secrets 管理
- 密钥自动轮换
- 访问日志审计

## 📊 监控和告警

### 工作流指标
- 执行成功率
- 平均执行时间
- 资源消耗
- 失败原因分析

### 告警规则
- 关键工作流失败
- 安全扫描发现高危漏洞
- 合规检查不通过
- 供应链完整性验证失败

## 🔄 维护指南

### 工作流更新
1. 在工作流文件中进行修改
2. 创建 pull request
3. 通过代码审查
4. 合并到主分支

### 故障排除
```bash
# 检查工作流语法
gh workflow view ci-pipeline.yml

# 调试工作流执行
gh run view --log --exit-status <run-id>
```

## 🌟 最佳实践

### 工作流设计
- 保持工作流简洁和模块化
- 使用可重用的工作流
- 实现适当的超时和重试机制
- 包含完整的错误处理

### 性能优化
- 使用缓存加速构建
- 并行执行独立任务
- 优化 Docker 镜像大小
- 减少不必要的步骤

## 📞 支持

如有工作流相关问题，请联系：
- **技术问题**: tech-support@ai-architect-platform.com
- **安全问题**: security@ai-architect-platform.com
- **合规问题**: compliance@ai-architect-platform.com

---
*最后更新: 2025年10月*

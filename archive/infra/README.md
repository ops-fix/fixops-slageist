# 基础设施治理中心

## 🎯 概述
本目录包含 AI Architect Platform 的基础设施治理配置，通过标准化模板、策略执行和自动化运维，实现企业级基础设施的合规性、安全性和可靠性管理。

## 📁 目录结构
```
infra/
├── terraform/                     # Terraform 配置
│   ├── modules/                  # 可重用模块
│   ├── environments/             # 环境配置
│   └── state/                   # 状态管理
├── cloudformation/               # CloudFormation 模板
│   ├── stacks/                  # 堆栈定义
│   ├── templates/               # 模板文件
│   └── parameters/              # 参数配置
├── pulumi/                      # Pulumi 配置
│   ├── stacks/                 # 堆栈定义
│   ├── components/             # 组件定义
│   └── config/                # 配置管理
├── ansible/                    # Ansible 配置
│   ├── playbooks/             # 剧本文件
│   ├── roles/                # 角色定义
│   └── inventories/          # 库存管理
└── README.md                 # 本文档
```

## 🔧 核心基础设施模块

### Terraform 基础模块
```hcl
# infra/terraform/modules/base-network/main.tf
/**
 * 基础网络模块
 * 提供标准化的VPC、子网、路由表等网络资源
 */

variable "vpc_cidr" {
  description = "VPC的CIDR块"
  type        = string
  default     = "10.0.0.0/16"
}

variable "environment" {
  description = "部署环境"
  type        = string
  validation {
    condition     = contains(["development", "staging", "production"], var.environment)
    error_message = "环境必须是 development、staging 或 production"
  }
}

resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name        = "vpc-${var.environment}"
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

resource "aws_subnet" "private" {
  count             = 3
  vpc_id            = aws_vpc.main.id
  cidr_block        = cidrsubnet(var.vpc_cidr, 8, count.index)
  availability_zone = element(data.aws_availability_zones.available.names, count.index)

  tags = {
    Name        = "subnet-private-${count.index + 1}-${var.environment}"
    Environment = var.environment
    Type        = "private"
    ManagedBy   = "terraform"
  }
}

resource "aws_subnet" "public" {
  count                   = 3
  vpc_id                  = aws_vpc.main.id
  cidr_block              = cidrsubnet(var.vpc_cidr, 8, count.index + 10)
  availability_zone       = element(data.aws_availability_zones.available.names, count.index)
  map_public_ip_on_launch = true

  tags = {
    Name        = "subnet-public-${count.index + 1}-${var.environment}"
    Environment = var.environment
    Type        = "public"
    ManagedBy   = "terraform"
  }
}

# 输出定义
output "vpc_id" {
  description = "VPC ID"
  value       = aws_vpc.main.id
}

output "private_subnet_ids" {
  description = "私有子网ID列表"
  value       = aws_subnet.private[*].id
}

output "public_subnet_ids" {
  description = "公共子网ID列表"
  value       = aws_subnet.public[*].id
}
```

### Kubernetes 集群模块
```hcl
# infra/terraform/modules/eks-cluster/main.tf
/**
 * EKS 集群模块
 * 提供标准化的Kubernetes集群配置
 */

resource "aws_eks_cluster" "main" {
  name     = "eks-${var.environment}"
  role_arn = aws_iam_role.eks_cluster.arn
  version  = "1.28"

  vpc_config {
    subnet_ids = concat(var.private_subnet_ids, var.public_subnet_ids)
  }

  enabled_cluster_log_types = ["api", "audit", "authenticator", "controllerManager", "scheduler"]

  tags = {
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

resource "aws_eks_node_group" "main" {
  cluster_name    = aws_eks_cluster.main.name
  node_group_name = "ng-${var.environment}"
  node_role_arn   = aws_iam_role.eks_node_group.arn
  subnet_ids      = var.private_subnet_ids

  scaling_config {
    desired_size = var.desired_size
    max_size     = var.max_size
    min_size     = var.min_size
  }

  instance_types = ["m5.large"]

  # 使用启动模板进行更精细的控制
  launch_template {
    id      = aws_launch_template.eks.id
    version = "$Latest"
  }

  tags = {
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

# 安全组配置
resource "aws_security_group" "eks_cluster" {
  name_prefix = "eks-${var.environment}"
  vpc_id      = var.vpc_id

  ingress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}
```

## 🚀 环境配置

### 开发环境
```hcl
# infra/terraform/environments/development/main.tf
/**
 * 开发环境配置
 */

module "vpc" {
  source = "../../modules/base-network"

  vpc_cidr    = "10.1.0.0/16"
  environment = "development"
}

module "eks" {
  source = "../../modules/eks-cluster"

  environment      = "development"
  vpc_id           = module.vpc.vpc_id
  private_subnet_ids = module.vpc.private_subnet_ids
  public_subnet_ids  = module.vpc.public_subnet_ids
  
  desired_size = 2
  max_size     = 4
  min_size     = 1
}

module "rds" {
  source = "../../modules/rds"

  environment    = "development"
  vpc_id         = module.vpc.vpc_id
  subnet_ids     = module.vpc.private_subnet_ids
  instance_class = "db.t3.medium"
  allocated_storage = 20
}

# 输出配置
output "eks_cluster_endpoint" {
  description = "EKS集群端点"
  value       = module.eks.cluster_endpoint
}

output "rds_endpoint" {
  description = "RDS实例端点"
  value       = module.rds.endpoint
  sensitive   = true
}
```

### 生产环境
```hcl
# infra/terraform/environments/production/main.tf
/**
 * 生产环境配置
 */

module "vpc" {
  source = "../../modules/base-network"

  vpc_cidr    = "10.0.0.0/16"
  environment = "production"
}

module "eks" {
  source = "../../modules/eks-cluster"

  environment      = "production"
  vpc_id           = module.vpc.vpc_id
  private_subnet_ids = module.vpc.private_subnet_ids
  public_subnet_ids  = module.vpc.public_subnet_ids
  
  desired_size = 3
  max_size     = 10
  min_size     = 3
}

module "rds" {
  source = "../../modules/rds"

  environment    = "production"
  vpc_id         = module.vpc.vpc_id
  subnet_ids     = module.vpc.private_subnet_ids
  instance_class = "db.r5.large"
  allocated_storage = 100
  multi_az       = true
}

# 监控和告警
module "monitoring" {
  source = "../../modules/monitoring"

  environment = "production"
  vpc_id      = module.vpc.vpc_id
}

# 备份配置
module "backup" {
  source = "../../modules/backup"

  environment = "production"
  resources   = [module.eks.cluster_arn, module.rds.arn]
}

# 输出配置
output "eks_cluster_endpoint" {
  description = "EKS集群端点"
  value       = module.eks.cluster_endpoint
}

output "rds_endpoint" {
  description = "RDS实例端点"
  value       = module.rds.endpoint
  sensitive   = true
}
```

## 🔒 安全配置

### IAM 策略模块
```hcl
# infra/terraform/modules/iam-policies/main.tf
/**
 * IAM 策略模块
 * 提供标准化的IAM策略和角色配置
 */

# EKS 集群角色
resource "aws_iam_role" "eks_cluster" {
  name = "eks-cluster-role-${var.environment}"

  assume_role_policy = jsonencode({
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {
        Service = "eks.amazonaws.com"
      }
    }]
    Version = "2012-10-17"
  })

  tags = {
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

# EKS 节点组角色
resource "aws_iam_role" "eks_node_group" {
  name = "eks-node-group-role-${var.environment}"

  assume_role_policy = jsonencode({
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {
        Service = "ec2.amazonaws.com"
      }
    }]
    Version = "2012-10-17"
  })

  tags = {
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

# 附加策略
resource "aws_iam_role_policy_attachment" "eks_cluster_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSClusterPolicy"
  role       = aws_iam_role.eks_cluster.name
}

resource "aws_iam_role_policy_attachment" "eks_node_group_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSWorkerNodePolicy"
  role       = aws_iam_role.eks_node_group.name
}

resource "aws_iam_role_policy_attachment" "eks_cni_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKS_CNI_Policy"
  role       = aws_iam_role.eks_node_group.name
}

resource "aws_iam_role_policy_attachment" "eks_ecr_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryReadOnly"
  role       = aws_iam_role.eks_node_group.name
}
```

### 安全组模块
```hcl
# infra/terraform/modules/security-groups/main.tf
/**
 * 安全组模块
 * 提供标准化的安全组配置
 */

# EKS 集群安全组
resource "aws_security_group" "eks_cluster" {
  name_prefix = "eks-cluster-${var.environment}"
  vpc_id      = var.vpc_id
  description = "EKS集群安全组"

  ingress {
    description = "HTTPS入口"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    description = "全部出口"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "sg-eks-cluster-${var.environment}"
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

# 节点组安全组
resource "aws_security_group" "eks_nodes" {
  name_prefix = "eks-nodes-${var.environment}"
  vpc_id      = var.vpc_id
  description = "EKS节点安全组"

  ingress {
    description     = "节点间通信"
    from_port       = 0
    to_port         = 65535
    protocol        = "tcp"
    security_groups = [aws_security_group.eks_cluster.id]
  }

  ingress {
    description = "SSH访问"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = var.ssh_cidr_blocks
  }

  egress {
    description = "全部出口"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "sg-eks-nodes-${var.environment}"
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}
```

## 📊 监控和告警

### CloudWatch 监控模块
```hcl
# infra/terraform/modules/monitoring/main.tf
/**
 * 监控模块
 * 提供标准化的监控和告警配置
 */

# EKS 集群监控
resource "aws_cloudwatch_dashboard" "eks" {
  dashboard_name = "eks-${var.environment}"

  dashboard_body = jsonencode({
    widgets = [
      {
        type   = "metric"
        x      = 0
        y      = 0
        width  = 12
        height = 6

        properties = {
          metrics = [
            ["AWS/EKS", "cluster_failed_node_count", "ClusterName", module.eks.cluster_name],
            [".", "cluster_active_node_count", ".", "."]
          ]
          view    = "timeSeries"
          stacked = false
          region  = var.aws_region
          title   = "EKS 节点状态"
        }
      },
      {
        type   = "metric"
        x      = 0
        y      = 6
        width  = 12
        height = 6

        properties = {
          metrics = [
            ["AWS/EKS", "cluster_cpu_utilization", "ClusterName", module.eks.cluster_name],
            [".", "cluster_memory_utilization", ".", "."]
          ]
          view    = "timeSeries"
          stacked = false
          region  = var.aws_region
          title   = "EKS 资源利用率"
        }
      }
    ]
  })
}

# 告警规则
resource "aws_cloudwatch_metric_alarm" "eks_cpu_high" {
  alarm_name          = "eks-cpu-high-${var.environment}"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "cluster_cpu_utilization"
  namespace           = "AWS/EKS"
  period              = "300"
  statistic           = "Average"
  threshold           = "80"
  alarm_description   = "EKS集群CPU利用率过高"
  alarm_actions       = [aws_sns_topic.alerts.arn]

  dimensions = {
    ClusterName = module.eks.cluster_name
  }

  tags = {
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

resource "aws_cloudwatch_metric_alarm" "eks_nodes_failed" {
  alarm_name          = "eks-nodes-failed-${var.environment}"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "1"
  metric_name         = "cluster_failed_node_count"
  namespace           = "AWS/EKS"
  period              = "300"
  statistic           = "Maximum"
  threshold           = "0"
  alarm_description   = "EKS集群有失败的节点"
  alarm_actions       = [aws_sns_topic.alerts.arn]

  dimensions = {
    ClusterName = module.eks.cluster_name
  }

  tags = {
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}
```

## 🔄 自动化工作流

### Terraform CI/CD 流水线
```yaml
# .github/workflows/terraform.yml
name: Terraform Infrastructure

on:
  push:
    branches: [main]
    paths:
      - 'infra/terraform/**'
  pull_request:
    branches: [main]
    paths:
      - 'infra/terraform/**'

env:
  TF_VERSION: 1.5.0

jobs:
  terraform-validation:
    name: Terraform Validate
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Terraform
        uses: hashicorp/setup-terraform@v2
        with:
          terraform_version: ${{ env.TF_VERSION }}

      - name: Terraform Format
        id: fmt
        run: terraform fmt -check -recursive

      - name: Terraform Init
        id: init
        run: terraform init
        working-directory: infra/terraform/environments/development

      - name: Terraform Validate
        id: validate
        run: terraform validate
        working-directory: infra/terraform/environments/development

      - name: Terraform Plan
        id: plan
        run: terraform plan -out=plan.tfplan
        working-directory: infra/terraform/environments/development

  terraform-apply:
    name: Terraform Apply
    runs-on: ubuntu-latest
    environment: production
    needs: [terraform-validation]
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Terraform
        uses: hashicorp/setup-terraform@v2
        with:
          terraform_version: ${{ env.TF_VERSION }}

      - name: Terraform Init
        run: terraform init
        working-directory: infra/terraform/environments/production

      - name: Terraform Apply
        run: terraform apply -auto-approve plan.tfplan
        working-directory: infra/terraform/environments/production
        env:
          TF_VAR_aws_access_key: ${{ secrets.AWS_ACCESS_KEY_ID }}
          TF_VAR_aws_secret_key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
```

## 🌟 最佳实践

### 基础设施即代码原则
1. **版本控制**: 所有基础设施配置版本化
2. **自动化测试**: 基础设施变更前自动验证
3. **不可变基础设施**: 避免手动修改运行中的基础设施
4. **环境一致性**: 所有环境使用相同的配置模板
5. **安全第一**: 内置安全控制和合规检查

### 运维最佳实践
```yaml
operations:
  monitoring: "comprehensive"
  alerting: "intelligent"
  backup: "automated"
  disaster-recovery: "tested"
  cost-optimization: "continuous"
```

## 📞 支持

如有基础设施相关问题，请联系：
- **Terraform配置**: infra-terraform@ai-architect-platform.com
- **云资源管理**: infra-cloud@ai-architect-platform.com
- **安全合规**: infra-security@ai-architect-platform.com

---
*最后更新: 2025年10月*
# 基础设施即代码中心 (Infrastructure as Code Center)

## 概述
基础设施即代码中心是Intelligent-Hyperautomation系统的现代化基础设施管理平台，通过声明式代码定义、自动化部署和版本控制，实现基础设施的标准化、可重复和可审计管理。

## 核心功能

### 1. 基础设施定义
- **多云支持**: AWS、Azure、Google Cloud、私有云统一管理
- **声明式语法**: YAML/JSON/HCL声明式基础设施定义
- **模块化设计**: 可复用的基础设施模块库
- **依赖管理**: 自动解析和管理基础设施依赖关系

### 2. 自动化部署
- **计划预览**: 部署前变更预览和影响分析
- **自动化执行**: 一键式基础设施部署和更新
- **状态管理**: 实时基础设施状态追踪和管理
- **漂移检测**: 自动检测和修复配置漂移

### 3. 成本优化
- **成本估算**: 部署前资源成本自动估算
- **资源优化**: 基于使用模式的自动资源优化
- **预算管理**: 成本预算和告警机制
- **浪费检测**: 自动识别未使用或过度配置资源

## 架构设计

### IaC平台架构
```
IaC平台采用分层架构：
- 定义层: 基础设施代码定义和模板
- 编排层: 部署编排和依赖管理
- 执行层: 多云资源创建和管理
- 监控层: 状态监控和成本分析
```

### 部署流程
```
代码提交 → 计划生成 → 审批流程 → 部署执行
    ↓         ↓         ↓         ↓
模板验证 → 变更预览 → 安全扫描 → 状态更新
    ↓         ↓         ↓         ↓
成本估算 → 影响分析 → 合规检查 → 监控配置
```

## 使用指南

### 1. 基础设施定义
```hcl
# main.tf - Terraform配置
terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 4.0"
    }
  }
}

# 网络模块
module "vpc" {
  source = "./modules/vpc"
  
  name               = "production-vpc"
  cidr               = "10.0.0.0/16"
  azs                = ["us-west-2a", "us-west-2b"]
  private_subnets    = ["10.0.1.0/24", "10.0.2.0/24"]
  public_subnets     = ["10.0.101.0/24", "10.0.102.0/24"]
  enable_nat_gateway = true
}

# 计算模块
module "ecs" {
  source = "./modules/ecs"
  
  name          = "app-cluster"
  vpc_id        = module.vpc.vpc_id
  subnets       = module.vpc.private_subnets
  instance_type = "t3.medium"
  min_size      = 2
  max_size      = 10
}
```

### 2. 部署操作
```bash
# 初始化环境
terraform init

# 生成部署计划
terraform plan -out=deploy.tfplan

# 应用部署
terraform apply deploy.tfplan

# 检查状态
terraform show

# 销毁资源
terraform destroy
```

### 3. 模块开发
```hcl
# modules/ecs/main.tf
variable "name" {
  description = "ECS cluster name"
  type        = string
}

variable "vpc_id" {
  description = "VPC ID"
  type        = string
}

resource "aws_ecs_cluster" "main" {
  name = var.name
  
  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

resource "aws_ecs_task_definition" "app" {
  family                   = "${var.name}-task"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  
  container_definitions = jsonencode([{
    name  = "app"
    image = "nginx:latest"
    portMappings = [{
      containerPort = 80
      hostPort      = 80
    }]
  }])
}
```

## 模块库管理

### 1. 标准模块
```yaml
module_catalog:
  compute:
    - ec2-instance
    - ecs-cluster
    - lambda-function
  network:
    - vpc
    - subnets
    - load-balancer
  storage:
    - s3-bucket
    - ebs-volume
    - efs-file-system
  database:
    - rds-instance
    - dynamodb-table
    - elasticache
```

### 2. 模块版本控制
```yaml
version_policy:
  semantic_versioning: true
  backward_compatibility: required
  deprecation_notice: 90d
  automatic_updates: true
```

## 安全与合规

### 1. 安全策略
```yaml
security_policy:
  encryption:
    enabled: true
    kms_key_rotation: 90d
  access_control:
    principle_of_least_privilege: true
    role_based_access: true
  network_security:
    default_deny: true
    explicit_allow: required
```

### 2. 合规检查
```yaml
compliance_frameworks:
  - name: CIS-AWS
    version: "2.0"
    controls:
      - ensure_cloudtrail_enabled
      - ensure_s3_bucket_encryption
  - name: NIST-800-53
    version: "rev5"
    controls:
      - AC-3: access_control
      - SC-28: protection_of_information_at_rest
```

## 成本管理

### 1. 成本估算
```yaml
cost_estimation:
  enabled: true
  currency: USD
  granularity: hourly
  include_support_costs: true
```

### 2. 优化建议
```yaml
optimization_recommendations:
  - type: right_sizing
    resources:
      - over_provisioned_ec2_instances
      - under_utilized_rds_instances
  - type: reservation_planning
    resources:
      - ec2_reserved_instances
      - rds_reserved_instances
```

## 集成指南

### 1. CI/CD集成
```yaml
# GitHub Actions IaC部署
name: Deploy Infrastructure
on:
  push:
    branches: [main]
    paths:
      - 'infrastructure/**'
jobs:
  terraform:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
      - name: Terraform Format
        run: terraform fmt -check
      - name: Terraform Init
        run: terraform init
      - name: Terraform Plan
        run: terraform plan -out=deploy.tfplan
      - name: Terraform Apply
        run: terraform apply -auto-approve deploy.tfplan
```

### 2. 监控集成
```yaml
monitoring_integration:
  cloudwatch:
    enabled: true
    metrics:
      - CPUUtilization
      - MemoryUsage
      - NetworkIn
  datadog:
    enabled: true
    tags:
      - environment:production
      - team:platform
```

## 最佳实践

### 1. 代码组织
- 按环境分离配置（dev/staging/prod）
- 使用模块化设计提高复用性
- 实施代码审查和自动化测试
- 定期重构和优化代码结构

### 2. 安全实践
- 最小权限原则配置IAM角色
- 加密所有敏感数据和通信
- 定期安全扫描和漏洞修复
- 实施基础设施安全基线

### 3. 运维实践
- 实施蓝绿部署减少风险
- 定期备份关键状态文件
- 监控资源使用和成本趋势
- 建立紧急回滚流程

## 监控指标

### 关键指标
```yaml
metrics:
  deployment_success_rate: 98%    # 部署成功率
  resource_creation_time: 2m      # 资源创建时间
  cost_vs_budget: 85%             # 成本与预算比
  security_compliance: 95%        # 安全合规率
```

### 告警规则
```yaml
alerts:
  - name: deployment_failure
    condition: deployment_status == "failed"
    severity: critical
    action: notify_platform_team
  - name: cost_over_budget
    condition: actual_cost > budget * 1.1
    severity: warning
    action: notify_finance_team
```

## 故障排除

### 常见问题
1. **状态锁定**: 检查terraform状态文件锁定
2. **依赖冲突**: 验证模块版本兼容性
3. **权限错误**: 检查云提供商IAM权限
4. **资源限制**: 验证云服务配额和限制

### 诊断工具
```bash
# 检查Terraform状态
terraform state list

# 验证配置语法
terraform validate

# 调试部署问题
terraform console

# 检查依赖图
terraform graph
```

## 版本历史
- v1.0.0: 基础Terraform支持和模块库
- v1.1.0: 增强多云支持和成本管理
- v1.2.0: 新增安全扫描和合规检查
- v1.3.0: 集成AI驱动的优化建议

---
*最后更新: 2025-01-01 | 版本: v1.3.0*

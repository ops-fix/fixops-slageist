# 基础设施治理中心

## 🎯 概述

本目录包含 AI Architect Platform 的基础设施治理配置，通过标准化模板、策略执行和自动化运维，实现企业级基础设施的合规性、安全性和可靠性管理。

## 📁 目录结构

```
infrastructure/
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
# infrastructure/terraform/modules/base-network/main.tf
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
# infrastructure/terraform/modules/eks-cluster/main.tf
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
# infrastructure/terraform/environments/development/main.tf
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
# infrastructure/terraform/environments/production/main.tf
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
# infrastructure/terraform/modules/iam-policies/main.tf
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
# infrastructure/terraform/modules/security-groups/main.tf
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
# infrastructure/terraform/modules/monitoring/main.tf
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
      - 'infrastructure/terraform/**'
  pull_request:
    branches: [main]
    paths:
      - 'infrastructure/terraform/**'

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
        working-directory: infrastructure/terraform/environments/development

      - name: Terraform Validate
        id: validate
        run: terraform validate
        working-directory: infrastructure/terraform/environments/development

      - name: Terraform Plan
        id: plan
        run: terraform plan -out=plan.tfplan
        working-directory: infrastructure/terraform/environments/development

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
        working-directory: infrastructure/terraform/environments/production

      - name: Terraform Apply
        run: terraform apply -auto-approve plan.tfplan
        working-directory: infrastructure/terraform/environments/production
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
  monitoring: 'comprehensive'
  alerting: 'intelligent'
  backup: 'automated'
  disaster-recovery: 'tested'
  cost-optimization: 'continuous'
```

## 📞 支持

如有基础设施相关问题，请联系：

- **Terraform配置**: infra-terraform@ai-architect-platform.com
- **云资源管理**: infra-cloud@ai-architect-platform.com
- **安全合规**: infra-security@ai-architect-platform.com

---

_最后更新: 2025年10月_

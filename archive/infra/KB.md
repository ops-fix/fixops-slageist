# 基础设施治理中心 - 知识库文档 (KB)

**最后更新**: 2025-11-03  
**版本**: 1.0  
**目标受众**: 基础设施工程师、DevOps工程师、云架构师

---

## 1. 目录概述

### 1.1 核心用途

`infra/` 目录是AI Architect Platform的基础设施治理中心，提供以下核心功能：

- **基础设施即代码(IaC)**: 通过Terraform、CloudFormation、Pulumi等工具声明式定义云基础设施
- **标准化模板**: 提供可复用的基础设施模块库，确保环境一致性
- **自动化运维**: 通过Ansible实现配置管理和自动化部署
- **合规性管理**: 内置安全控制和合规检查机制
- **多云支持**: 支持AWS、Azure、GCP等多个云平台

### 1.2 战略价值

- 提高基础设施部署效率（减少90%的手工操作）
- 确保生产环境可靠性和安全性
- 降低运维成本和人力成本
- 实现基础设施版本控制和灾难恢复

---

## 2. 完整目录结构

```
infra/
├── terraform/                          # Terraform IaC配置
│   ├── modules/                        # 可复用基础设施模块
│   │   ├── base-network/              # VPC、子网、路由配置
│   │   │   ├── main.tf                # 网络资源定义
│   │   │   ├── variables.tf           # 输入变量定义
│   │   │   ├── outputs.tf             # 输出值定义
│   │   │   └── locals.tf              # 本地变量定义
│   │   ├── eks-cluster/               # EKS Kubernetes集群
│   │   │   ├── main.tf                # 集群资源定义
│   │   │   ├── variables.tf           # 输入变量定义
│   │   │   └── outputs.tf             # 输出值定义
│   │   ├── rds/                       # RDS数据库实例
│   │   │   ├── main.tf                # 数据库资源定义
│   │   │   ├── variables.tf           # 输入变量定义
│   │   │   └── outputs.tf             # 输出值定义
│   │   ├── iam-policies/              # IAM角色和策略
│   │   │   ├── main.tf                # IAM资源定义
│   │   │   ├── eks-cluster-role.tf    # EKS集群角色
│   │   │   └── eks-node-role.tf       # EKS节点角色
│   │   ├── security-groups/           # 安全组配置
│   │   │   ├── main.tf                # 安全组定义
│   │   │   ├── eks-cluster-sg.tf      # EKS集群安全组
│   │   │   └── eks-nodes-sg.tf        # EKS节点安全组
│   │   ├── monitoring/                # CloudWatch监控
│   │   │   ├── main.tf                # 监控资源定义
│   │   │   ├── dashboards.tf          # 仪表板配置
│   │   │   └── alarms.tf              # 告警规则配置
│   │   └── backup/                    # 备份管理
│   │       ├── main.tf                # 备份资源定义
│   │       └── policies.tf            # 备份策略
│   ├── environments/                  # 环境配置目录
│   │   ├── development/               # 开发环境配置
│   │   │   ├── main.tf                # 环境主配置
│   │   │   ├── terraform.tfvars       # 环境变量赋值
│   │   │   └── backend.tf             # 状态后端配置
│   │   ├── staging/                   # 测试环境配置
│   │   │   ├── main.tf                # 环境主配置
│   │   │   ├── terraform.tfvars       # 环境变量赋值
│   │   │   └── backend.tf             # 状态后端配置
│   │   └── production/                # 生产环境配置
│   │       ├── main.tf                # 环境主配置
│   │       ├── terraform.tfvars       # 环境变量赋值
│   │       └── backend.tf             # 状态后端配置
│   └── state/                         # Terraform状态管理
│       ├── s3-backend.tf              # S3后端配置
│       ├── dynamodb-lock.tf           # DynamoDB状态锁
│       └── remote-config.tf           # 远程状态配置
├── cloudformation/                    # CloudFormation IaC配置
│   ├── stacks/                        # CloudFormation堆栈
│   │   ├── network-stack.yaml         # 网络堆栈
│   │   ├── compute-stack.yaml         # 计算资源堆栈
│   │   └── database-stack.yaml        # 数据库堆栈
│   ├── templates/                     # 可复用模板
│   │   ├── vpc-template.yaml          # VPC模板
│   │   ├── ec2-template.yaml          # EC2模板
│   │   └── rds-template.yaml          # RDS模板
│   └── parameters/                    # 参数配置
│       ├── dev-parameters.json        # 开发环境参数
│       ├── staging-parameters.json    # 测试环境参数
│       └── prod-parameters.json       # 生产环境参数
├── pulumi/                            # Pulumi IaC配置
│   ├── stacks/                        # Pulumi堆栈
│   │   ├── network/                   # 网络堆栈
│   │   ├── compute/                   # 计算堆栈
│   │   └── data/                      # 数据层堆栈
│   ├── components/                    # 可复用组件
│   │   ├── vpc.py                     # VPC组件
│   │   ├── eks.py                     # EKS组件
│   │   └── rds.py                     # RDS组件
│   └── config/                        # 配置管理
│       ├── dev.yaml                   # 开发环境配置
│       ├── staging.yaml               # 测试环境配置
│       └── production.yaml            # 生产环境配置
├── ansible/                           # Ansible配置管理
│   ├── playbooks/                     # Ansible剧本
│   │   ├── site.yml                   # 主剧本
│   │   ├── deploy.yml                 # 部署剧本
│   │   ├── configure.yml              # 配置剧本
│   │   └── monitor.yml                # 监控配置剧本
│   ├── roles/                         # Ansible角色
│   │   ├── common/                    # 通用配置角色
│   │   ├── kubernetes/                # Kubernetes角色
│   │   ├── monitoring/                # 监控工具安装角色
│   │   └── security/                  # 安全加固角色
│   └── inventories/                   # 主机清单
│       ├── development                # 开发环境清单
│       ├── staging                    # 测试环境清单
│       └── production                 # 生产环境清单
├── .github/workflows/                 # CI/CD工作流
│   └── terraform.yml                  # Terraform自动化流水线
└── README.md                          # 目录说明文档

```

---

## 3. 核心模块详细说明

### 3.1 Terraform模块

#### 3.1.1 base-network 模块

**功能**: VPC网络基础设施定义

**关键文件**:
- `main.tf`: VPC、子网、路由表、Internet Gateway等
- `variables.tf`: vpc_cidr, environment, subnet_count等参数
- `outputs.tf`: vpc_id, subnet_ids, nat_gateway_ids

**核心配置参数**:

```hcl
# VPC CIDR配置
vpc_cidr = "10.0.0.0/16"

# 子网配置
private_subnet_count = 3
public_subnet_count = 3

# 环境标识
environment = "development|staging|production"

# DNS配置
enable_dns_hostnames = true
enable_dns_support = true
```

**使用示例**:

```hcl
module "vpc" {
  source = "../../modules/base-network"
  
  vpc_cidr    = "10.1.0.0/16"
  environment = "development"
  private_subnet_count = 2
  public_subnet_count = 2
}
```

**依赖关系**:
- 无直接依赖
- 被eks-cluster、rds等模块依赖

#### 3.1.2 eks-cluster 模块

**功能**: AWS EKS Kubernetes集群配置

**关键文件**:
- `main.tf`: EKS集群、节点组、启动模板
- `variables.tf`: cluster_version, node_instance_types, desired_size等
- `outputs.tf`: cluster_endpoint, cluster_ca_certificate, cluster_arn

**核心配置参数**:

```hcl
# 集群配置
cluster_version = "1.28"
environment = "production"

# 节点组配置
desired_size = 3
min_size = 1
max_size = 10
instance_types = ["m5.large", "m5.xlarge"]

# 日志配置
enabled_cluster_log_types = ["api", "audit", "authenticator"]
```

**使用示例**:

```hcl
module "eks" {
  source = "../../modules/eks-cluster"
  
  environment      = "production"
  vpc_id           = module.vpc.vpc_id
  private_subnet_ids = module.vpc.private_subnet_ids
  
  cluster_version = "1.28"
  desired_size = 3
  max_size = 10
  instance_types = ["m5.large"]
}
```

**依赖关系**:
- 依赖: base-network（VPC/子网）
- 依赖: iam-policies（IAM角色）
- 依赖: security-groups（安全组）

#### 3.1.3 rds 模块

**功能**: RDS关系型数据库配置

**关键文件**:
- `main.tf`: RDS实例、参数组、选项组
- `variables.tf`: engine, instance_class, allocated_storage等
- `outputs.tf`: endpoint, port, resource_id

**核心配置参数**:

```hcl
# 数据库引擎
engine = "postgres|mysql|mariadb"
engine_version = "14.7"

# 实例配置
instance_class = "db.t3.medium|db.r5.large"
allocated_storage = 20|100
storage_type = "gp3|io1"

# 高可用配置
multi_az = false|true
backup_retention_period = 30

# 安全配置
publicly_accessible = false
skip_final_snapshot = false
```

**使用示例**:

```hcl
module "rds" {
  source = "../../modules/rds"
  
  environment    = "production"
  vpc_id         = module.vpc.vpc_id
  subnet_ids     = module.vpc.private_subnet_ids
  
  engine = "postgres"
  engine_version = "14.7"
  instance_class = "db.r5.large"
  allocated_storage = 100
  multi_az = true
  backup_retention_period = 30
}
```

**依赖关系**:
- 依赖: base-network（VPC/子网）
- 依赖: security-groups（数据库安全组）

#### 3.1.4 iam-policies 模块

**功能**: IAM角色和策略管理

**关键文件**:
- `eks-cluster-role.tf`: EKS集群服务角色
- `eks-node-role.tf`: EKS节点IAM角色
- `policy-attachments.tf`: 策略附加定义

**核心策略**:

```
EKS集群角色:
  - AmazonEKSClusterPolicy
  - AmazonEKSServicePolicy

EKS节点角色:
  - AmazonEKSWorkerNodePolicy
  - AmazonEKS_CNI_Policy
  - AmazonEC2ContainerRegistryReadOnly
  - AmazonSSMManagedInstanceCore
```

**依赖关系**:
- 被eks-cluster、rds等模块依赖

#### 3.1.5 security-groups 模块

**功能**: VPC安全组配置

**关键安全组**:

1. **EKS集群安全组**
   - 入站: HTTPS(443)
   - 出站: 全部协议

2. **EKS节点安全组**
   - 入站: 节点间通信、SSH(22)
   - 出站: 全部协议

3. **RDS安全组**
   - 入站: 数据库端口(5432/3306)
   - 出站: 全部协议

**依赖关系**:
- 依赖: base-network（VPC）

#### 3.1.6 monitoring 模块

**功能**: CloudWatch监控和告警配置

**监控仪表板**:
- EKS节点状态（活跃/失败节点计数）
- EKS资源利用率（CPU、内存）
- RDS性能指标（连接数、查询速度）

**告警规则**:

```
高优先级告警:
  - EKS CPU利用率 > 80%
  - EKS 节点失败 > 0
  - RDS CPU利用率 > 85%
  - RDS 空间使用 > 85%
```

**依赖关系**:
- 依赖: eks-cluster、rds等监控对象

### 3.2 环境配置

#### 3.2.1 开发环境 (development)

**特点**:
- 最小资源配置以节省成本
- 快速迭代和测试
- 宽松的安全策略

**关键配置**:
```hcl
environment = "development"
eks_desired_size = 2
eks_max_size = 4
rds_instance_class = "db.t3.medium"
backup_retention_period = 7
```

#### 3.2.2 测试环境 (staging)

**特点**:
- 接近生产的配置
- 完整的功能测试
- 严格的合规检查

**关键配置**:
```hcl
environment = "staging"
eks_desired_size = 2
eks_max_size = 6
rds_instance_class = "db.r5.large"
backup_retention_period = 14
multi_az = true
```

#### 3.2.3 生产环境 (production)

**特点**:
- 高可用和灾难恢复
- 完整的监控和告警
- 严格的安全和合规

**关键配置**:
```hcl
environment = "production"
eks_desired_size = 3
eks_max_size = 10
rds_instance_class = "db.r5.large"
backup_retention_period = 30
multi_az = true
enable_all_logs = true
```

### 3.3 Terraform状态管理

**状态存储**: S3后端
```hcl
backend "s3" {
  bucket = "terraform-state-${aws_account_id}"
  key = "infra/terraform.tfstate"
  region = "us-west-2"
  dynamodb_table = "terraform-locks"
  encrypt = true
}
```

**状态锁定**: DynamoDB防止并发修改

---

## 4. 文件间的依赖关系

### 4.1 模块依赖图

```
base-network
    ├── eks-cluster
    │   ├── monitoring
    │   └── backup
    ├── rds
    │   └── monitoring
    ├── security-groups
    └── iam-policies
        ├── eks-cluster
        └── rds
```

### 4.2 环境配置依赖

```
environments/
├── development/
│   └── 引用所有模块 (最小配置)
├── staging/
│   └── 引用所有模块 (中等配置)
└── production/
    └── 引用所有模块 (最大配置)
```

---

## 5. 最佳实践

### 5.1 基础设施代码原则

#### 1. 版本控制
```bash
# 所有配置文件都应提交到Git
git add infra/
git commit -m "Update infrastructure configuration"

# 使用Git标签标记重要版本
git tag -a v1.2.0 -m "Production infrastructure release"
```

#### 2. 模块复用
```hcl
# 好的实践：使用远程模块
module "vpc" {
  source = "git::https://github.com/org/terraform-modules.git//vpc?ref=v1.0.0"
}

# 避免硬编码参数
# 使用变量和输出来提高模块复用性
```

#### 3. 变量管理
```hcl
# 推荐的变量分离方式
variables.tf         # 变量定义
terraform.tfvars     # 具体赋值（不提交到Git）
.auto.tfvars         # 自动加载的变量文件
```

### 5.2 安全最佳实践

#### 1. 加密
```hcl
# RDS加密
resource "aws_db_instance" "main" {
  storage_encrypted = true
  kms_key_id = aws_kms_key.rds.arn
}

# S3状态加密
backend "s3" {
  encrypt = true
  kms_key_id = "arn:aws:kms:region:account:key/id"
}
```

#### 2. 最小权限
```hcl
# IAM角色应只授予必要的权限
resource "aws_iam_role_policy" "eks_cluster" {
  name = "eks-cluster-policy"
  role = aws_iam_role.eks_cluster.id
  
  policy = jsonencode({
    Statement = [{
      Effect = "Allow"
      Action = [
        "ec2:DescribeSecurityGroups",
        "ec2:DescribeSubnets"
      ]
      Resource = "*"
    }]
  })
}
```

#### 3. 安全组规则
```hcl
# 避免0.0.0.0/0的过度开放
# 使用特定的CIDR块和安全组引用

ingress {
  from_port = 443
  to_port = 443
  protocol = "tcp"
  security_groups = [aws_security_group.alb.id]  # 推荐
  # 避免: cidr_blocks = ["0.0.0.0/0"]
}
```

### 5.3 性能和成本优化

#### 1. 自动扩展
```hcl
# EKS节点组自动扩展
scaling_config {
  desired_size = 3
  max_size = 10
  min_size = 1
}

# 使用Spot实例降低成本
capacity_type = "SPOT"
```

#### 2. 存储优化
```hcl
# RDS GP3存储性能更优
storage_type = "gp3"
iops = 3000
throughput = 125  # MB/s
```

#### 3. 数据库优化
```hcl
# 使用只读副本扩展读取能力
resource "aws_db_instance" "read_replica" {
  replicate_source_db = aws_db_instance.main.identifier
  instance_class = "db.t3.medium"
}
```

### 5.4 灾难恢复

#### 1. 备份策略
```hcl
# 自动备份保留
backup_retention_period = 30

# 多可用区部署
multi_az = true

# 备份加密
storage_encrypted = true
```

#### 2. 恢复测试
```bash
# 定期测试从备份恢复
# 使用AWS RDS恢复点时间(PITR)功能
# 记录恢复时间目标(RTO)和恢复点目标(RPO)
```

---

## 6. 使用指南

### 6.1 初始部署

```bash
# 1. 初始化Terraform
cd infra/terraform/environments/development
terraform init

# 2. 验证配置
terraform validate
terraform fmt -check -recursive

# 3. 生成部署计划
terraform plan -out=deployment.tfplan

# 4. 应用配置
terraform apply deployment.tfplan

# 5. 导出输出值
terraform output
```

### 6.2 日常维护

```bash
# 检查状态
terraform show

# 更新单个资源
terraform apply -target=module.eks

# 刷新状态
terraform refresh

# 销毁资源
terraform destroy
```

### 6.3 Ansible配置管理

```bash
# 1. 更新库存
cat infra/ansible/inventories/production

# 2. 执行配置管理
ansible-playbook infra/ansible/playbooks/configure.yml \
  -i infra/ansible/inventories/production

# 3. 验证部署
ansible all -i inventories/production -m ping
```

---

## 7. CI/CD集成

### 7.1 GitHub Actions工作流

文件: `.github/workflows/terraform.yml`

**工作流阶段**:

1. **验证阶段**
   - Terraform格式检查
   - 语法验证
   - 依赖检查

2. **计划阶段**
   - 生成部署计划
   - 成本估算
   - 安全扫描

3. **审批阶段**
   - PR审查
   - 人工审批

4. **应用阶段**
   - 执行部署
   - 状态更新
   - 监控配置

**触发条件**:
- 推送到main分支
- Pull Request到main分支
- 只在infra/terraform/路径变更时触发

---

## 8. 故障排除

### 8.1 常见问题

| 问题 | 症状 | 解决方案 |
|------|------|--------|
| 状态锁定 | `Error acquiring the state lock` | `terraform force-unlock <lock-id>` |
| 凭证失败 | `InvalidClientTokenId` | 检查AWS_ACCESS_KEY_ID和AWS_SECRET_ACCESS_KEY |
| 资源冲突 | `BadParameter` | 检查资源名称的唯一性 |
| VPC冲突 | `InvalidVpc.Duplicate` | 清理旧资源或修改CIDR块 |
| IAM权限不足 | `UnauthorizedOperation` | 增加IAM用户权限 |

### 8.2 诊断命令

```bash
# 检查Terraform状态
terraform state list
terraform state show module.eks.aws_eks_cluster.main

# 验证配置
terraform validate
terraform show

# 调试变量
terraform console
> var.vpc_cidr

# 生成依赖图
terraform graph | dot -Tsvg > graph.svg
```

### 8.3 日志分析

```bash
# 启用调试日志
export TF_LOG=DEBUG
terraform apply

# 查看AWS服务日志
aws logs tail /aws/eks/production/cluster --follow
```

---

## 9. 监控和告警

### 9.1 关键指标

| 指标 | 阈值 | 告警级别 |
|------|------|--------|
| EKS CPU利用率 | >80% | 警告 |
| EKS内存利用率 | >85% | 告警 |
| RDS CPU利用率 | >85% | 告警 |
| RDS存储空间 | >85% | 告警 |
| 节点失败计数 | >0 | 严重 |
| 数据库连接数 | >90% max | 告警 |

### 9.2 监控查询

```bash
# 查看EKS指标
aws cloudwatch get-metric-statistics \
  --namespace AWS/EKS \
  --metric-name cluster_cpu_utilization \
  --dimensions Name=ClusterName,Value=eks-production \
  --start-time 2025-11-01T00:00:00Z \
  --end-time 2025-11-03T00:00:00Z \
  --period 300 \
  --statistics Average,Maximum

# 查看RDS指标
aws cloudwatch get-metric-statistics \
  --namespace AWS/RDS \
  --metric-name CPUUtilization \
  --dimensions Name=DBInstanceIdentifier,Value=prod-db \
  --start-time 2025-11-01T00:00:00Z \
  --end-time 2025-11-03T00:00:00Z \
  --period 300 \
  --statistics Average,Maximum
```

---

## 10. 参考资源

### 10.1 文档链接

- [Terraform官方文档](https://www.terraform.io/docs)
- [AWS Terraform Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [EKS最佳实践指南](https://aws.github.io/aws-eks-best-practices/)
- [RDS用户指南](https://docs.aws.amazon.com/rds/)

### 10.2 相关项目

- `infrastructure/`: 基础设施即代码中心（补充文档）
- `kyverno/`: Kubernetes策略管理
- `.github/workflows/`: 自动化流水线

### 10.3 支持联系

- **Terraform配置**: infra-terraform@ai-architect-platform.com
- **云资源管理**: infra-cloud@ai-architect-platform.com
- **安全合规**: infra-security@ai-architect-platform.com

---

## 11. 版本历史

| 版本 | 日期 | 变更 |
|------|------|------|
| 1.0 | 2025-11-03 | 初始文档 |
| | | 包含Terraform、CloudFormation、Pulumi、Ansible |
| | | 完整的模块说明和环境配置 |
| | | 最佳实践和故障排除指南 |

---

*此知识库文档由自动化工具生成，最后更新于 2025-11-03*
# Knowledge Base: infrastructure

## 📋 目录概述

**路径**: `infrastructure`  
**文件数量**: 1  
**最后更新**: 2025-11-03

## 🗂️ 目录结构

```
infrastructure
└── README.md
```

## 📄 文件清单与职责

### KB.md

- **路径**: `infrastructure/KB.md`
- **类型**: md文件
- **大小**: 229 bytes
- **功能**: 
  - 文档说明文件

### README.md

- **路径**: `infrastructure/README.md`
- **类型**: md文件
- **大小**: 7500 bytes
- **功能**: 
  - 文档说明文件


## 🔧 使用指南

### 快速开始

1. 浏览目录结构了解组织方式
2. 查看README.md获取详细说明
3. 根据需要查看具体配置文件

### 最佳实践

- 遵循现有的文件命名规范
- 更新文件后同步更新此KB文档
- 保持配置文件的版本控制

## 📚 相关文档

- 项目主KB: `/MAIN_KB.md`
- 架构文档: `/architect/KB.md`
- 部署文档: `/deployment/KB.md`

## 🔄 维护信息

- **维护者**: Platform Team
- **更新频率**: 按需更新
- **版本**: 1.0.0


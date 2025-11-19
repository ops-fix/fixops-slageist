# AWS Resources for Multi-Region Deployment

# S3 Buckets for contract storage (multi-region)
module "aws_storage" {
  count  = var.enable_aws ? 1 : 0
  source = "./modules/aws-storage"

  project_name = var.project_name
  environment  = var.environment
  regions      = var.aws_regions
}

# DynamoDB for contract metadata
resource "aws_dynamodb_table" "contracts" {
  count = var.enable_aws ? 1 : 0

  name           = "${var.project_name}-contracts-${var.environment}"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "contractId"
  range_key      = "version"

  attribute {
    name = "contractId"
    type = "S"
  }

  attribute {
    name = "version"
    type = "S"
  }

  attribute {
    name = "tenantId"
    type = "S"
  }

  global_secondary_index {
    name            = "TenantIndex"
    hash_key        = "tenantId"
    range_key       = "contractId"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Name        = "${var.project_name}-contracts"
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

# Route53 for global DNS (failover)
resource "aws_route53_zone" "main" {
  count = var.enable_aws ? 1 : 0

  # Replace with your actual domain
  name = "${var.project_name}.example.com"

  tags = {
    Name        = "${var.project_name}-zone"
    Environment = var.environment
  }
}

# Health check for primary region
resource "aws_route53_health_check" "primary" {
  count = var.enable_aws ? 1 : 0

  type              = "HTTPS"
  resource_path     = "/api/health"
  failure_threshold = 3
  request_interval  = 30

  # Update with actual endpoint
  fqdn = "api-primary.${var.project_name}.example.com"

  tags = {
    Name = "${var.project_name}-primary-health"
  }
}

# CloudWatch alarm for primary region
resource "aws_cloudwatch_metric_alarm" "primary_health" {
  count = var.enable_aws ? 1 : 0

  alarm_name          = "${var.project_name}-primary-health"
  comparison_operator = "LessThanThreshold"
  evaluation_periods  = 2
  metric_name         = "HealthCheckStatus"
  namespace           = "AWS/Route53"
  period              = 60
  statistic           = "Minimum"
  threshold           = 1
  alarm_description   = "Primary region health check failed"

  dimensions = {
    HealthCheckId = aws_route53_health_check.primary[0].id
  }
}

# Backup vault for disaster recovery
resource "aws_backup_vault" "main" {
  count = var.enable_aws ? 1 : 0

  name = "${var.project_name}-backup-vault"

  tags = {
    Name        = "${var.project_name}-backup"
    Environment = var.environment
  }
}

# Backup plan
resource "aws_backup_plan" "daily" {
  count = var.enable_aws ? 1 : 0

  name = "${var.project_name}-daily-backup"

  rule {
    rule_name         = "daily_backup"
    target_vault_name = aws_backup_vault.main[0].name
    schedule          = "cron(0 2 * * ? *)" # Daily at 2 AM UTC

    lifecycle {
      delete_after = 30 # Keep backups for 30 days
    }

    copy_action {
      destination_vault_arn = aws_backup_vault.main[0].arn

      lifecycle {
        delete_after = 90 # Keep copies for 90 days
      }
    }
  }

  tags = {
    Name        = "${var.project_name}-backup-plan"
    Environment = var.environment
  }
}

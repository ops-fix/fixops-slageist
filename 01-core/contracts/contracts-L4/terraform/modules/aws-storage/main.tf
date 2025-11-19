# AWS S3 Storage Module for Multi-Region

variable "project_name" {
  type = string
}

variable "environment" {
  type = string
}

variable "regions" {
  type = list(string)
}

# Primary S3 bucket
resource "aws_s3_bucket" "primary" {
  bucket = "${var.project_name}-contracts-${var.environment}-${var.regions[0]}"

  tags = {
    Name        = "${var.project_name}-primary"
    Environment = var.environment
    Region      = var.regions[0]
  }
}

# Enable versioning for disaster recovery
resource "aws_s3_bucket_versioning" "primary" {
  bucket = aws_s3_bucket.primary.id

  versioning_configuration {
    status = "Enabled"
  }
}

# Enable encryption
resource "aws_s3_bucket_server_side_encryption_configuration" "primary" {
  bucket = aws_s3_bucket.primary.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# Block public access
resource "aws_s3_bucket_public_access_block" "primary" {
  bucket = aws_s3_bucket.primary.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# Lifecycle policy
resource "aws_s3_bucket_lifecycle_configuration" "primary" {
  bucket = aws_s3_bucket.primary.id

  rule {
    id     = "archive-old-versions"
    status = "Enabled"

    noncurrent_version_transition {
      noncurrent_days = 30
      storage_class   = "STANDARD_IA"
    }

    noncurrent_version_transition {
      noncurrent_days = 90
      storage_class   = "GLACIER"
    }

    noncurrent_version_expiration {
      noncurrent_days = 365
    }
  }
}

# Replication bucket (secondary region)
resource "aws_s3_bucket" "secondary" {
  count = length(var.regions) > 1 ? 1 : 0

  provider = aws.secondary
  bucket   = "${var.project_name}-contracts-${var.environment}-${var.regions[1]}"

  tags = {
    Name        = "${var.project_name}-secondary"
    Environment = var.environment
    Region      = var.regions[1]
  }
}

# Replication configuration
resource "aws_s3_bucket_replication_configuration" "primary_to_secondary" {
  count = length(var.regions) > 1 ? 1 : 0

  depends_on = [aws_s3_bucket_versioning.primary]

  role   = aws_iam_role.replication[0].arn
  bucket = aws_s3_bucket.primary.id

  rule {
    id     = "replicate-all"
    status = "Enabled"

    destination {
      bucket        = aws_s3_bucket.secondary[0].arn
      storage_class = "STANDARD"
    }
  }
}

# IAM role for replication
resource "aws_iam_role" "replication" {
  count = length(var.regions) > 1 ? 1 : 0

  name = "${var.project_name}-s3-replication-${var.environment}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "s3.amazonaws.com"
        }
      }
    ]
  })
}

resource "aws_iam_role_policy" "replication" {
  count = length(var.regions) > 1 ? 1 : 0

  role = aws_iam_role.replication[0].id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = [
          "s3:GetReplicationConfiguration",
          "s3:ListBucket"
        ]
        Effect = "Allow"
        Resource = [
          aws_s3_bucket.primary.arn
        ]
      },
      {
        Action = [
          "s3:GetObjectVersionForReplication",
          "s3:GetObjectVersionAcl"
        ]
        Effect = "Allow"
        Resource = [
          "${aws_s3_bucket.primary.arn}/*"
        ]
      },
      {
        Action = [
          "s3:ReplicateObject",
          "s3:ReplicateDelete"
        ]
        Effect = "Allow"
        Resource = [
          "${aws_s3_bucket.secondary[0].arn}/*"
        ]
      }
    ]
  })
}

output "bucket_name" {
  value = aws_s3_bucket.primary.id
}

output "bucket_arn" {
  value = aws_s3_bucket.primary.arn
}

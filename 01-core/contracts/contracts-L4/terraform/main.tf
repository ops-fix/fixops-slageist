# Terraform Configuration for Multi-Cloud Deployment
# Supports AWS, GCP, and Azure

terraform {
  required_version = ">= 1.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }
  }

  # Backend configuration for state management
  backend "s3" {
    # Configure with your actual values:
    # bucket = "your-terraform-state-bucket"
    # key    = "contracts-l4/terraform.tfstate"
    # region = "us-east-1"
    # encrypt = true
  }
}

# Variables
variable "project_name" {
  description = "Project name"
  type        = string
  default     = "contracts-l4"
}

variable "environment" {
  description = "Environment (dev, staging, prod)"
  type        = string
  default     = "prod"
}

variable "enable_aws" {
  description = "Enable AWS resources"
  type        = bool
  default     = true
}

variable "enable_gcp" {
  description = "Enable GCP resources"
  type        = bool
  default     = false
}

variable "enable_azure" {
  description = "Enable Azure resources"
  type        = bool
  default     = false
}

variable "aws_regions" {
  description = "AWS regions for multi-region deployment"
  type        = list(string)
  default     = ["us-east-1", "us-west-2"]
}

# AWS Provider
provider "aws" {
  region = var.aws_regions[0]

  # Use environment variables or AWS credentials file:
  # AWS_ACCESS_KEY_ID
  # AWS_SECRET_ACCESS_KEY
  # AWS_REGION
}

# GCP Provider (optional)
provider "google" {
  # Configure with your values:
  # project     = "your-gcp-project-id"
  # region      = "us-central1"
  # credentials = file("path/to/credentials.json")
}

# Azure Provider (optional)
provider "azurerm" {
  features {}

  # Configure with your values or use Azure CLI authentication
  # subscription_id = "your-subscription-id"
  # tenant_id       = "your-tenant-id"
}

# Outputs
output "aws_s3_bucket" {
  description = "AWS S3 bucket name"
  value       = var.enable_aws ? module.aws_storage[0].bucket_name : null
}

output "deployment_regions" {
  description = "Deployed regions"
  value = {
    aws   = var.enable_aws ? var.aws_regions : []
    gcp   = var.enable_gcp ? ["us-central1"] : []
    azure = var.enable_azure ? ["eastus"] : []
  }
}

#!/usr/bin/env bash
# Architect Environment Configuration
# Source this file to set up environment variables for Architect

set -euo pipefail

# KMS and Security
export ARCH_KMS_PROVIDER=${ARCH_KMS_PROVIDER:-"aws-kms"}
export ARCH_KMS_KEY_ID=${ARCH_KMS_KEY_ID:-""}
export ARCH_VAULT_ADDR=${ARCH_VAULT_ADDR:-"https://vault.example.com:8200"}
export ARCH_ISSUER=${ARCH_ISSUER:-"https://issuer.example.com"}

# Observability
export ARCH_OTEL_COLLECTOR=${ARCH_OTEL_COLLECTOR:-"otel-collector.platform.svc:4317"}
export ARCH_METRICS_ENDPOINT=${ARCH_METRICS_ENDPOINT:-"http://prometheus:9090"}
export ARCH_TRACING_ENDPOINT=${ARCH_TRACING_ENDPOINT:-"http://jaeger:14268/api/traces"}
export ARCH_LOGGING_LEVEL=${ARCH_LOGGING_LEVEL:-"info"}

# Policy and Governance
export ARCH_POLICY_BUNDLE_URL=${ARCH_POLICY_BUNDLE_URL:-"https://policies.example.com/bundles"}
export ARCH_OPA_ENDPOINT=${ARCH_OPA_ENDPOINT:-"http://opa.architect-system:8181"}
export ARCH_GATEKEEPER_ENABLED=${ARCH_GATEKEEPER_ENABLED:-"true"}

# Supply Chain Security
export ARCH_COSIGN_ENABLED=${ARCH_COSIGN_ENABLED:-"true"}
export ARCH_REKOR_URL=${ARCH_REKOR_URL:-"https://rekor.sigstore.dev"}
export ARCH_SBOM_FORMAT=${ARCH_SBOM_FORMAT:-"spdx-json"}
export ARCH_VULNERABILITY_SCANNER=${ARCH_VULNERABILITY_SCANNER:-"grype"}

# GitOps
export ARCH_GITOPS_PROVIDER=${ARCH_GITOPS_PROVIDER:-"argocd"}
export ARCH_GITOPS_NAMESPACE=${ARCH_GITOPS_NAMESPACE:-"argocd"}
export ARCH_GIT_REPO=${ARCH_GIT_REPO:-"https://github.com/root-gov-dev/regulatory-agency-proxy"}

# Fitness and Risk
export ARCH_FITNESS_INTERVAL=${ARCH_FITNESS_INTERVAL:-"30s"}
export ARCH_RISK_EVALUATION_INTERVAL=${ARCH_RISK_EVALUATION_INTERVAL:-"5m"}

# Networking
export ARCH_SERVICE_MESH=${ARCH_SERVICE_MESH:-"istio"}
export ARCH_INGRESS_CLASS=${ARCH_INGRESS_CLASS:-"nginx"}

# Namespace Configuration
export ARCH_SYSTEM_NAMESPACE=${ARCH_SYSTEM_NAMESPACE:-"architect-system"}
export ARCH_MONITORING_NAMESPACE=${ARCH_MONITORING_NAMESPACE:-"architect-monitoring"}

# Cluster Configuration
export ARCH_CLUSTER_NAME=${ARCH_CLUSTER_NAME:-"default"}
export ARCH_CLUSTER_REGION=${ARCH_CLUSTER_REGION:-"us-east-1"}

echo "✓ Architect environment variables loaded"
echo "  KMS Provider: ${ARCH_KMS_PROVIDER}"
echo "  GitOps Provider: ${ARCH_GITOPS_PROVIDER}"
echo "  System Namespace: ${ARCH_SYSTEM_NAMESPACE}"

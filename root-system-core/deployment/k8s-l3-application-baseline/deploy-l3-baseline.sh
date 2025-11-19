#!/bin/bash

# L3 应用基线部署脚本
# 部署应用层面的Kubernetes资源

set -euo pipefail

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# 日志函数
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 部署命名空间
deploy_namespace() {
    local namespace_file="$1"
    
    if [[ -f "$namespace_file" ]]; then
        log_info "部署命名空间配置..."
        kubectl apply -f "$namespace_file"
    else
        log_warn "未找到命名空间配置文件，跳过"
    fi
}

# 部署ConfigMap
deploy_configmap() {
    local configmap_file="$1"
    
    if [[ -f "$configmap_file" ]]; then
        log_info "部署ConfigMap配置..."
        kubectl apply -f "$configmap_file"
    else
        log_warn "未找到ConfigMap配置文件，跳过"
    fi
}

# 部署Secret
deploy_secret() {
    local secret_file="$1"
    
    if [[ -f "$secret_file" ]]; then
        log_info "部署Secret配置..."
        kubectl apply -f "$secret_file"
    else
        log_warn "未找到Secret配置文件，跳过"
    fi
}

# 部署Deployment
deploy_deployment() {
    local deployment_file="$1"
    
    if [[ ! -f "$deployment_file" ]]; then
        log_error "Deployment配置文件不存在: $deployment_file"
        return 1
    fi
    
    log_info "部署Deployment配置..."
    kubectl apply -f "$deployment_file"
    
    # 等待Deployment就绪
    local deployment_name
    deployment_name=$(yq e '.metadata.name' "$deployment_file")
    local namespace
    namespace=$(yq e '.metadata.namespace // "default"' "$deployment_file")
    
    log_info "等待Deployment $deployment_name 就绪..."
    kubectl rollout status deployment/"$deployment_name" -n "$namespace" --timeout=300s
    
    return 0
}

# 部署Service
deploy_service() {
    local service_file="$1"
    
    if [[ -f "$service_file" ]]; then
        log_info "部署Service配置..."
        kubectl apply -f "$service_file"
    else
        log_warn "未找到Service配置文件，跳过"
    fi
}

# 部署Ingress
deploy_ingress() {
    local ingress_file="$1"
    
    if [[ -f "$ingress_file" ]]; then
        log_info "部署Ingress配置..."
        kubectl apply -f "$ingress_file"
    else
        log_warn "未找到Ingress配置文件，跳过"
    fi
}

# 主部署函数
main() {
    local baseline_dir="${1:-.}"
    
    log_info "开始部署L3应用基线: $baseline_dir"
    
    # 按顺序部署资源
    deploy_namespace "$baseline_dir/namespace.yaml"
    deploy_configmap "$baseline_dir/configmap.yaml"
    deploy_secret "$baseline_dir/secret.yaml"
    
    if ! deploy_deployment "$baseline_dir/deployment.yaml"; then
        log_error "❌ L3应用基线部署失败"
        exit 1
    fi
    
    deploy_service "$baseline_dir/service.yaml"
    deploy_ingress "$baseline_dir/ingress.yaml"
    
    log_info "✅ L3应用基线部署完成"
    exit 0
}

# 如果脚本被直接执行，则运行主函数
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi

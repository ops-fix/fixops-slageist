#!/bin/bash

# L3 应用基线验证脚本
# 验证应用层面的Kubernetes资源配置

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

# 验证命名空间存在
validate_namespace() {
    local namespace="$1"
    
    if ! kubectl get namespace "$namespace" &> /dev/null; then
        log_error "命名空间 '$namespace' 不存在"
        return 1
    fi
    
    log_info "命名空间验证通过: $namespace"
    return 0
}

# 验证Deployment配置
validate_deployment() {
    local deployment_file="$1"
    
    if [[ ! -f "$deployment_file" ]]; then
        log_error "Deployment文件不存在: $deployment_file"
        return 1
    fi
    
    # 使用kubectl dry-run验证配置
    if ! kubectl apply -f "$deployment_file" --dry-run=client &> /dev/null; then
        log_error "Deployment配置无效: $deployment_file"
        return 1
    fi
    
    log_info "Deployment配置验证通过: $deployment_file"
    return 0
}

# 验证Service配置
validate_service() {
    local service_file="$1"
    
    if [[ ! -f "$service_file" ]]; then
        log_error "Service文件不存在: $service_file"
        return 1
    fi
    
    # 使用kubectl dry-run验证配置
    if ! kubectl apply -f "$service_file" --dry-run=client &> /dev/null; then
        log_error "Service配置无效: $service_file"
        return 1
    fi
    
    log_info "Service配置验证通过: $service_file"
    return 0
}

# 验证ConfigMap配置
validate_configmap() {
    local configmap_file="$1"
    
    if [[ ! -f "$configmap_file" ]]; then
        log_warn "ConfigMap文件不存在（可选）: $configmap_file"
        return 0
    fi
    
    # 使用kubectl dry-run验证配置
    if ! kubectl apply -f "$configmap_file" --dry-run=client &> /dev/null; then
        log_error "ConfigMap配置无效: $configmap_file"
        return 1
    fi
    
    log_info "ConfigMap配置验证通过: $configmap_file"
    return 0
}

# 验证Ingress配置
validate_ingress() {
    local ingress_file="$1"
    
    if [[ ! -f "$ingress_file" ]]; then
        log_warn "Ingress文件不存在（可选）: $ingress_file"
        return 0
    fi
    
    # 使用kubectl dry-run验证配置
    if ! kubectl apply -f "$ingress_file" --dry-run=client &> /dev/null; then
        log_error "Ingress配置无效: $ingress_file"
        return 1
    fi
    
    log_info "Ingress配置验证通过: $ingress_file"
    return 0
}

# 主验证函数
main() {
    local baseline_dir="${1:-.}"
    
    log_info "开始验证L3应用基线配置: $baseline_dir"
    
    local validation_passed=true
    
    # 验证必需的Kubernetes资源文件
    if [[ -f "$baseline_dir/deployment.yaml" ]]; then
        if ! validate_deployment "$baseline_dir/deployment.yaml"; then
            validation_passed=false
        fi
    else
        log_error "未找到必需的deployment.yaml文件"
        validation_passed=false
    fi
    
    if [[ -f "$baseline_dir/service.yaml" ]]; then
        if ! validate_service "$baseline_dir/service.yaml"; then
            validation_passed=false
        fi
    else
        log_warn "未找到service.yaml文件（可选）"
    fi
    
    # 验证可选资源
    if ! validate_configmap "$baseline_dir/configmap.yaml"; then
        validation_passed=false
    fi
    
    if ! validate_ingress "$baseline_dir/ingress.yaml"; then
        validation_passed=false
    fi
    
    if [[ "$validation_passed" == "true" ]]; then
        log_info "✅ L3应用基线配置验证通过"
        exit 0
    else
        log_error "❌ L3应用基线配置验证失败，请检查错误信息"
        exit 1
    fi
}

# 如果脚本被直接执行，则运行主函数
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi

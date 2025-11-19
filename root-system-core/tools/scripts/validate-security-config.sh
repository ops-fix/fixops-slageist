#!/bin/bash
# Language: Mixed Chinese/English for local development team

# 平台治理监控中心 - 安全配置验证脚本
# 采用单一责任原则，每个函数只负责一个验证任务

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

# 验证RBAC配置
validate_rbac_enabled() {
    local rbac_enabled="$1"
    
    if [[ "$rbac_enabled" != "true" && "$rbac_enabled" != "false" ]]; then
        log_error "RBAC启用标志 '$rbac_enabled' 无效：必须为 true 或 false"
        return 1
    fi
    
    if [[ "$rbac_enabled" == "false" ]]; then
        log_warn "RBAC未启用，这可能导致安全风险"
    fi
    
    log_info "RBAC配置验证通过: $rbac_enabled"
    return 0
}

# 验证Pod安全策略
validate_pod_security_policy() {
    local psp_enabled="$1"
    
    if [[ "$psp_enabled" != "true" && "$psp_enabled" != "false" ]]; then
        log_error "Pod安全策略标志 '$psp_enabled' 无效：必须为 true 或 false"
        return 1
    fi
    
    log_info "Pod安全策略验证通过: $psp_enabled"
    return 0
}

# 验证网络策略
validate_network_policy() {
    local network_policy="$1"
    
    if [[ "$network_policy" != "true" && "$network_policy" != "false" ]]; then
        log_error "网络策略标志 '$network_policy' 无效：必须为 true 或 false"
        return 1
    fi
    
    if [[ "$network_policy" == "false" ]]; then
        log_warn "网络策略未启用，Pod间通信未受限制"
    fi
    
    log_info "网络策略验证通过: $network_policy"
    return 0
}

# 验证镜像扫描配置
validate_image_scanning() {
    local image_scanning="$1"
    
    if [[ "$image_scanning" != "true" && "$image_scanning" != "false" ]]; then
        log_error "镜像扫描标志 '$image_scanning' 无效：必须为 true 或 false"
        return 1
    fi
    
    if [[ "$image_scanning" == "false" ]]; then
        log_warn "镜像扫描未启用，可能部署存在漏洞的镜像"
    fi
    
    log_info "镜像扫描配置验证通过: $image_scanning"
    return 0
}

# 验证TLS配置
validate_tls_enabled() {
    local tls_enabled="$1"
    
    if [[ "$tls_enabled" != "true" && "$tls_enabled" != "false" ]]; then
        log_error "TLS启用标志 '$tls_enabled' 无效：必须为 true 或 false"
        return 1
    fi
    
    if [[ "$tls_enabled" == "false" ]]; then
        log_warn "TLS未启用，通信可能不安全"
    fi
    
    log_info "TLS配置验证通过: $tls_enabled"
    return 0
}

# 验证密钥轮换周期
validate_secret_rotation() {
    local rotation_days="$1"
    
    if [[ ! "$rotation_days" =~ ^[0-9]+$ ]]; then
        log_error "密钥轮换周期 '$rotation_days' 无效：必须为正整数"
        return 1
    fi
    
    if [[ "$rotation_days" -lt 1 ]]; then
        log_error "密钥轮换周期 '$rotation_days' 无效：必须至少为1天"
        return 1
    fi
    
    if [[ "$rotation_days" -lt 30 ]]; then
        log_warn "密钥轮换周期 '$rotation_days' 天较短，可能增加运维负担"
    fi
    
    if [[ "$rotation_days" -gt 365 ]]; then
        log_warn "密钥轮换周期 '$rotation_days' 天过长，可能存在安全风险"
    fi
    
    log_info "密钥轮换周期验证通过: $rotation_days 天"
    return 0
}

# 验证审计日志保留期
validate_audit_retention() {
    local retention_days="$1"
    
    if [[ ! "$retention_days" =~ ^[0-9]+$ ]]; then
        log_error "审计日志保留期 '$retention_days' 无效：必须为正整数"
        return 1
    fi
    
    if [[ "$retention_days" -lt 90 ]]; then
        log_error "审计日志保留期 '$retention_days' 天过短，不符合合规要求（最少90天）"
        return 1
    fi
    
    log_info "审计日志保留期验证通过: $retention_days 天"
    return 0
}

# 主验证函数
main() {
    local config_file="${1:-config/security-config.yaml}"
    
    if [[ ! -f "$config_file" ]]; then
        log_warn "配置文件不存在: $config_file，使用默认值进行验证"
        # 使用默认值
        local rbac_enabled="true"
        local psp_enabled="true"
        local network_policy="true"
        local image_scanning="true"
        local tls_enabled="true"
        local secret_rotation_days="90"
        local audit_retention_days="365"
    else
        log_info "开始验证安全配置: $config_file"
        
        # 从YAML配置文件中提取值
        local rbac_enabled
        rbac_enabled=$(yq e '.security.rbac_enabled // "true"' "$config_file")
        local psp_enabled
        psp_enabled=$(yq e '.security.pod_security_policy_enabled // "true"' "$config_file")
        local network_policy
        network_policy=$(yq e '.security.network_policy_enabled // "true"' "$config_file")
        local image_scanning
        image_scanning=$(yq e '.security.image_scanning_enabled // "true"' "$config_file")
        local tls_enabled
        tls_enabled=$(yq e '.security.tls_enabled // "true"' "$config_file")
        local secret_rotation_days
        secret_rotation_days=$(yq e '.security.secret_rotation_days // "90"' "$config_file")
        local audit_retention_days
        audit_retention_days=$(yq e '.audit.retention_days // "365"' "$config_file")
    fi
    
    # 执行验证
    local validation_passed=true
    
    if ! validate_rbac_enabled "$rbac_enabled"; then
        validation_passed=false
    fi
    
    if ! validate_pod_security_policy "$psp_enabled"; then
        validation_passed=false
    fi
    
    if ! validate_network_policy "$network_policy"; then
        validation_passed=false
    fi
    
    if ! validate_image_scanning "$image_scanning"; then
        validation_passed=false
    fi
    
    if ! validate_tls_enabled "$tls_enabled"; then
        validation_passed=false
    fi
    
    if ! validate_secret_rotation "$secret_rotation_days"; then
        validation_passed=false
    fi
    
    if ! validate_audit_retention "$audit_retention_days"; then
        validation_passed=false
    fi
    
    if [[ "$validation_passed" == "true" ]]; then
        log_info "✅ 所有安全配置验证通过"
        exit 0
    else
        log_error "❌ 安全配置验证失败，请检查错误信息"
        exit 1
    fi
}

# 如果脚本被直接执行，则运行主函数
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi

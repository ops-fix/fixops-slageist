#!/bin/bash
# Language: Mixed Chinese/English for local development team

# 平台治理监控中心 - 项目配置验证脚本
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

# 验证项目名称
validate_project_name() {
    local project_name="$1"
    
    if [[ ! "$project_name" =~ ^[a-z0-9-]+$ ]]; then
        log_error "项目名称 '$project_name' 不符合规范：只允许小写字母、数字和连字符"
        return 1
    fi
    
    if [[ ${#project_name} -lt 3 ]]; then
        log_error "项目名称 '$project_name' 太短：至少需要3个字符"
        return 1
    fi
    
    if [[ ${#project_name} -gt 50 ]]; then
        log_error "项目名称 '$project_name' 太长：最多允许50个字符"
        return 1
    fi
    
    log_info "项目名称验证通过: $project_name"
    return 0
}

# 验证项目版本
validate_project_version() {
    local version="$1"
    
    if [[ ! "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
        log_error "项目版本 '$version' 不符合语义化版本规范 (x.y.z)"
        return 1
    fi
    
    log_info "项目版本验证通过: $version"
    return 0
}

# 验证命名空间前缀
validate_namespace_prefix() {
    local prefix="$1"
    
    if [[ ! "$prefix" =~ ^[a-z0-9-]+$ ]]; then
        log_error "命名空间前缀 '$prefix' 不符合规范：只允许小写字母、数字和连字符"
        return 1
    fi
    
    if [[ ${#prefix} -gt 20 ]]; then
        log_error "命名空间前缀 '$prefix' 太长：最多允许20个字符"
        return 1
    fi
    
    log_info "命名空间前缀验证通过: $prefix"
    return 0
}

# 验证命名空间名称
validate_namespace_name() {
    local namespace="$1"
    local pattern="$2"
    local max_length="$3"
    
    # 检查长度
    if [[ ${#namespace} -gt "$max_length" ]]; then
        log_error "命名空间 '$namespace' 超过最大长度限制: $max_length 字符"
        return 1
    fi
    
    # 检查模式匹配
    if [[ ! "$namespace" =~ $pattern ]]; then
        log_error "命名空间 '$namespace' 不符合模式: $pattern"
        return 1
    fi
    
    log_info "命名空间名称验证通过: $namespace"
    return 0
}

# 验证Kubernetes服务名称
validate_service_name() {
    local service_name="$1"
    local pattern="$2"
    local max_length="$3"
    
    # 检查长度
    if [[ ${#service_name} -gt "$max_length" ]]; then
        log_error "服务名称 '$service_name' 超过最大长度限制: $max_length 字符"
        return 1
    fi
    
    # 检查模式匹配
    if [[ ! "$service_name" =~ $pattern ]]; then
        log_error "服务名称 '$service_name' 不符合Kubernetes命名规范: $pattern"
        return 1
    fi
    
    log_info "服务名称验证通过: $service_name"
    return 0
}

# 主验证函数
main() {
    local config_file="${1:-config/project-config.yaml}"
    
    if [[ ! -f "$config_file" ]]; then
        log_error "配置文件不存在: $config_file"
        exit 1
    fi
    
    log_info "开始验证项目配置: $config_file"
    
    # 从YAML配置文件中提取值
    local project_name
    project_name=$(yq e '.project.name' "$config_file")
    local project_version
    project_version=$(yq e '.project.version' "$config_file")
    local namespace_prefix
    namespace_prefix=$(yq e '.project.namespace_prefix' "$config_file")
    local namespace_pattern
    namespace_pattern=$(yq e '.namespace.pattern' "$config_file")
    local namespace_max_length
    namespace_max_length=$(yq e '.namespace.max_length' "$config_file")
    local service_pattern
    service_pattern=$(yq e '.k8s_naming.service.pattern' "$config_file")
    local service_max_length
    service_max_length=$(yq e '.k8s_naming.service.max_length' "$config_file")
    
    # 执行验证
    local validation_passed=true
    
    if ! validate_project_name "$project_name"; then
        validation_passed=false
    fi
    
    if ! validate_project_version "$project_version"; then
        validation_passed=false
    fi
    
    if ! validate_namespace_prefix "$namespace_prefix"; then
        validation_passed=false
    fi
    
    # 测试命名空间示例
    local test_namespace="${namespace_prefix}-monitoring"
    if ! validate_namespace_name "$test_namespace" "$namespace_pattern" "$namespace_max_length"; then
        validation_passed=false
    fi
    
    # 测试服务名称示例
    local test_service="${namespace_prefix}-api"
    if ! validate_service_name "$test_service" "$service_pattern" "$service_max_length"; then
        validation_passed=false
    fi
    
    if [[ "$validation_passed" == "true" ]]; then
        log_info "✅ 所有配置验证通过"
        exit 0
    else
        log_error "❌ 配置验证失败，请检查错误信息"
        exit 1
    fi
}

# 如果脚本被直接执行，则运行主函数
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi
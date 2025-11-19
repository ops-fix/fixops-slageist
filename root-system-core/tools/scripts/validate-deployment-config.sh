#!/bin/bash

# 平台治理监控中心 - 部署配置验证脚本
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

# 验证CI/CD超时时间
validate_pipeline_timeout() {
    local timeout="$1"
    
    if [[ ! "$timeout" =~ ^[0-9]+[smh]$ ]]; then
        log_error "CI pipeline timeout '$timeout' 格式无效：必须为数字+单位(s/m/h)"
        return 1
    fi
    
    log_info "CI pipeline timeout 验证通过: $timeout"
    return 0
}

# 验证部署策略
validate_deployment_strategy() {
    local strategy="$1"
    
    local valid_strategies=("rolling" "recreate" "blue-green" "canary")
    
    if [[ ! " ${valid_strategies[@]} " =~ " ${strategy} " ]]; then
        log_error "部署策略 '$strategy' 无效：必须是 rolling、recreate、blue-green 或 canary"
        return 1
    fi
    
    log_info "部署策略验证通过: $strategy"
    return 0
}

# 验证金丝雀流量百分比
validate_canary_percentage() {
    local percentage="$1"
    
    if [[ -z "$percentage" ]]; then
        return 0  # 可选参数，允许为空
    fi
    
    if [[ "$percentage" -lt 1 || "$percentage" -gt 100 ]]; then
        log_error "金丝雀流量百分比 '$percentage' 无效：必须在 1-100 之间"
        return 1
    fi
    
    log_info "金丝雀流量百分比验证通过: $percentage%"
    return 0
}

# 验证副本数配置
validate_replica_config() {
    local min_replicas="$1"
    local max_replicas="$2"
    
    if [[ "$min_replicas" -lt 1 ]]; then
        log_error "最小副本数 '$min_replicas' 无效：必须至少为 1"
        return 1
    fi
    
    if [[ "$max_replicas" -lt 1 ]]; then
        log_error "最大副本数 '$max_replicas' 无效：必须至少为 1"
        return 1
    fi
    
    if [[ "$min_replicas" -gt "$max_replicas" ]]; then
        log_error "副本数配置无效：最小副本数 $min_replicas 不能大于最大副本数 $max_replicas"
        return 1
    fi
    
    log_info "副本数配置验证通过: min=$min_replicas, max=$max_replicas"
    return 0
}

# 验证健康检查路径
validate_health_check_path() {
    local path="$1"
    
    if [[ ! "$path" =~ ^/[a-zA-Z0-9/_-]*$ ]]; then
        log_error "健康检查路径 '$path' 无效：必须以 / 开头，只能包含字母、数字、下划线和连字符"
        return 1
    fi
    
    log_info "健康检查路径验证通过: $path"
    return 0
}

# 验证部署策略冲突
validate_deployment_strategy_conflicts() {
    local blue_green="$1"
    local canary="$2"
    
    if [[ "$blue_green" == "true" && "$canary" == "true" ]]; then
        log_error "部署策略冲突：不能同时启用蓝绿部署和金丝雀部署"
        return 1
    fi
    
    log_info "部署策略冲突检查通过"
    return 0
}

# 主验证函数
main() {
    local config_file="${1:-config/deployment-management.yaml}"
    
    if [[ ! -f "$config_file" ]]; then
        log_error "配置文件不存在: $config_file"
        exit 1
    fi
    
    log_info "开始验证部署配置: $config_file"
    
    # 从YAML配置文件中提取值
    local pipeline_timeout
    pipeline_timeout=$(yq e '.ci_cd.pipeline_timeout' "$config_file")
    local deployment_strategy
    deployment_strategy=$(yq e '.deployment.strategy' "$config_file")
    local rollback_enabled
    rollback_enabled=$(yq e '.deployment.rollback_enabled' "$config_file")
    local blue_green_enabled
    blue_green_enabled=$(yq e '.deployment.blue_green_enabled' "$config_file")
    local canary_enabled
    canary_enabled=$(yq e '.deployment.canary_enabled' "$config_file")
    local canary_percentage
    canary_percentage=$(yq e '.deployment.canary_traffic_percentage' "$config_file")
    local health_check_path
    health_check_path=$(yq e '.health_checks.liveness_probe.path' "$config_file")
    local min_replicas
    min_replicas=$(yq e '.autoscaling.min_replicas' "$config_file")
    local max_replicas
    max_replicas=$(yq e '.autoscaling.max_replicas' "$config_file")
    
    # 执行验证
    local validation_passed=true
    
    if ! validate_pipeline_timeout "$pipeline_timeout"; then
        validation_passed=false
    fi
    
    if ! validate_deployment_strategy "$deployment_strategy"; then
        validation_passed=false
    fi
    
    if ! validate_canary_percentage "$canary_percentage"; then
        validation_passed=false
    fi
    
    if ! validate_replica_config "$min_replicas" "$max_replicas"; then
        validation_passed=false
    fi
    
    if ! validate_health_check_path "$health_check_path"; then
        validation_passed=false
    fi
    
    if ! validate_deployment_strategy_conflicts "$blue_green_enabled" "$canary_enabled"; then
        validation_passed=false
    fi
    
    if [[ "$validation_passed" == "true" ]]; then
        log_info "✅ 所有部署配置验证通过"
        exit 0
    else
        log_error "❌ 部署配置验证失败，请检查错误信息"
        exit 1
    fi
}

# 如果脚本被直接执行，则运行主函数
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi
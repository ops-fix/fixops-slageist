#!/bin/bash

# 平台治理监控中心 - 监控配置验证脚本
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

# 验证告警通道配置
validate_alert_channel() {
    local channel="$1"
    
    local valid_channels=("email" "slack" "pagerduty" "webhook")
    
    if [[ ! " ${valid_channels[@]} " =~ " ${channel} " ]]; then
        log_error "告警通道 '$channel' 无效：必须是 email、slack、pagerduty 或 webhook"
        return 1
    fi
    
    log_info "告警通道验证通过: $channel"
    return 0
}

# 验证告警严重性
validate_alert_severity() {
    local severity="$1"
    
    local valid_severities=("critical" "high" "medium" "low" "info")
    
    if [[ ! " ${valid_severities[@]} " =~ " ${severity} " ]]; then
        log_error "告警严重性 '$severity' 无效：必须是 critical、high、medium、low 或 info"
        return 1
    fi
    
    log_info "告警严重性验证通过: $severity"
    return 0
}

# 验证度量保留期
validate_metrics_retention() {
    local retention="$1"
    
    if [[ ! "$retention" =~ ^[0-9]+[dh]$ ]]; then
        log_error "度量保留期 '$retention' 格式无效：必须为数字+单位(d/h)"
        return 1
    fi
    
    log_info "度量保留期验证通过: $retention"
    return 0
}

# 验证采样间隔
validate_scrape_interval() {
    local interval="$1"
    
    if [[ ! "$interval" =~ ^[0-9]+[sm]$ ]]; then
        log_error "采样间隔 '$interval' 格式无效：必须为数字+单位(s/m)"
        return 1
    fi
    
    log_info "采样间隔验证通过: $interval"
    return 0
}

# 验证告警阈值
validate_alert_threshold() {
    local threshold="$1"
    local min="$2"
    local max="$3"
    
    if [[ ! "$threshold" =~ ^[0-9]+$ ]]; then
        log_error "告警阈值 '$threshold' 无效：必须为正整数"
        return 1
    fi
    
    if [[ "$threshold" -lt 1 ]]; then
        log_error "告警阈值 '$threshold' 无效：必须至少为1"
        return 1
    fi
    
    if [[ "$threshold" -lt "$min" || "$threshold" -gt "$max" ]]; then
        log_error "告警阈值 '$threshold' 超出范围：必须在 $min-$max 之间"
        return 1
    fi
    
    log_info "告警阈值验证通过: $threshold"
    return 0
}

# 验证日志保留策略
validate_log_retention() {
    local retention_days="$1"
    
    if [[ ! "$retention_days" =~ ^[0-9]+$ ]]; then
        log_error "日志保留期 '$retention_days' 无效：必须为正整数"
        return 1
    fi
    
    if [[ "$retention_days" -lt 7 ]]; then
        log_warn "日志保留期 '$retention_days' 天较短，建议至少保留7天"
    fi
    
    log_info "日志保留期验证通过: $retention_days 天"
    return 0
}

# 主验证函数
main() {
    local config_file="${1:-config/monitoring-config.yaml}"
    
    if [[ ! -f "$config_file" ]]; then
        log_warn "配置文件不存在: $config_file，使用默认值进行验证"
        # 使用默认值
        local alert_channel="email"
        local alert_severity="high"
        local metrics_retention="30d"
        local scrape_interval="30s"
        local cpu_threshold="80"
        local memory_threshold="85"
        local log_retention_days="30"
    else
        log_info "开始验证监控配置: $config_file"
        
        # 从YAML配置文件中提取值
        local alert_channel
        alert_channel=$(yq e '.alerting.default_channel // "email"' "$config_file")
        local alert_severity
        alert_severity=$(yq e '.alerting.default_severity // "high"' "$config_file")
        local metrics_retention
        metrics_retention=$(yq e '.metrics.retention_period // "30d"' "$config_file")
        local scrape_interval
        scrape_interval=$(yq e '.metrics.scrape_interval // "30s"' "$config_file")
        local cpu_threshold
        cpu_threshold=$(yq e '.thresholds.cpu_percent // "80"' "$config_file")
        local memory_threshold
        memory_threshold=$(yq e '.thresholds.memory_percent // "85"' "$config_file")
        local log_retention_days
        log_retention_days=$(yq e '.logging.retention_days // "30"' "$config_file")
    fi
    
    # 执行验证
    local validation_passed=true
    
    if ! validate_alert_channel "$alert_channel"; then
        validation_passed=false
    fi
    
    if ! validate_alert_severity "$alert_severity"; then
        validation_passed=false
    fi
    
    if ! validate_metrics_retention "$metrics_retention"; then
        validation_passed=false
    fi
    
    if ! validate_scrape_interval "$scrape_interval"; then
        validation_passed=false
    fi
    
    if ! validate_alert_threshold "$cpu_threshold" 1 100; then
        validation_passed=false
    fi
    
    if ! validate_alert_threshold "$memory_threshold" 1 100; then
        validation_passed=false
    fi
    
    if ! validate_log_retention "$log_retention_days"; then
        validation_passed=false
    fi
    
    if [[ "$validation_passed" == "true" ]]; then
        log_info "✅ 所有监控配置验证通过"
        exit 0
    else
        log_error "❌ 监控配置验证失败，请检查错误信息"
        exit 1
    fi
}

# 如果脚本被直接执行，则运行主函数
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi

#!/bin/bash

# L4 工作负载基线验证脚本
# 验证工作负载层面的Kubernetes资源配置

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

# 验证StatefulSet配置
validate_statefulset() {
    local statefulset_file="$1"
    
    if [[ ! -f "$statefulset_file" ]]; then
        log_warn "StatefulSet文件不存在（可选）: $statefulset_file"
        return 0
    fi
    
    # 使用kubectl dry-run验证配置
    if ! kubectl apply -f "$statefulset_file" --dry-run=client &> /dev/null; then
        log_error "StatefulSet配置无效: $statefulset_file"
        return 1
    fi
    
    log_info "StatefulSet配置验证通过: $statefulset_file"
    return 0
}

# 验证DaemonSet配置
validate_daemonset() {
    local daemonset_file="$1"
    
    if [[ ! -f "$daemonset_file" ]]; then
        log_warn "DaemonSet文件不存在（可选）: $daemonset_file"
        return 0
    fi
    
    # 使用kubectl dry-run验证配置
    if ! kubectl apply -f "$daemonset_file" --dry-run=client &> /dev/null; then
        log_error "DaemonSet配置无效: $daemonset_file"
        return 1
    fi
    
    log_info "DaemonSet配置验证通过: $daemonset_file"
    return 0
}

# 验证Job配置
validate_job() {
    local job_file="$1"
    
    if [[ ! -f "$job_file" ]]; then
        log_warn "Job文件不存在（可选）: $job_file"
        return 0
    fi
    
    # 使用kubectl dry-run验证配置
    if ! kubectl apply -f "$job_file" --dry-run=client &> /dev/null; then
        log_error "Job配置无效: $job_file"
        return 1
    fi
    
    log_info "Job配置验证通过: $job_file"
    return 0
}

# 验证CronJob配置
validate_cronjob() {
    local cronjob_file="$1"
    
    if [[ ! -f "$cronjob_file" ]]; then
        log_warn "CronJob文件不存在（可选）: $cronjob_file"
        return 0
    fi
    
    # 使用kubectl dry-run验证配置
    if ! kubectl apply -f "$cronjob_file" --dry-run=client &> /dev/null; then
        log_error "CronJob配置无效: $cronjob_file"
        return 1
    fi
    
    log_info "CronJob配置验证通过: $cronjob_file"
    return 0
}

# 验证PersistentVolumeClaim配置
validate_pvc() {
    local pvc_file="$1"
    
    if [[ ! -f "$pvc_file" ]]; then
        log_warn "PVC文件不存在（可选）: $pvc_file"
        return 0
    fi
    
    # 使用kubectl dry-run验证配置
    if ! kubectl apply -f "$pvc_file" --dry-run=client &> /dev/null; then
        log_error "PVC配置无效: $pvc_file"
        return 1
    fi
    
    log_info "PVC配置验证通过: $pvc_file"
    return 0
}

# 验证HorizontalPodAutoscaler配置
validate_hpa() {
    local hpa_file="$1"
    
    if [[ ! -f "$hpa_file" ]]; then
        log_warn "HPA文件不存在（可选）: $hpa_file"
        return 0
    fi
    
    # 使用kubectl dry-run验证配置
    if ! kubectl apply -f "$hpa_file" --dry-run=client &> /dev/null; then
        log_error "HPA配置无效: $hpa_file"
        return 1
    fi
    
    log_info "HPA配置验证通过: $hpa_file"
    return 0
}

# 主验证函数
main() {
    local baseline_dir="${1:-.}"
    
    log_info "开始验证L4工作负载基线配置: $baseline_dir"
    
    local validation_passed=true
    local found_workload=false
    
    # 验证各种工作负载类型（至少需要一种）
    if [[ -f "$baseline_dir/statefulset.yaml" ]]; then
        found_workload=true
        if ! validate_statefulset "$baseline_dir/statefulset.yaml"; then
            validation_passed=false
        fi
    fi
    
    if [[ -f "$baseline_dir/daemonset.yaml" ]]; then
        found_workload=true
        if ! validate_daemonset "$baseline_dir/daemonset.yaml"; then
            validation_passed=false
        fi
    fi
    
    if [[ -f "$baseline_dir/job.yaml" ]]; then
        found_workload=true
        if ! validate_job "$baseline_dir/job.yaml"; then
            validation_passed=false
        fi
    fi
    
    if [[ -f "$baseline_dir/cronjob.yaml" ]]; then
        found_workload=true
        if ! validate_cronjob "$baseline_dir/cronjob.yaml"; then
            validation_passed=false
        fi
    fi
    
    if [[ "$found_workload" == "false" ]]; then
        log_error "未找到任何工作负载配置文件"
        validation_passed=false
    fi
    
    # 验证可选资源
    if ! validate_pvc "$baseline_dir/pvc.yaml"; then
        validation_passed=false
    fi
    
    if ! validate_hpa "$baseline_dir/hpa.yaml"; then
        validation_passed=false
    fi
    
    if [[ "$validation_passed" == "true" ]]; then
        log_info "✅ L4工作负载基线配置验证通过"
        exit 0
    else
        log_error "❌ L4工作负载基线配置验证失败，请检查错误信息"
        exit 1
    fi
}

# 如果脚本被直接执行，则运行主函数
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi

#!/bin/bash

# L4 工作负载基线部署脚本
# 部署工作负载层面的Kubernetes资源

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

# 部署PersistentVolumeClaim
deploy_pvc() {
    local pvc_file="$1"
    
    if [[ -f "$pvc_file" ]]; then
        log_info "部署PVC配置..."
        kubectl apply -f "$pvc_file"
        
        # 等待PVC绑定
        local pvc_name
        pvc_name=$(yq e '.metadata.name' "$pvc_file")
        local namespace
        namespace=$(yq e '.metadata.namespace // "default"' "$pvc_file")
        
        log_info "等待PVC $pvc_name 绑定..."
        if ! kubectl wait --for=jsonpath='{.status.phase}'=Bound pvc/"$pvc_name" -n "$namespace" --timeout=300s; then
            log_error "PVC未能在超时时间内绑定"
            return 1
        fi
    else
        log_warn "未找到PVC配置文件，跳过"
    fi
}

# 部署StatefulSet
deploy_statefulset() {
    local statefulset_file="$1"
    
    if [[ ! -f "$statefulset_file" ]]; then
        return 0
    fi
    
    log_info "部署StatefulSet配置..."
    kubectl apply -f "$statefulset_file"
    
    # 等待StatefulSet就绪
    local statefulset_name
    statefulset_name=$(yq e '.metadata.name' "$statefulset_file")
    local namespace
    namespace=$(yq e '.metadata.namespace // "default"' "$statefulset_file")
    
    log_info "等待StatefulSet $statefulset_name 就绪..."
    kubectl rollout status statefulset/"$statefulset_name" -n "$namespace" --timeout=300s
    
    return 0
}

# 部署DaemonSet
deploy_daemonset() {
    local daemonset_file="$1"
    
    if [[ ! -f "$daemonset_file" ]]; then
        return 0
    fi
    
    log_info "部署DaemonSet配置..."
    kubectl apply -f "$daemonset_file"
    
    # 等待DaemonSet就绪
    local daemonset_name
    daemonset_name=$(yq e '.metadata.name' "$daemonset_file")
    local namespace
    namespace=$(yq e '.metadata.namespace // "default"' "$daemonset_file")
    
    log_info "等待DaemonSet $daemonset_name 就绪..."
    kubectl rollout status daemonset/"$daemonset_name" -n "$namespace" --timeout=300s
    
    return 0
}

# 部署Job
deploy_job() {
    local job_file="$1"
    
    if [[ -f "$job_file" ]]; then
        log_info "部署Job配置..."
        kubectl apply -f "$job_file"
    else
        log_warn "未找到Job配置文件，跳过"
    fi
}

# 部署CronJob
deploy_cronjob() {
    local cronjob_file="$1"
    
    if [[ -f "$cronjob_file" ]]; then
        log_info "部署CronJob配置..."
        kubectl apply -f "$cronjob_file"
    else
        log_warn "未找到CronJob配置文件，跳过"
    fi
}

# 部署HorizontalPodAutoscaler
deploy_hpa() {
    local hpa_file="$1"
    
    if [[ -f "$hpa_file" ]]; then
        log_info "部署HPA配置..."
        kubectl apply -f "$hpa_file"
    else
        log_warn "未找到HPA配置文件，跳过"
    fi
}

# 主部署函数
main() {
    local baseline_dir="${1:-.}"
    
    log_info "开始部署L4工作负载基线: $baseline_dir"
    
    local deployment_success=false
    
    # 先部署PVC（如果存在）
    deploy_pvc "$baseline_dir/pvc.yaml"
    
    # 部署各种工作负载类型
    if [[ -f "$baseline_dir/statefulset.yaml" ]]; then
        if deploy_statefulset "$baseline_dir/statefulset.yaml"; then
            deployment_success=true
        fi
    fi
    
    if [[ -f "$baseline_dir/daemonset.yaml" ]]; then
        if deploy_daemonset "$baseline_dir/daemonset.yaml"; then
            deployment_success=true
        fi
    fi
    
    if [[ -f "$baseline_dir/job.yaml" ]]; then
        deploy_job "$baseline_dir/job.yaml"
        deployment_success=true
    fi
    
    if [[ -f "$baseline_dir/cronjob.yaml" ]]; then
        deploy_cronjob "$baseline_dir/cronjob.yaml"
        deployment_success=true
    fi
    
    # 部署HPA（如果存在）
    deploy_hpa "$baseline_dir/hpa.yaml"
    
    if [[ "$deployment_success" == "false" ]]; then
        log_error "❌ 未找到任何可部署的工作负载配置"
        exit 1
    fi
    
    log_info "✅ L4工作负载基线部署完成"
    exit 0
}

# 如果脚本被直接执行，则运行主函数
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi

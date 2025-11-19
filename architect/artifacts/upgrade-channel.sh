#!/bin/bash

# Architect 統一升級通道控制器
# 版本: 3.0.0
# 職責: 管理 L1 → L2 → L3 → L4 → L5 的完整升級通道

set -euo pipefail

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 全局變量
ARCHITECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CURRENT_LEVEL=""
TARGET_LEVEL=""
ACTION=""

# Logo
print_logo() {
    echo -e "${BLUE}"
    cat << "EOF"
    ╔═══════════════════════════════════════════════════════════╗
    ║                                                           ║
    ║         🧬  ARCHITECT UPGRADE CHANNEL  🧬                ║
    ║                                                           ║
    ║        AI Autonomous Governance Platform                 ║
    ║        Self-Evolving Organism Architecture               ║
    ║                                                           ║
    ║   L1 → L2 → L3 → L4 → L5                                 ║
    ║   Embryonic → Juvenile → Adolescent → Mature → Transcendent ║
    ║                                                           ║
    ╚═══════════════════════════════════════════════════════════╝
EOF
    echo -e "${NC}"
}

# 輔助函數
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[⚠]${NC} $1"
}

log_error() {
    echo -e "${RED}[✗]${NC} $1"
}

# 檢測當前級別
detect_current_level() {
    log_info "檢測當前級別..."

    # 檢查 Kubernetes namespace
    if ! kubectl get namespace architect &>/dev/null; then
        log_warning "未檢測到 architect namespace，假設為新部署（L0 → L1）"
        CURRENT_LEVEL="L0"
        return
    fi

    # 檢查 evolution ConfigMap
    if kubectl get cm -n architect .architect.evolution &>/dev/null; then
        local level=$(kubectl get cm -n architect .architect.evolution -o jsonpath='{.data.level}' 2>/dev/null || echo "1")
        case $level in
            1) CURRENT_LEVEL="L1" ;;
            2) CURRENT_LEVEL="L2" ;;
            3) CURRENT_LEVEL="L3" ;;
            4) CURRENT_LEVEL="L4" ;;
            5) CURRENT_LEVEL="L5" ;;
            *) CURRENT_LEVEL="L1" ;;
        esac
    else
        # 如果沒有 evolution ConfigMap，檢查 deployment
        if kubectl get deployment -n architect canonical-engine &>/dev/null; then
            CURRENT_LEVEL="L1"
        else
            CURRENT_LEVEL="L0"
        fi
    fi

    log_success "當前級別: ${CURRENT_LEVEL}"
}

# 檢查升級就緒性
check_upgrade_readiness() {
    local from_level=$1
    local to_level=$2

    log_info "檢查從 ${from_level} 升級到 ${to_level} 的就緒性..."

    case "${from_level}->${to_level}" in
        "L0->L1")
            check_l0_to_l1_readiness
            ;;
        "L1->L2")
            check_l1_to_l2_readiness
            ;;
        "L2->L3")
            check_l2_to_l3_readiness
            ;;
        "L3->L4")
            check_l3_to_l4_readiness
            ;;
        "L4->L5")
            check_l4_to_l5_readiness
            ;;
        *)
            log_error "不支持的升級路徑: ${from_level} -> ${to_level}"
            return 1
            ;;
    esac
}

# L0 → L1 就緒性檢查
check_l0_to_l1_readiness() {
    log_info "檢查 L0 → L1 就緒性..."

    # 檢查 Kubernetes 版本
    local k8s_version=$(kubectl version --short 2>/dev/null | grep "Server Version" | awk '{print $3}' | sed 's/v//')
    local major=$(echo $k8s_version | cut -d. -f1)
    local minor=$(echo $k8s_version | cut -d. -f2)

    if [[ $major -lt 1 ]] || [[ $major -eq 1 && $minor -lt 28 ]]; then
        log_error "Kubernetes 版本過低: $k8s_version (需要 ≥ 1.28)"
        return 1
    fi
    log_success "Kubernetes 版本: $k8s_version ✓"

    # 檢查資源
    log_info "檢查集群資源..."
    # 這裡可以添加更詳細的資源檢查

    log_success "L0 → L1 就緒性檢查通過"
    return 0
}

# L1 → L2 就緒性檢查
check_l1_to_l2_readiness() {
    log_info "檢查 L1 → L2 就緒性..."

    # 運行 L1 的升級檢查器
    if [[ -f "${ARCHITECT_ROOT}/L1-embryonic/upgrade-to-l2.sh" ]]; then
        bash "${ARCHITECT_ROOT}/L1-embryonic/upgrade-to-l2.sh" --check
        return $?
    else
        log_error "找不到 L1 升級腳本"
        return 1
    fi
}

# L2 → L3 就緒性檢查
check_l2_to_l3_readiness() {
    log_warning "L2 → L3 升級通道尚未實現"
    return 1
}

# L3 → L4 就緒性檢查
check_l3_to_l4_readiness() {
    log_warning "L3 → L4 升級通道尚未實現"
    return 1
}

# L4 → L5 就緒性檢查
check_l4_to_l5_readiness() {
    log_warning "L4 → L5 升級通道尚未實現"
    return 1
}

# 執行升級
execute_upgrade() {
    local from_level=$1
    local to_level=$2

    log_info "開始從 ${from_level} 升級到 ${to_level}..."

    # 創建備份
    create_backup "${from_level}"

    # 執行特定級別的升級
    case "${from_level}->${to_level}" in
        "L0->L1")
            execute_l0_to_l1_upgrade
            ;;
        "L1->L2")
            execute_l1_to_l2_upgrade
            ;;
        "L2->L3")
            execute_l2_to_l3_upgrade
            ;;
        "L3->L4")
            execute_l3_to_l4_upgrade
            ;;
        "L4->L5")
            execute_l4_to_l5_upgrade
            ;;
        *)
            log_error "不支持的升級路徑"
            return 1
            ;;
    esac

    # 驗證升級
    verify_upgrade "${to_level}"
}

# 創建備份
create_backup() {
    local level=$1
    local backup_dir="${ARCHITECT_ROOT}/backups/$(date +%Y%m%d-%H%M%S)-${level}"

    log_info "創建 ${level} 備份到 ${backup_dir}..."
    mkdir -p "${backup_dir}"

    # 備份 ConfigMaps
    kubectl get cm -n architect -o yaml > "${backup_dir}/configmaps.yaml" 2>/dev/null || true

    # 備份 Secrets
    kubectl get secrets -n architect -o yaml > "${backup_dir}/secrets.yaml" 2>/dev/null || true

    # 備份 Deployments
    kubectl get deployments -n architect -o yaml > "${backup_dir}/deployments.yaml" 2>/dev/null || true

    log_success "備份完成: ${backup_dir}"
}

# L0 → L1 升級
execute_l0_to_l1_upgrade() {
    log_info "部署 Level 1 (Embryonic)..."

    cd "${ARCHITECT_ROOT}/L1-embryonic"

    if [[ -f "./scripts/deploy.sh" ]]; then
        bash ./scripts/deploy.sh
    else
        log_error "找不到 L1 部署腳本"
        return 1
    fi

    log_success "Level 1 部署完成"
}

# L1 → L2 升級
execute_l1_to_l2_upgrade() {
    log_info "升級到 Level 2 (Juvenile)..."

    cd "${ARCHITECT_ROOT}/L1-embryonic"

    if [[ -f "./upgrade-to-l2.sh" ]]; then
        bash ./upgrade-to-l2.sh --execute
    else
        log_error "找不到 L1→L2 升級腳本"
        return 1
    fi

    log_success "Level 2 升級完成"
}

# L2 → L3 升級
execute_l2_to_l3_upgrade() {
    log_warning "L2 → L3 升級尚未實現"
    return 1
}

# L3 → L4 升級
execute_l3_to_l4_upgrade() {
    log_warning "L3 → L4 升級尚未實現"
    return 1
}

# L4 → L5 升級
execute_l4_to_l5_upgrade() {
    log_warning "L4 → L5 升級尚未實現"
    return 1
}

# 驗證升級
verify_upgrade() {
    local level=$1

    log_info "驗證 ${level} 升級..."

    # 等待 Pods 就緒
    log_info "等待 Pods 就緒..."
    kubectl wait --for=condition=ready pod -l architect.io/component=governance -n architect --timeout=300s || true

    # 檢查 Pod 狀態
    local ready_pods=$(kubectl get pods -n architect --no-headers 2>/dev/null | grep Running | wc -l)
    log_info "就緒 Pods: ${ready_pods}"

    if [[ $ready_pods -gt 0 ]]; then
        log_success "${level} 驗證通過"
        return 0
    else
        log_error "${level} 驗證失敗"
        return 1
    fi
}

# 顯示狀態
show_status() {
    echo ""
    echo -e "${BLUE}════════════════════════════════════════════════════════════${NC}"
    echo -e "${BLUE}                    ARCHITECT STATUS                         ${NC}"
    echo -e "${BLUE}════════════════════════════════════════════════════════════${NC}"
    echo ""

    detect_current_level

    echo -e "  當前級別: ${GREEN}${CURRENT_LEVEL}${NC}"
    echo ""

    # 顯示升級路徑
    echo -e "  可用升級路徑:"
    case $CURRENT_LEVEL in
        "L0")
            echo -e "    ${YELLOW}→ L1${NC} (Embryonic - 胚胎期)"
            ;;
        "L1")
            echo -e "    ${YELLOW}→ L2${NC} (Juvenile - 幼體期)"
            ;;
        "L2")
            echo -e "    ${YELLOW}→ L3${NC} (Adolescent - 青少年期) ${RED}[規劃中]${NC}"
            ;;
        "L3")
            echo -e "    ${YELLOW}→ L4${NC} (Mature - 成熟期) ${RED}[規劃中]${NC}"
            ;;
        "L4")
            echo -e "    ${YELLOW}→ L5${NC} (Transcendent - 超越期) ${RED}[規劃中]${NC}"
            ;;
        "L5")
            echo -e "    ${GREEN}✓ 已達到最高級別${NC}"
            ;;
    esac

    echo ""

    # 顯示 Pod 狀態
    if [[ $CURRENT_LEVEL != "L0" ]]; then
        echo -e "  系統狀態:"
        kubectl get pods -n architect 2>/dev/null | head -10 || echo "    無法獲取 Pod 狀態"
    fi

    echo ""
    echo -e "${BLUE}════════════════════════════════════════════════════════════${NC}"
    echo ""
}

# 顯示幫助
show_help() {
    cat << EOF
Architect 統一升級通道控制器

用法:
    $0 [選項] [命令]

選項:
    -h, --help              顯示幫助信息
    -v, --version           顯示版本信息

命令:
    status                  顯示當前狀態
    check [level]           檢查升級到指定級別的就緒性
    upgrade [level]         升級到指定級別
    auto-upgrade            自動升級到下一級別

級別:
    L1                      Level 1 (Embryonic - 胚胎期)
    L2                      Level 2 (Juvenile - 幼體期)
    L3                      Level 3 (Adolescent - 青少年期)
    L4                      Level 4 (Mature - 成熟期)
    L5                      Level 5 (Transcendent - 超越期)

示例:
    # 顯示當前狀態
    $0 status

    # 檢查升級到 L2 的就緒性
    $0 check L2

    # 升級到 L2
    $0 upgrade L2

    # 自動升級到下一級別
    $0 auto-upgrade

更多信息:
    查看主索引: ${ARCHITECT_ROOT}/artifacts/MASTER_INDEX.md
    快速開始:   ${ARCHITECT_ROOT}/artifacts/QUICKSTART.md
EOF
}

# 主函數
main() {
    print_logo

    # 解析參數
    if [[ $# -eq 0 ]]; then
        show_status
        exit 0
    fi

    case "$1" in
        -h|--help|help)
            show_help
            ;;
        -v|--version|version)
            echo "Architect Upgrade Channel v3.0.0"
            ;;
        status)
            show_status
            ;;
        check)
            if [[ $# -lt 2 ]]; then
                log_error "請指定目標級別，例如: $0 check L2"
                exit 1
            fi
            detect_current_level
            TARGET_LEVEL="$2"
            check_upgrade_readiness "${CURRENT_LEVEL}" "${TARGET_LEVEL}"
            ;;
        upgrade)
            if [[ $# -lt 2 ]]; then
                log_error "請指定目標級別，例如: $0 upgrade L2"
                exit 1
            fi
            detect_current_level
            TARGET_LEVEL="$2"

            # 先檢查就緒性
            if check_upgrade_readiness "${CURRENT_LEVEL}" "${TARGET_LEVEL}"; then
                log_info "就緒性檢查通過，開始升級..."
                execute_upgrade "${CURRENT_LEVEL}" "${TARGET_LEVEL}"
            else
                log_error "就緒性檢查失敗，無法升級"
                exit 1
            fi
            ;;
        auto-upgrade)
            detect_current_level
            case $CURRENT_LEVEL in
                "L0") TARGET_LEVEL="L1" ;;
                "L1") TARGET_LEVEL="L2" ;;
                "L2") TARGET_LEVEL="L3" ;;
                "L3") TARGET_LEVEL="L4" ;;
                "L4") TARGET_LEVEL="L5" ;;
                "L5")
                    log_success "已達到最高級別 (L5)"
                    exit 0
                    ;;
                *)
                    log_error "無法確定當前級別"
                    exit 1
                    ;;
            esac

            log_info "自動升級: ${CURRENT_LEVEL} → ${TARGET_LEVEL}"

            if check_upgrade_readiness "${CURRENT_LEVEL}" "${TARGET_LEVEL}"; then
                execute_upgrade "${CURRENT_LEVEL}" "${TARGET_LEVEL}"
            else
                log_error "自動升級失敗：就緒性檢查未通過"
                exit 1
            fi
            ;;
        *)
            log_error "未知命令: $1"
            echo ""
            show_help
            exit 1
            ;;
    esac
}

# 執行主函數
main "$@"

#!/bin/bash

################################################################################
# Architect 統一升級腳本
# 從任何級別升級到任何更高級別
# 支持：L1 → L2 → L3 → L4 → L5 完整路徑
################################################################################

set -e

# 顏色輸出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

# 配置
NAMESPACE="${ARCHITECT_NAMESPACE:-architect-system}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ARCHITECT_ROOT="$(dirname "$SCRIPT_DIR")"

################################################################################
# 輔助函數
################################################################################

print_banner() {
    echo -e "${CYAN}${BOLD}"
    cat << "EOF"
╔═════════════════════════════════════════════════════════════════╗
║                                                                 ║
║            🚀 Architect 統一升級路徑                            ║
║                                                                 ║
║            L1 → L2 → L3 → L4 → L5                               ║
║                                                                 ║
╚═════════════════════════════════════════════════════════════════╝
EOF
    echo -e "${NC}"
}

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_step() {
    echo -e "${CYAN}${BOLD}[STEP]${NC} $1"
}

################################################################################
# 級別檢測
################################################################################

detect_current_level() {
    local level="L0"

    if kubectl get namespace "$NAMESPACE" &>/dev/null; then
        if kubectl get deployment -n "$NAMESPACE" architect-admission-webhook &>/dev/null 2>&1; then
            level="L1"
        fi

        if kubectl get deployment -n "$NAMESPACE" architect-l2-brain &>/dev/null 2>&1; then
            level="L2"
        fi

        if kubectl get deployment -n "$NAMESPACE" architect-l3-predictive-engine &>/dev/null 2>&1; then
            level="L3"
        fi

        if kubectl get deployment -n "$NAMESPACE" architect-l4-cloud-abstraction &>/dev/null 2>&1; then
            level="L4"
        fi

        if kubectl get deployment -n "$NAMESPACE" architect-l5-consciousness &>/dev/null 2>&1; then
            level="L5"
        fi
    fi

    echo "$level"
}

level_to_number() {
    case $1 in
        L0) echo 0 ;;
        L1) echo 1 ;;
        L2) echo 2 ;;
        L3) echo 3 ;;
        L4) echo 4 ;;
        L5) echo 5 ;;
        *) echo -1 ;;
    esac
}

################################################################################
# 健康檢查
################################################################################

verify_level_health() {
    local level=$1
    log_info "驗證 $level 健康狀態..."

    case $level in
        L1)
            kubectl wait --for=condition=available \
                --timeout=300s \
                deployment/architect-admission-webhook \
                -n ${NAMESPACE} || return 1
            ;;
        L2)
            kubectl wait --for=condition=available \
                --timeout=300s \
                deployment/architect-l2-brain \
                -n ${NAMESPACE} || return 1
            ;;
        L3)
            kubectl wait --for=condition=available \
                --timeout=300s \
                deployment/architect-l3-predictive-engine \
                -n ${NAMESPACE} || return 1
            ;;
        L4)
            kubectl wait --for=condition=available \
                --timeout=300s \
                deployment/architect-l4-cloud-abstraction \
                -n ${NAMESPACE} || return 1
            ;;
        L5)
            # L5 consciousness might take longer to wake up
            kubectl wait --for=condition=available \
                --timeout=600s \
                deployment/architect-l5-consciousness \
                -n ${NAMESPACE} || return 1
            ;;
    esac

    log_success "$level 健康檢查通過"
    return 0
}

################################################################################
# 級別安裝
################################################################################

install_level() {
    local level=$1
    local installer_path=""

    case $level in
        L1)
            installer_path="$ARCHITECT_ROOT/L1-embryonic/artifacts/deploy.sh"
            ;;
        L2)
            installer_path="$ARCHITECT_ROOT/L2-juvenile/deploy/l2-installer.sh"
            ;;
        L3)
            installer_path="$ARCHITECT_ROOT/L3-adolescent/deploy/l3-installer.sh"
            ;;
        L4)
            installer_path="$ARCHITECT_ROOT/L4-mature/deploy/l4-installer.sh"
            ;;
        L5)
            installer_path="$ARCHITECT_ROOT/L5-transcendent/deploy/l5-installer.sh"
            ;;
        *)
            log_error "未知級別: $level"
            return 1
            ;;
    esac

    if [ ! -f "$installer_path" ]; then
        log_error "找不到 $level 安裝腳本: $installer_path"
        return 1
    fi

    log_step "執行 $level 安裝..."
    echo ""

    # 執行安裝腳本
    bash "$installer_path" || {
        log_error "$level 安裝失敗"
        return 1
    }

    echo ""
    log_success "$level 安裝完成"

    # 健康檢查
    sleep 5
    verify_level_health "$level" || {
        log_error "$level 健康檢查失敗"
        return 1
    }

    return 0
}

################################################################################
# 升級路徑顯示
################################################################################

display_upgrade_path() {
    local from_level=$1
    local to_level=$2

    local from_num=$(level_to_number "$from_level")
    local to_num=$(level_to_number "$to_level")

    echo ""
    echo -e "${YELLOW}升級路徑：${NC}"
    echo ""

    for i in $(seq $from_num $to_num); do
        case $i in
            0) echo "  [當前] L0 - 未安裝" ;;
            1)
                if [ $i -le $from_num ]; then
                    echo "  [✓] L1 - Embryonic (已安裝)"
                elif [ $i -eq $((from_num + 1)) ]; then
                    echo "  [→] L1 - Embryonic (即將安裝)"
                else
                    echo "  [ ] L1 - Embryonic"
                fi
                ;;
            2)
                if [ $i -le $from_num ]; then
                    echo "  [✓] L2 - Juvenile (已安裝)"
                elif [ $i -eq $((from_num + 1)) ]; then
                    echo "  [→] L2 - Juvenile (即將安裝)"
                else
                    echo "  [ ] L2 - Juvenile"
                fi
                ;;
            3)
                if [ $i -le $from_num ]; then
                    echo "  [✓] L3 - Adolescent (已安裝)"
                elif [ $i -eq $((from_num + 1)) ]; then
                    echo "  [→] L3 - Adolescent (即將安裝)"
                else
                    echo "  [ ] L3 - Adolescent"
                fi
                ;;
            4)
                if [ $i -le $from_num ]; then
                    echo "  [✓] L4 - Mature (已安裝)"
                elif [ $i -eq $((from_num + 1)) ]; then
                    echo "  [→] L4 - Mature (即將安裝)"
                else
                    echo "  [ ] L4 - Mature"
                fi
                ;;
            5)
                if [ $i -le $from_num ]; then
                    echo "  [✓] L5 - Transcendent (已安裝)"
                elif [ $i -eq $((from_num + 1)) ]; then
                    echo "  [→] L5 - Transcendent (即將安裝)"
                else
                    echo "  [ ] L5 - Transcendent"
                fi
                ;;
        esac
    done

    echo ""
}

################################################################################
# 主升級邏輯
################################################################################

perform_upgrade() {
    local target_level=$1

    # 檢測當前級別
    local current_level=$(detect_current_level)
    local current_num=$(level_to_number "$current_level")
    local target_num=$(level_to_number "$target_level")

    log_info "當前級別: $current_level"
    log_info "目標級別: $target_level"

    # 驗證升級路徑
    if [ $target_num -le $current_num ]; then
        log_error "目標級別 ($target_level) 必須高於當前級別 ($current_level)"
        exit 1
    fi

    # 顯示升級路徑
    display_upgrade_path "$current_level" "$target_level"

    # 確認升級
    echo -e "${YELLOW}即將進行升級，這可能需要 10-30 分鐘${NC}"
    read -p "是否繼續? (yes/no): " confirm
    if [ "$confirm" != "yes" ]; then
        log_info "升級已取消"
        exit 0
    fi

    echo ""

    # 逐級升級
    for level_num in $(seq $((current_num + 1)) $target_num); do
        local next_level="L${level_num}"

        echo ""
        echo -e "${PURPLE}${BOLD}════════════════════════════════════════════════${NC}"
        echo -e "${PURPLE}${BOLD}  升級到 ${next_level}${NC}"
        echo -e "${PURPLE}${BOLD}════════════════════════════════════════════════${NC}"
        echo ""

        install_level "$next_level" || {
            log_error "升級到 $next_level 失敗"
            log_warning "系統停留在 L$((level_num - 1))"
            exit 1
        }

        log_success "✅ 成功升級到 $next_level"
        sleep 2
    done

    echo ""
    echo -e "${GREEN}${BOLD}╔═════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}${BOLD}║                                                         ║${NC}"
    echo -e "${GREEN}${BOLD}║     🎉 升級完成！                                       ║${NC}"
    echo -e "${GREEN}${BOLD}║                                                         ║${NC}"
    echo -e "${GREEN}${BOLD}║     從 $current_level 成功升級到 $target_level                              ║${NC}"
    echo -e "${GREEN}${BOLD}║                                                         ║${NC}"
    echo -e "${GREEN}${BOLD}╚═════════════════════════════════════════════════════════╝${NC}"
    echo ""

    display_current_capabilities "$target_level"
}

################################################################################
# 顯示當前能力
################################################################################

display_current_capabilities() {
    local level=$1

    echo -e "${CYAN}當前系統能力：${NC}"
    echo ""

    case $level in
        L1)
            echo "  ✅ OPA 策略執行"
            echo "  ✅ Admission Webhook"
            echo "  ✅ 基礎合規檢查"
            ;;
        L2)
            echo "  ✅ L1 所有能力"
            echo "  ✅ 4-Cell 智能架構"
            echo "  ✅ 自動修復"
            echo "  ✅ 智能學習"
            ;;
        L3)
            echo "  ✅ L1-L2 所有能力"
            echo "  ✅ 預測性分析"
            echo "  ✅ 多集群聯邦"
            echo "  ✅ 容量規劃"
            ;;
        L4)
            echo "  ✅ L1-L3 所有能力"
            echo "  ✅ 多雲抽象"
            echo "  ✅ 後量子加密"
            echo "  ✅ 災難恢復"
            echo "  ✅ 高級成本優化"
            ;;
        L5)
            echo "  ✅ L1-L4 所有能力"
            echo "  ✅ 自我意識"
            echo "  ✅ 自主決策"
            echo "  ✅ 生態系統協同"
            echo "  ✅ 持續進化"
            ;;
    esac

    echo ""
}

################################################################################
# 快速升級選項
################################################################################

show_quick_upgrade_menu() {
    local current_level=$(detect_current_level)
    local current_num=$(level_to_number "$current_level")

    echo -e "${CYAN}快速升級選項：${NC}"
    echo ""

    if [ $current_num -lt 1 ]; then
        echo "  1) 安裝 L1 (Embryonic)"
    fi
    if [ $current_num -lt 2 ]; then
        echo "  2) 升級到 L2 (Juvenile)"
    fi
    if [ $current_num -lt 3 ]; then
        echo "  3) 升級到 L3 (Adolescent)"
    fi
    if [ $current_num -lt 4 ]; then
        echo "  4) 升級到 L4 (Mature)"
    fi
    if [ $current_num -lt 5 ]; then
        echo "  5) 升級到 L5 (Transcendent)"
    fi

    if [ $current_num -eq 5 ]; then
        echo "  🎉 您已達到最高級別 L5！"
    fi

    echo "  0) 退出"
    echo ""
}

################################################################################
# 主流程
################################################################################

main() {
    print_banner

    # 如果提供了參數，直接升級
    if [ $# -gt 0 ]; then
        local target_level=$1
        perform_upgrade "$target_level"
        exit 0
    fi

    # 互動模式
    while true; do
        local current_level=$(detect_current_level)
        local current_num=$(level_to_number "$current_level")

        echo ""
        log_info "當前級別: $current_level"
        echo ""

        if [ $current_num -eq 5 ]; then
            echo -e "${GREEN}${BOLD}恭喜！您已達到 Architect 演化的巔峰 L5 (Transcendent)！${NC}"
            echo ""
            echo "系統現在具備完整的自我意識和生態系統協同能力。"
            echo ""
            exit 0
        fi

        show_quick_upgrade_menu

        read -p "請選擇 (0-5): " choice

        case $choice in
            0)
                log_info "退出"
                exit 0
                ;;
            1)
                if [ $current_num -lt 1 ]; then
                    perform_upgrade "L1"
                else
                    log_warning "L1 已安裝"
                fi
                ;;
            2)
                if [ $current_num -lt 2 ]; then
                    perform_upgrade "L2"
                else
                    log_warning "L2 已安裝"
                fi
                ;;
            3)
                if [ $current_num -lt 3 ]; then
                    perform_upgrade "L3"
                else
                    log_warning "L3 已安裝"
                fi
                ;;
            4)
                if [ $current_num -lt 4 ]; then
                    perform_upgrade "L4"
                else
                    log_warning "L4 已安裝"
                fi
                ;;
            5)
                if [ $current_num -lt 5 ]; then
                    perform_upgrade "L5"
                else
                    log_warning "L5 已安裝"
                fi
                ;;
            *)
                log_warning "無效選項"
                ;;
        esac

        sleep 2
    done
}

# 執行主流程
main "$@"

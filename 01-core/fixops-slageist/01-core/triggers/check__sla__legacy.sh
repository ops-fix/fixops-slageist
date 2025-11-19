#!/usr/bin/env bash

# ╔═══════════════════════════════════════════════════════════════════════╗
# ║ fixops-slageist - SLA 監控觸發器                                      ║
# ║ SLA Check Trigger (runs every 5 minutes)                            ║
# ╚═══════════════════════════════════════════════════════════════════════╝

set -euo pipefail

# ═══════════════════════════════════════════════════════════════════════
# 配置
# ═══════════════════════════════════════════════════════════════════════

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
INTENT_PARSER="$PROJECT_ROOT/02-engines/intent__parser.sh"
SLA_THRESHOLDS="$PROJECT_ROOT/01-core/policies/sla__thresholds.yaml"
SLA_STATUS="$PROJECT_ROOT/01-core/meta/sla__status.yaml"

# 顏色
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# ═══════════════════════════════════════════════════════════════════════
# 日誌函數
# ═══════════════════════════════════════════════════════════════════════

log_info() {
    echo -e "${BLUE}[SLA_CHECK]${NC} $*" >&2
}

log_success() {
    echo -e "${GREEN}[SLA_OK]${NC} $*" >&2
}

log_warning() {
    echo -e "${YELLOW}[SLA_VIOLATION]${NC} $*" >&2
}

log_error() {
    echo -e "${RED}[SLA_ERROR]${NC} $*" >&2
}

# ═══════════════════════════════════════════════════════════════════════
# SLA 檢查函數
# ═══════════════════════════════════════════════════════════════════════

check_api_server_latency() {
    log_info "Checking API Server latency..."
    
    # 這裡應該從 Prometheus 或其他監控系統獲取數據
    # 現在是示例邏輯
    
    local p95_latency=45
    local threshold=50
    
    if (( $(echo "$p95_latency > $threshold" | bc -l) )); then
        log_warning "API Server P95 latency: ${p95_latency}ms > threshold ${threshold}ms"
        bash "$INTENT_PARSER" sla_breach "p95_latency_ms" "$p95_latency" "$threshold"
        return 1
    else
        log_success "API Server latency OK: ${p95_latency}ms <= ${threshold}ms"
        return 0
    fi
}

check_system_availability() {
    log_info "Checking system availability..."
    
    # 從監控系統查詢可用性
    local availability=99.98
    local target=99.99
    
    if (( $(echo "$availability < $target" | bc -l) )); then
        log_warning "System availability: ${availability}% < target ${target}%"
        return 1
    else
        log_success "System availability OK: ${availability}%"
        return 0
    fi
}

check_error_rate() {
    log_info "Checking error rate..."
    
    # 從監控系統查詢錯誤率
    local error_rate=0.5
    local threshold=1.0
    
    if (( $(echo "$error_rate > $threshold" | bc -l) )); then
        log_warning "Error rate: ${error_rate}% > threshold ${threshold}%"
        return 1
    else
        log_success "Error rate OK: ${error_rate}%"
        return 0
    fi
}

# ═══════════════════════════════════════════════════════════════════════
# 更新 SLA 狀態文件
# ═══════════════════════════════════════════════════════════════════════

update_sla_status() {
    local status=$1
    
    cat > "$SLA_STATUS" <<EOF
last_updated: "$(date -u +"%Y-%m-%dT%H:%M:%SZ")"
next_check: "$(date -u -d '+5 minutes' +"%Y-%m-%dT%H:%M:%SZ")"
status: "$status"
availability:
  current_pct: 99.98
  target_pct: 99.99
  status: "$([ "$status" = "healthy" ] && echo "healthy" || echo "degraded")"
EOF
    
    log_success "SLA status updated: $status"
}

# ═══════════════════════════════════════════════════════════════════════
# 主程序
# ═══════════════════════════════════════════════════════════════════════

main() {
    local timestamp
    timestamp=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
    
    log_info "=========================================="
    log_info "SLA Monitor Check - $timestamp"
    log_info "=========================================="
    
    # 執行所有 SLA 檢查
    local all_ok=true
    
    if ! check_api_server_latency; then
        all_ok=false
    fi
    
    if ! check_system_availability; then
        all_ok=false
    fi
    
    if ! check_error_rate; then
        all_ok=false
    fi
    
    # 更新狀態
    if [ "$all_ok" = true ]; then
        log_success "All SLA checks passed ✅"
        update_sla_status "healthy"
        exit 0
    else
        log_warning "Some SLA checks failed ⚠️"
        update_sla_status "degraded"
        exit 1
    fi
}

# 執行
main "$@"

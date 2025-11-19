#!/usr/bin/env bash

# ╔═══════════════════════════════════════════════════════════════════════╗
# ║ fixops-slageist v1.0 - 意圖解析引擎                                   ║
# ║ Intent Parser Engine                                                  ║
# ║ 將原始事件轉換為可執行的決策                                           ║
# ╚═══════════════════════════════════════════════════════════════════════╝

set -euo pipefail

# ═══════════════════════════════════════════════════════════════════════
# 配置
# ═══════════════════════════════════════════════════════════════════════

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
DECISIONS_LOG="$PROJECT_ROOT/01-core/meta/decisions.yaml"
EVIDENCE_DIR="$PROJECT_ROOT/evidence"
REMEDIATION_RULES="$PROJECT_ROOT/01-core/policies/remediation__rules.rego"
ENV_FILE="$PROJECT_ROOT/.env"

# Load environment configuration
if [ -f "$ENV_FILE" ]; then
    set -a
    source "$ENV_FILE"
    set +a
fi

# 顏色輸出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# ═══════════════════════════════════════════════════════════════════════
# 日誌函數
# ═══════════════════════════════════════════════════════════════════════

log_info() {
    echo -e "${BLUE}[INFO]${NC} $*" >&2
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $*" >&2
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $*" >&2
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $*" >&2
}

# ═══════════════════════════════════════════════════════════════════════
# 核心函數 1：生成唯一決策 ID
# ═══════════════════════════════════════════════════════════════════════

generate_decision_id() {
    local date_part=$(date +%Y-%m-%d)
    local seq_num=$(grep -c "decision_id:" "$DECISIONS_LOG" 2>/dev/null || echo "0")
    seq_num=$((seq_num + 1))
    printf "dec-%s-%03d" "$date_part" "$seq_num"
}

# ═══════════════════════════════════════════════════════════════════════
# 核心函數 2：解析事件並確定意圖
# ═══════════════════════════════════════════════════════════════════════

parse_event() {
    local event_type=$1
    local metric_name=$2
    local metric_value=$3
    local threshold=$4
    
    log_info "Parsing event: type=$event_type, metric=$metric_name, value=$metric_value, threshold=$threshold"
    
    # 決策邏輯基於規則
    case "$event_type" in
        "sla_breach")
            parse_sla_breach "$metric_name" "$metric_value" "$threshold"
            ;;
        "format_violation")
            parse_format_violation "$metric_name" "$metric_value"
            ;;
        "error_recovery")
            parse_error_recovery "$metric_name" "$metric_value"
            ;;
        *)
            echo "unknown_event"
            return 1
            ;;
    esac
}

# ═══════════════════════════════════════════════════════════════════════
# 專用解析器 1：SLA 違規
# ═══════════════════════════════════════════════════════════════════════

parse_sla_breach() {
    local metric_name=$1
    local metric_value=$2
    local threshold=$3
    
    # 計算違規程度
    local breach_factor=$(echo "scale=2; $metric_value / $threshold" | bc)
    
    # 決定意圖和信心度
    local action intent confidence
    
    if (( $(echo "$breach_factor > 3" | bc -l) )); then
        # 非常嚴重 → 自動擴容
        action="auto_scale_up"
        confidence="0.95"
    elif (( $(echo "$breach_factor > 1.5" | bc -l) )); then
        # 中度違規 → 自動優化
        action="auto_optimize_resources"
        confidence="0.85"
    else
        # 輕微違規 → 監視
        action="increase_monitoring"
        confidence="0.75"
    fi
    
    # 輸出為 JSON
    cat <<EOF
{
  "action": "$action",
  "reason": "SLA breach detected: $metric_name=$metric_value > threshold=$threshold (factor=$breach_factor)",
  "target_system": "production",
  "confidence_score": $confidence,
  "auto_execute": $([ "$(echo "$confidence > 0.8" | bc -l)" -eq 1 ] && echo "true" || echo "false")
}
EOF
}

# ═══════════════════════════════════════════════════════════════════════
# 專用解析器 2：格式違規
# ═══════════════════════════════════════════════════════════════════════

parse_format_violation() {
    local check_type=$1
    local violation=$2
    
    local action intent confidence
    
    case "$check_type" in
        "file_naming_convention")
            action="auto_fix_format"
            confidence="0.99"
            ;;
        "sha256_usage")
            action="replace_with_sha3_512"
            confidence="0.98"
            ;;
        "base64_encoding")
            action="replace_with_blake3"
            confidence="0.97"
            ;;
        *)
            action="manual_review"
            confidence="0.50"
            ;;
    esac
    
    cat <<EOF
{
  "action": "$action",
  "reason": "Format violation detected: $violation",
  "target_system": "governance",
  "confidence_score": $confidence,
  "auto_execute": true,
  "severity": "medium"
}
EOF
}

# ═══════════════════════════════════════════════════════════════════════
# 專用解析器 3：錯誤恢復
# ═══════════════════════════════════════════════════════════════════════

parse_error_recovery() {
    local error_code=$1
    local error_details=$2
    
    # 檢查錯誤的嚴重程度和可修復性
    local action confidence
    
    case "$error_code" in
        "db_replication_lag"*)
            # 數據庫副本延遲 → 需要人工
            action="trigger_rollback_and_escalate"
            confidence="0.45"
            ;;
        "pod_restart_loop"*)
            # Pod 重啟循環 → 自動刪除，讓 K8s 重新調度
            action="force_pod_recreation"
            confidence="0.75"
            ;;
        "memory_leak"*)
            # 記憶體洩漏 → 重啟容器
            action="restart_container"
            confidence="0.80"
            ;;
        *)
            action="escalate_to_human"
            confidence="0.40"
            ;;
    esac
    
    cat <<EOF
{
  "action": "$action",
  "reason": "Error recovery needed: $error_code - $error_details",
  "target_system": "infrastructure",
  "confidence_score": $confidence,
  "auto_execute": $([ "$(echo "$confidence > 0.7" | bc -l)" -eq 1 ] && echo "true" || echo "false"),
  "severity": "critical"
}
EOF
}

# ═══════════════════════════════════════════════════════════════════════
# 核心函數 3：決定是否執行 + 生成決策記錄
# ═══════════════════════════════════════════════════════════════════════

make_decision() {
    local event_type=$1
    local metric_name=$2
    local metric_value=$3
    local threshold=$4
    
    # 解析意圖
    local intent_json
    intent_json=$(parse_event "$event_type" "$metric_name" "$metric_value" "$threshold")
    
    local action=$(echo "$intent_json" | jq -r '.action')
    local reason=$(echo "$intent_json" | jq -r '.reason')
    local confidence=$(echo "$intent_json" | jq -r '.confidence_score')
    local auto_execute=$(echo "$intent_json" | jq -r '.auto_execute')
    
    log_info "Intent determined: action=$action, confidence=$confidence"
    
    # 生成決策 ID
    local decision_id
    decision_id=$(generate_decision_id)
    
    # 決定是否執行
    if [ "$auto_execute" = "true" ] && (( $(echo "$confidence > 0.8" | bc -l) )); then
        log_success "Decision approved for auto-execution"
        echo "DECISION_ID=$decision_id"
        echo "ACTION=$action"
        echo "CONFIDENCE=$confidence"
        echo "AUTO_EXECUTE=true"
        echo "INTENT_JSON=$intent_json"
        return 0
    else
        log_warning "Decision requires human review or escalation"
        echo "DECISION_ID=$decision_id"
        echo "ACTION=$action"
        echo "CONFIDENCE=$confidence"
        echo "AUTO_EXECUTE=false"
        echo "INTENT_JSON=$intent_json"
        return 1
    fi
}

# ═══════════════════════════════════════════════════════════════════════
# 核心函數 4：記錄決策到文件
# ═══════════════════════════════════════════════════════════════════════

record_decision() {
    local decision_id=$1
    local event_type=$2
    local action=$3
    local confidence=$4
    local status=$5  # "executed", "escalated", "pending"
    local details_json=$6
    
    mkdir -p "$EVIDENCE_DIR"
    
    local timestamp
    timestamp=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
    
    # 生成決策記錄（簡化版，追加到 YAML）
    cat >> "$DECISIONS_LOG" <<EOF

  # ─── Decision: $decision_id ──────────────────
  - decision_id: "$decision_id"
    timestamp: "$timestamp"
    trigger:
      type: "$event_type"
    intent:
      action: "$action"
      confidence_score: $confidence
    execution:
      status: "$status"
      timestamp: "$timestamp"
    metadata:
      tags: ["auto-generated", "$event_type"]

EOF
    
    log_success "Decision recorded: $decision_id -> $status"
}

# ═══════════════════════════════════════════════════════════════════════
# 主程序
# ═══════════════════════════════════════════════════════════════════════

main() {
    if [[ $# -lt 4 ]]; then
        log_error "Usage: $0 <event_type> <metric_name> <metric_value> <threshold>"
        log_error "Example: $0 sla_breach p95_latency_ms 156 50"
        exit 1
    fi
    
    local event_type=$1
    local metric_name=$2
    local metric_value=$3
    local threshold=$4
    
    log_info "=== fixops-slageist Intent Parser ==="
    log_info "Event: $event_type | Metric: $metric_name=$metric_value | Threshold: $threshold"
    
    # 執行決策
    if make_decision "$event_type" "$metric_name" "$metric_value" "$threshold" > /tmp/decision_output.txt 2>&1; then
        # 決策可以自動執行
        source /tmp/decision_output.txt
        log_success "Executing action: $ACTION"
        record_decision "$DECISION_ID" "$event_type" "$ACTION" "$CONFIDENCE" "executed" "$INTENT_JSON"
        exit 0
    else
        # 決策需要升級
        source /tmp/decision_output.txt
        log_warning "Escalating decision: $ACTION (confidence=$CONFIDENCE)"
        record_decision "$DECISION_ID" "$event_type" "$ACTION" "$CONFIDENCE" "escalated" "$INTENT_JSON"
        exit 2  # 特別的退出碼表示需要升級
    fi
}

# 執行主程序
main "$@"

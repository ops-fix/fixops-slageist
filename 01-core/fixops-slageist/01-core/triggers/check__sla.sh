#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
INTENT_PARSER="$PROJECT_ROOT/02-engines/intent__parser.sh"
SLA_STATUS="$PROJECT_ROOT/01-core/meta/sla__status.yaml"
ENV_FILE="$PROJECT_ROOT/.env"

# Load environment configuration
if [ -f "$ENV_FILE" ]; then
    set -a
    source "$ENV_FILE"
    set +a
fi

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_info() { echo -e "${BLUE}[SLA_CHECK]${NC} $*" >&2; }
log_success() { echo -e "${GREEN}[SLA_OK]${NC} $*" >&2; }
log_warning() { echo -e "${YELLOW}[SLA_VIOLATION]${NC} $*" >&2; }

# Prometheus query function
query_prometheus() {
    local query=$1
    local prometheus_url="${PROMETHEUS_URL:-http://prometheus:9090}"
    
    if command -v curl &> /dev/null; then
        local result
        result=$(curl -s "${prometheus_url}/api/v1/query?query=${query}" 2>/dev/null || echo "")
        
        if [ -n "$result" ] && echo "$result" | grep -q '"status":"success"'; then
            echo "$result" | grep -o '"value":\[[^]]*\]' | grep -o '[0-9.]*' | tail -1
            return 0
        fi
    fi
    return 1
}

# Send notification function
send_notification() {
    local message=$1
    local severity=${2:-warning}
    
    # Slack notification
    if [ -n "${SLACK_WEBHOOK_URL:-}" ]; then
        local color
        case $severity in
            critical) color="danger" ;;
            warning) color="warning" ;;
            *) color="good" ;;
        esac
        
        curl -s -X POST "${SLACK_WEBHOOK_URL}" \
            -H 'Content-Type: application/json' \
            -d "{\"text\":\"FixOpsSLAgeist Alert\",\"attachments\":[{\"color\":\"$color\",\"text\":\"$message\"}]}" \
            &>/dev/null || true
    fi
    
    # PagerDuty notification (for critical only)
    if [ "$severity" = "critical" ] && [ -n "${PAGERDUTY_KEY:-}" ]; then
        curl -s -X POST "https://events.pagerduty.com/v2/enqueue" \
            -H 'Content-Type: application/json' \
            -d "{\"routing_key\":\"$PAGERDUTY_KEY\",\"event_action\":\"trigger\",\"payload\":{\"summary\":\"$message\",\"severity\":\"critical\",\"source\":\"fixops-slageist\"}}" \
            &>/dev/null || true
    fi
}

check_api_server_latency() {
    log_info "Checking API Server latency..."
    
    # Try to get actual metrics from Prometheus
    local p95_latency
    if p95_latency=$(query_prometheus 'histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))'); then
        # Convert to milliseconds
        p95_latency=$(echo "$p95_latency * 1000" | bc -l 2>/dev/null || echo "45")
        p95_latency=${p95_latency%.*}  # Remove decimal
        log_info "Got P95 latency from Prometheus: ${p95_latency}ms"
    else
        # Fallback to simulated data
        p95_latency=45
        log_info "Using simulated P95 latency: ${p95_latency}ms (Prometheus unavailable)"
    fi
    
    local threshold=50
    
    if (( p95_latency > threshold )); then
        log_warning "API Server P95 latency: ${p95_latency}ms > threshold ${threshold}ms"
        send_notification "⚠️ SLA Violation: API latency ${p95_latency}ms exceeds threshold ${threshold}ms" "warning"
        bash "$INTENT_PARSER" sla_breach "p95_latency_ms" "$p95_latency" "$threshold" 2>/dev/null || true
        return 1
    else
        log_success "API Server latency OK: ${p95_latency}ms <= ${threshold}ms"
        return 0
    fi
}

check_system_availability() {
    log_info "Checking system availability..."
    
    # Try to get actual metrics from Prometheus
    local availability
    if availability=$(query_prometheus 'avg(up{job="api-server"}) * 100'); then
        log_info "Got availability from Prometheus: ${availability}%"
    else
        # Fallback to simulated data
        availability=99.98
        log_info "Using simulated availability: ${availability}% (Prometheus unavailable)"
    fi
    
    local target=99.99
    
    if (( $(echo "$availability < $target" | bc -l 2>/dev/null || echo "0") )); then
        log_warning "System availability: ${availability}% < target ${target}%"
        send_notification "⚠️ SLA Violation: System availability ${availability}% below target ${target}%" "warning"
        return 1
    else
        log_success "System availability OK: ${availability}%"
        return 0
    fi
}

check_error_rate() {
    log_info "Checking error rate..."
    
    # Try to get actual metrics from Prometheus
    local error_rate
    if error_rate=$(query_prometheus 'rate(http_requests_total{status=~"5.."}[5m]) / rate(http_requests_total[5m]) * 100'); then
        log_info "Got error rate from Prometheus: ${error_rate}%"
    else
        # Fallback to simulated data
        error_rate=0.5
        log_info "Using simulated error rate: ${error_rate}% (Prometheus unavailable)"
    fi
    
    local threshold=1.0
    
    if (( $(echo "$error_rate > $threshold" | bc -l 2>/dev/null || echo "0") )); then
        log_warning "Error rate: ${error_rate}% > threshold ${threshold}%"
        send_notification "⚠️ SLA Violation: Error rate ${error_rate}% exceeds threshold ${threshold}%" "warning"
        return 1
    else
        log_success "Error rate OK: ${error_rate}%"
        return 0
    fi
}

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

main() {
    local timestamp
    timestamp=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
    
    log_info "=========================================="
    log_info "SLA Monitor Check - $timestamp"
    log_info "=========================================="
    log_info "Prometheus: ${PROMETHEUS_URL:-not configured}"
    log_info "Kubernetes: ${KUBE_CONTEXT:-not configured}"
    log_info "Notifications: $([ -n "${SLACK_WEBHOOK_URL:-}" ] && echo 'Slack ✅' || echo 'Slack ⚠️') $([ -n "${PAGERDUTY_KEY:-}" ] && echo 'PagerDuty ✅' || echo 'PagerDuty ⚠️')"
    log_info "=========================================="
    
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
    
    if [ "$all_ok" = true ]; then
        log_success "All SLA checks passed ✅"
        update_sla_status "healthy"
        exit 0
    else
        log_warning "Some SLA checks failed ⚠️"
        update_sla_status "degraded"
        send_notification "⚠️ SLA Status: System degraded - one or more checks failed" "warning"
        exit 1
    fi
}

main "$@"

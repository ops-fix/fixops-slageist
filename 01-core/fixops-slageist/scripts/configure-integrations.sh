#!/usr/bin/env bash

# ╔═══════════════════════════════════════════════════════════════════════╗
# ║ fixops-slageist - 集成配置腳本                                         ║
# ║ Integration Configuration Script                                      ║
# ║ 配置 Kubernetes, Prometheus, PagerDuty 和 Cron 自動化                ║
# ╚═══════════════════════════════════════════════════════════════════════╝

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="$PROJECT_ROOT/.env"

# 顏色
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

log_info() { echo -e "${BLUE}[INFO]${NC} $*"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $*"; }
log_warning() { echo -e "${YELLOW}[WARNING]${NC} $*"; }
log_error() { echo -e "${RED}[ERROR]${NC} $*"; }

echo ""
echo "╔═══════════════════════════════════════════════════════════════════╗"
echo "║     fixops-slageist 集成配置向導                                 ║"
echo "║     Integration Configuration Wizard                              ║"
echo "╚═══════════════════════════════════════════════════════════════════╝"
echo ""

# ═══════════════════════════════════════════════════════════════════════
# 1. Kubernetes 集成配置
# ═══════════════════════════════════════════════════════════════════════

log_info "步驟 1/4: 配置 Kubernetes 集成"
echo "─────────────────────────────────────────────────────────────────"
echo ""

if command -v kubectl &> /dev/null; then
    log_success "kubectl 已安裝"
    
    # 檢查是否有可用的 context
    if kubectl config get-contexts &> /dev/null; then
        CURRENT_CONTEXT=$(kubectl config current-context 2>/dev/null || echo "none")
        log_info "當前 Kubernetes context: $CURRENT_CONTEXT"
        
        # 在 CI 環境中自動使用當前 context
        KUBE_CONTEXT="$CURRENT_CONTEXT"
        KUBE_NAMESPACE="default"
        
        # 更新 .env
        sed -i.bak "s|^KUBE_CONTEXT=.*|KUBE_CONTEXT=$KUBE_CONTEXT|" "$ENV_FILE" 2>/dev/null || true
        sed -i.bak "s|^KUBE_NAMESPACE=.*|KUBE_NAMESPACE=$KUBE_NAMESPACE|" "$ENV_FILE" 2>/dev/null || true
        
        log_success "Kubernetes 配置已更新: context=$KUBE_CONTEXT, namespace=$KUBE_NAMESPACE"
    else
        log_warning "無可用的 Kubernetes context"
        log_info "如需配置，請運行: kubectl config use-context YOUR_CONTEXT"
    fi
else
    log_warning "kubectl 未安裝，跳過 Kubernetes 配置"
    log_info "安裝方法: https://kubernetes.io/docs/tasks/tools/"
fi

echo ""

# ═══════════════════════════════════════════════════════════════════════
# 2. Prometheus 集成配置
# ═══════════════════════════════════════════════════════════════════════

log_info "步驟 2/4: 配置 Prometheus 集成"
echo "─────────────────────────────────────────────────────────────────"
echo ""

# 在 CI 環境中使用默認配置
PROMETHEUS_URL="${PROMETHEUS_URL:-http://prometheus:9090}"

log_info "使用 Prometheus URL: $PROMETHEUS_URL"

# 添加到 .env
if grep -q "^PROMETHEUS_URL=" "$ENV_FILE" 2>/dev/null; then
    sed -i.bak "s|^#*PROMETHEUS_URL=.*|PROMETHEUS_URL=$PROMETHEUS_URL|" "$ENV_FILE"
else
    echo "" >> "$ENV_FILE"
    echo "# Prometheus" >> "$ENV_FILE"
    echo "PROMETHEUS_URL=$PROMETHEUS_URL" >> "$ENV_FILE"
fi

log_success "Prometheus 配置已保存: $PROMETHEUS_URL"

echo ""

# ═══════════════════════════════════════════════════════════════════════
# 3. PagerDuty 集成配置
# ═══════════════════════════════════════════════════════════════════════

log_info "步驟 3/4: 配置 PagerDuty 警報"
echo "─────────────────────────────────────────────────────────────────"
echo ""

# 在 CI 環境中使用環境變量或留空
PAGERDUTY_KEY="${PAGERDUTY_KEY:-}"
SLACK_WEBHOOK_URL="${SLACK_WEBHOOK_URL:-}"

if [ -n "$PAGERDUTY_KEY" ]; then
    # 添加到 .env（安全處理）
    if grep -q "^PAGERDUTY_KEY=" "$ENV_FILE" 2>/dev/null; then
        sed -i.bak "s|^#*PAGERDUTY_KEY=.*|PAGERDUTY_KEY=$PAGERDUTY_KEY|" "$ENV_FILE"
    else
        echo "" >> "$ENV_FILE"
        echo "# PagerDuty" >> "$ENV_FILE"
        echo "PAGERDUTY_KEY=$PAGERDUTY_KEY" >> "$ENV_FILE"
    fi
    log_success "PagerDuty 配置已保存"
else
    log_info "PAGERDUTY_KEY 環境變量未設置，跳過配置"
    log_info "手動配置: export PAGERDUTY_KEY=your_key 然後重新運行此腳本"
fi

if [ -n "$SLACK_WEBHOOK_URL" ]; then
    if grep -q "^SLACK_WEBHOOK_URL=" "$ENV_FILE" 2>/dev/null; then
        sed -i.bak "s|^#*SLACK_WEBHOOK_URL=.*|SLACK_WEBHOOK_URL=$SLACK_WEBHOOK_URL|" "$ENV_FILE"
    else
        echo "" >> "$ENV_FILE"
        echo "# Slack" >> "$ENV_FILE"
        echo "SLACK_WEBHOOK_URL=$SLACK_WEBHOOK_URL" >> "$ENV_FILE"
    fi
    log_success "Slack 配置已保存"
else
    log_info "SLACK_WEBHOOK_URL 環境變量未設置，跳過配置"
fi

echo ""

# ═══════════════════════════════════════════════════════════════════════
# 4. 啟用 Cron 自動監控
# ═══════════════════════════════════════════════════════════════════════

log_info "步驟 4/4: 啟用 Cron 自動監控"
echo "─────────────────────────────────────────────────────────────────"
echo ""

CRON_CMD="*/5 * * * * cd $PROJECT_ROOT && ./01-core/triggers/check__sla.sh >> /tmp/fixops-slageist.log 2>&1"

# 檢查是否已存在
if crontab -l 2>/dev/null | grep -q "check__sla.sh"; then
    log_warning "Cron 作業已存在，跳過添加"
else
    # 添加 cron 作業
    (crontab -l 2>/dev/null; echo "$CRON_CMD") | crontab - 2>/dev/null || {
        log_warning "無法添加 Cron 作業（可能在 CI 環境中）"
        log_info "手動啟用命令:"
        echo "  (crontab -l 2>/dev/null; echo \"$CRON_CMD\") | crontab -"
    }
    
    if crontab -l 2>/dev/null | grep -q "check__sla.sh"; then
        log_success "Cron 自動監控已啟用（每 5 分鐘執行一次）"
    fi
fi

echo ""

# ═══════════════════════════════════════════════════════════════════════
# 總結
# ═══════════════════════════════════════════════════════════════════════

echo "╔═══════════════════════════════════════════════════════════════════╗"
echo "║     配置完成！                                                    ║"
echo "╚═══════════════════════════════════════════════════════════════════╝"
echo ""

log_info "配置總結:"
echo "─────────────────────────────────────────────────────────────────"
echo ""

# 讀取並顯示配置
source "$ENV_FILE" 2>/dev/null || true

echo "📦 Kubernetes:"
if [ -n "${KUBE_CONTEXT:-}" ] && [ "$KUBE_CONTEXT" != "none" ]; then
    echo "  ✅ Context: $KUBE_CONTEXT"
    echo "  ✅ Namespace: ${KUBE_NAMESPACE:-default}"
else
    echo "  ⚠️  未配置或無可用集群"
fi

echo ""
echo "📊 Prometheus:"
if [ -n "${PROMETHEUS_URL:-}" ]; then
    echo "  ✅ URL: $PROMETHEUS_URL"
else
    echo "  ⚠️  未配置"
fi

echo ""
echo "🚨 PagerDuty:"
if [ -n "${PAGERDUTY_KEY:-}" ]; then
    echo "  ✅ 已配置"
else
    echo "  ⚠️  未配置（可選）"
fi

echo ""
echo "💬 Slack:"
if [ -n "${SLACK_WEBHOOK_URL:-}" ]; then
    echo "  ✅ 已配置"
else
    echo "  ⚠️  未配置（可選）"
fi

echo ""
echo "⏰ Cron 自動監控:"
if crontab -l 2>/dev/null | grep -q "check__sla.sh"; then
    echo "  ✅ 已啟用 (每 5 分鐘)"
    echo "  📝 日誌: /tmp/fixops-slageist.log"
else
    echo "  ⚠️  未啟用"
fi

echo ""
echo "─────────────────────────────────────────────────────────────────"
log_info "配置文件: $ENV_FILE"
log_info "手動測試: bash $PROJECT_ROOT/01-core/triggers/check__sla.sh"
log_info "查看儀表板: bash $PROJECT_ROOT/04-dashboards/sla__overview.sh"
log_info "查看日誌: tail -f /tmp/fixops-slageist.log"
echo ""

#!/usr/bin/env bash

# ╔═══════════════════════════════════════════════════════════════════════╗
# ║ fixops-slageist - 一鍵部署到 Kubernetes 腳本                           ║
# ║ One-Click Deployment to Kubernetes Script                            ║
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
CYAN='\033[0;36m'
NC='\033[0m'

log_info() { echo -e "${BLUE}[INFO]${NC} $*"; }
log_success() { echo -e "${GREEN}[✓]${NC} $*"; }
log_warning() { echo -e "${YELLOW}[⚠]${NC} $*"; }
log_error() { echo -e "${RED}[✗]${NC} $*"; }
log_step() { echo -e "${CYAN}[STEP]${NC} $*"; }

echo ""
echo "╔═══════════════════════════════════════════════════════════════════╗"
echo "║     FixOps SLAgeist - Kubernetes 部署腳本                        ║"
echo "║     Kubernetes Deployment Script                                  ║"
echo "╚═══════════════════════════════════════════════════════════════════╝"
echo ""

# ═══════════════════════════════════════════════════════════════════════
# 預檢查
# ═══════════════════════════════════════════════════════════════════════

log_step "1/7: 環境檢查"
echo "─────────────────────────────────────────────────────────────────"

# 檢查 kubectl
if ! command -v kubectl &> /dev/null; then
    log_error "kubectl 未安裝！"
    echo "安裝方法: https://kubernetes.io/docs/tasks/tools/"
    exit 1
fi
log_success "kubectl 已安裝"

# 檢查 K8s 連接
if ! kubectl cluster-info &> /dev/null; then
    log_error "無法連接到 Kubernetes 集群！"
    echo "請先配置 kubectl context: kubectl config use-context YOUR_CONTEXT"
    exit 1
fi
CURRENT_CONTEXT=$(kubectl config current-context)
log_success "已連接到集群: $CURRENT_CONTEXT"

# 檢查命名空間
NAMESPACE="${KUBE_NAMESPACE:-default}"
if ! kubectl get namespace "$NAMESPACE" &> /dev/null; then
    log_warning "命名空間 $NAMESPACE 不存在，將創建"
    kubectl create namespace "$NAMESPACE"
fi
log_success "命名空間: $NAMESPACE"

echo ""

# ═══════════════════════════════════════════════════════════════════════
# 加載環境變量
# ═══════════════════════════════════════════════════════════════════════

log_step "2/7: 加載配置"
echo "─────────────────────────────────────────────────────────────────"

if [ -f "$ENV_FILE" ]; then
    source "$ENV_FILE"
    log_success "已加載環境變量: $ENV_FILE"
else
    log_warning ".env 文件不存在，將使用默認值"
fi

# 默認值
PROMETHEUS_URL="${PROMETHEUS_URL:-http://prometheus.monitoring.svc.cluster.local:9090}"
SLACK_WEBHOOK_URL="${SLACK_WEBHOOK_URL:-}"
PAGERDUTY_KEY="${PAGERDUTY_KEY:-}"

log_info "Prometheus URL: $PROMETHEUS_URL"
log_info "Slack 已配置: $([ -n "$SLACK_WEBHOOK_URL" ] && echo "是" || echo "否")"
log_info "PagerDuty 已配置: $([ -n "$PAGERDUTY_KEY" ] && echo "是" || echo "否")"

echo ""

# ═══════════════════════════════════════════════════════════════════════
# 創建 Kubernetes Secrets
# ═══════════════════════════════════════════════════════════════════════

log_step "3/7: 創建 Secrets"
echo "─────────────────────────────────────────────────────────────────"

# 檢查是否已存在 Secret
if kubectl get secret fixops-slageist-secrets -n "$NAMESPACE" &> /dev/null; then
    log_warning "Secret fixops-slageist-secrets 已存在"
    read -p "是否刪除並重新創建？(y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        kubectl delete secret fixops-slageist-secrets -n "$NAMESPACE"
        log_info "已刪除舊的 Secret"
    else
        log_info "保留現有 Secret"
    fi
fi

# 創建新的 Secret
if ! kubectl get secret fixops-slageist-secrets -n "$NAMESPACE" &> /dev/null; then
    # 準備 Secret 數據
    SLACK_WEBHOOK_B64=$(echo -n "${SLACK_WEBHOOK_URL}" | base64 -w 0 2>/dev/null || echo -n "${SLACK_WEBHOOK_URL}" | base64)
    PAGERDUTY_KEY_B64=$(echo -n "${PAGERDUTY_KEY}" | base64 -w 0 2>/dev/null || echo -n "${PAGERDUTY_KEY}" | base64)

    # 創建 Secret manifest
    cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: Secret
metadata:
  name: fixops-slageist-secrets
  namespace: $NAMESPACE
  labels:
    app: fixops-slageist
type: Opaque
data:
  slack-webhook-url: ${SLACK_WEBHOOK_B64}
  pagerduty-key: ${PAGERDUTY_KEY_B64}
EOF

    log_success "Secret 已創建"
else
    log_info "使用現有 Secret"
fi

echo ""

# ═══════════════════════════════════════════════════════════════════════
# 更新 ConfigMap
# ═══════════════════════════════════════════════════════════════════════

log_step "4/7: 創建/更新 ConfigMap"
echo "─────────────────────────────────────────────────────────────────"

# 刪除舊的 ConfigMap（如果存在）
kubectl delete configmap fixops-slageist-config -n "$NAMESPACE" --ignore-not-found

# 創建新的 ConfigMap
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: ConfigMap
metadata:
  name: fixops-slageist-config
  namespace: $NAMESPACE
  labels:
    app: fixops-slageist
data:
  prometheus_url: "${PROMETHEUS_URL}"
  check_interval: "300"
  environment: "production"
EOF

log_success "ConfigMap 已創建"

echo ""

# ═══════════════════════════════════════════════════════════════════════
# 部署 L1 Manifests
# ═══════════════════════════════════════════════════════════════════════

log_step "5/7: 部署 FixOps SLAgeist 應用"
echo "─────────────────────────────────────────────────────────────────"

MANIFESTS_DIR="$PROJECT_ROOT/fixops-slageist-L1/manifests"

if [ ! -d "$MANIFESTS_DIR" ]; then
    log_error "找不到 manifests 目錄: $MANIFESTS_DIR"
    exit 1
fi

# 應用所有 manifests
log_info "應用 Deployment, Service, ConfigMap..."
kubectl apply -f "$MANIFESTS_DIR/deployment.yaml" -n "$NAMESPACE"
kubectl apply -f "$MANIFESTS_DIR/service.yaml" -n "$NAMESPACE"

log_success "應用已部署"

# 等待 Deployment 就緒
log_info "等待 Deployment 就緒..."
kubectl rollout status deployment/fixops-slageist-l1 -n "$NAMESPACE" --timeout=120s

log_success "Deployment 已就緒"

echo ""

# ═══════════════════════════════════════════════════════════════════════
# 部署 CronJob
# ═══════════════════════════════════════════════════════════════════════

log_step "6/7: 部署 SLA 監控 CronJob"
echo "─────────────────────────────────────────────────────────────────"

# 應用 CronJob
kubectl apply -f "$MANIFESTS_DIR/cronjob.yaml" -n "$NAMESPACE"

log_success "CronJob 已部署（每 5 分鐘執行一次）"

echo ""

# ═══════════════════════════════════════════════════════════════════════
# 驗證部署
# ═══════════════════════════════════════════════════════════════════════

log_step "7/7: 驗證部署"
echo "─────────────────────────────────────────────────────────────────"

# 獲取部署狀態
echo ""
log_info "Deployments:"
kubectl get deployments -l app=fixops-slageist-l1 -n "$NAMESPACE"

echo ""
log_info "Pods:"
kubectl get pods -l app=fixops-slageist-l1 -n "$NAMESPACE"

echo ""
log_info "Services:"
kubectl get services -l app=fixops-slageist-l1 -n "$NAMESPACE"

echo ""
log_info "CronJobs:"
kubectl get cronjobs -l app=fixops-slageist -n "$NAMESPACE"

echo ""
log_info "Secrets:"
kubectl get secrets fixops-slageist-secrets -n "$NAMESPACE"

echo ""
log_info "ConfigMaps:"
kubectl get configmaps fixops-slageist-config -n "$NAMESPACE"

echo ""

# ═══════════════════════════════════════════════════════════════════════
# 部署完成
# ═══════════════════════════════════════════════════════════════════════

echo "╔═══════════════════════════════════════════════════════════════════╗"
echo "║     部署完成！🎉                                                 ║"
echo "╚═══════════════════════════════════════════════════════════════════╝"
echo ""

log_success "FixOps SLAgeist 已成功部署到 Kubernetes！"
echo ""

log_info "下一步操作："
echo "─────────────────────────────────────────────────────────────────"
echo ""
echo "1. 查看應用日誌："
echo "   kubectl logs -f deployment/fixops-slageist-l1 -n $NAMESPACE"
echo ""
echo "2. 查看 CronJob 執行記錄："
echo "   kubectl get jobs -l app=fixops-slageist -n $NAMESPACE -w"
echo ""
echo "3. 手動觸發一次 SLA 檢查（測試）："
echo "   kubectl create job --from=cronjob/fixops-slageist-sla-check manual-test-\$(date +%s) -n $NAMESPACE"
echo ""
echo "4. 查看最近一次 SLA 檢查日誌："
echo "   kubectl logs -l job-name --tail=100 -n $NAMESPACE"
echo ""
echo "5. 訪問 API 服務（如果啟用了 Service）："
echo "   kubectl port-forward svc/fixops-slageist-l1 3010:3010 -n $NAMESPACE"
echo "   然後訪問 http://localhost:3010/health"
echo ""
echo "6. 更新配置："
echo "   編輯 .env 文件，然後重新運行此腳本"
echo ""

if [ -z "$SLACK_WEBHOOK_URL" ]; then
    log_warning "Slack 通知未配置！"
    echo "配置方法："
    echo "  1. 在 .env 文件中設置 SLACK_WEBHOOK_URL"
    echo "  2. 重新運行此腳本以更新 Secret"
fi

if [ -z "$PAGERDUTY_KEY" ]; then
    log_warning "PagerDuty 警報未配置！"
    echo "配置方法："
    echo "  1. 在 .env 文件中設置 PAGERDUTY_KEY"
    echo "  2. 重新運行此腳本以更新 Secret"
fi

echo ""
log_info "文檔："
echo "  - 部署指南: $PROJECT_ROOT/PRODUCTION_DEPLOYMENT_GUIDE.md"
echo "  - 完整文檔: $PROJECT_ROOT/README.md"
echo ""

log_success "祝您使用愉快！🚀"
echo ""

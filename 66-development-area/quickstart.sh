#!/bin/bash
set -euo pipefail

# PR自動化系統 - 快速啟動腳本
# 此腳本協助您快速部署整個系統

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() { echo -e "${GREEN}[$(date +'%H:%M:%S')]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1" >&2; }
warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
info() { echo -e "${BLUE}[INFO]${NC} $1"; }

print_banner() {
    cat << "EOF"
╔═══════════════════════════════════════════════════════╗
║   PR自動化維護與部署系統 - 快速啟動嚮導              ║
║   Enterprise PR Automation & Deployment System       ║
╚═══════════════════════════════════════════════════════╝
EOF
    echo ""
}

check_prerequisites() {
    log "檢查前置要求..."
    
    local missing=0
    
    # 檢查kubectl
    if ! command -v kubectl &> /dev/null; then
        error "kubectl 未安裝"
        missing=1
    else
        log "✓ kubectl 已安裝: $(kubectl version --client --short 2>/dev/null || echo 'version check failed')"
    fi
    
    # 檢查docker
    if ! command -v docker &> /dev/null; then
        error "docker 未安裝"
        missing=1
    else
        log "✓ docker 已安裝: $(docker --version)"
    fi
    
    # 檢查jq
    if ! command -v jq &> /dev/null; then
        error "jq 未安裝"
        missing=1
    else
        log "✓ jq 已安裝: $(jq --version)"
    fi
    
    # 檢查gh CLI (可選)
    if command -v gh &> /dev/null; then
        log "✓ GitHub CLI 已安裝: $(gh --version | head -1)"
    else
        warning "GitHub CLI 未安裝 (可選,但建議安裝)"
    fi
    
    # 檢查Kubernetes連接
    if kubectl cluster-info &> /dev/null; then
        log "✓ Kubernetes 集群連接正常"
        log "  集群: $(kubectl config current-context)"
    else
        error "無法連接到Kubernetes集群"
        missing=1
    fi
    
    if [ $missing -eq 1 ]; then
        error "缺少必要組件,請先安裝"
        exit 1
    fi
    
    log "✓ 所有前置要求已滿足"
    echo ""
}

create_namespaces() {
    log "創建命名空間..."
    
    kubectl create namespace pr-automation --dry-run=client -o yaml | kubectl apply -f -
    kubectl create namespace staging --dry-run=client -o yaml | kubectl apply -f -
    kubectl create namespace production --dry-run=client -o yaml | kubectl apply -f -
    
    log "✓ 命名空間創建完成"
    echo ""
}

deploy_system() {
    log "部署PR自動化系統..."
    
    if [ ! -f "k8s/pr-automation.yaml" ]; then
        error "找不到部署配置文件: k8s/pr-automation.yaml"
        exit 1
    fi
    
    kubectl apply -f k8s/pr-automation.yaml
    
    log "等待Pod啟動..."
    sleep 5
    
    kubectl wait --for=condition=ready pod -l app=pr-automation -n pr-automation --timeout=300s || {
        error "Pod啟動超時"
        kubectl get pods -n pr-automation
        exit 1
    }
    
    log "✓ 系統部署完成"
    echo ""
}

verify_deployment() {
    log "驗證部署狀態..."
    
    echo ""
    info "命名空間狀態:"
    kubectl get ns | grep -E 'pr-automation|staging|production'
    
    echo ""
    info "Pod狀態:"
    kubectl get pods -n pr-automation
    
    echo ""
    info "Service狀態:"
    kubectl get svc -n pr-automation
    
    echo ""
    log "✓ 部署驗證完成"
    echo ""
}

configure_github_secrets() {
    log "配置GitHub Secrets..."
    
    if ! command -v gh &> /dev/null; then
        warning "GitHub CLI 未安裝,跳過自動配置"
        info "請手動設置以下Secrets:"
        echo "  - KUBE_CONFIG: $(cat ~/.kube/config | base64 | tr -d '\n')"
        echo "  - SLACK_WEBHOOK_URL: 您的Slack webhook URL"
        return
    fi
    
    read -p "是否配置GitHub Secrets? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        info "跳過GitHub Secrets配置"
        return
    fi
    
    # 設置KUBE_CONFIG
    log "設置KUBE_CONFIG..."
    KUBE_CONFIG_BASE64=$(cat ~/.kube/config | base64 | tr -d '\n')
    echo "$KUBE_CONFIG_BASE64" | gh secret set KUBE_CONFIG || {
        warning "KUBE_CONFIG設置失敗,請手動設置"
    }
    
    # 設置SLACK_WEBHOOK_URL
    read -p "請輸入Slack Webhook URL (留空跳過): " SLACK_URL
    if [ -n "$SLACK_URL" ]; then
        echo "$SLACK_URL" | gh secret set SLACK_WEBHOOK_URL || {
            warning "SLACK_WEBHOOK_URL設置失敗"
        }
    fi
    
    log "✓ GitHub Secrets配置完成"
    echo ""
}

test_pr_workflow() {
    log "測試PR工作流..."
    
    read -p "是否創建測試PR? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        info "跳過PR測試"
        return
    fi
    
    if ! command -v gh &> /dev/null; then
        warning "GitHub CLI 未安裝,無法自動創建PR"
        info "請手動創建PR測試系統"
        return
    fi
    
    # 創建測試分支
    TEST_BRANCH="test/pr-automation-$(date +%s)"
    git checkout -b "$TEST_BRANCH" || {
        error "創建測試分支失敗"
        return
    }
    
    # 創建空提交
    git commit --allow-empty -m "test: PR自動化系統測試" || {
        error "創建提交失敗"
        git checkout -
        return
    }
    
    # 推送並創建PR
    git push origin "$TEST_BRANCH" || {
        error "推送失敗"
        git checkout -
        return
    }
    
    gh pr create --title "test: PR自動化測試" --body "這是一個自動化測試PR" --head "$TEST_BRANCH" || {
        error "創建PR失敗"
        git checkout -
        return
    }
    
    log "✓ 測試PR已創建"
    info "請訪問GitHub查看自動化驗證流程"
    echo ""
}

show_next_steps() {
    cat << EOF

╔═══════════════════════════════════════════════════════╗
║                   部署完成!                          ║
╚═══════════════════════════════════════════════════════╝

${GREEN}✓ 系統已成功部署${NC}

📋 後續步驟:

1. 配置GitHub Secrets (如果尚未配置):
   ${BLUE}gh secret set KUBE_CONFIG --body "\$(cat ~/.kube/config | base64)"${NC}
   ${BLUE}gh secret set SLACK_WEBHOOK_URL --body "your-webhook-url"${NC}

2. 查看系統狀態:
   ${BLUE}kubectl get all -n pr-automation${NC}

3. 查看日誌:
   ${BLUE}kubectl logs -n pr-automation -l app=pr-automation --tail=50 -f${NC}

4. 創建測試PR:
   ${BLUE}git checkout -b test-branch${NC}
   ${BLUE}git commit --allow-empty -m "test: automation"${NC}
   ${BLUE}git push origin test-branch${NC}
   ${BLUE}gh pr create${NC}

5. 部署到Staging:
   ${BLUE}./scripts/smart-deploy.sh staging <pr_number> <commit_sha> <attestation_file>${NC}

📚 文檔:
   - 完整指南: docs/DEPLOYMENT-GUIDE.md
   - 系統架構: docs/ARCHITECTURE.md
   - 主頁: README.md

🎉 祝您使用愉快!

EOF
}

# 主函數
main() {
    print_banner
    
    log "開始快速部署流程..."
    echo ""
    
    check_prerequisites
    create_namespaces
    deploy_system
    verify_deployment
    configure_github_secrets
    test_pr_workflow
    
    show_next_steps
}

# 執行主函數
main "$@"

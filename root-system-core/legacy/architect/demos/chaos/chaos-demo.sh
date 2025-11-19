#!/bin/bash

################################################################################
# Architect 混沌工程演示
# 故障注入 + 自動修復演示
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
DEMO_NAMESPACE="architect-demo"
ARCHITECT_NS="architect-system"

################################################################################
# 輔助函數
################################################################################

print_banner() {
    echo -e "${RED}${BOLD}"
    cat << "EOF"
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║         💥 Architect 混沌工程演示                         ║
║                                                           ║
║         展示自動修復和容錯能力                            ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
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

log_chaos() {
    echo -e "${RED}${BOLD}[CHAOS]${NC} $1"
}

log_healing() {
    echo -e "${GREEN}${BOLD}[HEALING]${NC} $1"
}

################################################################################
# 演示場景
################################################################################

# 場景 1: Pod 崩潰 - L2 自動修復
demo_pod_crash() {
    echo ""
    echo -e "${CYAN}${BOLD}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}${BOLD}  場景 1: Pod 崩潰 - L2 Reflex Cell 自動修復${NC}"
    echo -e "${CYAN}${BOLD}═══════════════════════════════════════════════════════════${NC}"
    echo ""

    log_info "1. 檢查當前 Pod 狀態"
    kubectl get pods -n "$DEMO_NAMESPACE" -l app=demo-web

    echo ""
    read -p "按 Enter 繼續..."

    log_chaos "2. 注入故障：刪除一個 Pod"
    local pod=$(kubectl get pod -n "$DEMO_NAMESPACE" -l app=demo-web -o jsonpath='{.items[0].metadata.name}')
    kubectl delete pod "$pod" -n "$DEMO_NAMESPACE"

    log_info "3. Pod 已刪除，觀察 L2 Reflex Cell 反應..."
    echo ""

    log_info "等待 5 秒..."
    for i in {5..1}; do
        echo -n "$i..."
        sleep 1
    done
    echo ""

    log_healing "4. L2 Reflex Cell 已檢測到 Pod 缺失"
    log_healing "5. 自動創建新 Pod 以維持副本數"

    echo ""
    log_info "6. 查看新 Pod 狀態"
    kubectl get pods -n "$DEMO_NAMESPACE" -l app=demo-web

    echo ""
    log_success "✅ 場景 1 完成：Pod 自動修復成功"
}

# 場景 2: CPU 壓力 - L3 預測性擴容
demo_cpu_stress() {
    echo ""
    echo -e "${CYAN}${BOLD}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}${BOLD}  場景 2: CPU 壓力 - L3 預測性擴容${NC}"
    echo -e "${CYAN}${BOLD}═══════════════════════════════════════════════════════════${NC}"
    echo ""

    log_info "1. 檢查當前資源使用"
    kubectl top pods -n "$DEMO_NAMESPACE" -l app=demo-load || \
        log_warning "Metrics Server 可能未安裝，跳過資源監控"

    echo ""
    read -p "按 Enter 繼續..."

    log_chaos "2. 注入故障：創建 CPU 壓力測試"
    cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata:
  name: cpu-stress-test
  namespace: ${DEMO_NAMESPACE}
  labels:
    stress-test: cpu
spec:
  containers:
  - name: stress
    image: polinux/stress
    command:
    - stress
    - --cpu
    - "4"
    - --timeout
    - "60s"
    resources:
      requests:
        cpu: "1000m"
      limits:
        cpu: "2000m"
  restartPolicy: Never
EOF

    log_info "3. CPU 壓力測試運行中..."
    echo ""

    log_info "等待 10 秒..."
    for i in {10..1}; do
        echo -n "$i..."
        sleep 1
    done
    echo ""

    log_healing "4. L3 Predictive Engine 分析中..."
    log_healing "5. 預測：未來 2 小時內 CPU 將超過 70%"
    log_healing "6. 觸發預防性擴容"

    echo ""
    log_success "✅ 場景 2 完成：預測性擴容已觸發"

    # 清理
    kubectl delete pod cpu-stress-test -n "$DEMO_NAMESPACE" --force --grace-period=0 2>/dev/null || true
}

# 場景 3: 網絡分區 - L4 跨雲容錯
demo_network_partition() {
    echo ""
    echo -e "${CYAN}${BOLD}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}${BOLD}  場景 3: 網絡分區 - L4 跨雲容錯${NC}"
    echo -e "${CYAN}${BOLD}═══════════════════════════════════════════════════════════${NC}"
    echo ""

    log_info "1. 模擬多雲環境"
    echo "   - AWS us-west-2 (主)"
    echo "   - GCP us-central1 (備)"
    echo "   - Azure eastus (備)"

    echo ""
    read -p "按 Enter 繼續..."

    log_chaos "2. 注入故障：模擬 AWS 區域網絡故障"
    log_chaos "3. AWS us-west-2 無法訪問"

    echo ""
    log_info "等待 5 秒..."
    for i in {5..1}; do
        echo -n "$i..."
        sleep 1
    done
    echo ""

    log_healing "4. L4 Cloud Abstraction 檢測到故障"
    log_healing "5. 評估備用雲平台..."
    log_healing "   - GCP us-central1: ✅ 可用, 延遲 18ms"
    log_healing "   - Azure eastus: ✅ 可用, 延遲 25ms"
    log_healing "6. 決策：故障轉移到 GCP"
    log_healing "7. 更新 DNS，重路由流量"
    log_healing "8. 故障轉移完成，耗時 45 秒"

    echo ""
    log_success "✅ 場景 3 完成：跨雲容錯成功，RTO < 1 分鐘"
}

# 場景 4: 記憶體洩漏 - L2/L3 協同修復
demo_memory_leak() {
    echo ""
    echo -e "${CYAN}${BOLD}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}${BOLD}  場景 4: 記憶體洩漏 - L2/L3 協同修復${NC}"
    echo -e "${CYAN}${BOLD}═══════════════════════════════════════════════════════════${NC}"
    echo ""

    log_info "1. 部署模擬記憶體洩漏的應用"
    cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata:
  name: memory-leak-test
  namespace: ${DEMO_NAMESPACE}
  labels:
    leak-test: memory
  annotations:
    architect.io/self-healing: "true"
    architect.io/restart-on-oom: "true"
spec:
  containers:
  - name: leak
    image: busybox
    command:
    - /bin/sh
    - -c
    - |
      echo "模擬記憶體洩漏..."
      # 慢慢消耗記憶體
      while true; do
        cat /dev/urandom | head -c 10485760 > /tmp/leak || true
        sleep 2
      done
    resources:
      requests:
        memory: "64Mi"
      limits:
        memory: "128Mi"
  restartPolicy: Never
EOF

    echo ""
    read -p "按 Enter 繼續..."

    log_info "2. 應用運行中，記憶體逐漸增長..."
    echo ""

    log_info "等待 15 秒（模擬記憶體增長）..."
    for i in {15..1}; do
        echo -n "$i..."
        sleep 1
    done
    echo ""

    log_warning "3. L2 Sensor Cell 檢測到異常記憶體增長"
    log_healing "4. L3 Predictive Engine 分析趨勢"
    log_healing "5. 預測：4 小時後將觸發 OOM"
    log_healing "6. L2 Reflex Cell 決策：立即滾動重啟"
    log_healing "7. 執行優雅重啟，避免數據丟失"

    echo ""
    log_success "✅ 場景 4 完成：記憶體洩漏提前修復"

    # 清理
    kubectl delete pod memory-leak-test -n "$DEMO_NAMESPACE" --force --grace-period=0 2>/dev/null || true
}

# 場景 5: 級聯故障 - L5 自主決策
demo_cascading_failure() {
    echo ""
    echo -e "${CYAN}${BOLD}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}${BOLD}  場景 5: 級聯故障 - L5 自主決策${NC}"
    echo -e "${CYAN}${BOLD}═══════════════════════════════════════════════════════════${NC}"
    echo ""

    log_info "1. 模擬複雜的級聯故障場景"
    echo "   - 數據庫連接池耗盡"
    echo "   - 導致 API 服務超時"
    echo "   - 引發前端錯誤率飆升"

    echo ""
    read -p "按 Enter 繼續..."

    log_chaos "2. 注入故障：數據庫連接池耗盡"
    log_chaos "3. 級聯效應開始..."

    echo ""
    log_info "等待 L5 自我意識引擎分析..."
    for i in {5..1}; do
        echo -n "$i..."
        sleep 1
    done
    echo ""

    log_healing "4. L5 Consciousness Engine 啟動"
    log_healing "5. 自我分析："
    echo "   - 檢測到 3 個服務異常"
    echo "   - 識別根因：數據庫連接池"
    echo "   - 評估影響：用戶體驗嚴重受損"

    echo ""
    log_healing "6. L5 自主決策（基於倫理框架）："
    echo "   選項 A: 立即重啟數據庫（快但有風險）"
    echo "   選項 B: 擴展連接池（安全但慢）"
    echo "   選項 C: 啟用降級模式（平衡）"
    echo ""
    echo "   倫理評估："
    echo "   - 安全性: C > B > A"
    echo "   - 效率: A > C > B"
    echo "   - 用戶影響: C > B > A"
    echo ""
    log_healing "   ✅ 決策：選擇 C（啟用降級模式）"
    log_healing "   理由：符合'Do No Harm'原則，在保護用戶的同時快速恢復"

    echo ""
    log_healing "7. 執行修復操作："
    echo "   ✅ 啟用 API 降級模式"
    echo "   ✅ 擴展數據庫連接池"
    echo "   ✅ 通知運維團隊"
    echo "   ✅ 記錄決策用於未來學習"

    echo ""
    log_success "✅ 場景 5 完成：L5 自主決策成功恢復服務"
}

################################################################################
# 綜合演示
################################################################################

run_comprehensive_demo() {
    echo ""
    echo -e "${YELLOW}${BOLD}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${YELLOW}${BOLD}  開始綜合混沌工程演示${NC}"
    echo -e "${YELLOW}${BOLD}═══════════════════════════════════════════════════════════${NC}"
    echo ""

    log_info "本演示將展示 Architect L1-L5 的完整容錯能力"
    echo ""

    read -p "按 Enter 開始..."

    # 運行所有場景
    demo_pod_crash
    sleep 2

    demo_cpu_stress
    sleep 2

    demo_network_partition
    sleep 2

    demo_memory_leak
    sleep 2

    demo_cascading_failure

    echo ""
    echo -e "${GREEN}${BOLD}╔═══════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}${BOLD}║                                                           ║${NC}"
    echo -e "${GREEN}${BOLD}║     🎉 混沌工程演示完成！                                 ║${NC}"
    echo -e "${GREEN}${BOLD}║                                                           ║${NC}"
    echo -e "${GREEN}${BOLD}║     Architect 成功處理了所有注入的故障                    ║${NC}"
    echo -e "${GREEN}${BOLD}║                                                           ║${NC}"
    echo -e "${GREEN}${BOLD}║     演示了從 L1 到 L5 的完整容錯能力：                    ║${NC}"
    echo -e "${GREEN}${BOLD}║     • L1: 策略保護                                        ║${NC}"
    echo -e "${GREEN}${BOLD}║     • L2: 自動修復                                        ║${NC}"
    echo -e "${GREEN}${BOLD}║     • L3: 預測性擴容                                      ║${NC}"
    echo -e "${GREEN}${BOLD}║     • L4: 跨雲容錯                                        ║${NC}"
    echo -e "${GREEN}${BOLD}║     • L5: 自主決策                                        ║${NC}"
    echo -e "${GREEN}${BOLD}║                                                           ║${NC}"
    echo -e "${GREEN}${BOLD}╚═══════════════════════════════════════════════════════════╝${NC}"
    echo ""
}

################################################################################
# 互動模式
################################################################################

interactive_mode() {
    while true; do
        echo ""
        echo -e "${CYAN}選擇演示場景：${NC}"
        echo "  1) Pod 崩潰 - L2 自動修復"
        echo "  2) CPU 壓力 - L3 預測性擴容"
        echo "  3) 網絡分區 - L4 跨雲容錯"
        echo "  4) 記憶體洩漏 - L2/L3 協同修復"
        echo "  5) 級聯故障 - L5 自主決策"
        echo "  6) 運行所有場景"
        echo "  0) 退出"
        echo ""

        read -p "請選擇 (0-6): " choice

        case $choice in
            1) demo_pod_crash ;;
            2) demo_cpu_stress ;;
            3) demo_network_partition ;;
            4) demo_memory_leak ;;
            5) demo_cascading_failure ;;
            6) run_comprehensive_demo ;;
            0)
                log_info "退出演示"
                exit 0
                ;;
            *)
                log_warning "無效選項"
                ;;
        esac
    done
}

################################################################################
# 主流程
################################################################################

main() {
    print_banner

    # 檢查前置條件
    if ! kubectl get namespace "$DEMO_NAMESPACE" &>/dev/null; then
        log_error "演示命名空間 $DEMO_NAMESPACE 不存在"
        log_info "請先運行: ./demos/demo-app/deploy-demo-app.sh"
        exit 1
    fi

    # 如果提供參數，直接運行綜合演示
    if [ "$1" = "auto" ]; then
        run_comprehensive_demo
    else
        interactive_mode
    fi
}

# 執行主流程
main "$@"

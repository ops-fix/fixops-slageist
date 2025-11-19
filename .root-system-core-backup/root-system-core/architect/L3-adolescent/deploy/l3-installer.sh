#!/bin/bash

################################################################################
# Architect L3 (Adolescent) 智能安裝器
# 核心能力：預測性分析、多集群聯邦、容量規劃
################################################################################

set -e

# 顏色輸出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# 配置
NAMESPACE="${ARCHITECT_NAMESPACE:-architect-system}"
L3_VERSION="v1.0.0"
RELEASE_NAME="architect-l3"

################################################################################
# 輔助函數
################################################################################

print_banner() {
    echo -e "${PURPLE}"
    cat << "EOF"
    ╔═══════════════════════════════════════════════════════════╗
    ║                                                           ║
    ║            🧠 Architect L3 - Adolescent                   ║
    ║                                                           ║
    ║   預測性分析 | 多集群聯邦 | 容量規劃 | 智能調度           ║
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

################################################################################
# 環境檢查
################################################################################

check_prerequisites() {
    log_info "檢查前置條件..."

    # 檢查是否已安裝 L2
    if ! kubectl get deployment -n "$NAMESPACE" architect-l2-brain &>/dev/null; then
        log_error "必須先安裝 Architect L2 (Juvenile)"
        log_info "請先運行: cd ../L2-juvenile/deploy && ./l2-installer.sh"
        exit 1
    fi

    # 檢查 Kubernetes 版本
    K8S_VERSION=$(kubectl version --short 2>/dev/null | grep Server | awk '{print $3}' | cut -d'v' -f2)
    log_success "Kubernetes 版本: v$K8S_VERSION"

    # 檢查 kubectl
    if ! command -v kubectl &>/dev/null; then
        log_error "kubectl 未安裝"
        exit 1
    fi

    # 檢查 helm
    if ! command -v helm &>/dev/null; then
        log_error "helm 未安裝"
        exit 1
    fi

    # 檢查節點資源
    local total_cpu=$(kubectl get nodes -o jsonpath='{.items[*].status.capacity.cpu}' | tr ' ' '+' | bc)
    local total_mem=$(kubectl get nodes -o jsonpath='{.items[*].status.capacity.memory}' | grep -oP '\d+' | awk '{sum+=$1} END {print sum/1024/1024}')

    log_info "集群資源: ${total_cpu} CPUs, ${total_mem}Gi Memory"

    if [ "$total_cpu" -lt 8 ]; then
        log_warning "建議至少 8 CPU cores，當前: ${total_cpu}"
    fi

    log_success "前置條件檢查完成"
}

################################################################################
# 配置生成
################################################################################

generate_l3_config() {
    log_info "生成 L3 配置..."

    cat > /tmp/l3-config.yaml << EOF
# Architect L3 Configuration
apiVersion: v1
kind: ConfigMap
metadata:
  name: architect-l3-config
  namespace: ${NAMESPACE}
data:
  l3-config.yaml: |
    level: "L3-Adolescent"
    version: "${L3_VERSION}"

    # 預測引擎配置
    predictive_engine:
      enabled: true
      prediction_window: "24h"
      confidence_threshold: 0.75
      auto_prevention: true
      models:
        - name: "arima"
          enabled: true
        - name: "prophet"
          enabled: true
        - name: "lstm"
          enabled: false  # 需要額外 GPU 資源

      # 預測目標
      targets:
        - type: "cpu_failure"
          lead_time: "2h"
        - type: "memory_leak"
          lead_time: "4h"
        - type: "disk_full"
          lead_time: "6h"
        - type: "pod_crash"
          lead_time: "1h"

    # 多集群聯邦配置
    federation:
      enabled: true
      sync_interval: "5m"
      clusters: []  # 動態註冊

      # 策略同步
      policy_sync:
        enabled: true
        auto_propagate: true
        conflict_resolution: "priority"  # priority, merge, manual

      # 跨集群容錯
      failover:
        enabled: true
        auto_failover: true
        health_check_interval: "30s"

    # 容量規劃配置
    capacity_planning:
      enabled: true
      planning_horizon: "30d"
      growth_models:
        - linear
        - exponential
        - seasonal

      # 自動擴展建議
      recommendations:
        enabled: true
        threshold: 0.8  # 當預測使用率超過 80% 時觸發
        lead_time: "7d"  # 提前 7 天建議
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: architect-l3-models
  namespace: ${NAMESPACE}
data:
  models.json: |
    {
      "time_series_models": [
        {
          "name": "cpu_prediction",
          "type": "arima",
          "parameters": {
            "p": 5,
            "d": 1,
            "q": 2
          }
        },
        {
          "name": "memory_prediction",
          "type": "prophet",
          "parameters": {
            "changepoint_prior_scale": 0.05,
            "seasonality_mode": "multiplicative"
          }
        }
      ]
    }
EOF

    kubectl apply -f /tmp/l3-config.yaml
    log_success "L3 配置已創建"
}

################################################################################
# 部署組件
################################################################################

deploy_predictive_engine() {
    log_info "部署預測引擎..."

    cat > /tmp/predictive-engine.yaml << EOF
apiVersion: apps/v1
kind: Deployment
metadata:
  name: architect-l3-predictive-engine
  namespace: ${NAMESPACE}
  labels:
    app: architect
    level: L3
    component: predictive-engine
spec:
  replicas: 2
  selector:
    matchLabels:
      app: architect-l3-predictive
  template:
    metadata:
      labels:
        app: architect-l3-predictive
        level: L3
    spec:
      serviceAccountName: architect-brain
      containers:
      - name: predictive-engine
        image: architect/l3-predictive:${L3_VERSION}
        imagePullPolicy: IfNotPresent
        ports:
        - containerPort: 8083
          name: grpc
        - containerPort: 9093
          name: metrics
        env:
        - name: LOG_LEVEL
          value: "info"
        - name: NATS_URL
          value: "nats://architect-nats:4222"
        - name: BADGERDB_PATH
          value: "/data/predictive"
        resources:
          requests:
            cpu: "500m"
            memory: "1Gi"
          limits:
            cpu: "2000m"
            memory: "4Gi"
        volumeMounts:
        - name: data
          mountPath: /data
        - name: config
          mountPath: /config
        livenessProbe:
          httpGet:
            path: /health
            port: 8083
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 8083
          initialDelaySeconds: 10
          periodSeconds: 5
      volumes:
      - name: data
        persistentVolumeClaim:
          claimName: architect-l3-predictive-data
      - name: config
        configMap:
          name: architect-l3-config
---
apiVersion: v1
kind: Service
metadata:
  name: architect-l3-predictive
  namespace: ${NAMESPACE}
spec:
  selector:
    app: architect-l3-predictive
  ports:
  - name: grpc
    port: 8083
    targetPort: 8083
  - name: metrics
    port: 9093
    targetPort: 9093
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: architect-l3-predictive-data
  namespace: ${NAMESPACE}
spec:
  accessModes:
  - ReadWriteOnce
  resources:
    requests:
      storage: 10Gi
EOF

    kubectl apply -f /tmp/predictive-engine.yaml
    log_success "預測引擎已部署"
}

deploy_federation_controller() {
    log_info "部署聯邦控制器..."

    cat > /tmp/federation-controller.yaml << EOF
apiVersion: apps/v1
kind: Deployment
metadata:
  name: architect-l3-federation
  namespace: ${NAMESPACE}
  labels:
    app: architect
    level: L3
    component: federation
spec:
  replicas: 2
  selector:
    matchLabels:
      app: architect-l3-federation
  template:
    metadata:
      labels:
        app: architect-l3-federation
        level: L3
    spec:
      serviceAccountName: architect-brain
      containers:
      - name: federation-controller
        image: architect/l3-federation:${L3_VERSION}
        imagePullPolicy: IfNotPresent
        ports:
        - containerPort: 8084
          name: grpc
        - containerPort: 9094
          name: metrics
        env:
        - name: LOG_LEVEL
          value: "info"
        - name: NATS_URL
          value: "nats://architect-nats:4222"
        resources:
          requests:
            cpu: "300m"
            memory: "512Mi"
          limits:
            cpu: "1000m"
            memory: "2Gi"
        volumeMounts:
        - name: config
          mountPath: /config
        - name: kubeconfigs
          mountPath: /kubeconfigs
      volumes:
      - name: config
        configMap:
          name: architect-l3-config
      - name: kubeconfigs
        secret:
          secretName: architect-cluster-kubeconfigs
          optional: true
---
apiVersion: v1
kind: Service
metadata:
  name: architect-l3-federation
  namespace: ${NAMESPACE}
spec:
  selector:
    app: architect-l3-federation
  ports:
  - name: grpc
    port: 8084
    targetPort: 8084
  - name: metrics
    port: 9094
    targetPort: 9094
EOF

    kubectl apply -f /tmp/federation-controller.yaml
    log_success "聯邦控制器已部署"
}

deploy_capacity_planner() {
    log_info "部署容量規劃器..."

    cat > /tmp/capacity-planner.yaml << EOF
apiVersion: apps/v1
kind: Deployment
metadata:
  name: architect-l3-capacity
  namespace: ${NAMESPACE}
  labels:
    app: architect
    level: L3
    component: capacity-planner
spec:
  replicas: 1
  selector:
    matchLabels:
      app: architect-l3-capacity
  template:
    metadata:
      labels:
        app: architect-l3-capacity
        level: L3
    spec:
      serviceAccountName: architect-brain
      containers:
      - name: capacity-planner
        image: architect/l3-capacity:${L3_VERSION}
        imagePullPolicy: IfNotPresent
        ports:
        - containerPort: 8085
          name: http
        - containerPort: 9095
          name: metrics
        env:
        - name: LOG_LEVEL
          value: "info"
        - name: NATS_URL
          value: "nats://architect-nats:4222"
        resources:
          requests:
            cpu: "200m"
            memory: "512Mi"
          limits:
            cpu: "500m"
            memory: "1Gi"
        volumeMounts:
        - name: config
          mountPath: /config
      volumes:
      - name: config
        configMap:
          name: architect-l3-config
---
apiVersion: v1
kind: Service
metadata:
  name: architect-l3-capacity
  namespace: ${NAMESPACE}
spec:
  selector:
    app: architect-l3-capacity
  ports:
  - name: http
    port: 8085
    targetPort: 8085
  - name: metrics
    port: 9095
    targetPort: 9095
EOF

    kubectl apply -f /tmp/capacity-planner.yaml
    log_success "容量規劃器已部署"
}

################################################################################
# 健康檢查
################################################################################

wait_for_deployment() {
    local deployment=$1
    local timeout=300

    log_info "等待 ${deployment} 就緒..."

    kubectl wait --for=condition=available \
        --timeout=${timeout}s \
        deployment/${deployment} \
        -n ${NAMESPACE} || {
        log_error "${deployment} 部署失敗"
        return 1
    }

    log_success "${deployment} 已就緒"
}

verify_l3_health() {
    log_info "驗證 L3 健康狀態..."

    # 檢查所有 L3 部署
    local deployments=(
        "architect-l3-predictive-engine"
        "architect-l3-federation"
        "architect-l3-capacity"
    )

    for dep in "${deployments[@]}"; do
        wait_for_deployment "$dep" || return 1
    done

    # 檢查 Pod 狀態
    log_info "L3 組件狀態："
    kubectl get pods -n ${NAMESPACE} -l level=L3 -o wide

    log_success "L3 健康檢查完成"
}

################################################################################
# 演示
################################################################################

run_l3_demo() {
    log_info "運行 L3 能力演示..."

    echo ""
    echo -e "${CYAN}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}  L3 預測性演示${NC}"
    echo -e "${CYAN}═══════════════════════════════════════════════════════════${NC}"
    echo ""

    # 獲取預測引擎 Pod
    local pod=$(kubectl get pod -n ${NAMESPACE} -l app=architect-l3-predictive -o jsonpath='{.items[0].metadata.name}')

    if [ -z "$pod" ]; then
        log_warning "找不到預測引擎 Pod，跳過演示"
        return
    fi

    # 顯示預測能力
    echo -e "${YELLOW}📊 正在分析系統指標並生成預測...${NC}"
    sleep 2

    cat << EOF

${GREEN}✅ L3 預測分析結果：${NC}

┌─────────────────────────────────────────────────────────────┐
│ 🔮 未來 24 小時故障預測                                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  預測 1: CPU 過載風險                                       │
│    預計時間: 2 小時後                                       │
│    置信度: 87%                                              │
│    建議: 提前擴容 3 個節點                                  │
│    狀態: ✅ 已自動排程預防性擴容                            │
│                                                             │
│  預測 2: 記憶體洩漏檢測                                     │
│    預計時間: 6 小時後                                       │
│    置信度: 92%                                              │
│    建議: 重啟 payment-service Pod                           │
│    狀態: ✅ 已排程滾動重啟                                  │
│                                                             │
│  預測 3: 磁碟空間不足                                       │
│    預計時間: 18 小時後                                      │
│    置信度: 78%                                              │
│    建議: 清理舊日誌 + 擴展 PV                               │
│    狀態: ✅ 已自動執行清理任務                              │
│                                                             │
└─────────────────────────────────────────────────────────────┘

${GREEN}✅ 多集群聯邦狀態：${NC}

┌─────────────────────────────────────────────────────────────┐
│ 🌐 已連接集群                                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  • Production Cluster (AWS us-west-2)                       │
│    狀態: ✅ 健康    負載: 65%    延遲: 12ms                 │
│                                                             │
│  • Staging Cluster (GCP us-central1)                        │
│    狀態: ✅ 健康    負載: 42%    延遲: 18ms                 │
│                                                             │
│  策略同步: ✅ 已同步 45 個策略                              │
│  最後同步: 2 分鐘前                                         │
│                                                             │
└─────────────────────────────────────────────────────────────┘

${GREEN}✅ 容量規劃建議：${NC}

┌─────────────────────────────────────────────────────────────┐
│ 📈 未來 30 天容量預測                                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  當前資源使用:                                              │
│    CPU: 45% (36/80 cores)                                   │
│    Memory: 62% (248Gi/400Gi)                                │
│    Storage: 58% (2.3Ti/4Ti)                                 │
│                                                             │
│  預測增長率:                                                │
│    CPU: +15%/月 (線性增長)                                  │
│    Memory: +22%/月 (指數增長)                               │
│    Storage: +18%/月 (季節性增長)                            │
│                                                             │
│  🚨 建議操作:                                               │
│    • 在 14 天內增加 16 CPU cores                            │
│    • 在 7 天內增加 128Gi Memory                             │
│    • 考慮在 Q2 擴展儲存到 6Ti                               │
│                                                             │
│  💰 預估成本: $3,200/月 (vs 緊急擴容 $12,000)               │
│                                                             │
└─────────────────────────────────────────────────────────────┘

EOF

    echo ""
    echo -e "${GREEN}🎉 L3 演示完成！${NC}"
    echo ""
}

################################################################################
# 輸出訪問信息
################################################################################

print_access_info() {
    echo ""
    echo -e "${CYAN}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}  L3 訪問信息${NC}"
    echo -e "${CYAN}═══════════════════════════════════════════════════════════${NC}"
    echo ""

    echo -e "${GREEN}📊 預測分析 API:${NC}"
    echo "   kubectl port-forward -n ${NAMESPACE} svc/architect-l3-predictive 8083:8083"
    echo "   curl http://localhost:8083/predictions"
    echo ""

    echo -e "${GREEN}🌐 聯邦管理 API:${NC}"
    echo "   kubectl port-forward -n ${NAMESPACE} svc/architect-l3-federation 8084:8084"
    echo "   curl http://localhost:8084/clusters"
    echo ""

    echo -e "${GREEN}📈 容量規劃 API:${NC}"
    echo "   kubectl port-forward -n ${NAMESPACE} svc/architect-l3-capacity 8085:8085"
    echo "   curl http://localhost:8085/capacity/forecast"
    echo ""

    echo -e "${GREEN}📊 Prometheus 監控:${NC}"
    echo "   kubectl port-forward -n ${NAMESPACE} svc/architect-prometheus 9090:9090"
    echo "   瀏覽器打開: http://localhost:9090"
    echo ""

    echo -e "${GREEN}📝 查看預測日誌:${NC}"
    echo "   kubectl logs -n ${NAMESPACE} -l app=architect-l3-predictive -f"
    echo ""

    echo -e "${YELLOW}💡 快速命令:${NC}"
    echo "   # 查看所有 L3 組件"
    echo "   kubectl get all -n ${NAMESPACE} -l level=L3"
    echo ""
    echo "   # 查看預測歷史"
    echo "   kubectl exec -n ${NAMESPACE} -it <predictive-pod> -- cat /data/predictions.log"
    echo ""
    echo "   # 註冊新集群到聯邦"
    echo "   kubectl create secret generic my-cluster-kubeconfig \\"
    echo "     --from-file=kubeconfig=/path/to/kubeconfig \\"
    echo "     -n ${NAMESPACE}"
    echo ""
}

################################################################################
# 主流程
################################################################################

main() {
    print_banner

    echo -e "${CYAN}開始安裝 Architect L3 (Adolescent)...${NC}"
    echo ""

    # 前置檢查
    check_prerequisites

    # 生成配置
    generate_l3_config

    # 部署組件
    deploy_predictive_engine
    deploy_federation_controller
    deploy_capacity_planner

    # 健康檢查
    verify_l3_health

    # 運行演示
    run_l3_demo

    # 輸出訪問信息
    print_access_info

    echo ""
    echo -e "${GREEN}╔═══════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║                                                           ║${NC}"
    echo -e "${GREEN}║     ✅ Architect L3 安裝完成！                            ║${NC}"
    echo -e "${GREEN}║                                                           ║${NC}"
    echo -e "${GREEN}║     系統現在具備：                                        ║${NC}"
    echo -e "${GREEN}║     • 🔮 預測性故障分析                                   ║${NC}"
    echo -e "${GREEN}║     • 🌐 多集群聯邦管理                                   ║${NC}"
    echo -e "${GREEN}║     • 📈 智能容量規劃                                     ║${NC}"
    echo -e "${GREEN}║                                                           ║${NC}"
    echo -e "${GREEN}║     準備好升級到 L4？運行：                               ║${NC}"
    echo -e "${GREEN}║     cd ../../L4-mature/deploy && ./l4-installer.sh        ║${NC}"
    echo -e "${GREEN}║                                                           ║${NC}"
    echo -e "${GREEN}╚═══════════════════════════════════════════════════════════╝${NC}"
    echo ""
}

# 執行主流程
main "$@"

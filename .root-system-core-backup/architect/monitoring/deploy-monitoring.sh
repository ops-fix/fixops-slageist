#!/bin/bash

################################################################################
# Architect 監控系統部署腳本
# 部署完整的 Prometheus + Grafana 監控體系
################################################################################

set -e

# 顏色輸出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m'

# 配置
NAMESPACE="${ARCHITECT_NAMESPACE:-architect-system}"
MONITORING_NS="${ARCHITECT_MONITORING_NS:-architect-monitoring}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

################################################################################
# 輔助函數
################################################################################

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

print_banner() {
    echo -e "${CYAN}"
    cat << "EOF"
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║         📊 Architect 監控系統部署                         ║
║                                                           ║
║         Prometheus + Grafana + Alertmanager               ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
EOF
    echo -e "${NC}"
}

################################################################################
# 前置檢查
################################################################################

check_prerequisites() {
    log_info "檢查前置條件..."

    # 檢查 kubectl
    if ! command -v kubectl &>/dev/null; then
        log_error "kubectl 未安裝"
        exit 1
    fi

    # 檢查 helm
    if ! command -v helm &>/dev/null; then
        log_warning "helm 未安裝，將使用 kubectl 部署"
        USE_HELM=false
    else
        USE_HELM=true
    fi

    # 檢查 Architect 是否已安裝
    if ! kubectl get namespace "$NAMESPACE" &>/dev/null; then
        log_error "Architect 系統未安裝，請先安裝 Architect"
        exit 1
    fi

    log_success "前置條件檢查完成"
}

################################################################################
# 創建命名空間
################################################################################

create_namespace() {
    log_info "創建監控命名空間..."

    kubectl create namespace "$MONITORING_NS" --dry-run=client -o yaml | kubectl apply -f -

    log_success "命名空間已創建"
}

################################################################################
# 部署 Prometheus
################################################################################

deploy_prometheus() {
    log_info "部署 Prometheus..."

    # 創建 ConfigMap
    kubectl create configmap prometheus-config \
        --from-file="$SCRIPT_DIR/prometheus/prometheus-config.yaml" \
        -n "$MONITORING_NS" \
        --dry-run=client -o yaml | kubectl apply -f -

    # 創建告警規則 ConfigMap
    kubectl create configmap prometheus-rules \
        --from-file="$SCRIPT_DIR/prometheus/rules/" \
        -n "$MONITORING_NS" \
        --dry-run=client -o yaml | kubectl apply -f -

    # 部署 Prometheus
    cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: ServiceAccount
metadata:
  name: prometheus
  namespace: ${MONITORING_NS}
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: prometheus
rules:
- apiGroups: [""]
  resources:
  - nodes
  - nodes/proxy
  - services
  - endpoints
  - pods
  verbs: ["get", "list", "watch"]
- apiGroups:
  - extensions
  resources:
  - ingresses
  verbs: ["get", "list", "watch"]
- nonResourceURLs: ["/metrics"]
  verbs: ["get"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: prometheus
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: prometheus
subjects:
- kind: ServiceAccount
  name: prometheus
  namespace: ${MONITORING_NS}
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: prometheus-storage
  namespace: ${MONITORING_NS}
spec:
  accessModes:
  - ReadWriteOnce
  resources:
    requests:
      storage: 50Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: prometheus
  namespace: ${MONITORING_NS}
  labels:
    app: prometheus
spec:
  replicas: 1
  selector:
    matchLabels:
      app: prometheus
  template:
    metadata:
      labels:
        app: prometheus
    spec:
      serviceAccountName: prometheus
      containers:
      - name: prometheus
        image: prom/prometheus:latest
        args:
        - '--config.file=/etc/prometheus/prometheus-config.yaml'
        - '--storage.tsdb.path=/prometheus'
        - '--storage.tsdb.retention.time=30d'
        - '--web.enable-lifecycle'
        ports:
        - containerPort: 9090
          name: http
        volumeMounts:
        - name: config
          mountPath: /etc/prometheus
        - name: rules
          mountPath: /etc/prometheus/rules
        - name: storage
          mountPath: /prometheus
        resources:
          requests:
            cpu: "500m"
            memory: "2Gi"
          limits:
            cpu: "2000m"
            memory: "8Gi"
      volumes:
      - name: config
        configMap:
          name: prometheus-config
      - name: rules
        configMap:
          name: prometheus-rules
      - name: storage
        persistentVolumeClaim:
          claimName: prometheus-storage
---
apiVersion: v1
kind: Service
metadata:
  name: prometheus
  namespace: ${MONITORING_NS}
  labels:
    app: prometheus
spec:
  type: ClusterIP
  ports:
  - port: 9090
    targetPort: 9090
    name: http
  selector:
    app: prometheus
EOF

    log_success "Prometheus 已部署"
}

################################################################################
# 部署 Grafana
################################################################################

deploy_grafana() {
    log_info "部署 Grafana..."

    # 創建 Grafana 數據源配置
    cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: ConfigMap
metadata:
  name: grafana-datasources
  namespace: ${MONITORING_NS}
data:
  datasources.yaml: |
    apiVersion: 1
    datasources:
    - name: Prometheus
      type: prometheus
      access: proxy
      url: http://prometheus:9090
      isDefault: true
      editable: false
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: grafana-storage
  namespace: ${MONITORING_NS}
spec:
  accessModes:
  - ReadWriteOnce
  resources:
    requests:
      storage: 10Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: grafana
  namespace: ${MONITORING_NS}
  labels:
    app: grafana
spec:
  replicas: 1
  selector:
    matchLabels:
      app: grafana
  template:
    metadata:
      labels:
        app: grafana
    spec:
      containers:
      - name: grafana
        image: grafana/grafana:latest
        ports:
        - containerPort: 3000
          name: http
        env:
        - name: GF_SECURITY_ADMIN_PASSWORD
          value: "architect-admin"
        - name: GF_INSTALL_PLUGINS
          value: "grafana-piechart-panel"
        volumeMounts:
        - name: datasources
          mountPath: /etc/grafana/provisioning/datasources
        - name: storage
          mountPath: /var/lib/grafana
        resources:
          requests:
            cpu: "200m"
            memory: "512Mi"
          limits:
            cpu: "1000m"
            memory: "2Gi"
      volumes:
      - name: datasources
        configMap:
          name: grafana-datasources
      - name: storage
        persistentVolumeClaim:
          claimName: grafana-storage
---
apiVersion: v1
kind: Service
metadata:
  name: grafana
  namespace: ${MONITORING_NS}
  labels:
    app: grafana
spec:
  type: ClusterIP
  ports:
  - port: 3000
    targetPort: 3000
    name: http
  selector:
    app: grafana
EOF

    log_success "Grafana 已部署"
}

################################################################################
# 導入 Grafana 儀表板
################################################################################

import_dashboards() {
    log_info "等待 Grafana 就緒..."

    kubectl wait --for=condition=available \
        --timeout=300s \
        deployment/grafana \
        -n "$MONITORING_NS"

    sleep 10

    log_info "導入 Grafana 儀表板..."

    # 獲取 Grafana Pod
    local grafana_pod=$(kubectl get pod -n "$MONITORING_NS" -l app=grafana -o jsonpath='{.items[0].metadata.name}')

    if [ -z "$grafana_pod" ]; then
        log_warning "找不到 Grafana Pod，請手動導入儀表板"
        return
    fi

    # 導入儀表板
    for dashboard in "$SCRIPT_DIR/grafana/dashboards"/*.json; do
        if [ -f "$dashboard" ]; then
            local dashboard_name=$(basename "$dashboard" .json)
            log_info "導入儀表板: $dashboard_name"

            kubectl cp "$dashboard" \
                "$MONITORING_NS/$grafana_pod:/tmp/dashboard.json"

            kubectl exec -n "$MONITORING_NS" "$grafana_pod" -- \
                curl -X POST \
                -H "Content-Type: application/json" \
                -d @/tmp/dashboard.json \
                http://admin:architect-admin@localhost:3000/api/dashboards/db \
                || log_warning "導入 $dashboard_name 失敗，請手動導入"
        fi
    done

    log_success "儀表板導入完成"
}

################################################################################
# 輸出訪問信息
################################################################################

print_access_info() {
    echo ""
    echo -e "${CYAN}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}  監控系統訪問信息${NC}"
    echo -e "${CYAN}═══════════════════════════════════════════════════════════${NC}"
    echo ""

    echo -e "${GREEN}📊 Prometheus:${NC}"
    echo "   kubectl port-forward -n ${MONITORING_NS} svc/prometheus 9090:9090"
    echo "   瀏覽器訪問: http://localhost:9090"
    echo ""

    echo -e "${GREEN}📈 Grafana:${NC}"
    echo "   kubectl port-forward -n ${MONITORING_NS} svc/grafana 3000:3000"
    echo "   瀏覽器訪問: http://localhost:3000"
    echo "   用戶名: admin"
    echo "   密碼: architect-admin"
    echo ""

    echo -e "${YELLOW}💡 快速命令:${NC}"
    echo "   # 查看所有監控組件"
    echo "   kubectl get all -n ${MONITORING_NS}"
    echo ""
    echo "   # 查看 Prometheus 日誌"
    echo "   kubectl logs -n ${MONITORING_NS} -l app=prometheus -f"
    echo ""
    echo "   # 查看 Grafana 日誌"
    echo "   kubectl logs -n ${MONITORING_NS} -l app=grafana -f"
    echo ""
}

################################################################################
# 主流程
################################################################################

main() {
    print_banner

    log_info "開始部署監控系統..."
    echo ""

    # 前置檢查
    check_prerequisites

    # 創建命名空間
    create_namespace

    # 部署組件
    deploy_prometheus
    deploy_grafana

    # 導入儀表板
    import_dashboards

    # 輸出訪問信息
    print_access_info

    echo ""
    echo -e "${GREEN}╔═══════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║                                                           ║${NC}"
    echo -e "${GREEN}║     ✅ 監控系統部署完成！                                 ║${NC}"
    echo -e "${GREEN}║                                                           ║${NC}"
    echo -e "${GREEN}║     現在可以通過 Grafana 查看 L1-L5 所有指標              ║${NC}"
    echo -e "${GREEN}║                                                           ║${NC}"
    echo -e "${GREEN}╚═══════════════════════════════════════════════════════════╝${NC}"
    echo ""
}

# 執行主流程
main "$@"

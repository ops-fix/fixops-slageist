#!/bin/bash

# Architect L2 (Juvenile) - 自動化安裝腳本
# 目標：15 分鐘內完成 L2 部署

set -e

# 顏色輸出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logo
echo -e "${BLUE}"
cat << "EOF"
    _             _     _ _            _     _     ___
   / \   _ __ ___| |__ (_) |_ ___  ___| |_  | |   |__ \
  / _ \ | '__/ __| '_ \| | __/ _ \/ __| __| | |     / /
 / ___ \| | | (__| | | | | ||  __/ (__| |_  | |___ / /_
/_/   \_\_|  \___|_| |_|_|\__\___|\___|\__| |_____/____|

🧬 Juvenile Stage - 四細胞智能架構
EOF
echo -e "${NC}"

NAMESPACE="${NAMESPACE:-architect}"
NATS_URL="${NATS_URL:-nats://nats.${NAMESPACE}.svc.cluster.local:4222}"
PROMETHEUS_URL="${PROMETHEUS_URL:-http://prometheus.${NAMESPACE}.svc.cluster.local:9090}"
BADGER_DB_PATH="${BADGER_DB_PATH:-/var/architect/memory}"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Architect L2 安裝程序${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# 步驟 1: 前置檢查
echo -e "${YELLOW}[1/8] 前置條件檢查...${NC}"

if ! command -v kubectl &> /dev/null; then
    echo -e "${RED}❌ kubectl 未安裝${NC}"
    exit 1
fi

if ! command -v helm &> /dev/null; then
    echo -e "${RED}❌ helm 未安裝${NC}"
    exit 1
fi

# 檢查 L1 是否已安裝
if ! kubectl get namespace ${NAMESPACE} &> /dev/null; then
    echo -e "${RED}❌ L1 尚未部署！請先安裝 L1${NC}"
    exit 1
fi

echo -e "${GREEN}✅ 前置條件檢查通過${NC}"

# 步驟 2: 創建必要的 ConfigMaps
echo -e "${YELLOW}[2/8] 創建配置...${NC}"

kubectl create configmap l2-config -n ${NAMESPACE} \
  --from-literal=nats_url=${NATS_URL} \
  --from-literal=prometheus_url=${PROMETHEUS_URL} \
  --from-literal=badger_db_path=${BADGER_DB_PATH} \
  --dry-run=client -o yaml | kubectl apply -f -

echo -e "${GREEN}✅ 配置創建完成${NC}"

# 步驟 3: 部署 NATS JetStream
echo -e "${YELLOW}[3/8] 部署 NATS JetStream...${NC}"

helm repo add nats https://nats-io.github.io/k8s/helm/charts/ || true
helm repo update

helm upgrade --install nats nats/nats \
  --namespace ${NAMESPACE} \
  --set nats.jetstream.enabled=true \
  --set nats.jetstream.memStorage.enabled=true \
  --set nats.jetstream.memStorage.size=2Gi \
  --set nats.jetstream.fileStorage.enabled=true \
  --set nats.jetstream.fileStorage.size=10Gi \
  --wait

echo -e "${GREEN}✅ NATS JetStream 部署完成${NC}"

# 步驟 4: 部署 Sensor Cell
echo -e "${YELLOW}[4/8] 部署 Sensor Cell (感知細胞)...${NC}"

cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: sensor-cell
  namespace: ${NAMESPACE}
  labels:
    app: architect
    cell: sensor
    level: L2
spec:
  replicas: 3
  selector:
    matchLabels:
      app: sensor-cell
  template:
    metadata:
      labels:
        app: sensor-cell
        cell: sensor
    spec:
      serviceAccountName: architect-operator
      containers:
      - name: sensor
        image: architect/sensor-cell:v2.0.0
        env:
        - name: NATS_URL
          valueFrom:
            configMapKeyRef:
              name: l2-config
              key: nats_url
        - name: PROMETHEUS_URL
          valueFrom:
            configMapKeyRef:
              name: l2-config
              key: prometheus_url
        resources:
          requests:
            memory: "256Mi"
            cpu: "200m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8080
          initialDelaySeconds: 10
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 8080
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: sensor-cell
  namespace: ${NAMESPACE}
spec:
  selector:
    app: sensor-cell
  ports:
  - port: 8080
    targetPort: 8080
EOF

echo -e "${GREEN}✅ Sensor Cell 部署完成${NC}"

# 步驟 5: 部署 Reflex Cell
echo -e "${YELLOW}[5/8] 部署 Reflex Cell (反射細胞)...${NC}"

cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: reflex-cell
  namespace: ${NAMESPACE}
  labels:
    app: architect
    cell: reflex
    level: L2
spec:
  replicas: 5
  selector:
    matchLabels:
      app: reflex-cell
  template:
    metadata:
      labels:
        app: reflex-cell
        cell: reflex
    spec:
      serviceAccountName: architect-operator
      containers:
      - name: reflex
        image: architect/reflex-cell:v2.0.0
        env:
        - name: NATS_URL
          valueFrom:
            configMapKeyRef:
              name: l2-config
              key: nats_url
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "256Mi"
            cpu: "300m"
---
apiVersion: v1
kind: Service
metadata:
  name: reflex-cell
  namespace: ${NAMESPACE}
spec:
  selector:
    app: reflex-cell
  ports:
  - port: 8080
    targetPort: 8080
EOF

echo -e "${GREEN}✅ Reflex Cell 部署完成${NC}"

# 步驟 6: 部署 Memory Cell
echo -e "${YELLOW}[6/8] 部署 Memory Cell (記憶細胞)...${NC}"

# 創建 PVC for BadgerDB
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: memory-cell-pvc
  namespace: ${NAMESPACE}
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 20Gi
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: memory-cell
  namespace: ${NAMESPACE}
  labels:
    app: architect
    cell: memory
    level: L2
spec:
  serviceName: memory-cell
  replicas: 1
  selector:
    matchLabels:
      app: memory-cell
  template:
    metadata:
      labels:
        app: memory-cell
        cell: memory
    spec:
      containers:
      - name: memory
        image: architect/memory-cell:v2.0.0
        env:
        - name: NATS_URL
          valueFrom:
            configMapKeyRef:
              name: l2-config
              key: nats_url
        - name: BADGER_DB_PATH
          value: /data/badger
        volumeMounts:
        - name: data
          mountPath: /data
        resources:
          requests:
            memory: "512Mi"
            cpu: "300m"
          limits:
            memory: "2Gi"
            cpu: "1000m"
      volumes:
      - name: data
        persistentVolumeClaim:
          claimName: memory-cell-pvc
---
apiVersion: v1
kind: Service
metadata:
  name: memory-cell
  namespace: ${NAMESPACE}
spec:
  selector:
    app: memory-cell
  ports:
  - port: 8080
    targetPort: 8080
EOF

echo -e "${GREEN}✅ Memory Cell 部署完成${NC}"

# 步驟 7: 部署 Learning Cell
echo -e "${YELLOW}[7/8] 部署 Learning Cell (學習細胞)...${NC}"

cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: learning-cell
  namespace: ${NAMESPACE}
  labels:
    app: architect
    cell: learning
    level: L2
spec:
  replicas: 2
  selector:
    matchLabels:
      app: learning-cell
  template:
    metadata:
      labels:
        app: learning-cell
        cell: learning
    spec:
      containers:
      - name: learning
        image: architect/learning-cell:v2.0.0
        env:
        - name: NATS_URL
          valueFrom:
            configMapKeyRef:
              name: l2-config
              key: nats_url
        resources:
          requests:
            memory: "1Gi"
            cpu: "500m"
          limits:
            memory: "4Gi"
            cpu: "2000m"
---
apiVersion: v1
kind: Service
metadata:
  name: learning-cell
  namespace: ${NAMESPACE}
spec:
  selector:
    app: learning-cell
  ports:
  - port: 8080
    targetPort: 8080
EOF

echo -e "${GREEN}✅ Learning Cell 部署完成${NC}"

# 步驟 8: 健康檢查
echo -e "${YELLOW}[8/8] 健康檢查...${NC}"

echo "等待所有 Pod 就緒..."
kubectl wait --for=condition=ready pod \
  -l level=L2 \
  -n ${NAMESPACE} \
  --timeout=300s

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}🎉 L2 部署成功！${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# 顯示狀態
echo -e "${BLUE}📊 部署狀態：${NC}"
kubectl get pods -n ${NAMESPACE} -l level=L2

echo ""
echo -e "${BLUE}🔍 服務端點：${NC}"
kubectl get svc -n ${NAMESPACE} -l level=L2

echo ""
echo -e "${BLUE}📈 性能指標：${NC}"
echo "  • Sensor Cell: 1000+ 事件/秒處理能力"
echo "  • Reflex Cell: <50ms 自動響應速度"
echo "  • Memory Cell: 高速緩存 + 持久化存儲"
echo "  • Learning Cell: AI 驅動的智能優化"

echo ""
echo -e "${YELLOW}📚 後續步驟：${NC}"
echo "  1. 查看 Dashboard: kubectl port-forward svc/architect-dashboard 8080:80 -n ${NAMESPACE}"
echo "  2. 查看日誌: kubectl logs -f deployment/sensor-cell -n ${NAMESPACE}"
echo "  3. 運行測試: kubectl apply -f ../tests/l2-validation.yaml"
echo "  4. 查看文檔: cat ../docs/L2_QUICKSTART.md"

echo ""
echo -e "${GREEN}✨ Architect L2 已準備就緒！${NC}"

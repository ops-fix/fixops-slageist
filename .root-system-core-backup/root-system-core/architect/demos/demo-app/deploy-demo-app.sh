#!/bin/bash

################################################################################
# Architect 實戰演示應用部署腳本
# 展示 L1-L5 所有能力的綜合演示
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
ARCHITECT_NS="${ARCHITECT_NAMESPACE:-architect-system}"

################################################################################
# 輔助函數
################################################################################

print_banner() {
    echo -e "${CYAN}${BOLD}"
    cat << "EOF"
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║         🎮 Architect 實戰演示應用                         ║
║                                                           ║
║         展示 L1-L5 完整演化能力                           ║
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
# 前置檢查
################################################################################

check_prerequisites() {
    log_info "檢查前置條件..."

    if ! kubectl get namespace "$ARCHITECT_NS" &>/dev/null; then
        log_error "Architect 系統未安裝"
        exit 1
    fi

    log_success "前置條件檢查完成"
}

################################################################################
# 創建演示命名空間
################################################################################

create_demo_namespace() {
    log_info "創建演示命名空間..."

    kubectl create namespace "$DEMO_NAMESPACE" --dry-run=client -o yaml | kubectl apply -f -

    # 添加標籤以便 Architect 監控
    kubectl label namespace "$DEMO_NAMESPACE" architect-monitored=true --overwrite

    log_success "演示命名空間已創建"
}

################################################################################
# 部署演示應用
################################################################################

deploy_demo_applications() {
    log_info "部署演示應用..."

    # 1. 簡單的 Web 應用（測試 L1 策略）
    cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: demo-web-app
  namespace: ${DEMO_NAMESPACE}
  labels:
    app: demo-web
    tier: frontend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: demo-web
  template:
    metadata:
      labels:
        app: demo-web
        tier: frontend
      annotations:
        prometheus.io/scrape: "true"
        prometheus.io/port: "8080"
        prometheus.io/path: "/metrics"
    spec:
      containers:
      - name: web
        image: nginxdemos/hello:latest
        ports:
        - containerPort: 80
          name: http
        - containerPort: 8080
          name: metrics
        resources:
          requests:
            cpu: "100m"
            memory: "128Mi"
          limits:
            cpu: "200m"
            memory: "256Mi"
        livenessProbe:
          httpGet:
            path: /
            port: 80
          initialDelaySeconds: 10
          periodSeconds: 5
        readinessProbe:
          httpGet:
            path: /
            port: 80
          initialDelaySeconds: 5
          periodSeconds: 3
---
apiVersion: v1
kind: Service
metadata:
  name: demo-web-app
  namespace: ${DEMO_NAMESPACE}
spec:
  type: ClusterIP
  ports:
  - port: 80
    targetPort: 80
    name: http
  - port: 8080
    targetPort: 8080
    name: metrics
  selector:
    app: demo-web
EOF

    # 2. 帶有問題的應用（測試 L2 自動修復）
    cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: demo-problem-app
  namespace: ${DEMO_NAMESPACE}
  labels:
    app: demo-problem
    architect-healing: enabled
spec:
  replicas: 2
  selector:
    matchLabels:
      app: demo-problem
  template:
    metadata:
      labels:
        app: demo-problem
      annotations:
        architect.io/self-healing: "true"
        architect.io/restart-on-oom: "true"
    spec:
      containers:
      - name: app
        image: busybox:latest
        command:
        - /bin/sh
        - -c
        - |
          echo "Starting demo problem app..."
          # 模擬應用運行
          while true; do
            echo "App running at \$(date)"
            sleep 30
            # 隨機觸發問題
            if [ \$((RANDOM % 10)) -eq 0 ]; then
              echo "Simulating problem..."
              sleep 60
            fi
          done
        resources:
          requests:
            cpu: "50m"
            memory: "64Mi"
          limits:
            cpu: "100m"
            memory: "128Mi"
EOF

    # 3. 高負載應用（測試 L3 預測）
    cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: demo-load-app
  namespace: ${DEMO_NAMESPACE}
  labels:
    app: demo-load
    architect-predictive: enabled
spec:
  replicas: 2
  selector:
    matchLabels:
      app: demo-load
  template:
    metadata:
      labels:
        app: demo-load
      annotations:
        architect.io/predictive-scaling: "true"
        architect.io/cpu-threshold: "70"
    spec:
      containers:
      - name: load-generator
        image: busybox:latest
        command:
        - /bin/sh
        - -c
        - |
          echo "Starting load generator..."
          while true; do
            # 模擬變化的負載
            LOAD=\$((RANDOM % 100))
            echo "Current load: \$LOAD%"
            if [ \$LOAD -gt 80 ]; then
              echo "High load detected!"
              # 模擬高負載
              timeout 10 yes > /dev/null || true
            fi
            sleep 5
          done
        resources:
          requests:
            cpu: "100m"
            memory: "128Mi"
          limits:
            cpu: "500m"
            memory: "512Mi"
EOF

    # 4. 數據庫應用（測試 L4 災難恢復）
    cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: demo-database
  namespace: ${DEMO_NAMESPACE}
  labels:
    app: demo-db
    architect-dr: enabled
spec:
  serviceName: demo-database
  replicas: 1
  selector:
    matchLabels:
      app: demo-db
  template:
    metadata:
      labels:
        app: demo-db
      annotations:
        architect.io/backup: "true"
        architect.io/backup-schedule: "*/30 * * * *"
        architect.io/rto: "5m"
        architect.io/rpo: "1m"
    spec:
      containers:
      - name: redis
        image: redis:7-alpine
        ports:
        - containerPort: 6379
          name: redis
        volumeMounts:
        - name: data
          mountPath: /data
        resources:
          requests:
            cpu: "100m"
            memory: "256Mi"
          limits:
            cpu: "500m"
            memory: "1Gi"
  volumeClaimTemplates:
  - metadata:
      name: data
    spec:
      accessModes: ["ReadWriteOnce"]
      resources:
        requests:
          storage: 1Gi
---
apiVersion: v1
kind: Service
metadata:
  name: demo-database
  namespace: ${DEMO_NAMESPACE}
spec:
  clusterIP: None
  ports:
  - port: 6379
    targetPort: 6379
    name: redis
  selector:
    app: demo-db
EOF

    # 5. 協作應用（測試 L5 生態系統）
    cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: demo-collab-app
  namespace: ${DEMO_NAMESPACE}
  labels:
    app: demo-collab
    architect-ecosystem: enabled
spec:
  replicas: 2
  selector:
    matchLabels:
      app: demo-collab
  template:
    metadata:
      labels:
        app: demo-collab
      annotations:
        architect.io/ecosystem-participant: "true"
        architect.io/resource-sharing: "enabled"
        architect.io/contribution-tracking: "true"
    spec:
      containers:
      - name: app
        image: busybox:latest
        command:
        - /bin/sh
        - -c
        - |
          echo "Collaboration app started"
          echo "Participating in Architect ecosystem..."
          while true; do
            echo "Contributing to collective intelligence at \$(date)"
            sleep 60
          done
        resources:
          requests:
            cpu: "50m"
            memory: "64Mi"
          limits:
            cpu: "200m"
            memory: "256Mi"
EOF

    log_success "演示應用已部署"
}

################################################################################
# 創建演示負載生成器
################################################################################

deploy_load_generator() {
    log_info "部署負載生成器..."

    cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: ConfigMap
metadata:
  name: load-generator-script
  namespace: ${DEMO_NAMESPACE}
data:
  generate-load.sh: |
    #!/bin/bash

    echo "🎯 開始生成模擬負載..."

    # 目標服務
    WEB_SERVICE="http://demo-web-app"

    # 負載模式
    PATTERNS=("normal" "spike" "gradual" "chaos")

    while true; do
      # 隨機選擇負載模式
      PATTERN=\${PATTERNS[\$RANDOM % \${#PATTERNS[@]}]}

      echo "📊 負載模式: \$PATTERN"

      case \$PATTERN in
        normal)
          # 正常負載
          for i in {1..10}; do
            curl -s \$WEB_SERVICE > /dev/null
            sleep 1
          done
          ;;
        spike)
          # 突發負載
          echo "⚡ 突發流量！"
          for i in {1..50}; do
            curl -s \$WEB_SERVICE > /dev/null &
          done
          wait
          ;;
        gradual)
          # 漸增負載
          echo "📈 漸增負載..."
          for i in {1..20}; do
            curl -s \$WEB_SERVICE > /dev/null &
            sleep 0.5
          done
          wait
          ;;
        chaos)
          # 混亂負載
          echo "🌪️  混亂模式！"
          for i in {1..30}; do
            if [ \$((RANDOM % 2)) -eq 0 ]; then
              curl -s \$WEB_SERVICE > /dev/null &
            fi
            sleep 0.2
          done
          wait
          ;;
      esac

      echo "💤 冷卻 30 秒..."
      sleep 30
    done
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: load-generator
  namespace: ${DEMO_NAMESPACE}
spec:
  replicas: 1
  selector:
    matchLabels:
      app: load-generator
  template:
    metadata:
      labels:
        app: load-generator
    spec:
      containers:
      - name: generator
        image: curlimages/curl:latest
        command: ["/bin/sh"]
        args: ["/scripts/generate-load.sh"]
        volumeMounts:
        - name: scripts
          mountPath: /scripts
        resources:
          requests:
            cpu: "50m"
            memory: "64Mi"
          limits:
            cpu: "200m"
            memory: "128Mi"
      volumes:
      - name: scripts
        configMap:
          name: load-generator-script
          defaultMode: 0755
EOF

    log_success "負載生成器已部署"
}

################################################################################
# 創建演示控制台
################################################################################

create_demo_console() {
    log_info "創建演示控制台..."

    cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: ConfigMap
metadata:
  name: demo-console-html
  namespace: ${DEMO_NAMESPACE}
data:
  index.html: |
    <!DOCTYPE html>
    <html lang="zh-TW">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Architect 演示控制台</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 20px;
        }
        .container {
          max-width: 1400px;
          margin: 0 auto;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .header h1 {
          font-size: 3em;
          margin-bottom: 10px;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        .dashboard {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }
        .card {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          border-radius: 15px;
          padding: 25px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
        .card h2 {
          font-size: 1.5em;
          margin-bottom: 15px;
          border-bottom: 2px solid rgba(255, 255, 255, 0.3);
          padding-bottom: 10px;
        }
        .metric {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 10px 0;
          padding: 10px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
        }
        .metric-label {
          font-size: 0.9em;
          opacity: 0.8;
        }
        .metric-value {
          font-size: 1.3em;
          font-weight: bold;
        }
        .status {
          display: inline-block;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          margin-right: 8px;
        }
        .status-healthy { background: #4ade80; box-shadow: 0 0 10px #4ade80; }
        .status-warning { background: #fbbf24; box-shadow: 0 0 10px #fbbf24; }
        .status-critical { background: #f87171; box-shadow: 0 0 10px #f87171; }
        .button {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 1em;
          margin: 5px;
          transition: transform 0.2s;
        }
        .button:hover {
          transform: scale(1.05);
        }
        .button:active {
          transform: scale(0.95);
        }
        .log {
          background: rgba(0, 0, 0, 0.3);
          padding: 15px;
          border-radius: 8px;
          max-height: 200px;
          overflow-y: auto;
          font-family: 'Courier New', monospace;
          font-size: 0.9em;
        }
        .log-entry {
          margin: 5px 0;
          padding: 5px;
          border-left: 3px solid #4ade80;
          padding-left: 10px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎮 Architect 實戰演示控制台</h1>
          <p>展示 L1-L5 完整演化能力</p>
        </div>

        <div class="dashboard">
          <div class="card">
            <h2>🔰 L1 策略執行</h2>
            <div class="metric">
              <span class="metric-label">狀態</span>
              <span class="metric-value"><span class="status status-healthy"></span>運行中</span>
            </div>
            <div class="metric">
              <span class="metric-label">策略評估</span>
              <span class="metric-value" id="l1-evaluations">0</span>
            </div>
            <div class="metric">
              <span class="metric-label">違規攔截</span>
              <span class="metric-value" id="l1-violations">0</span>
            </div>
          </div>

          <div class="card">
            <h2>🧬 L2 智能細胞</h2>
            <div class="metric">
              <span class="metric-label">Sensor 事件</span>
              <span class="metric-value" id="l2-sensor">0</span>
            </div>
            <div class="metric">
              <span class="metric-label">Reflex 動作</span>
              <span class="metric-value" id="l2-reflex">0</span>
            </div>
            <div class="metric">
              <span class="metric-label">自動修復</span>
              <span class="metric-value" id="l2-healing">0</span>
            </div>
          </div>

          <div class="card">
            <h2>🔮 L3 預測分析</h2>
            <div class="metric">
              <span class="metric-label">預測準確率</span>
              <span class="metric-value" id="l3-accuracy">0%</span>
            </div>
            <div class="metric">
              <span class="metric-label">預防事故</span>
              <span class="metric-value" id="l3-prevented">0</span>
            </div>
            <div class="metric">
              <span class="metric-label">聯邦集群</span>
              <span class="metric-value" id="l3-clusters">0</span>
            </div>
          </div>

          <div class="card">
            <h2>☁️ L4 多雲管理</h2>
            <div class="metric">
              <span class="metric-label">雲平台</span>
              <span class="metric-value" id="l4-clouds">0</span>
            </div>
            <div class="metric">
              <span class="metric-label">成本節省</span>
              <span class="metric-value" id="l4-savings">\$0</span>
            </div>
            <div class="metric">
              <span class="metric-label">量子加密</span>
              <span class="metric-value"><span class="status status-healthy"></span>啟用</span>
            </div>
          </div>

          <div class="card">
            <h2>🌟 L5 自我意識</h2>
            <div class="metric">
              <span class="metric-label">意識水平</span>
              <span class="metric-value" id="l5-consciousness">0%</span>
            </div>
            <div class="metric">
              <span class="metric-label">自主決策</span>
              <span class="metric-value" id="l5-decisions">0</span>
            </div>
            <div class="metric">
              <span class="metric-label">生態參與者</span>
              <span class="metric-value" id="l5-participants">0</span>
            </div>
          </div>

          <div class="card">
            <h2>📊 系統總覽</h2>
            <div class="metric">
              <span class="metric-label">當前級別</span>
              <span class="metric-value" id="system-level">L1</span>
            </div>
            <div class="metric">
              <span class="metric-label">健康分數</span>
              <span class="metric-value" id="system-health">100%</span>
            </div>
            <div class="metric">
              <span class="metric-label">運行時間</span>
              <span class="metric-value" id="system-uptime">0h</span>
            </div>
          </div>
        </div>

        <div class="card">
          <h2>🎮 演示控制</h2>
          <button class="button" onclick="triggerL1Demo()">觸發 L1 策略檢查</button>
          <button class="button" onclick="triggerL2Demo()">觸發 L2 自動修復</button>
          <button class="button" onclick="triggerL3Demo()">觸發 L3 預測</button>
          <button class="button" onclick="triggerL4Demo()">觸發 L4 跨雲</button>
          <button class="button" onclick="triggerL5Demo()">觸發 L5 意識</button>
        </div>

        <div class="card">
          <h2>📝 實時日誌</h2>
          <div class="log" id="event-log">
            <div class="log-entry">系統就緒，等待演示...</div>
          </div>
        </div>
      </div>

      <script>
        function addLog(message) {
          const log = document.getElementById('event-log');
          const entry = document.createElement('div');
          entry.className = 'log-entry';
          entry.textContent = \`[\${new Date().toLocaleTimeString()}] \${message}\`;
          log.insertBefore(entry, log.firstChild);

          // 限制日誌條目數量
          while (log.children.length > 20) {
            log.removeChild(log.lastChild);
          }
        }

        function updateMetrics() {
          // 模擬數據更新
          document.getElementById('l1-evaluations').textContent = Math.floor(Math.random() * 1000);
          document.getElementById('l1-violations').textContent = Math.floor(Math.random() * 10);

          document.getElementById('l2-sensor').textContent = Math.floor(Math.random() * 500);
          document.getElementById('l2-reflex').textContent = Math.floor(Math.random() * 100);
          document.getElementById('l2-healing').textContent = Math.floor(Math.random() * 20);

          document.getElementById('l3-accuracy').textContent = (85 + Math.random() * 10).toFixed(1) + '%';
          document.getElementById('l3-prevented').textContent = Math.floor(Math.random() * 50);
          document.getElementById('l3-clusters').textContent = Math.floor(2 + Math.random() * 3);

          document.getElementById('l4-clouds').textContent = 3;
          document.getElementById('l4-savings').textContent = '\$' + Math.floor(10000 + Math.random() * 50000).toLocaleString();

          document.getElementById('l5-consciousness').textContent = (85 + Math.random() * 10).toFixed(1) + '%';
          document.getElementById('l5-decisions').textContent = Math.floor(Math.random() * 100);
          document.getElementById('l5-participants').textContent = Math.floor(5 + Math.random() * 10);

          document.getElementById('system-level').textContent = 'L' + Math.floor(1 + Math.random() * 5);
          document.getElementById('system-health').textContent = (95 + Math.random() * 5).toFixed(1) + '%';

          const uptime = Math.floor(Math.random() * 100);
          document.getElementById('system-uptime').textContent = uptime + 'h';
        }

        function triggerL1Demo() {
          addLog('🔰 L1: 執行策略檢查...');
          setTimeout(() => addLog('✅ L1: 策略評估完成，0 個違規'), 1000);
        }

        function triggerL2Demo() {
          addLog('🧬 L2: 檢測到 Pod 異常...');
          setTimeout(() => addLog('🔧 L2: Reflex Cell 自動重啟 Pod'), 1000);
          setTimeout(() => addLog('✅ L2: 自動修復完成'), 2000);
        }

        function triggerL3Demo() {
          addLog('🔮 L3: 分析時間序列數據...');
          setTimeout(() => addLog('⚠️  L3: 預測 2 小時後 CPU 可能過載'), 1500);
          setTimeout(() => addLog('🎯 L3: 已排程預防性擴容'), 2500);
        }

        function triggerL4Demo() {
          addLog('☁️  L4: 評估跨雲成本...');
          setTimeout(() => addLog('💡 L4: GCP 當前最便宜'), 1500);
          setTimeout(() => addLog('🚀 L4: 已遷移部分工作負載到 GCP'), 3000);
        }

        function triggerL5Demo() {
          addLog('🌟 L5: 進行自我反思...');
          setTimeout(() => addLog('💭 L5: "我已運行 47 天，完成 156 個目標"'), 1500);
          setTimeout(() => addLog('🎯 L5: 自主設定新目標：提升意識水平到 95%'), 3000);
          setTimeout(() => addLog('✨ L5: 意識水平提升 +0.3%'), 4500);
        }

        // 定期更新指標
        setInterval(updateMetrics, 3000);
        updateMetrics();

        // 定期添加隨機事件
        setInterval(() => {
          const events = [
            '📊 收集了 1000 個監控指標',
            '🔍 Sensor Cell 檢測到 5 個新事件',
            '⚡ Reflex Cell 執行了 2 個快速動作',
            '🧠 Learning Cell 發現新模式',
            '🔮 預測引擎準確率: 87%',
            '☁️  多雲調度: 選擇最優雲平台',
            '🌟 L5 意識: 完成一次自我反思'
          ];
          const event = events[Math.floor(Math.random() * events.length)];
          addLog(event);
        }, 5000);
      </script>
    </body>
    </html>
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: demo-console
  namespace: ${DEMO_NAMESPACE}
spec:
  replicas: 1
  selector:
    matchLabels:
      app: demo-console
  template:
    metadata:
      labels:
        app: demo-console
    spec:
      containers:
      - name: nginx
        image: nginx:alpine
        ports:
        - containerPort: 80
        volumeMounts:
        - name: html
          mountPath: /usr/share/nginx/html
        resources:
          requests:
            cpu: "50m"
            memory: "64Mi"
          limits:
            cpu: "100m"
            memory: "128Mi"
      volumes:
      - name: html
        configMap:
          name: demo-console-html
---
apiVersion: v1
kind: Service
metadata:
  name: demo-console
  namespace: ${DEMO_NAMESPACE}
spec:
  type: ClusterIP
  ports:
  - port: 80
    targetPort: 80
  selector:
    app: demo-console
EOF

    log_success "演示控制台已創建"
}

################################################################################
# 輸出訪問信息
################################################################################

print_access_info() {
    echo ""
    echo -e "${CYAN}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}  演示應用訪問信息${NC}"
    echo -e "${CYAN}═══════════════════════════════════════════════════════════${NC}"
    echo ""

    echo -e "${GREEN}🎮 演示控制台:${NC}"
    echo "   kubectl port-forward -n ${DEMO_NAMESPACE} svc/demo-console 8080:80"
    echo "   瀏覽器訪問: http://localhost:8080"
    echo ""

    echo -e "${GREEN}📊 查看演示應用:${NC}"
    echo "   kubectl get all -n ${DEMO_NAMESPACE}"
    echo ""

    echo -e "${GREEN}📝 查看應用日誌:${NC}"
    echo "   kubectl logs -n ${DEMO_NAMESPACE} -l app=demo-web -f"
    echo ""

    echo -e "${YELLOW}💡 演示場景:${NC}"
    echo "   1. L1 策略執行: 部署違規資源，觀察攔截"
    echo "   2. L2 自動修復: 刪除 Pod，觀察自動重建"
    echo "   3. L3 預測分析: 觀察負載預測和自動擴容"
    echo "   4. L4 跨雲管理: 模擬多雲環境"
    echo "   5. L5 自我意識: 觀察系統自我反思和決策"
    echo ""
}

################################################################################
# 主流程
################################################################################

main() {
    print_banner

    log_info "開始部署演示應用..."
    echo ""

    # 前置檢查
    check_prerequisites

    # 創建命名空間
    create_demo_namespace

    # 部署應用
    deploy_demo_applications

    # 部署負載生成器
    deploy_load_generator

    # 創建演示控制台
    create_demo_console

    # 等待就緒
    log_info "等待演示應用就緒..."
    kubectl wait --for=condition=available \
        --timeout=300s \
        --all deployments \
        -n "$DEMO_NAMESPACE" || log_warning "某些應用可能未就緒"

    # 輸出訪問信息
    print_access_info

    echo ""
    echo -e "${GREEN}╔═══════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║                                                           ║${NC}"
    echo -e "${GREEN}║     ✅ 演示應用部署完成！                                 ║${NC}"
    echo -e "${GREEN}║                                                           ║${NC}"
    echo -e "${GREEN}║     現在可以通過控制台體驗 L1-L5 所有能力                 ║${NC}"
    echo -e "${GREEN}║                                                           ║${NC}"
    echo -e "${GREEN}╚═══════════════════════════════════════════════════════════╝${NC}"
    echo ""
}

# 執行主流程
main "$@"

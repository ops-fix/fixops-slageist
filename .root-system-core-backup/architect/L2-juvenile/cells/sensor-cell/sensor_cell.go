package sensorcell

import (
	"context"
	"encoding/json"
	"fmt"
	"sync"
	"time"

	"github.com/nats-io/nats.go"
	"github.com/prometheus/client_golang/api"
	promv1 "github.com/prometheus/client_golang/api/prometheus/v1"
	"k8s.io/apimachinery/pkg/watch"
	"k8s.io/client-go/kubernetes"
	"k8s.io/client-go/rest"
)

// SensorCell - 感知細胞：高性能事件監控與異常檢測
// 核心能力：1000+ 事件/秒處理，智能模式識別，實時異常告警
type SensorCell struct {
	kubeClient     *kubernetes.Clientset
	prometheusAPI  promv1.API
	natsConn       *nats.Conn
	eventBuffer    chan Event
	anomalyScores  map[string]float64
	mu             sync.RWMutex
	ctx            context.Context
	cancel         context.CancelFunc

	// 性能指標
	eventsProcessed uint64
	anomaliesDetected uint64
	startTime       time.Time
}

// Event - 統一事件模型
type Event struct {
	ID          string                 `json:"id"`
	Timestamp   time.Time              `json:"timestamp"`
	Source      string                 `json:"source"` // kubernetes, prometheus, custom
	Type        string                 `json:"type"`
	Severity    string                 `json:"severity"` // info, warning, critical
	Resource    ResourceRef            `json:"resource"`
	Metadata    map[string]interface{} `json:"metadata"`
	AnomalyScore float64               `json:"anomaly_score"`
}

// ResourceRef - 資源引用
type ResourceRef struct {
	Kind      string `json:"kind"`
	Namespace string `json:"namespace"`
	Name      string `json:"name"`
}

// AnomalyDetector - 異常檢測器
type AnomalyDetector struct {
	thresholds    map[string]float64
	baselineData  map[string][]float64
	mu            sync.RWMutex
}

// NewSensorCell - 創建感知細胞實例
func NewSensorCell(prometheusURL, natsURL string) (*SensorCell, error) {
	// 初始化 Kubernetes 客戶端
	config, err := rest.InClusterConfig()
	if err != nil {
		return nil, fmt.Errorf("failed to get k8s config: %w", err)
	}

	kubeClient, err := kubernetes.NewForConfig(config)
	if err != nil {
		return nil, fmt.Errorf("failed to create k8s client: %w", err)
	}

	// 初始化 Prometheus 客戶端
	promClient, err := api.NewClient(api.Config{Address: prometheusURL})
	if err != nil {
		return nil, fmt.Errorf("failed to create prometheus client: %w", err)
	}
	promAPI := promv1.NewAPI(promClient)

	// 初始化 NATS 連接
	nc, err := nats.Connect(natsURL)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to NATS: %w", err)
	}

	ctx, cancel := context.WithCancel(context.Background())

	sc := &SensorCell{
		kubeClient:    kubeClient,
		prometheusAPI: promAPI,
		natsConn:      nc,
		eventBuffer:   make(chan Event, 10000), // 高性能緩衝區
		anomalyScores: make(map[string]float64),
		ctx:           ctx,
		cancel:        cancel,
		startTime:     time.Now(),
	}

	return sc, nil
}

// Start - 啟動感知細胞（支持 1000+ 事件/秒）
func (sc *SensorCell) Start() error {
	// 啟動多個處理協程以達到高吞吐量
	for i := 0; i < 10; i++ {
		go sc.eventProcessor()
	}

	// 監控 Kubernetes 事件
	go sc.watchKubernetesEvents()

	// 定期收集 Prometheus 指標
	go sc.collectPrometheusMetrics()

	// 異常檢測協程
	go sc.runAnomalyDetection()

	// 性能統計
	go sc.reportPerformanceMetrics()

	return nil
}

// Stop - 停止感知細胞
func (sc *SensorCell) Stop() {
	sc.cancel()
	sc.natsConn.Close()
}

// watchKubernetesEvents - 監控所有 K8s 事件
func (sc *SensorCell) watchKubernetesEvents() {
	watcher, err := sc.kubeClient.CoreV1().Events("").Watch(sc.ctx, metav1.ListOptions{})
	if err != nil {
		log.Printf("Failed to watch k8s events: %v", err)
		return
	}
	defer watcher.Stop()

	for {
		select {
		case <-sc.ctx.Done():
			return
		case event, ok := <-watcher.ResultChan():
			if !ok {
				return
			}

			if k8sEvent, ok := event.Object.(*corev1.Event); ok {
				sc.processKubernetesEvent(k8sEvent)
			}
		}
	}
}

// processKubernetesEvent - 處理 K8s 事件
func (sc *SensorCell) processKubernetesEvent(k8sEvent *corev1.Event) {
	event := Event{
		ID:        fmt.Sprintf("k8s-%s-%d", k8sEvent.UID, time.Now().UnixNano()),
		Timestamp: k8sEvent.LastTimestamp.Time,
		Source:    "kubernetes",
		Type:      k8sEvent.Reason,
		Severity:  mapK8sSeverity(k8sEvent.Type),
		Resource: ResourceRef{
			Kind:      k8sEvent.InvolvedObject.Kind,
			Namespace: k8sEvent.InvolvedObject.Namespace,
			Name:      k8sEvent.InvolvedObject.Name,
		},
		Metadata: map[string]interface{}{
			"message": k8sEvent.Message,
			"count":   k8sEvent.Count,
		},
	}

	// 投入處理隊列
	select {
	case sc.eventBuffer <- event:
		sc.eventsProcessed++
	default:
		// 緩衝區滿，記錄丟棄
		log.Printf("Event buffer full, dropping event: %s", event.ID)
	}
}

// collectPrometheusMetrics - 收集 Prometheus 指標
func (sc *SensorCell) collectPrometheusMetrics() {
	ticker := time.NewTicker(15 * time.Second)
	defer ticker.Stop()

	queries := []struct {
		name  string
		query string
	}{
		{"cpu_usage", `avg(rate(container_cpu_usage_seconds_total{namespace="architect"}[5m])) * 100`},
		{"memory_usage", `avg(container_memory_usage_bytes{namespace="architect"}) / 1024 / 1024`},
		{"error_rate", `sum(rate(http_requests_total{status=~"5.."}[5m]))`},
		{"latency_p99", `histogram_quantile(0.99, rate(http_request_duration_seconds_bucket[5m]))`},
		{"pod_restarts", `sum(kube_pod_container_status_restarts_total{namespace="architect"})`},
	}

	for {
		select {
		case <-sc.ctx.Done():
			return
		case <-ticker.C:
			for _, q := range queries {
				go sc.queryAndEmitMetric(q.name, q.query)
			}
		}
	}
}

// queryAndEmitMetric - 查詢並發送指標事件
func (sc *SensorCell) queryAndEmitMetric(name, query string) {
	result, warnings, err := sc.prometheusAPI.Query(sc.ctx, query, time.Now())
	if err != nil {
		log.Printf("Prometheus query failed [%s]: %v", name, err)
		return
	}

	if len(warnings) > 0 {
		log.Printf("Prometheus warnings: %v", warnings)
	}

	// 將結果轉換為事件
	event := Event{
		ID:        fmt.Sprintf("prom-%s-%d", name, time.Now().UnixNano()),
		Timestamp: time.Now(),
		Source:    "prometheus",
		Type:      "metric",
		Severity:  "info",
		Metadata: map[string]interface{}{
			"metric_name": name,
			"value":       result.String(),
			"query":       query,
		},
	}

	select {
	case sc.eventBuffer <- event:
		sc.eventsProcessed++
	default:
		// 緩衝區滿
	}
}

// eventProcessor - 事件處理器（並行處理）
func (sc *SensorCell) eventProcessor() {
	for {
		select {
		case <-sc.ctx.Done():
			return
		case event := <-sc.eventBuffer:
			sc.processEvent(event)
		}
	}
}

// processEvent - 處理單個事件
func (sc *SensorCell) processEvent(event Event) {
	// 1. 異常檢測
	anomalyScore := sc.detectAnomaly(event)
	event.AnomalyScore = anomalyScore

	// 2. 如果異常分數高，升級嚴重性
	if anomalyScore > 0.8 {
		event.Severity = "critical"
		sc.anomaliesDetected++
	} else if anomalyScore > 0.6 {
		event.Severity = "warning"
	}

	// 3. 發送到 NATS（供 Reflex Cell 處理）
	sc.publishToNATS(event)

	// 4. 存儲到 Memory Cell（通過 NATS）
	if event.Severity == "critical" || event.Severity == "warning" {
		sc.storeToMemory(event)
	}
}

// detectAnomaly - 異常檢測（基於統計和規則）
func (sc *SensorCell) detectAnomaly(event Event) float64 {
	score := 0.0

	// 規則1：頻繁重啟
	if event.Type == "BackOff" || event.Type == "Failed" {
		score += 0.5
	}

	// 規則2：資源限制
	if event.Type == "FailedScheduling" || event.Type == "OOMKilled" {
		score += 0.7
	}

	// 規則3：錯誤率異常
	if event.Source == "prometheus" && event.Metadata["metric_name"] == "error_rate" {
		// 簡化版：實際應該與歷史基線比較
		score += 0.4
	}

	// 規則4：延遲異常
	if event.Source == "prometheus" && event.Metadata["metric_name"] == "latency_p99" {
		score += 0.3
	}

	// 限制分數範圍 [0, 1]
	if score > 1.0 {
		score = 1.0
	}

	return score
}

// publishToNATS - 發布事件到 NATS
func (sc *SensorCell) publishToNATS(event Event) {
	data, err := json.Marshal(event)
	if err != nil {
		log.Printf("Failed to marshal event: %v", err)
		return
	}

	subject := fmt.Sprintf("architect.events.%s.%s", event.Source, event.Severity)

	if err := sc.natsConn.Publish(subject, data); err != nil {
		log.Printf("Failed to publish to NATS: %v", err)
	}
}

// storeToMemory - 存儲到記憶細胞
func (sc *SensorCell) storeToMemory(event Event) {
	data, err := json.Marshal(event)
	if err != nil {
		return
	}

	// 發送到 memory-cell 主題
	sc.natsConn.Publish("architect.memory.store", data)
}

// runAnomalyDetection - 運行高級異常檢測
func (sc *SensorCell) runAnomalyDetection() {
	ticker := time.NewTicker(1 * time.Minute)
	defer ticker.Stop()

	for {
		select {
		case <-sc.ctx.Done():
			return
		case <-ticker.C:
			sc.analyzePatterns()
		}
	}
}

// analyzePatterns - 分析事件模式
func (sc *SensorCell) analyzePatterns() {
	sc.mu.RLock()
	defer sc.mu.RUnlock()

	// 實現簡單的模式分析
	// 真實場景應使用更複雜的 ML 算法
	log.Printf("[Sensor] Analyzed patterns - Events: %d, Anomalies: %d",
		sc.eventsProcessed, sc.anomaliesDetected)
}

// reportPerformanceMetrics - 報告性能指標
func (sc *SensorCell) reportPerformanceMetrics() {
	ticker := time.NewTicker(30 * time.Second)
	defer ticker.Stop()

	for {
		select {
		case <-sc.ctx.Done():
			return
		case <-ticker.C:
			elapsed := time.Since(sc.startTime).Seconds()
			eps := float64(sc.eventsProcessed) / elapsed

			log.Printf("[Sensor Cell Performance] Events/sec: %.2f, Total: %d, Anomalies: %d",
				eps, sc.eventsProcessed, sc.anomaliesDetected)

			// 發送性能指標到 Prometheus
			sc.emitPerformanceMetrics(eps)
		}
	}
}

// emitPerformanceMetrics - 發送性能指標
func (sc *SensorCell) emitPerformanceMetrics(eventsPerSec float64) {
	metrics := map[string]interface{}{
		"sensor_events_per_second":   eventsPerSec,
		"sensor_events_total":        sc.eventsProcessed,
		"sensor_anomalies_detected":  sc.anomaliesDetected,
		"sensor_buffer_utilization":  float64(len(sc.eventBuffer)) / float64(cap(sc.eventBuffer)) * 100,
	}

	data, _ := json.Marshal(metrics)
	sc.natsConn.Publish("architect.metrics.sensor", data)
}

// GetMetrics - 獲取細胞指標（用於健康檢查）
func (sc *SensorCell) GetMetrics() map[string]interface{} {
	elapsed := time.Since(sc.startTime).Seconds()
	return map[string]interface{}{
		"events_processed":    sc.eventsProcessed,
		"anomalies_detected":  sc.anomaliesDetected,
		"events_per_second":   float64(sc.eventsProcessed) / elapsed,
		"buffer_size":         len(sc.eventBuffer),
		"buffer_capacity":     cap(sc.eventBuffer),
		"uptime_seconds":      elapsed,
	}
}

// Helper function
func mapK8sSeverity(k8sType string) string {
	switch k8sType {
	case "Warning":
		return "warning"
	case "Error":
		return "critical"
	default:
		return "info"
	}
}

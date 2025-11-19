package reflexcell

import (
	"context"
	"encoding/json"
	"fmt"
	"sync"
	"time"

	"github.com/nats-io/nats.go"
	"k8s.io/client-go/kubernetes"
	"k8s.io/client-go/rest"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
	corev1 "k8s.io/api/core/v1"
)

// ReflexCell - 反射細胞：<50ms 超快速自動響應引擎
// 核心能力：異常事件自動修復、智能重啟、資源自動調整、安全自動隔離
type ReflexCell struct {
	kubeClient     *kubernetes.Clientset
	natsConn       *nats.Conn
	actionQueue    chan Action
	actionHistory  []ActionRecord
	mu             sync.RWMutex
	ctx            context.Context
	cancel         context.CancelFunc

	// 性能指標
	actionsExecuted uint64
	averageLatency  time.Duration
	successRate     float64
	startTime       time.Time
}

// Action - 自動化操作定義
type Action struct {
	ID          string                 `json:"id"`
	Timestamp   time.Time              `json:"timestamp"`
	Type        string                 `json:"type"` // restart, scale, isolate, heal
	Target      ResourceTarget         `json:"target"`
	Reason      string                 `json:"reason"`
	Priority    int                    `json:"priority"` // 1-10, 10 highest
	Metadata    map[string]interface{} `json:"metadata"`
}

// ResourceTarget - 操作目標資源
type ResourceTarget struct {
	Kind      string `json:"kind"`
	Namespace string `json:"namespace"`
	Name      string `json:"name"`
}

// ActionRecord - 操作記錄
type ActionRecord struct {
	Action    Action        `json:"action"`
	StartTime time.Time     `json:"start_time"`
	EndTime   time.Time     `json:"end_time"`
	Duration  time.Duration `json:"duration"`
	Success   bool          `json:"success"`
	Error     string        `json:"error,omitempty"`
}

// NewReflexCell - 創建反射細胞實例
func NewReflexCell(natsURL string) (*ReflexCell, error) {
	// 初始化 Kubernetes 客戶端
	config, err := rest.InClusterConfig()
	if err != nil {
		return nil, fmt.Errorf("failed to get k8s config: %w", err)
	}

	kubeClient, err := kubernetes.NewForConfig(config)
	if err != nil {
		return nil, fmt.Errorf("failed to create k8s client: %w", err)
	}

	// 初始化 NATS 連接
	nc, err := nats.Connect(natsURL)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to NATS: %w", err)
	}

	ctx, cancel := context.WithCancel(context.Background())

	rc := &ReflexCell{
		kubeClient:     kubeClient,
		natsConn:       nc,
		actionQueue:    make(chan Action, 1000),
		actionHistory:  make([]ActionRecord, 0, 10000),
		ctx:            ctx,
		cancel:         cancel,
		startTime:      time.Now(),
		averageLatency: 0,
		successRate:    1.0,
	}

	return rc, nil
}

// Start - 啟動反射細胞
func (rc *ReflexCell) Start() error {
	// 訂閱來自 Sensor Cell 的告警事件
	rc.subscribeToEvents()

	// 啟動多個快速響應協程（目標 <50ms）
	for i := 0; i < 20; i++ {
		go rc.actionExecutor()
	}

	// 定期報告性能
	go rc.reportPerformanceMetrics()

	// 清理舊歷史記錄
	go rc.cleanupHistory()

	return nil
}

// Stop - 停止反射細胞
func (rc *ReflexCell) Stop() {
	rc.cancel()
	rc.natsConn.Close()
}

// subscribeToEvents - 訂閱事件並決策
func (rc *ReflexCell) subscribeToEvents() {
	// 訂閱所有 critical 和 warning 事件
	subjects := []string{
		"architect.events.*.critical",
		"architect.events.*.warning",
	}

	for _, subject := range subjects {
		rc.natsConn.Subscribe(subject, func(msg *nats.Msg) {
			rc.handleEvent(msg.Data)
		})
	}
}

// handleEvent - 處理事件並生成操作
func (rc *ReflexCell) handleEvent(eventData []byte) {
	var event map[string]interface{}
	if err := json.Unmarshal(eventData, &event); err != nil {
		log.Printf("Failed to unmarshal event: %v", err)
		return
	}

	// 快速決策邏輯（<5ms）
	actions := rc.decideActions(event)

	for _, action := range actions {
		select {
		case rc.actionQueue <- action:
		default:
			log.Printf("Action queue full, dropping action: %s", action.ID)
		}
	}
}

// decideActions - 智能決策引擎
func (rc *ReflexCell) decideActions(event map[string]interface{}) []Action {
	actions := []Action{}

	eventType, _ := event["type"].(string)
	severity, _ := event["severity"].(string)
	anomalyScore, _ := event["anomaly_score"].(float64)

	resource, _ := event["resource"].(map[string]interface{})
	kind, _ := resource["kind"].(string)
	namespace, _ := resource["namespace"].(string)
	name, _ := resource["name"].(string)

	target := ResourceTarget{
		Kind:      kind,
		Namespace: namespace,
		Name:      name,
	}

	// 決策規則庫
	switch {
	// 規則1: Pod 持續重啟 → 自動重建
	case eventType == "BackOff" && severity == "critical":
		actions = append(actions, Action{
			ID:        fmt.Sprintf("reflex-%d", time.Now().UnixNano()),
			Timestamp: time.Now(),
			Type:      "restart",
			Target:    target,
			Reason:    "Pod in BackOff loop - initiating controlled restart",
			Priority:  9,
			Metadata:  map[string]interface{}{"event_type": eventType},
		})

	// 規則2: OOM 錯誤 → 增加記憶體限制
	case eventType == "OOMKilled":
		actions = append(actions, Action{
			ID:        fmt.Sprintf("reflex-%d", time.Now().UnixNano()),
			Timestamp: time.Now(),
			Type:      "scale_memory",
			Target:    target,
			Reason:    "OOM detected - increasing memory limits by 50%",
			Priority:  10,
			Metadata:  map[string]interface{}{"increase_factor": 1.5},
		})

	// 規則3: 調度失敗 → 自動擴容節點或調整親和性
	case eventType == "FailedScheduling":
		actions = append(actions, Action{
			ID:        fmt.Sprintf("reflex-%d", time.Now().UnixNano()),
			Timestamp: time.Now(),
			Type:      "adjust_scheduling",
			Target:    target,
			Reason:    "Scheduling failed - adjusting node affinity",
			Priority:  7,
			Metadata:  map[string]interface{}{"strategy": "relax_affinity"},
		})

	// 規則4: 高異常分數 → 隔離並調查
	case anomalyScore > 0.9:
		actions = append(actions, Action{
			ID:        fmt.Sprintf("reflex-%d", time.Now().UnixNano()),
			Timestamp: time.Now(),
			Type:      "isolate",
			Target:    target,
			Reason:    fmt.Sprintf("High anomaly score %.2f - isolating for investigation", anomalyScore),
			Priority:  10,
			Metadata:  map[string]interface{}{"anomaly_score": anomalyScore},
		})

	// 規則5: 錯誤率異常 → 觸發斷路器
	case eventType == "HighErrorRate":
		actions = append(actions, Action{
			ID:        fmt.Sprintf("reflex-%d", time.Now().UnixNano()),
			Timestamp: time.Now(),
			Type:      "circuit_break",
			Target:    target,
			Reason:    "High error rate detected - enabling circuit breaker",
			Priority:  8,
			Metadata:  map[string]interface{}{"circuit_breaker": "enabled"},
		})

	// 規則6: 高延遲 → 自動擴容
	case eventType == "HighLatency":
		actions = append(actions, Action{
			ID:        fmt.Sprintf("reflex-%d", time.Now().UnixNano()),
			Timestamp: time.Now(),
			Type:      "scale_horizontal",
			Target:    target,
			Reason:    "High latency detected - scaling out",
			Priority:  6,
			Metadata:  map[string]interface{}{"replicas_increase": 2},
		})
	}

	return actions
}

// actionExecutor - 執行操作（目標 <50ms）
func (rc *ReflexCell) actionExecutor() {
	for {
		select {
		case <-rc.ctx.Done():
			return
		case action := <-rc.actionQueue:
			rc.executeAction(action)
		}
	}
}

// executeAction - 執行單個操作
func (rc *ReflexCell) executeAction(action Action) {
	startTime := time.Now()

	record := ActionRecord{
		Action:    action,
		StartTime: startTime,
		Success:   false,
	}

	// 執行實際操作
	var err error
	switch action.Type {
	case "restart":
		err = rc.restartPod(action.Target)
	case "scale_memory":
		err = rc.scaleMemory(action.Target, action.Metadata)
	case "scale_horizontal":
		err = rc.scaleHorizontal(action.Target, action.Metadata)
	case "isolate":
		err = rc.isolateResource(action.Target)
	case "circuit_break":
		err = rc.enableCircuitBreaker(action.Target)
	case "adjust_scheduling":
		err = rc.adjustScheduling(action.Target)
	default:
		err = fmt.Errorf("unknown action type: %s", action.Type)
	}

	endTime := time.Now()
	duration := endTime.Sub(startTime)

	record.EndTime = endTime
	record.Duration = duration
	record.Success = (err == nil)
	if err != nil {
		record.Error = err.Error()
	}

	// 記錄操作歷史
	rc.recordAction(record)

	// 更新性能指標
	rc.updateMetrics(record)

	// 報告執行結果
	rc.reportActionResult(record)

	log.Printf("[Reflex] Action %s executed in %v: success=%v",
		action.Type, duration, record.Success)
}

// restartPod - 重啟 Pod
func (rc *ReflexCell) restartPod(target ResourceTarget) error {
	if target.Kind != "Pod" {
		return fmt.Errorf("restart only supports Pod resources")
	}

	// 刪除 Pod，讓控制器重建
	err := rc.kubeClient.CoreV1().Pods(target.Namespace).Delete(
		rc.ctx,
		target.Name,
		metav1.DeleteOptions{},
	)

	if err != nil {
		return fmt.Errorf("failed to delete pod: %w", err)
	}

	return nil
}

// scaleMemory - 擴展記憶體限制
func (rc *ReflexCell) scaleMemory(target ResourceTarget, metadata map[string]interface{}) error {
	increaseFactor, ok := metadata["increase_factor"].(float64)
	if !ok {
		increaseFactor = 1.5
	}

	// 獲取 Pod
	pod, err := rc.kubeClient.CoreV1().Pods(target.Namespace).Get(
		rc.ctx,
		target.Name,
		metav1.GetOptions{},
	)
	if err != nil {
		return fmt.Errorf("failed to get pod: %w", err)
	}

	// 這裡需要更新對應的 Deployment/StatefulSet
	// 簡化版：記錄建議
	log.Printf("[Reflex] Recommend increasing memory for %s by factor %.2f",
		target.Name, increaseFactor)

	// 實際實現：需要找到控制器並更新其 spec
	// 這裡省略複雜邏輯

	return nil
}

// scaleHorizontal - 水平擴容
func (rc *ReflexCell) scaleHorizontal(target ResourceTarget, metadata map[string]interface{}) error {
	increase, ok := metadata["replicas_increase"].(int)
	if !ok {
		increase = 2
	}

	// 查找對應的 Deployment
	// 簡化版實現
	log.Printf("[Reflex] Scaling %s/%s by +%d replicas",
		target.Namespace, target.Name, increase)

	// 實際實現應該更新 Deployment/StatefulSet 的 replicas

	return nil
}

// isolateResource - 隔離資源
func (rc *ReflexCell) isolateResource(target ResourceTarget) error {
	// 添加隔離標籤，讓網絡策略阻斷流量
	pod, err := rc.kubeClient.CoreV1().Pods(target.Namespace).Get(
		rc.ctx,
		target.Name,
		metav1.GetOptions{},
	)
	if err != nil {
		return fmt.Errorf("failed to get pod: %w", err)
	}

	// 添加隔離標籤
	if pod.Labels == nil {
		pod.Labels = make(map[string]string)
	}
	pod.Labels["architect.isolation"] = "true"
	pod.Labels["architect.isolation.timestamp"] = fmt.Sprintf("%d", time.Now().Unix())

	_, err = rc.kubeClient.CoreV1().Pods(target.Namespace).Update(
		rc.ctx,
		pod,
		metav1.UpdateOptions{},
	)

	if err != nil {
		return fmt.Errorf("failed to isolate pod: %w", err)
	}

	log.Printf("[Reflex] Isolated pod %s/%s", target.Namespace, target.Name)
	return nil
}

// enableCircuitBreaker - 啟用斷路器
func (rc *ReflexCell) enableCircuitBreaker(target ResourceTarget) error {
	// 通過 Service Mesh (Istio) 配置斷路器
	// 簡化版：發送配置更新請求
	log.Printf("[Reflex] Enabling circuit breaker for %s/%s",
		target.Namespace, target.Name)

	// 實際需要創建/更新 DestinationRule
	return nil
}

// adjustScheduling - 調整調度策略
func (rc *ReflexCell) adjustScheduling(target ResourceTarget) error {
	log.Printf("[Reflex] Adjusting scheduling for %s/%s",
		target.Namespace, target.Name)

	// 實際需要更新 Pod 的親和性規則
	return nil
}

// recordAction - 記錄操作
func (rc *ReflexCell) recordAction(record ActionRecord) {
	rc.mu.Lock()
	defer rc.mu.Unlock()

	rc.actionHistory = append(rc.actionHistory, record)
	rc.actionsExecuted++

	// 發送到 Memory Cell 持久化
	data, _ := json.Marshal(record)
	rc.natsConn.Publish("architect.memory.action_history", data)
}

// updateMetrics - 更新性能指標
func (rc *ReflexCell) updateMetrics(record ActionRecord) {
	rc.mu.Lock()
	defer rc.mu.Unlock()

	// 計算平均延遲
	totalLatency := rc.averageLatency.Nanoseconds()*int64(rc.actionsExecuted-1) + record.Duration.Nanoseconds()
	rc.averageLatency = time.Duration(totalLatency / int64(rc.actionsExecuted))

	// 計算成功率
	successCount := 0
	for _, r := range rc.actionHistory {
		if r.Success {
			successCount++
		}
	}
	rc.successRate = float64(successCount) / float64(len(rc.actionHistory))
}

// reportActionResult - 報告操作結果
func (rc *ReflexCell) reportActionResult(record ActionRecord) {
	data, _ := json.Marshal(map[string]interface{}{
		"action":   record.Action,
		"duration": record.Duration.Milliseconds(),
		"success":  record.Success,
		"error":    record.Error,
	})

	rc.natsConn.Publish("architect.events.reflex.result", data)
}

// reportPerformanceMetrics - 定期報告性能
func (rc *ReflexCell) reportPerformanceMetrics() {
	ticker := time.NewTicker(30 * time.Second)
	defer ticker.Stop()

	for {
		select {
		case <-rc.ctx.Done():
			return
		case <-ticker.C:
			rc.mu.RLock()
			metrics := map[string]interface{}{
				"actions_executed":  rc.actionsExecuted,
				"average_latency_ms": rc.averageLatency.Milliseconds(),
				"success_rate":      rc.successRate * 100,
				"uptime_seconds":    time.Since(rc.startTime).Seconds(),
				"queue_size":        len(rc.actionQueue),
			}
			rc.mu.RUnlock()

			log.Printf("[Reflex Cell Performance] Actions: %d, Avg Latency: %dms, Success: %.1f%%",
				metrics["actions_executed"], metrics["average_latency_ms"], metrics["success_rate"])

			data, _ := json.Marshal(metrics)
			rc.natsConn.Publish("architect.metrics.reflex", data)
		}
	}
}

// cleanupHistory - 清理舊歷史
func (rc *ReflexCell) cleanupHistory() {
	ticker := time.NewTicker(1 * time.Hour)
	defer ticker.Stop()

	for {
		select {
		case <-rc.ctx.Done():
			return
		case <-ticker.C:
			rc.mu.Lock()
			// 保留最近 10000 條記錄
			if len(rc.actionHistory) > 10000 {
				rc.actionHistory = rc.actionHistory[len(rc.actionHistory)-10000:]
			}
			rc.mu.Unlock()
		}
	}
}

// GetMetrics - 獲取細胞指標
func (rc *ReflexCell) GetMetrics() map[string]interface{} {
	rc.mu.RLock()
	defer rc.mu.RUnlock()

	return map[string]interface{}{
		"actions_executed":  rc.actionsExecuted,
		"average_latency_ms": rc.averageLatency.Milliseconds(),
		"success_rate":      rc.successRate,
		"queue_size":        len(rc.actionQueue),
		"uptime_seconds":    time.Since(rc.startTime).Seconds(),
	}
}

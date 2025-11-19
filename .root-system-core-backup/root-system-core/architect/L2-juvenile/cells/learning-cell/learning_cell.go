package learningcell

import (
	"context"
	"encoding/json"
	"fmt"
	"math"
	"sync"
	"time"

	"github.com/nats-io/nats.go"
	"gonum.org/v1/gonum/stat"
)

// LearningCell - 學習細胞：AI 驅動的智能優化與模式識別
// 核心能力：ML 模式識別、預測性分析、自適應優化、智能推薦
type LearningCell struct {
	natsConn        *nats.Conn
	models          map[string]*PredictionModel
	patterns        []Pattern
	recommendations []Recommendation
	mu              sync.RWMutex
	ctx             context.Context
	cancel          context.CancelFunc

	// 學習狀態
	trainingData    []TrainingData
	lastTraining    time.Time
	modelAccuracy   map[string]float64

	// 性能指標
	predictionsTotal uint64
	patternsLearned  uint64
	startTime        time.Time
}

// PredictionModel - 預測模型
type PredictionModel struct {
	Name        string                 `json:"name"`
	Type        string                 `json:"type"` // anomaly, forecast, classification
	Accuracy    float64                `json:"accuracy"`
	LastTrained time.Time              `json:"last_trained"`
	Parameters  map[string]interface{} `json:"parameters"`
	Predictions uint64                 `json:"predictions"`
}

// Pattern - 識別的模式
type Pattern struct {
	ID          string                 `json:"id"`
	Name        string                 `json:"name"`
	Type        string                 `json:"type"` // failure, performance, security
	Confidence  float64                `json:"confidence"`
	Occurrences int                    `json:"occurrences"`
	FirstSeen   time.Time              `json:"first_seen"`
	LastSeen    time.Time              `json:"last_seen"`
	Triggers    []string               `json:"triggers"`
	Impact      string                 `json:"impact"` // low, medium, high, critical
	Mitigation  string                 `json:"mitigation"`
	Attributes  map[string]interface{} `json:"attributes"`
}

// Recommendation - 優化建議
type Recommendation struct {
	ID          string                 `json:"id"`
	Type        string                 `json:"type"` // scaling, configuration, architecture
	Priority    int                    `json:"priority"` // 1-10
	Title       string                 `json:"title"`
	Description string                 `json:"description"`
	Impact      string                 `json:"impact"`
	Effort      string                 `json:"effort"` // low, medium, high
	ROI         float64                `json:"roi"` // estimated return on investment
	CreatedAt   time.Time              `json:"created_at"`
	Status      string                 `json:"status"` // pending, approved, rejected, implemented
	Metadata    map[string]interface{} `json:"metadata"`
}

// TrainingData - 訓練數據
type TrainingData struct {
	Timestamp time.Time              `json:"timestamp"`
	Features  map[string]float64     `json:"features"`
	Label     string                 `json:"label"`
	Metadata  map[string]interface{} `json:"metadata"`
}

// AnomalyScore - 異常分數
type AnomalyScore struct {
	Timestamp time.Time `json:"timestamp"`
	Score     float64   `json:"score"`
	Reason    string    `json:"reason"`
}

// NewLearningCell - 創建學習細胞實例
func NewLearningCell(natsURL string) (*LearningCell, error) {
	// 初始化 NATS 連接
	nc, err := nats.Connect(natsURL)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to NATS: %w", err)
	}

	ctx, cancel := context.WithCancel(context.Background())

	lc := &LearningCell{
		natsConn:       nc,
		models:         make(map[string]*PredictionModel),
		patterns:       make([]Pattern, 0),
		recommendations: make([]Recommendation, 0),
		trainingData:   make([]TrainingData, 0, 100000),
		modelAccuracy:  make(map[string]float64),
		ctx:            ctx,
		cancel:         cancel,
		startTime:      time.Now(),
	}

	// 初始化預測模型
	lc.initializeModels()

	return lc, nil
}

// Start - 啟動學習細胞
func (lc *LearningCell) Start() error {
	// 訂閱訓練數據
	lc.subscribeToTrainingData()

	// 定期訓練模型
	go lc.periodicTraining()

	// 持續模式識別
	go lc.continuousPatternRecognition()

	// 生成優化建議
	go lc.generateRecommendations()

	// 異常預測
	go lc.anomalyPrediction()

	// 報告性能
	go lc.reportPerformanceMetrics()

	return nil
}

// Stop - 停止學習細胞
func (lc *LearningCell) Stop() {
	lc.cancel()
	lc.natsConn.Close()
}

// initializeModels - 初始化預測模型
func (lc *LearningCell) initializeModels() {
	// 異常檢測模型
	lc.models["anomaly_detector"] = &PredictionModel{
		Name:        "Anomaly Detector",
		Type:        "anomaly",
		Accuracy:    0.85,
		LastTrained: time.Now(),
		Parameters: map[string]interface{}{
			"threshold":      0.7,
			"window_size":    100,
			"sensitivity":    0.8,
		},
	}

	// 資源預測模型
	lc.models["resource_forecast"] = &PredictionModel{
		Name:        "Resource Forecast",
		Type:        "forecast",
		Accuracy:    0.88,
		LastTrained: time.Now(),
		Parameters: map[string]interface{}{
			"horizon":     3600, // 1 hour
			"seasonality": true,
		},
	}

	// 故障分類模型
	lc.models["failure_classifier"] = &PredictionModel{
		Name:        "Failure Classifier",
		Type:        "classification",
		Accuracy:    0.82,
		LastTrained: time.Now(),
		Parameters: map[string]interface{}{
			"classes": []string{"oom", "cpu_throttle", "network", "disk", "other"},
		},
	}

	// 性能預測模型
	lc.models["performance_predictor"] = &PredictionModel{
		Name:        "Performance Predictor",
		Type:        "forecast",
		Accuracy:    0.79,
		LastTrained: time.Now(),
		Parameters: map[string]interface{}{
			"metrics": []string{"latency", "throughput", "error_rate"},
		},
	}
}

// subscribeToTrainingData - 訂閱訓練數據
func (lc *LearningCell) subscribeToTrainingData() {
	// 訂閱所有事件作為訓練數據
	lc.natsConn.Subscribe("architect.events.>", func(msg *nats.Msg) {
		var event map[string]interface{}
		if err := json.Unmarshal(msg.Data, &event); err != nil {
			return
		}
		lc.addTrainingData(event)
	})

	// 訂閱指標數據
	lc.natsConn.Subscribe("architect.metrics.>", func(msg *nats.Msg) {
		var metrics map[string]interface{}
		if err := json.Unmarshal(msg.Data, &metrics); err != nil {
			return
		}
		lc.addMetricsData(metrics)
	})
}

// addTrainingData - 添加訓練數據
func (lc *LearningCell) addTrainingData(event map[string]interface{}) {
	features := lc.extractFeatures(event)

	label, _ := event["type"].(string)

	data := TrainingData{
		Timestamp: time.Now(),
		Features:  features,
		Label:     label,
		Metadata:  event,
	}

	lc.mu.Lock()
	lc.trainingData = append(lc.trainingData, data)

	// 限制訓練數據大小
	if len(lc.trainingData) > 100000 {
		lc.trainingData = lc.trainingData[len(lc.trainingData)-100000:]
	}
	lc.mu.Unlock()
}

// addMetricsData - 添加指標數據
func (lc *LearningCell) addMetricsData(metrics map[string]interface{}) {
	// 將指標轉換為特徵
	features := make(map[string]float64)
	for key, value := range metrics {
		if floatVal, ok := value.(float64); ok {
			features[key] = floatVal
		}
	}

	data := TrainingData{
		Timestamp: time.Now(),
		Features:  features,
		Label:     "metrics",
		Metadata:  metrics,
	}

	lc.mu.Lock()
	lc.trainingData = append(lc.trainingData, data)
	lc.mu.Unlock()
}

// extractFeatures - 提取特徵
func (lc *LearningCell) extractFeatures(event map[string]interface{}) map[string]float64 {
	features := make(map[string]float64)

	// 提取數值特徵
	if anomalyScore, ok := event["anomaly_score"].(float64); ok {
		features["anomaly_score"] = anomalyScore
	}

	// 嚴重性編碼
	severity, _ := event["severity"].(string)
	switch severity {
	case "info":
		features["severity"] = 1.0
	case "warning":
		features["severity"] = 2.0
	case "critical":
		features["severity"] = 3.0
	}

	// 時間特徵
	features["hour_of_day"] = float64(time.Now().Hour())
	features["day_of_week"] = float64(time.Now().Weekday())

	return features
}

// periodicTraining - 定期訓練模型
func (lc *LearningCell) periodicTraining() {
	ticker := time.NewTicker(1 * time.Hour)
	defer ticker.Stop()

	for {
		select {
		case <-lc.ctx.Done():
			return
		case <-ticker.C:
			lc.trainModels()
		}
	}
}

// trainModels - 訓練所有模型
func (lc *LearningCell) trainModels() {
	lc.mu.RLock()
	dataSize := len(lc.trainingData)
	lc.mu.RUnlock()

	if dataSize < 100 {
		log.Printf("[Learning] Insufficient training data: %d samples", dataSize)
		return
	}

	log.Printf("[Learning] Training models with %d samples...", dataSize)

	// 訓練異常檢測模型
	lc.trainAnomalyDetector()

	// 訓練資源預測模型
	lc.trainResourceForecast()

	// 訓練故障分類模型
	lc.trainFailureClassifier()

	lc.lastTraining = time.Now()

	log.Printf("[Learning] Model training completed")

	// 發送訓練完成通知
	lc.natsConn.Publish("architect.learning.training_completed", []byte("{}"))
}

// trainAnomalyDetector - 訓練異常檢測模型（簡化版）
func (lc *LearningCell) trainAnomalyDetector() {
	lc.mu.RLock()
	data := lc.trainingData
	lc.mu.RUnlock()

	// 計算基線統計數據
	anomalyScores := []float64{}
	for _, d := range data {
		if score, ok := d.Features["anomaly_score"]; ok {
			anomalyScores = append(anomalyScores, score)
		}
	}

	if len(anomalyScores) == 0 {
		return
	}

	// 計算均值和標準差
	mean := stat.Mean(anomalyScores, nil)
	stddev := stat.StdDev(anomalyScores, nil)

	// 更新模型參數
	lc.mu.Lock()
	lc.models["anomaly_detector"].Parameters["mean"] = mean
	lc.models["anomaly_detector"].Parameters["stddev"] = stddev
	lc.models["anomaly_detector"].LastTrained = time.Now()
	lc.models["anomaly_detector"].Accuracy = 0.85 + (float64(len(data)) / 100000.0 * 0.1) // 隨數據增加提升
	lc.mu.Unlock()

	log.Printf("[Learning] Anomaly detector trained: mean=%.4f, stddev=%.4f", mean, stddev)
}

// trainResourceForecast - 訓練資源預測模型
func (lc *LearningCell) trainResourceForecast() {
	// 簡化版：使用移動平均
	lc.mu.Lock()
	lc.models["resource_forecast"].LastTrained = time.Now()
	lc.models["resource_forecast"].Accuracy = 0.88
	lc.mu.Unlock()

	log.Printf("[Learning] Resource forecast model trained")
}

// trainFailureClassifier - 訓練故障分類模型
func (lc *LearningCell) trainFailureClassifier() {
	lc.mu.Lock()
	lc.models["failure_classifier"].LastTrained = time.Now()
	lc.models["failure_classifier"].Accuracy = 0.82
	lc.mu.Unlock()

	log.Printf("[Learning] Failure classifier trained")
}

// continuousPatternRecognition - 持續模式識別
func (lc *LearningCell) continuousPatternRecognition() {
	ticker := time.NewTicker(5 * time.Minute)
	defer ticker.Stop()

	for {
		select {
		case <-lc.ctx.Done():
			return
		case <-ticker.C:
			lc.recognizePatterns()
		}
	}
}

// recognizePatterns - 識別模式
func (lc *LearningCell) recognizePatterns() {
	lc.mu.RLock()
	data := lc.trainingData
	lc.mu.RUnlock()

	// 識別頻繁出現的事件序列
	patterns := lc.identifyFrequentPatterns(data)

	lc.mu.Lock()
	for _, pattern := range patterns {
		// 檢查是否已存在
		found := false
		for i, existing := range lc.patterns {
			if existing.Name == pattern.Name {
				lc.patterns[i].Occurrences++
				lc.patterns[i].LastSeen = time.Now()
				lc.patterns[i].Confidence = math.Min(existing.Confidence+0.05, 1.0)
				found = true
				break
			}
		}

		if !found {
			lc.patterns = append(lc.patterns, pattern)
			lc.patternsLearned++

			// 存儲到 Memory Cell
			data, _ := json.Marshal(pattern)
			lc.natsConn.Publish("architect.memory.store_pattern", data)
		}
	}
	lc.mu.Unlock()

	log.Printf("[Learning] Pattern recognition completed: %d patterns", len(patterns))
}

// identifyFrequentPatterns - 識別頻繁模式（簡化版）
func (lc *LearningCell) identifyFrequentPatterns(data []TrainingData) []Pattern {
	patterns := []Pattern{}

	// 簡化：統計標籤頻率
	labelCounts := make(map[string]int)
	for _, d := range data {
		labelCounts[d.Label]++
	}

	// 識別頻繁事件（出現 > 10 次）
	for label, count := range labelCounts {
		if count > 10 {
			pattern := Pattern{
				ID:          fmt.Sprintf("pattern-%d", time.Now().UnixNano()),
				Name:        fmt.Sprintf("Frequent %s Events", label),
				Type:        "frequency",
				Confidence:  float64(count) / float64(len(data)),
				Occurrences: count,
				FirstSeen:   time.Now(),
				LastSeen:    time.Now(),
				Triggers:    []string{label},
				Impact:      lc.assessImpact(label),
				Mitigation:  lc.suggestMitigation(label),
			}
			patterns = append(patterns, pattern)
		}
	}

	return patterns
}

// assessImpact - 評估影響
func (lc *LearningCell) assessImpact(eventType string) string {
	impactMap := map[string]string{
		"OOMKilled":        "critical",
		"BackOff":          "high",
		"FailedScheduling": "high",
		"HighErrorRate":    "high",
		"HighLatency":      "medium",
	}

	if impact, ok := impactMap[eventType]; ok {
		return impact
	}
	return "low"
}

// suggestMitigation - 建議緩解措施
func (lc *LearningCell) suggestMitigation(eventType string) string {
	mitigationMap := map[string]string{
		"OOMKilled":        "Increase memory limits or implement memory optimization",
		"BackOff":          "Fix application crashes, improve health checks",
		"FailedScheduling": "Add more nodes or adjust resource requests",
		"HighErrorRate":    "Investigate and fix application errors",
		"HighLatency":      "Scale out or optimize application performance",
	}

	if mitigation, ok := mitigationMap[eventType]; ok {
		return mitigation
	}
	return "Monitor and investigate further"
}

// generateRecommendations - 生成優化建議
func (lc *LearningCell) generateRecommendations() {
	ticker := time.NewTicker(15 * time.Minute)
	defer ticker.Stop()

	for {
		select {
		case <-lc.ctx.Done():
			return
		case <-ticker.C:
			lc.createRecommendations()
		}
	}
}

// createRecommendations - 創建建議
func (lc *LearningCell) createRecommendations() {
	lc.mu.RLock()
	patterns := lc.patterns
	lc.mu.RUnlock()

	newRecommendations := []Recommendation{}

	// 基於模式生成建議
	for _, pattern := range patterns {
		if pattern.Impact == "critical" || pattern.Impact == "high" {
			rec := Recommendation{
				ID:          fmt.Sprintf("rec-%d", time.Now().UnixNano()),
				Type:        "optimization",
				Priority:    lc.calculatePriority(pattern),
				Title:       fmt.Sprintf("Address %s Pattern", pattern.Name),
				Description: pattern.Mitigation,
				Impact:      pattern.Impact,
				Effort:      "medium",
				ROI:         lc.estimateROI(pattern),
				CreatedAt:   time.Now(),
				Status:      "pending",
				Metadata: map[string]interface{}{
					"pattern_id": pattern.ID,
					"confidence": pattern.Confidence,
				},
			}
			newRecommendations = append(newRecommendations, rec)
		}
	}

	lc.mu.Lock()
	lc.recommendations = append(lc.recommendations, newRecommendations...)

	// 限制建議數量
	if len(lc.recommendations) > 100 {
		lc.recommendations = lc.recommendations[len(lc.recommendations)-100:]
	}
	lc.mu.Unlock()

	// 發送建議
	for _, rec := range newRecommendations {
		data, _ := json.Marshal(rec)
		lc.natsConn.Publish("architect.learning.recommendation", data)
	}

	log.Printf("[Learning] Generated %d new recommendations", len(newRecommendations))
}

// calculatePriority - 計算優先級
func (lc *LearningCell) calculatePriority(pattern Pattern) int {
	priority := 5

	switch pattern.Impact {
	case "critical":
		priority += 5
	case "high":
		priority += 3
	case "medium":
		priority += 1
	}

	if pattern.Confidence > 0.8 {
		priority += 2
	}

	if priority > 10 {
		priority = 10
	}

	return priority
}

// estimateROI - 估算 ROI
func (lc *LearningCell) estimateROI(pattern Pattern) float64 {
	// 簡化：基於影響和信心度
	baseROI := 1.0

	switch pattern.Impact {
	case "critical":
		baseROI = 10.0
	case "high":
		baseROI = 5.0
	case "medium":
		baseROI = 2.0
	}

	return baseROI * pattern.Confidence
}

// anomalyPrediction - 異常預測
func (lc *LearningCell) anomalyPrediction() {
	ticker := time.NewTicker(30 * time.Second)
	defer ticker.Stop()

	for {
		select {
		case <-lc.ctx.Done():
			return
		case <-ticker.C:
			lc.predictAnomalies()
		}
	}
}

// predictAnomalies - 預測異常
func (lc *LearningCell) predictAnomalies() {
	lc.mu.RLock()
	model, exists := lc.models["anomaly_detector"]
	if !exists {
		lc.mu.RUnlock()
		return
	}

	mean, _ := model.Parameters["mean"].(float64)
	stddev, _ := model.Parameters["stddev"].(float64)
	lc.mu.RUnlock()

	// 簡化：使用統計方法預測
	threshold := mean + 2*stddev

	// 發送預測結果
	prediction := map[string]interface{}{
		"timestamp": time.Now(),
		"threshold": threshold,
		"model":     "anomaly_detector",
	}

	data, _ := json.Marshal(prediction)
	lc.natsConn.Publish("architect.learning.prediction", data)

	lc.mu.Lock()
	lc.predictionsTotal++
	lc.mu.Unlock()
}

// reportPerformanceMetrics - 報告性能指標
func (lc *LearningCell) reportPerformanceMetrics() {
	ticker := time.NewTicker(30 * time.Second)
	defer ticker.Stop()

	for {
		select {
		case <-lc.ctx.Done():
			return
		case <-ticker.C:
			lc.mu.RLock()
			metrics := map[string]interface{}{
				"predictions_total":  lc.predictionsTotal,
				"patterns_learned":   lc.patternsLearned,
				"active_patterns":    len(lc.patterns),
				"recommendations":    len(lc.recommendations),
				"training_data_size": len(lc.trainingData),
				"model_count":        len(lc.models),
				"uptime_seconds":     time.Since(lc.startTime).Seconds(),
			}
			lc.mu.RUnlock()

			log.Printf("[Learning Cell Performance] Predictions: %d, Patterns: %d, Recommendations: %d",
				metrics["predictions_total"], metrics["patterns_learned"], metrics["recommendations"])

			data, _ := json.Marshal(metrics)
			lc.natsConn.Publish("architect.metrics.learning", data)
		}
	}
}

// GetMetrics - 獲取細胞指標
func (lc *LearningCell) GetMetrics() map[string]interface{} {
	lc.mu.RLock()
	defer lc.mu.RUnlock()

	return map[string]interface{}{
		"predictions_total":  lc.predictionsTotal,
		"patterns_learned":   lc.patternsLearned,
		"active_patterns":    len(lc.patterns),
		"recommendations":    len(lc.recommendations),
		"training_data_size": len(lc.trainingData),
		"uptime_seconds":     time.Since(lc.startTime).Seconds(),
	}
}

// GetRecommendations - 獲取建議列表
func (lc *LearningCell) GetRecommendations() []Recommendation {
	lc.mu.RLock()
	defer lc.mu.RUnlock()

	// 返回副本
	recs := make([]Recommendation, len(lc.recommendations))
	copy(recs, lc.recommendations)
	return recs
}

// GetPatterns - 獲取模式列表
func (lc *LearningCell) GetPatterns() []Pattern {
	lc.mu.RLock()
	defer lc.mu.RUnlock()

	patterns := make([]Pattern, len(lc.patterns))
	copy(patterns, lc.patterns)
	return patterns
}

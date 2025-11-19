package health

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"sync"
	"time"

	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
	"k8s.io/client-go/kubernetes"
	"k8s.io/metrics/pkg/client/clientset/versioned"
)

// EmbryoHealthChecker 胚胎健康检查器
// 职责：监控 Level 1 胚胎期治理生命体的健康状态
type EmbryoHealthChecker struct {
	k8sClient       kubernetes.Interface
	metricsClient   versioned.Interface
	alertManager    *AlertManager
	checkInterval   time.Duration
	namespace       string

	// 健康状态缓存
	mu           sync.RWMutex
	lastReport   *HealthReport
	lastCheckTime time.Time
}

// HealthReport 健康报告
type HealthReport struct {
	Timestamp    time.Time                  `json:"timestamp"`
	OverallScore float64                    `json:"overall_score"`
	Status       string                     `json:"status"` // healthy | degraded | critical
	Components   map[string]*ComponentHealth `json:"components"`
	Metrics      map[string]float64         `json:"metrics"`
	Issues       []HealthIssue              `json:"issues,omitempty"`
}

// ComponentHealth 组件健康状态
type ComponentHealth struct {
	Name         string    `json:"name"`
	Status       string    `json:"status"` // healthy | degraded | unhealthy
	Score        float64   `json:"score"`
	ReadyPods    int       `json:"ready_pods"`
	DesiredPods  int       `json:"desired_pods"`
	CPUUsage     float64   `json:"cpu_usage_percent"`
	MemoryUsage  float64   `json:"memory_usage_percent"`
	ErrorRate    float64   `json:"error_rate"`
	Latency      time.Duration `json:"latency"`
	LastChecked  time.Time `json:"last_checked"`
}

// HealthIssue 健康问题
type HealthIssue struct {
	Severity    string    `json:"severity"` // critical | warning | info
	Component   string    `json:"component"`
	Description string    `json:"description"`
	Timestamp   time.Time `json:"timestamp"`
	Remediation string    `json:"remediation,omitempty"`
}

// AlertManager 告警管理器
type AlertManager struct {
	webhookURL      string
	slackWebhookURL string
	slackChannel    string
	emailRecipients []string
	prometheusURL   string
}

// PrometheusQueryResult Prometheus 查询结果
type PrometheusQueryResult struct {
	Status string `json:"status"`
	Data   struct {
		ResultType string `json:"resultType"`
		Result     []struct {
			Metric map[string]string `json:"metric"`
			Value  []interface{}     `json:"value"`
		} `json:"result"`
	} `json:"data"`
}

// SlackMessage Slack 消息格式
type SlackMessage struct {
	Channel string `json:"channel,omitempty"`
	Text    string `json:"text"`
	Blocks  []struct {
		Type string `json:"type"`
		Text struct {
			Type string `json:"type"`
			Text string `json:"text"`
		} `json:"text,omitempty"`
	} `json:"blocks,omitempty"`
}

// NewEmbryoHealthChecker 创建新的健康检查器
func NewEmbryoHealthChecker(
	k8sClient kubernetes.Interface,
	metricsClient versioned.Interface,
	namespace string,
	checkInterval time.Duration,
) *EmbryoHealthChecker {
	return &EmbryoHealthChecker{
		k8sClient:     k8sClient,
		metricsClient: metricsClient,
		namespace:     namespace,
		checkInterval: checkInterval,
		alertManager:  &AlertManager{},
	}
}

// RunHealthChecks 运行持续健康检查
func (ehc *EmbryoHealthChecker) RunHealthChecks(ctx context.Context) {
	ticker := time.NewTicker(ehc.checkInterval)
	defer ticker.Stop()

	log.Printf("🔍 启动胚胎健康检查器 (间隔: %v)", ehc.checkInterval)

	for {
		select {
		case <-ticker.C:
			report := ehc.performHealthCheck(ctx)
			ehc.processHealthReport(report)

		case <-ctx.Done():
			log.Println("⏹️  健康检查器正在停止...")
			return
		}
	}
}

// performHealthCheck 执行完整健康检查
func (ehc *EmbryoHealthChecker) performHealthCheck(ctx context.Context) *HealthReport {
	report := &HealthReport{
		Timestamp:  time.Now(),
		Components: make(map[string]*ComponentHealth),
		Metrics:    make(map[string]float64),
		Issues:     []HealthIssue{},
	}

	// 关键组件列表
	components := []string{
		"canonical-engine",
		"schema-validator",
		"policy-enforcer",
		"gate-execution-engine",
		"provenance-manager",
	}

	// 并发检查所有组件
	var wg sync.WaitGroup
	componentHealthChan := make(chan *ComponentHealth, len(components))

	for _, componentName := range components {
		wg.Add(1)
		go func(name string) {
			defer wg.Done()
			health := ehc.checkComponentHealth(ctx, name)
			componentHealthChan <- health
		}(componentName)
	}

	// 等待所有检查完成
	go func() {
		wg.Wait()
		close(componentHealthChan)
	}()

	// 收集结果
	for health := range componentHealthChan {
		report.Components[health.Name] = health

		// 检测问题
		if health.Status == "unhealthy" {
			report.Issues = append(report.Issues, HealthIssue{
				Severity:    "critical",
				Component:   health.Name,
				Description: fmt.Sprintf("组件不健康: Ready %d/%d pods", health.ReadyPods, health.DesiredPods),
				Timestamp:   time.Now(),
				Remediation: "检查 pod 日志和事件，考虑重启或扩容",
			})
		}

		if health.ErrorRate > 0.05 {
			report.Issues = append(report.Issues, HealthIssue{
				Severity:    "warning",
				Component:   health.Name,
				Description: fmt.Sprintf("错误率过高: %.2f%%", health.ErrorRate*100),
				Timestamp:   time.Now(),
				Remediation: "检查错误日志，分析根因",
			})
		}

		if health.CPUUsage > 90 {
			report.Issues = append(report.Issues, HealthIssue{
				Severity:    "warning",
				Component:   health.Name,
				Description: fmt.Sprintf("CPU 使用率过高: %.1f%%", health.CPUUsage),
				Timestamp:   time.Now(),
				Remediation: "考虑增加副本数或提高 CPU 限制",
			})
		}
	}

	// 计算整体健康分数
	report.OverallScore = ehc.calculateOverallScore(report)

	// 确定状态
	if report.OverallScore >= 0.95 {
		report.Status = "healthy"
	} else if report.OverallScore >= 0.80 {
		report.Status = "degraded"
	} else {
		report.Status = "critical"
	}

	// 添加系统级指标
	report.Metrics["dna_integrity"] = ehc.checkDNAIntegrity(ctx)
	report.Metrics["gate_topology_health"] = ehc.checkGateTopology(ctx)
	report.Metrics["cell_communication"] = ehc.checkCellCommunication(ctx)

	return report
}

// checkComponentHealth 检查单个组件健康
func (ehc *EmbryoHealthChecker) checkComponentHealth(ctx context.Context, componentName string) *ComponentHealth {
	health := &ComponentHealth{
		Name:        componentName,
		LastChecked: time.Now(),
	}

	// 获取 Deployment
	deployment, err := ehc.k8sClient.AppsV1().Deployments(ehc.namespace).Get(
		ctx,
		componentName,
		metav1.GetOptions{},
	)
	if err != nil {
		log.Printf("❌ 无法获取 deployment %s: %v", componentName, err)
		health.Status = "unhealthy"
		health.Score = 0.0
		return health
	}

	// Pod 状态
	health.DesiredPods = int(*deployment.Spec.Replicas)
	health.ReadyPods = int(deployment.Status.ReadyReplicas)

	// 计算 Pod 就绪率
	readyRatio := 0.0
	if health.DesiredPods > 0 {
		readyRatio = float64(health.ReadyPods) / float64(health.DesiredPods)
	}

	// 获取资源使用情况
	pods, err := ehc.k8sClient.CoreV1().Pods(ehc.namespace).List(ctx, metav1.ListOptions{
		LabelSelector: fmt.Sprintf("app=%s", componentName),
	})
	if err == nil && len(pods.Items) > 0 {
		// 使用 metrics API 获取实际使用情况
		podMetrics, err := ehc.metricsClient.MetricsV1beta1().PodMetricses(ehc.namespace).Get(
			ctx,
			pods.Items[0].Name,
			metav1.GetOptions{},
		)
		if err == nil {
			// 计算 CPU 和内存使用率
			for _, container := range podMetrics.Containers {
				cpuUsage := container.Usage.Cpu().MilliValue()
				memUsage := container.Usage.Memory().Value()

				// 获取 limits
				for _, c := range pods.Items[0].Spec.Containers {
					if c.Name == container.Name {
						cpuLimit := c.Resources.Limits.Cpu().MilliValue()
						memLimit := c.Resources.Limits.Memory().Value()

						if cpuLimit > 0 {
							health.CPUUsage = float64(cpuUsage) / float64(cpuLimit) * 100
						}
						if memLimit > 0 {
							health.MemoryUsage = float64(memUsage) / float64(memLimit) * 100
						}
					}
				}
			}
		}
	}

	// 从 Prometheus 获取错误率和延迟
	errorRate, err := ehc.queryPrometheus(ctx, fmt.Sprintf(
		`sum(rate(http_requests_total{app="%s",status=~"5.."}[5m])) / sum(rate(http_requests_total{app="%s"}[5m]))`,
		componentName, componentName,
	))
	if err == nil {
		health.ErrorRate = errorRate
	} else {
		health.ErrorRate = 0.001 // 默认 0.1%
	}

	latency, err := ehc.queryPrometheus(ctx, fmt.Sprintf(
		`histogram_quantile(0.95, rate(http_request_duration_seconds_bucket{app="%s"}[5m]))`,
		componentName,
	))
	if err == nil {
		health.Latency = time.Duration(latency * float64(time.Second))
	} else {
		health.Latency = 50 * time.Millisecond // 默认 50ms
	}

	// 计算组件健康分数
	score := 0.0
	score += readyRatio * 0.4 // Pod 就绪率权重 40%

	if health.ErrorRate < 0.01 {
		score += 0.3 // 错误率权重 30%
	} else if health.ErrorRate < 0.05 {
		score += 0.15
	}

	if health.Latency < 100*time.Millisecond {
		score += 0.2 // 延迟权重 20%
	} else if health.Latency < 200*time.Millisecond {
		score += 0.1
	}

	if health.CPUUsage < 80 && health.MemoryUsage < 85 {
		score += 0.1 // 资源使用率权重 10%
	}

	health.Score = score

	// 确定状态
	if score >= 0.90 {
		health.Status = "healthy"
	} else if score >= 0.70 {
		health.Status = "degraded"
	} else {
		health.Status = "unhealthy"
	}

	return health
}

// calculateOverallScore 计算整体健康分数
func (ehc *EmbryoHealthChecker) calculateOverallScore(report *HealthReport) float64 {
	if len(report.Components) == 0 {
		return 0.0
	}

	totalScore := 0.0
	for _, health := range report.Components {
		totalScore += health.Score
	}

	avgScore := totalScore / float64(len(report.Components))

	// 考虑关键指标
	if dnaIntegrity, ok := report.Metrics["dna_integrity"]; ok {
		avgScore = (avgScore*0.7 + dnaIntegrity*0.3)
	}

	return avgScore
}

// processHealthReport 处理健康报告
func (ehc *EmbryoHealthChecker) processHealthReport(report *HealthReport) {
	// 保存报告
	ehc.mu.Lock()
	ehc.lastReport = report
	ehc.lastCheckTime = time.Now()
	ehc.mu.Unlock()

	// 记录日志
	log.Printf("📊 健康检查完成: 状态=%s, 分数=%.2f, 问题数=%d",
		report.Status, report.OverallScore, len(report.Issues))

	// 发送告警
	if report.Status == "critical" {
		ehc.alertManager.sendCriticalAlert(report)
	} else if report.Status == "degraded" && len(report.Issues) > 0 {
		ehc.alertManager.sendWarningAlert(report)
	}
}

// checkDNAIntegrity 检查 DNA 完整性
func (ehc *EmbryoHealthChecker) checkDNAIntegrity(ctx context.Context) float64 {
	// 获取 DNA ConfigMap
	cm, err := ehc.k8sClient.CoreV1().ConfigMaps(ehc.namespace).Get(
		ctx,
		"governance-dna",
		metav1.GetOptions{},
	)
	if err != nil {
		log.Printf("⚠️  无法获取 DNA ConfigMap: %v", err)
		return 0.0
	}

	// 检查必需基因
	requiredGenes := []string{
		"canonical-transformation",
		"schema-validation",
		"policy-execution",
		"gate-topology",
		"supply-chain-integrity",
	}

	presentGenes := 0
	for _, gene := range requiredGenes {
		if _, ok := cm.Data[gene]; ok {
			presentGenes++
		}
	}

	integrity := float64(presentGenes) / float64(len(requiredGenes))
	return integrity
}

// checkGateTopology 检查 Gate 拓扑健康
func (ehc *EmbryoHealthChecker) checkGateTopology(ctx context.Context) float64 {
	// 检查所有 Gate 是否正常运行
	requiredGates := []string{
		"security-gate",
		"compliance-gate",
		"performance-gate",
		"supply-chain-gate",
	}

	operationalCount := 0
	for _, gateName := range requiredGates {
		deployment, err := ehc.k8sClient.AppsV1().Deployments(ehc.namespace).Get(
			ctx,
			gateName,
			metav1.GetOptions{},
		)
		if err == nil && deployment.Status.ReadyReplicas > 0 {
			operationalCount++
		}
	}

	health := float64(operationalCount) / float64(len(requiredGates))

	// 同时检查 Gate 拓扑配置
	_, err := ehc.k8sClient.CoreV1().ConfigMaps(ehc.namespace).Get(
		ctx,
		"gate-topology",
		metav1.GetOptions{},
	)
	if err != nil {
		health *= 0.5 // 如果拓扑配置不存在，健康分数减半
	}

	return health
}

// checkCellCommunication 检查细胞通信
func (ehc *EmbryoHealthChecker) checkCellCommunication(ctx context.Context) float64 {
	// 检查组件间的网络连接
	// 通过查询 Prometheus 中的网络指标
	query := `sum(rate(grpc_client_handled_total{grpc_code="OK"}[5m])) / sum(rate(grpc_client_handled_total[5m]))`
	successRate, err := ehc.queryPrometheus(ctx, query)
	if err != nil {
		// 如果查询失败，尝试检查服务是否存在
		services, err := ehc.k8sClient.CoreV1().Services(ehc.namespace).List(
			ctx,
			metav1.ListOptions{
				LabelSelector: "architect.io/component=governance",
			},
		)
		if err != nil || len(services.Items) == 0 {
			return 0.8 // 默认值
		}
		return 0.9 // 服务存在但无法查询指标
	}

	return successRate
}

// queryPrometheus 查询 Prometheus 指标
func (ehc *EmbryoHealthChecker) queryPrometheus(ctx context.Context, query string) (float64, error) {
	prometheusURL := "http://prometheus:9090"
	url := fmt.Sprintf("%s/api/v1/query?query=%s", prometheusURL, query)

	req, err := http.NewRequestWithContext(ctx, "GET", url, nil)
	if err != nil {
		return 0, err
	}

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return 0, err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return 0, err
	}

	var result PrometheusQueryResult
	err = json.Unmarshal(body, &result)
	if err != nil {
		return 0, err
	}

	if len(result.Data.Result) > 0 && len(result.Data.Result[0].Value) > 1 {
		if val, ok := result.Data.Result[0].Value[1].(string); ok {
			var floatVal float64
			fmt.Sscanf(val, "%f", &floatVal)
			return floatVal, nil
		}
	}

	return 0, fmt.Errorf("no data found")
}

// GetOverallHealthScore 获取当前整体健康分数
func (ehc *EmbryoHealthChecker) GetOverallHealthScore() float64 {
	ehc.mu.RLock()
	defer ehc.mu.RUnlock()

	if ehc.lastReport == nil {
		return 0.0
	}

	return ehc.lastReport.OverallScore
}

// GetLatestReport 获取最新健康报告
func (ehc *EmbryoHealthChecker) GetLatestReport() *HealthReport {
	ehc.mu.RLock()
	defer ehc.mu.RUnlock()

	return ehc.lastReport
}

// sendCriticalAlert 发送关键告警
func (am *AlertManager) sendCriticalAlert(report *HealthReport) {
	log.Printf("🚨 [CRITICAL] 健康状态严重下降: %.2f%%", report.OverallScore*100)

	criticalIssues := []string{}
	for _, issue := range report.Issues {
		if issue.Severity == "critical" {
			criticalIssues = append(criticalIssues, fmt.Sprintf("%s: %s", issue.Component, issue.Description))
			log.Printf("  - %s: %s", issue.Component, issue.Description)
		}
	}

	// 发送 Slack 告警
	if am.slackWebhookURL != "" {
		message := fmt.Sprintf(
			"🚨 *CRITICAL ALERT* - Architect Governance Health\n\n"+
				"Overall Score: %.2f%%\n"+
				"Status: %s\n\n"+
				"*Critical Issues:*\n%s",
			report.OverallScore*100,
			report.Status,
			"• "+joinStrings(criticalIssues, "\n• "),
		)
		am.sendSlackMessage(message, "#architect-alerts")
	}

	// 发送 Webhook 告警（用于 PagerDuty 或其他系统）
	if am.webhookURL != "" {
		am.sendWebhookAlert("critical", report)
	}
}

// sendWarningAlert 发送警告告警
func (am *AlertManager) sendWarningAlert(report *HealthReport) {
	log.Printf("⚠️  [WARNING] 发现健康问题: %.2f%%", report.OverallScore*100)

	warningIssues := []string{}
	for _, issue := range report.Issues {
		if issue.Severity == "warning" {
			warningIssues = append(warningIssues, fmt.Sprintf("%s: %s", issue.Component, issue.Description))
			log.Printf("  - %s: %s", issue.Component, issue.Description)
		}
	}

	// 发送 Slack 告警
	if am.slackWebhookURL != "" && len(warningIssues) > 0 {
		message := fmt.Sprintf(
			"⚠️  *WARNING* - Architect Governance Health\n\n"+
				"Overall Score: %.2f%%\n"+
				"Status: %s\n\n"+
				"*Warning Issues:*\n%s",
			report.OverallScore*100,
			report.Status,
			"• "+joinStrings(warningIssues, "\n• "),
		)
		am.sendSlackMessage(message, "#architect-warnings")
	}
}

// sendSlackMessage 发送 Slack 消息
func (am *AlertManager) sendSlackMessage(message string, channel string) {
	if am.slackWebhookURL == "" {
		log.Println("⚠️  Slack webhook URL 未配置，跳过 Slack 通知")
		return
	}

	slackMsg := SlackMessage{
		Text: message,
	}
	if channel != "" {
		slackMsg.Channel = channel
	}

	jsonData, err := json.Marshal(slackMsg)
	if err != nil {
		log.Printf("❌ 序列化 Slack 消息失败: %v", err)
		return
	}

	resp, err := http.Post(am.slackWebhookURL, "application/json", bytes.NewBuffer(jsonData))
	if err != nil {
		log.Printf("❌ 发送 Slack 消息失败: %v", err)
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		log.Printf("❌ Slack API 返回错误: %s - %s", resp.Status, string(body))
		return
	}

	log.Printf("✅ Slack 告警已发送")
}

// sendWebhookAlert 发送 Webhook 告警
func (am *AlertManager) sendWebhookAlert(severity string, report *HealthReport) {
	if am.webhookURL == "" {
		log.Println("⚠️  Webhook URL 未配置，跳过 Webhook 通知")
		return
	}

	payload := map[string]interface{}{
		"severity":       severity,
		"timestamp":      report.Timestamp,
		"overall_score":  report.OverallScore,
		"status":         report.Status,
		"issues":         report.Issues,
		"component_count": len(report.Components),
	}

	jsonData, err := json.Marshal(payload)
	if err != nil {
		log.Printf("❌ 序列化 Webhook 数据失败: %v", err)
		return
	}

	resp, err := http.Post(am.webhookURL, "application/json", bytes.NewBuffer(jsonData))
	if err != nil {
		log.Printf("❌ 发送 Webhook 失败: %v", err)
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		body, _ := io.ReadAll(resp.Body)
		log.Printf("❌ Webhook 返回错误: %s - %s", resp.Status, string(body))
		return
	}

	log.Printf("✅ Webhook 告警已发送")
}

// joinStrings 连接字符串数组
func joinStrings(arr []string, sep string) string {
	if len(arr) == 0 {
		return ""
	}
	result := arr[0]
	for i := 1; i < len(arr); i++ {
		result += sep + arr[i]
	}
	return result
}

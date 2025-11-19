package tuner

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"time"

	appsv1 "k8s.io/api/apps/v1"
	autoscalingv2 "k8s.io/api/autoscaling/v2"
	corev1 "k8s.io/api/core/v1"
	"k8s.io/apimachinery/pkg/api/resource"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
	"k8s.io/client-go/kubernetes"
)

// PerformanceTuner 性能调优引擎
// 职责：根据实时指标自动调整资源配置，优化性能
type PerformanceTuner struct {
	k8sClient         kubernetes.Interface
	metricsCollector  *MetricsCollector
	resourceManager   *ResourceManager
	configManager     *ConfigManager
	tuningRules       []TuningRule
	tuningInterval    time.Duration
	namespace         string
}

// MetricsCollector 指标收集器
type MetricsCollector struct {
	prometheusURL   string
	slackWebhookURL string
	k8sClient       kubernetes.Interface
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
}

// ResourceManager 资源管理器
type ResourceManager struct {
	k8sClient kubernetes.Interface
	namespace string
}

// ConfigManager 配置管理器
type ConfigManager struct {
	k8sClient kubernetes.Interface
	namespace string
}

// TuningRule 调优规则
type TuningRule struct {
	Name        string
	Description string
	Condition   func(metrics *SystemMetrics) bool
	Action      func(ctx context.Context, pt *PerformanceTuner, metrics *SystemMetrics) error
	Cooldown    time.Duration
	LastApplied time.Time
	Priority    int
}

// SystemMetrics 系统指标
type SystemMetrics struct {
	Timestamp time.Time

	// 资源使用率
	CPUUsagePercent    float64
	MemoryUsagePercent float64
	StorageUsagePercent float64

	// 性能指标
	RequestRate         float64 // requests/sec
	ErrorRate           float64 // 0.0-1.0
	P50Latency          time.Duration
	P95Latency          time.Duration
	P99Latency          time.Duration

	// Gate 指标
	GateExecutionP99    time.Duration
	GateSuccessRate     float64
	GateThroughput      float64

	// 队列指标
	QueueDepth          int
	QueueLatency        time.Duration

	// Pod 指标
	TotalPods           int
	ReadyPods           int
	PendingPods         int
	FailedPods          int

	// 组件特定指标
	ComponentMetrics    map[string]*ComponentMetrics
}

// ComponentMetrics 组件指标
type ComponentMetrics struct {
	Name               string
	Replicas           int
	CPUUsage           float64
	MemoryUsage        float64
	RequestRate        float64
	ErrorRate          float64
	AverageLatency     time.Duration
}

// NewPerformanceTuner 创建新的性能调优引擎
func NewPerformanceTuner(
	k8sClient kubernetes.Interface,
	namespace string,
	tuningInterval time.Duration,
) *PerformanceTuner {
	pt := &PerformanceTuner{
		k8sClient:      k8sClient,
		namespace:      namespace,
		tuningInterval: tuningInterval,
		metricsCollector: &MetricsCollector{
			prometheusURL: "http://prometheus:9090",
		},
		resourceManager: &ResourceManager{
			k8sClient: k8sClient,
			namespace: namespace,
		},
		configManager: &ConfigManager{
			k8sClient: k8sClient,
			namespace: namespace,
		},
	}

	// 初始化调优规则
	pt.initializeTuningRules()

	return pt
}

// initializeTuningRules 初始化调优规则
func (pt *PerformanceTuner) initializeTuningRules() {
	pt.tuningRules = []TuningRule{
		// 规则 1: CPU 使用率过高，增加副本数
		{
			Name:        "scale-up-on-high-cpu",
			Description: "CPU 使用率超过 80% 时增加副本数",
			Priority:    1,
			Cooldown:    5 * time.Minute,
			Condition: func(metrics *SystemMetrics) bool {
				return metrics.CPUUsagePercent > 80
			},
			Action: func(ctx context.Context, pt *PerformanceTuner, metrics *SystemMetrics) error {
				return pt.scaleUpComponents(ctx, metrics)
			},
		},

		// 规则 2: 内存使用率过高，增加副本数或提高限制
		{
			Name:        "scale-up-on-high-memory",
			Description: "内存使用率超过 85% 时调整资源",
			Priority:    1,
			Cooldown:    5 * time.Minute,
			Condition: func(metrics *SystemMetrics) bool {
				return metrics.MemoryUsagePercent > 85
			},
			Action: func(ctx context.Context, pt *PerformanceTuner, metrics *SystemMetrics) error {
				return pt.adjustMemoryLimits(ctx, metrics)
			},
		},

		// 规则 3: 错误率过高，记录并告警
		{
			Name:        "alert-on-high-error-rate",
			Description: "错误率超过 5% 时记录并告警",
			Priority:    2,
			Cooldown:    10 * time.Minute,
			Condition: func(metrics *SystemMetrics) bool {
				return metrics.ErrorRate > 0.05
			},
			Action: func(ctx context.Context, pt *PerformanceTuner, metrics *SystemMetrics) error {
				log.Printf("🚨 错误率过高: %.2f%% - 需要人工介入", metrics.ErrorRate*100)

				// 发送告警到 Slack
				if pt.metricsCollector.slackWebhookURL != "" {
					message := fmt.Sprintf(
						"🚨 *HIGH ERROR RATE ALERT* - Architect Performance\n\n"+
							"Error Rate: %.2f%%\n"+
							"Request Rate: %.0f req/s\n"+
							"P99 Latency: %v\n\n"+
							"*Action Required:* Please investigate immediately",
						metrics.ErrorRate*100,
						metrics.RequestRate,
						metrics.P99Latency,
					)
					pt.metricsCollector.sendSlackAlert(message, "#architect-critical")
				}

				return nil
			},
		},

		// 规则 4: 延迟过高，增加并发处理能力
		{
			Name:        "optimize-latency",
			Description: "P99 延迟超过 100ms 时优化并发处理",
			Priority:    2,
			Cooldown:    10 * time.Minute,
			Condition: func(metrics *SystemMetrics) bool {
				return metrics.P99Latency > 100*time.Millisecond
			},
			Action: func(ctx context.Context, pt *PerformanceTuner, metrics *SystemMetrics) error {
				return pt.optimizeConcurrency(ctx, metrics)
			},
		},

		// 规则 5: 资源使用率过低，缩减副本数以节省成本
		{
			Name:        "scale-down-on-low-usage",
			Description: "CPU 和内存使用率都低于 30% 且持续 15 分钟时缩减副本",
			Priority:    3,
			Cooldown:    15 * time.Minute,
			Condition: func(metrics *SystemMetrics) bool {
				return metrics.CPUUsagePercent < 30 && metrics.MemoryUsagePercent < 30
			},
			Action: func(ctx context.Context, pt *PerformanceTuner, metrics *SystemMetrics) error {
				return pt.scaleDownComponents(ctx, metrics)
			},
		},

		// 规则 6: Gate 执行延迟过高，调整 Gate 配置
		{
			Name:        "optimize-gate-execution",
			Description: "Gate P99 执行时间超过 100ms 时优化 Gate 配置",
			Priority:    2,
			Cooldown:    10 * time.Minute,
			Condition: func(metrics *SystemMetrics) bool {
				return metrics.GateExecutionP99 > 100*time.Millisecond
			},
			Action: func(ctx context.Context, pt *PerformanceTuner, metrics *SystemMetrics) error {
				return pt.optimizeGateExecution(ctx, metrics)
			},
		},

		// 规则 7: 队列深度过大，增加消费者
		{
			Name:        "scale-consumers-on-queue-depth",
			Description: "队列深度超过 1000 时增加消费者数量",
			Priority:    1,
			Cooldown:    5 * time.Minute,
			Condition: func(metrics *SystemMetrics) bool {
				return metrics.QueueDepth > 1000
			},
			Action: func(ctx context.Context, pt *PerformanceTuner, metrics *SystemMetrics) error {
				return pt.scaleUpConsumers(ctx, metrics)
			},
		},
	}
}

// AutoTune 执行自动调优
func (pt *PerformanceTuner) AutoTune(ctx context.Context) {
	ticker := time.NewTicker(pt.tuningInterval)
	defer ticker.Stop()

	log.Printf("⚙️  启动性能调优引擎 (间隔: %v)", pt.tuningInterval)

	for {
		select {
		case <-ticker.C:
			// 收集当前指标
			metrics := pt.metricsCollector.GetCurrentMetrics()

			log.Printf("📊 收集指标: CPU=%.1f%%, Mem=%.1f%%, P99=%.0fms, ErrorRate=%.2f%%",
				metrics.CPUUsagePercent,
				metrics.MemoryUsagePercent,
				float64(metrics.P99Latency.Milliseconds()),
				metrics.ErrorRate*100)

			// 应用调优规则
			for _, rule := range pt.tuningRules {
				// 检查冷却时间
				if time.Since(rule.LastApplied) < rule.Cooldown {
					continue
				}

				// 检查条件
				if rule.ShouldApply(metrics) {
					log.Printf("🔧 应用调优规则: %s", rule.Name)

					err := pt.applyTuning(ctx, rule, metrics)
					if err != nil {
						log.Printf("❌ 应用调优规则失败 %s: %v", rule.Name, err)
					} else {
						rule.LastApplied = time.Now()
						log.Printf("✅ 调优规则应用成功: %s", rule.Name)
					}
				}
			}

		case <-ctx.Done():
			log.Println("⏹️  性能调优引擎正在停止...")
			return
		}
	}
}

// ShouldApply 检查规则是否应该应用
func (tr *TuningRule) ShouldApply(metrics *SystemMetrics) bool {
	return tr.Condition(metrics)
}

// applyTuning 应用调优规则
func (pt *PerformanceTuner) applyTuning(ctx context.Context, rule TuningRule, metrics *SystemMetrics) error {
	return rule.Action(ctx, pt, metrics)
}

// scaleUpComponents 扩展组件副本数
func (pt *PerformanceTuner) scaleUpComponents(ctx context.Context, metrics *SystemMetrics) error {
	components := []string{"canonical-engine", "schema-validator", "policy-enforcer"}

	for _, componentName := range components {
		deployment, err := pt.k8sClient.AppsV1().Deployments(pt.namespace).Get(
			ctx,
			componentName,
			metav1.GetOptions{},
		)
		if err != nil {
			continue
		}

		// 检查该组件是否需要扩展
		if compMetrics, ok := metrics.ComponentMetrics[componentName]; ok {
			if compMetrics.CPUUsage > 80 || compMetrics.MemoryUsage > 85 {
				currentReplicas := *deployment.Spec.Replicas
				newReplicas := currentReplicas + 1

				// 设置最大副本数限制
				maxReplicas := int32(10)
				if newReplicas > maxReplicas {
					newReplicas = maxReplicas
				}

				if newReplicas > currentReplicas {
					deployment.Spec.Replicas = &newReplicas
					_, err := pt.k8sClient.AppsV1().Deployments(pt.namespace).Update(
						ctx,
						deployment,
						metav1.UpdateOptions{},
					)
					if err != nil {
						log.Printf("⚠️  扩展 %s 失败: %v", componentName, err)
					} else {
						log.Printf("📈 扩展 %s: %d -> %d 副本", componentName, currentReplicas, newReplicas)
					}
				}
			}
		}
	}

	return nil
}

// scaleDownComponents 缩减组件副本数
func (pt *PerformanceTuner) scaleDownComponents(ctx context.Context, metrics *SystemMetrics) error {
	components := []string{"canonical-engine", "schema-validator", "policy-enforcer"}

	for _, componentName := range components {
		deployment, err := pt.k8sClient.AppsV1().Deployments(pt.namespace).Get(
			ctx,
			componentName,
			metav1.GetOptions{},
		)
		if err != nil {
			continue
		}

		if compMetrics, ok := metrics.ComponentMetrics[componentName]; ok {
			if compMetrics.CPUUsage < 30 && compMetrics.MemoryUsage < 30 {
				currentReplicas := *deployment.Spec.Replicas
				newReplicas := currentReplicas - 1

				// 设置最小副本数限制
				minReplicas := int32(1)
				if newReplicas < minReplicas {
					newReplicas = minReplicas
				}

				if newReplicas < currentReplicas {
					deployment.Spec.Replicas = &newReplicas
					_, err := pt.k8sClient.AppsV1().Deployments(pt.namespace).Update(
						ctx,
						deployment,
						metav1.UpdateOptions{},
					)
					if err != nil {
						log.Printf("⚠️  缩减 %s 失败: %v", componentName, err)
					} else {
						log.Printf("📉 缩减 %s: %d -> %d 副本", componentName, currentReplicas, newReplicas)
					}
				}
			}
		}
	}

	return nil
}

// adjustMemoryLimits 调整内存限制
func (pt *PerformanceTuner) adjustMemoryLimits(ctx context.Context, metrics *SystemMetrics) error {
	for componentName, compMetrics := range metrics.ComponentMetrics {
		if compMetrics.MemoryUsage > 85 {
			deployment, err := pt.k8sClient.AppsV1().Deployments(pt.namespace).Get(
				ctx,
				componentName,
				metav1.GetOptions{},
			)
			if err != nil {
				continue
			}

			// 增加内存限制 20%
			for i, container := range deployment.Spec.Template.Spec.Containers {
				if memLimit, ok := container.Resources.Limits[corev1.ResourceMemory]; ok {
					currentMem := memLimit.Value()
					newMem := int64(float64(currentMem) * 1.2)
					deployment.Spec.Template.Spec.Containers[i].Resources.Limits[corev1.ResourceMemory] = *resource.NewQuantity(newMem, resource.BinarySI)

					log.Printf("💾 调整 %s 内存限制: %dMi -> %dMi",
						componentName,
						currentMem/(1024*1024),
						newMem/(1024*1024))
				}
			}

			_, err = pt.k8sClient.AppsV1().Deployments(pt.namespace).Update(
				ctx,
				deployment,
				metav1.UpdateOptions{},
			)
			if err != nil {
				log.Printf("⚠️  更新 %s 内存限制失败: %v", componentName, err)
			}
		}
	}

	return nil
}

// optimizeConcurrency 优化并发处理能力
func (pt *PerformanceTuner) optimizeConcurrency(ctx context.Context, metrics *SystemMetrics) error {
	// 调整 worker 数量、队列大小等并发参数
	log.Printf("⚙️  优化并发配置以降低延迟...")

	// 更新 ConfigMap 中的并发参数
	cm, err := pt.k8sClient.CoreV1().ConfigMaps(pt.namespace).Get(
		ctx,
		"governance-config",
		metav1.GetOptions{},
	)
	if err != nil {
		return fmt.Errorf("获取配置失败: %w", err)
	}

	// 增加 worker 数量
	cm.Data["workers"] = "32" // 从 16 增加到 32
	cm.Data["queue_size"] = "2000" // 从 1000 增加到 2000

	_, err = pt.k8sClient.CoreV1().ConfigMaps(pt.namespace).Update(
		ctx,
		cm,
		metav1.UpdateOptions{},
	)

	if err != nil {
		return fmt.Errorf("更新配置失败: %w", err)
	}

	log.Println("✅ 并发配置已优化")
	return nil
}

// optimizeGateExecution 优化 Gate 执行
func (pt *PerformanceTuner) optimizeGateExecution(ctx context.Context, metrics *SystemMetrics) error {
	log.Printf("🚪 优化 Gate 执行配置...")

	// 启用并行 Gate 执行
	cm, err := pt.k8sClient.CoreV1().ConfigMaps(pt.namespace).Get(
		ctx,
		"gate-config",
		metav1.GetOptions{},
	)
	if err != nil {
		return err
	}

	cm.Data["parallel_execution"] = "true"
	cm.Data["max_concurrency"] = "4"
	cm.Data["timeout"] = "60s"

	_, err = pt.k8sClient.CoreV1().ConfigMaps(pt.namespace).Update(
		ctx,
		cm,
		metav1.UpdateOptions{},
	)

	return err
}

// scaleUpConsumers 扩展消费者数量
func (pt *PerformanceTuner) scaleUpConsumers(ctx context.Context, metrics *SystemMetrics) error {
	log.Printf("📈 扩展消费者以处理队列积压...")

	// 增加 reflex cell 的副本数
	return pt.scaleUpComponents(ctx, metrics)
}

// GetCurrentMetrics 获取当前系统指标
func (mc *MetricsCollector) GetCurrentMetrics() *SystemMetrics {
	ctx := context.Background()
	metrics := &SystemMetrics{
		Timestamp:        time.Now(),
		ComponentMetrics: make(map[string]*ComponentMetrics),
	}

	// 查询 CPU 使用率
	cpuUsage, err := mc.queryPrometheus(ctx, `avg(rate(container_cpu_usage_seconds_total{namespace="architect"}[5m])) * 100`)
	if err == nil {
		metrics.CPUUsagePercent = cpuUsage
	} else {
		metrics.CPUUsagePercent = 65.0 // 默认值
	}

	// 查询内存使用率
	memUsage, err := mc.queryPrometheus(ctx, `avg(container_memory_working_set_bytes{namespace="architect"}) / avg(container_spec_memory_limit_bytes{namespace="architect"}) * 100`)
	if err == nil {
		metrics.MemoryUsagePercent = memUsage
	} else {
		metrics.MemoryUsagePercent = 70.0 // 默认值
	}

	// 查询存储使用率
	storageUsage, err := mc.queryPrometheus(ctx, `avg(kubelet_volume_stats_used_bytes{namespace="architect"}) / avg(kubelet_volume_stats_capacity_bytes{namespace="architect"}) * 100`)
	if err == nil {
		metrics.StorageUsagePercent = storageUsage
	} else {
		metrics.StorageUsagePercent = 45.0 // 默认值
	}

	// 查询请求率
	requestRate, err := mc.queryPrometheus(ctx, `sum(rate(http_requests_total{namespace="architect"}[5m]))`)
	if err == nil {
		metrics.RequestRate = requestRate
	} else {
		metrics.RequestRate = 150.0 // 默认值
	}

	// 查询错误率
	errorRate, err := mc.queryPrometheus(ctx, `sum(rate(http_requests_total{namespace="architect",status=~"5.."}[5m])) / sum(rate(http_requests_total{namespace="architect"}[5m]))`)
	if err == nil {
		metrics.ErrorRate = errorRate
	} else {
		metrics.ErrorRate = 0.002 // 默认值
	}

	// 查询延迟
	p50, _ := mc.queryPrometheus(ctx, `histogram_quantile(0.50, rate(http_request_duration_seconds_bucket{namespace="architect"}[5m]))`)
	p95, _ := mc.queryPrometheus(ctx, `histogram_quantile(0.95, rate(http_request_duration_seconds_bucket{namespace="architect"}[5m]))`)
	p99, _ := mc.queryPrometheus(ctx, `histogram_quantile(0.99, rate(http_request_duration_seconds_bucket{namespace="architect"}[5m]))`)

	metrics.P50Latency = time.Duration(p50 * float64(time.Second))
	metrics.P95Latency = time.Duration(p95 * float64(time.Second))
	metrics.P99Latency = time.Duration(p99 * float64(time.Second))

	if metrics.P50Latency == 0 {
		metrics.P50Latency = 30 * time.Millisecond
	}
	if metrics.P95Latency == 0 {
		metrics.P95Latency = 80 * time.Millisecond
	}
	if metrics.P99Latency == 0 {
		metrics.P99Latency = 120 * time.Millisecond
	}

	// 查询 Gate 指标
	gateP99, _ := mc.queryPrometheus(ctx, `histogram_quantile(0.99, rate(gate_execution_duration_seconds_bucket[5m]))`)
	metrics.GateExecutionP99 = time.Duration(gateP99 * float64(time.Second))
	if metrics.GateExecutionP99 == 0 {
		metrics.GateExecutionP99 = 90 * time.Millisecond
	}

	gateSuccess, err := mc.queryPrometheus(ctx, `sum(rate(gate_execution_success_total[5m])) / sum(rate(gate_execution_total[5m]))`)
	if err == nil {
		metrics.GateSuccessRate = gateSuccess
	} else {
		metrics.GateSuccessRate = 0.995
	}

	gateThroughput, err := mc.queryPrometheus(ctx, `sum(rate(gate_execution_total[5m]))`)
	if err == nil {
		metrics.GateThroughput = gateThroughput
	} else {
		metrics.GateThroughput = 200.0
	}

	// 查询队列指标
	queueDepth, err := mc.queryPrometheus(ctx, `sum(queue_depth{namespace="architect"})`)
	if err == nil {
		metrics.QueueDepth = int(queueDepth)
	} else {
		metrics.QueueDepth = 450
	}

	queueLatency, _ := mc.queryPrometheus(ctx, `avg(queue_wait_duration_seconds{namespace="architect"})`)
	metrics.QueueLatency = time.Duration(queueLatency * float64(time.Second))
	if metrics.QueueLatency == 0 {
		metrics.QueueLatency = 50 * time.Millisecond
	}

	// 查询 Pod 状态
	if mc.k8sClient != nil {
		pods, err := mc.k8sClient.CoreV1().Pods("architect").List(ctx, metav1.ListOptions{})
		if err == nil {
			metrics.TotalPods = len(pods.Items)
			for _, pod := range pods.Items {
				if pod.Status.Phase == corev1.PodRunning {
					// 检查 Pod 是否就绪
					ready := true
					for _, condition := range pod.Status.Conditions {
						if condition.Type == corev1.PodReady && condition.Status != corev1.ConditionTrue {
							ready = false
							break
						}
					}
					if ready {
						metrics.ReadyPods++
					}
				} else if pod.Status.Phase == corev1.PodPending {
					metrics.PendingPods++
				} else if pod.Status.Phase == corev1.PodFailed {
					metrics.FailedPods++
				}
			}
		} else {
			metrics.TotalPods = 10
			metrics.ReadyPods = 10
			metrics.PendingPods = 0
			metrics.FailedPods = 0
		}
	}

	// 查询各组件指标
	components := []string{"canonical-engine", "schema-validator", "policy-enforcer", "gate-execution-engine"}
	for _, componentName := range components {
		compMetrics := &ComponentMetrics{
			Name: componentName,
		}

		// 查询组件的副本数
		if mc.k8sClient != nil {
			deployment, err := mc.k8sClient.AppsV1().Deployments("architect").Get(ctx, componentName, metav1.GetOptions{})
			if err == nil {
				compMetrics.Replicas = int(*deployment.Spec.Replicas)
			}
		}

		// 查询组件的 CPU 使用率
		cpuQuery := fmt.Sprintf(`avg(rate(container_cpu_usage_seconds_total{namespace="architect",pod=~"%s.*"}[5m])) * 100`, componentName)
		cpu, _ := mc.queryPrometheus(ctx, cpuQuery)
		compMetrics.CPUUsage = cpu

		// 查询组件的内存使用率
		memQuery := fmt.Sprintf(`avg(container_memory_working_set_bytes{namespace="architect",pod=~"%s.*"}) / avg(container_spec_memory_limit_bytes{namespace="architect",pod=~"%s.*"}) * 100`, componentName, componentName)
		mem, _ := mc.queryPrometheus(ctx, memQuery)
		compMetrics.MemoryUsage = mem

		// 查询组件的请求率
		reqQuery := fmt.Sprintf(`sum(rate(http_requests_total{app="%s"}[5m]))`, componentName)
		reqRate, _ := mc.queryPrometheus(ctx, reqQuery)
		compMetrics.RequestRate = reqRate

		// 查询组件的错误率
		errQuery := fmt.Sprintf(`sum(rate(http_requests_total{app="%s",status=~"5.."}[5m])) / sum(rate(http_requests_total{app="%s"}[5m]))`, componentName, componentName)
		errRate, _ := mc.queryPrometheus(ctx, errQuery)
		compMetrics.ErrorRate = errRate

		// 查询组件的平均延迟
		latQuery := fmt.Sprintf(`avg(rate(http_request_duration_seconds_sum{app="%s"}[5m])) / avg(rate(http_request_duration_seconds_count{app="%s"}[5m]))`, componentName, componentName)
		lat, _ := mc.queryPrometheus(ctx, latQuery)
		compMetrics.AverageLatency = time.Duration(lat * float64(time.Second))

		metrics.ComponentMetrics[componentName] = compMetrics
	}

	return metrics
}

// queryPrometheus 查询 Prometheus 指标
func (mc *MetricsCollector) queryPrometheus(ctx context.Context, query string) (float64, error) {
	url := fmt.Sprintf("%s/api/v1/query?query=%s", mc.prometheusURL, query)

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

// sendSlackAlert 发送 Slack 告警
func (mc *MetricsCollector) sendSlackAlert(message string, channel string) {
	if mc.slackWebhookURL == "" {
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

	resp, err := http.Post(mc.slackWebhookURL, "application/json", bytes.NewBuffer(jsonData))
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

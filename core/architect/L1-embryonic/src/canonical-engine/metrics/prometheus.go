package metrics

import (
	"net/http"

	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

// PrometheusMetrics Prometheus 指标收集器
type PrometheusMetrics struct {
	transformationsTotal *prometheus.CounterVec
	transformDuration    *prometheus.HistogramVec
	cacheHits            prometheus.Counter
	cacheMisses          prometheus.Counter
	errors               *prometheus.CounterVec
}

// NewPrometheusMetrics 创建新的 Prometheus 指标收集器
func NewPrometheusMetrics() *PrometheusMetrics {
	return &PrometheusMetrics{
		transformationsTotal: prometheus.NewCounterVec(
			prometheus.CounterOpts{
				Name: "canonical_engine_transformations_total",
				Help: "Total number of transformations",
			},
			[]string{"to_format"},
		),
		transformDuration: prometheus.NewHistogramVec(
			prometheus.HistogramOpts{
				Name:    "canonical_engine_transform_duration_ms",
				Help:    "Transformation duration in milliseconds",
				Buckets: []float64{1, 5, 10, 25, 50, 100, 250, 500, 1000},
			},
			[]string{"to_format"},
		),
		cacheHits: prometheus.NewCounter(
			prometheus.CounterOpts{
				Name: "canonical_engine_cache_hits_total",
				Help: "Total number of cache hits",
			},
		),
		cacheMisses: prometheus.NewCounter(
			prometheus.CounterOpts{
				Name: "canonical_engine_cache_misses_total",
				Help: "Total number of cache misses",
			},
		),
		errors: prometheus.NewCounterVec(
			prometheus.CounterOpts{
				Name: "canonical_engine_errors_total",
				Help: "Total number of errors",
			},
			[]string{"operation"},
		),
	}
}

// Register 注册指标
func (pm *PrometheusMetrics) Register() {
	prometheus.MustRegister(pm.transformationsTotal)
	prometheus.MustRegister(pm.transformDuration)
	prometheus.MustRegister(pm.cacheHits)
	prometheus.MustRegister(pm.cacheMisses)
	prometheus.MustRegister(pm.errors)
}

// RecordTransformation 记录转换
func (pm *PrometheusMetrics) RecordTransformation(format string, duration float64) {
	pm.transformationsTotal.WithLabelValues(format).Inc()
	pm.transformDuration.WithLabelValues(format).Observe(duration)
}

// RecordCacheHit 记录缓存命中
func (pm *PrometheusMetrics) RecordCacheHit() {
	pm.cacheHits.Inc()
}

// RecordCacheMiss 记录缓存未命中
func (pm *PrometheusMetrics) RecordCacheMiss() {
	pm.cacheMisses.Inc()
}

// RecordError 记录错误
func (pm *PrometheusMetrics) RecordError(operation string) {
	pm.errors.WithLabelValues(operation).Inc()
}

// Handler 返回 Prometheus HTTP handler
func (pm *PrometheusMetrics) Handler() http.Handler {
	return promhttp.Handler()
}

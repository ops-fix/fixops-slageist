package api

import (
	"encoding/json"
	"log"
	"net/http"
	"time"

	"canonical-engine/engine"
)

// Server HTTP API 服务器
type Server struct {
	transformer *engine.Transformer
	metrics     MetricsCollector
}

// MetricsCollector 指标收集接口
type MetricsCollector interface {
	RecordTransformation(format string, duration float64)
	RecordCacheHit()
	RecordCacheMiss()
	RecordError(operation string)
}

// NewServer 创建新的 API 服务器
func NewServer(transformer *engine.Transformer, metrics MetricsCollector) *Server {
	return &Server{
		transformer: transformer,
		metrics:     metrics,
	}
}

// Router 返回 HTTP 路由器
func (s *Server) Router() http.Handler {
	mux := http.NewServeMux()

	// API 端点
	mux.HandleFunc("/transform", s.handleTransform)
	mux.HandleFunc("/health", s.handleHealth)
	mux.HandleFunc("/ready", s.handleReady)
	mux.HandleFunc("/stats", s.handleStats)

	// 中间件
	return loggingMiddleware(corsMiddleware(mux))
}

// handleTransform 处理转换请求
func (s *Server) handleTransform(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	// 解析请求
	var req engine.TransformRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		s.metrics.RecordError("decode_request")
		http.Error(w, "Invalid request: "+err.Error(), http.StatusBadRequest)
		return
	}

	// 验证请求
	if req.Input == "" {
		http.Error(w, "Missing input", http.StatusBadRequest)
		return
	}
	if req.FromFormat == "" {
		http.Error(w, "Missing from_format", http.StatusBadRequest)
		return
	}
	if req.ToFormat == "" {
		http.Error(w, "Missing to_format", http.StatusBadRequest)
		return
	}

	// 执行转换
	resp, err := s.transformer.Transform(&req)
	if err != nil {
		s.metrics.RecordError("transform")
		http.Error(w, "Transform failed: "+err.Error(), http.StatusInternalServerError)
		return
	}

	// 返回响应
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(resp)
}

// handleHealth 健康检查
func (s *Server) handleHealth(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"status":    "healthy",
		"timestamp": time.Now().Unix(),
		"service":   "canonical-engine",
	})
}

// handleReady 就绪检查
func (s *Server) handleReady(w http.ResponseWriter, r *http.Request) {
	// 检查服务是否就绪
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"ready":     true,
		"timestamp": time.Now().Unix(),
	})
}

// handleStats 统计信息
func (s *Server) handleStats(w http.ResponseWriter, r *http.Request) {
	stats := s.transformer.GetStats()
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(stats)
}

// loggingMiddleware 日志中间件
func loggingMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		log.Printf("→ %s %s", r.Method, r.URL.Path)
		next.ServeHTTP(w, r)
		log.Printf("← %s %s (%v)", r.Method, r.URL.Path, time.Since(start))
	})
}

// corsMiddleware CORS 中间件
func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r)
	})
}

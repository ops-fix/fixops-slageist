package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"canonical-engine/api"
	"canonical-engine/engine"
	"canonical-engine/metrics"
)

const (
	defaultPort        = "8080"
	defaultMetricsPort = "8081"
	defaultWorkers     = 16
	defaultCacheSize   = 1000
	defaultCacheTTL    = 3600
)

func main() {
	log.SetFlags(log.LstdFlags | log.Lshortfile)
	log.Println("🚀 Starting Canonical Engine...")

	// 读取配置
	port := getEnv("PORT", defaultPort)
	metricsPort := getEnv("METRICS_PORT", defaultMetricsPort)
	workers := getEnvInt("WORKERS", defaultWorkers)
	cacheSize := getEnvInt("CACHE_SIZE", defaultCacheSize)
	cacheTTL := getEnvInt("CACHE_TTL", defaultCacheTTL)

	// 初始化 metrics
	metricsCollector := metrics.NewPrometheusMetrics()
	metricsCollector.Register()

	// 初始化 Transformer Engine
	transformer := engine.NewTransformer(workers, cacheSize, time.Duration(cacheTTL)*time.Second, metricsCollector)

	// 初始化 HTTP API
	apiServer := api.NewServer(transformer, metricsCollector)

	// 启动 API Server
	server := &http.Server{
		Addr:         ":" + port,
		Handler:      apiServer.Router(),
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	// 启动 Metrics Server
	metricsServer := &http.Server{
		Addr:    ":" + metricsPort,
		Handler: metricsCollector.Handler(),
	}

	// 优雅关闭
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	// 启动服务器
	go func() {
		log.Printf("🌐 API Server listening on :%s", port)
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("❌ API Server failed: %v", err)
		}
	}()

	go func() {
		log.Printf("📊 Metrics Server listening on :%s", metricsPort)
		if err := metricsServer.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("❌ Metrics Server failed: %v", err)
		}
	}()

	log.Println("✅ Canonical Engine started successfully")
	log.Printf("📋 Configuration:")
	log.Printf("   - Workers: %d", workers)
	log.Printf("   - Cache Size: %d", cacheSize)
	log.Printf("   - Cache TTL: %ds", cacheTTL)

	// 等待中断信号
	sigChan := make(chan os.Signal, 1)
	signal.Notify(sigChan, os.Interrupt, syscall.SIGTERM)
	<-sigChan

	log.Println("🛑 Shutting down gracefully...")

	// 优雅关闭
	shutdownCtx, shutdownCancel := context.WithTimeout(ctx, 30*time.Second)
	defer shutdownCancel()

	if err := server.Shutdown(shutdownCtx); err != nil {
		log.Printf("⚠️  API Server shutdown error: %v", err)
	}

	if err := metricsServer.Shutdown(shutdownCtx); err != nil {
		log.Printf("⚠️  Metrics Server shutdown error: %v", err)
	}

	log.Println("👋 Canonical Engine stopped")
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func getEnvInt(key string, defaultValue int) int {
	if value := os.Getenv(key); value != "" {
		var intValue int
		if _, err := fmt.Sscanf(value, "%d", &intValue); err == nil {
			return intValue
		}
	}
	return defaultValue
}

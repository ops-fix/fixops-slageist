package main

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
	_ "github.com/lib/pq"
	"github.com/nats-io/nats.go"
	"github.com/prometheus/client_golang/prometheus/promhttp"
	"github.com/redis/go-redis/v9"
)

type App struct {
	DB          *sql.DB
	Redis       *redis.Client
	NATS        *nats.Conn
	LLMClient   *LLMClient
	RAGEngine   *RAGEngine
	Config      *Config
}

type Config struct {
	Port          string
	DatabaseURL   string
	QdrantURL     string
	NatsURL       string
	RedisURL      string
	LLMProvider   string
	LLMEndpoint   string
	LLMModel      string
	LogLevel      string
	RateLimitRPM  int
}

func main() {
	log.Println("Starting AI Governance Advisor API Service...")

	// Load configuration
	config := loadConfig()

	// Initialize database
	db, err := sql.Open("postgres", config.DatabaseURL)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	// Test database connection
	if err := db.Ping(); err != nil {
		log.Fatalf("Database ping failed: %v", err)
	}
	log.Println("✓ Database connected")

	// Initialize Redis
	redisOpts, err := redis.ParseURL(config.RedisURL)
	if err != nil {
		log.Fatalf("Failed to parse Redis URL: %v", err)
	}
	redisClient := redis.NewClient(redisOpts)
	ctx := context.Background()
	if err := redisClient.Ping(ctx).Err(); err != nil {
		log.Fatalf("Redis ping failed: %v", err)
	}
	log.Println("✓ Redis connected")

	// Initialize NATS
	nc, err := nats.Connect(config.NatsURL)
	if err != nil {
		log.Fatalf("Failed to connect to NATS: %v", err)
	}
	defer nc.Close()
	log.Println("✓ NATS connected")

	// Initialize LLM client
	llmClient := NewLLMClient(config.LLMProvider, config.LLMEndpoint, config.LLMModel)
	log.Printf("✓ LLM client initialized (provider: %s, model: %s)", config.LLMProvider, config.LLMModel)

	// Initialize RAG engine
	ragEngine := NewRAGEngine(db, config.QdrantURL)
	log.Println("✓ RAG engine initialized")

	// Create app
	app := &App{
		DB:        db,
		Redis:     redisClient,
		NATS:      nc,
		LLMClient: llmClient,
		RAGEngine: ragEngine,
		Config:    config,
	}

	// Setup HTTP server
	router := setupRouter(app)

	// Create HTTP server
	srv := &http.Server{
		Addr:         ":" + config.Port,
		Handler:      router,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 30 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	// Start server in a goroutine
	go func() {
		log.Printf("✓ API server listening on port %s", config.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Server failed: %v", err)
		}
	}()

	// Wait for interrupt signal
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down server...")

	// Graceful shutdown with timeout
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		log.Printf("Server forced to shutdown: %v", err)
	}

	log.Println("Server exited")
}

func loadConfig() *Config {
	return &Config{
		Port:          getEnv("PORT", "8080"),
		DatabaseURL:   getEnv("DATABASE_URL", "postgresql://advisor:advisor_dev_password@localhost:5432/ai_governance"),
		QdrantURL:     getEnv("QDRANT_URL", "http://localhost:6333"),
		NatsURL:       getEnv("NATS_URL", "nats://localhost:4222"),
		RedisURL:      getEnv("REDIS_URL", "redis://localhost:6379"),
		LLMProvider:   getEnv("LLM_PROVIDER", "ollama"),
		LLMEndpoint:   getEnv("LLM_ENDPOINT", "http://localhost:11434"),
		LLMModel:      getEnv("LLM_MODEL", "llama3:8b"),
		LogLevel:      getEnv("LOG_LEVEL", "info"),
		RateLimitRPM:  60,
	}
}

func setupRouter(app *App) *gin.Engine {
	// Set Gin mode
	if app.Config.LogLevel == "debug" {
		gin.SetMode(gin.DebugMode)
	} else {
		gin.SetMode(gin.ReleaseMode)
	}

	router := gin.Default()

	// Health check
	router.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":    "healthy",
			"version":   "1.0.0",
			"timestamp": time.Now().Format(time.RFC3339),
		})
	})

	// Metrics endpoint for Prometheus
	router.GET("/metrics", gin.WrapH(promhttp.Handler()))

	// API v1 routes
	v1 := router.Group("/api/v1")
	{
		advisor := v1.Group("/advisor")
		{
			advisor.POST("/recommend", app.HandleRecommend)
			advisor.POST("/assess-risk", app.HandleAssessRisk)
			advisor.POST("/plan-remediation", app.HandlePlanRemediation)
		}

		// Additional endpoints
		v1.GET("/decisions", app.HandleListDecisions)
		v1.GET("/decisions/:id", app.HandleGetDecision)
		v1.GET("/metrics/dashboard", app.HandleDashboardMetrics)
	}

	return router
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

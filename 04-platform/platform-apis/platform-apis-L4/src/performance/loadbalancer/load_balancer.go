package loadbalancer

import (
	"errors"
	"fmt"
	"hash/fnv"
	"net/http"
	"sort"
	"sync"
	"sync/atomic"
)

// Server represents an upstream endpoint that can receive traffic.
type Server struct {
	Address           string
	Weight            int
	ActiveConnections int64
	Metadata          map[string]string
}

// UpstreamPool groups a set of servers behind a scheduling algorithm.
type UpstreamPool struct {
	Algorithm    string
	Servers      []*Server
	currentIndex uint64
	mu           sync.RWMutex
}

// HealthChecker validates the health of an upstream server before dispatching traffic.
type HealthChecker interface {
	Healthy(server *Server) bool
}

// MetricsCollector records load-balancing decisions for observability.
type MetricsCollector interface {
	RecordSelection(pool string, server *Server)
}

// RateLimiter optionally controls incoming request rates per pool.
type RateLimiter interface {
	Allow(pool string, req *http.Request) bool
}

// LoadBalancer orchestrates traffic routing across upstream pools.
type LoadBalancer struct {
	upstreams   map[string]*UpstreamPool
	healthCheck HealthChecker
	metrics     MetricsCollector
	rateLimiter RateLimiter
	mu          sync.RWMutex
}

// New creates a load balancer with optional collaborators.
func New(opts ...Option) *LoadBalancer {
	lb := &LoadBalancer{upstreams: make(map[string]*UpstreamPool)}
	for _, opt := range opts {
		opt(lb)
	}
	return lb
}

// Option defines configuration hooks for the load balancer.
type Option func(*LoadBalancer)

// WithHealthChecker configures the load balancer with a health checker.
func WithHealthChecker(h HealthChecker) Option {
	return func(lb *LoadBalancer) {
		lb.healthCheck = h
	}
}

// WithMetrics configures a metrics collector hook.
func WithMetrics(m MetricsCollector) Option {
	return func(lb *LoadBalancer) {
		lb.metrics = m
	}
}

// WithRateLimiter configures a rate limiter.
func WithRateLimiter(r RateLimiter) Option {
	return func(lb *LoadBalancer) {
		lb.rateLimiter = r
	}
}

// RegisterPool registers or replaces an upstream pool.
func (lb *LoadBalancer) RegisterPool(name string, pool *UpstreamPool) {
	lb.mu.Lock()
	defer lb.mu.Unlock()
	lb.upstreams[name] = pool
}

// SelectServer chooses an upstream server based on the configured algorithm.
func (lb *LoadBalancer) SelectServer(poolName string, request *http.Request) (*Server, error) {
	lb.mu.RLock()
	pool, exists := lb.upstreams[poolName]
	lb.mu.RUnlock()
	if !exists {
		return nil, fmt.Errorf("upstream pool not found: %s", poolName)
	}

	if lb.rateLimiter != nil && request != nil {
		if !lb.rateLimiter.Allow(poolName, request) {
			return nil, errors.New("request rate limited")
		}
	}

	server, err := lb.selectByAlgorithm(pool, request)
	if err != nil {
		return nil, err
	}

	if lb.healthCheck != nil && !lb.healthCheck.Healthy(server) {
		return nil, errors.New("selected server failed health check")
	}

	if lb.metrics != nil {
		lb.metrics.RecordSelection(poolName, server)
	}

	return server, nil
}

func (lb *LoadBalancer) selectByAlgorithm(pool *UpstreamPool, request *http.Request) (*Server, error) {
	switch pool.Algorithm {
	case "round_robin":
		return lb.roundRobinSelect(pool)
	case "weighted_round_robin":
		return lb.weightedRoundRobinSelect(pool)
	case "least_connections":
		return lb.leastConnectionsSelect(pool)
	case "consistent_hash":
		return lb.consistentHashSelect(pool, request)
	default:
		return lb.roundRobinSelect(pool)
	}
}

func (lb *LoadBalancer) roundRobinSelect(pool *UpstreamPool) (*Server, error) {
	pool.mu.RLock()
	defer pool.mu.RUnlock()

	n := len(pool.Servers)
	if n == 0 {
		return nil, errors.New("no servers registered in pool")
	}

	idx := atomic.AddUint64(&pool.currentIndex, 1)
	server := pool.Servers[idx%uint64(n)]
	return server, nil
}

func (lb *LoadBalancer) weightedRoundRobinSelect(pool *UpstreamPool) (*Server, error) {
	pool.mu.RLock()
	defer pool.mu.RUnlock()

	if len(pool.Servers) == 0 {
		return nil, errors.New("no servers registered in pool")
	}

	var totalWeight int
	for _, server := range pool.Servers {
		if server.Weight > 0 {
			totalWeight += server.Weight
		}
	}
	if totalWeight == 0 {
		return nil, errors.New("all servers have zero weight")
	}

	idx := int(atomic.AddUint64(&pool.currentIndex, 1) % uint64(totalWeight))
	cumulative := 0
	for _, server := range pool.Servers {
		if server.Weight <= 0 {
			continue
		}
		cumulative += server.Weight
		if idx < cumulative {
			return server, nil
		}
	}

	return nil, errors.New("weighted selection failed")
}

func (lb *LoadBalancer) leastConnectionsSelect(pool *UpstreamPool) (*Server, error) {
	pool.mu.RLock()
	defer pool.mu.RUnlock()

	if len(pool.Servers) == 0 {
		return nil, errors.New("no servers registered in pool")
	}

	sorted := make([]*Server, 0, len(pool.Servers))
	sorted = append(sorted, pool.Servers...)
	sort.Slice(sorted, func(i, j int) bool {
		left := atomic.LoadInt64(&sorted[i].ActiveConnections)
		right := atomic.LoadInt64(&sorted[j].ActiveConnections)
		if left == right {
			return sorted[i].Address < sorted[j].Address
		}
		return left < right
	})

	return sorted[0], nil
}

func (lb *LoadBalancer) consistentHashSelect(pool *UpstreamPool, request *http.Request) (*Server, error) {
	pool.mu.RLock()
	defer pool.mu.RUnlock()

	if len(pool.Servers) == 0 {
		return nil, errors.New("no servers registered in pool")
	}

	key := ""
	if request != nil {
		key = request.Header.Get("X-Consistent-Hash-Key")
		if key == "" {
			key = request.RemoteAddr
		}
	}
	if key == "" {
		key = fmt.Sprintf("fallback-%d", atomic.AddUint64(&pool.currentIndex, 1))
	}

	hasher := fnv.New32a()
	if _, err := hasher.Write([]byte(key)); err != nil {
		return nil, err
	}
	idx := hasher.Sum32() % uint32(len(pool.Servers))
	return pool.Servers[idx], nil
}

// IncrementConnections increments the active connections counter on a server.
func (pool *UpstreamPool) IncrementConnections(server *Server) {
	atomic.AddInt64(&server.ActiveConnections, 1)
}

// DecrementConnections decrements the active connections counter on a server.
func (pool *UpstreamPool) DecrementConnections(server *Server) {
	atomic.AddInt64(&server.ActiveConnections, -1)
}

// Snapshot returns a copy of servers for read-only inspection.
func (pool *UpstreamPool) Snapshot() []*Server {
	pool.mu.RLock()
	defer pool.mu.RUnlock()

	snapshot := make([]*Server, len(pool.Servers))
	copy(snapshot, pool.Servers)
	return snapshot
}

// UpdateServers replaces the server list in a concurrency-safe manner.
func (pool *UpstreamPool) UpdateServers(servers []*Server) {
	pool.mu.Lock()
	defer pool.mu.Unlock()
	pool.Servers = servers
	atomic.StoreUint64(&pool.currentIndex, 0)
}

// ErrPoolNotFound describes a missing upstream pool lookup error.
var ErrPoolNotFound = errors.New("upstream pool not found")

// ErrNoHealthyServers describes the case when no healthy servers can be selected.
var ErrNoHealthyServers = errors.New("no healthy servers available")

// Validate ensures an upstream pool configuration is sane.
func (pool *UpstreamPool) Validate() error {
	pool.mu.RLock()
	defer pool.mu.RUnlock()

	if len(pool.Servers) == 0 {
		return errors.New("upstream pool requires at least one server")
	}
	return nil
}

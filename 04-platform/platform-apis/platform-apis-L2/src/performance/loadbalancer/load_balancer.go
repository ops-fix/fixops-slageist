package loadbalancer

import (
	"fmt"
	"net/http"
)

type LoadBalancer struct {
	upstreams   map[string]*UpstreamPool
	healthCheck *HealthChecker
	metrics     *MetricsCollector
	rateLimiter *RateLimiter
}

type UpstreamPool struct {
	Algorithm string
	// Servers holds the upstream servers available in this pool.
	Servers []*Server
}

type Server struct {
	Address     string
	ActiveConns int
	Weight      int
	HashKey     string
	Healthy     bool
}

type HealthChecker struct{}

type MetricsCollector struct{}

type RateLimiter struct{}

func (lb *LoadBalancer) SelectServer(poolName string, request *http.Request) (*Server, error) {
	pool, exists := lb.upstreams[poolName]
	if !exists {
		return nil, fmt.Errorf("upstream pool not found: %s", poolName)
	}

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
	for _, server := range pool.Servers {
		if server.Healthy {
			return server, nil
		}
	}
	return nil, fmt.Errorf("no healthy servers available in pool")
}

func (lb *LoadBalancer) weightedRoundRobinSelect(pool *UpstreamPool) (*Server, error) {
	var selected *Server
	highestWeight := -1
	for _, server := range pool.Servers {
		if !server.Healthy {
			continue
		}
		if server.Weight > highestWeight {
			highestWeight = server.Weight
			selected = server
		}
	}
	if selected == nil {
		return nil, fmt.Errorf("no healthy servers available in pool")
	}
	return selected, nil
}

func (lb *LoadBalancer) leastConnectionsSelect(pool *UpstreamPool) (*Server, error) {
	var selected *Server
	lowestConnections := int(^uint(0) >> 1)
	for _, server := range pool.Servers {
		if !server.Healthy {
			continue
		}
		if server.ActiveConns < lowestConnections {
			lowestConnections = server.ActiveConns
			selected = server
		}
	}
	if selected == nil {
		return nil, fmt.Errorf("no healthy servers available in pool")
	}
	return selected, nil
}

func (lb *LoadBalancer) consistentHashSelect(pool *UpstreamPool, request *http.Request) (*Server, error) {
	if len(pool.Servers) == 0 {
		return nil, fmt.Errorf("no servers configured in pool")
	}
	index := hashRequest(request) % len(pool.Servers)
	server := pool.Servers[index]
	if !server.Healthy {
		return lb.roundRobinSelect(pool)
	}
	return server, nil
}

func hashRequest(request *http.Request) int {
	// placeholder hash implementation
	return len(request.URL.Path)
}

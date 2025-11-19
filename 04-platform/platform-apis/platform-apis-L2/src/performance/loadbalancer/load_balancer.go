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
	// currentWeights tracks the current weight for smooth weighted round-robin
	currentWeights map[*Server]int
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
	// Initialize currentWeights map if not already done
	if pool.currentWeights == nil {
		pool.currentWeights = make(map[*Server]int)
		for _, server := range pool.Servers {
			pool.currentWeights[server] = 0
		}
	}

	// Smooth weighted round-robin algorithm
	var selected *Server
	highestCurrentWeight := -1
	totalHealthyWeight := 0

	// Find the server with the highest current weight among healthy servers
	for _, server := range pool.Servers {
		if !server.Healthy {
			continue
		}
		
		// Increase current weight by the server's configured weight
		pool.currentWeights[server] += server.Weight
		totalHealthyWeight += server.Weight
		
		if pool.currentWeights[server] > highestCurrentWeight {
			highestCurrentWeight = pool.currentWeights[server]
			selected = server
		}
	}

	if selected == nil {
		return nil, fmt.Errorf("no healthy servers available in pool")
	}

	// Decrease the selected server's current weight by the total weight of healthy servers
	pool.currentWeights[selected] -= totalHealthyWeight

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

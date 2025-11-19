package cache

import (
	"context"
	"errors"
	"time"
)

// L1Cache abstracts the local in-memory cache implementation.
type L1Cache interface {
	Get(key string) (interface{}, bool)
	Set(key string, value interface{}, ttl time.Duration)
}

// DistributedCache represents an L2 cache implementation such as Redis Cluster.
type DistributedCache interface {
	Get(ctx context.Context, key string) (interface{}, error)
	Set(ctx context.Context, key string, value interface{}, ttl time.Duration) error
}

// DatabaseBackend is the authoritative data source (L3).
type DatabaseBackend interface {
	Fetch(ctx context.Context, key string) (interface{}, error)
}

// CacheMetrics captures cache behavior for observability.
type CacheMetrics interface {
	RecordHit(level, key string)
	RecordMiss(level, key string)
	RecordError(level, key string, err error)
}

// CacheStrategy defines TTL configuration per cache layer.
type CacheStrategy struct {
	L1TTL time.Duration
	L2TTL time.Duration
}

// CacheManager orchestrates three-layer cache resolution and metrics emission.
type CacheManager struct {
	l1Cache  L1Cache
	l2Cache  DistributedCache
	l3Cache  DatabaseBackend
	strategy CacheStrategy
	metrics  CacheMetrics
}

// NewManager constructs a CacheManager with the supplied dependencies.
func NewManager(l1 L1Cache, l2 DistributedCache, l3 DatabaseBackend, strategy CacheStrategy, metrics CacheMetrics) (*CacheManager, error) {
	if l1 == nil || l2 == nil || l3 == nil {
		return nil, errors.New("all cache tiers must be configured")
	}
	return &CacheManager{
		l1Cache:  l1,
		l2Cache:  l2,
		l3Cache:  l3,
		strategy: strategy,
		metrics:  metrics,
	}, nil
}

// Get resolves a key from the multi-tier cache hierarchy with reverse population.
func (cm *CacheManager) Get(ctx context.Context, key string) (interface{}, error) {
	if key == "" {
		return nil, errors.New("cache key cannot be empty")
	}

	if value, found := cm.l1Cache.Get(key); found {
		cm.recordHit("l1", key)
		return value, nil
	}

	value, err := cm.l2Cache.Get(ctx, key)
	if err == nil {
		cm.recordHit("l2", key)
		cm.l1Cache.Set(key, value, cm.strategy.L1TTL)
		return value, nil
	}

	cm.recordMiss("l2", key)

	dbValue, err := cm.l3Cache.Fetch(ctx, key)
	if err != nil {
		cm.recordError("l3", key, err)
		return nil, err
	}

	go cm.backfill(ctx, key, dbValue)
	return dbValue, nil
}

func (cm *CacheManager) backfill(ctx context.Context, key string, value interface{}) {
	if err := cm.l2Cache.Set(ctx, key, value, cm.strategy.L2TTL); err != nil {
		cm.recordError("l2", key, err)
	}
	cm.l1Cache.Set(key, value, cm.strategy.L1TTL)
}

func (cm *CacheManager) recordHit(level, key string) {
	if cm.metrics != nil {
		cm.metrics.RecordHit(level, key)
	}
}

func (cm *CacheManager) recordMiss(level, key string) {
	if cm.metrics != nil {
		cm.metrics.RecordMiss(level, key)
	}
}

func (cm *CacheManager) recordError(level, key string, err error) {
	if cm.metrics != nil {
		cm.metrics.RecordError(level, key, err)
	}
}

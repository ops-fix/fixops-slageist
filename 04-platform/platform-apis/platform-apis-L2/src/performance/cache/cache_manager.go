package cache

import (
	"context"
	"time"

	"github.com/go-redis/redis/v8"
	"github.com/patrickmn/go-cache"
)

type CacheManager struct {
	L1Cache  *cache.Cache
	L2Cache  *redis.ClusterClient
	L3Store  DataStore
	Strategy CacheStrategy
	Metrics  MetricsRecorder
}

type DataStore interface {
	Query(ctx context.Context, key string) (interface{}, error)
}

type CacheStrategy struct {
	L1TTL time.Duration
	L2TTL time.Duration
}

type MetricsRecorder interface {
	RecordHit(layer string, key string)
	RecordMiss(layer string, key string)
}

func (cm *CacheManager) Get(ctx context.Context, key string) (interface{}, error) {
	if value, found := cm.L1Cache.Get(key); found {
		cm.Metrics.RecordHit("l1", key)
		return value, nil
	}

	value, err := cm.L2Cache.Get(ctx, key).Result()
	if err == nil {
		cm.Metrics.RecordHit("l2", key)
		cm.L1Cache.Set(key, value, cm.Strategy.L1TTL)
		return value, nil
	}

	cm.Metrics.RecordMiss("l2", key)
	value, err = cm.L3Store.Query(ctx, key)
	if err != nil {
		return nil, err
	}

	go func(result interface{}) {
		cm.L2Cache.Set(context.Background(), key, result, cm.Strategy.L2TTL)
		cm.L1Cache.Set(key, result, cm.Strategy.L1TTL)
	}(value)

	return value, nil
}

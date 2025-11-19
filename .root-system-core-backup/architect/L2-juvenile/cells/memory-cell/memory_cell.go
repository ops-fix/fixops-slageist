package memorycell

import (
	"context"
	"encoding/json"
	"fmt"
	"sync"
	"time"

	"github.com/dgraph-io/badger/v3"
	"github.com/nats-io/nats.go"
)

// MemoryCell - 記憶細胞：高性能狀態管理與學習記憶
// 核心能力：BadgerDB 持久化、事件歷史、模式記憶、快速檢索
type MemoryCell struct {
	db           *badger.DB
	natsConn     *nats.Conn
	cache        *MemoryCache
	ctx          context.Context
	cancel       context.CancelFunc
	mu           sync.RWMutex

	// 性能指標
	readsTotal   uint64
	writesTotal  uint64
	cacheHits    uint64
	cacheMisses  uint64
	startTime    time.Time
}

// MemoryCache - 內存緩存層（加速查詢）
type MemoryCache struct {
	data      map[string]CacheEntry
	mu        sync.RWMutex
	maxSize   int
	ttl       time.Duration
}

// CacheEntry - 緩存條目
type CacheEntry struct {
	Value     []byte
	ExpiresAt time.Time
}

// MemoryRecord - 記憶記錄統一格式
type MemoryRecord struct {
	ID        string                 `json:"id"`
	Timestamp time.Time              `json:"timestamp"`
	Type      string                 `json:"type"` // event, action, pattern, state
	Data      map[string]interface{} `json:"data"`
	Tags      []string               `json:"tags"`
	TTL       int64                  `json:"ttl"` // seconds, 0 = permanent
}

// Pattern - 學習到的模式
type Pattern struct {
	ID          string                 `json:"id"`
	Name        string                 `json:"name"`
	Description string                 `json:"description"`
	Confidence  float64                `json:"confidence"`
	Occurrences int                    `json:"occurrences"`
	FirstSeen   time.Time              `json:"first_seen"`
	LastSeen    time.Time              `json:"last_seen"`
	Attributes  map[string]interface{} `json:"attributes"`
}

// NewMemoryCell - 創建記憶細胞實例
func NewMemoryCell(dbPath, natsURL string) (*MemoryCell, error) {
	// 初始化 BadgerDB
	opts := badger.DefaultOptions(dbPath)
	opts.Logger = nil // 禁用默認日誌
	db, err := badger.Open(opts)
	if err != nil {
		return nil, fmt.Errorf("failed to open badger db: %w", err)
	}

	// 初始化 NATS 連接
	nc, err := nats.Connect(natsURL)
	if err != nil {
		db.Close()
		return nil, fmt.Errorf("failed to connect to NATS: %w", err)
	}

	ctx, cancel := context.WithCancel(context.Background())

	mc := &MemoryCell{
		db:       db,
		natsConn: nc,
		cache: &MemoryCache{
			data:    make(map[string]CacheEntry),
			maxSize: 10000,
			ttl:     5 * time.Minute,
		},
		ctx:       ctx,
		cancel:    cancel,
		startTime: time.Now(),
	}

	return mc, nil
}

// Start - 啟動記憶細胞
func (mc *MemoryCell) Start() error {
	// 訂閱需要存儲的事件
	mc.subscribeToStorageRequests()

	// 定期垃圾回收
	go mc.runGarbageCollection()

	// 定期清理緩存
	go mc.cleanupCache()

	// 定期報告性能
	go mc.reportPerformanceMetrics()

	// 定期備份
	go mc.runBackup()

	return nil
}

// Stop - 停止記憶細胞
func (mc *MemoryCell) Stop() {
	mc.cancel()
	mc.natsConn.Close()
	mc.db.Close()
}

// subscribeToStorageRequests - 訂閱存儲請求
func (mc *MemoryCell) subscribeToStorageRequests() {
	// 存儲事件
	mc.natsConn.Subscribe("architect.memory.store", func(msg *nats.Msg) {
		var record MemoryRecord
		if err := json.Unmarshal(msg.Data, &record); err != nil {
			log.Printf("Failed to unmarshal record: %v", err)
			return
		}
		mc.Store(record)
	})

	// 存儲操作歷史
	mc.natsConn.Subscribe("architect.memory.action_history", func(msg *nats.Msg) {
		var actionRecord map[string]interface{}
		if err := json.Unmarshal(msg.Data, &actionRecord); err != nil {
			return
		}

		record := MemoryRecord{
			ID:        fmt.Sprintf("action-%d", time.Now().UnixNano()),
			Timestamp: time.Now(),
			Type:      "action",
			Data:      actionRecord,
			Tags:      []string{"reflex", "action"},
			TTL:       90 * 24 * 3600, // 保留 90 天
		}
		mc.Store(record)
	})

	// 查詢請求
	mc.natsConn.Subscribe("architect.memory.query", func(msg *nats.Msg) {
		var query map[string]interface{}
		if err := json.Unmarshal(msg.Data, &query); err != nil {
			return
		}

		results := mc.Query(query)
		response, _ := json.Marshal(results)
		msg.Respond(response)
	})
}

// Store - 存儲記憶記錄
func (mc *MemoryCell) Store(record MemoryRecord) error {
	// 序列化
	data, err := json.Marshal(record)
	if err != nil {
		return fmt.Errorf("failed to marshal record: %w", err)
	}

	// 生成 key
	key := mc.generateKey(record)

	// 寫入 BadgerDB
	err = mc.db.Update(func(txn *badger.Txn) error {
		entry := badger.NewEntry([]byte(key), data)

		// 設置 TTL
		if record.TTL > 0 {
			entry = entry.WithTTL(time.Duration(record.TTL) * time.Second)
		}

		return txn.SetEntry(entry)
	})

	if err != nil {
		return fmt.Errorf("failed to write to db: %w", err)
	}

	// 更新緩存
	mc.updateCache(key, data)

	// 更新指標
	mc.mu.Lock()
	mc.writesTotal++
	mc.mu.Unlock()

	return nil
}

// Get - 獲取記憶記錄
func (mc *MemoryCell) Get(key string) (*MemoryRecord, error) {
	// 先查緩存
	if data, found := mc.getFromCache(key); found {
		mc.mu.Lock()
		mc.cacheHits++
		mc.mu.Unlock()

		var record MemoryRecord
		if err := json.Unmarshal(data, &record); err != nil {
			return nil, err
		}
		return &record, nil
	}

	// 緩存未命中，查 DB
	mc.mu.Lock()
	mc.cacheMisses++
	mc.mu.Unlock()

	var data []byte
	err := mc.db.View(func(txn *badger.Txn) error {
		item, err := txn.Get([]byte(key))
		if err != nil {
			return err
		}

		return item.Value(func(val []byte) error {
			data = append([]byte{}, val...)
			return nil
		})
	})

	if err != nil {
		return nil, fmt.Errorf("failed to read from db: %w", err)
	}

	// 更新緩存
	mc.updateCache(key, data)

	// 反序列化
	var record MemoryRecord
	if err := json.Unmarshal(data, &record); err != nil {
		return nil, err
	}

	mc.mu.Lock()
	mc.readsTotal++
	mc.mu.Unlock()

	return &record, nil
}

// Query - 查詢記錄（支持標籤、類型、時間範圍）
func (mc *MemoryCell) Query(query map[string]interface{}) []MemoryRecord {
	results := []MemoryRecord{}

	recordType, _ := query["type"].(string)
	tags, _ := query["tags"].([]string)
	fromTime, _ := query["from"].(string)
	toTime, _ := query["to"].(string)

	// 解析時間
	var from, to time.Time
	if fromTime != "" {
		from, _ = time.Parse(time.RFC3339, fromTime)
	}
	if toTime != "" {
		to, _ = time.Parse(time.RFC3339, toTime)
	}

	// 掃描 DB
	mc.db.View(func(txn *badger.Txn) error {
		opts := badger.DefaultIteratorOptions
		opts.PrefetchSize = 100
		it := txn.NewIterator(opts)
		defer it.Close()

		for it.Rewind(); it.Valid(); it.Next() {
			item := it.Item()
			err := item.Value(func(val []byte) error {
				var record MemoryRecord
				if err := json.Unmarshal(val, &record); err != nil {
					return nil // 跳過無效記錄
				}

				// 過濾條件
				if recordType != "" && record.Type != recordType {
					return nil
				}

				if !from.IsZero() && record.Timestamp.Before(from) {
					return nil
				}

				if !to.IsZero() && record.Timestamp.After(to) {
					return nil
				}

				if len(tags) > 0 && !mc.hasTags(record.Tags, tags) {
					return nil
				}

				results = append(results, record)
				return nil
			})

			if err != nil {
				return err
			}

			// 限制返回數量
			if len(results) >= 1000 {
				break
			}
		}
		return nil
	})

	return results
}

// StorePattern - 存儲學習到的模式
func (mc *MemoryCell) StorePattern(pattern Pattern) error {
	record := MemoryRecord{
		ID:        fmt.Sprintf("pattern-%s", pattern.ID),
		Timestamp: time.Now(),
		Type:      "pattern",
		Data: map[string]interface{}{
			"pattern": pattern,
		},
		Tags: []string{"learning", "pattern"},
		TTL:  0, // 永久保存
	}

	return mc.Store(record)
}

// GetPatterns - 獲取所有模式
func (mc *MemoryCell) GetPatterns() []Pattern {
	query := map[string]interface{}{
		"type": "pattern",
	}

	records := mc.Query(query)
	patterns := []Pattern{}

	for _, record := range records {
		if patternData, ok := record.Data["pattern"].(map[string]interface{}); ok {
			// 簡化：實際應正確解析
			pattern := Pattern{
				ID:   fmt.Sprintf("%v", patternData["id"]),
				Name: fmt.Sprintf("%v", patternData["name"]),
			}
			patterns = append(patterns, pattern)
		}
	}

	return patterns
}

// generateKey - 生成存儲 key
func (mc *MemoryCell) generateKey(record MemoryRecord) string {
	if record.ID != "" {
		return fmt.Sprintf("%s:%s", record.Type, record.ID)
	}
	return fmt.Sprintf("%s:%d", record.Type, time.Now().UnixNano())
}

// updateCache - 更新緩存
func (mc *MemoryCell) updateCache(key string, data []byte) {
	mc.cache.mu.Lock()
	defer mc.cache.mu.Unlock()

	// 如果緩存滿了，刪除最舊的條目
	if len(mc.cache.data) >= mc.cache.maxSize {
		mc.evictOldest()
	}

	mc.cache.data[key] = CacheEntry{
		Value:     data,
		ExpiresAt: time.Now().Add(mc.cache.ttl),
	}
}

// getFromCache - 從緩存獲取
func (mc *MemoryCell) getFromCache(key string) ([]byte, bool) {
	mc.cache.mu.RLock()
	defer mc.cache.mu.RUnlock()

	entry, found := mc.cache.data[key]
	if !found {
		return nil, false
	}

	// 檢查是否過期
	if time.Now().After(entry.ExpiresAt) {
		return nil, false
	}

	return entry.Value, true
}

// evictOldest - 驅逐最舊的緩存條目
func (mc *MemoryCell) evictOldest() {
	var oldestKey string
	var oldestTime time.Time

	for key, entry := range mc.cache.data {
		if oldestTime.IsZero() || entry.ExpiresAt.Before(oldestTime) {
			oldestKey = key
			oldestTime = entry.ExpiresAt
		}
	}

	if oldestKey != "" {
		delete(mc.cache.data, oldestKey)
	}
}

// cleanupCache - 定期清理過期緩存
func (mc *MemoryCell) cleanupCache() {
	ticker := time.NewTicker(1 * time.Minute)
	defer ticker.Stop()

	for {
		select {
		case <-mc.ctx.Done():
			return
		case <-ticker.C:
			mc.cache.mu.Lock()
			now := time.Now()
			for key, entry := range mc.cache.data {
				if now.After(entry.ExpiresAt) {
					delete(mc.cache.data, key)
				}
			}
			mc.cache.mu.Unlock()
		}
	}
}

// runGarbageCollection - BadgerDB 垃圾回收
func (mc *MemoryCell) runGarbageCollection() {
	ticker := time.NewTicker(5 * time.Minute)
	defer ticker.Stop()

	for {
		select {
		case <-mc.ctx.Done():
			return
		case <-ticker.C:
		again:
			err := mc.db.RunValueLogGC(0.5)
			if err == nil {
				goto again
			}
		}
	}
}

// runBackup - 定期備份
func (mc *MemoryCell) runBackup() {
	ticker := time.NewTicker(24 * time.Hour)
	defer ticker.Stop()

	for {
		select {
		case <-mc.ctx.Done():
			return
		case <-ticker.C:
			mc.performBackup()
		}
	}
}

// performBackup - 執行備份
func (mc *MemoryCell) performBackup() {
	backupPath := fmt.Sprintf("/var/architect/backups/memory-%d.bak", time.Now().Unix())

	f, err := os.Create(backupPath)
	if err != nil {
		log.Printf("Failed to create backup file: %v", err)
		return
	}
	defer f.Close()

	_, err = mc.db.Backup(f, 0)
	if err != nil {
		log.Printf("Failed to backup database: %v", err)
		return
	}

	log.Printf("[Memory] Backup created: %s", backupPath)
}

// reportPerformanceMetrics - 報告性能指標
func (mc *MemoryCell) reportPerformanceMetrics() {
	ticker := time.NewTicker(30 * time.Second)
	defer ticker.Stop()

	for {
		select {
		case <-mc.ctx.Done():
			return
		case <-ticker.C:
			mc.mu.RLock()
			cacheHitRate := 0.0
			if mc.cacheHits+mc.cacheMisses > 0 {
				cacheHitRate = float64(mc.cacheHits) / float64(mc.cacheHits+mc.cacheMisses) * 100
			}

			metrics := map[string]interface{}{
				"reads_total":     mc.readsTotal,
				"writes_total":    mc.writesTotal,
				"cache_hits":      mc.cacheHits,
				"cache_misses":    mc.cacheMisses,
				"cache_hit_rate":  cacheHitRate,
				"cache_size":      len(mc.cache.data),
				"uptime_seconds":  time.Since(mc.startTime).Seconds(),
			}
			mc.mu.RUnlock()

			log.Printf("[Memory Cell Performance] Reads: %d, Writes: %d, Cache Hit Rate: %.1f%%",
				metrics["reads_total"], metrics["writes_total"], cacheHitRate)

			data, _ := json.Marshal(metrics)
			mc.natsConn.Publish("architect.metrics.memory", data)
		}
	}
}

// hasTags - 檢查是否包含指定標籤
func (mc *MemoryCell) hasTags(recordTags, queryTags []string) bool {
	tagMap := make(map[string]bool)
	for _, tag := range recordTags {
		tagMap[tag] = true
	}

	for _, tag := range queryTags {
		if !tagMap[tag] {
			return false
		}
	}

	return true
}

// GetMetrics - 獲取細胞指標
func (mc *MemoryCell) GetMetrics() map[string]interface{} {
	mc.mu.RLock()
	defer mc.mu.RUnlock()

	cacheHitRate := 0.0
	if mc.cacheHits+mc.cacheMisses > 0 {
		cacheHitRate = float64(mc.cacheHits) / float64(mc.cacheHits+mc.cacheMisses) * 100
	}

	return map[string]interface{}{
		"reads_total":    mc.readsTotal,
		"writes_total":   mc.writesTotal,
		"cache_hit_rate": cacheHitRate,
		"cache_size":     len(mc.cache.data),
		"uptime_seconds": time.Since(mc.startTime).Seconds(),
	}
}

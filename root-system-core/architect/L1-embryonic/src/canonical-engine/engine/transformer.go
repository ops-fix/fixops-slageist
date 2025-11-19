package engine

import (
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"sync"
	"time"

	"gopkg.in/yaml.v3"
)

// Transformer 规范转换引擎
type Transformer struct {
	workers       int
	cache         *TransformCache
	metrics       MetricsCollector
	workerPool    chan struct{}
	mu            sync.RWMutex
	transformCount int64
}

// TransformCache LRU 缓存
type TransformCache struct {
	data      map[string]*CacheEntry
	ttl       time.Duration
	maxSize   int
	mu        sync.RWMutex
	evictions int64
}

// CacheEntry 缓存条目
type CacheEntry struct {
	Value     interface{}
	ExpiresAt time.Time
}

// MetricsCollector 指标收集接口
type MetricsCollector interface {
	RecordTransformation(format string, duration float64)
	RecordCacheHit()
	RecordCacheMiss()
	RecordError(operation string)
}

// TransformRequest 转换请求
type TransformRequest struct {
	Input      string `json:"input"`
	FromFormat string `json:"from_format"` // yaml, json, toml
	ToFormat   string `json:"to_format"`   // yaml, json, toml
	Normalize  bool   `json:"normalize"`
	Validate   bool   `json:"validate"`
}

// TransformResponse 转换响应
type TransformResponse struct {
	Output       string                 `json:"output"`
	Format       string                 `json:"format"`
	Canonical    map[string]interface{} `json:"canonical,omitempty"`
	Normalized   bool                   `json:"normalized"`
	Validated    bool                   `json:"validated"`
	CacheHit     bool                   `json:"cache_hit"`
	Duration     float64                `json:"duration_ms"`
	Idempotent   bool                   `json:"idempotent"`
	Fingerprint  string                 `json:"fingerprint"`
}

// NewTransformer 创建新的转换器
func NewTransformer(workers int, cacheSize int, cacheTTL time.Duration, metrics MetricsCollector) *Transformer {
	return &Transformer{
		workers: workers,
		cache: &TransformCache{
			data:    make(map[string]*CacheEntry),
			ttl:     cacheTTL,
			maxSize: cacheSize,
		},
		metrics:    metrics,
		workerPool: make(chan struct{}, workers),
	}
}

// Transform 执行转换
func (t *Transformer) Transform(req *TransformRequest) (*TransformResponse, error) {
	startTime := time.Now()

	// 生成缓存键
	cacheKey := t.generateCacheKey(req)

	// 尝试从缓存获取
	if cached := t.cache.Get(cacheKey); cached != nil {
		t.metrics.RecordCacheHit()
		resp := cached.(*TransformResponse)
		resp.CacheHit = true
		resp.Duration = time.Since(startTime).Seconds() * 1000
		return resp, nil
	}

	t.metrics.RecordCacheMiss()

	// 获取 worker
	t.workerPool <- struct{}{}
	defer func() { <-t.workerPool }()

	// 执行转换
	resp, err := t.doTransform(req)
	if err != nil {
		t.metrics.RecordError("transform")
		return nil, err
	}

	// 记录指标
	duration := time.Since(startTime).Seconds() * 1000
	resp.Duration = duration
	t.metrics.RecordTransformation(req.ToFormat, duration)

	// 缓存结果
	t.cache.Set(cacheKey, resp)

	// 更新计数
	t.mu.Lock()
	t.transformCount++
	t.mu.Unlock()

	return resp, nil
}

// doTransform 执行实际转换
func (t *Transformer) doTransform(req *TransformRequest) (*TransformResponse, error) {
	// 1. 解析输入为 canonical 格式 (map[string]interface{})
	canonical, err := t.parseInput(req.Input, req.FromFormat)
	if err != nil {
		return nil, fmt.Errorf("parse input failed: %w", err)
	}

	// 2. 标准化 (如果需要)
	if req.Normalize {
		canonical = t.normalize(canonical)
	}

	// 3. 验证 (如果需要)
	if req.Validate {
		if err := t.validate(canonical); err != nil {
			return nil, fmt.Errorf("validation failed: %w", err)
		}
	}

	// 4. 转换为目标格式
	output, err := t.formatOutput(canonical, req.ToFormat)
	if err != nil {
		return nil, fmt.Errorf("format output failed: %w", err)
	}

	// 5. 检查幂等性
	idempotent := t.checkIdempotence(req.Input, output, req.FromFormat, req.ToFormat)

	// 6. 生成指纹
	fingerprint := t.generateFingerprint(canonical)

	return &TransformResponse{
		Output:      output,
		Format:      req.ToFormat,
		Canonical:   canonical,
		Normalized:  req.Normalize,
		Validated:   req.Validate,
		Idempotent:  idempotent,
		Fingerprint: fingerprint,
		CacheHit:    false,
	}, nil
}

// parseInput 解析输入
func (t *Transformer) parseInput(input string, format string) (map[string]interface{}, error) {
	var result map[string]interface{}

	switch format {
	case "yaml", "yml":
		if err := yaml.Unmarshal([]byte(input), &result); err != nil {
			return nil, fmt.Errorf("YAML unmarshal failed: %w", err)
		}
	case "json":
		if err := json.Unmarshal([]byte(input), &result); err != nil {
			return nil, fmt.Errorf("JSON unmarshal failed: %w", err)
		}
	case "toml":
		// 简化实现：暂不支持 TOML
		return nil, fmt.Errorf("TOML format not yet supported")
	default:
		return nil, fmt.Errorf("unsupported format: %s", format)
	}

	return result, nil
}

// formatOutput 格式化输出
func (t *Transformer) formatOutput(canonical map[string]interface{}, format string) (string, error) {
	switch format {
	case "yaml", "yml":
		data, err := yaml.Marshal(canonical)
		if err != nil {
			return "", fmt.Errorf("YAML marshal failed: %w", err)
		}
		return string(data), nil
	case "json":
		data, err := json.MarshalIndent(canonical, "", "  ")
		if err != nil {
			return "", fmt.Errorf("JSON marshal failed: %w", err)
		}
		return string(data), nil
	case "toml":
		return "", fmt.Errorf("TOML format not yet supported")
	default:
		return "", fmt.Errorf("unsupported format: %s", format)
	}
}

// normalize 标准化数据
func (t *Transformer) normalize(data map[string]interface{}) map[string]interface{} {
	// 标准化逻辑：
	// 1. 移除空值
	// 2. 排序 keys
	// 3. 规范化类型

	result := make(map[string]interface{})

	for k, v := range data {
		// 移除 nil 值
		if v == nil {
			continue
		}

		// 递归处理嵌套 map
		if nested, ok := v.(map[string]interface{}); ok {
			result[k] = t.normalize(nested)
			continue
		}

		// 递归处理数组
		if arr, ok := v.([]interface{}); ok {
			normalizedArr := make([]interface{}, 0, len(arr))
			for _, item := range arr {
				if nestedMap, ok := item.(map[string]interface{}); ok {
					normalizedArr = append(normalizedArr, t.normalize(nestedMap))
				} else {
					normalizedArr = append(normalizedArr, item)
				}
			}
			result[k] = normalizedArr
			continue
		}

		result[k] = v
	}

	return result
}

// validate 验证数据
func (t *Transformer) validate(data map[string]interface{}) error {
	// 基本验证逻辑
	if len(data) == 0 {
		return fmt.Errorf("empty data")
	}

	// 检查必需字段 (示例)
	if _, ok := data["apiVersion"]; !ok {
		// 不是 Kubernetes 资源，跳过
		return nil
	}

	if _, ok := data["kind"]; !ok {
		return fmt.Errorf("missing required field: kind")
	}

	return nil
}

// checkIdempotence 检查幂等性
func (t *Transformer) checkIdempotence(input, output, fromFormat, toFormat string) bool {
	// 如果格式相同，检查内容是否相同
	if fromFormat == toFormat {
		return input == output
	}

	// 跨格式：解析两次并比较 canonical 形式
	canonical1, err1 := t.parseInput(input, fromFormat)
	canonical2, err2 := t.parseInput(output, toFormat)

	if err1 != nil || err2 != nil {
		return false
	}

	// 比较 fingerprint
	fp1 := t.generateFingerprint(canonical1)
	fp2 := t.generateFingerprint(canonical2)

	return fp1 == fp2
}

// generateFingerprint 生成数据指纹
func (t *Transformer) generateFingerprint(data map[string]interface{}) string {
	// 使用 JSON 作为标准化表示
	jsonData, err := json.Marshal(data)
	if err != nil {
		return ""
	}

	hash := sha256.Sum256(jsonData)
	return fmt.Sprintf("%x", hash)
}

// generateCacheKey 生成缓存键
func (t *Transformer) generateCacheKey(req *TransformRequest) string {
	return fmt.Sprintf("%s:%s:%s:%t:%t",
		req.FromFormat,
		req.ToFormat,
		t.generateFingerprint(map[string]interface{}{"input": req.Input}),
		req.Normalize,
		req.Validate,
	)
}

// GetStats 获取统计信息
func (t *Transformer) GetStats() map[string]interface{} {
	t.mu.RLock()
	defer t.mu.RUnlock()

	t.cache.mu.RLock()
	cacheSize := len(t.cache.data)
	evictions := t.cache.evictions
	t.cache.mu.RUnlock()

	return map[string]interface{}{
		"transform_count": t.transformCount,
		"cache_size":      cacheSize,
		"cache_evictions": evictions,
		"workers":         t.workers,
	}
}

// TransformCache methods

// Get 从缓存获取
func (c *TransformCache) Get(key string) interface{} {
	c.mu.RLock()
	defer c.mu.RUnlock()

	entry, exists := c.data[key]
	if !exists {
		return nil
	}

	// 检查是否过期
	if time.Now().After(entry.ExpiresAt) {
		// 过期，异步删除
		go func() {
			c.mu.Lock()
			delete(c.data, key)
			c.mu.Unlock()
		}()
		return nil
	}

	return entry.Value
}

// Set 设置缓存
func (c *TransformCache) Set(key string, value interface{}) {
	c.mu.Lock()
	defer c.mu.Unlock()

	// 检查容量
	if len(c.data) >= c.maxSize {
		// 简单 LRU：删除第一个元素
		for k := range c.data {
			delete(c.data, k)
			c.evictions++
			break
		}
	}

	c.data[key] = &CacheEntry{
		Value:     value,
		ExpiresAt: time.Now().Add(c.ttl),
	}
}

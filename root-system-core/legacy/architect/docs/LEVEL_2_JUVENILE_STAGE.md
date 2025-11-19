---
# Level 2 幼體期（Juvenile Stage）- 感知發育與自主演化

## 📋 概述

**階段目標**: 從依賴外部輸入的胚胎期，演化為具備自主感知和基礎反射能力的幼體期治理生命體。

**核心能力**:
- 🎯 **多源事件感知**: 從單一事件源擴展到多源聚合與關聯分析
- 🧠 **反射式決策**: 建立條件-動作反射弧，實現快速響應
- 💾 **記憶形成**: 歷史事件模式學習與存儲
- 🔄 **自適應調整**: 基於反饋自動調整策略參數
- 🌱 **細胞分化**: 從單一細胞分化為專門化的功能細胞群

## 🏗️ Level 2 架構設計

### 系統拓撲演化

```mermaid
graph TB
    subgraph "Level 2 - Juvenile Governance Organism"
        subgraph "感知層 (Sensory Layer)"
            MultiSensor[多源事件感知器]
            ContextCollector[上下文收集器]
            PatternDetector[模式檢測器]
        end

        subgraph "神經層 (Neural Layer)"
            ReflexArc[反射弧引擎]
            MemoryStore[記憶存儲]
            LearningEngine[學習引擎]
        end

        subgraph "執行層 (Execution Layer)"
            PolicyCell[策略執行細胞]
            SecurityCell[安全監控細胞]
            ComplianceCell[合規檢查細胞]
            HealingCell[自我修復細胞]
        end

        subgraph "協調層 (Coordination Layer)"
            CellCoordinator[細胞協調器]
            ResourceAllocator[資源分配器]
            StateManager[狀態管理器]
        end
    end

    MultiSensor --> ReflexArc
    ContextCollector --> MemoryStore
    PatternDetector --> LearningEngine

    ReflexArc --> PolicyCell
    ReflexArc --> SecurityCell
    ReflexArc --> ComplianceCell

    LearningEngine --> ReflexArc
    MemoryStore --> LearningEngine

    PolicyCell --> CellCoordinator
    SecurityCell --> CellCoordinator
    ComplianceCell --> CellCoordinator
    HealingCell --> CellCoordinator

    CellCoordinator --> StateManager
    ResourceAllocator --> PolicyCell
    ResourceAllocator --> SecurityCell
```

### 關鍵組件設計

#### 1. 多源事件感知器 (Multi-Source Event Sensor)

```yaml
apiVersion: governance.platform/v1alpha2
kind: MultiSourceSensor
metadata:
  name: l2-event-sensor
  level: "L2"
spec:
  sources:
    # Kubernetes 事件源
    - name: "kubernetes-events"
      type: "kubernetes-api"
      config:
        apiVersion: "v1"
        resources:
          - "pods"
          - "deployments"
          - "configmaps"
          - "secrets"
        eventTypes:
          - "ADDED"
          - "MODIFIED"
          - "DELETED"
      aggregation:
        windowSize: "30s"
        correlationKeys: ["namespace", "labels.app"]

    # Git 事件源
    - name: "git-events"
      type: "webhook"
      config:
        endpoint: "/webhooks/git"
        sources:
          - "github"
          - "gitlab"
          - "bitbucket"
        eventTypes:
          - "push"
          - "pull_request"
          - "tag"
      enrichment:
        addCommitMetadata: true
        addAuthorInfo: true

    # CI/CD 事件源
    - name: "cicd-events"
      type: "pipeline-integration"
      config:
        platforms:
          - type: "github-actions"
            webhookSecret: "github-actions-secret"
          - type: "gitlab-ci"
            token: "gitlab-ci-token"
        eventTypes:
          - "workflow_started"
          - "workflow_completed"
          - "deployment_initiated"

    # 安全掃描事件源
    - name: "security-scan-events"
      type: "scanner-integration"
      config:
        scanners:
          - name: "trivy"
            endpoint: "http://trivy-service:8080"
          - name: "falco"
            endpoint: "http://falco-service:8765"
        criticalityThreshold: "high"

    # 合規檢查事件源
    - name: "compliance-events"
      type: "policy-engine"
      config:
        engines:
          - "opa-gatekeeper"
          - "kyverno"
        violationLevels:
          - "critical"
          - "high"
          - "medium"

  # 事件關聯配置
  correlation:
    enabled: true
    rules:
      # 關聯部署與安全掃描
      - name: "deployment-security-correlation"
        primarySource: "kubernetes-events"
        secondarySource: "security-scan-events"
        correlationKey: "metadata.labels.app"
        timeWindow: "5m"

      # 關聯 Git 推送與 CI/CD
      - name: "git-cicd-correlation"
        primarySource: "git-events"
        secondarySource: "cicd-events"
        correlationKey: "commit_sha"
        timeWindow: "30m"

  # 事件豐富化
  enrichment:
    enabled: true
    sources:
      - type: "cmdb"
        endpoint: "http://cmdb-service:8080"
        fields:
          - "owner"
          - "cost_center"
          - "compliance_tags"

      - type: "threat-intelligence"
        endpoint: "http://threat-intel-service:8080"
        fields:
          - "threat_score"
          - "vulnerability_database"

  # 輸出配置
  output:
    format: "cloudevents-v1"
    destinations:
      - type: "event-bus"
        endpoint: "nats://event-bus:4222"
        subject: "governance.events.enriched"

      - type: "memory-store"
        retention: "24h"
        indexFields:
          - "source"
          - "type"
          - "severity"
```

#### 2. 反射弧引擎 (Reflex Arc Engine)

```go
// 反射弧引擎 - 實現快速的條件-動作響應
package reflex

import (
    "context"
    "fmt"
    "sync"
    "time"
)

// 反射弧定義
type ReflexArc struct {
    ID          string
    Name        string
    Condition   Condition
    Actions     []Action
    Priority    int
    Enabled     bool
    Latency     time.Duration
    HitCount    int64
    LastFired   time.Time
}

// 條件接口
type Condition interface {
    Evaluate(event *Event, context *EvaluationContext) (bool, error)
}

// 動作接口
type Action interface {
    Execute(event *Event, context *ExecutionContext) error
    Rollback(event *Event, context *ExecutionContext) error
}

// 反射弧引擎
type ReflexArcEngine struct {
    arcs          map[string]*ReflexArc
    arcsMutex     sync.RWMutex
    eventChan     chan *Event
    memoryStore   *MemoryStore
    learningEngine *LearningEngine
    metrics       *MetricsCollector
}

// 創建新的反射弧引擎
func NewReflexArcEngine(config *Config) *ReflexArcEngine {
    return &ReflexArcEngine{
        arcs:        make(map[string]*ReflexArc),
        eventChan:   make(chan *Event, 1000),
        memoryStore: NewMemoryStore(),
        learningEngine: NewLearningEngine(),
        metrics:     NewMetricsCollector(),
    }
}

// 啟動反射弧引擎
func (rae *ReflexArcEngine) Start(ctx context.Context) error {
    log.Info("Starting Reflex Arc Engine...")

    // 啟動事件處理協程池
    workerCount := 10
    for i := 0; i < workerCount; i++ {
        go rae.eventWorker(ctx, i)
    }

    // 啟動學習協程
    go rae.continuousLearning(ctx)

    return nil
}

// 事件處理工作協程
func (rae *ReflexArcEngine) eventWorker(ctx context.Context, workerID int) {
    for {
        select {
        case event := <-rae.eventChan:
            rae.processEvent(event, workerID)
        case <-ctx.Done():
            return
        }
    }
}

// 處理事件
func (rae *ReflexArcEngine) processEvent(event *Event, workerID int) {
    startTime := time.Now()
    defer func() {
        rae.metrics.RecordEventProcessingTime(time.Since(startTime))
    }()

    // 存儲事件到記憶庫
    rae.memoryStore.Store(event)

    // 評估所有反射弧
    rae.arcsMutex.RLock()
    arcs := make([]*ReflexArc, 0, len(rae.arcs))
    for _, arc := range rae.arcs {
        if arc.Enabled {
            arcs = append(arcs, arc)
        }
    }
    rae.arcsMutex.RUnlock()

    // 按優先級排序
    sort.Slice(arcs, func(i, j int) bool {
        return arcs[i].Priority > arcs[j].Priority
    })

    // 執行匹配的反射弧
    evalContext := &EvaluationContext{
        Event:       event,
        MemoryStore: rae.memoryStore,
        WorkerID:    workerID,
    }

    for _, arc := range arcs {
        matched, err := arc.Condition.Evaluate(event, evalContext)
        if err != nil {
            log.Error("Failed to evaluate condition", "arc", arc.Name, "error", err)
            continue
        }

        if matched {
            rae.fireReflexArc(arc, event)
        }
    }
}

// 觸發反射弧
func (rae *ReflexArcEngine) fireReflexArc(arc *ReflexArc, event *Event) {
    arcStartTime := time.Now()

    log.Info("Firing reflex arc", "arc", arc.Name, "event", event.ID)

    execContext := &ExecutionContext{
        Event:       event,
        StartTime:   arcStartTime,
        MemoryStore: rae.memoryStore,
    }

    // 執行所有動作
    executedActions := make([]Action, 0)
    for _, action := range arc.Actions {
        err := action.Execute(event, execContext)
        if err != nil {
            log.Error("Action execution failed", "action", action, "error", err)

            // 回滾已執行的動作
            rae.rollbackActions(executedActions, event, execContext)

            rae.metrics.RecordReflexArcFailure(arc.Name)
            return
        }
        executedActions = append(executedActions, action)
    }

    // 更新反射弧統計
    arc.HitCount++
    arc.LastFired = time.Now()
    arc.Latency = time.Since(arcStartTime)

    rae.metrics.RecordReflexArcSuccess(arc.Name, arc.Latency)

    log.Info("Reflex arc completed", "arc", arc.Name, "latency", arc.Latency)
}

// 回滾動作
func (rae *ReflexArcEngine) rollbackActions(actions []Action, event *Event, context *ExecutionContext) {
    log.Warn("Rolling back actions", "count", len(actions))

    // 反向回滾
    for i := len(actions) - 1; i >= 0; i-- {
        err := actions[i].Rollback(event, context)
        if err != nil {
            log.Error("Rollback failed", "action", actions[i], "error", err)
        }
    }
}

// 持續學習
func (rae *ReflexArcEngine) continuousLearning(ctx context.Context) {
    ticker := time.NewTicker(1 * time.Hour)
    defer ticker.Stop()

    for {
        select {
        case <-ticker.C:
            rae.performLearningCycle()
        case <-ctx.Done():
            return
        }
    }
}

// 執行學習週期
func (rae *ReflexArcEngine) performLearningCycle() {
    log.Info("Starting learning cycle...")

    // 從記憶庫獲取歷史事件
    historicalEvents := rae.memoryStore.GetRecentEvents(24 * time.Hour)

    // 分析事件模式
    patterns := rae.learningEngine.AnalyzePatterns(historicalEvents)

    // 優化反射弧
    for _, pattern := range patterns {
        if pattern.Confidence > 0.8 {
            rae.optimizeReflexArc(pattern)
        }
    }

    log.Info("Learning cycle completed", "patterns_found", len(patterns))
}

// 優化反射弧
func (rae *ReflexArcEngine) optimizeReflexArc(pattern *Pattern) {
    rae.arcsMutex.Lock()
    defer rae.arcsMutex.Unlock()

    for _, arc := range rae.arcs {
        if pattern.MatchesArc(arc) {
            // 調整優先級
            if pattern.Impact == "high" {
                arc.Priority += 10
            }

            log.Info("Optimized reflex arc", "arc", arc.Name, "new_priority", arc.Priority)
        }
    }
}

// 內建反射弧定義
var BuiltinReflexArcs = []ReflexArc{
    // 安全威脅快速響應
    {
        ID:       "security-threat-block",
        Name:     "Security Threat Block",
        Priority: 100,
        Enabled:  true,
        Condition: &SecurityThreatCondition{
            MinSeverity: "high",
        },
        Actions: []Action{
            &BlockResourceAction{},
            &AlertSecurityTeamAction{},
            &IsolateResourceAction{},
        },
    },

    // 合規違規自動修復
    {
        ID:       "compliance-auto-remediate",
        Name:     "Compliance Auto Remediation",
        Priority: 80,
        Enabled:  true,
        Condition: &ComplianceViolationCondition{
            Frameworks: []string{"PCI-DSS", "SOX"},
            Severity:   "medium",
        },
        Actions: []Action{
            &ApplyComplianceFixAction{},
            &NotifyComplianceTeamAction{},
        },
    },

    // 資源配額超限處理
    {
        ID:       "resource-quota-exceeded",
        Name:     "Resource Quota Exceeded",
        Priority: 70,
        Enabled:  true,
        Condition: &ResourceQuotaCondition{
            Threshold: 0.9,
        },
        Actions: []Action{
            &ScaleDownAction{},
            &NotifyOwnerAction{},
        },
    },

    // 配置漂移檢測與修復
    {
        ID:       "config-drift-heal",
        Name:     "Configuration Drift Healing",
        Priority: 60,
        Enabled:  true,
        Condition: &ConfigDriftCondition{
            DriftPercentage: 0.05,
        },
        Actions: []Action{
            &RestoreConfigAction{},
            &RecordDriftEventAction{},
        },
    },
}
```

#### 3. 記憶存儲系統 (Memory Store)

```go
// 記憶存儲 - 用於學習和模式識別
package memory

import (
    "context"
    "encoding/json"
    "fmt"
    "time"

    "github.com/dgraph-io/badger/v3"
)

// 記憶存儲
type MemoryStore struct {
    db            *badger.DB
    indexer       *EventIndexer
    retention     time.Duration
    compression   bool
}

// 事件記憶
type EventMemory struct {
    ID            string
    OriginalEvent *Event
    Timestamp     time.Time
    Context       map[string]interface{}
    Outcomes      []Outcome
    RelatedEvents []string
    Tags          []string
}

// 創建記憶存儲
func NewMemoryStore(config *MemoryConfig) (*MemoryStore, error) {
    opts := badger.DefaultOptions(config.DataDir)
    opts.Logger = nil // 禁用 badger 日誌

    db, err := badger.Open(opts)
    if err != nil {
        return nil, fmt.Errorf("failed to open badger db: %w", err)
    }

    return &MemoryStore{
        db:          db,
        indexer:     NewEventIndexer(),
        retention:   config.Retention,
        compression: config.Compression,
    }, nil
}

// 存儲事件到記憶
func (ms *MemoryStore) Store(event *Event) error {
    memory := &EventMemory{
        ID:            event.ID,
        OriginalEvent: event,
        Timestamp:     time.Now(),
        Context:       event.Context,
        Tags:          ms.extractTags(event),
    }

    // 序列化
    data, err := json.Marshal(memory)
    if err != nil {
        return fmt.Errorf("failed to marshal event memory: %w", err)
    }

    // 壓縮（如果啟用）
    if ms.compression {
        data = compress(data)
    }

    // 寫入資料庫
    err = ms.db.Update(func(txn *badger.Txn) error {
        key := []byte(fmt.Sprintf("event:%s", event.ID))
        return txn.Set(key, data)
    })

    if err != nil {
        return fmt.Errorf("failed to store event memory: %w", err)
    }

    // 更新索引
    ms.indexer.Index(memory)

    return nil
}

// 查詢最近的事件
func (ms *MemoryStore) GetRecentEvents(duration time.Duration) []*EventMemory {
    cutoffTime := time.Now().Add(-duration)

    var memories []*EventMemory

    ms.db.View(func(txn *badger.Txn) error {
        opts := badger.DefaultIteratorOptions
        it := txn.NewIterator(opts)
        defer it.Close()

        prefix := []byte("event:")
        for it.Seek(prefix); it.ValidForPrefix(prefix); it.Next() {
            item := it.Item()

            err := item.Value(func(val []byte) error {
                if ms.compression {
                    val = decompress(val)
                }

                var memory EventMemory
                err := json.Unmarshal(val, &memory)
                if err != nil {
                    return err
                }

                if memory.Timestamp.After(cutoffTime) {
                    memories = append(memories, &memory)
                }

                return nil
            })

            if err != nil {
                log.Error("Failed to read event memory", "error", err)
            }
        }

        return nil
    })

    return memories
}

// 模式查詢
func (ms *MemoryStore) QueryByPattern(pattern *QueryPattern) []*EventMemory {
    // 使用索引進行快速查詢
    matchingIDs := ms.indexer.Query(pattern)

    var memories []*EventMemory

    for _, id := range matchingIDs {
        memory, err := ms.GetByID(id)
        if err != nil {
            log.Error("Failed to get event memory", "id", id, "error", err)
            continue
        }
        memories = append(memories, memory)
    }

    return memories
}

// 清理過期記憶
func (ms *MemoryStore) CleanupExpired(ctx context.Context) {
    ticker := time.NewTicker(1 * time.Hour)
    defer ticker.Stop()

    for {
        select {
        case <-ticker.C:
            ms.performCleanup()
        case <-ctx.Done():
            return
        }
    }
}

func (ms *MemoryStore) performCleanup() {
    cutoffTime := time.Now().Add(-ms.retention)
    deletedCount := 0

    ms.db.Update(func(txn *badger.Txn) error {
        opts := badger.DefaultIteratorOptions
        it := txn.NewIterator(opts)
        defer it.Close()

        prefix := []byte("event:")
        for it.Seek(prefix); it.ValidForPrefix(prefix); it.Next() {
            item := it.Item()

            var shouldDelete bool
            item.Value(func(val []byte) error {
                if ms.compression {
                    val = decompress(val)
                }

                var memory EventMemory
                json.Unmarshal(val, &memory)

                if memory.Timestamp.Before(cutoffTime) {
                    shouldDelete = true
                }

                return nil
            })

            if shouldDelete {
                txn.Delete(item.Key())
                deletedCount++
            }
        }

        return nil
    })

    log.Info("Cleanup completed", "deleted_count", deletedCount)
}
```

#### 4. 學習引擎 (Learning Engine)

```go
// 學習引擎 - 從歷史事件中學習模式
package learning

import (
    "math"
    "sort"
    "time"
)

// 學習引擎
type LearningEngine struct {
    patternDetector   *PatternDetector
    associationMiner  *AssociationMiner
    anomalyDetector   *AnomalyDetector
    performanceTracker *PerformanceTracker
}

// 事件模式
type Pattern struct {
    ID          string
    Type        string
    Events      []*Event
    Frequency   int
    Confidence  float64
    Support     float64
    Impact      string
    Detected    time.Time
}

// 分析事件模式
func (le *LearningEngine) AnalyzePatterns(events []*EventMemory) []*Pattern {
    var patterns []*Pattern

    // 1. 頻繁項集挖掘
    frequentPatterns := le.associationMiner.Mine(events, 0.1) // 10% 支持度

    // 2. 時間序列模式
    temporalPatterns := le.patternDetector.DetectTemporal(events)

    // 3. 因果關係模式
    causalPatterns := le.patternDetector.DetectCausal(events)

    patterns = append(patterns, frequentPatterns...)
    patterns = append(patterns, temporalPatterns...)
    patterns = append(patterns, causalPatterns...)

    // 計算置信度
    for _, pattern := range patterns {
        pattern.Confidence = le.calculateConfidence(pattern, events)
        pattern.Impact = le.assessImpact(pattern)
    }

    // 按置信度排序
    sort.Slice(patterns, func(i, j int) bool {
        return patterns[i].Confidence > patterns[j].Confidence
    })

    return patterns
}

// 計算模式置信度
func (le *LearningEngine) calculateConfidence(pattern *Pattern, allEvents []*EventMemory) float64 {
    // 使用貝葉斯方法計算

    // P(結果|模式) = P(模式|結果) * P(結果) / P(模式)

    patternCount := float64(pattern.Frequency)
    totalCount := float64(len(allEvents))

    // 基礎支持度
    support := patternCount / totalCount

    // 考慮歷史準確率
    historicalAccuracy := le.performanceTracker.GetPatternAccuracy(pattern.ID)

    // 綜合置信度
    confidence := (support * 0.4) + (historicalAccuracy * 0.6)

    return confidence
}

// 評估模式影響
func (le *LearningEngine) assessImpact(pattern *Pattern) string {
    // 根據涉及的資源類型、嚴重性等因素評估影響

    impactScore := 0.0

    for _, event := range pattern.Events {
        if event.Severity == "critical" {
            impactScore += 1.0
        } else if event.Severity == "high" {
            impactScore += 0.7
        } else if event.Severity == "medium" {
            impactScore += 0.4
        }
    }

    avgImpact := impactScore / float64(len(pattern.Events))

    if avgImpact >= 0.8 {
        return "high"
    } else if avgImpact >= 0.5 {
        return "medium"
    } else {
        return "low"
    }
}

// 異常檢測
func (le *LearningEngine) DetectAnomalies(events []*EventMemory) []*Anomaly {
    // 使用統計方法和機器學習模型檢測異常

    var anomalies []*Anomaly

    // 1. 統計異常（基於 Z-score）
    statisticalAnomalies := le.anomalyDetector.DetectStatistical(events)

    // 2. 行為異常（偏離歷史模式）
    behavioralAnomalies := le.anomalyDetector.DetectBehavioral(events)

    anomalies = append(anomalies, statisticalAnomalies...)
    anomalies = append(anomalies, behavioralAnomalies...)

    return anomalies
}
```

## 📊 Level 2 性能指標

```yaml
# Level 2 性能基準
performance_benchmarks:
  l2_juvenile:
    response_times:
      event_correlation: 100  # ms
      reflex_arc_execution: 50  # ms
      pattern_detection: 500  # ms
      learning_cycle: 3600000  # ms (1 hour)

    throughput:
      events_per_second: 1000
      reflex_arcs_fired_per_second: 200
      patterns_detected_per_hour: 50

    accuracy:
      pattern_detection_precision: 0.85
      anomaly_detection_recall: 0.90
      reflex_arc_success_rate: 0.95

    resource_usage:
      cpu_utilization: 50%  # 平均
      memory_utilization: 60%  # 平均
      storage_growth: "1GB/day"  # 記憶存儲
```

## 🔄 持續演化機制

```yaml
apiVersion: governance.platform/v1alpha2
kind: EvolutionConfig
metadata:
  name: l2-evolution-config
spec:
  # 自適應學習配置
  adaptive_learning:
    enabled: true
    learning_rate: 0.01
    batch_size: 100
    update_frequency: "1h"

    # 反射弧優化
    reflex_arc_optimization:
      enabled: true
      metrics:
        - "success_rate"
        - "latency"
        - "resource_usage"
      thresholds:
        min_success_rate: 0.90
        max_latency_ms: 100

    # 模式庫更新
    pattern_library_update:
      enabled: true
      confidence_threshold: 0.80
      auto_add_patterns: true
      max_patterns: 1000

  # 細胞分化配置
  cell_differentiation:
    enabled: true
    triggers:
      - type: "workload_pressure"
        threshold: 0.80
        action: "create_specialized_cell"

      - type: "new_pattern_detected"
        confidence_threshold: 0.85
        action: "create_pattern_handler_cell"

    specializations:
      - name: "security_specialist"
        events: ["security.*"]
        reflex_arcs: ["security-*"]

      - name: "compliance_specialist"
        events: ["compliance.*"]
        reflex_arcs: ["compliance-*"]

  # 記憶優化
  memory_optimization:
    enabled: true
    compression: true
    retention: "30d"
    archival:
      enabled: true
      threshold_age: "7d"
      storage_backend: "s3"
```

---

**下一部分**: Level 1 到 Level 2 升級通道設計

# 技術架構設計

## 整體架構概覽

本系統採用微內核結合外掛式模組的彈性拓展模式。API Gateway 搭配 WAF 與 OIDC 授權機制，統一承接外部請求並強化安全性。核心編排器 (Task Orchestrator) 透過排程器、外掛管理器與狀態機進行任務調度，各功能模組則以可插拔方式進行水平擴展，底層則串接資料與基礎設施服務。

```
┌─────────────────────────────────────────────────────────┐
│                API Gateway + WAF + OIDC                │
├─────────────────────────────────────────────────────────┤
│  Task Orchestrator (核心編排器)                        │
│  ├── Task Scheduler                                     │
│  ├── Plugin Manager                                     │
│  └── State Machine                                      │
├─────────────────────────────────────────────────────────┤
│  外掛式模組層                                           │
│  ├── Document Processor     ├── Knowledge Base         │
│  ├── RAG Decision Engine    ├── CI/CD Executor         │
│  └── Model Adapters         └── Workflow Connectors    │
├─────────────────────────────────────────────────────────┤
│  資料與基礎設施層                                       │
│  ├── Vector DB              ├── Object Storage         │
│  ├── Feature Store          ├── Message Queue          │
│  └── PostgreSQL             └── Policy Engine (OPA)    │
└─────────────────────────────────────────────────────────┘
```

## 微內核架構實作

### 核心編排器部署

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: task-orchestrator
spec:
  replicas: 3
  selector:
    matchLabels:
      app: task-orchestrator
  template:
    metadata:
      labels:
        app: task-orchestrator
    spec:
      containers:
        - name: orchestrator
          image: enterprise-ai/orchestrator:v1.0.0
          ports:
            - containerPort: 8080
          env:
            - name: PLUGIN_DISCOVERY_MODE
              value: 'kubernetes'
            - name: OPA_ENDPOINT
              value: 'http://opa-service:8181'
          volumeMounts:
            - name: plugin-config
              mountPath: /etc/plugins
```

### 外掛管理機制

```go
type PluginInterface interface {
    Execute(ctx context.Context, task *TaskSpec) (*Result, error)
    Validate(task *TaskSpec) error
    GetMetadata() PluginMetadata
}

type PluginManager struct {
    plugins map[string]PluginInterface
    registry PluginRegistry
}

func (pm *PluginManager) LoadPlugin(pluginType string) error {
    plugin, err := pm.registry.GetPlugin(pluginType)
    if err != nil {
        return fmt.Errorf("failed to load plugin %s: %v", pluginType, err)
    }
    pm.plugins[pluginType] = plugin
    return nil
}
```

## 多租戶隔離策略

### 命名空間隔離

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: tenant-{{.org_id}}-{{.project_id}}
  labels:
    org_id: '{{.org_id}}'
    project_id: '{{.project_id}}'
    managed-by: 'ai-platform'
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: tenant-isolation
  namespace: tenant-{{.org_id}}-{{.project_id}}
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              name: ai-platform-system
```

### ABAC 資料分區

```json
{
  "tenant_context": {
    "org_id": "org-12345",
    "project_id": "proj-67890"
  },
  "data_partition_rules": {
    "vector_index": "org_id:{{org_id}}:project_id:{{project_id}}",
    "object_storage": "bucket-{{org_id}}/{{project_id}}/",
    "database_filter": "WHERE org_id = $1 AND project_id = $2"
  }
}
```

## API Gateway 與安全防護

### Kong Gateway 配置

```yaml
apiVersion: configuration.konghq.com/v1
kind: KongPlugin
metadata:
  name: oidc-auth
plugin: oidc
config:
  issuer: 'https://idp.example.com'
  client_id: 'ai-platform-client'
  client_secret: '{{.CLIENT_SECRET}}'
  redirect_uri: 'https://ai-platform.example.com/auth/callback'
  scope: 'openid profile email'
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: ai-platform-gateway
  annotations:
    konghq.com/plugins: oidc-auth,rate-limiting,opa-authz
spec:
  rules:
    - host: ai-platform.example.com
      http:
        paths:
          - path: /api/v1/tasks
            pathType: Prefix
            backend:
              service:
                name: task-orchestrator
                port:
                  number: 8080
```

### WAF 防護規則

```yaml
apiVersion: configuration.konghq.com/v1
kind: KongPlugin
metadata:
  name: waf-protection
plugin: modsec
config:
  ruleset: 'OWASP-CRS-3.3'
  custom_rules:
    - 'SecRule ARGS "@detectSQLi" "id:1001,phase:2,block,msg:SQL Injection Detected"'
    - 'SecRule ARGS "@detectXSS" "id:1002,phase:2,block,msg:XSS Attack Detected"'
```

## 事件驅動架構

### 事件總線配置

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: kafka-config
data:
  server.properties: |
    broker.id=1
    listeners=PLAINTEXT://0.0.0.0:9092
    log.dirs=/var/lib/kafka/logs
    num.partitions=12
    default.replication.factor=3
    min.insync.replicas=2
---
apiVersion: kafka.strimzi.io/v1beta2
kind: KafkaTopic
metadata:
  name: ai-platform-events
spec:
  partitions: 12
  replicas: 3
  config:
    retention.ms: 604800000 # 7 days
    cleanup.policy: delete
```

### 事件處理模式

```go
type EventHandler struct {
    taskQueue chan TaskEvent
    auditLogger AuditLogger
    metricsCollector MetricsCollector
}

func (eh *EventHandler) HandleTaskEvent(event TaskEvent) error {
    // 記錄審計日誌
    auditEntry := AuditEntry{
        Timestamp: time.Now(),
        Actor: event.Actor,
        Action: event.Action,
        Resource: event.Resource,
        Outcome: event.Outcome,
        TraceID: event.TraceID,
        OrgID: event.OrgID,
        ProjectID: event.ProjectID,
    }

    if err := eh.auditLogger.Log(auditEntry); err != nil {
        return fmt.Errorf("audit logging failed: %v", err)
    }

    // 更新指標
    eh.metricsCollector.RecordTaskEvent(event)

    return nil
}
```

## 核心組件實作

第二階段聚焦於核心元件的行為定義與治理流程，確保任務執行、知識檢索與模型服務能在多租戶環境下協同運作並具備成本控管能力。

### Task Orchestrator 實作細節

#### 狀態機設計

狀態機負責限制任務流轉路徑並掛載每個狀態對應的處理器，避免任務進入非法狀態或遺漏必要的回呼。

```go
type TaskState int

const (
    TaskPending TaskState = iota
    TaskRunning
    TaskWaitingApproval
    TaskCompleted
    TaskFailed
    TaskCancelled
)

type TaskStateMachine struct {
    transitions map[TaskState][]TaskState
    handlers    map[TaskState]StateHandler
}

func NewTaskStateMachine() *TaskStateMachine {
    return &TaskStateMachine{
        transitions: map[TaskState][]TaskState{
            TaskPending:         {TaskRunning, TaskCancelled},
            TaskRunning:         {TaskWaitingApproval, TaskCompleted, TaskFailed},
            TaskWaitingApproval: {TaskRunning, TaskCancelled},
            TaskCompleted:       {},
            TaskFailed:          {TaskRunning, TaskCancelled},
            TaskCancelled:       {},
        },
        handlers: make(map[TaskState]StateHandler),
    }
}
```

#### 任務調度實作

排程器先向策略引擎驗證政策合規，再進行資源分配與入列，確保任務執行具備審批與資源保障。

```go
type TaskScheduler struct {
    queue        Queue
    workers      []*Worker
    policyEngine PolicyEngine
    resourcePool ResourcePool
}

func (ts *TaskScheduler) ScheduleTask(task *Task) error {
    // 檢查政策合規性
    if allowed, reason := ts.policyEngine.Evaluate(task); !allowed {
        return fmt.Errorf("task rejected by policy: %s", reason)
    }

    // 資源分配
    resources, err := ts.resourcePool.AllocateResources(task.ResourceRequirements)
    if err != nil {
        return fmt.Errorf("resource allocation failed: %v", err)
    }

    task.AllocatedResources = resources

    // 加入執行佇列
    return ts.queue.Enqueue(task)
}
```

#### 執行器框架

透過 ConfigMap 定義各執行器映像檔、資源範圍與自動擴縮策略，讓編排器能依工作型態指派至對應的處理集群。

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: executor-config
data:
  config.yaml: |
    executors:
      - name: document-processor
        image: ai-platform/document-processor:v1.0.0
        resources:
          requests:
            cpu: "500m"
            memory: "1Gi"
          limits:
            cpu: "2"
            memory: "4Gi"
        scaling:
          min_replicas: 2
          max_replicas: 10
          target_cpu_utilization: 70
      - name: rag-engine
        image: ai-platform/rag-engine:v1.0.0
        resources:
          requests:
            cpu: "1"
            memory: "2Gi"
            nvidia.com/gpu: "1"
          limits:
            cpu: "4"
            memory: "8Gi"
            nvidia.com/gpu: "1"
```

### RAG 治理與資料分區

該模組確保知識檢索遵循租戶隔離、資料治理與回應品質控管，涵蓋向量索引建立、檢索流程與策略規則。

#### 向量索引管理

向量索引管理器會在建立索引時以租戶維度命名資源，並且在 upsert 流程中要求呼叫端顯式提供 `org_id` 與 `project_id` 等租戶識別資訊，或傳入含有租戶上下文的參數，以避免依賴暫存狀態並強化治理可追蹤性。

```python
from typing import Dict, List, Optional

class TenantContext:
    def __init__(self, org_id: str, project_id: str):
        self.org_id = org_id
        self.project_id = project_id

class VectorIndexManager:
    def __init__(self, pinecone_api_key: str, environment: str):
        self.pinecone = pinecone
        pinecone.init(api_key=pinecone_api_key, environment=environment)

    def create_tenant_index(self, org_id: str, project_id: str, dimension: int = 1536):
        index_name = f"tenant-{org_id}-{project_id}"

        # 檢查索引是否已存在
        if index_name not in pinecone.list_indexes():
            pinecone.create_index(
                name=index_name,
                dimension=dimension,
                metric="cosine",
                metadata_config={
                    "indexed": ["org_id", "project_id", "doc_type", "access_level"]
                }
            )

        return pinecone.Index(index_name)

    def upsert_with_metadata(
        self,
        index,
        vectors: List[Dict],
        *,
        org_id: Optional[str] = None,
        project_id: Optional[str] = None,
        tenant_context: Optional[TenantContext] = None
    ):
        if tenant_context is not None:
            org_id = tenant_context.org_id
            project_id = tenant_context.project_id

        if not org_id or not project_id:
            raise ValueError("org_id and project_id are required for vector upserts")

        for vector in vectors:
            vector['metadata'] = vector.get('metadata') or {}
            # 強制加上租戶隔離標籤
            vector['metadata'].update({
                'org_id': org_id,
                'project_id': project_id,
                'timestamp': int(time.time())
            })

        index.upsert(vectors=vectors)
```

#### 知識檢索引擎

檢索流程包括租戶過濾、向量相似度查詢、重排序與提示構建，確保生成回應可追蹤來源並附上信心指標。

```python
class KnowledgeRetriever:
    def __init__(self, vector_store: VectorStore, llm_client: LLMClient):
        self.vector_store = vector_store
        self.llm_client = llm_client

    async def retrieve_and_generate(
        self,
        query: str,
        tenant_context: TenantContext,
        top_k: int = 5
    ) -> RAGResponse:
        # 步驟 1: 向量檢索
        search_filter = {
            "org_id": {"$eq": tenant_context.org_id},
            "project_id": {"$eq": tenant_context.project_id}
        }

        retrieved_docs = await self.vector_store.similarity_search(
            query=query,
            k=top_k,
            filter=search_filter
        )

        # 步驟 2: 重新排序
        reranked_docs = self._rerank_documents(query, retrieved_docs)

        # 步驟 3: 上下文生成
        context = self._build_context(reranked_docs)

        # 步驟 4: LLM 生成
        prompt = self._build_rag_prompt(query, context)
        response = await self.llm_client.generate(
            prompt=prompt,
            temperature=0.1,
            max_tokens=1024
        )

        return RAGResponse(
            answer=response.text,
            sources=reranked_docs,
            confidence_score=response.confidence,
            trace_id=generate_trace_id()
        )
```

#### 資料治理規則

透過 OPA Rego 規則宣告資料分類限制與管理員權限例外，並提供統一的拒絕原因回報。

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: data-governance-rules
data:
  rules.rego: |
    package ai_platform.data_governance

    # 預設拒絕策略
    default allow = false

    # 允許同組織內專案存取
    allow {
        input.user.org_id == input.resource.org_id
        input.user.project_id == input.resource.project_id
    }

    # 允許管理員跨專案存取
    allow {
        input.user.role == "admin"
        input.user.org_id == input.resource.org_id
    }

    # 資料分類存取控制
    allow {
        input.resource.classification == "public"
    }

    deny_reason := "Access denied: insufficient privileges" {
        not allow
    }
```

### Model Gateway 設計

模型閘道以統一介面整合不同供應商的模型服務，提供路由、容錯與成本追蹤功能，便於平台中央化治理。

#### 模型適配器架構

```go
type ModelAdapter interface {
    GenerateText(ctx context.Context, prompt string, options GenerateOptions) (*GenerateResponse, error)
    GetModelInfo() ModelInfo
    HealthCheck() error
}

type OpenAIAdapter struct {
    client *openai.Client
    config OpenAIConfig
}

func (oa *OpenAIAdapter) GenerateText(
    ctx context.Context,
    prompt string,
    options GenerateOptions,
) (*GenerateResponse, error) {
    resp, err := oa.client.CreateChatCompletion(
        ctx,
        openai.ChatCompletionRequest{
            Model: oa.config.Model,
            Messages: []openai.ChatCompletionMessage{
                {
                    Role:    openai.ChatMessageRoleUser,
                    Content: prompt,
                },
            },
            Temperature: options.Temperature,
            MaxTokens:   options.MaxTokens,
        },
    )

    if err != nil {
        return nil, fmt.Errorf("OpenAI API error: %v", err)
    }

    // 確保回應內至少包含一個選項，避免存取超出索引範圍。
    if len(resp.Choices) == 0 {
        return nil, fmt.Errorf("OpenAI API returned no choices")
    }

    choice := resp.Choices[0]

        ModelName:  resp.Model,
    }, nil
}
```

#### 模型路由與負載均衡

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: model-gateway-config
data:
  config.yaml: |
    model_routes:
      gpt-4:
        providers:
          - name: openai-primary
            endpoint: "https://api.openai.com/v1"
            weight: 80
            rate_limit: 1000
          - name: azure-openai-backup
            endpoint: "https://ai-platform.openai.azure.com"
            weight: 20
            rate_limit: 500
        fallback_strategy: "round_robin"

      claude-3:
        providers:
          - name: anthropic-primary
            endpoint: "https://api.anthropic.com/v1"
            weight: 100
            rate_limit: 800

    circuit_breaker:
      failure_threshold: 5
      recovery_timeout: 30s
      half_open_max_calls: 3
```

#### 成本追蹤與預算控制

```go
type CostTracker struct {
    db         *sql.DB
    budgetDB   BudgetDatabase
    prometheus prometheus.Gatherer
}

func (ct *CostTracker) TrackUsage(
    ctx context.Context,
    tenantID string,
    modelName string,
    tokenUsage int,
    requestCost float64,
) error {
    if err != nil {
        tx.Rollback()
        return err
    }

    budget, err := ct.budgetDB.GetBudget(tenantID)
    if err != nil {
        tx.Rollback()
        return err
    }

    prospectiveTotal := currentUsage + requestCost
    if prospectiveTotal > budget.Limit {
            prospectiveTotal, budget.Limit)
    }

    // 預算允許時才寫入使用紀錄，確保比較的總額未被重複加總
        INSERT INTO usage_tracking
        (tenant_id, model_name, token_count, cost, timestamp)
        VALUES ($1, $2, $3, $4, NOW())
    `, tenantID, modelName, tokenUsage, requestCost); err != nil {
        tx.Rollback()
        return fmt.Errorf("failed to track usage: %w", err)
    }

    return tx.Commit()
}
```

上述交易化實作中的 `getCurrentMonthUsageForUpdate` 會使用 `SELECT ... FOR UPDATE` 方式鎖定當月累計紀錄，確保在同一交易內取得的基準值不會在寫入前被其他請求竄改。

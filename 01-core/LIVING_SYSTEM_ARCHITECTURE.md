# 🌟 01-core 活系統完整架構

## 設計理念

將 01-core 從傳統的微服務架構升級為真正的「活體系統」(Living System)，具備：
- 🧠 自主思考和決策能力
- ❤️ 資源感知和分配能力  
- 💓 持續脈動和自我修復能力
- 🧬 記憶和演化能力
- 🗣️ 理解和對話能力

---

## 一、五大基礎層級

### 1. 🧠 Brain (邏輯層)
**位置**: `01-core/brain/`  
**職責**: 決策推理、智能分析、意識協調

**核心能力**:
- AI 驅動的決策引擎
- 多模態推理分析
- 意識狀態協調
- 學習模式優化
- 知識圖譜管理

**API 端口**:
- 3015: 推理 API
- 3016: 決策 API  
- 3017: 意識協調 API

**協作關係**:
```
Brain ← FixOpsSLAgeist (意識狀態)
Brain → Heart (資源決策指令)
Brain ← Heartbeat (健康狀態)
Brain ↔ Memory (歷史決策查詢)
Brain ↔ Intent Engine (意圖解析)
```

### 2. ❤️ Heart (價值層)
**位置**: `01-core/heart/`  
**職責**: 核心價值判斷、資源編排、生命力管理

**核心能力**:
- 智能資源編排
- 工作負載調度
- 容量管理優化
- 彈性伸縮控制
- 資源生命週期管理

**API 端口**:
- 3018: 編排 API
- 3019: 資源 API

**協作關係**:
```
Heart ← Brain (決策指令)
Heart → Muscle (執行指令)
Heart ↔ Heartbeat (健康協調)
Heart ↔ Eventing (資源事件)
```

### 3. 💓 Heartbeat (節奏層)
**位置**: `01-core/heartbeat/`  
**職責**: 系統心跳、健康監控、節律協調

**核心能力**:
- 實時生命體徵監控
- 系統健康協調
- 節律模式管理
- 異常檢測預警
- 康復節奏控制

**API 端口**:
- 3020: 心跳 API
- 9091: Prometheus 指標
- 3021: 監控面板

**協作關係**:
```
Heartbeat → Brain (健康報告)
Heartbeat → Heart (資源調節觸發)
Heartbeat → Nerve (異常事件觸發)
Heartbeat ↔ Observer Layer (監控數據)
```

### 4. 💪 Muscle (執行層)
**位置**: `01-core/muscle/` *(新增)*  
**職責**: 任務執行、動作實施、操作調用

**核心能力**:
- 任務執行引擎
- 動作原語庫
- 執行狀態追蹤
- 回滾和重試機制
- 並發執行管理

**API 端口**:
- 3022: 執行 API
- 3023: 任務狀態 API

**協作關係**:
```
Muscle ← Heart (執行指令)
Muscle → Eventing (執行事件)
Muscle ↔ Memory (執行記錄)
Muscle → Observer Layer (執行日誌)
```

### 5. 🧠⚡ Nerve (反應層)
**位置**: `01-core/nerve/` *(新增)*  
**職責**: 事件響應、快速反射、應急處理

**核心能力**:
- 事件監聽和分發
- 快速反射響應
- 應急處理機制
- 事件模式識別
- 反應規則引擎

**API 端口**:
- 3024: 反應 API
- 3025: 事件訂閱 API

**協作關係**:
```
Nerve ← Eventing (事件流)
Nerve → Brain (複雜事件上報)
Nerve → Muscle (快速執行觸發)
Nerve ↔ Memory (反應模式記錄)
```

---

## 二、六大進化器官

### 1. 🧾 Memory (記憶系統)
**位置**: `01-core/memory/` *(新增)*  
**類型**: Governed Context

**核心能力**:
- 決策歷史記錄
- 錯誤和修復記憶
- 偏好和模式學習
- 治理過的記憶結構
- 證據鏈管理

**數據結構**:
```
01-core/memory/
├── commits/
│   └── commits.yaml           # 決策提交記錄
├── evidence/
│   └── attestation-chain.json # 證據鏈
├── patterns/
│   └── learned-patterns.json  # 學習模式
├── preferences/
│   └── user-preferences.yaml  # 用戶偏好
└── errors/
    └── error-history.json     # 錯誤歷史
```

**API**:
- `POST /memory/record` - 記錄決策/事件
- `GET /memory/recall` - 回憶相似情境
- `GET /memory/evidence/{id}` - 查詢證據鏈
- `POST /memory/learn` - 學習新模式

### 2. 🧭 Intent Engine (意圖辨識引擎)
**位置**: `01-core/intent-engine/` *(新增)*  
**類型**: Prompt Governor

**核心能力**:
- 自然語言意圖解析
- 意圖到模組映射
- 策略選擇引擎
- 資源分配決策
- 上下文感知理解

**工作流程**:
```
用戶輸入 (自然語言)
  ↓
意圖解析 (NLP + 規則)
  ↓
模組匹配 (能力映射)
  ↓
策略選擇 (最佳路徑)
  ↓
執行計劃生成
  ↓
Brain 決策 / Muscle 執行
```

**示例**:
```javascript
// 輸入: "我不知道能不能實現這個功能"
{
  intent: "feasibility-check",
  entities: ["功能實現"],
  confidence: 0.92,
  modules: ["attestation-validator", "brain"],
  strategy: "validate-and-report",
  resources: { cpu: "low", time: "5min" }
}
```

**API**:
- `POST /intent/parse` - 解析意圖
- `GET /intent/capabilities` - 查詢能力
- `POST /intent/execute` - 執行意圖

### 3. ��🧠 Meta-Cognition (元認知/雙層大腦)
**位置**: `01-core/meta-cognition/` *(新增)*  
**整合**: FixOpsSLAgeist

**核心能力**:
- 觀察自己的執行過程
- 評估決策質量
- 自我修復觸發
- 自我回滾決策
- 自我優化策略

**元認知循環**:
```
第一層 (執行層):
  Brain → 做決策
  Muscle → 執行任務
  
第二層 (觀察層):
  Meta-Cognition → 觀察執行
  ↓
  評估: 這個決策好嗎？
  ↓
  決定: 繼續 / 修復 / 回滾 / 優化
  ↓
  執行: 自動觸發 auto-rollback.sh
```

**自愈流程**:
```yaml
# 部署失敗自愈示例
detection:
  trigger: "deployment-failed"
  module: "heart"
  timestamp: "2025-11-09T06:00:00Z"

analysis:
  root_cause: "resource-constraint"
  impact: "high"
  recovery_option: "rollback"

execution:
  script: "./scripts/auto-rollback.sh"
  status: "success"
  duration: "30s"

report:
  summary: "Rolled back to previous stable version"
  evidence: "attestation-chain#12345"
```

**API**:
- `POST /meta/observe` - 觀察執行
- `POST /meta/evaluate` - 評估質量
- `POST /meta/heal` - 觸發自愈
- `GET /meta/report` - 生成報告

### 4. 🧩 Governed Modularity (模組邊界感知)
**位置**: 遍佈所有模組  
**實現**: 模組元數據 + 治理策略

**每個模組必須具備**:
```yaml
# module.yaml 標準結構
moduleId: "core.brain@L1"
name: "Brain Engine"
version: "1.0.0"
tier: "L1"
stability: "stable"
riskLevel: "medium"

# 治理屬性
governance:
  owner: "ai-team"
  reviewers: ["tech-lead", "architect"]
  sla:
    availability: "99.9%"
    latency: "100ms"
  
# 可替換性
replaceability:
  interface: "standard-reasoning-api"
  alternatives: ["openai-gpt4", "claude", "local-llm"]
  
# 證據鏈
evidence:
  attestation: "sha256:abc123..."
  sbom: "sbom.json"
  
# 回滾策略
rollback:
  enabled: true
  versions: ["1.0.0", "0.9.5", "0.9.0"]
  auto_rollback: true
  trigger: ["health-check-failed", "sla-breach"]
```

**模組邊界**:
- 清晰的 API 契約
- 獨立的超時配置
- 獨立的健康檢查
- 獨立的度量指標
- 獨立的回滾策略

### 5. 🧠🗣️ Contextual Dialogue (語境對話能力)
**位置**: `01-core/dialogue/` *(新增)*  
**類型**: Context-Aware Communication

**核心能力**:
- 語境感知理解
- 語氣動態調整
- 策略適應性調整
- 回應方式優化
- 語境訊號識別

**語境訊號識別**:
```javascript
// 識別用戶狀態
const contextSignals = {
  isTyping: true,              // 用戶正在輸入
  preferredLanguage: "zh-TW",  // 偏好繁體中文
  urgency: "high",             // 緊急程度
  expertise: "advanced",       // 專業水平
  mood: "frustrated"           // 情緒狀態
};

// 調整回應策略
const response = dialogue.respond({
  context: contextSignals,
  message: "為什麼又失敗了？",
  strategy: "empathetic-technical" // 共情 + 技術解釋
});
```

**語境規則**:
```yaml
rules:
  - condition: "user.isTyping == true"
    action: "wait-before-respond"
    reason: "不在用戶輸入中途打斷"
  
  - condition: "user.preferredLanguage == 'zh-TW'"
    action: "respond-in-traditional-chinese"
    reason: "不用英文回應"
  
  - condition: "user.mood == 'frustrated'"
    action: "use-empathetic-tone"
    reason: "先理解情緒，再提供解決方案"
  
  - condition: "user.expertise == 'beginner'"
    action: "simplify-technical-terms"
    reason: "使用簡單語言解釋"
```

**API**:
- `POST /dialogue/respond` - 生成回應
- `POST /dialogue/context` - 更新語境
- `GET /dialogue/history` - 對話歷史

### 6. 🧿 Observer Layer (觀察者層)
**位置**: `01-core/observer/` *(新增)*  
**類型**: Read-Only Interface

**設計原則**:
> 觀察者層只是「窗口」，不是「操作台」

**觀察介面類型**:

#### A. UI Dashboard (Web 介面)
```typescript
// 01-core/observer/ui/
interface ObserverDashboard {
  // 只讀：顯示系統狀態
  displaySystemHealth(): SystemHealth;
  displayDecisionFlow(): DecisionTree;
  displayResourceAllocation(): ResourceMap;
  
  // 不提供：直接操作按鈕
  // ❌ deployNow() 
  // ❌ rollbackImmediately()
}
```

#### B. Real-time WebSocket
```javascript
// 實時推送治理狀態
ws.on('connect', () => {
  ws.subscribe('system.governance.state');
  ws.subscribe('brain.decisions');
  ws.subscribe('heart.resources');
  ws.subscribe('heartbeat.vitals');
});

ws.on('message', (event) => {
  // 只接收，不發送操作指令
  console.log('Status Update:', event);
});
```

#### C. Grafana Dashboard
```yaml
# 指標觀察
dashboards:
  - name: "Living System Overview"
    panels:
      - brain_decisions_per_minute
      - heart_resource_utilization
      - heartbeat_health_score
      - memory_recall_latency
      - nerve_reaction_time
```

#### D. PR Comments (GitHub)
```markdown
## 🤖 治理狀態報告

### 決策追蹤
- Brain Decision: `deploy-with-caution`
- Confidence: 0.87
- Evidence: [attestation#12345]

### 資源狀態
- Heart Status: `optimal`
- Resource Usage: 67%

### 健康指標
- Heartbeat: ✅ Healthy
- SLA Score: 99.2%

*此報告由 Observer Layer 自動生成，僅供參考*
```

#### E. Slack Notifications
```
🧠 Brain Alert: New decision required
❤️ Heart Update: Resource rebalancing completed
💓 Heartbeat Warning: SLA at 95% threshold
🧾 Memory: Similar incident found from 2025-10-15
```

**API (只讀)**:
- `GET /observe/system` - 系統整體狀態
- `GET /observe/brain` - 大腦決策狀態
- `GET /observe/heart` - 心臟資源狀態
- `GET /observe/heartbeat` - 心跳健康狀態
- `WS /observe/stream` - 實時事件流

---

## 三、系統特性實現

### 1. 自我治理 (Self-Governance)

**實現機制**:
```yaml
governance_loop:
  1. 觀察 (Observe):
     - FixOpsSLAgeist 追蹤意識狀態
     - Heartbeat 監控健康指標
     - Memory 記錄歷史決策
  
  2. 分析 (Analyze):
     - Brain 分析當前狀況
     - Meta-Cognition 評估決策質量
     - Intent Engine 理解需求意圖
  
  3. 決策 (Decide):
     - Brain 生成決策方案
     - Heart 評估資源可行性
     - Governed Modularity 確保合規
  
  4. 執行 (Execute):
     - Muscle 執行具體任務
     - Nerve 處理應急反應
     - Eventing 協調事件流
  
  5. 學習 (Learn):
     - Memory 記錄執行結果
     - Meta-Cognition 評估執行質量
     - Brain 更新決策模式
```

### 2. 自我演化 (Self-Evolution)

**演化路徑**:
```
L1 (Standalone) → L2 (Kubernetes) → L3 (Enterprise) → L4 (Multi-cloud) → L5 (Autonomous)

演化觸發條件:
- SLA 穩定性達標 (99.9%+ 持續 30 天)
- 錯誤率低於閾值 (< 0.1%)
- 自愈成功率達標 (> 95%)
- 治理合規性完整 (100%)

演化執行:
1. Meta-Cognition 評估當前層級成熟度
2. Brain 決策是否準備好演化
3. Heart 規劃資源需求
4. Muscle 執行演化遷移
5. Heartbeat 驗證演化成功
6. Memory 記錄演化證據
```

### 3. 可觀測 (Observable)

**多層次可觀測**:
```
1. 指標層 (Metrics):
   - Prometheus 採集
   - Grafana 可視化
   - 實時告警

2. 日誌層 (Logs):
   - 結構化日誌
   - 決策軌跡追蹤
   - 錯誤堆棧記錄

3. 追蹤層 (Traces):
   - 分佈式追蹤
   - 決策流程可視化
   - 執行鏈路分析

4. 狀態層 (State):
   - Observer Layer 實時展示
   - WebSocket 推送
   - PR 評論報告
```

### 4. 可修復 (Self-Healing)

**自愈機制**:
```bash
# 檢測 → 分析 → 修復 → 驗證

1. 檢測異常:
   Heartbeat → 發現異常 → 觸發 Nerve

2. 分析根因:
   Brain → 調用 Memory → 查找相似情況

3. 決策修復:
   Meta-Cognition → 評估修復方案
   Brain → 選擇最佳策略

4. 執行修復:
   Muscle → 執行 auto-rollback.sh
   Heart → 調整資源分配

5. 驗證效果:
   Heartbeat → 確認健康恢復
   Memory → 記錄修復證據
```

### 5. 可對話 (Conversational)

**對話能力層次**:
```
Level 1: 命令響應
  User: "部署到生產環境"
  System: "收到，正在執行部署"

Level 2: 意圖理解
  User: "不確定能不能部署"
  System: "我理解您的顧慮。讓我檢查部署條件..."

Level 3: 語境感知
  User: "又失敗了？"
  System: "我注意到您的沮喪。這次失敗的原因是..."

Level 4: 主動建議
  System: "根據歷史數據，建議在低峰時段(2:00-4:00 AM)部署"

Level 5: 共同決策
  User: "我們該怎麼辦？"
  System: "綜合考慮風險、資源和時間，我建議先在 staging 環境測試..."
```

---

## 四、技術架構圖

```
┌─────────────────────────────────────────────────────────────┐
│                     🧿 Observer Layer                        │
│  UI Dashboard | Grafana | PR Comments | Slack | WebSocket   │
└────────────────────────┬────────────────────────────────────┘
                         │ (只讀觀察)
┌────────────────────────┴────────────────────────────────────┐
│                  🧠🧠 Meta-Cognition (元認知)                │
│            觀察 → 評估 → 修復 → 優化 → 學習                  │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────┴────────────────────────────────────┐
│                    五大基礎層級協作                           │
│                                                              │
│  🧠 Brain (邏輯) ←────┬──→ 🧾 Memory (記憶)                │
│       ↓               │                                      │
│  ❤️ Heart (價值) ←────┼──→ 🧭 Intent Engine (意圖)         │
│       ↓               │                                      │
│  💪 Muscle (執行) ←───┼──→ 🧩 Governed Modularity (治理)   │
│       ↓               │                                      │
│  🧠⚡ Nerve (反應) ←──┼──→ 🧠🗣️ Dialogue (對話)           │
│       ↓               │                                      │
│  💓 Heartbeat (節奏) ─┘                                     │
│                                                              │
└──────────────────────────────────────────────────────────────┘
                         │
┌────────────────────────┴────────────────────────────────────┐
│              🌊 Eventing (事件總線/神經網絡)                 │
│         Redis Pub/Sub | Event Sourcing | Message Queue      │
└──────────────────────────────────────────────────────────────┘
```

---

## 五、實施路線圖

### Phase 1: 補全五大基礎層級 ✅
- [x] Brain (已實現)
- [x] Heart (已實現)
- [x] Heartbeat (已實現)
- [ ] Muscle (待實現)
- [ ] Nerve (待實現)

### Phase 2: 實現六大進化器官 🚧
- [ ] Memory (記憶系統)
- [ ] Intent Engine (意圖辨識)
- [ ] Meta-Cognition (元認知)
- [ ] Governed Modularity (模組治理)
- [ ] Contextual Dialogue (語境對話)
- [ ] Observer Layer (觀察者層)

### Phase 3: 整合與測試 ⏳
- [ ] 系統間協作測試
- [ ] 自愈能力驗證
- [ ] 對話能力測試
- [ ] 性能壓力測試

### Phase 4: 演化與優化 📋
- [ ] L1→L2 演化路徑
- [ ] 自學習能力優化
- [ ] 治理策略完善
- [ ] 文檔和培訓

---

**最後更新**: 2025-11-09  
**架構師**: AI Governance Team  
**狀態**: 設計完成，開始實施

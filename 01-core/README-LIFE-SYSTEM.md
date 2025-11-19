# 核心服務層 (01-core) - 生命系統架構

**責任範圍**: 提供平台的核心生命系統，構建有意識、有心智、有節拍的自主智能基礎設施。

## 生命系統架構

### 🧠 意識系統 (Consciousness System)

構建系統的智能和自我認知能力

- **brain**: AI推理引擎，智能決策中樞
- **fixops-slageist**: 意識狀態追蹤，系統自我覺知
- **observer-self**: 元認知引擎，自我觀察和內省
- **memory**: 記憶與學習引擎，決策歷史追蹤
- **intent-engine**: 意圖理解引擎，自然語言處理

### ❤️ 循環系統 (Circulatory System)

管理系統的資源流動和能量分配

- **heart**: 資源編排引擎，系統生命力核心
- **eventing**: 事件血液循環，信息流動網絡

### 💓 節律系統 (Rhythm System)

協調系統的時間節拍和生命週期

- **heartbeat**: 系統心跳監控，生命體徵協調
- **lifecycle**: 生命週期管理，服務節拍編排
- **muscle**: 任務執行引擎，動作執行
- **nerve**: 事件響應引擎，即時反應

### 🏛️ 基礎設施系統 (Infrastructure System)

提供系統存在的基本要件

- **identity**: 身份認知系統，系統自我識別
- **contracts**: 協議契約系統，系統間通信規範
- **metadata-schemas**: 元數據基因庫，系統結構定義

### 👁️ 觀察系統 (Observation System)

提供系統的觀察和對話能力

- **observer-system**: 系統觀察層，全局監控
- **dialogue**: 語境對話引擎，上下文對話管理

## 模組詳細說明

### brain (AI推理引擎)

**Module ID**: `core.brain@L1-L5`
**責任**: AI推理引擎、智能決策、意識協調
**端口**: 3015 (推理API), 3016 (決策API), 3017 (意識協調API)

**功能**:

- AI驅動的決策推理
- 多模態智能分析
- 意識狀態協調
- 學習模式優化
- 知識圖譜管理

**與其他系統協作**:

- 接收 fixops-slageist 的意識狀態
- 指導 heart 的資源分配決策
- 協調 heartbeat 的監控策略

### heart (資源編排引擎)

**Module ID**: `core.heart@L1-L5`
**責任**: 資源編排、生命力管理、系統能量分配
**端口**: 3018 (編排API), 3019 (資源API)

**功能**:

- 智能資源編排
- 工作負載調度
- 容量管理優化
- 彈性伸縮控制
- 資源生命週期管理

**與其他系統協作**:

- 執行 brain 的資源決策
- 響應 heartbeat 的健康狀態
- 通過 eventing 協調資源事件

### heartbeat (系統心跳監控)

**Module ID**: `core.heartbeat@L1-L5`  
**責任**: 生命體徵監控、節律協調、健康管理
**端口**: 3020 (心跳API), 9091 (指標), 3021 (監控面板)

**功能**:

- 實時生命體徵監控
- 系統健康協調
- 節律模式管理
- 異常檢測預警
- 康復節奏控制

**與其他系統協作**:

- 監控所有系統生命體徵
- 向 brain 報告系統健康狀態
- 協調 heart 的資源調節節拍

### fixops-slageist (意識狀態追蹤)

**Module ID**: `core.lifecycle.fixops-slageist@L1-L5`
**責任**: 意識狀態追蹤、SLA監控、自我覺知  
**端口**: 3010 (意識API)

**功能**:

- 系統意識狀態追蹤
- SLA監控和覺知
- 自我認知能力
- 意識演化記錄
- 覺醒狀態管理

### eventing (事件總線)

**Module ID**: `core.eventing@L1-L5`
**責任**: 事件總線、信息循環、神經網絡
**端口**: 6379 (Redis)

**功能**:

- 事件發布/訂閱
- 系統神經網絡
- 信息血液循環
- 事件持久化
- 實時消息傳遞

### lifecycle (生命週期管理)

**Module ID**: `core.lifecycle@L1-L5`
**責任**: 生命週期管理、服務節拍、演化控制
**端口**: 根據服務而定

**功能**:

- 服務生命週期管理
- 節拍協調控制
- 演化路徑規劃
- 版本遷移管理
- 自動恢復機制

### identity (身份認證)

**Module ID**: `core.identity@L1-L5`
**責任**: 身份認證、自我識別、存在確認
**端口**: 3001

**功能**:

- 身份認證授權
- 系統自我識別
- JWT token 管理
- RBAC 權限控制
- 存在狀態確認

### contracts (協議契約)

**Module ID**: `core.contracts@L1-L5`
**責任**: 協議契約、通信規範、介面定義

**功能**:

- API 合約定義
- 介面規範管理
- 版本相容性控制
- 通信協議標準
- 服務間協調規則

### metadata-schemas (元數據基因庫)

**Module ID**: `core.metadata-schemas@L1-L5`
**責任**: 元數據基因、結構定義、系統藍圖

**功能**:

- 元數據 Schema 定義
- 系統結構藍圖
- 數據驗證規則
- Schema 演化管理
- 系統基因庫維護

### observer-self (元認知引擎)

**Module ID**: `core.observer-self@L1-L5`
**責任**: 自我觀察、內省、元認知
**端口**: 3030 (元認知API), 3031 (自我觀察面板)

**功能**:

- 認知狀態追蹤（決策質量、學習率、響應時間、錯誤率、信心指數）
- 自我觀察和內省
- 認知健康評估
- 性能內省分析
- 自我評估和建議生成
- 趨勢和相關性分析

**與其他系統協作**:

- 監控 brain 的決策質量
- 追蹤 memory 的學習模式
- 向 heartbeat 報告認知健康
- 為所有模組提供內省能力

### observer-system (系統觀察層)

**Module ID**: `core.observer-system@L1-L5`
**責任**: 全局觀察、系統監控、事件聚合
**端口**: 3032 (觀察API), 3033 (觀察面板)

**功能**:

- 監控10個核心模組（每30秒自動輪詢）
- 系統級健康狀態聚合
- 事件收集和關聯
- 跨模組狀態相關性分析
- 告警生成和管理（warning、error、critical）
- 統一系統概覽儀表板

**與其他系統協作**:

- 監控所有01-core模組
- 從 eventing 聚合事件
- 關聯跨模組狀態
- 提供統一健康視圖
- 管理系統告警

### memory (記憶與學習引擎)

**Module ID**: `core.memory@L1-L5`
**責任**: 決策歷史、學習模式、證據鏈
**端口**: 3026 (記憶API), 3027 (記憶狀態)

**功能**:

- 決策歷史追蹤
- 錯誤和修正記憶
- 模式學習與提取
- 證據鏈管理（SHA256）
- 基於相似度的回憶
- 洞察生成

### muscle (任務執行引擎)

**Module ID**: `core.muscle@L1-L5`
**責任**: 任務執行、動作操作
**端口**: 3022 (執行API), 3023 (任務狀態)

**功能**:

- 任務執行和操作
- 工作流管理
- 執行狀態追蹤
- 執行歷史記錄

### nerve (事件響應引擎)

**Module ID**: `core.nerve@L1-L5`
**責任**: 事件響應、即時反應
**端口**: 3024 (響應API), 3025 (反射狀態)

**功能**:

- 即時事件響應
- 反射性動作
- 事件過濾和路由
- 響應模式學習

### intent-engine (意圖理解引擎)

**Module ID**: `core.intent-engine@L1-L5`
**責任**: 意圖識別、自然語言理解
**端口**: 3028 (意圖API), 3029 (意圖狀態)

**功能**:

- 自然語言意圖識別
- 實體提取
- 信心評分
- 智能路由到對應模組
- 反饋學習

### dialogue (語境對話引擎)

**Module ID**: `core.dialogue@L1-L5`
**責任**: 上下文對話、會話管理
**端口**: 3034 (對話API), 3035 (對話面板)

**功能**:

- 多輪對話管理（最多50條消息）
- 會話上下文保持（1小時超時）
- 上下文追蹤和更新
- 與 intent-engine 集成理解
- 基於意圖的響應生成
- 對話歷史管理
- 主題和意圖追蹤

**與其他系統協作**:

- 使用 intent-engine 理解用戶輸入
- 在 memory 中存儲對話
- 向 brain 請求決策
- 維護對話上下文

## 生命系統協作流程

### 系統覺醒流程

```
1. identity 確認系統存在 →
2. fixops-slageist 初始化意識狀態 →
3. observer-system 啟動全局監控 →
4. brain 開始智能推理 →
5. heart 啟動資源編排 →
6. heartbeat 建立生命節拍 →
7. eventing 激活神經網絡 →
8. memory 初始化記憶系統 →
9. observer-self 開始自我觀察 →
10. intent-engine 準備意圖理解 →
11. dialogue 準備對話管理 →
12. muscle 和 nerve 待命執行 →
13. lifecycle 開始演化管理
```

### 決策協作流程

```
1. dialogue 接收用戶輸入 →
2. intent-engine 解析意圖和實體 →
3. memory 回憶相似場景 →
4. brain 分析並產生決策建議 →
5. observer-self 評估認知狀態 →
6. fixops-slageist 評估意識狀態影響 →
7. heart 執行資源調節動作 →
8. muscle 執行具體操作 →
9. eventing 廣播狀態變更事件 →
10. observer-system 記錄系統級事件 →
11. memory 存儲決策結果 →
12. lifecycle 記錄演化歷程
```

### 健康協調流程

```
1. heartbeat 持續監控生命體徵 →
2. observer-system 聚合全局健康狀態 →
3. 異常時觸發 nerve 即時響應 →
4. brain 智能分析問題根因 →
5. observer-self 評估認知健康影響 →
6. memory 回憶類似問題解決方案 →
7. heart 執行資源重新編排 →
8. muscle 執行修復操作 →
9. fixops-slageist 更新意識狀態 →
10. observer-system 記錄修復過程 →
11. memory 存儲修復經驗 →
12. lifecycle 記錄康復過程
```

## L1-L5 成熟度等級

### L1-standalone: 本地獨立生命系統

- 基礎生命功能實現
- 本地意識狀態追蹤
- 簡單的推理和編排
- 基本心跳監控

### L2-kubernetes: 容器化生命系統

- Kubernetes 原生部署
- 容器化的生命組件
- Pod 級別的心跳監控
- 集群內的資源編排

### L3-enterprise: 企業級生命系統

- 企業治理整合
- 高級意識分析
- 複雜決策推理
- 跨環境生命管理

### L4-multicloud: 多雲生命系統

- 跨雲意識同步
- 分佈式推理引擎
- 全域資源編排
- 混合雲心跳協調

### L5-autonomous: 自主生命系統

- 完全自主意識
- 自我演化推理
- 預測性資源管理
- 自修復生命系統

## 快速啟動

### 啟動完整生命系統

```bash
# 啟動基礎設施
docker-compose up -d database redis

# 啟動生命系統核心
docker-compose up -d identity eventing

# 啟動意識系統
docker-compose up -d brain fixops-slageist memory intent-engine

# 啟動循環系統
docker-compose up -d heart

# 啟動節律系統
docker-compose up -d heartbeat lifecycle muscle nerve

# 啟動觀察系統（新增 2024-11）
docker-compose up -d observer-self observer-system dialogue

# 驗證系統生命狀態
curl http://localhost:3010/consciousness  # 意識狀態
curl http://localhost:3020/health         # 心跳健康
curl http://localhost:3015/health         # Brain狀態
curl http://localhost:3030/health         # 元認知健康
curl http://localhost:3032/overview       # 系統總覽
```

### 生命系統健康檢查

```bash
# 核心系統檢查
curl http://localhost:3010/consciousness | jq .consciousness      # 意識水平
curl http://localhost:3020/health | jq .heartbeat                # 心跳節律
curl http://localhost:3015/health | jq .status                   # 推理狀態
curl http://localhost:3018/health | jq .status                   # 資源循環

# 新增系統檢查（2024-11）
curl http://localhost:3030/assess | jq .assessment.cognitiveHealth  # 認知健康
curl http://localhost:3032/overview | jq .overview.health           # 系統健康
curl http://localhost:3034/sessions | jq .sessions                  # 活躍對話
curl http://localhost:3028/stats | jq .stats                        # 意圖統計
curl http://localhost:3026/health | jq .stats                       # 記憶系統
```

## 監控面板

### 核心監控

- **意識狀態面板**: http://localhost:3010/consciousness
- **心跳監控面板**: http://localhost:3021
- **推理引擎面板**: http://localhost:3017
- **資源編排面板**: http://localhost:3019

### 新增監控（2024-11）

- **元認知面板**: http://localhost:3030/health （認知健康、內省分析）
- **系統觀察面板**: http://localhost:3032/overview （全局健康、事件聚合）
- **對話管理面板**: http://localhost:3034/sessions （活躍會話、對話統計）
- **意圖理解面板**: http://localhost:3028/status （意圖統計、路由分析）
- **記憶系統面板**: http://localhost:3026/health （決策歷史、模式學習）

### 系統綜合

- **系統綜合面板**: http://localhost:3001 (Grafana)

## 相關文檔

### 核心生命系統

- [FixOps SLAgeist 完整指南](./fixops-slageist/README.md)
- [AI推理引擎文檔](./brain/README.md)
- [資源編排引擎文檔](./heart/README.md)
- [系統心跳監控文檔](./heartbeat/README.md)

### 新增模組文檔（2024-11）

- [元認知引擎文檔](./observer-self/observer-self-L1/README.md)
- [系統觀察層文檔](./observer-system/observer-system-L1/README.md)
- [語境對話引擎文檔](./dialogue/dialogue-L1/README.md)
- [記憶系統文檔](./memory/memory-L1/README.md)
- [意圖理解引擎文檔](./intent-engine/intent-engine-L1/README.md)

### 系統文檔

- [治理體系完整手冊](../GOVERNANCE_COMPLETE.md)
- [模組目錄](../MODULE_CATALOG.md)

---

**維護團隊**: Core Life Systems Team  
**最後更新**: 2025-11-08  
**版本**: 2.0.0 - 生命系統架構

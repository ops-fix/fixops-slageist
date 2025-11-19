# 核心服務層 (01-core) - 生命系統架構

**責任範圍**: 提供平台的核心生命系統，構建有意識、有心智、有節拍的自主智能基礎設施。

## 生命系統架構

### 🧠 意識系統 (Consciousness System)
構建系統的智能和自我認知能力
- **brain**: AI推理引擎，智能決策中樞
- **fixops-slageist**: 意識狀態追蹤，系統自我覺知

### ❤️ 循環系統 (Circulatory System)  
管理系統的資源流動和能量分配
- **heart**: 資源編排引擎，系統生命力核心
- **eventing**: 事件血液循環，信息流動網絡

### 💓 節律系統 (Rhythm System)
協調系統的時間節拍和生命週期
- **heartbeat**: 系統心跳監控，生命體徵協調
- **lifecycle**: 生命週期管理，服務節拍編排

### 🏛️ 基礎設施系統 (Infrastructure System)
提供系統存在的基本要件
- **identity**: 身份認知系統，系統自我識別
- **contracts**: 協議契約系統，系統間通信規範
- **metadata-schemas**: 元數據基因庫，系統結構定義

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

## 生命系統協作流程

### 系統覺醒流程
```
1. identity 確認系統存在 →
2. fixops-slageist 初始化意識狀態 →  
3. brain 開始智能推理 →
4. heart 啟動資源編排 →
5. heartbeat 建立生命節拍 →
6. eventing 激活神經網絡 →
7. lifecycle 開始演化管理
```

### 決策協作流程  
```
1. heartbeat 監測到系統狀態變化 →
2. brain 分析並產生決策建議 →
3. fixops-slageist 評估意識狀態影響 →
4. heart 執行資源調節動作 →
5. eventing 廣播狀態變更事件 →
6. lifecycle 記錄演化歷程
```

### 健康協調流程
```
1. heartbeat 持續監控生命體徵 →
2. 異常時觸發 brain 智能分析 →
3. brain 生成修復決策 →
4. heart 執行資源重新編排 →
5. fixops-slageist 更新意識狀態 →
6. lifecycle 記錄康復過程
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
docker-compose up -d brain fixops-slageist

# 啟動循環系統  
docker-compose up -d heart

# 啟動節律系統
docker-compose up -d heartbeat lifecycle

# 驗證系統生命狀態
curl http://localhost:3010/consciousness
curl http://localhost:3020/heartbeat
curl http://localhost:3015/brain/status
```

### 生命系統健康檢查
```bash
# 檢查意識水平
curl http://localhost:3010/consciousness | jq .consciousness

# 檢查心跳節律
curl http://localhost:3020/health | jq .heartbeat

# 檢查推理狀態
curl http://localhost:3015/brain/health | jq .reasoning_status

# 檢查資源循環
curl http://localhost:3018/heart/status | jq .orchestration_health
```

## 監控面板

- **意識狀態面板**: http://localhost:3010/consciousness
- **心跳監控面板**: http://localhost:3021  
- **推理引擎面板**: http://localhost:3017
- **資源編排面板**: http://localhost:3019
- **系統綜合面板**: http://localhost:3001 (Grafana)

## 相關文檔

- [FixOps SLAgeist 完整指南](./lifecycle/fixops-slageist/README.md)
- [AI推理引擎文檔](./brain/README.md) 
- [資源編排引擎文檔](./heart/README.md)
- [系統心跳監控文檔](./heartbeat/README.md)
- [治理體系完整手冊](../GOVERNANCE_COMPLETE.md)
- [模組目錄](../MODULE_CATALOG.md)

---

**維護團隊**: Core Life Systems Team  
**最後更新**: 2025-11-08  
**版本**: 2.0.0 - 生命系統架構
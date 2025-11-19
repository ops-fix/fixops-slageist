# Heartbeat Monitor L1 - 節拍監控 / Rhythm Monitor

## Overview / 概述

**Domain**: 01-core  
**Module**: heartbeat  
**Layer**: L1  
**Stability**: stable  
**Risk Level**: low

Heartbeat Monitor is the **rhythm coordinator** of the FixOps system, managing periodic tasks, monitoring system rhythms, and ensuring all components maintain their expected cadence.

Heartbeat Monitor 是 FixOps 系統的**節拍協調器**，管理定期任務、監控系統節奏，確保所有組件保持預期節奏。

## Key Features / 核心功能

- 💓 **Rhythm Management**: Coordinate system-wide periodic tasks / 協調系統範圍的定期任務
- ⏰ **Interval Scheduling**: Flexible interval-based task scheduling / 靈活的基於間隔的任務調度
- 📊 **Health Monitoring**: Monitor component health rhythms / 監控組件健康節奏
- 🔄 **Self-Registration**: Components can register for heartbeat monitoring / 組件可以註冊心跳監控
- 🚨 **Rhythm Alerts**: Alert when components miss their expected beats / 組件錯過預期節拍時告警

## Architecture / 架構

```
Component Registration → Heartbeat Monitor → Rhythm Check
                              ↓
                        [Monitor]
                              ↓
                    Beat Received / Missed
                              ↓
                        Alert / Continue
```

## Quick Start / 快速開始

### Prerequisites / 前提條件

- Node.js 18+
- npm or pnpm

### Installation / 安裝

```bash
# Install dependencies / 安裝依賴
npm install

# Development mode / 開發模式
npm run dev

# Production mode / 生產模式
npm start
```

### Environment Variables / 環境變量

```bash
# Required / 必需
HEARTBEAT_PORT=3013
MONITOR_INTERVAL=30000

# Optional / 可選
NODE_ENV=development
LOG_LEVEL=info
```

## API Endpoints / API 端點

### Health Check / 健康檢查

```bash
GET /health
```

**Response / 響應**:

```json
{
  "status": "healthy",
  "component": "heartbeat",
  "tier": "L1",
  "uptime": 12345,
  "registeredComponents": 3
}
```

### Register Component / 註冊組件

```bash
POST /api/heartbeat/register
Content-Type: application/json

{
  "componentId": "brain-controller",
  "interval": 30000,
  "callback": "http://localhost:3011/heartbeat"
}
```

### Beat Check / 心跳檢查

```bash
POST /api/heartbeat/beat
Content-Type: application/json

{
  "componentId": "brain-controller",
  "timestamp": "2025-11-08T10:00:00.000Z"
}
```

## Component Registration / 組件註冊

### Register with Heartbeat / 向 Heartbeat 註冊

```javascript
// From Brain Controller
heartbeat.register('brain-monitor', {
  interval: 30000,
  action: () => brain.selfCheck(),
});

// From Heart Engine
heartbeat.register('heart-status', {
  interval: 30000,
  action: () => heart.reportStatus(),
});
```

## Monitoring Patterns / 監控模式

### Active Monitoring / 主動監控

```javascript
// Heartbeat calls component
setInterval(() => {
  component.healthCheck();
}, interval);
```

### Passive Monitoring / 被動監控

```javascript
// Component reports to heartbeat
component.on('beat', () => {
  heartbeat.recordBeat(componentId);
});
```

## Directory Structure / 目錄結構

```
heartbeat-L1/
├── src/
│   ├── heartbeat-engine.js  # Main heartbeat engine
│   └── monitor.js            # Monitor implementation
└── README.md
```

## Implementation Assessment / 實施評估

### Completeness Status / 完成度狀態

#### ✅ Completed / 已完成

**Infrastructure & Configuration / 基礎設施與配置**

- ✅ Directory structure established / 目錄結構已建立
- ✅ 2 source files (heartbeat-engine.js, monitor.js) / 2 個源文件
- ✅ Core monitoring engine implemented / 核心監控引擎已實現
- ✅ Component registration system / 組件註冊系統

#### ⚠️ Partially Completed / 部分完成

**Testing / 測試**

- ⚠️ No test files present (0) / 無測試文件

**Deployment / 部署**

- ⚠️ No Kubernetes manifests (0) / 無 Kubernetes 清單
- ⚠️ No contracts defined (0) / 無契約定義

**Documentation / 文檔**

- ⚠️ Basic README created / 基礎 README 已創建

#### ❌ Not Implemented / 未實現

**Production Features / 生產功能**

- ❌ Test suite (target >80% coverage) / 測試套件
- ❌ Kubernetes deployment configs / Kubernetes 部署配置
- ❌ Contract definitions / 契約定義
- ❌ Comprehensive documentation / 全面文檔

### Architecture Assessment / 架構評估

**Strengths / 優勢**

- Core monitoring engine implemented (~37KB code) / 核心監控引擎已實現
- Clear rhythm management system / 清晰的節奏管理系統
- Component registration mechanism / 組件註冊機制

**Gap Analysis / 差距分析**

- Missing test infrastructure / 缺少測試基礎設施
- No deployment manifests / 無部署清單
- No contract definitions / 無契約定義
- Documentation needs expansion / 文檔需要擴展

**L1 Compliance / L1 合規性**

- ✅ Standalone implementation exists / 獨立實現存在
- ⚠️ Missing tests and manifests / 缺少測試和清單
- ⚠️ Documentation minimal / 文檔最小化
- ✅ Core functionality implemented / 核心功能已實現

### Quality Metrics / 質量指標

| Metric / 指標            | Status / 狀態 | Target / 目標 | Gap / 差距              |
| ------------------------ | ------------- | ------------- | ----------------------- |
| Source Files / 源文件    | 2             | 4-6           | Need additional modules |
| Test Files / 測試文件    | 0             | 6-8           | Critical: No tests      |
| Test Coverage / 測試覆蓋 | 0%            | 80%+          | Critical gap            |
| Manifests / 清單         | 0             | 4-6           | Need deployment configs |
| Contracts / 契約         | 0             | 3-4           | Need API contracts      |
| Documentation / 文檔     | ⚠️ Minimal    | Complete      | Need expansion          |

### Production Readiness Score / 生產就緒評分

**L1 Tier Readiness**: ⭐⭐☆☆☆ (2/5)

- Structure: ✅ Complete / 完整
- Implementation: ⚠️ Core exists / 核心存在
- Testing: ❌ No tests / 無測試
- Deployment: ❌ No manifests / 無清單
- Documentation: ⚠️ Minimal / 最小化

**Overall Assessment / 整體評估**: 🔨 Early Implementation / 早期實現

- Core monitoring engine exists / 核心監控引擎存在
- Critical: Add test suite / 關鍵：添加測試套件
- Need deployment configurations / 需要部署配置
- Expand documentation / 擴展文檔

**Development Priority / 開發優先級**: 🔴 High / 高

- Urgent: Add comprehensive test suite / 緊急：添加全面測試套件
- Add Kubernetes manifests / 添加 Kubernetes 清單
- Define API contracts / 定義 API 契約
- Expand documentation / 擴展文檔

## Related Components / 相關組件

- [Brain Controller](../../brain/) - Decision Engine / 決策引擎
- [Heart Engine](../../heart/) - Execution Engine / 執行引擎
- [FixOps SLAgeist](../../fixops-slageist/) - Consciousness Monitor / 意識監控

---

**Component**: Heartbeat Monitor  
**Layer**: L1 (Standalone)  
**Port**: 3013  
**Status**: Early Development  
**Maintainer**: FixOps Core Team

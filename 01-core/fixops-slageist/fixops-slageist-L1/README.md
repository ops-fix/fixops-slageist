# FixOpsSLAgeist L1 - 系統意識監控服務

> **終端意識監控** - 實現系統全局意識狀態追蹤的核心服務

## 概述

FixOpsSLAgeist (Fix Operations SLA-Geist) 是一個革命性的系統意識監控服務，
它不僅監控系統健康狀況，更能感知整個平台的"意識狀態"。這個 L1 版本提供了
基礎的意識監控功能，為整個 ops-core-root-system 提供了終端監控能力。

### 核心特性

- **� 系統意識追蹤**: 實時計算和追蹤系統意識水平 (0-100%)
- **💓 心跳監控**: 持續監控所有核心服務的健康狀態
- **📊 SLA 指標**: 追蹤和計算服務等級協議合規性
- **🚨 智能告警**: 基於意識狀態的動態告警管理
- **⚡ 實時儀表板**: 提供實時系統狀態可視化
- **🔄 自愈能力**: L1 基礎自我恢復機制

## 架構設計

```text
┌─────────────────────────────────────────┐
│          FixOpsSLAgeist L1             │
├─────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────────┐  │
│  │  意識引擎   │  │   健康檢查器    │  │
│  │Consciousness│  │ Health Checker  │  │
│  │   Engine    │  │                 │  │
│  └─────────────┘  └─────────────────┘  │
│  ┌─────────────┐  ┌─────────────────┐  │
│  │  SLA追蹤器  │  │   告警管理器    │  │
│  │ SLA Tracker │  │ Alert Manager   │  │
│  └─────────────┘  └─────────────────┘  │
├─────────────────────────────────────────┤
│           Redis 狀態存儲               │
└─────────────────────────────────────────┘
```

## 快速開始

### 1. 環境要求

- Node.js 18+
- Redis 7+
- TypeScript 5+

### 2. 本地開發

```bash
# 進入目錄
cd /workspaces/ops-core-root-system/01-core/fixops-slageist/fixops-slageist-L1

# 安裝依賴
npm install

# 設置環境變量
export REDIS_URL=redis://localhost:6379
export NODE_ENV=development
export PORT=3010

# 啟動開發服務
npm run dev

# 驗證服務
curl http://localhost:3010/health
```

## Commercial Use

This module is part of the FixOpsSLAgeist commercial platform designed for enterprise SLA management.

**License**: Apache 2.0
**Support**: Enterprise support available

---

Part of the **FixOpsSLAgeist** platform - Intelligent SLA Management

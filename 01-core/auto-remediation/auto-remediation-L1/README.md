# 🤖 Auto-Remediation Engine

[![CI Status](https://github.com/root-gov-dev/ops-core-root-system/workflows/CI%20-%20Auto-Remediation%20L1/badge.svg)](https://github.com/root-gov-dev/ops-core-root-system/actions)
[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](./LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](./package.json)

> **Autonomous self-healing system that detects CI failures and creates fix PRs automatically - Zero AI agent costs**

## 🌟 Key Features

- ⚡ **Autonomous Detection** - Automatically detects workflow failures, check runs, and PR review issues
- 🔧 **Intelligent Fixes** - Generates fixes for lint, security, dependency, build, and test issues
- 💰 **Zero Cost** - No AI agent dependencies ($0/month vs $540-1800/year)
- 📊 **Multi-Level Automation** - A (conservative), B (balanced), C (aggressive)
- 🚀 **Smart PR Creation** - Automatically creates, labels, and manages fix PRs
- 📈 **Statistics & Monitoring** - Track remediation success rate and cost savings
- 🐳 **Container Ready** - Docker support for easy deployment

## 📊 Cost Comparison

| Solution                    | Monthly Cost | Annual Cost   |
| --------------------------- | ------------ | ------------- |
| AI Agent Systems            | $45 - $150   | $540 - $1,800 |
| **Auto-Remediation Engine** | **$0** ✅    | **$0** ✅     |

**💵 Annual Savings**: $540 - $1,800

## 快速開始 / Quick Start

### 安裝 / Installation

```bash
npm install
```

### 配置 / Configuration

創建 `.env` 文件 / Create `.env` file:

```bash
# Required
GITHUB_TOKEN=ghp_your_token_here
GITHUB_REPOSITORY=owner/repo

# Automation Settings
AUTOMATION_LEVEL=B              # A (conservative), B (balanced), C (aggressive)
AUTO_MERGE_ENABLED=true
CONFIDENCE_THRESHOLD=0.85

# Optional
DRY_RUN=false
PORT=3015
AUTO_RUN_ON_STARTUP=false
```

### 運行 / Run

```bash
# Development
npm run dev

# Production
npm start

# Dry run (test mode)
DRY_RUN=true npm start
```

## API 端點 / API Endpoints

### Health Check

```
GET /health
```

### Get Status

```
GET /api/remediation/status
```

### Trigger Remediation

```
POST /api/remediation/trigger
```

## 支援的修復類型 / Supported Fix Types

1. **Lint Issues** - 代碼風格問題
2. **Security Vulnerabilities** - 安全漏洞
3. **Dependency Updates** - 依賴更新

## 自動化等級 / Automation Levels

- **Level A**: Create PR, requires manual review
- **Level B**: Create PR, auto-merge after tests ⭐ Recommended
- **Level C**: Direct commit for trivial fixes

## 相關文檔 / Documentation

- [Module README](../README.md)
- [01-core README](../../README.md)

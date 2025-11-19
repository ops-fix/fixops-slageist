# Auto-Remediation L1 - Autonomous Self-Healing

## 🎯 核心價值 / Core Value

**零代理成本的自主自我修復系統**  
Zero-cost autonomous self-healing system without AI agent dependency

### 成本對比 / Cost Comparison

| 方案 / Solution | 月度成本 / Monthly Cost | 年度成本 / Annual Cost |
|----------------|----------------------|---------------------|
| 使用 AI 代理 / With AI Agents | $45 - $150 | $540 - $1,800 |
| 本系統 / This System | **$0** ✅ | **$0** ✅ |

**年度節省 / Annual Savings**: $540 - $1,800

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

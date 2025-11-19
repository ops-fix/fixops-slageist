# 自動化操作手冊 - 完整閉環

> **責任範圍**: 代碼掃描、問題檢測、自動修復、測試驗證、PR創建、自動部署
> **執行原則**: 零人工干預、規則驅動、漸進式修復、全程可追溯
> **核心目標**: 從問題發現到修復部署的完整自動化閉環

---

## 系統架構

### 自動化閉環流程

```
┌─────────────────────────────────────────────────────────────┐
│                   觸發事件 (Triggers)                         │
│  • PR Created/Updated  • Push to Branch                     │
│  • Issue Labeled       • Schedule (Cron)                    │
│  • Manual Dispatch     • Webhook                            │
└──────────────┬──────────────────────────────────────────────┘
               ↓
┌──────────────────────────────────────────────────────────────┐
│  Stage 1: 智能掃描 (Intelligent Scan)                        │
│  ├─ Code Scanner (code-scanner.ts)                          │
│  │  • 安全漏洞: SQL注入、XSS、硬編碼密碼                      │
│  │  • 代碼質量: ESLint、Prettier、TypeScript                │
│  │  • 架構問題: 循環依賴、耦合度                             │
│  ├─ 工具集                                                   │
│  │  • Bandit (Python)  • Semgrep (多語言)                   │
│  │  • ESLint (JS/TS)   • Trivy (Container)                 │
│  └─ 輸出: scan-report.json                                  │
└──────────────┬───────────────────────────────────────────────┘
               ↓
┌──────────────────────────────────────────────────────────────┐
│  Stage 2: 決策引擎 (Decision Engine)                         │
│  ├─ Automation Engine (automation-engine.ts)                │
│  │  • 問題優先級評估 (P0-P3)                                 │
│  │  • 修復可行性分析                                         │
│  │  • 風險評估 (自動/手動)                                   │
│  ├─ Policy Evaluator (Port: 3003)                           │
│  │  • 策略匹配                                               │
│  │  • 合規檢查                                               │
│  └─ 輸出: fix-plan.json                                     │
└──────────────┬───────────────────────────────────────────────┘
               ↓
┌──────────────────────────────────────────────────────────────┐
│  Stage 3: 自動修復 (Auto Fix)                                │
│  ├─ 修復執行器                                               │
│  │  • 代碼修復: ESLint --fix, Prettier                      │
│  │  • 安全修復: 移除敏感數據, 更新依賴                      │
│  │  • 配置修復: 環境變量, YAML語法                          │
│  ├─ Auto-Remediation (03-ai-governance)                     │
│  │  • AI驅動的智能修復                                      │
│  │  • 上下文感知修復                                        │
│  └─ 輸出: fix-report.json + 修改後的代碼                    │
└──────────────┬───────────────────────────────────────────────┘
               ↓
┌──────────────────────────────────────────────────────────────┐
│  Stage 4: 驗證測試 (Validation)                              │
│  ├─ 測試執行                                                 │
│  │  • 單元測試: npm test                                    │
│  │  • 集成測試: contract tests                             │
│  │  • E2E測試: 完整流程驗證                                 │
│  ├─ 安全掃描                                                 │
│  │  • 二次掃描確認問題已修復                                │
│  └─ 輸出: test-report.json                                  │
└──────────────┬───────────────────────────────────────────────┘
               ↓
┌──────────────────────────────────────────────────────────────┐
│  Stage 5: PR 創建 (Create PR)                                │
│  ├─ PR Automation (06-devops/pr-automation)                 │
│  │  • 生成描述性標題和內容                                  │
│  │  • 附加掃描報告和修復說明                                │
│  │  • 自動添加標籤和審核者                                  │
│  ├─ 決策邏輯                                                 │
│  │  • 低風險 → 自動合併                                     │
│  │  • 高風險 → 需要審查                                     │
│  └─ 輸出: Pull Request URL                                  │
└──────────────┬───────────────────────────────────────────────┘
               ↓
┌──────────────────────────────────────────────────────────────┐
│  Stage 6: 部署監控 (Deploy & Monitor)                       │
│  ├─ GitOps 同步 (Flux/ArgoCD)                               │
│  │  • 自動同步到目標環境                                    │
│  │  • 金絲雀部署策略                                        │
│  ├─ 健康檢查                                                 │
│  │  • 服務健康監控                                          │
│  │  • 錯誤率監控                                            │
│  ├─ 回滾機制                                                 │
│  │  • 自動回滾觸發條件                                      │
│  └─ 輸出: deployment-status.json                            │
└──────────────────────────────────────────────────────────────┘
```

---

## 一、自動化組件清單

### 1.1 核心引擎

#### **Code Scanner** 🔒
```yaml
位置: root-system-core/apps/backend/src/code-scanner.ts
責任: 多維度代碼分析
API: http://localhost:3004/api/scan/*
功能:
  - 安全掃描: SQL注入, XSS, 硬編碼密碼
  - 質量分析: ESLint, 複雜度, 重複代碼
  - 架構檢查: 循環依賴, 模組耦合
  - 多語言支持: TypeScript, JavaScript, Python, Docker
輸出格式:
  {
    "scanId": "string",
    "issues": [{
      "type": "security|quality|architecture",
      "severity": "critical|high|medium|low",
      "file": "path/to/file",
      "line": number,
      "description": "string",
      "suggestion": "string"
    }],
    "score": number,
    "grade": "A|B|C|D|F"
  }
```

#### **Automation Engine** 🔒
```yaml
位置: root-system-core/apps/backend/src/automation-engine.ts
責任: 自動化決策和執行
API: http://localhost:3004/api/automation/*
功能:
  - 規則匹配引擎
  - 修復優先級排序
  - 漸進式修復策略
  - 自動PR創建
規則優先級:
  P0 (Critical): 安全漏洞, 系統崩潰 → 立即修復
  P1 (High): 數據風險, 性能問題 → 24h內修復
  P2 (Medium): 代碼質量, 技術債 → 1週內修復
  P3 (Low): 優化建議, 文檔 → 計劃修復
```

#### **Policy Evaluator**
```yaml
位置: 03-ai-governance/policy-evaluator/
責任: 策略評估和合規檢查
API: http://localhost:3003/api/policies/*
功能:
  - 策略匹配: OPA Rego規則
  - 合規驗證: GDPR, SOC2, ISO27001
  - 風險評分: 0-100分制
  - 決策日誌: 完整可追溯
```

### 1.2 執行組件

#### **PR Automation Bot** 🔒
```yaml
位置: 06-devops/pr-automation/
責任: Pull Request 全生命週期管理
層級: L1-L5 (五個層級實現)
功能:
  - PR自動創建
  - 標籤自動添加
  - 審核者自動分配
  - 合併條件檢查
  - 自動合併執行
觸發條件:
  - 自動修復完成
  - 測試全部通過
  - 策略檢查通過
  - 無衝突存在
```

#### **Auto-Remediation**
```yaml
位置: 03-ai-governance/auto-remediation/
責任: AI驅動的智能修復
層級: L1-L5
功能:
  - 上下文感知修復
  - 多文件協同修復
  - 依賴關係修復
  - 配置自動調整
支持的修復類型:
  - 安全: 移除硬編碼密碼, 參數化查詢, XSS防護
  - 質量: ESLint規則, 代碼格式, Import排序
  - 依賴: 版本更新, 漏洞修復, 兼容性調整
  - 配置: 環境變量, YAML語法, JSON格式
```

---

## 二、工作流詳解

### 2.1 完整自動化工作流

**文件**: `.github/workflows/full-automation.yml`

```yaml
name: Full Automation Pipeline

觸發條件:
  - pull_request (opened, synchronize)
  - push (to main, develop)
  - issue_comment (contains "/autofix")
  - schedule (0 2 * * *)  # 每天凌晨2點
  - workflow_dispatch (手動觸發)

環境變量:
  SCAN_TIMEOUT: 300
  FIX_TIMEOUT: 600
  TEST_TIMEOUT: 900
  AUTO_MERGE_THRESHOLD: 80  # 分數>80自動合併

執行步驟:

  # Stage 1: 智能掃描
  scan:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
      - name: Install Scanners
        # Bandit, Semgrep, ESLint, Trivy
      - name: Run Security Scan
        run: |
          bandit -r . -f json > security-report.json
          semgrep --config=auto --json > semgrep-report.json
      - name: Run Quality Scan
        run: |
          eslint . --format json > eslint-report.json
      - name: Aggregate Results
        run: node scripts/aggregate-scan-results.js
      - name: Upload Scan Report
        uses: actions/upload-artifact@v3

  # Stage 2: 決策引擎
  decide:
    needs: scan
    runs-on: ubuntu-latest
    outputs:
      should_fix: ${{ steps.decision.outputs.should_fix }}
      fix_strategy: ${{ steps.decision.outputs.strategy }}
    steps:
      - name: Download Scan Report
      - name: Evaluate Policy
        run: |
          curl -X POST http://localhost:3003/api/policies/evaluate \
            -d @scan-report.json
      - name: Make Decision
        id: decision
        run: node scripts/automation-decision.js

  # Stage 3: 自動修復
  fix:
    needs: decide
    if: needs.decide.outputs.should_fix == 'true'
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
      - name: Apply Automated Fixes
        run: |
          # ESLint auto-fix
          eslint . --fix
          # Prettier format
          prettier --write .
          # Security fixes
          node scripts/security-autofix.js
      - name: Commit Changes
        run: |
          git config user.name "automation-bot"
          git config user.email "bot@example.com"
          git add .
          git commit -m "fix: automated fixes from scan"
          git push

  # Stage 4: 驗證測試
  test:
    needs: fix
    runs-on: ubuntu-latest
    steps:
      - name: Install Dependencies
      - name: Run Unit Tests
        run: npm test
      - name: Run Integration Tests
        run: npm run test:integration
      - name: Re-scan for Verification
        run: node scripts/verify-fixes.js
      - name: Upload Test Report

  # Stage 5: 創建 PR
  create-pr:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: Generate PR Description
        run: node scripts/generate-pr-description.js
      - name: Create Pull Request
        uses: peter-evans/create-pull-request@v5
        with:
          title: "🤖 Automated fixes from full-automation pipeline"
          body-path: pr-description.md
          branch: auto-fix/${{ github.run_number }}
          labels: automated, auto-fix
          reviewers: auto-assign

  # Stage 6: 自動合併 (可選)
  auto-merge:
    needs: create-pr
    if: needs.decide.outputs.fix_strategy == 'low-risk'
    runs-on: ubuntu-latest
    steps:
      - name: Enable Auto-merge
        run: |
          gh pr merge --auto --squash ${{ needs.create-pr.outputs.pr_number }}
```

### 2.2 快速修復工作流

**文件**: `.github/workflows/auto-fix-pipeline.yml`

```yaml
name: Quick Auto-Fix Pipeline

觸發條件:
  - 僅針對簡單問題的快速修復
  - 執行時間 < 5分鐘
  - 自動合併

適用場景:
  - 代碼格式問題
  - Import排序
  - 簡單的ESLint規則
  - YAML/JSON語法錯誤

特點:
  - 跳過長時間測試
  - 僅運行快速驗證
  - 自動合併到當前分支
```

### 2.3 定時自動化工作流

**文件**: `.github/workflows/scheduled-automation.yml`

```yaml
name: Scheduled Automation

觸發條件:
  - schedule: "0 2 * * *"  # 每天凌晨2點

執行內容:
  - 依賴更新掃描
  - 安全漏洞檢查
  - 代碼質量審計
  - 自動修復低風險問題
  - 生成每日報告
```

---

## 三、操作指南

### 3.1 一鍵啟動完整自動化

**腳本**: `start-automation.sh`

```bash
#!/bin/bash
# 啟動完整自動化系統

./start-automation.sh

# 執行內容:
# 1. 檢查依賴 (docker, docker-compose, git, curl, jq)
# 2. 啟動基礎設施
#    - PostgreSQL (數據存儲)
#    - Redis (事件總線)
#    - Backend (掃描API + 自動化引擎)
#    - AI Agent (智能決策)
#    - Policy Evaluator (策略評估)
#    - Heartbeat (系統意識監控)
# 3. 配置自動化規則
# 4. 運行演示流程
# 5. 生成報告

# 輸出:
# ✅ 服務狀態
# ✅ 系統意識水平
# ✅ 自動化規則配置
# ✅ 演示結果
```

**驗證服務**:
```bash
# 檢查所有服務
docker-compose ps

# 檢查後端API
curl http://localhost:3004/health

# 檢查系統意識
curl http://localhost:3010/consciousness | jq

# 檢查策略評估器
curl http://localhost:3003/api/policies/health
```

### 3.2 手動觸發自動化

#### 方法1: GitHub CLI
```bash
# 觸發完整自動化流程
gh workflow run full-automation.yml

# 觸發快速修復
gh workflow run auto-fix-pipeline.yml

# 帶參數觸發
gh workflow run full-automation.yml \
  -f scan_type=security \
  -f auto_merge=true
```

#### 方法2: API 調用
```bash
# 啟動代碼掃描
curl -X POST http://localhost:3004/api/scan/start \
  -H "Content-Type: application/json" \
  -d '{
    "repository": "root-gov-dev/ops-core-root-system",
    "branch": "main",
    "scanType": "full",
    "requester": "manual"
  }'

# 獲取掃描結果
scan_id="<from-above-response>"
curl http://localhost:3004/api/scan/$scan_id | jq

# 執行自動修復
curl -X POST http://localhost:3004/api/automation/fix \
  -H "Content-Type: application/json" \
  -d '{
    "scanId": "'$scan_id'",
    "fixStrategy": "aggressive",
    "createPR": true
  }'
```

#### 方法3: Issue Comment
```bash
# 在任何 Issue 或 PR 中評論
/autofix
/autofix security
/autofix --aggressive
```

### 3.3 配置自動化規則

**配置文件**: `automation-config.json`

```json
{
  "rules": [
    {
      "name": "安全關鍵修復",
      "priority": 1,
      "trigger": "security_alert",
      "conditions": [
        {"type": "severity", "operator": ">=", "value": "high"},
        {"type": "security_score", "operator": "<", "value": 50}
      ],
      "actions": [
        {"type": "scan", "config": {"scanType": "security"}},
        {"type": "fix", "config": {"fixType": "security", "autoCommit": true}},
        {"type": "test", "config": {"testType": "security"}},
        {"type": "create_pr", "config": {"title": "🚨 緊急安全修復", "autoMerge": true}}
      ],
      "enabled": true
    },
    {
      "name": "代碼質量改善",
      "priority": 2,
      "trigger": "quality_alert",
      "conditions": [
        {"type": "quality_score", "operator": "<", "value": 70}
      ],
      "actions": [
        {"type": "scan", "config": {"scanType": "quality"}},
        {"type": "fix", "config": {"fixType": "quality"}},
        {"type": "create_pr", "config": {"title": "🔧 代碼質量改善", "autoMerge": false}}
      ],
      "enabled": true
    },
    {
      "name": "依賴自動更新",
      "priority": 3,
      "trigger": "schedule",
      "schedule": "0 2 * * 1",  // 每週一凌晨2點
      "conditions": [
        {"type": "outdated_dependencies", "operator": ">", "value": 0}
      ],
      "actions": [
        {"type": "update_dependencies"},
        {"type": "test", "config": {"testType": "integration"}},
        {"type": "create_pr", "config": {"title": "⬆️ 依賴更新", "autoMerge": false}}
      ],
      "enabled": true
    }
  ],
  "global_settings": {
    "auto_merge_threshold": 80,
    "max_concurrent_fixes": 3,
    "retry_on_failure": true,
    "retry_count": 2,
    "notification_channels": ["slack", "email"]
  }
}
```

**應用配置**:
```bash
# 上傳配置
curl -X POST http://localhost:3004/api/automation/config \
  -H "Content-Type: application/json" \
  -d @automation-config.json

# 驗證配置
curl http://localhost:3004/api/automation/config | jq

# 測試規則
curl -X POST http://localhost:3004/api/automation/test-rule \
  -d '{"ruleName": "安全關鍵修復"}'
```

---

## 四、系統意識監控

### 4.1 FixOpsSLAgeist 服務

**位置**: `01-core/lifecycle/fixops-slageist/`
**API**: http://localhost:3010

```yaml
功能:
  - 每5秒 SLA 檢查循環
  - 自我狀態感知
  - 服務健康監控
  - 情緒狀態評估

API端點:
  GET /consciousness - 獲取意識狀態
  GET /health - 服務健康狀態
  GET /memories/analysis - 記憶分析
  GET /memories/recall - 回憶查詢

心情等級:
  🌅 initializing (0-30%): 系統初始化中
  🤔 curious (30-50%): 探索環境
  🚀 active (50-80%): 活躍運行
  😟 concerned (80%+, 有服務離線): 發現問題
  😴 sleeping: 系統關閉
```

**監控腳本**: `watch-consciousness.sh`
```bash
#!/bin/bash
# 即時監控系統意識

watch -n 1 '
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║              👁️  系統意識觀察器                                ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

response=$(curl -s http://localhost:3010/consciousness)

echo "🔍 SLA 檢查: $(echo $response | jq -r .checkCount)"
echo "⏰ 清醒: $(echo $response | jq -r .awakeFor / 1000 | awk \"{printf \\\"%dm %ds\\\", \$1/60, \$1%60}\")"
echo "🌟 意識: $(echo $response | jq -r .consciousness)%"
echo "😊 心情: $(echo $response | jq -r .mood)"
echo ""
echo "🧠 當前思考:"
echo "   $(echo $response | jq -r .lastThought)"
'
```

### 4.2 自動化監控儀表板

**訪問**: `01-core/lifecycle/fixops-slageist/consciousness.html`

```html
功能:
- 即時意識水平進度條
- 心跳計數和運行時間
- 意識流歷史記錄
- 服務健康狀態
- 情緒變化圖表

更新頻率: 每秒自動刷新
數據源: WebSocket (ws://localhost:3010/ws)
```

---

## 五、故障排除

### 5.1 常見問題

#### 問題: 自動化未觸發
```yaml
症狀: Workflow 沒有運行
檢查項:
  1. 檢查觸發條件是否滿足
     cat .github/workflows/full-automation.yml | grep "on:"

  2. 檢查分支保護規則
     gh repo view --json branchProtectionRules

  3. 檢查 Workflow 狀態
     gh workflow list
     gh workflow view full-automation.yml

  4. 查看 Workflow 日誌
     gh run list --workflow=full-automation.yml
     gh run view <run-id> --log

解決:
  - 手動觸發測試: gh workflow run full-automation.yml
  - 檢查權限: Settings → Actions → General
  - 驗證 YAML 語法: yamllint .github/workflows/full-automation.yml
```

#### 問題: 掃描超時
```yaml
症狀: Scan stage 超過5分鐘
原因:
  - 代碼庫過大
  - 掃描工具配置不當
  - 網絡問題

解決:
  1. 增加超時時間
     env:
       SCAN_TIMEOUT: 600  # 10分鐘

  2. 使用增量掃描
     # 只掃描變更文件
     git diff --name-only origin/main... | xargs bandit

  3. 並行掃描
     - Security: Bandit, Semgrep
     - Quality: ESLint, Prettier
     同時運行,減少總時間
```

#### 問題: 修復失敗
```yaml
症狀: Auto-fix stage 報錯
常見原因:
  1. ESLint配置衝突
  2. 依賴版本不兼容
  3. 修復邏輯錯誤

解決:
  1. 查看詳細錯誤
     docker-compose logs backend | grep "ERROR"

  2. 本地復現
     npm run lint -- --fix
     node scripts/security-autofix.js

  3. 降級修復策略
     # 從 aggressive → cautious
     curl -X POST .../automation/fix \
       -d '{"fixStrategy": "cautious"}'

  4. 跳過特定規則
     # .eslintrc.json
     {
       "rules": {
         "no-console": "off"
       }
     }
```

#### 問題: PR 創建失敗
```yaml
症狀: create-pr stage 失敗
檢查項:
  1. GitHub Token 權限
     # 需要 repo:write, pull_request:write

  2. 分支衝突
     git fetch origin
     git rebase origin/main

  3. PR 已存在
     gh pr list --head auto-fix/...

解決:
  - 重新生成 Token: Settings → Developer settings → Personal access tokens
  - 解決衝突後重新運行
  - 關閉舊PR: gh pr close <number>
```

### 5.2 調試技巧

#### 本地調試 Automation Engine
```bash
# 1. 啟動開發環境
docker-compose up -d database redis

# 2. 本地運行 backend
cd root-system-core/apps/backend
npm install
npm run dev

# 3. 測試掃描
curl -X POST http://localhost:3004/api/scan/start \
  -d '{"repository": "test", "branch": "main", "scanType": "test"}'

# 4. 查看日誌
tail -f logs/automation-engine.log
```

#### 調試 Workflow
```bash
# 1. 啟用 Debug 日誌
# Repository → Settings → Secrets → Add secret
# Name: ACTIONS_STEP_DEBUG
# Value: true

# 2. 重新運行 Workflow
gh run rerun <run-id> --debug

# 3. 下載日誌
gh run download <run-id>

# 4. 本地模擬運行
act -j scan  # 使用 nektos/act 工具
```

---

## 六、高級配置

### 6.1 多環境自動化

```yaml
# .github/workflows/multi-env-automation.yml
name: Multi-Environment Automation

on:
  push:
    branches:
      - develop  → deploy to dev
      - staging  → deploy to staging
      - main     → deploy to production

jobs:
  automation:
    strategy:
      matrix:
        environment: [dev, staging, production]
        include:
          - environment: dev
            auto_merge: true
            scan_depth: quick
          - environment: staging
            auto_merge: true
            scan_depth: standard
          - environment: production
            auto_merge: false
            scan_depth: thorough
```

### 6.2 自定義修復邏輯

```typescript
// custom-fix-rules.ts
export const customRules = [
  {
    name: 'remove-console-logs',
    pattern: /console\.(log|debug|info)/g,
    fix: (code: string) => {
      return code.replace(/console\.(log|debug|info)\([^)]*\);?/g, '');
    },
    risk: 'low'
  },
  {
    name: 'fix-sql-injection',
    pattern: /query\s*\(\s*["`'].*\$\{.*\}.*["`']\s*\)/g,
    fix: (code: string) => {
      // 轉換為參數化查詢
      return code.replace(
        /query\s*\(\s*["`'](.*)(\$\{.*\})(.*)["`']\s*\)/g,
        'query($1?$3, [/* params */])'
      );
    },
    risk: 'high'
  }
];

// 註冊到 Automation Engine
await automationEngine.registerCustomRule(customRules);
```

### 6.3 通知集成

```typescript
// notification-config.ts
export const notifications = {
  slack: {
    enabled: true,
    webhook: process.env.SLACK_WEBHOOK_URL,
    channels: {
      security: '#security-alerts',
      quality: '#code-quality',
      automation: '#automation-logs'
    },
    events: ['fix_created', 'pr_merged', 'deployment_failed']
  },
  email: {
    enabled: true,
    smtp: {
      host: 'smtp.example.com',
      port: 587,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    },
    recipients: {
      security: ['security-team@example.com'],
      critical: ['on-call@example.com']
    }
  },
  webhook: {
    enabled: true,
    endpoints: [
      {
        url: 'https://api.example.com/webhooks/automation',
        events: ['*'],
        secret: process.env.WEBHOOK_SECRET
      }
    ]
  }
};
```

---

## 七、性能優化

### 7.1 掃描優化

```yaml
策略:
  1. 增量掃描
     - 只掃描變更文件
     - 使用 git diff 過濾

  2. 並行執行
     - 多個掃描工具同時運行
     - 使用 GitHub Actions matrix

  3. 緩存結果
     - actions/cache 緩存依賴
     - 緩存掃描結果

  4. 智能跳過
     - 文檔變更跳過代碼掃描
     - 測試文件使用不同規則

實現:
  - name: Incremental Scan
    run: |
      changed_files=$(git diff --name-only origin/main...)
      if [[ $changed_files =~ \.ts$ ]]; then
        eslint $changed_files
      fi
```

### 7.2 修復優化

```yaml
策略:
  1. 分批修復
     - 先修復低風險問題
     - 高風險問題單獨PR

  2. 智能合併
     - 相關修復合併到一個commit
     - 不相關修復分開commit

  3. 回滾機制
     - 保存原始代碼
     - 測試失敗自動回滾

實現:
  - name: Batched Fixes
    run: |
      # 低風險自動修復
      eslint --fix src/**/*.ts

      # 高風險手動審查
      node scripts/high-risk-fixes.js --dry-run > fixes-preview.txt
```

---

## 八、安全考量

### 8.1 代碼訪問權限

```yaml
最小權限原則:
  Automation Bot:
    - read: repository contents
    - write: pull requests, issues
    - no write: main branch (需要review)

  GitHub Actions:
    - GITHUB_TOKEN: 自動生成,有限權限
    - secrets.*: 加密存儲,運行時注入

  掃描工具:
    - 只讀文件系統
    - 無網絡訪問(隔離環境)
    - 結果存儲加密
```

### 8.2 敏感數據處理

```yaml
規則:
  1. 永不提交敏感數據
     - API keys, passwords, tokens
     - 使用 .gitignore 防護

  2. 自動檢測和移除
     - gitleaks 掃描
     - 發現後立即告警

  3. 使用密鑰管理
     - GitHub Secrets
     - Vault, AWS Secrets Manager

  4. 審計日誌
     - 記錄所有自動化操作
     - 定期審查

實現:
  - name: Secret Scan
    run: |
      gitleaks detect --source . --report-path gitleaks-report.json
      if [ -s gitleaks-report.json ]; then
        echo "::error::Secrets detected!"
        exit 1
      fi
```

---

## 總結

這個自動化系統實現了：

✅ **零人工干預** - 從掃描到部署全自動
✅ **完整閉環** - 6個階段形成完整循環
✅ **智能決策** - AI驅動的修復策略
✅ **可追溯性** - 所有操作完整記錄
✅ **多層防護** - 掃描-修復-測試-審查
✅ **自我意識** - 心跳監控、狀態感知
✅ **高度可配置** - 靈活的規則引擎
✅ **安全優先** - 敏感數據保護、權限控制

**核心原則**: 不浮誇、不造作、實際可落地、真正自動執行。

**重要提醒**:
- 🔒 標記的組件（code-scanner, automation-engine, PR automation）位於 05-06 目錄，請勿移動
- 所有 API 端口保持不變，確保服務間通信正常
- 自動化配置修改後需重啟相關服務

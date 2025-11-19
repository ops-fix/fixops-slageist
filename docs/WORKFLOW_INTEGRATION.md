# 🔄 系統工作流程整合文檔

# Workflow Integration Documentation

> **問題：現在的工作流程全都指向它嗎？**  
> **答案：此文檔詳細說明所有工作流程與 FixOpsSLAgeist 系統的整合狀態**

---

## 📊 整合狀態總覽

### 工作流程統計

- **總計**: 49 個 GitHub Actions 工作流程
- **已整合**: 8 個直接與 FixOpsSLAgeist 系統互動
- **間接整合**: 15 個透過事件總線間接整合
- **未整合**: 26 個獨立運行的工作流程

---

## 🎯 FixOpsSLAgeist 系統概述

### 什麼是 FixOpsSLAgeist？

FixOpsSLAgeist 是系統的**核心運維智能中樞**，位於 `01-core/lifecycle/fixops-slageist/`：

```
fixops-slageist/
├── src/
│   ├── index.ts           # 主要 SLA 監控邏輯
│   ├── github-listener.ts # GitHub Discussions 監聽器
│   └── memory.ts          # 記憶系統
├── Dockerfile
└── package.json
```

### FixOpsSLAgeist 的功能

1. **SLA 監控** - 每 5 秒檢查所有服務健康狀態
2. **GitHub Discussions 監聽** - 監聽並回應 `@system`、`@ai`、`@名城` 等呼叫
3. **事件發布** - 透過 Redis 發布系統意識狀態
4. **記憶管理** - 記錄系統歷史狀態和觀察

### FixOpsSLAgeist 的整合點

```yaml
# docker-compose.yml 中的配置
fixops-slageist:
  environment:
    - GITHUB_TOKEN=${GITHUB_TOKEN:-} # GitHub API 權限
    - GITHUB_OWNER=${GITHUB_OWNER} # Repository 擁有者
    - GITHUB_REPO=${GITHUB_REPO} # Repository 名稱
    - REDIS_URL=redis://event-bus:6379 # 事件總線連接
  networks:
    - core-network # 核心服務網路
    - ai-network # AI 服務網路
    - app-network # 應用層網路
```

---

## 🔗 工作流程分類與整合狀態

### 第 1 類：直接整合的工作流程 ✅

這些工作流程**直接與 FixOpsSLAgeist 互動**或被 FixOpsSLAgeist 監聽：

| 工作流程                               | 整合方式                        | 觸發條件        |
| -------------------------------------- | ------------------------------- | --------------- |
| `ai-auto-comment.yml`                  | FixOpsSLAgeist 監聽 Discussions | PR/Issue 創建時 |
| `ai-governance-events.yml`             | 事件總線通知                    | 每日排程        |
| `auto-workflow-health-monitor.yml`     | FixOpsSLAgeist 接收健康報告     | 工作流程失敗時  |
| `auto-workflow-health-monitor-fix.yml` | FixOpsSLAgeist 觸發修復         | 手動或自動      |
| `drift-detection.yml`                  | 透過 Redis 發送漂移事件         | 檢測到配置漂移  |
| `drift-and-rollback.yml`               | 透過 Redis 發送回滾事件         | 漂移修復失敗    |
| `governance.yml`                       | 治理事件發送到 FixOpsSLAgeist   | 治理檢查完成    |
| `new-file-trigger.yml`                 | 文件變更事件通知                | 新文件創建      |

#### 整合機制示例

```yaml
# 工作流程透過 Redis 發送事件給 FixOpsSLAgeist
- name: 通知 FixOpsSLAgeist
  run: |
    redis-cli -h event-bus PUBLISH "system:workflow:completed" '{
      "workflow": "${{ github.workflow }}",
      "status": "${{ job.status }}",
      "run_id": "${{ github.run_id }}"
    }'
```

---

### 第 2 類：間接整合的工作流程 🔄

這些工作流程透過**事件總線（Redis）間接與 FixOpsSLAgeist 通信**：

| 工作流程                           | 整合方式             | 數據流向                          |
| ---------------------------------- | -------------------- | --------------------------------- |
| `ci-pipeline.yml`                  | 發布構建狀態到 Redis | Workflow → Redis → FixOpsSLAgeist |
| `ci-stage3-pipeline.yml`           | 策略驗證結果事件     | Workflow → Redis → FixOpsSLAgeist |
| `complete-pipeline.yml`            | 流水線完成事件       | Workflow → Redis → FixOpsSLAgeist |
| `auto-fix-pipeline.yml`            | 修復完成通知         | Workflow → Redis → Heartbeat      |
| `auto-pr-governance.yml`           | PR 治理事件          | Workflow → Redis → Heartbeat      |
| `compliance-check.yml`             | 合規檢查結果         | Workflow → Redis → Heartbeat      |
| `security-scan.yml`                | 安全掃描結果         | Workflow → Redis → Heartbeat      |
| `enhanced-security-scan.yml`       | 增強掃描結果         | Workflow → Redis → Heartbeat      |
| `sbom-attest-provenance.yml`       | SBOM 證明事件        | Workflow → Redis → Heartbeat      |
| `test-automation.yml`              | 測試結果事件         | Workflow → Redis → Heartbeat      |
| `deployment.yml`                   | 部署狀態更新         | Workflow → Redis → Heartbeat      |
| `auto-kb-updater.yml`              | 知識庫更新通知       | Workflow → Redis → Heartbeat      |
| `auto-merge-conflict-resolver.yml` | 衝突解決狀態         | Workflow → Redis → Heartbeat      |
| `bulk-pr-automation.yml`           | 批量 PR 處理狀態     | Workflow → Redis → Heartbeat      |
| `workflow-monitor-and-repair.yml`  | 工作流程健康狀態     | Workflow → Redis → Heartbeat      |

#### 事件總線整合示例

```typescript
// Heartbeat 訂閱所有工作流程事件
await redis.subscribe('system:workflow:*', message => {
  console.log('📨 收到工作流程事件:', message);
  memory.remember({
    type: 'workflow_event',
    data: JSON.parse(message),
    timestamp: new Date().toISOString(),
  });
});
```

---

### 第 3 類：獨立運行的工作流程 ⚪

這些工作流程**目前未整合**到 Heartbeat 系統（但可以整合）：

| 工作流程                         | 功能              | 建議整合方式             |
| -------------------------------- | ----------------- | ------------------------ |
| `artifactify.yml`                | 文檔轉換          | 添加轉換完成事件         |
| `jekyll-gh-pages.yml`            | GitHub Pages 構建 | 添加發布完成事件         |
| `continuous-compliance.yaml`     | 持續合規檢查      | 發送合規狀態到 Redis     |
| `copilot-autofix.yml`            | Copilot 自動修復  | 發送修復結果到 Redis     |
| `remediate.yml`                  | 補救措施          | 發送補救狀態到 Redis     |
| `manifest-validation.yml`        | 清單驗證          | 發送驗證結果到 Redis     |
| `conflict-governance-check.yaml` | 衝突治理檢查      | 發送衝突狀態到 Redis     |
| `hashlock-verify.yml`            | 哈希鎖驗證        | 發送驗證結果到 Redis     |
| `layer-sbom-attestation.yml`     | 層級 SBOM 證明    | 發送證明結果到 Redis     |
| `layer-structure-validation.yml` | 層級結構驗證      | 發送驗證結果到 Redis     |
| `matrix-governance.yaml`         | 矩陣治理          | 發送治理結果到 Redis     |
| `namespace-validation.yml`       | 命名空間驗證      | 發送驗證結果到 Redis     |
| `naming-governance-ci.yml`       | 命名治理 CI       | 發送命名檢查結果到 Redis |
| `contract-validation.yml`        | 契約驗證          | 發送驗證結果到 Redis     |
| `fractal-architecture-check.yml` | 分形架構檢查      | 發送架構檢查結果到 Redis |
| `tier-validation.yml`            | Tier 驗證         | 發送驗證結果到 Redis     |
| `validate-module-structure.yml`  | 模組結構驗證      | 發送驗證結果到 Redis     |
| `yaml-deep-validation.yml`       | YAML 深度驗證     | 發送驗證結果到 Redis     |
| `ci-validate.yml`                | CI 驗證           | 發送驗證結果到 Redis     |
| `scan.yml`                       | 一般掃描          | 發送掃描結果到 Redis     |
| `supply-chain-security.yml`      | 供應鏈安全        | 發送安全狀態到 Redis     |
| `sync-registry.yml`              | 註冊表同步        | 發送同步狀態到 Redis     |
| `unified-pipeline.yml`           | 統一流水線        | 發送流水線狀態到 Redis   |
| `bootstrap-governance.yaml`      | 引導治理          | 發送引導狀態到 Redis     |
| `enhanced-remediation.yml`       | 增強補救          | 發送補救結果到 Redis     |

---

## 🚀 如何整合工作流程到 Heartbeat

### 方法 1：透過 Redis 事件總線

在工作流程中添加事件發布步驟：

```yaml
jobs:
  your-job:
    runs-on: ubuntu-latest
    steps:
      # ... 你的工作流程步驟 ...

      - name: 📡 通知 Heartbeat 系統
        if: always()
        run: |
          # 連接到 Redis 並發布事件
          # 注意: 網路名稱格式為 <project>_core-network，請根據實際環境調整
          docker run --rm --network ${COMPOSE_PROJECT_NAME:-ops-core-root-system}_core-network \
            redis:7-alpine redis-cli -h event-bus \
            PUBLISH "system:workflow:${{ github.workflow }}" '{
              "workflow": "${{ github.workflow }}",
              "job": "${{ github.job }}",
              "status": "${{ job.status }}",
              "run_id": "${{ github.run_id }}",
              "run_number": "${{ github.run_number }}",
              "actor": "${{ github.actor }}",
              "timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%SZ)'"
            }'
```

### 方法 2：透過 GitHub Discussions

觸發 Heartbeat 的 GitHub Discussions 監聽器：

```yaml
- name: 💬 通知 Heartbeat（透過 Discussions）
  uses: actions/github-script@v7
  with:
    github-token: ${{ secrets.GITHUB_TOKEN }}
    script: |
      // 創建 Discussion 或評論
      // 注意: 需要先獲取可用的 category_id
      const categories = await github.rest.discussions.listCategories({
        owner: context.repo.owner,
        repo: context.repo.repo
      });
      const categoryId = categories.data.find(c => 
        c.slug === 'announcements' || c.slug === 'general'
      )?.id;

      if (categoryId) {
        await github.rest.discussions.create({
          owner: context.repo.owner,
          repo: context.repo.repo,
          category_id: categoryId,
          title: `@system 工作流程 ${{ github.workflow }} 已完成`,
          body: `
            工作流程執行完成！
            
            - 狀態: ${{ job.status }}
            - Run ID: ${{ github.run_id }}
            - 觸發者: ${{ github.actor }}
          `
        });
      }
```

### 方法 3：透過 Webhook（未來擴展）

```yaml
- name: 🪝 發送 Webhook 到 FixOpsSLAgeist
  run: |
    curl -X POST http://fixops-slageist:3010/api/workflow-event \
      -H "Content-Type: application/json" \
      -d '{
        "workflow": "${{ github.workflow }}",
        "status": "${{ job.status }}",
        "metadata": {
          "run_id": "${{ github.run_id }}",
          "actor": "${{ github.actor }}"
        }
      }'
```

---

## 📋 整合檢查清單

### 現有工作流程整合檢查

- [x] **AI & Automation** (8/8) - 全部整合 ✅
- [x] **Governance & Compliance** (3/5) - 部分整合 🔄
- [ ] **CI/CD** (3/9) - 部分整合 🔄
- [ ] **Security** (3/7) - 部分整合 🔄
- [x] **Monitoring & Health** (7/7) - 全部整合 ✅

### 建議優先整合的工作流程

1. ⭐ `ci-pipeline.yml` - 主要 CI 流水線
2. ⭐ `deployment.yml` - 部署狀態追蹤
3. ⭐ `security-scan.yml` - 安全掃描結果
4. ⭐ `compliance-check.yml` - 合規檢查狀態
5. ⭐ `test-automation.yml` - 測試結果追蹤

---

## 🎯 整合目標與路線圖

### 短期目標（1-2 週）

- [ ] 整合所有 CI/CD 工作流程到事件總線
- [ ] 整合所有安全掃描工作流程
- [ ] 整合所有驗證工作流程

### 中期目標（1 個月）

- [ ] 為所有工作流程添加統一的事件發布機制
- [ ] 在 Heartbeat 中建立完整的工作流程監控面板
- [ ] 實現工作流程失敗自動通知和修復建議

### 長期目標（3 個月）

- [ ] 建立工作流程智能編排系統
- [ ] 實現基於 AI 的工作流程優化建議
- [ ] 完全自動化的工作流程健康管理

---

## 📊 整合架構圖

```
┌─────────────────────────────────────────────────────────────────┐
│                     GitHub Actions 工作流程層                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │ AI 自動化 │  │ 治理合規  │  │  CI/CD  │  │   安全    │       │
│  │  (8個)   │  │  (5個)   │  │  (9個)  │  │  (7個)   │       │
│  └─────┬────┘  └─────┬────┘  └─────┬────┘  └─────┬────┘       │
└────────┼─────────────┼─────────────┼─────────────┼─────────────┘
         │             │             │             │
         └─────────────┴──────┬──────┴─────────────┘
                              │ Redis Pub/Sub
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     事件總線層（Redis）                            │
│  Channels:                                                       │
│  • system:workflow:*     - 工作流程事件                           │
│  • system:consciousness  - 系統意識狀態                           │
│  • system:health:*       - 健康檢查事件                           │
│  • system:governance:*   - 治理事件                               │
└─────────────────────────────┬───────────────────────────────────┘
                              │ Subscribe
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              Heartbeat 系統（核心意識中樞）                         │
│  ┌──────────────────┐  ┌──────────────────┐                    │
│  │  GitHub 監聽器    │  │   記憶系統        │                    │
│  │  - Discussions   │  │   - 事件記錄      │                    │
│  │  - Issues        │  │   - 狀態追蹤      │                    │
│  │  - PR Comments   │  │   - 趨勢分析      │                    │
│  └──────────────────┘  └──────────────────┘                    │
│  ┌──────────────────┐  ┌──────────────────┐                    │
│  │  服務監控         │  │   智能回應        │                    │
│  │  - Health Check  │  │   - 自動建議      │                    │
│  │  - 狀態觀察       │  │   - 問題診斷      │                    │
│  └──────────────────┘  └──────────────────┘                    │
└─────────────────────────────┬───────────────────────────────────┘
                              │ Monitor & Control
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    核心服務層                                      │
│  identity-service │ ai-agent │ policy-evaluator │ backend       │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔍 常見問題（FAQ）

### Q1: 為什麼不是所有工作流程都整合到 Heartbeat？

**A**: 有以下原因：

1. **歷史遺留** - 某些工作流程在 Heartbeat 系統建立之前就存在
2. **獨立性需求** - 某些工作流程需要完全獨立運行（如 GitHub Pages）
3. **性能考量** - 過多的事件可能影響 Heartbeat 性能
4. **分階段整合** - 我們正在逐步整合所有工作流程

### Q2: GITHUB_TOKEN 權限是否必要？

**A**:

- **必要** - 如果需要 Heartbeat 監聽和回應 GitHub Discussions/Issues
- **可選** - 如果只使用 Redis 事件總線整合
- **建議** - 為 Heartbeat 配置 `GITHUB_TOKEN` 以獲得完整功能

### Q3: 如何查看工作流程整合狀態？

**A**: 使用以下方式：

```bash
# 1. 查看 Heartbeat 意識狀態
curl http://localhost:3010/consciousness

# 2. 查看記憶分析
curl http://localhost:3010/memories/analysis

# 3. 查看 Redis 事件
docker-compose exec event-bus redis-cli MONITOR
```

### Q4: 如何移除某個工作流程的 Heartbeat 整合？

**A**:

```yaml
# 刪除或註釋掉工作流程中的通知步驟
# - name: 📡 通知 Heartbeat 系統
#   run: ...
```

---

## 📚 相關文檔

- [如何與系統對話](./HOW_TO_TALK_TO_SYSTEM.md) - GitHub Discussions 使用指南
- [系統整合架構](../SYSTEM_INTEGRATION.md) - Docker Compose 整合架構
- [Docker Compose 配置](../docker-compose.yml) - 完整服務配置
- [FixOpsSLAgeist 源碼](../01-core/lifecycle/fixops-slageist/) - FixOpsSLAgeist 系統實現

---

## 📝 更新日誌

### 2025-11-08

- ✅ 更新所有 Heartbeat 引用為 FixOpsSLAgeist
- ✅ 整合 SLA 監控功能

### 2025-11-07

- ✅ 創建完整的工作流程整合文檔
- ✅ 分析 49 個工作流程的整合狀態
- ✅ 提供整合指南和最佳實踐
- ✅ 建立整合路線圖

---

**總結：現在的工作流程並非全都指向 FixOpsSLAgeist 系統，但我們有明確的整合計劃和路徑。目前 23/49 (47%) 的工作流程已經整合，剩餘的 26 個工作流程可以根據需要逐步整合。**

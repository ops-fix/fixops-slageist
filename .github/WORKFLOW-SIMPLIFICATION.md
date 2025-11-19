# 工作流程簡化策略

## 設計原則

我們的 CI/CD 工作流程遵循以下核心原則：

### 1. **簡潔高效 (Simplicity First)**

- ✅ 保持最少數量的工作流程
- ✅ 每個工作流程有明確的單一職責
- ❌ 避免過度自動化
- ❌ 避免工作流程之間的循環觸發

### 2. **可控性優先 (Control Over Automation)**

- ✅ CI 失敗應該由開發者手動處理
- ✅ 自動化應該輔助而不是替代人工決策
- ❌ 不自動創建修復 PR（避免 PR 泛濫）
- ❌ 不在每個工作流完成時觸發額外檢查

### 3. **資源優化 (Resource Efficiency)**

- ✅ 避免頻繁的定時任務
- ✅ 使用智能觸發條件（paths-ignore 等）
- ❌ 避免在 workflow_run 事件上觸發新工作流
- ❌ 避免每 2 小時運行的檢查任務

## 當前統一工作流程架構

我們已經將 50+ 個工作流程整合為 **5 個統一工作流程**：

### 核心工作流程

#### 1. `ci-core-unified.yml` - 核心 CI 流水線

**觸發：** Push 到特定分支、Pull Request
**職責：**

- 代碼質量檢查（ESLint、Prettier、TypeScript）
- 單元測試
- 構建驗證
- AI 驅動的失敗分析（僅分析和報告）

**特點：**

- ✅ 智能路徑過濾（paths-ignore）
- ✅ 並行執行多個檢查
- ✅ 失敗時在 PR 中添加評論（不自動修復）

#### 2. `governance-unified.yml` - 治理與合規

**觸發：** Push、Pull Request、定時（每週）
**職責：**

- 模塊結構驗證
- 架構合規檢查
- OPA 策略驗證

#### 3. `security-unified.yml` - 安全與供應鏈

**觸發：** Push、Pull Request、定時（每日）
**職責：**

- SAST 安全掃描
- 依賴掃描
- SBOM 生成

#### 4. `deployment-unified.yml` - 部署與運維

**觸發：** 手動觸發、Release
**職責：**

- 部署到 staging/production
- 配置漂移檢測

#### 5. `automation-monitor.yml` - 自動化監控

**觸發：** 定時（每 6 小時）、手動觸發
**職責：**

- 監控工作流程健康狀態
- 更新知識庫（如需要）
- **僅報告問題，不自動修復**

## 為什麼不需要 auto-fix-checks.yml

### 問題分析

auto-fix-checks.yml 會帶來以下問題：

1. **過度觸發導致資源浪費**

   ```yaml
   on:
     workflow_run:
       workflows: ['*'] # 任何工作流完成都觸發
     schedule:
       - cron: '0 */2 * * *' # 每 2 小時觸發
   ```

   - 如果有 5 個工作流，每次 CI 運行都會觸發 5 次
   - 加上定時任務，每天額外運行 12 次
   - 造成 CI 資源嚴重浪費

2. **自動創建 PR 的問題**
   - 可能造成 PR 泛濫
   - 自動修復可能不正確，需要人工審查
   - 打斷開發者工作流程

3. **循環觸發風險**

   ```
   CI 失敗 → auto-fix 觸發 → 創建 PR → 觸發 CI →
   CI 再次失敗 → auto-fix 再次觸發 → ...
   ```

4. **增加複雜度**
   - 489 行額外代碼
   - 4 個新的 job
   - 需要額外權限（actions: write, checks: read）

### 更好的方案

#### 方案 1: 手動處理 CI 失敗（推薦）

**優點：**

- 開發者完全控制修復過程
- 避免自動化錯誤
- 學習和改進代碼質量

**實施：**

- CI 失敗時在 PR 中添加詳細錯誤信息（已實現）
- 開發者根據錯誤信息手動修復
- 推送修復後重新觸發 CI

#### 方案 2: 提供手動修復工具

如果需要輔助工具，可以提供：

```bash
# 本地修復腳本
./scripts/fix-lint.sh      # 修復 ESLint 錯誤
./scripts/fix-format.sh    # 修復格式問題
./scripts/fix-deps.sh      # 重新安裝依賴
```

**優點：**

- 開發者在本地運行，完全可控
- 不消耗 CI 資源
- 可以立即查看結果

#### 方案 3: 簡化的通知機制

在 automation-monitor.yml 中添加簡單通知：

```yaml
- name: Notify on persistent failures
  if: steps.check-failures.outputs.failure-count > 5
  run: |
    echo "⚠️ 檢測到 ${{ steps.check-failures.outputs.failure-count }} 個持續失敗"
    echo "請手動檢查並修復"
    # 可選：發送通知到 Slack/Email
```

**優點：**

- 提醒但不自動修復
- 不創建額外的 PR
- 資源消耗最小

## CI 失敗處理最佳實踐

### 開發者工作流程

1. **本地開發時**

   ```bash
   # 提交前本地檢查
   npm run lint
   npm run test
   npm run build
   ```

2. **CI 失敗時**

   ```bash
   # 查看 CI 錯誤信息
   # 本地修復
   npm run lint -- --fix
   npx prettier --write .

   # 提交並推送
   git add .
   git commit -m "fix: resolve CI failures"
   git push
   ```

3. **使用預提交鉤子**
   ```json
   {
     "husky": {
       "hooks": {
         "pre-commit": "npm run lint-staged",
         "pre-push": "npm run test"
       }
     }
   }
   ```

### CI 工作流程優化

1. **智能跳過**

   ```yaml
   paths-ignore:
     - '**.md'
     - 'docs/**'
     - '.github/workflows-archive/**'
   ```

2. **並行執行**

   ```yaml
   jobs:
     lint:
       # 並行運行
     test:
       # 並行運行
     build:
       # 並行運行
   ```

3. **快速失敗**

   ```yaml
   strategy:
     fail-fast: true
   ```

4. **合理的超時**
   ```yaml
   timeout-minutes: 15 # 防止卡住
   ```

## 監控和報告策略

### automation-monitor.yml 職責

**應該做的：**

- ✅ 監控工作流程數量和健康狀態
- ✅ 檢查文檔是否需要更新
- ✅ 生成健康報告
- ✅ 記錄持續失敗的檢查（僅報告）

**不應該做的：**

- ❌ 自動修復代碼
- ❌ 自動創建 PR
- ❌ 觸發額外的工作流程
- ❌ 頻繁運行（6 小時一次已足夠）

### 報告示例

```markdown
## 🏥 Workflow Health Report

**Status**: Healthy
**Total Workflows**: 5
**Issues**: 0

### ✅ System Health

- Unified CI/CD pipelines operational
- All checks running smoothly
- No persistent failures detected

### 📊 Statistics (Last 24h)

- Total CI runs: 25
- Success rate: 96%
- Average duration: 8 minutes
- Failed checks: 1 (已手動修復)
```

## 總結

### 核心原則

1. **Keep It Simple** - 5 個工作流程足夠
2. **Human Control** - 開發者手動處理 CI 失敗
3. **Resource Efficient** - 避免過度自動化
4. **Clear Responsibility** - 每個工作流程職責明確

### 不建議實施

- ❌ auto-fix-checks.yml（過度自動化）
- ❌ 在 workflow_run 上觸發新工作流
- ❌ 自動創建修復 PR
- ❌ 頻繁的定時檢查（<6 小時）

### 建議保持

- ✅ 5 個統一工作流程
- ✅ 簡單的監控和報告
- ✅ 手動修復 CI 失敗
- ✅ 本地開發工具和腳本

---

**最後更新**: 2025-11-09  
**維護者**: DevOps Team  
**原則**: Simplicity, Control, Efficiency

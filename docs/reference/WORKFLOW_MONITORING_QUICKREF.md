# Workflow Monitoring - Quick Reference

## 快速開始

### 查看每日報告
```bash
# 位置: GitHub Actions > Workflow Monitoring & Analytics > Artifacts
# 文件: daily-summary-{run_id}
# 頻率: 每天 8:00 UTC
```

### 手動生成報告
1. 前往 Actions 頁面
2. 選擇 "Workflow Monitoring & Analytics"
3. 點擊 "Run workflow"
4. 選擇報告類型並執行

### 查看失敗警報
```bash
# Issues 頁面
# 標籤: workflow-failure, needs-investigation
# 自動創建條件: 同一工作流程失敗 >1 次
```

## 常用命令

### GitHub CLI

```bash
# 查看所有工作流程
gh workflow list

# 查看監控工作流程運行
gh run list --workflow="Workflow Monitoring & Analytics"

# 查看特定運行日誌
gh run view <run-id> --log

# 手動觸發監控
gh workflow run "Workflow Monitoring & Analytics" \
  -f report-type=summary
```

### 檢查指標

```bash
# 下載指標數據
gh run download <run-id> -n workflow-metrics-*

# 查看摘要
gh run download <run-id> -n daily-summary-*
cat workflow-summary.md
```

## 關鍵指標

| 指標 | 目標 | 當前 |
|------|------|------|
| 成功率 | >95% | 監控中 |
| 執行時間 | <10分鐘 | 監控中 |
| 失敗率 | <5% | 監控中 |
| 重試次數 | <2次 | 監控中 |

## 優化檢查清單

### 每週檢查
- [ ] 審查失敗工作流程
- [ ] 檢查性能趨勢
- [ ] 識別瓶頸
- [ ] 更新優化計劃

### 優化技巧

#### 1. 添加快取
```yaml
- uses: actions/cache@v3
  with:
    path: node_modules
    key: ${{ runner.os }}-npm-${{ hashFiles('**/package-lock.json') }}
```

#### 2. 並行執行
```yaml
jobs:
  test-unit:
    # 獨立運行
  test-integration:
    # 獨立運行
  build:
    needs: [test-unit, test-integration]
```

#### 3. 添加重試
```yaml
- uses: nick-invision/retry@v2
  with:
    max_attempts: 3
    command: npm install
```

## 常見問題

### Q: CI 失敗但本地正常？
A: 可能是依賴問題。檢查：
1. package-lock.json 是否同步
2. Node 版本是否一致
3. 環境變數是否設置

### Q: 工作流程執行太慢？
A: 優化步驟：
1. 添加依賴快取
2. 並行執行獨立任務
3. 使用選擇性測試

### Q: 找不到監控數據？
A: 檢查：
1. Actions 權限是否正確
2. 工作流程是否已執行
3. Artifacts 保留期限

## 報告問題

### 創建 Issue
```markdown
標題: [Workflow] 問題描述

內容:
- 工作流程: 名稱
- Run ID: 連結
- 錯誤: 錯誤訊息
- 重現: 步驟
- 預期: 預期行為
```

### 標籤
- `workflow-issue` - 一般問題
- `workflow-failure` - 失敗
- `workflow-performance` - 性能問題

## 資源連結

- 📚 [完整指南](./WORKFLOW_MONITORING_GUIDE.md)
- 🔧 [工作流程配置](../../.github/workflows/workflow-monitor.yml)
- 💬 [討論區](https://github.com/root-gov-dev/ops-core-root-system/discussions)
- 🐛 [問題追蹤](https://github.com/root-gov-dev/ops-core-root-system/issues?q=label:workflow-failure)

## 支援

- **Slack**: #ci-cd-support
- **Email**: devops@company.com
- **on-call**: @devops-team

---
**更新**: 2025-11-17 | **版本**: 1.0

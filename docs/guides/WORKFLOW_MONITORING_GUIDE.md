# Workflow Monitoring & Optimization Guide

## 概述

此監控系統追蹤所有GitHub Actions工作流程的執行情況，提供性能分析和優化建議。

## 功能特性

### 1. 自動監控
- 🔍 監控所有工作流程執行
- 📊 收集執行指標和統計數據
- ⚠️ 自動檢測重複失敗
- 📈 生成每日摘要報告

### 2. 性能分析
- 執行時間追蹤
- 成功率統計
- 失敗模式識別
- 瓶頸檢測

### 3. 自動化報告
- 每日摘要（每天8AM UTC）
- 失敗警報（重複失敗時）
- 性能優化建議
- 趨勢分析

## 使用方式

### 查看監控數據

#### 每日摘要報告
```bash
# 自動生成：每天 8:00 UTC
# 位置：Artifacts -> daily-summary-*
```

#### 手動生成報告
```bash
# 在 GitHub Actions 頁面
1. 選擇 "Workflow Monitoring & Analytics"
2. 點擊 "Run workflow"
3. 選擇報告類型：
   - summary: 概要報告
   - detailed: 詳細報告  
   - performance: 性能分析
```

### 查看失敗分析

當工作流程失敗時：
1. 自動收集失敗信息
2. 分析失敗模式
3. 如重複失敗，創建Issue
4. 標記為 `workflow-failure` 和 `needs-investigation`

### 下載指標數據

```bash
# 從 Artifacts 下載
# 文件名：workflow-metrics-*
# 格式：JSON
# 保留期：30天
```

## 監控指標

### 核心指標

| 指標 | 描述 | 目標值 |
|------|------|--------|
| 成功率 | 工作流程成功百分比 | >95% |
| 平均執行時間 | 工作流程平均時長 | <10分鐘 |
| 失敗率 | 工作流程失敗百分比 | <5% |
| 重試次數 | 平均重試次數 | <2次 |

### 性能指標

| 指標 | 描述 | 追蹤方式 |
|------|------|----------|
| 排隊時間 | 等待執行時間 | workflow_run.created_at |
| 執行時間 | 實際執行時長 | start to complete |
| 總時間 | 排隊+執行時間 | created to completed |

## 優化建議

### 1. 快取策略

實現依賴快取：
```yaml
- uses: actions/cache@v3
  with:
    path: |
      ~/.pnpm-store
      node_modules
    key: ${{ runner.os }}-pnpm-${{ hashFiles('**/pnpm-lock.yaml') }}
    restore-keys: |
      ${{ runner.os }}-pnpm-
```

### 2. 並行執行

獨立任務並行運行：
```yaml
jobs:
  lint:
    # 獨立任務
  test:
    # 獨立任務
  build:
    needs: [lint, test]  # 依賴任務
```

### 3. 選擇性測試

僅運行受影響的測試：
```yaml
- name: Get changed files
  id: changed-files
  uses: tj-actions/changed-files@v39

- name: Run affected tests
  run: |
    npm test -- ${{ steps.changed-files.outputs.all_changed_files }}
```

### 4. 錯誤處理

添加重試邏輯：
```yaml
- uses: nick-invision/retry@v2
  with:
    timeout_minutes: 10
    max_attempts: 3
    retry_on: error
    command: npm install
```

## 故障排除

### 常見問題

#### 1. 監控數據未收集
**原因：** workflow_run 事件未觸發
**解決：** 檢查工作流程權限設置

#### 2. 摘要報告為空
**原因：** 過去24小時內無工作流程執行
**解決：** 正常現象，等待工作流程執行

#### 3. Issue 未自動創建
**原因：** 權限不足或已存在類似Issue
**解決：** 檢查 `issues: write` 權限

### 調試步驟

```bash
# 1. 檢查監控工作流程狀態
gh workflow list

# 2. 查看最近運行
gh run list --workflow="Workflow Monitoring & Analytics"

# 3. 查看日誌
gh run view <run-id> --log

# 4. 手動觸發
gh workflow run "Workflow Monitoring & Analytics"
```

## 團隊反饋收集

### 反饋渠道

1. **GitHub Discussions**
   - 主題：Workflow Performance
   - 標籤：`workflow`, `performance`

2. **Issues**
   - 模板：Workflow Issue Template
   - 標籤：`workflow-issue`

3. **每週回顧**
   - 時間：每週五
   - 議程：性能回顧、問題討論

### 反饋類別

- 🐌 執行速度慢
- ❌ 誤報錯誤
- ❓ 不清楚的錯誤訊息
- 📚 文檔缺失
- 💡 優化建議

## 持續改進

### 每週任務

- [ ] 審查失敗工作流程
- [ ] 分析性能趨勢
- [ ] 實施優化建議
- [ ] 更新文檔
- [ ] 收集團隊反饋

### 每月任務

- [ ] 生成月度報告
- [ ] 評估改進效果
- [ ] 調整監控閾值
- [ ] 規劃下月優化
- [ ] 團隊培訓

## 性能目標

### 短期目標（1-2週）

- ✅ 實現自動監控
- ✅ 收集基準數據
- ✅ 識別優化機會
- ✅ 實施快取策略

### 中期目標（1個月）

- 📊 降低執行時間30%
- 📈 提升成功率至95%+
- 🔧 自動化錯誤分析
- 📚 完整文檔覆蓋

### 長期目標（3個月）

- 🎯 執行時間 <5分鐘
- 🎯 成功率 >98%
- 🎯 零手動干預
- 🎯 完全自動化優化

## 資源

### 相關文檔

- [GitHub Actions 文檔](https://docs.github.com/actions)
- [Workflow 語法](https://docs.github.com/actions/reference/workflow-syntax-for-github-actions)
- [性能優化指南](https://docs.github.com/actions/using-workflows/caching-dependencies-to-speed-up-workflows)

### 工具

- GitHub CLI: `gh`
- Actions Toolkit: `@actions/toolkit`
- Metrics Dashboard: (計劃中)

## 支援

### 聯繫方式

- **Slack**: #ci-cd-support
- **Email**: devops@company.com
- **GitHub**: @devops-team

### 報告問題

創建Issue時包含：
1. 工作流程名稱
2. Run ID
3. 錯誤訊息
4. 重現步驟
5. 預期行為

---

**最後更新**: 2025-11-17  
**維護者**: DevOps Team  
**版本**: 1.0.0

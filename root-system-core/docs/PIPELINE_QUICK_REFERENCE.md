# 流水線快速參考指南

## 執行順序一覽

```
1️⃣  準備環境 (Setup)                    [必須]
    ├── Checkout 程式碼
    ├── 設置 Node.js
    └── 安裝依賴
           ↓
    ┌──────┴──────┬──────────┐
    ↓             ↓          ↓
2️⃣  程式碼品質   3️⃣  安全掃描  4️⃣  衝突檢測   [並行]
    ├── ESLint   ├── npm audit  ├── Git衝突
    ├── Prettier ├── 密鑰掃描   └── 模組衝突
    └── TypeScript
           ↓
    ┌──────┴──────┐
    ↓             ↓
5️⃣  構建         [關鍵]
    └── npm build
           ↓
    ┌──────┴──────┐
    ↓             ↓
6️⃣  測試         7️⃣  合規驗證    [並行]
    ├── 單元測試  ├── 策略驗證
    └── 整合測試  └── 配置驗證
           ↓
8️⃣  供應鏈安全                          [關鍵]
    ├── SBOM
    ├── 雜湊
    └── 簽名
           ↓
9️⃣  部署準備                            [條件]
    └── 檢查條件
           ↓
🔟 報告生成                              [始終]
    ├── 彙總報告
    ├── PR評論
    └── Issue創建
```

## 階段狀態解釋

| 符號 | 說明         |
| ---- | ------------ |
| ✅   | 成功完成     |
| ❌   | 執行失敗     |
| ⏭️   | 跳過執行     |
| ⏳   | 正在執行     |
| ⚠️   | 完成但有警告 |

## 快速命令

### 本地驗證 (推送前)

```bash
# 完整 CI 流程
make ci

# 單獨執行各階段
make install        # 安裝依賴
make lint          # 程式碼品質
make test          # 測試
make build         # 構建
make governance    # 治理驗證
```

### 手動觸發流水線

```bash
# 使用 GitHub CLI
gh workflow run complete-pipeline.yml

# 跳過測試
gh workflow run complete-pipeline.yml -f skip_tests=true

# 指定部署環境
gh workflow run complete-pipeline.yml -f deploy_environment=dev
```

## 關鍵階段檢查清單

### ✅ 推送前檢查

- [ ] 程式碼已 lint (`make lint`)
- [ ] 測試通過 (`make test`)
- [ ] 本地構建成功 (`make build`)
- [ ] 無明顯衝突

### ✅ PR 審查檢查

- [ ] 流水線全綠
- [ ] 無安全漏洞
- [ ] 測試覆蓋率足夠
- [ ] 合規驗證通過

### ✅ 合併前檢查

- [ ] 所有審查批准
- [ ] 流水線成功
- [ ] 無衝突
- [ ] 文檔已更新

## 常用工件

| 工件名稱              | 內容             | 保留期 |
| --------------------- | ---------------- | ------ |
| code-quality-reports  | ESLint 報告      | 30天   |
| security-reports      | 安全掃描結果     | 30天   |
| test-reports          | 測試結果和覆蓋率 | 30天   |
| compliance-reports    | 合規報告         | 90天   |
| supply-chain-reports  | SBOM, 雜湊, 簽名 | 90天   |
| final-pipeline-report | 彙總報告         | 90天   |

## 時間預估

| 階段       | 預估時間       |
| ---------- | -------------- |
| 準備環境   | 2-3 分鐘       |
| 程式碼品質 | 3-5 分鐘       |
| 安全掃描   | 2-4 分鐘       |
| 衝突檢測   | 1-2 分鐘       |
| 構建       | 5-10 分鐘      |
| 測試       | 10-15 分鐘     |
| 合規驗證   | 3-5 分鐘       |
| 供應鏈安全 | 2-3 分鐘       |
| 部署準備   | 1-2 分鐘       |
| 報告生成   | 1-2 分鐘       |
| **總計**   | **30-50 分鐘** |

_實際時間取決於程式碼大小和快取命中率_

## 失敗處理流程

```
流水線失敗
    ↓
自動創建 Issue
    ↓
通知團隊
    ↓
查看日誌和報告
    ↓
識別問題
    ↓
本地修復
    ↓
推送修復
    ↓
流水線重新執行
```

## 環境變數

| 變數               | 值    | 用途         |
| ------------------ | ----- | ------------ |
| NODE_VERSION       | 18    | Node.js 版本 |
| PYTHON_VERSION     | 3.11  | Python 版本  |
| ARTIFACT_RETENTION | 30/90 | 工件保留天數 |

## 觸發條件快查

### 自動觸發

- ✅ Push 到 main
- ✅ Push 到 develop
- ✅ Push 到 feature/\*
- ✅ Push 到 copilot/\*
- ✅ PR opened/sync/reopen

### 手動觸發參數

- `skip_tests`: 跳過測試 (true/false)
- `deploy_environment`: 部署環境 (none/dev/staging/production)

## 權限需求

```yaml
contents: read # 讀取代碼
pull-requests: write # PR 評論
issues: write # 創建 Issue
actions: read # 讀取 Actions
checks: write # 寫入檢查
```

## 問題排查速查

| 問題          | 可能原因          | 解決方案                  |
| ------------- | ----------------- | ------------------------- |
| Setup 失敗    | 網絡問題/依賴問題 | 檢查 package-lock.json    |
| Lint 失敗     | 代碼風格問題      | 運行 `make lint` 本地修復 |
| Build 失敗    | TypeScript 錯誤   | 運行 `make build` 檢查    |
| Test 失敗     | 測試用例問題      | 運行 `make test` 調試     |
| Security 警告 | 依賴漏洞          | 執行 `npm audit fix`      |

## 優化建議

### 提升速度

1. 確保 package-lock.json 已提交
2. 避免不必要的依賴
3. 使用快取
4. 減少構建產物大小

### 提升可靠性

1. 增加測試覆蓋率
2. 使用確定性構建
3. 固定依賴版本
4. 定期更新依賴

## 相關連結

- [完整架構文檔](./PIPELINE_ARCHITECTURE.md)
- [Makefile](../Makefile)
- [工作流程檔案](../.github/workflows/complete-pipeline.yml)

---

**提示**: 將此頁面加入書籤以便快速查閱！

# root-system-core（資料聚合 / 集成專區）

## Data Aggregation & Integration Area

此區域已重新定位為「資料聚合/集成專區」（Data Aggregation & Integration Area），專門用於參考、彙整、視覺化整合。

## 定位與目的

- **定位**: 資料聚合/集成專區（reference-only, integration-view, non-executable）
- **目的**: 提供跨模組視圖、索引與對照，僅供參考與整合可視化
- **狀態**: 靜態聚合與索引，不作為執行來源

## 治理規範

### 嚴格禁止 (PROHIBITED)

此區絕對不得作為：

1. **CI/CD 來源**: 不得被任何 GitHub Actions workflow、GitLab CI 或其他自動化流程引用
2. **部署來源**: 不得被部署腳本、配置或流程使用
3. **Import 路徑**: 不得被任何程式碼作為 import/require/include 來源
4. **執行路徑**: 不得包含或執行任何可執行腳本
5. **配置來源**: 不得被 Makefile、Dockerfile、docker-compose 或其他配置引用

### 允許內容 (ALLOWED)

僅允許存放以下類型的參考資料：

1. **索引文件**: README.md, INDEX.md, 目錄對照表
2. **視覺化文件**: 架構圖、流程圖、Mermaid diagrams
3. **聚合報表**: 資產清單、統計數據、彙整資訊
4. **元數據**: inventory.json, index.yaml, aggregated-index.yaml
5. **鏡像索引**: 對活躍來源的參考與說明（mirrors/ 子目錄）
6. **說明文件**: 跨模組整合說明、對照文件

### 工作流防護

所有 GitHub Actions workflows 必須包含以下設定以防止誤用：

```yaml
on:
  push:
    paths-ignore:
      - 'root-system-core/**'
  pull_request:
    paths-ignore:
      - 'root-system-core/**'
  workflow_dispatch:
    # Manual workflow runs should also respect paths-ignore
    # Note: workflow_dispatch doesn't support paths-ignore directly
    # Manual validation is required before running on root-system-core changes
```

**重要提醒**:

- `workflow_dispatch` 事件不直接支援 `paths-ignore`
- 手動觸發工作流時，請確認不會處理 `root-system-core/**` 的檔案
- 在工作流步驟中可添加額外檢查以跳過 root-system-core 相關處理

## 目錄結構

```
root-system-core/
├── AGGREGATION_README.md          # 本文件（治理規範）
├── overview.md                     # 高層視圖與導覽
├── aggregated-index.yaml           # 聚合清單與狀態
├── inventory.json                  # 聚合區檔案清單與元數據
├── mirrors/                        # 活躍來源的鏡像索引
│   ├── <dir-name>/
│   │   └── INDEX.md               # 指向根目錄活躍來源的索引
│   └── ...
├── <aggregated-dir-1>/            # 從根目錄聚合的子目錄
├── <aggregated-dir-2>/
└── ...
```

## 使用指南

### 如何參考此區的資訊

✅ **正確做法**:

- 閱讀 README 和索引文件了解系統架構
- 查看 inventory.json 了解資產分佈
- 使用 aggregated-index.yaml 找到對應的活躍來源
- 透過 mirrors/ 下的索引找到實際工作目錄

❌ **錯誤做法**:

- 在程式碼中 import/require root-system-core 下的模組
- 在 workflow 中引用 root-system-core 下的檔案
- 在部署腳本中使用 root-system-core 的配置
- 執行 root-system-core 下的任何腳本

### 查找活躍來源

如果需要引用或修改某個功能模組：

1. 查看 `aggregated-index.yaml` 確認該模組的狀態
2. 如果狀態為 "active-at-root (mirrored-index)"，則：
   - 到根目錄尋找對應目錄
   - 使用根目錄的路徑進行引用和修改
3. 如果狀態為 "aggregated"，則該模組已不再活躍使用

## 聚合內容說明

### 完全聚合目錄 (Fully Aggregated)

以下目錄已從根目錄移至此聚合區，不再被系統引用：

- `argocd-hooks/` - ArgoCD Hooks 配置
- `automation-config/` - 自動化配置
- `gatekeeper/` - Gatekeeper 策略
- `namespaces/` - Kubernetes 命名空間配置
- `operations/` - 運維文檔

### 鏡像索引目錄 (Mirrored Index)

以下目錄仍在根目錄保持活躍，此處僅提供鏡像索引：

- 所有 `XX-*` 編號目錄（01-core 至 13-testing）
- `apps/`, `ci/`, `config/`, `data/`, `deployment/`, `docs/`
- `governance/`, `infrastructure/`, `manifests/`, `policies/`
- `scripts/`, `security/`, `tests/`, `tools/`
- 以及其他被系統引用的目錄

詳細清單請參考 `aggregated-index.yaml`

## 維護指南

### 添加新的參考資料

如需在此區添加新的參考資料：

1. 確認資料類型符合「允許內容」規範
2. 放置於適當的子目錄或創建新的聚合子目錄
3. 更新 `aggregated-index.yaml` 和 `inventory.json`
4. 更新 `overview.md` 以反映新的內容

### 更新鏡像索引

當根目錄的活躍來源發生重大變更時：

1. 更新對應的 `mirrors/<dir-name>/INDEX.md`
2. 記錄變更的概要資訊
3. 確保索引仍指向正確的活躍路徑

## 回滾方式

如需回滾此聚合架構：

1. 將聚合目錄移回根目錄：

   ```bash
   git mv root-system-core/argocd-hooks ./
   git mv root-system-core/automation-config ./
   git mv root-system-core/gatekeeper ./
   git mv root-system-core/namespaces ./
   git mv root-system-core/operations ./
   ```

2. 移除工作流的 paths-ignore 設定

3. 恢復工作流中對 root-system-core 的引用

## 證據與審計

所有聚合操作均產生以下證據檔案：

- `artifacts/root-system-core-aggregation.dual-hash.json` - 雙雜湊證據（SHA3-512 + BLAKE3）

## 聯絡資訊

如有疑問或需要協助，請查看：

- 系統架構文檔: `/docs/`
- 治理規範: `/governance/`
- 提交 Issue: 透過 GitHub Issues

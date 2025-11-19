# Aggregation Overview

## 資料聚合/集成專區概覽

### 目的 (Purpose)

本區提供跨模組視圖、索引與對照，嚴禁作為任何執行或引用來源。

This area provides cross-module views, indices, and references. It is **strictly prohibited** from being used as an execution or reference source.

### 開發與部署 (Development & Deployment)

若需開發或部署，請至原始路徑操作（活躍來源以鏡像索引註記）。

For development or deployment, operate at the original paths (active sources are marked with mirror indices).

### CI/CD 防護 (CI/CD Protection)

建議在 CI/CD 工作流中加入 \`paths-ignore: 'root-system-core/\*\*'\` 以避免誤掃描。

All CI/CD workflows should include \`paths-ignore: 'root-system-core/\*\*'\` to prevent accidental scanning.

## 結構導覽 (Structure Guide)

### 核心文件 (Core Files)

- **aggregated-index.yaml**: 聚合清單與狀態 (Aggregated list with status)
- **inventory.json**: 聚合區內檔案清單與大小 (File inventory with sizes)
- **overview.md**: 本文件 (This file)
- **README.md**: 區域說明 (Area description)

### 治理規範 (Governance Rules)

#### 使用限制 (Usage Restrictions)

1. **不可執行** (Not Executable): 本區檔案不可執行
2. **不可 Import** (Not Importable): 不可作為程式碼引用來源
3. **不可作為工作流輸入** (Not Workflow Input): CI/CD 不可讀取本區

#### 允許用途 (Allowed Uses)

1. **README/INDEX**: 說明文件
2. **對照表** (Reference Tables): 資料對照與映射
3. **視覺化** (Visualizations): 架構圖、流程圖
4. **Metadata**: 僅元數據資產

### 強制規則 (Enforcement)

任何需要被自動化工具使用的內容，必須在原始位置註冊與引用。

Any content needed by automation tools MUST be registered and referenced at its original location.

---

**Generated**: $(date -u '+%Y-%m-%d %H:%M:%S UTC')

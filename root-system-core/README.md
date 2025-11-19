# root-system-core（資料聚合 / 集成專區）

## Data Aggregation & Integration Area

### 定位 (Purpose)
本區僅供「參考、彙整、視覺化整合」，不得作為任何執行或引用來源。

This area is for **reference, aggregation, and visualization integration only**. 
It must NOT be used as an execution source or reference path.

### 禁止 (Prohibited)
- ❌ CI/CD 來源 (CI/CD source)
- ❌ 部署來源 (Deployment source)
- ❌ Import 路徑 (Import path)
- ❌ 腳本執行路徑 (Script execution path)
- ❌ 工作流輸入 (Workflow input)

### 允許 (Allowed)
- ✅ 索引 (Indices)
- ✅ 對照表 (Reference tables)
- ✅ 映射 (Mappings)
- ✅ 快照 (Snapshots)
- ✅ 清單 (Inventories)
- ✅ 視覺化 (Visualizations)
- ✅ 說明文件 (Documentation - reference-only)

### 規則 (Rules)
若需引用，請引用原始位置，不得引用本區內容。

**If you need to reference code or configurations, use the original location, NOT this aggregation area.**

### 治理防護 (Governance Protection)
所有 GitHub Actions workflows 已配置 \`paths-ignore\` 以排除此區域：
\`\`\`yaml
on:
  push:
    paths-ignore:
      - 'root-system-core/**'
\`\`\`

### 目錄結構 (Directory Structure)
- \`README.md\` - 本文件 (This file)
- \`overview.md\` - 高層視圖 (High-level overview)
- \`aggregated-index.yaml\` - 聚合清單 (Aggregated index)
- \`inventory.json\` - 資產清單 (Asset inventory)
- \`mirrors/\` - 活躍目錄的鏡像索引 (Mirror indices for active directories)
- \`<aggregated-dirs>/\` - 已聚合的目錄 (Aggregated directories)

### 最後更新 (Last Updated)
$(date -u '+%Y-%m-%d %H:%M:%S UTC')

---
**⚠️ WARNING**: Do not import, execute, or reference files from this directory in any automation, CI/CD, or deployment processes.

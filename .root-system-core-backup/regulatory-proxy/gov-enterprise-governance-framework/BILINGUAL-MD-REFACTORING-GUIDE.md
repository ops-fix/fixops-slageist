# 雙語 .md 文件重構指南

# Bilingual .md File Refactoring Guide

---

## 📋 執行總結 / Execution Summary

### 繁體中文

**完成狀態**：

- ✅ 已完成：46 個模組的雙語 .md 文件生成
- ⏳ 待處理：38 個現有 .md 文件需重構為雙語格式
- 📊 總計：84 個模組（實際掃描發現 81 個，加上 3 個優先級 0 文檔）

**已生成的模組**：

- 所有 src/ 子目錄（ai-architect, architecture, components, domain, features, hooks, modules, pages, services, store 等）
- 3 個優先級 0 治理文檔（enterprise-governance, platform-infrastructure-governance, observability-platform）

**待重構的模組**（已有 README 的 38 個根目錄）：

- ai-ml, argocd-hooks, artifacts, ci, ci-cd, compliance, config, data
- deployment, docs, examples, gatekeeper, gitops, governance
- infra, infrastructure, intelligent-automation, kyverno, manifests, metadata
- monitoring, namespaces, observability, operations, platform
- platform-governance, policies, registry, scripts, secrets, security
- skills, src, supplychain, templates, tests, tools

### English

**Completion Status**:

- ✅ Completed: 46 modules with bilingual .md files generated
- ⏳ Pending: 38 existing .md files need refactoring to bilingual format
- 📊 Total: 84 modules (81 scanned + 3 priority 0 documents)

**Generated Modules**:

- All src/ subdirectories (ai-architect, architecture, components, domain, features, hooks, modules, pages, services, store, etc.)
- 3 priority 0 governance documents (enterprise-governance, platform-infrastructure-governance, observability-platform)

**Modules Needing Refactoring** (38 root directories with existing READMEs):

- ai-ml, argocd-hooks, artifacts, ci, ci-cd, compliance, config, data
- deployment, docs, examples, gatekeeper, gitops, governance
- infra, infrastructure, intelligent-automation, kyverno, manifests, metadata
- monitoring, namespaces, observability, operations, platform
- platform-governance, policies, registry, scripts, secrets, security
- skills, src, supplychain, templates, tests, tools

---

## 🎯 雙語文檔格式規範 / Bilingual Document Format Specification

### 繁體中文

所有 .md 文件必須遵循以下雙語格式：

```markdown
# 模組名稱（繁體中文）

## Module Name (English)

---

**Document Governance Metadata / 文檔治理元數據**
\`\`\`yaml
doc_id: module-name
version: 1.0.0
category: module
status: published
responsibility_zh: |
繁體中文責任描述
responsibility_en: |
English responsibility description
\`\`\`

---

## 📋 概述 / Overview

### 繁體中文

繁體中文概述內容

### English

English overview content

---

## 🎯 核心功能 / Core Features

### 繁體中文

- 功能 1
- 功能 2

### English

- Feature 1
- Feature 2

---

## 🛠 使用方式 / Usage

### 繁體中文

使用方法說明（繁體中文）

### English

Usage instructions (English)

---

## 📑 參數 / Parameters

### 繁體中文

參數說明表格

### English

Parameter description table

---

## 🧪 範例 / Examples

### 繁體中文

\`\`\`yaml

# 繁體中文範例

\`\`\`

### English

\`\`\`yaml

# English example

\`\`\`
```

### English

All .md files must follow this bilingual format:

[Same content structure as above]

---

## 🔧 重構工具 / Refactoring Tools

### 繁體中文

**可用工具**：

1. **bilingual-doc-generator.js**：用於從 metadata YAML 生成雙語文檔

   ```bash
   cd governance/modules/doc-governance
   node generators/bilingual-doc-generator.js ../../metadata/module-name.yaml
   ```

2. **module-scanner.js**：掃描倉庫並生成模組清單

   ```bash
   node generators/module-scanner.js
   ```

3. **批量生成**：
   ```bash
   node generators/bilingual-doc-generator.js ../../metadata/ --batch
   ```

### English

**Available Tools**:

1. **bilingual-doc-generator.js**: Generate bilingual documents from metadata YAML

   ```bash
   cd governance/modules/doc-governance
   node generators/bilingual-doc-generator.js ../../metadata/module-name.yaml
   ```

2. **module-scanner.js**: Scan repository and generate module inventory

   ```bash
   node generators/module-scanner.js
   ```

3. **Batch Generation**:
   ```bash
   node generators/bilingual-doc-generator.js ../../metadata/ --batch
   ```

---

## 📝 重構步驟 / Refactoring Steps

### 繁體中文

對於 38 個現有 README 文件的重構步驟：

1. **備份原始文件**：

   ```bash
   cp existing/README.md existing/README.md.backup
   ```

2. **閱讀現有內容**：理解模組的實際功能和責任

3. **創建 metadata YAML**：

   ```yaml
   type: bilingual-doc-governance
   doc_id: module-name
   title_zh: '模組名稱'
   title_en: 'Module Name'
   responsibility_zh: '繁體中文責任描述'
   responsibility_en: 'English responsibility description'
   category: module
   version: 2.0.0
   content:
     overview_zh: '繁體中文概述'
     overview_en: 'English overview'
     features_zh: |
       - 功能 1
       - 功能 2
     features_en: |
       - Feature 1
       - Feature 2
   ```

4. **生成雙語文檔**：

   ```bash
   node generators/bilingual-doc-generator.js ../../metadata/module-name.yaml
   ```

5. **審查並補充**：檢查生成的文檔，補充實際代碼分析的功能細節

6. **驗證格式**：確保符合雙語格式規範

### English

Refactoring steps for the 38 existing README files:

1. **Backup Original File**:

   ```bash
   cp existing/README.md existing/README.md.backup
   ```

2. **Read Existing Content**: Understand the module's actual functionality and responsibilities

3. **Create Metadata YAML**:

   ```yaml
   type: bilingual-doc-governance
   doc_id: module-name
   title_zh: '模組名稱'
   title_en: 'Module Name'
   responsibility_zh: 'Traditional Chinese responsibility'
   responsibility_en: 'English responsibility description'
   category: module
   version: 2.0.0
   content:
     overview_zh: 'Traditional Chinese overview'
     overview_en: 'English overview'
     features_zh: |
       - Feature 1
       - Feature 2
     features_en: |
       - Feature 1
       - Feature 2
   ```

4. **Generate Bilingual Document**:

   ```bash
   node generators/bilingual-doc-generator.js ../../metadata/module-name.yaml
   ```

5. **Review and Supplement**: Check the generated document and add detailed functionality based on actual code analysis

6. **Validate Format**: Ensure compliance with bilingual format specification

---

## 🎯 責任專一原則 / Single Responsibility Principle

### 繁體中文

每個 .md 文件必須：

1. **單一職責**：只描述一個清楚定義的模組功能
2. **責任宣告**：包含明確的 metadata 中的 responsibility 欄位
3. **無功能重疊**：與其他文檔不得有 >20% 的內容重複
4. **邊界清晰**：使用 relationships 欄位明確依賴、衝突、擴展關係

**責任描述要求**：

- 繁體中文：10-500 字符，具體描述模組功能
- English：10-500 characters, specific description of module functionality
- 避免模糊詞彙如"管理一切"、"處理所有"
- 明確指出模組的核心功能和邊界

### English

Each .md file must:

1. **Single Responsibility**: Describe only one clearly defined module function
2. **Responsibility Declaration**: Include explicit responsibility field in metadata
3. **No Functional Overlap**: Must not have >20% content duplication with other documents
4. **Clear Boundaries**: Use relationships field to explicitly define dependencies, conflicts, and extensions

**Responsibility Description Requirements**:

- Traditional Chinese: 10-500 characters, specific module functionality description
- English: 10-500 characters, specific description of module functionality
- Avoid vague terms like "manages everything", "handles all"
- Clearly specify the core functionality and boundaries of the module

---

## 📊 進度追蹤 / Progress Tracking

### 繁體中文

| 分類           | 完成   | 總計   | 百分比    |
| -------------- | ------ | ------ | --------- |
| 新生成（src/） | 43     | 43     | 100% ✅   |
| 優先級 0 文檔  | 3      | 3      | 100% ✅   |
| 根目錄重構     | 0      | 38     | 0% ⏳     |
| **總計**       | **46** | **84** | **54.8%** |

**下一步行動**：

1. 為 38 個根目錄模組創建 metadata
2. 基於實際代碼分析補充詳細的 responsibility 和 features
3. 批量重構為雙語格式
4. 驗證所有文檔符合 doc-governance 規則

### English

| Category                   | Completed | Total  | Percentage |
| -------------------------- | --------- | ------ | ---------- |
| Newly Generated (src/)     | 43        | 43     | 100% ✅    |
| Priority 0 Documents       | 3         | 3      | 100% ✅    |
| Root Directory Refactoring | 0         | 38     | 0% ⏳      |
| **Total**                  | **46**    | **84** | **54.8%**  |

**Next Actions**:

1. Create metadata for 38 root directory modules
2. Supplement detailed responsibility and features based on actual code analysis
3. Batch refactor to bilingual format
4. Validate all documents comply with doc-governance rules

---

## 🔍 示例：scripts 模組重構 / Example: scripts Module Refactoring

### 繁體中文

**當前狀態**：scripts/README.md 為空文件

**重構步驟**：

1. 分析 scripts/ 目錄內容：
   - build.mjs, dependency_bump.js, detect_drift.py
   - docker_base_patch.sh, install_tools.py
   - validate-\*-config.sh 等驗證腳本

2. 創建 metadata：

   ```yaml
   type: bilingual-doc-governance
   doc_id: scripts
   title_zh: '自動化腳本工具集'
   title_en: 'Automation Scripts Toolkit'
   responsibility_zh: |
     提供自動化腳本與工具，用於構建、驗證、漂移檢測、依賴管理、
     Docker 基礎鏡像修補與配置驗證等開發與運維任務
   responsibility_en: |
     Provides automation scripts and tools for build, validation, drift detection,
     dependency management, Docker base image patching and configuration validation
     for development and operations tasks
   category: scripts
   version: 1.0.0
   content:
     features_zh: |
       - **構建工具**：build.mjs 用於項目構建
       - **依賴管理**：dependency_bump.js 自動更新依賴版本
       - **漂移檢測**：detect_drift.py 檢測配置漂移
       - **Docker 工具**：docker_base_patch.sh 修補基礎鏡像
       - **工具安裝**：install_tools.py 自動安裝開發工具
       - **配置驗證**：validate-*-config.sh 驗證各模組配置
     features_en: |
       - **Build Tools**: build.mjs for project build
       - **Dependency Management**: dependency_bump.js auto-updates dependencies
       - **Drift Detection**: detect_drift.py detects configuration drift
       - **Docker Tools**: docker_base_patch.sh patches base images
       - **Tool Installation**: install_tools.py auto-installs dev tools
       - **Config Validation**: validate-*-config.sh validates module configurations
   ```

3. 生成雙語文檔

4. 審查並補充實際使用範例

### English

**Current Status**: scripts/README.md is an empty file

**Refactoring Steps**:

1. Analyze scripts/ directory contents:
   - build.mjs, dependency_bump.js, detect_drift.py
   - docker_base_patch.sh, install_tools.py
   - validate-\*-config.sh validation scripts

2. Create metadata:
   [Same YAML content as above]

3. Generate bilingual document

4. Review and supplement with actual usage examples

---

## 📚 相關文檔 / Related Documentation

### 繁體中文

- [doc-governance 模組 README](modules/doc-governance/README.md)
- [DOC-REFACTORING-GUIDE.md](DOC-REFACTORING-GUIDE.md)
- [雙語模板](modules/doc-governance/templates/bilingual-module.md.template)
- [雙語 Schema](modules/doc-governance/schema-bilingual.json)

### English

- [doc-governance Module README](modules/doc-governance/README.md)
- [DOC-REFACTORING-GUIDE.md](DOC-REFACTORING-GUIDE.md)
- [Bilingual Template](modules/doc-governance/templates/bilingual-module.md.template)
- [Bilingual Schema](modules/doc-governance/schema-bilingual.json)

---

## 📞 支持 / Support

### 繁體中文

- **維護團隊**：architecture-team, governance-team
- **問題追蹤**：GitHub Issues 標籤 `doc-governance`
- **相關工具**：governance/modules/doc-governance/generators/

### English

- **Maintainers**: architecture-team, governance-team
- **Issue Tracking**: GitHub Issues with label `doc-governance`
- **Related Tools**: governance/modules/doc-governance/generators/

---

**Document Metadata**:

- **Version / 版本**: 1.0.0
- **Last Updated / 最後更新**: 2025-11-01
- **Status / 狀態**: Published / 已發布
- **Maintained By / 維護者**: governance-team, architecture-team

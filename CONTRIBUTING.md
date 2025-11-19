# Contributing to AI Architect Platform

歡迎為 AI Architect Platform 做出貢獻！我們重視每一位貢獻者的參與。

## 🎯 貢獻方式

### 報告問題 (Issues)

- 在提交新 Issue 之前，請先搜索是否已有類似問題
- 使用清晰的標題描述問題
- 提供詳細的重現步驟
- 包含系統環境信息（OS、Node.js 版本等）

### 提交代碼 (Pull Requests)

1. **Fork 本倉庫**
   ```bash
   git clone https://github.com/your-username/ops-core-root-system.git
   cd ops-core-root-system
   ```

2. **創建功能分支**
   ```bash
   git checkout -b feature/your-feature-name
   # 或
   git checkout -b fix/your-bug-fix
   ```

3. **遵循代碼規範**
   - 使用 ESLint 和 Prettier 進行代碼格式化
   - 遵循 TypeScript 最佳實踐
   - 添加適當的類型定義
   - 為新功能編寫測試

4. **提交規範**

   使用 [Conventional Commits](https://www.conventionalcommits.org/) 格式：

   ```
   feat: 添加新功能
   fix: 修復問題
   docs: 文檔更新
   style: 代碼格式（不影響功能）
   refactor: 重構代碼
   test: 測試相關
   chore: 建置工具或輔助工具
   ```

   範例：
   ```bash
   git commit -m "feat: add AI-driven policy evaluation engine"
   git commit -m "fix: resolve memory leak in event bus"
   git commit -m "docs: update architecture guide with L5 tier details"
   ```

5. **推送分支並創建 PR**
   ```bash
   git push origin feature/your-feature-name
   ```
   然後在 GitHub 上創建 Pull Request

## 📋 開發流程

### 環境設置

```bash
# 安裝依賴
pnpm install

# 運行開發服務器
pnpm dev

# 運行測試
pnpm test

# 代碼檢查
pnpm lint

# 類型檢查
pnpm type-check
```

### 目錄結構

請參閱 [TIER_STRUCTURE_GUIDE.md](./TIER_STRUCTURE_GUIDE.md) 了解專案結構。

新增模組時，請遵循 L1-L5 成熟度等級標準：

- **L1-standalone**: 本地開發和測試
- **L2-kubernetes**: 容器化部署
- **L3-enterprise**: 企業級治理
- **L4-multicloud**: 多雲支持
- **L5-autonomous**: 自主自愈

### 測試要求

- 單元測試：覆蓋率應達到 80% 以上
- 集成測試：測試模組間交互
- E2E 測試：對於 L3+ 模組是必須的

```bash
# 運行特定測試
pnpm test:unit
pnpm test:integration
pnpm test:e2e
```

## 🔒 安全性

如果發現安全漏洞，請**不要**公開提交 Issue。

請通過以下方式私下報告：
- 發送郵件至：security@example.com
- 或查閱 [SECURITY.md](./SECURITY.md) 了解詳細流程

## 📝 文檔

- 為新功能添加或更新 README
- 更新相關的 API 文檔
- 在代碼中使用 JSDoc 註釋
- 更新 CHANGELOG.md

## 🎨 代碼風格

### TypeScript/JavaScript

- 使用 TypeScript 嚴格模式
- 避免使用 `any` 類型
- 優先使用函數式編程風格
- 使用有意義的變量名

### 命名規範

- **文件和目錄**：kebab-case (例如：`my-component.ts`)
- **類和接口**：PascalCase (例如：`PolicyEvaluator`)
- **函數和變量**：camelCase (例如：`evaluatePolicy`)
- **常量**：UPPER_SNAKE_CASE (例如：`MAX_RETRIES`)

### 格式化

```bash
# 自動格式化代碼
pnpm format

# 檢查格式
pnpm lint
```

## 🤝 行為準則

請閱讀並遵守我們的 [行為準則](./CODE_OF_CONDUCT.md)。

## 📞 需要幫助？

- 📚 查閱 [文檔](./README.md)
- 💬 加入 [Discussions](https://github.com/root-gov-dev/ops-core-root-system/discussions)
- 🐛 提交 [Issue](https://github.com/root-gov-dev/ops-core-root-system/issues)

## 📄 許可證

通過貢獻代碼，您同意將您的貢獻基於 [Apache 2.0 許可證](./LICENSE) 發布。

---

感謝您的貢獻！🎉

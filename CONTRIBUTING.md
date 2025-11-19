# Contributing to AI Architect Platform | 貢獻指南

Thank you for your interest in contributing to the AI Architect Platform! | 感謝您對 AI Architect Platform 的貢獻興趣！

This document provides guidelines for contributing to this project. | 本文檔提供了參與本專案的指南。

## Table of Contents | 目錄

- [Code of Conduct](#code-of-conduct--行為準則)
- [Getting Started](#getting-started--開始貢獻)
- [Development Process](#development-process--開發流程)
- [Pull Request Process](#pull-request-process--pull-request-流程)
- [Coding Standards](#coding-standards--編碼標準)
- [Testing Guidelines](#testing-guidelines--測試指南)
- [Documentation](#documentation--文檔)
- [Community](#community--社群)

## Code of Conduct | 行為準則

This project adheres to a Code of Conduct that all contributors are expected to follow. Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before contributing.

本專案遵循行為準則，所有貢獻者都應遵守。請在貢獻前閱讀 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。

## Getting Started | 開始貢獻

### Prerequisites | 先決條件

Before contributing, ensure you have:

在貢獻之前，請確保您具備：

- Node.js 18+ and npm/pnpm installed | 已安裝 Node.js 18+ 和 npm/pnpm
- Docker and Docker Compose for local development | Docker 和 Docker Compose 用於本地開發
- Git for version control | Git 版本控制
- Basic understanding of TypeScript and React | TypeScript 和 React 基礎知識

### Setting Up Your Development Environment | 設置開發環境

1. **Fork the repository** | **Fork 倉庫**

   ```bash
   # Fork via GitHub UI, then clone your fork
   # 通過 GitHub UI Fork，然後克隆您的 fork
   git clone https://github.com/YOUR_USERNAME/ops-core-root-system.git
   cd ops-core-root-system
   ```

2. **Add upstream remote** | **添加上游遠程倉庫**

   ```bash
   git remote add upstream https://github.com/root-gov-dev/ops-core-root-system.git
   ```

3. **Install dependencies** | **安裝依賴**

   ```bash
   npm install
   # or | 或
   pnpm install
   ```

4. **Start development environment** | **啟動開發環境**

   ```bash
   # Start all services | 啟動所有服務
   ./start-system.sh

   # Or use Docker Compose | 或使用 Docker Compose
   docker-compose up -d
   ```

5. **Verify setup** | **驗證設置**

   ```bash
   # Run tests | 運行測試
   npm test

   # Check linting | 檢查代碼風格
   npm run lint
   ```

## Development Process | 開發流程

### Architecture Overview | 架構概覽

This project uses a **tiered architecture (L1-L5)** with modular design:

本專案使用**分層架構（L1-L5）**和模塊化設計：

- **L1-standalone**: Independent implementation | 獨立實現
- **L2-kubernetes**: Kubernetes-native | Kubernetes 原生
- **L3-enterprise**: Enterprise governance | 企業級治理
- **L4-multicloud**: Multi-cloud orchestration | 多雲編排
- **L5-autonomous**: Autonomous self-healing | 自主自愈

See [TIER_STRUCTURE_GUIDE.md](TIER_STRUCTURE_GUIDE.md) for details.

詳見 [TIER_STRUCTURE_GUIDE.md](TIER_STRUCTURE_GUIDE.md)。

### Branching Strategy | 分支策略

We follow a simplified Git workflow:

我們遵循簡化的 Git 工作流程：

- `main` - Production-ready code | 生產就緒代碼
- `feature/description` - New features | 新功能
- `fix/description` - Bug fixes | 錯誤修復
- `docs/description` - Documentation changes | 文檔更改
- `refactor/description` - Code refactoring | 代碼重構

### Making Changes | 進行更改

1. **Create a new branch** | **創建新分支**

   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** | **進行更改**
   - Follow the [coding standards](#coding-standards--編碼標準)
   - Write tests for new features | 為新功能編寫測試
   - Update documentation | 更新文檔

3. **Commit your changes** | **提交更改**

   Use conventional commit messages:

   使用約定式提交消息：

   ```bash
   git commit -m "feat: add new feature"
   git commit -m "fix: resolve bug in module"
   git commit -m "docs: update README"
   ```

   Commit types: | 提交類型：
   - `feat`: New feature | 新功能
   - `fix`: Bug fix | 錯誤修復
   - `docs`: Documentation | 文檔
   - `style`: Formatting | 格式化
   - `refactor`: Code refactoring | 重構
   - `test`: Tests | 測試
   - `chore`: Maintenance | 維護

4. **Keep your branch updated** | **保持分支更新**

   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

## Pull Request Process | Pull Request 流程

### Before Submitting | 提交前

1. **Run all checks locally** | **本地運行所有檢查**

   ```bash
   # Type checking | 類型檢查
   npm run type-check

   # Linting | 代碼風格檢查
   npm run lint

   # Tests | 測試
   npm test

   # Build | 構建
   npm run build
   ```

2. **Update documentation** | **更新文檔**
   - Update README if needed | 如需要更新 README
   - Add/update module documentation | 添加/更新模塊文檔
   - Update CHANGELOG.md | 更新 CHANGELOG.md

3. **Ensure clean commit history** | **確保乾淨的提交歷史**

   ```bash
   # Squash commits if needed | 如需要壓縮提交
   git rebase -i HEAD~n
   ```

### Submitting Your PR | 提交 PR

1. **Push to your fork** | **推送到您的 fork**

   ```bash
   git push origin feature/your-feature-name
   ```

2. **Create Pull Request** | **創建 Pull Request**
   - Use the PR template | 使用 PR 模板
   - Provide clear description | 提供清晰描述
   - Reference related issues | 引用相關問題
   - Add screenshots for UI changes | UI 更改添加截圖

3. **PR Title Format** | **PR 標題格式**

   ```
   [Type] Brief description

   Examples:
   [Feature] Add AI governance policy evaluation
   [Fix] Resolve memory leak in observer system
   [Docs] Update contribution guidelines
   ```

### Review Process | 審查流程

- All PRs require at least one approval | 所有 PR 需要至少一個批准
- CI/CD checks must pass | CI/CD 檢查必須通過
- Address review comments promptly | 及時回應審查意見
- Maintain respectful communication | 保持尊重的溝通

## Coding Standards | 編碼標準

### TypeScript/JavaScript

We use ESLint and Prettier for code formatting:

我們使用 ESLint 和 Prettier 進行代碼格式化：

- **Line length**: 100 characters max | 最大 100 字符
- **Indentation**: 2 spaces | 2 個空格
- **Quotes**: Single quotes | 單引號
- **Semicolons**: Required | 必需
- **Trailing commas**: ES5 style | ES5 風格

```typescript
// Good | 好的
const fetchData = async (id: string): Promise<Data> => {
  const response = await api.get(`/data/${id}`);
  return response.data;
};

// Avoid | 避免
const fetchData = async (id: any) => {
  return api.get('/data/' + id).then(r => r.data);
};
```

### Naming Conventions | 命名規範

- **Files/Folders**: kebab-case | 小寫連字符
  - `my-component.ts`, `user-service/`
- **Components/Classes**: PascalCase
  - `UserProfile`, `DataService`
- **Functions/Variables**: camelCase
  - `getUserData`, `isAuthenticated`
- **Constants**: UPPER_SNAKE_CASE
  - `MAX_RETRIES`, `API_BASE_URL`

### Module Structure | 模塊結構

Each module should follow the standard structure:

每個模塊應遵循標準結構：

```
module-name/
├── L1-standalone/
│   ├── src/              # Source code | 源代碼
│   ├── tests/            # Tests | 測試
│   ├── config/           # Configuration | 配置
│   ├── docs/             # Documentation | 文檔
│   ├── deployment/       # Deployment manifests | 部署清單
│   ├── module.yaml       # Module metadata | 模塊元數據
│   └── README.md         # Module documentation | 模塊文檔
├── L2-kubernetes/
└── ...
```

## Testing Guidelines | 測試指南

### Test Organization | 測試組織

```
tests/
├── unit/              # Unit tests | 單元測試
├── integration/       # Integration tests | 集成測試
├── e2e/               # End-to-end tests | 端到端測試
├── contract/          # Contract tests | 契約測試
└── performance/       # Performance tests | 性能測試
```

### Writing Tests | 編寫測試

```typescript
// Example unit test | 單元測試示例
describe('UserService', () => {
  it('should fetch user by id', async () => {
    const user = await userService.getById('123');
    expect(user).toBeDefined();
    expect(user.id).toBe('123');
  });
});
```

### Test Coverage | 測試覆蓋率

- Aim for 80%+ code coverage | 目標 80%+ 代碼覆蓋率
- All new features must include tests | 所有新功能必須包含測試
- Critical paths require 100% coverage | 關鍵路徑需要 100% 覆蓋率

## Documentation | 文檔

### Documentation Requirements | 文檔要求

- All public APIs must be documented | 所有公共 API 必須記錄
- Use JSDoc for TypeScript/JavaScript | TypeScript/JavaScript 使用 JSDoc
- Update README when adding features | 添加功能時更新 README
- Include examples and usage | 包含示例和用法

### Documentation Style | 文檔風格

````typescript
/**
 * Fetches user data by ID.
 * 通過 ID 獲取用戶數據。
 *
 * @param id - The user ID | 用戶 ID
 * @returns Promise resolving to user data | 解析為用戶數據的 Promise
 * @throws {NotFoundError} If user doesn't exist | 如果用戶不存在
 *
 * @example
 * ```typescript
 * const user = await getUserById('123');
 * console.log(user.name);
 * ```
 */
async function getUserById(id: string): Promise<User> {
  // Implementation
}
````

## Security | 安全

### Security Best Practices | 安全最佳實踐

- Never commit secrets or credentials | 永不提交秘密或憑證
- Validate all external inputs | 驗證所有外部輸入
- Use secure dependencies | 使用安全依賴
- Follow OWASP guidelines | 遵循 OWASP 指南
- Report security issues privately | 私下報告安全問題

See [SECURITY.md](SECURITY.md) for reporting vulnerabilities.

參見 [SECURITY.md](SECURITY.md) 報告漏洞。

## Community | 社群

### Getting Help | 獲取幫助

- 📖 Read the [documentation](./docs/) | 閱讀[文檔](./docs/)
- 💬 Ask questions in [Discussions](https://github.com/root-gov-dev/ops-core-root-system/discussions)
- 🐛 Report bugs in [Issues](https://github.com/root-gov-dev/ops-core-root-system/issues)
- 📧 Contact maintainers (see [SUPPORT.md](SUPPORT.md))

### Communication Channels | 溝通渠道

- **GitHub Issues**: Bug reports and feature requests | 錯誤報告和功能請求
- **GitHub Discussions**: Questions and general discussion | 問題和一般討論
- **Pull Requests**: Code contributions | 代碼貢獻

## Recognition | 認可

Contributors will be recognized in:

貢獻者將獲得認可：

- Project README contributors section | 專案 README 貢獻者部分
- Release notes | 發布說明
- Project website (when available) | 專案網站（可用時）

## License | 許可證

By contributing, you agree that your contributions will be licensed under the [Apache License 2.0](LICENSE).

通過貢獻，您同意您的貢獻將根據 [Apache License 2.0](LICENSE) 授權。

---

Thank you for contributing to AI Architect Platform! 🎉

感謝您對 AI Architect Platform 的貢獻！🎉

For questions about contributing, please open a [discussion](https://github.com/root-gov-dev/ops-core-root-system/discussions) or contact the maintainers.

有關貢獻的問題，請打開[討論](https://github.com/root-gov-dev/ops-core-root-system/discussions)或聯繫維護者。

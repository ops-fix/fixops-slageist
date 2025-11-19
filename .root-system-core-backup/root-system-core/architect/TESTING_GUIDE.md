# 📋 完整測試指南與故障排除

本指南涵蓋所有 5 個 GitHub Marketplace 應用程式的測試設置、執行和故障排除。

---

## 📚 目錄

1. [快速開始](#快速開始)
2. [測試結構](#測試結構)
3. [運行測試](#運行測試)
4. [故障排除](#故障排除)
5. [測試覆蓋率](#測試覆蓋率)
6. [持續集成](#持續集成)

---

## 🚀 快速開始

### 安裝所有測試依賴

```bash
# 為所有應用程式安裝依賴
cd architect/github-marketplace-apps

# AI Compliance Guardian
cd ai-compliance-guardian && npm install && cd ..

# Supply Chain Security
cd supply-chain-security && npm install && cd ..

# K8s Policy Enforcer
cd k8s-policy-enforcer && npm install && cd ..

# Auto-Healing PR Bot
cd auto-healing-pr-bot && npm install && cd ..

# Governance Insights
cd governance-insights && npm install && cd ..
```

### 運行所有測試

```bash
# 從根目錄運行所有測試
cd architect/github-marketplace-apps

for app in ai-compliance-guardian supply-chain-security k8s-policy-enforcer auto-healing-pr-bot governance-insights; do
  echo "Testing $app..."
  cd $app && npm test && cd ..
done
```

---

## 📁 測試結構

每個應用程式遵循相同的測試結構：

```
app-name/
├── src/                        # 源代碼
│   ├── engines/                # 核心引擎
│   ├── rules/                  # 規則（僅 Compliance Guardian）
│   ├── services/               # 服務層
│   └── utils/                  # 工具函數
├── tests/                      # 測試文件
│   ├── setup.ts                # 測試設置
│   ├── engines/                # 引擎測試
│   ├── rules/                  # 規則測試
│   ├── services/               # 服務測試
│   ├── integration/            # 集成測試
│   └── TROUBLESHOOTING.md      # 故障排除指南
├── jest.config.js              # Jest 配置
├── package.json                # 包含測試腳本
└── tsconfig.json               # TypeScript 配置
```

---

## 🧪 測試類型

### 1. 單元測試 (Unit Tests)

測試單個函數/方法的功能。

**示例：**

```typescript
describe('SOC2Rules', () => {
  it('should detect hardcoded secrets', async () => {
    const result = await soc2Rules.checkSecrets(mockContent);
    expect(result).toBeDefined();
    expect(result.severity).toBe('critical');
  });
});
```

**位置：** `tests/rules/`, `tests/engines/`, `tests/services/`

### 2. 集成測試 (Integration Tests)

測試多個組件協同工作。

**示例：**

```typescript
describe('ComplianceEngine Integration', () => {
  it('should scan repository end-to-end', async () => {
    const result = await engine.scanRepository(octokit, 'owner', 'repo');
    expect(result.violations).toBeDefined();
    expect(result.complianceScore).toBeGreaterThanOrEqual(0);
  });
});
```

**位置：** `tests/integration/`

### 3. 錯誤測試 (Error Tests)

測試錯誤處理和邊界情況。

**示例：**

```typescript
describe('Error Handling', () => {
  it('should handle API errors gracefully', async () => {
    mockOctokit.rest.repos.getContent.mockRejectedValue(
      new Error('API Error')
    );

    await expect(engine.scan(...)).rejects.toThrow('API Error');
  });

  it('should handle null values', async () => {
    const result = await engine.scan(null);
    expect(result).toBeDefined();
  });
});
```

---

## ▶️ 運行測試

### 基本命令

```bash
# 運行所有測試
npm test

# 監視模式（自動重新運行）
npm run test:watch

# 生成覆蓋率報告
npm run test:coverage

# CI 模式（用於持續集成）
npm run test:ci
```

### 運行特定測試

```bash
# 運行特定測試文件
npm test -- tests/rules/soc2.test.ts

# 運行特定測試套件
npm test -- --testNamePattern="SOC2Rules"

# 運行特定測試用例
npm test -- -t "should detect hardcoded secrets"
```

### 調試測試

```bash
# 詳細輸出
npm test -- --verbose

# 顯示每個測試
npm test -- --verbose --no-coverage

# Node 調試器
node --inspect-brk node_modules/.bin/jest tests/rules/soc2.test.ts

# 然後在 Chrome 打開：chrome://inspect
```

---

## 🔧 故障排除

### 常見問題速查表

| 錯誤                                  | 原因             | 解決方案                                          |
| ------------------------------------- | ---------------- | ------------------------------------------------- |
| `jest: command not found`             | Jest 未安裝      | `npm install --save-dev jest ts-jest @types/jest` |
| `Cannot find module`                  | 導入路徑錯誤     | 檢查相對路徑和文件存在性                          |
| `Timeout`                             | 異步操作未完成   | 增加超時或確保 Promise 被解析                     |
| `mockResolvedValue is not a function` | Mock 類型錯誤    | 使用 `jest.Mocked<Type>`                          |
| `UnhandledPromiseRejection`           | Promise 未被捕獲 | 使用 `await expect(...).rejects.toThrow()`        |
| `Coverage threshold not met`          | 測試覆蓋不足     | 添加更多測試用例                                  |

### 問題診斷步驟

1. **檢查環境**

```bash
node --version    # 應該 >= 18
npm --version     # 應該 >= 9
npm list jest     # 確認 Jest 已安裝
```

2. **清除緩存**

```bash
npm run test -- --clearCache
rm -rf node_modules
npm install
```

3. **運行最小測試**

```typescript
// minimal.test.ts
describe('Sanity check', () => {
  it('should work', () => {
    expect(1 + 1).toBe(2);
  });
});
```

4. **查看完整錯誤**

```bash
npm test -- --verbose --no-coverage 2>&1 | tee test-error.log
```

5. **檢查 Jest 配置**

```bash
# 驗證 jest.config.js 存在
cat jest.config.js

# 運行 Jest 配置診斷
npm test -- --showConfig
```

---

## 📊 測試覆蓋率

### 覆蓋率目標

所有應用程式應達到以下覆蓋率：

- **分支覆蓋率 (Branches)**: ≥ 70%
- **函數覆蓋率 (Functions)**: ≥ 70%
- **行覆蓋率 (Lines)**: ≥ 70%
- **語句覆蓋率 (Statements)**: ≥ 70%

### 查看覆蓋率報告

```bash
# 生成覆蓋率報告
npm run test:coverage

# 查看 HTML 報告
open coverage/lcov-report/index.html

# 查看 JSON 摘要
cat coverage/coverage-summary.json | jq
```

### 覆蓋率配置

在 `jest.config.js` 中：

```javascript
module.exports = {
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.d.ts', '!src/types/**'],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
  coverageReporters: ['text', 'lcov', 'html'],
};
```

### 提高覆蓋率技巧

1. **識別未覆蓋的代碼**

```bash
# 查看未覆蓋的文件
npm run test:coverage | grep -A 10 "Uncovered Line"
```

2. **為錯誤處理添加測試**

```typescript
it('should handle errors', async () => {
  mockFunction.mockRejectedValue(new Error('Test error'));
  await expect(method()).rejects.toThrow('Test error');
});
```

3. **測試邊界情況**

```typescript
it('should handle edge cases', () => {
  expect(function(null)).toBeDefined();
  expect(function(undefined)).toBeDefined();
  expect(function([])).toEqual([]);
  expect(function('')).toBe('');
});
```

4. **測試所有分支**

```typescript
describe('Conditional logic', () => {
  it('should handle true case', () => {
    expect(method(true)).toBe('true case');
  });

  it('should handle false case', () => {
    expect(method(false)).toBe('false case');
  });
});
```

---

## 🤖 持續集成 (CI)

### GitHub Actions 工作流

創建 `.github/workflows/test.yml`：

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    strategy:
      matrix:
        app:
          - ai-compliance-guardian
          - supply-chain-security
          - k8s-policy-enforcer
          - auto-healing-pr-bot
          - governance-insights

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
          cache-dependency-path: 'architect/github-marketplace-apps/${{ matrix.app }}/package-lock.json'

      - name: Install dependencies
        working-directory: architect/github-marketplace-apps/${{ matrix.app }}
        run: npm ci

      - name: Run tests
        working-directory: architect/github-marketplace-apps/${{ matrix.app }}
        run: npm run test:ci

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./architect/github-marketplace-apps/${{ matrix.app }}/coverage/lcov.info
          flags: ${{ matrix.app }}
```

### 預提交鉤子 (Pre-commit Hook)

使用 Husky 添加預提交測試：

```bash
# 安裝 Husky
npm install --save-dev husky

# 初始化
npx husky install

# 添加預提交鉤子
npx husky add .husky/pre-commit "npm test"
```

`.husky/pre-commit`:

```bash
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

echo "Running tests before commit..."
npm test || exit 1
echo "✅ All tests passed!"
```

---

## 📝 測試最佳實踐

### 1. 測試命名

```typescript
// ✅ Good - 描述性強
it('should detect credit card numbers in source code', () => {});

// ❌ Bad - 不清楚
it('test1', () => {});
```

### 2. Arrange-Act-Assert 模式

```typescript
it('should return violations', async () => {
  // Arrange - 設置
  const mockData = { /* ... */ };
  mockOctokit.rest.repos.getContent.mockResolvedValue(mockData);

  // Act - 執行
  const result = await engine.scan(...);

  // Assert - 驗證
  expect(result.violations).toHaveLength(1);
  expect(result.violations[0].severity).toBe('high');
});
```

### 3. 獨立測試

```typescript
// ✅ Good - 每個測試獨立
beforeEach(() => {
  mockOctokit = createMock();
  engine = new Engine();
});

// ❌ Bad - 測試間共享狀態
let sharedResult; // Avoid this!
```

### 4. 清晰的期望

```typescript
// ✅ Good - 明確的斷言
expect(result.violations).toHaveLength(1);
expect(result.violations[0]).toMatchObject({
  rule: 'soc2-secrets',
  severity: 'critical',
  message: expect.stringContaining('secret'),
});

// ❌ Bad - 模糊的斷言
expect(result).toBeTruthy();
```

### 5. 測試一件事

```typescript
// ✅ Good - 單一關注點
it('should detect hardcoded secrets', () => {
  // Test secret detection only
});

it('should calculate correct severity', () => {
  // Test severity calculation only
});

// ❌ Bad - 測試太多東西
it('should do everything', () => {
  // Tests secrets, severity, recommendations, etc.
});
```

---

## 🎯 應用程式特定測試

### AI Compliance Guardian

**關鍵測試：**

- SOC2/PCI-DSS/HIPAA/GDPR/ISO27001 規則
- 合規引擎
- 自動修復引擎
- 報告生成器

**運行：**

```bash
cd ai-compliance-guardian
npm test
```

**特殊注意：**

- 測試所有 29 條合規規則
- 模擬 GitHub API 調用
- 測試正則表達式模式

### Supply Chain Security

**關鍵測試：**

- SBOM 生成器（5 種包管理器）
- 簽名驗證器
- 依賴掃描

**運行：**

```bash
cd supply-chain-security
npm test
```

**特殊注意：**

- 測試 npm, pip, Maven, Go, Cargo
- 測試 SPDX 和 CycloneDX 格式
- 測試簽名格式檢測

### K8s Policy Enforcer

**關鍵測試：**

- 策略引擎（10+ 策略）
- YAML 解析
- 多資源類型支持

**運行：**

```bash
cd k8s-policy-enforcer
npm test
```

**特殊注意：**

- 測試 Pod, Deployment, StatefulSet
- 測試安全上下文檢查
- 測試多文檔 YAML

### Auto-Healing PR Bot

**關鍵測試：**

- 代碼審查器（20+ 規則）
- 自動修復器
- 文件修改

**運行：**

```bash
cd auto-healing-pr-bot
npm test
```

**特殊注意：**

- 測試所有代碼審查規則
- 測試自動修復邏輯
- 測試 PR 評論生成

### Governance Insights

**關鍵測試：**

- 分析引擎
- 報告生成器（4 種格式）
- 團隊指標計算

**運行：**

```bash
cd governance-insights
npm test
```

**特殊注意：**

- 測試倉庫分析
- 測試評分計算
- 測試 HTML/JSON/Markdown/CSV 生成

---

## 📞 獲取幫助

### 查看應用程式特定文檔

每個應用程式都有詳細的故障排除指南：

```bash
# AI Compliance Guardian
cat ai-compliance-guardian/tests/TROUBLESHOOTING.md

# 其他應用程式類似...
```

### 常用調試命令

```bash
# 運行單個測試並顯示所有輸出
npm test -- tests/specific.test.ts --verbose

# 查看 Jest 配置
npm test -- --showConfig

# 列出所有測試
npm test -- --listTests

# 運行失敗的測試
npm test -- --onlyFailures

# 強制退出（對於掛起的測試）
npm test -- --forceExit
```

### 報告問題

如果遇到無法解決的問題：

1. 收集信息：

```bash
node --version
npm --version
npm list | grep jest
npm test -- --verbose 2>&1 | tee debug.log
```

2. 創建最小可重現示例

3. 在項目 GitHub Issues 中報告

---

## ✅ 測試檢查清單

提交代碼前確認：

- [ ] 所有測試通過 (`npm test`)
- [ ] 覆蓋率達標 (`npm run test:coverage`)
- [ ] 沒有 `.only` 或 `.skip`
- [ ] 所有異步操作使用 `await`
- [ ] Mock 正確清理 (`afterEach`)
- [ ] 錯誤情況有測試
- [ ] 邊界情況有測試
- [ ] 沒有控制台警告

```bash
# 一鍵檢查
npm test && npm run test:coverage && echo "✅ Ready to commit!"
```

---

## 📚 資源

- [Jest 官方文檔](https://jestjs.io/)
- [ts-jest 文檔](https://kulshekhar.github.io/ts-jest/)
- [Testing TypeScript Apps](https://github.com/goldbergyoni/javascript-testing-best-practices)
- [GitHub Actions 文檔](https://docs.github.com/en/actions)

---

**最後更新：** 2025-11-04

**維護者：** Architect Platform Team

**需要幫助？** 查看各應用程式的 `tests/TROUBLESHOOTING.md` 或創建 GitHub Issue。

# 測試故障排除指南 (Test Troubleshooting Guide)

本指南幫助你解決測試執行過程中遇到的常見問題。

---

## 📋 目錄

1. [環境設置問題](#環境設置問題)
2. [測試執行失敗](#測試執行失敗)
3. [API 模擬問題](#api-模擬問題)
4. [測試超時問題](#測試超時問題)
5. [覆蓋率問題](#覆蓋率問題)
6. [常見錯誤代碼](#常見錯誤代碼)

---

## 🔧 環境設置問題

### 問題：`jest` 命令找不到

**錯誤訊息：**

```
bash: jest: command not found
```

**解決方案：**

1. 安裝測試依賴：

```bash
cd architect/github-marketplace-apps/ai-compliance-guardian
npm install --save-dev jest ts-jest @types/jest
```

2. 確認 package.json 包含測試腳本：

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  }
}
```

3. 使用 npm 運行測試：

```bash
npm test
```

---

### 問題：TypeScript 編譯錯誤

**錯誤訊息：**

```
Cannot find module 'src/rules/soc2' or its corresponding type declarations
```

**解決方案：**

1. 確認 tsconfig.json 存在且配置正確：

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "esModuleInterop": true,
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "outDir": "./dist",
    "rootDir": "./src"
  }
}
```

2. 安裝 TypeScript：

```bash
npm install --save-dev typescript
```

3. 重新構建：

```bash
npm run build
```

---

### 問題：模擬模塊不工作

**錯誤訊息：**

```
Cannot read property 'rest' of undefined
```

**解決方案：**

確認 `tests/setup.ts` 正確配置：

```typescript
jest.mock('octokit');

beforeEach(() => {
  jest.clearAllMocks();
});
```

如果問題持續，手動創建模擬：

```typescript
const mockOctokit = {
  rest: {
    repos: {
      getContent: jest.fn(),
    },
  },
} as any;
```

---

## 🚨 測試執行失敗

### 問題：SOC2 規則測試失敗

**錯誤訊息：**

```
Expected 8 rules but got 0
```

**可能原因：**

- 規則文件沒有正確導出
- 規則數組未初始化

**解決方案：**

1. 檢查 `src/rules/soc2.ts` 導出：

```typescript
export class SOC2Rules {
  private rules: ComplianceRule[] = [
    // ... rules array
  ];

  getTotalRules(): number {
    return this.rules.length;
  }
}
```

2. 確認規則數組已填充：

```bash
# 檢查規則數量
grep -c "id:" src/rules/soc2.ts
```

3. 重新運行測試：

```bash
npm test -- tests/rules/soc2.test.ts
```

---

### 問題：信用卡檢測測試失敗

**錯誤訊息：**

```
Expected violation for credit card but got none
```

**可能原因：**

- 正則表達式模式不匹配
- Base64 編碼問題

**解決方案：**

1. 測試正則表達式：

```typescript
const visaPattern = /\b4[0-9]{12}(?:[0-9]{3})?\b/g;
const testString = '4532015112830366';
console.log(visaPattern.test(testString)); // Should be true
```

2. 檢查 Base64 編碼：

```typescript
const content = Buffer.from('const card = "4532015112830366";').toString('base64');
const decoded = Buffer.from(content, 'base64').toString('utf-8');
console.log(decoded); // Should match original
```

3. 添加調試日誌：

```typescript
it('should detect Visa card numbers', async () => {
  const content = 'const cardNumber = "4532015112830366";';
  console.log('Testing content:', content);

  mockOctokit.rest.repos.getContent.mockResolvedValue({
    data: {
      type: 'file',
      content: Buffer.from(content).toString('base64'),
    },
  } as any);

  const violations = await pciRules.scan(...);
  console.log('Violations found:', violations);

  expect(violations.some(v => v.rule === 'pci-dss-cardholder-data')).toBe(true);
});
```

---

## 🔌 API 模擬問題

### 問題：GitHub API 調用未被模擬

**錯誤訊息：**

```
Error: connect ECONNREFUSED 127.0.0.1:443
```

**解決方案：**

1. 確保在每個測試中設置模擬：

```typescript
beforeEach(() => {
  mockOctokit = {
    rest: {
      repos: {
        getContent: jest.fn(),
        getBranchProtection: jest.fn(),
      },
    },
  } as any;
});
```

2. 為每個 API 調用設置返回值：

```typescript
mockOctokit.rest.repos.getContent.mockResolvedValue({
  data: {
    type: 'file',
    content: Buffer.from('test content').toString('base64'),
  },
} as any);
```

3. 檢查模擬被調用：

```typescript
expect(mockOctokit.rest.repos.getContent).toHaveBeenCalled();
expect(mockOctokit.rest.repos.getContent).toHaveBeenCalledWith({
  owner: 'test-owner',
  repo: 'test-repo',
  path: 'SECURITY.md',
});
```

---

### 問題：模擬返回錯誤狀態

**場景：** 測試分支保護不存在的情況

**解決方案：**

使用 `mockRejectedValue` 模擬 404 錯誤：

```typescript
mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({
  status: 404,
  message: 'Not Found',
});
```

測試錯誤處理：

```typescript
it('should handle 404 errors gracefully', async () => {
  mockOctokit.rest.repos.getContent.mockRejectedValue({
    status: 404,
  });

  const violations = await soc2Rules.scan(...);

  // Should not throw, should return violations
  expect(Array.isArray(violations)).toBe(true);
});
```

---

## ⏱️ 測試超時問題

### 問題：測試超時

**錯誤訊息：**

```
Timeout - Async callback was not invoked within the 5000ms timeout
```

**解決方案：**

1. 增加全局超時（jest.config.js）：

```javascript
module.exports = {
  testTimeout: 10000, // 10 seconds
};
```

2. 為特定測試增加超時：

```typescript
it('should scan large repository', async () => {
  // test code
}, 30000); // 30 seconds
```

3. 確保異步操作完成：

```typescript
it('should handle async operations', async () => {
  mockOctokit.rest.repos.getContent.mockResolvedValue({
    data: { /* ... */ },
  });

  // Use await
  const result = await engine.scanRepository(...);
  expect(result).toBeDefined();
});
```

4. 檢查未完成的 Promise：

```typescript
// Bad - missing await
const result = engine.scanRepository(...); // Returns Promise

// Good - await the result
const result = await engine.scanRepository(...);
```

---

## 📊 覆蓋率問題

### 問題：覆蓋率低於閾值

**錯誤訊息：**

```
Jest: Coverage for branches (65%) does not meet global threshold (70%)
```

**解決方案：**

1. 運行覆蓋率報告查看詳情：

```bash
npm run test:coverage
```

2. 查看 HTML 報告：

```bash
open coverage/lcov-report/index.html
```

3. 識別未覆蓋的代碼：

```bash
# 查看覆蓋率摘要
cat coverage/coverage-summary.json | jq
```

4. 添加缺失的測試：

**示例 - 覆蓋錯誤處理分支：**

```typescript
describe('Error handling', () => {
  it('should handle API errors', async () => {
    mockOctokit.rest.repos.getContent.mockRejectedValue(
      new Error('API Error')
    );

    const violations = await rules.scan(...);
    expect(Array.isArray(violations)).toBe(true);
  });

  it('should handle malformed data', async () => {
    mockOctokit.rest.repos.getContent.mockResolvedValue({
      data: null, // Invalid data
    } as any);

    const violations = await rules.scan(...);
    expect(Array.isArray(violations)).toBe(true);
  });
});
```

5. 調整覆蓋率閾值（如果合理）：

```javascript
// jest.config.js
coverageThreshold: {
  global: {
    branches: 70,
    functions: 70,
    lines: 70,
    statements: 70,
  },
}
```

---

## ❌ 常見錯誤代碼

### 錯誤 1: Cannot find module

**完整錯誤：**

```
Cannot find module '../../src/rules/soc2' from 'tests/rules/soc2.test.ts'
```

**檢查清單：**

- [ ] 文件路徑正確
- [ ] 文件已保存
- [ ] 導出語法正確
- [ ] tsconfig.json 配置正確

**修復：**

```bash
# 檢查文件存在
ls src/rules/soc2.ts

# 檢查導出
grep "export" src/rules/soc2.ts

# 重新編譯
npm run build
```

---

### 錯誤 2: Property 'mockResolvedValue' does not exist

**完整錯誤：**

```
Property 'mockResolvedValue' does not exist on type 'Function'
```

**原因：** Mock 類型不正確

**修復：**

```typescript
// Bad
const mockFn = jest.fn();

// Good
import { Octokit } from 'octokit';
const mockOctokit: jest.Mocked<Octokit> = {
  rest: {
    repos: {
      getContent: jest.fn(),
    },
  },
} as any;
```

---

### 錯誤 3: Matcher error

**完整錯誤：**

```
expect(received).toBe(expected)

Expected: true
Received: undefined
```

**原因：** 異步操作未等待完成

**修復：**

```typescript
// Bad - missing await
it('should return violations', () => {
  const result = engine.scanRepository(...);
  expect(result.violations).toBeDefined(); // result is Promise!
});

// Good - with await
it('should return violations', async () => {
  const result = await engine.scanRepository(...);
  expect(result.violations).toBeDefined();
});
```

---

### 錯誤 4: UnhandledPromiseRejectionWarning

**完整錯誤：**

```
(node:12345) UnhandledPromiseRejectionWarning: Error: Test error
```

**原因：** 測試中的 Promise 沒有正確處理

**修復：**

```typescript
// Bad - no error handling
it('should throw error', () => {
  engine.scanRepository(...); // Promise rejected but not caught
});

// Good - expect rejection
it('should throw error', async () => {
  await expect(
    engine.scanRepository(...)
  ).rejects.toThrow('Expected error');
});
```

---

## 🛠️ 調試技巧

### 1. 運行單個測試

```bash
# 運行特定測試文件
npm test -- tests/rules/soc2.test.ts

# 運行特定測試用例
npm test -- -t "should detect hardcoded secrets"
```

### 2. 使用 --verbose 模式

```bash
npm test -- --verbose
```

### 3. 添加控制台日誌

```typescript
it('debug test', async () => {
  console.log('Input:', input);
  const result = await function(input);
  console.log('Result:', result);
  expect(result).toBeDefined();
});
```

### 4. 使用 Node 調試器

```bash
node --inspect-brk node_modules/.bin/jest tests/rules/soc2.test.ts
```

在 Chrome 打開 `chrome://inspect`

### 5. 檢查模擬調用

```typescript
it('should call API correctly', async () => {
  await engine.scanRepository(...);

  console.log('Mock calls:', mockOctokit.rest.repos.getContent.mock.calls);
  console.log('Call count:', mockOctokit.rest.repos.getContent.mock.calls.length);

  expect(mockOctokit.rest.repos.getContent).toHaveBeenCalledTimes(1);
});
```

---

## 📚 資源

### 官方文檔

- [Jest 文檔](https://jestjs.io/docs/getting-started)
- [ts-jest 文檔](https://kulshekhar.github.io/ts-jest/)
- [Testing with Jest](https://www.valentinog.com/blog/jest/)

### 測試最佳實踐

- [JavaScript Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)
- [Jest Mocking Guide](https://jestjs.io/docs/mock-functions)

### Stack Overflow 常見問題

- [Jest timeout errors](https://stackoverflow.com/questions/tagged/jest+timeout)
- [Jest mocking issues](https://stackoverflow.com/questions/tagged/jest+mocking)

---

## 🆘 獲取幫助

如果上述解決方案都無法解決你的問題：

1. **查看完整錯誤堆棧**

```bash
npm test -- --verbose --no-coverage
```

2. **創建最小可重現示例**

```typescript
// minimal.test.ts
describe('Minimal test', () => {
  it('should work', () => {
    expect(1 + 1).toBe(2);
  });
});
```

3. **檢查環境**

```bash
node --version  # Should be 16+
npm --version   # Should be 8+
npm list jest   # Check Jest version
```

4. **清除緩存並重試**

```bash
npm run test -- --clearCache
rm -rf node_modules
npm install
npm test
```

5. **查看日誌文件**

```bash
# 運行測試並保存日誌
npm test 2>&1 | tee test-output.log
```

---

## ✅ 測試檢查清單

在提交代碼前，確保：

- [ ] 所有測試通過
- [ ] 覆蓋率達到閾值（70%+）
- [ ] 沒有控制台警告
- [ ] 沒有跳過的測試 (`.skip`)
- [ ] 沒有獨立測試 (`.only`)
- [ ] 所有異步操作使用 `await`
- [ ] 所有模擬正確設置
- [ ] 錯誤情況有測試覆蓋
- [ ] 邊界情況有測試覆蓋

```bash
# 完整測試命令
npm run test:coverage && echo "✅ All tests passed!"
```

---

**需要更多幫助？** 查看項目的 GitHub Issues 或聯繫維護團隊。

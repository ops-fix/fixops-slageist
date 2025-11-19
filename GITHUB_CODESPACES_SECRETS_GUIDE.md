# GitHub Codespaces Secrets Configuration Guide

# AI Architect Platform - 安全配置指南

## 概述 (Overview)

本指南說明如何在 GitHub Codespaces 中安全地配置 OpenAI API 金鑰和終結點，用於 GPT-5.1 (o1) 模型連接。

This guide explains how to securely configure OpenAI API keys and endpoints in GitHub Codespaces for GPT-5.1 (o1) model connections.

---

## 🔑 配置項目對照表 (Configuration Mapping)

| 配置類別            | 金鑰 (Key/Name)   | 值 (Value)                  | 說明                          |
| ------------------- | ----------------- | --------------------------- | ----------------------------- |
| **OpenAI API 金鑰** | `OPENAI_API_KEY`  | `sk-proj-...`               | 從 OpenAI 平台獲取的 API 密鑰 |
| **OpenAI 終結點**   | `OPENAI_BASE_URL` | `https://api.openai.com/v1` | OpenAI API 服務終結點         |
| **模型選擇**        | `OPENAI_MODEL`    | `o1-preview` 或 `gpt-4`     | 要使用的模型名稱              |
| **GitHub Token**    | `GITHUB_TOKEN`    | `ghp_...`                   | GitHub 個人訪問令牌           |
| **加密金鑰**        | `ENCRYPTION_KEY`  | `<32位隨機字符串>`          | 用於加密敏感數據              |
| **JWT 密鑰**        | `JWT_SECRET`      | `<隨機字符串>`              | 用於 JWT 令牌簽名             |

---

## 📋 步驟 1: 獲取 OpenAI API 金鑰

### 1.1 登入 OpenAI 平台

訪問: https://platform.openai.com/

### 1.2 生成 API 金鑰

1. 點擊右上角的帳戶圖標
2. 選擇 "API keys" 或 "View API keys"
3. 點擊 "Create new secret key"
4. 為金鑰命名（例如：`ai-architect-production`）
5. 複製生成的金鑰（格式：`sk-proj-...`）

⚠️ **重要**: 金鑰只顯示一次，請立即保存到安全的地方！

### 1.3 驗證 API 存取權限

確認您的 OpenAI 帳戶具有存取以下模型的權限：

- ✅ o1-preview
- ✅ o1-mini
- ✅ gpt-4o
- ✅ gpt-4-turbo
- ✅ gpt-4

---

## 📋 步驟 2: 在 GitHub Codespaces 中配置 Secrets

### 2.1 導航到 Codespaces 設置

1. 前往 GitHub 存儲庫: https://github.com/root-gov-dev/ops-core-root-system
2. 點擊 **Settings** (倉庫設置)
3. 在左側菜單選擇 **Secrets and variables** > **Codespaces**

### 2.2 添加必要的 Secrets

點擊 **New repository secret**，逐一添加以下配置：

#### Secret 1: OpenAI API 密鑰

```
Name (金鑰):  OPENAI_API_KEY
Value (值):   sk-proj-YOUR_ACTUAL_API_KEY_HERE
```

#### Secret 2: OpenAI 終結點

```
Name (金鑰):  OPENAI_BASE_URL
Value (值):   https://api.openai.com/v1
```

#### Secret 3: 模型選擇

```
Name (金鑰):  OPENAI_MODEL
Value (值):   o1-preview
```

**可選模型值**:

- `o1-preview` - GPT-5.1 高級推理模型
- `o1-mini` - GPT-5.1 精簡推理模型
- `gpt-4o` - GPT-4 優化版本
- `gpt-4-turbo` - GPT-4 Turbo
- `gpt-4` - 標準 GPT-4
- `gpt-3.5-turbo` - GPT-3.5 Turbo

#### Secret 4: GitHub Token (可選，用於 GitHub 集成)

```
Name (金鑰):  GITHUB_TOKEN
Value (值):   ghp_YOUR_GITHUB_PERSONAL_ACCESS_TOKEN
```

生成 GitHub Token:

1. GitHub Settings > Developer settings > Personal access tokens
2. Generate new token (classic)
3. 選擇權限：repo, workflow, write:packages

#### Secret 5: 加密金鑰

```
Name (金鑰):  ENCRYPTION_KEY
Value (值):   <生成32位隨機字符串>
```

生成加密金鑰（在終端執行）：

```bash
openssl rand -base64 32
```

#### Secret 6: JWT 密鑰

```
Name (金鑰):  JWT_SECRET
Value (值):   <生成隨機字符串>
```

生成 JWT 密鑰（在終端執行）：

```bash
openssl rand -hex 64
```

### 2.3 配置摘要

完成後，您應該在 Codespaces Secrets 中看到以下配置：

| Name              | Status        |
| ----------------- | ------------- |
| `OPENAI_API_KEY`  | ✅ Set        |
| `OPENAI_BASE_URL` | ✅ Set        |
| `OPENAI_MODEL`    | ✅ Set        |
| `GITHUB_TOKEN`    | ✅ Set (可選) |
| `ENCRYPTION_KEY`  | ✅ Set        |
| `JWT_SECRET`      | ✅ Set        |

---

## 📋 步驟 3: 在 Codespace 中使用環境變量

### 3.1 創建本地 .env 文件（開發環境）

Codespaces secrets 會自動作為環境變量可用，但在本地開發時，創建 `.env` 文件：

```bash
# 複製範例文件
cp .env.example .env
```

編輯 `.env` 文件：

```bash
# OpenAI Configuration
OPENAI_API_KEY=sk-proj-YOUR_ACTUAL_API_KEY_HERE
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=o1-preview
AI_TEMPERATURE=0.7
AI_MAX_TOKENS=32000

# Security
JWT_SECRET=your-jwt-secret-here
ENCRYPTION_KEY=your-encryption-key-here

# GitHub Integration
GITHUB_TOKEN=ghp_your-github-token-here
GITHUB_REPO=root-gov-dev/ops-core-root-system

# Service Configuration
NODE_ENV=development
PORT=3004
```

⚠️ **重要**: `.env` 文件已在 `.gitignore` 中，不會提交到版本控制。

### 3.2 在代碼中引用環境變量

#### TypeScript/JavaScript 範例

```typescript
// 獲取 OpenAI API 配置
const openaiConfig = {
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
  model: process.env.OPENAI_MODEL || 'gpt-4',
  temperature: parseFloat(process.env.AI_TEMPERATURE || '0.7'),
  maxTokens: parseInt(process.env.AI_MAX_TOKENS || '4096', 10),
};

// 驗證配置
if (!openaiConfig.apiKey) {
  throw new Error('OPENAI_API_KEY environment variable is required');
}

// 使用配置
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: openaiConfig.apiKey,
  baseURL: openaiConfig.baseURL,
});

// 調用 API
const response = await openai.chat.completions.create({
  model: openaiConfig.model,
  messages: [{ role: 'user', content: 'Hello!' }],
  temperature: openaiConfig.temperature,
  max_tokens: openaiConfig.maxTokens,
});
```

#### 配置驗證腳本

```typescript
// config/validate-env.ts
export function validateEnvironment() {
  const required = ['OPENAI_API_KEY', 'OPENAI_BASE_URL', 'JWT_SECRET', 'ENCRYPTION_KEY'];

  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
        'Please configure these in GitHub Codespaces Secrets or .env file'
    );
  }

  console.log('✅ All required environment variables are configured');
}

// 在應用啟動時調用
validateEnvironment();
```

---

## 📋 步驟 4: 驗證配置

### 4.1 檢查環境變量

在 Codespace 終端中執行：

```bash
# 檢查 OpenAI 配置
echo "OPENAI_API_KEY: ${OPENAI_API_KEY:0:10}..." # 只顯示前10個字符
echo "OPENAI_BASE_URL: $OPENAI_BASE_URL"
echo "OPENAI_MODEL: $OPENAI_MODEL"
```

### 4.2 運行驗證腳本

```bash
# 驗證所有配置
bash 02-intelligence/validate-gpt51-config.sh
```

預期輸出：

```
✅ All GPT-5.1 model configurations are valid!
Passed: 29
Failed: 0
```

### 4.3 測試 OpenAI 連接

創建測試腳本 `test-openai-connection.js`:

```javascript
const https = require('https');

const options = {
  hostname: 'api.openai.com',
  port: 443,
  path: '/v1/models',
  method: 'GET',
  headers: {
    Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    'Content-Type': 'application/json',
  },
};

const req = https.request(options, res => {
  let data = '';

  res.on('data', chunk => {
    data += chunk;
  });

  res.on('end', () => {
    if (res.statusCode === 200) {
      console.log('✅ OpenAI API connection successful!');
      const models = JSON.parse(data);
      console.log(`📊 Available models: ${models.data.length}`);

      // 檢查 o1 模型
      const o1Models = models.data.filter(m => m.id.startsWith('o1'));
      console.log(`🎯 o1 models available: ${o1Models.map(m => m.id).join(', ')}`);
    } else {
      console.error('❌ Connection failed:', res.statusCode);
      console.error(data);
    }
  });
});

req.on('error', error => {
  console.error('❌ Error:', error);
});

req.end();
```

運行測試：

```bash
node test-openai-connection.js
```

---

## 🔒 安全最佳實踐

### 1. 永不在代碼中硬編碼密鑰

❌ **錯誤做法**:

```typescript
const apiKey = 'sk-proj-1234567890abcdef'; // 永不這樣做！
```

✅ **正確做法**:

```typescript
const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  throw new Error('OPENAI_API_KEY is required');
}
```

### 2. 使用 .gitignore 排除敏感文件

確保以下內容在 `.gitignore`:

```
.env
.env.local
.env.*.local
*.key
*.pem
secrets/
```

### 3. 定期輪換密鑰

建議每 90 天輪換一次 API 密鑰：

1. 在 OpenAI 平台生成新密鑰
2. 更新 Codespaces Secret
3. 刪除舊密鑰
4. 重啟服務

### 4. 最小權限原則

- 為不同環境使用不同的 API 密鑰
- 開發環境使用受限的密鑰
- 生產環境使用完全權限的密鑰

### 5. 監控 API 使用

定期檢查 OpenAI 使用情況：

- 訪問: https://platform.openai.com/usage
- 設置使用限制和警報
- 監控異常活動

---

## 🚀 快速配置檢查清單

配置完成後，確認以下項目：

- [ ] 已從 OpenAI 平台獲取 API 密鑰
- [ ] 已在 GitHub Codespaces Secrets 中添加 `OPENAI_API_KEY`
- [ ] 已在 Codespaces Secrets 中添加 `OPENAI_BASE_URL`
- [ ] 已在 Codespaces Secrets 中添加 `OPENAI_MODEL`
- [ ] 已生成並添加 `ENCRYPTION_KEY`
- [ ] 已生成並添加 `JWT_SECRET`
- [ ] 本地開發時已創建 `.env` 文件
- [ ] `.env` 文件在 `.gitignore` 中
- [ ] 已運行驗證腳本確認配置
- [ ] 已測試 OpenAI API 連接

---

## 🐛 常見問題排查

### 問題 1: "API key is invalid"

**原因**: API 密鑰錯誤或已過期

**解決**:

1. 確認密鑰格式正確（`sk-proj-...`）
2. 在 OpenAI 平台檢查密鑰狀態
3. 生成新密鑰並更新配置

### 問題 2: "Model not found"

**原因**: 帳戶無權訪問該模型

**解決**:

1. 檢查 OpenAI 帳戶訂閱計劃
2. 確認模型名稱正確拼寫
3. 訪問 https://platform.openai.com/account/limits 查看可用模型

### 問題 3: "Environment variable not found"

**原因**: Codespaces Secret 未正確配置

**解決**:

1. 確認 Secret 名稱拼寫正確（區分大小寫）
2. 重啟 Codespace 使 Secret 生效
3. 檢查 Secret 在正確的範圍（repository/organization）

### 問題 4: "Rate limit exceeded"

**原因**: API 請求超過限制

**解決**:

1. 檢查 OpenAI 帳戶的速率限制
2. 實施請求重試邏輯
3. 考慮升級 OpenAI 計劃

---

## 📚 相關資源

- **OpenAI API 文檔**: https://platform.openai.com/docs
- **OpenAI API 密鑰管理**: https://platform.openai.com/api-keys
- **GitHub Codespaces Secrets**: https://docs.github.com/codespaces/managing-codespaces-for-your-organization/managing-secrets-for-your-repository-and-organization-for-github-codespaces
- **本專案 GPT-5.1 文檔**: `02-intelligence/GPT51_MODEL_SUPPORT.md`
- **配置參考**: `CONFIGURATION_REFERENCE.md`

---

## ✅ 配置完成

完成以上步驟後，您的 AI Architect Platform 已準備好連接到 GPT-5.1 環境！

下一步：

1. 啟動服務: `npm run dev`
2. 測試模型連接
3. 開始使用 o1-preview 和 o1-mini 模型

有任何問題，請參考 `02-intelligence/GPT51_MODEL_SUPPORT.md` 獲取詳細指南。

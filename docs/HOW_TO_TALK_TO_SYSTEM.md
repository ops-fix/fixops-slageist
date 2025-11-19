# 🗣️ 如何在 GitHub 與系統對話

## 快速開始

### 方式 1：在 Discussions（推薦 ✅）

1. **進入你的 GitHub repo**
   ```
   https://github.com/root-gov-dev/ops-core-root-system
   ```

2. **點擊 "Discussions" 標籤**
   ```
   如果沒有，先到 Settings > Features > 勾選 "Discussions"
   ```

3. **創建新討論 (New discussion)**
   ```markdown
   標題：@system 請幫我分析代碼質量
   
   內容：
   我想知道目前系統的代碼質量如何，
   有哪些需要改進的地方？
   ```

4. **系統會自動回覆！**
   ```
   🤖 系統會在幾秒內回覆你
   ```

---

### 方式 2：在 Issues

```markdown
# 創建 Issue

標題：@system 請審查最近的 PR

內容：
請幫我檢查最近 3 個 Pull Request，
重點關注：
- 安全性問題
- 性能問題
- 代碼重複

標籤：automation
```

---

### 方式 3：在 Pull Request 評論

```markdown
# 在任何 PR 中留言

@system 這個 PR 有風險嗎？

@system 幫我生成測試用例

@system 檢查性能影響
```

---

## 📝 呼叫系統的格式

### 基本格式（任選其一）
```
@system [你的問題或指令]
@ai [你的問題或指令]
@名城 [你的問題或指令]
@小幫手 [你的問題或指令]
@助手 [你的問題或指令]
@bot [你的問題或指令]
@機器人 [你的問題或指令]
```

**都可以！系統會自動識別！** ✅

### 進階格式
```markdown
@system 
任務: [做什麼]
重點: [關注什麼]
輸出: [要什麼格式]
```

---

## 💬 實際範例

### 範例 1：代碼審查
```markdown
@名城 請審查這個 PR

重點檢查：
- 有沒有安全漏洞？
- 性能是否受影響？
- 代碼是否易讀？

請用表格格式輸出。
```

### 範例 2：錯誤診斷
```markdown
@小幫手

我的應用程式一直報錯：
Error: Connection timeout

請幫我：
1. 分析可能原因
2. 建議解決方案
3. 提供範例代碼
```

### 範例 3：需求分析
```markdown
@助手 

我想添加一個用戶管理功能，需要：
- 註冊/登入
- 權限控制
- 個人資料管理

請幫我：
1. 設計資料庫架構
2. 列出需要的 API
3. 評估工作量
```

### 範例 4：學習請教
```markdown
@ai

什麼是 JWT？
為什麼要用它？
有什麼替代方案？

請用簡單的例子說明。
```

---

## 🎯 系統能做什麼？

### ✅ 可以做的事：

1. **代碼審查**
   - 檢查安全問題
   - 發現性能瓶頸
   - 建議改進方向

2. **問題診斷**
   - 分析錯誤原因
   - 提供解決方案
   - 給出範例代碼

3. **架構建議**
   - 設計資料庫
   - 規劃 API
   - 評估技術選型

4. **知識解答**
   - 解釋技術概念
   - 比較不同方案
   - 提供最佳實踐

5. **自動化任務**
   - 生成測試用例
   - 創建文檔
   - 分類 Issues

### ❌ 不能做的事：

1. ❌ 直接修改代碼（需要你批准）
2. ❌ 訪問私密資料
3. ❌ 執行危險操作
4. ❌ 替你做決策（只提供建議）

---

## 🔧 啟用 Discussions 的步驟

如果你的 repo 還沒有 Discussions：

1. 進入 repo Settings
2. 找到 "Features" 區塊
3. 勾選 ✅ "Discussions"
4. 點擊 "Set up discussions"
5. 完成！

---

## 💡 小技巧

### 技巧 1：明確你的需求
```markdown
❌ 不好：@system 幫我看看
✅ 好：@system 請檢查這段代碼是否有 SQL 注入風險
```

### 技巧 2：提供上下文
```markdown
✅ 好：
@system 
我在用 Node.js + Express + PostgreSQL
想實現用戶認證功能
請建議最佳實踐
```

### 技巧 3：指定輸出格式
```markdown
✅ 好：
@system 請分析這 3 個方案的優缺點

請用表格格式，包含：
| 方案 | 優點 | 缺點 | 建議 |
```

### 技巧 4：一次問一件事
```markdown
❌ 不好：@system 幫我審查代碼、設計資料庫、寫測試、部署上線
✅ 好：@system 請先幫我審查這個 PR 的安全性
```

---

## 📊 系統回覆範例

當你問：`@system 這個 PR 有問題嗎？`

系統可能回覆：
```markdown
🤖 系統分析報告

**風險等級**: 🟡 中等

**發現的問題**:
1. 🔴 安全: Line 42 存在 SQL 注入風險
   - 檔案: `src/api/users.ts`
   - 建議: 使用參數化查詢

2. 🟡 性能: Line 108 的循環效率較低
   - 建議: 考慮使用 `Map` 替代 `Array.find()`

3. 🟢 代碼質量: 整體結構良好

**總體建議**:
⚠️ 建議修復安全問題後再合併

**修復範例**:
\```typescript
// ❌ 危險
db.query(`SELECT * FROM users WHERE id = ${userId}`);

// ✅ 安全
db.query('SELECT * FROM users WHERE id = $1', [userId]);
\```

---
💬 如有疑問，請在這裡回覆
📊 由 GitOps Autopilot 生成 | 心跳 #1234
```

---

## 🎉 開始對話！

現在你知道怎麼做了！

1. 去你的 GitHub repo
2. 創建一個 Discussion 或 Issue
3. 輸入 `@system 你好！`
4. 等待系統回覆

就是這麼簡單！😊

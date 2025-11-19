# UI 組件分類文檔

# UI Components Classification

**日期**: 2025-11-04  
**位置**: `regulatory-agency-proxy/web/apps/console/src/components/ui/`

---

## 概述 / Overview

此文檔將所有 UI 組件按照互動性和用途分類，幫助開發者理解每個組件的職責。

---

## 🎨 組件分類

### 1. 純展示性組件 (Non-Interactive Display Components)

這些組件**不接受用戶輸入**，僅用於展示信息和視覺分隔。

#### 1.1 信息展示

- **`badge.tsx`** - 徽章標籤，用於顯示狀態、計數等
- **`alert.tsx`** - 警告/通知框，顯示重要信息
- **`card.tsx`** - 卡片容器，包含 CardHeader, CardTitle, CardDescription, CardContent, CardFooter
- **`skeleton.tsx`** - 骨架屏，用於加載狀態展示

#### 1.2 布局與分隔

- **`separator.tsx`** - 分隔線，用於視覺分割
- **`aspect-ratio.tsx`** - 長寬比容器
- **`scroll-area.tsx`** - 滾動區域（可滾動但本身不互動）

#### 1.3 媒體與展示

- **`avatar.tsx`** - 頭像展示
- **`breadcrumb.tsx`** - 麵包屑導航（展示當前位置）
- **`chart.tsx`** - 圖表展示組件

---

### 2. 互動式組件 (Interactive Components)

這些組件**接受用戶輸入**並觸發操作。

#### 2.1 表單輸入

- **`input.tsx`** - 文本輸入框
- **`textarea.tsx`** - 多行文本輸入
- **`checkbox.tsx`** - 複選框
- **`radio-group.tsx`** - 單選按鈕組
- **`switch.tsx`** - 開關切換
- **`slider.tsx`** - 滑桿
- **`input-otp.tsx`** - OTP 輸入框

#### 2.2 選擇與選項

- **`select.tsx`** - 下拉選擇框
- **`combobox.tsx`** - 組合框（可搜索的選擇框）
- **`command.tsx`** - 命令面板
- **`calendar.tsx`** - 日期選擇器
- **`toggle.tsx`** - 切換按鈕
- **`toggle-group.tsx`** - 切換按鈕組

#### 2.3 按鈕與操作

- **`button.tsx`** - 按鈕
- **`label.tsx`** - 標籤（通常關聯表單輸入）

---

### 3. 導航組件 (Navigation Components)

用於應用內導航，具有互動性但主要目的是導航。

- **`navigation-menu.tsx`** - 導航菜單
- **`menubar.tsx`** - 菜單欄
- **`tabs.tsx`** - 標籤頁切換
- **`pagination.tsx`** - 分頁控制
- **`sidebar.tsx`** - 側邊欄

---

### 4. 彈出式組件 (Overlay/Modal Components)

用於顯示臨時內容或要求用戶確認，具有互動性。

- **`dialog.tsx`** - 對話框
- **`alert-dialog.tsx`** - 警告對話框
- **`sheet.tsx`** - 抽屜/側邊欄面板
- **`drawer.tsx`** - 抽屜
- **`popover.tsx`** - 彈出框
- **`tooltip.tsx`** - 工具提示
- **`hover-card.tsx`** - 懸浮卡片
- **`toast.tsx` / `toaster.tsx` / `sonner.tsx`** - 通知提示

---

### 5. 下拉菜單組件 (Dropdown/Menu Components)

用於顯示選項列表或操作菜單。

- **`dropdown-menu.tsx`** - 下拉菜單
- **`context-menu.tsx`** - 右鍵上下文菜單

---

### 6. 容器與布局組件 (Container/Layout Components)

用於組織其他組件的布局。

- **`accordion.tsx`** - 手風琴（可折疊面板）
- **`collapsible.tsx`** - 可折疊容器
- **`carousel.tsx`** - 輪播圖
- **`resizable.tsx`** - 可調整大小的容器
- **`table.tsx`** - 表格（可包含互動元素）

---

### 7. 表單相關組件 (Form Components)

用於表單管理和驗證。

- **`form.tsx`** - 表單包裝器（與 react-hook-form 集成）

---

## 🔍 關鍵區別

### 展示性 vs 互動性

| 特徵     | 展示性組件                 | 互動性組件            |
| -------- | -------------------------- | --------------------- |
| 用戶輸入 | ❌ 不接受                  | ✅ 接受               |
| 事件處理 | 最少或無                   | 豐富的事件處理        |
| 狀態變化 | 被動接收 props             | 主動管理內部狀態      |
| 用途     | 展示信息、視覺裝飾         | 數據輸入、操作觸發    |
| 示例     | Badge, Separator, Skeleton | Button, Input, Select |

---

## 📋 群組組件特殊說明

### `toggle-group.tsx`

- **類型**: 互動式
- **用途**: 允許用戶在多個選項中選擇一個或多個
- **互動性**: 高 - 接受點擊事件並管理選中狀態
- **類似於**: Radio Group（單選）或 Checkbox Group（多選）

### `radio-group.tsx`

- **類型**: 互動式
- **用途**: 允許用戶從多個選項中選擇一個
- **互動性**: 高 - 管理單選狀態
- **表單集成**: 常與表單一起使用

---

## 🎯 使用建議

### 展示性組件使用場景

```tsx
// ✅ 正確 - 用於展示信息
<Badge variant="success">Active</Badge>
<Separator />
<Skeleton className="h-4 w-full" />

// ❌ 錯誤 - 不應期望這些組件處理用戶輸入
<Badge onClick={handleClick}>Click me</Badge> // Badge 不是按鈕
```

### 互動性組件使用場景

```tsx
// ✅ 正確 - 處理用戶輸入
<Button onClick={handleSubmit}>Submit</Button>
<Input value={name} onChange={setName} />
<ToggleGroup type="single" value={value} onValueChange={setValue}>
  <ToggleGroupItem value="option1">Option 1</ToggleGroupItem>
  <ToggleGroupItem value="option2">Option 2</ToggleGroupItem>
</ToggleGroup>

// ✅ 正確 - Radio Group 處理單選
<RadioGroup value={selected} onValueChange={setSelected}>
  <RadioGroupItem value="option1" />
  <RadioGroupItem value="option2" />
</RadioGroup>
```

---

## 🛠 開發指南

### 添加新組件時的檢查清單

1. **確定組件類型**
   - [ ] 是否接受用戶輸入？
   - [ ] 是否需要管理狀態？
   - [ ] 主要用途是什麼？

2. **選擇正確的基礎元素**
   - 展示性: `<div>`, `<span>`, `<p>`
   - 互動性: `<button>`, `<input>`, `<select>`

3. **無障礙性考慮**
   - 展示性組件: 確保語義化 HTML
   - 互動性組件: 添加適當的 ARIA 屬性

4. **更新此文檔**
   - 將新組件添加到正確的分類中

---

## 📚 參考資料

- [Radix UI Documentation](https://www.radix-ui.com/)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [React Accessibility](https://react.dev/learn/accessibility)

---

## 🔄 更新記錄

- **2025-11-04**: 初始版本，完成所有 UI 組件分類
- 識別 40+ 個組件
- 區分展示性 vs 互動性組件
- 特別標註群組組件（toggle-group, radio-group）

---

**維護者**: Architecture Team  
**最後更新**: 2025-11-04

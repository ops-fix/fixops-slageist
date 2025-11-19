# Architect 銷售與演示工具

這個目錄包含了一系列強大的工具，幫助您展示 Architect 的價值並吸引潛在客戶。

## 🎯 工具概覽

| 工具              | 用途         | 適用場景           | 時長     |
| ----------------- | ------------ | ------------------ | -------- |
| 💰 ROI 計算器     | 計算投資回報 | 首次會議、郵件營銷 | 2 分鐘   |
| 📊 實時 Dashboard | 展示系統價值 | 產品演示、會議     | 持續運行 |
| 📄 報告生成器     | 創建專業報告 | 管理層報告、審核   | 1 分鐘   |
| 🚀 一鍵試用       | 快速開始體驗 | 試用啟動、POC      | 5 分鐘   |

---

## 💰 ROI 計算器 (roi-calculator.html)

### 功能

- 互動式成本節省計算
- 詳細的成本對比表
- 投資回收期估算
- 3 年/5 年 ROI 分析
- 智能方案推薦

### 使用方式

#### 方式 1: 在線使用 (推薦)

```bash
# 開啟本地服務器
python3 -m http.server 8000

# 在瀏覽器訪問
open http://localhost:8000/roi-calculator.html
```

#### 方式 2: 直接打開

```bash
# macOS
open roi-calculator.html

# Linux
xdg-open roi-calculator.html

# Windows
start roi-calculator.html
```

### 典型使用場景

#### 場景 1: 銷售初次接觸

```
1. 在會議前發送鏈接
2. 客戶自行填寫數據
3. 會議時討論結果
```

#### 場景 2: 郵件營銷

```html
<p>想知道 Architect 能為您節省多少成本嗎？</p>
<a href="https://architect-platform.io/tools/roi">立即計算</a>
```

#### 場景 3: 現場演示

```
1. 投影 ROI 計算器
2. 根據客戶回答輸入數據
3. 實時展示潛在節省
4. 討論具體數字
```

### 客製化

如果需要為特定客戶定制計算邏輯，修改這些部分：

```javascript
// roi-calculator.html 第 500-550 行

// 調整成本節省比例
const newAuditCost = auditCost * 0.1;  // 改為 0.15 表示只減少 85%

// 調整 Architect 定價
case 'medium':
    architectPlan = 'L2 專業版';
    architectCost = 65000;  // 修改定價
    break;
```

---

## 📊 實時 Dashboard (live-dashboard.html)

### 功能

- 實時事件處理速度
- 四細胞狀態監控
- 今日成本節省計數器
- 實時活動 Feed
- 關鍵指標展示

### 使用方式

```bash
# 啟動 HTTP 服務
python3 -m http.server 8000

# 在瀏覽器訪問
open http://localhost:8000/live-dashboard.html
```

### 演示技巧

#### 技巧 1: 全屏演示

```
F11 (全屏)
讓儀表板佔滿整個螢幕
更具視覺衝擊力
```

#### 技巧 2: 雙螢幕展示

```
主螢幕: 演示投影片
副螢幕: Dashboard 實時更新
讓客戶看到「活生生的系統」
```

#### 技巧 3: 講解重點

```
1. 指向「今日已節省」大數字
   - "看，這就是您今天節省的錢，而且還在不斷增加"

2. 展示四細胞
   - "這四個智能助手 24/7 為您工作"

3. 實時活動 Feed
   - "看，系統剛剛又自動修復了一個問題"
```

### 連接真實數據

如果要連接到真實的 Architect 部署：

```javascript
// live-dashboard.html 第 600-650 行

// 替換模擬數據為 API 調用
async function updateStats() {
  const response = await fetch('http://architect-api/metrics');
  const data = await response.json();

  document.getElementById('eventsPerSec').textContent = data.events_per_second;
  // ... 更新其他指標
}
```

---

## 📄 報告生成器 (report-generator.sh)

### 功能

- 自動生成月度/季度/年度報告
- Markdown + HTML + PDF 格式
- 完整的成本分析
- 合規狀態總結
- 管理層執行摘要

### 使用方式

#### 基本使用

```bash
# 生成月度報告
./report-generator.sh monthly

# 生成季度報告
./report-generator.sh quarterly

# 生成年度報告
./report-generator.sh annual
```

#### 自定義公司名稱

```bash
export COMPANY_NAME="Acme Corporation"
./report-generator.sh monthly
```

#### 指定輸出目錄

```bash
export OUTPUT_DIR="/path/to/reports"
./report-generator.sh monthly
```

### 輸出文件

```
reports/
├── architect_report_monthly_20241103_145230.md    # Markdown 原始文件
├── architect_report_monthly_20241103_145230.html  # HTML 網頁版
└── architect_report_monthly_20241103_145230.pdf   # PDF 版本 (需要 pandoc)
```

### 定期自動生成

#### 使用 cron 每月自動生成

```bash
# 編輯 crontab
crontab -e

# 添加這一行 (每月1號上午9點生成)
0 9 1 * * /path/to/report-generator.sh monthly
```

#### 使用 Kubernetes CronJob

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: architect-monthly-report
spec:
  schedule: '0 9 1 * *' # 每月1號上午9點
  jobTemplate:
    spec:
      template:
        spec:
          containers:
            - name: report-gen
              image: architect/tools:latest
              command: ['/app/report-generator.sh', 'monthly']
```

### 發送報告

#### 郵件發送 (使用 sendmail)

```bash
# 生成報告
./report-generator.sh monthly

# 發送郵件
REPORT=$(ls -t reports/*.html | head -1)
echo "請查看附件的月度報告" | mail -s "Architect 月度報告" \
    -a "$REPORT" boss@company.com
```

#### Slack 通知

```bash
# 上傳到 Slack
REPORT=$(ls -t reports/*.pdf | head -1)
curl -F file=@"$REPORT" \
     -F channels=#architect \
     -F token=xoxb-your-token \
     https://slack.com/api/files.upload
```

### 客製化報告內容

如果需要添加自定義章節，編輯 `report-generator.sh`:

```bash
# 在第 150 行附近添加自定義章節

cat >> "$REPORT_FILE" << EOF

## 🎯 本月特別成就

### 完成的專案
- 專案 A: 成功遷移 50 個微服務
- 專案 B: 實現零停機部署

### 客戶反饋
"Architect 大幅提升了我們的效率" - CTO

EOF
```

---

## 🚀 一鍵試用 (quick-trial.sh)

### 功能

- 5 分鐘快速啟動試用
- 自動環境檢查
- 自動部署配置
- 生成訪問憑證
- 自動打開工具

### 使用方式

#### 完整安裝（需要 Kubernetes）

```bash
# 確保 kubectl 已連接到集群
kubectl cluster-info

# 運行安裝
./quick-trial.sh
```

#### 演示模式（無需 Kubernetes）

```bash
# 直接運行，會自動檢測並使用演示模式
./quick-trial.sh
```

### 互動流程

```
1. 輸入公司名稱
2. 輸入郵箱
3. 選擇版本 (L1/L2/L3)
4. 等待自動安裝 (約 3-5 分鐘)
5. 自動打開 ROI 計算器
6. 開始體驗！
```

### 銷售技巧

#### 技巧 1: 現場安裝演示

```
會議中:
1. "讓我展示一下安裝有多簡單"
2. 運行 ./quick-trial.sh
3. 5 分鐘後展示運行中的系統
4. "看，就這麼簡單！"
```

#### 技巧 2: 遠程協助

```
1. 屏幕共享
2. 指導客戶運行命令
3. 一起體驗系統
4. 回答問題
```

#### 技巧 3: 試用啟動郵件

```
主題: 您的 Architect 試用環境已準備就緒

正文:
感謝選擇 Architect！

只需一個命令即可開始:
curl -fsSL https://get.architect-platform.io | bash

或者訪問: https://architect-platform.io/trial

有任何問題，隨時聯繫我們！
```

---

## 🎬 完整演示流程（30 分鐘）

### 準備 (5 分鐘前)

```bash
# 1. 啟動 HTTP 服務器
cd /path/to/architect/tools
python3 -m http.server 8000 &

# 2. 在瀏覽器打開標籤頁
# Tab 1: ROI 計算器
# Tab 2: Dashboard
# Tab 3: 示例報告

# 3. 準備終端
# 準備演示命令
```

### 演示流程

#### 第 1 階段: 價值展示 (10 分鐘)

```
1. 打開 ROI 計算器
   - 根據客戶情況輸入數據
   - 展示節省金額
   - 討論 ROI

2. 展示 Dashboard
   - 解釋四細胞架構
   - 指出實時活動
   - 強調自動化價值
```

#### 第 2 階段: 技術演示 (15 分鐘)

```
3. 運行快速掃描 (如果有 K8s)
   kubectl exec -it architect-controller -- architect scan

4. 展示報告生成
   ./report-generator.sh monthly
   open reports/最新報告.html

5. 回答技術問題
```

#### 第 3 階段: 行動號召 (5 分鐘)

```
6. 提供試用啟動
   "現在就可以開始試用"
   ./quick-trial.sh

7. 討論下一步
   - 試用期限
   - 技術支持
   - 商務條款
```

---

## 📧 營銷材料模板

### 郵件模板

#### 主題: 計算一下您能節省多少成本

```html
<html>
  <body>
    <h2>您好，</h2>

    <p>我注意到貴司正在使用 Kubernetes。您知道嗎，大多數公司在治理和合規上花費了過多的成本。</p>

    <p><strong>用 2 分鐘計算一下 Architect 能為您節省多少：</strong></p>

    <a
      href="https://architect-platform.io/tools/roi"
      style="padding: 15px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px;"
    >
      💰 計算我的 ROI
    </a>

    <p>大多數客戶發現他們可以節省 60-80% 的治理成本。</p>

    <p>想了解更多？<a href="https://architect-platform.io/demo">預約 15 分鐘演示</a></p>

    <p>
      祝好，<br />
      Your Name<br />
      Architect Platform
    </p>
  </body>
</html>
```

---

## 🛠️ 故障排除

### 問題: HTML 文件無法正確顯示

**解決方案:**

```bash
# 使用 HTTP 服務器而不是直接打開文件
python3 -m http.server 8000
```

### 問題: 報告生成器沒有權限

**解決方案:**

```bash
chmod +x report-generator.sh
```

### 問題: PDF 生成失敗

**解決方案:**

```bash
# 安裝 pandoc 和 LaTeX
# Ubuntu/Debian
sudo apt-get install pandoc texlive-xetex

# macOS
brew install pandoc basictex
```

### 問題: Dashboard 數據不更新

**解決方案:**

```
Dashboard 使用模擬數據。
要連接真實數據，需要修改 JavaScript 代碼連接到 Architect API。
```

---

## 📊 成功指標

使用這些工具後，您應該看到：

### ROI 計算器

- ✅ 50%+ 的潛在客戶完成計算
- ✅ 平均停留時間 > 3 分鐘
- ✅ 30%+ 預約演示

### Dashboard 演示

- ✅ 90%+ 的演示包含 Dashboard
- ✅ 客戶反饋: "印象深刻"
- ✅ 技術團隊參與討論

### 報告生成器

- ✅ 每月/季度自動生成
- ✅ 管理層閱讀率 > 80%
- ✅ 續約率提升

### 一鍵試用

- ✅ 80%+ 成功啟動試用
- ✅ 5 分鐘內完成安裝
- ✅ 50%+ 試用轉為付費

---

## 🤝 獲取幫助

如有任何問題：

- 📧 Email: tools-support@architect-platform.io
- 💬 Slack: #architect-tools
- 📚 文檔: https://docs.architect-platform.io/tools
- 🎥 視頻教程: https://youtube.com/@architect-platform

---

## 🚀 下一步

1. **立即試用所有工具**
   - 熟悉每個工具的功能
   - 練習演示流程
   - 定制化適合您的場景

2. **分享給團隊**
   - 培訓銷售團隊
   - 創建演示手冊
   - 收集反饋

3. **追蹤效果**
   - 記錄轉化率
   - 優化流程
   - 持續改進

**開始吸引客戶吧！** 💪

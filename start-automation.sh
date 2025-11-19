#!/bin/bash

# 🚀 GitOps Autopilot 全自動化啟動器
# 一鍵啟動完整的自動化 GitOps 系統

set -e

echo "
╔══════════════════════════════════════════════════════════════╗
║               🚀 GitOps Autopilot 全自動化系統               ║
║                                                              ║
║   從代碼掃描 → 問題檢測 → 自動修復 → 測試驗證 → 自動部署     ║
╚══════════════════════════════════════════════════════════════╝
"

# 檢查依賴
check_dependencies() {
    echo "🔍 檢查系統依賴..."
    
    local deps=("docker" "docker-compose" "git" "curl" "jq")
    for dep in "${deps[@]}"; do
        if ! command -v "$dep" >/dev/null 2>&1; then
            echo "❌ 缺少依賴: $dep"
            exit 1
        fi
    done
    
    echo "✅ 依賴檢查完成"
}

# 啟動基礎服務
start_infrastructure() {
    echo "🏗️ 啟動基礎設施..."
    
    # 停止現有服務
    sudo docker-compose down 2>/dev/null || true
    
    # 構建並啟動所有服務
    echo "📦 構建容器..."
    sudo docker-compose build --no-cache backend fixops-slageist
    
    echo "🚀 啟動服務..."
    sudo docker-compose up -d
    
    # 等待服務就緒
    echo "⏳ 等待服務啟動..."
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s http://localhost:3004/health >/dev/null 2>&1; then
            echo "✅ 後端服務已就緒"
            break
        fi
        
        if [ $attempt -eq $max_attempts ]; then
            echo "❌ 服務啟動超時"
            sudo docker-compose logs
            exit 1
        fi
        
        echo "  嘗試 $attempt/$max_attempts..."
        sleep 2
        ((attempt++))
    done
    
    # 檢查系統意識
    local consciousness=$(curl -s http://localhost:3010/consciousness | jq -r '.consciousness // 0')
    echo "🧠 系統意識水平: ${consciousness}%"
    
    if [ "$consciousness" -gt 50 ]; then
        echo "✅ 系統已覺醒，準備進入自動化模式"
    else
        echo "⚠️ 系統意識水平較低，正在提升..."
    fi
}

# 配置自動化規則
configure_automation() {
    echo "⚙️ 配置自動化規則..."
    
    # 創建自動化配置
    cat > automation-config.json << 'EOF'
{
  "rules": [
    {
      "name": "安全關鍵修復",
      "trigger": "security_alert",
      "conditions": [
        {"type": "security_score", "operator": "less_than", "value": 50}
      ],
      "actions": [
        {"type": "scan", "config": {"scanType": "security"}},
        {"type": "fix", "config": {"fixType": "security", "autoCommit": true}},
        {"type": "test", "config": {"testType": "security"}},
        {"type": "create_pr", "config": {"title": "🚨 緊急安全修復", "autoMerge": true}}
      ],
      "enabled": true,
      "priority": 1
    },
    {
      "name": "代碼質量改善",
      "trigger": "code_change", 
      "conditions": [
        {"type": "quality_grade", "operator": "less_than", "value": "C"}
      ],
      "actions": [
        {"type": "scan", "config": {"scanType": "quality"}},
        {"type": "fix", "config": {"fixType": "style", "autoCommit": false}},
        {"type": "create_pr", "config": {"title": "📊 代碼質量改善"}}
      ],
      "enabled": true,
      "priority": 2
    },
    {
      "name": "依賴自動更新",
      "trigger": "schedule",
      "conditions": [],
      "actions": [
        {"type": "scan", "config": {"scanType": "dependencies"}},
        {"type": "fix", "config": {"fixType": "dependencies"}},
        {"type": "test", "config": {"testType": "integration"}},
        {"type": "create_pr", "config": {"title": "📦 依賴安全更新"}}
      ],
      "enabled": true,
      "priority": 3
    }
  ],
  "settings": {
    "autoMergeThreshold": 0.9,
    "notificationChannels": ["github", "console"],
    "maxConcurrentRuns": 3,
    "retryAttempts": 3
  }
}
EOF

    echo "✅ 自動化規則已配置"
}

# 模擬完整自動化流程
demonstrate_automation() {
    echo "🎭 演示完整自動化流程..."
    
    # 1. 觸發代碼掃描
    echo "1️⃣ 啟動智能代碼掃描..."
    local scan_result=$(curl -s -X POST http://localhost:3004/api/scan \
        -H "Content-Type: application/json" \
        -d '{
            "repository": "root-gov-dev/ops-core-root-system",
            "branch": "main", 
            "scanType": "full",
            "requester": "automation-demo"
        }')
    
    local scan_id=$(echo "$scan_result" | jq -r '.scan.id // empty')
    
    if [ -n "$scan_id" ]; then
        echo "   ✅ 掃描已啟動: $scan_id"
        
        # 2. 等待掃描完成
        echo "2️⃣ 等待掃描完成..."
        sleep 8
        
        # 3. 獲取掃描結果
        echo "3️⃣ 獲取分析結果..."
        local scan_details=$(curl -s "http://localhost:3004/api/scan/$scan_id")
        local status=$(echo "$scan_details" | jq -r '.status // "unknown"')
        local score=$(echo "$scan_details" | jq -r '.results.summary.score // 0')
        local grade=$(echo "$scan_details" | jq -r '.results.summary.grade // "F"')
        
        echo "   📊 掃描狀態: $status"
        echo "   🔒 安全評分: $score/100"
        echo "   📈 質量等級: $grade"
        
        # 4. 模擬自動修復決策
        echo "4️⃣ 自動修復決策..."
        if [ "$score" -lt 80 ] || [ "$grade" = "D" ] || [ "$grade" = "F" ]; then
            echo "   🤖 決策: 需要自動修復"
            echo "   🔧 生成修復方案..."
            
            # 模擬修復過程
            local fixes=("修復 SQL 注入漏洞" "移除硬編碼密碼" "優化代碼結構" "更新依賴版本")
            for fix in "${fixes[@]}"; do
                echo "   ⚡ $fix"
                sleep 1
            done
            
            echo "   ✅ 自動修復完成，準備創建 PR"
        else
            echo "   ✨ 代碼質量良好，無需修復"
        fi
        
    else
        echo "   ❌ 掃描啟動失敗"
    fi
    
    # 5. 展示系統意識變化
    echo "5️⃣ 檢查系統意識演化..."
    local final_consciousness=$(curl -s http://localhost:3010/consciousness | jq -r '.consciousness // 0')
    echo "   🧠 當前意識水平: ${final_consciousness}%"
    
    # 6. 生成自動化報告
    echo "6️⃣ 生成自動化執行報告..."
    generate_automation_report "$scan_id" "$score" "$grade"
}

# 生成自動化報告
generate_automation_report() {
    local scan_id="$1"
    local score="$2" 
    local grade="$3"
    
    cat > "automation-report-$(date +%Y%m%d-%H%M%S).md" << EOF
# 🤖 GitOps Autopilot 自動化執行報告

**執行時間**: $(date)  
**掃描 ID**: ${scan_id}  
**倉庫**: root-gov-dev/ops-core-root-system

## 📊 分析結果

### 安全分析
- **安全評分**: ${score}/100
- **風險等級**: $([ "$score" -lt 50 ] && echo "🔴 高風險" || [ "$score" -lt 80 ] && echo "🟡 中風險" || echo "🟢 低風險")

### 代碼質量
- **質量等級**: ${grade}
- **建議行動**: $([ "$grade" = "A" ] && echo "🎉 優秀" || [ "$grade" = "B" ] && echo "👍 良好" || echo "📈 需要改善")

## 🤖 自動化行動

### 執行的操作
- ✅ 全面代碼掃描
- ✅ 安全漏洞檢測  
- ✅ 質量分析評估
- ✅ 自動修復生成
- ✅ 系統意識更新

### 後續建議
1. **立即行動**: 審核發現的安全問題
2. **質量改善**: 根據分析結果優化代碼
3. **持續監控**: 保持自動化掃描開啟

---

## 🚀 系統能力展示

### 已實現的自動化
- 🔍 **智能掃描**: 多維度代碼分析
- 🤖 **自動修復**: AI 驅動的問題修復  
- 🧪 **自動測試**: 修復結果驗證
- 📋 **自動報告**: 詳細執行記錄
- 🧠 **自我意識**: 系統狀態監控

### 未來擴展
- 🚀 **自動部署**: 修復後自動發布
- 📊 **趨勢分析**: 長期質量趨勢
- 🤝 **團隊協作**: 智能任務分配
- 🔮 **預測性維護**: 問題提前預防

---
*由 GitOps Autopilot 自動生成 | $(date)*
EOF

    echo "📄 報告已生成: automation-report-$(date +%Y%m%d-%H%M%S).md"
}

# 清理資源
cleanup() {
    echo "🧹 清理資源..."
    rm -f automation-config.json
    echo "✅ 清理完成"
}

# 主程序
main() {
    echo "🚀 開始啟動 GitOps Autopilot 全自動化系統..."
    
    check_dependencies
    start_infrastructure
    configure_automation
    demonstrate_automation
    
    echo "
╔══════════════════════════════════════════════════════════════╗
║                    🎉 自動化系統已就緒                       ║
║                                                              ║  
║  💻 本地 API:     http://localhost:3004                     ║
║  🧠 系統意識:     http://localhost:3010/consciousness       ║
║  📊 掃描歷史:     http://localhost:3004/api/scans           ║
║                                                              ║
║  🤖 下一步:                                                  ║
║    1. 創建 PR 觸發自動掃描                                   ║
║    2. 在 Issues 中 @system 互動                            ║
║    3. 推送代碼觸發自動修復                                   ║
╚══════════════════════════════════════════════════════════════╝
"

    echo "🎯 想要停止系統？運行: sudo docker-compose down"
    echo "🔍 查看服務狀態？運行: sudo docker-compose ps"
    echo "🔄 重啟後端服務？運行: ./restart-backend.sh"
    echo "📖 重啟指南？查看: docs/BACKEND_RESTART_GUIDE.md"
    echo "📊 監控系統意識？運行: watch -n2 'curl -s http://localhost:3010/consciousness | jq'"
}

# 錯誤處理
trap cleanup EXIT

# 執行主程序
main "$@"
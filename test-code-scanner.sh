#!/bin/bash

# 代碼掃描 API 測試腳本
# 無需外部伺服器，直接使用本地 Docker 環境

echo "🚀 代碼掃描 API 測試指南"
echo "=================================="
echo

# 檢查後端服務狀態
echo "1. 檢查後端服務狀態："
curl -s http://localhost:3004/health | jq . || echo "❌ 後端服務未啟動，請執行: sudo docker-compose up -d backend"
echo

# 啟動代碼掃描
echo "2. 啟動代碼掃描："
scan_response=$(curl -s -X POST http://localhost:3004/api/scan \
  -H "Content-Type: application/json" \
  -d '{
    "repository": "root-gov-dev/ops-core-root-system",
    "branch": "main",
    "scanType": "full",
    "requester": "test-user"
  }')

echo "$scan_response" | jq .

# 提取 scan ID
scan_id=$(echo "$scan_response" | jq -r '.scan.id // empty')

if [ -n "$scan_id" ]; then
    echo
    echo "3. 等待掃描完成（5秒）..."
    sleep 5
    
    echo "4. 獲取掃描結果："
    curl -s "http://localhost:3004/api/scan/$scan_id" | jq .
    
    echo
    echo "5. 查看掃描歷史："
    curl -s "http://localhost:3004/api/scans?limit=3" | jq .
else
    echo "❌ 掃描啟動失敗"
fi

echo
echo "🎯 使用方式："
echo "--------------------------------"
echo "1. 本地測試："
echo "   curl -X POST http://localhost:3004/api/scan -H 'Content-Type: application/json' -d '{\"repository\":\"your-repo\",\"scanType\":\"full\"}'"
echo
echo "2. GitHub Actions："
echo "   - 創建 PR 時自動觸發掃描"
echo "   - 在 Issues 中留言 '@system 掃描代碼'"
echo
echo "3. GitHub Webhook："
echo "   - 設置 webhook URL: http://your-domain/api/webhook/github"
echo "   - 自動掃描 PR 和 push 事件"
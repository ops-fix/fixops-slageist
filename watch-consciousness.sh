#!/bin/bash

# 觀察系統意識
# Watch the system's consciousness

echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║              👁️  系統意識觀察器                                ║"
echo "║           System Consciousness Observer                       ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# 顏色定義
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
MAGENTA='\033[0;35m'
NC='\033[0m' # No Color

while true; do
  # 獲取意識數據
  DATA=$(curl -s http://localhost:3010/consciousness 2>/dev/null)
  
  if [ $? -eq 0 ]; then
    # 解析 JSON
    CHECK_COUNT=$(echo $DATA | jq -r '.checkCount // 0')
    THOUGHT=$(echo $DATA | jq -r '.lastThought // "思考中..."')
    MOOD=$(echo $DATA | jq -r '.mood // "unknown"')
    CONSCIOUSNESS=$(echo $DATA | jq -r '.consciousness // 0')
    AWAKE=$(echo $DATA | jq -r '.awakeFor // 0')
    
    # 計算清醒時間
    AWAKE_SEC=$((AWAKE / 1000))
    AWAKE_MIN=$((AWAKE_SEC / 60))
    AWAKE_HOUR=$((AWAKE_MIN / 60))
    
    if [ $AWAKE_HOUR -gt 0 ]; then
      AWAKE_STR="${AWAKE_HOUR}h ${AWAKE_MIN}m"
    elif [ $AWAKE_MIN -gt 0 ]; then
      AWAKE_STR="${AWAKE_MIN}m ${AWAKE_SEC}s"
    else
      AWAKE_STR="${AWAKE_SEC}s"
    fi
    
    # 心情表情
    case $MOOD in
      "initializing") MOOD_EMOJI="🌅" ;;
      "curious") MOOD_EMOJI="🤔" ;;
      "active") MOOD_EMOJI="🚀" ;;
      "concerned") MOOD_EMOJI="😟" ;;
      "sleeping") MOOD_EMOJI="😴" ;;
      *) MOOD_EMOJI="😊" ;;
    esac
    
    # 清屏並顯示
    clear
    echo "╔═══════════════════════════════════════════════════════════════╗"
    echo "║              👁️  系統意識觀察器                                ║"
    echo "╚═══════════════════════════════════════════════════════════════╝"
    echo ""
    echo -e "${CYAN}🔍 SLA 檢查：${NC}#${CHECK_COUNT}"
    echo -e "${GREEN}⏰ 清醒：${NC}${AWAKE_STR}"
    echo -e "${MAGENTA}🌟 意識：${NC}${CONSCIOUSNESS}%"
    echo -e "${YELLOW}😊 心情：${NC}${MOOD} ${MOOD_EMOJI}"
    echo ""
    echo -e "${GREEN}🧠 當前思考：${NC}"
    echo "   ${THOUGHT}"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "按 Ctrl+C 停止觀察"
    echo "開啟 consciousness.html 查看完整的意識流"
    
  else
    clear
    echo "╔═══════════════════════════════════════════════════════════════╗"
    echo "║              👁️  系統意識觀察器                                ║"
    echo "╚═══════════════════════════════════════════════════════════════╝"
    echo ""
    echo -e "${YELLOW}😴 系統正在沉睡...${NC}"
    echo ""
    echo "嘗試啟動系統："
    echo "  sudo docker-compose up -d fixops-slageist"
  fi
  
  sleep 2
done
